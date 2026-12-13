import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTORS,
  MATERI_PAGE_COUNT,
  SCENES,
  WORKSHOP_INVENTORY,
  createGreenhouseStore,
  validateInventorySelection,
  validateSnapshotSchema,
} from '../../src/core/simulation/greenhouseStore.js';
import { MATERI_PAGES } from '../../src/core/learning/materiCatalog.js';
import { VOICE_OVER_CUES, getActiveVoiceOverCue } from '../../src/core/audio/voiceOverCatalog.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../../src/core/storage/localSession.js';

test('CP05-R1 Materi Catalog: 6 concise visual modules cover all 16 required topics & map to pending Owner VO cues', () => {
  assert.equal(MATERI_PAGES.length, 6);
  assert.equal(MATERI_PAGE_COUNT, 6);
  const allTopics = MATERI_PAGES.flatMap((p) => p.topics);
  assert.equal(allTopics.length, 16, 'All 16 mandated GHS-SUP-005 §7 topics must be covered across S02-M1..S02-M6');

  for (const page of MATERI_PAGES) {
    assert.ok(page.bullets.length >= 2 && page.bullets.length <= 3, `Slide ${page.subsceneId} must stay concise (2–3 bullets)`);
    assert.ok(page.takeaway.length > 10);
    const cue = VOICE_OVER_CUES[page.subsceneId];
    assert.ok(cue, `Missing VO cue for ${page.subsceneId}`);
    assert.equal(cue.cueId, page.cueId);
    assert.equal(cue.audioStatus, 'PENDING_OWNER_RECORDING');
  }

  for (const cue of Object.values(VOICE_OVER_CUES)) {
    assert.equal(cue.audioStatus, 'PENDING_OWNER_RECORDING', 'No TTS or unauthorized voice clone allowed');
    assert.ok(cue.subtitle.length >= 20);
  }
});

test('CP05-R1 Materi Sebelum Praktik: acceptBriefing strictly blocked until all 6 modules S02-M1..S02-M6 visited', () => {
  const store = createGreenhouseStore();
  assert.equal(store.startFromCover(), true);
  assert.equal(store.submitIdentity('Alya Rahma (XI-KKA)'), true);
  assert.equal(store.state.sceneId, SCENES.S02);
  assert.equal(store.state.learning.materiPage, 1);
  assert.deepEqual(store.state.learning.materiVisited, [1]);
  assert.equal(store.state.learning.materiCompleted, false);

  // Attempting to skip to S03 after page 1..5 MUST fail
  assert.equal(store.acceptBriefing(), false);
  for (let p = 2; p <= 5; p += 1) {
    assert.equal(store.nextMateriPage(), true);
    assert.equal(store.state.learning.materiPage, p);
    assert.equal(store.state.learning.materiCompleted, false);
    assert.equal(store.acceptBriefing(), false, `Must not unlock S03 on Materi page ${p}`);
  }

  // Visiting page 6 unlocks materiCompleted and logs MATERI_COMPLETED with STUDENT actor
  assert.equal(store.nextMateriPage(), true);
  assert.equal(store.state.learning.materiPage, 6);
  assert.deepEqual(store.state.learning.materiVisited, [1, 2, 3, 4, 5, 6]);
  assert.equal(store.state.learning.materiCompleted, true);
  assert.equal(store.nextMateriPage(), false, 'Cannot advance past page 6');

  const materiLog = store.state.journal.entries.find(
    (e) => e.eventType === 'MATERI_COMPLETED' && e.actor === ACTORS.STUDENT
  );
  assert.ok(materiLog, 'MATERI_COMPLETED journal entry with STUDENT actor must exist');

  // Prev navigation works without revoking completion
  assert.equal(store.prevMateriPage(), true);
  assert.equal(store.state.learning.materiPage, 5);
  assert.equal(store.state.learning.materiCompleted, true);

  // Now acceptBriefing succeeds and transitions cleanly to S03 Lobby
  assert.equal(store.acceptBriefing(), true);
  assert.equal(store.state.sceneId, SCENES.S03);
  assert.equal(getActiveVoiceOverCue(store.state).cueId, 'DUB-S03-LOBBY');
});

test('CP05-R1 S07 Zero Answer Spoilers: neutral categories/specs while validation still rejects non-essential items', () => {
  for (const item of WORKSHOP_INVENTORY) {
    const combined = `${item.name} ${item.category} ${item.spec}`.toLowerCase();
    assert.equal(combined.includes('distraktor'), false, `Item ${item.id} leaked spoiler word "distraktor"`);
  }
  const rgb = WORKSHOP_INVENTORY.find((i) => i.id === 'rgb-lamp');
  const buz = WORKSHOP_INVENTORY.find((i) => i.id === 'decor-buzzer');
  assert.equal(rgb.category, 'Pencahayaan');
  assert.equal(buz.category, 'Audio');
  assert.equal(rgb.required, false);
  assert.equal(buz.required, false);

  const checkWithExtras = validateInventorySelection(['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose', 'rgb-lamp']);
  assert.equal(checkWithExtras.valid, false);
  assert.deepEqual(checkWithExtras.distractors, ['rgb-lamp']);
});

test('CP05-R1 Snapshot v6 Integrity: rejects v5 legacy, forged materiCompleted, & forged S03 jump without Materi', () => {
  assert.equal(SNAPSHOT_SCHEMA_VERSION, 6);

  const store = createGreenhouseStore();
  store.startFromCover();
  store.submitIdentity('Bima Sakti (XII-2)');
  const snapS02Incomplete = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(snapS02Incomplete).ok, true);

  // 1. Legacy v5 snapshot must be deterministically rejected
  const legacyV5 = JSON.parse(JSON.stringify(snapS02Incomplete));
  legacyV5.schemaVersion = 5;
  assert.equal(validateSnapshotSchema(legacyV5).ok, false);

  // 2. Forged materiCompleted=true while only page [1] visited must be rejected
  const forgedComplete = JSON.parse(JSON.stringify(snapS02Incomplete));
  forgedComplete.learning.materiCompleted = true;
  assert.equal(validateSnapshotSchema(forgedComplete).ok, false);

  // 3. Forged sceneId=S03 with materiCompleted=false must be rejected
  const forgedJump = JSON.parse(JSON.stringify(snapS02Incomplete));
  forgedJump.sceneId = SCENES.S03;
  assert.equal(validateSnapshotSchema(forgedJump).ok, false);

  // 4. Invalid non-boolean subtitleVisible="true" must be rejected
  const badBool = JSON.parse(JSON.stringify(snapS02Incomplete));
  badBool.learning.subtitleVisible = 'true';
  assert.equal(validateSnapshotSchema(badBool).ok, false);

  // 5. Duplicate page in materiVisited must be rejected
  const dupVisited = JSON.parse(JSON.stringify(snapS02Incomplete));
  dupVisited.learning.materiVisited = [1, 1];
  assert.equal(validateSnapshotSchema(dupVisited).ok, false);

  // 6. Valid completed v6 snapshot restores cleanly and resets cleanly
  while (store.nextMateriPage()) {
    // visit all 6
  }
  store.toggleSubtitleVisible();
  store.acceptBriefing();
  const validS03Snap = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(validS03Snap).ok, true);

  const restored = createGreenhouseStore();
  assert.equal(restored.restoreSnapshot(validS03Snap), true);
  assert.equal(restored.state.sceneId, SCENES.S03);
  assert.equal(restored.state.learning.materiCompleted, true);
  assert.equal(restored.state.learning.subtitleVisible, false);
  assert.equal(restored.state.controller.mode, 'NONE', 'CP06 controller MUST remain locked');

  restored.resetFullSession();
  assert.equal(restored.state.sceneId, SCENES.S00);
  assert.equal(restored.state.learning.materiCompleted, false);
  assert.deepEqual(restored.state.learning.materiVisited, [1]);
  assert.equal(restored.state.learning.subtitleVisible, true);
});
