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
import { MATERI_CHAPTERS, MATERI_PAGES } from '../../src/core/learning/materiCatalog.js';
import { AUDIO_CATEGORIES, VOICE_OVER_CUES, getActiveVoiceOverCue } from '../../src/core/audio/voiceOverCatalog.js';
import { AudioManager } from '../../src/audio/audioManager.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../../src/core/storage/localSession.js';

test('CP05-R1 / GHS-SUP-006 Materi Catalog: 18 concise single-concept slides (MAT-01..MAT-18) across 5 chapters map to pending Owner VO cues', () => {
  assert.equal(MATERI_PAGES.length, 18);
  assert.equal(MATERI_PAGE_COUNT, 18);
  assert.equal(MATERI_CHAPTERS.length, 5);

  const chapterPages = MATERI_CHAPTERS.flatMap((c) => c.pages);
  assert.deepEqual(
    chapterPages,
    Array.from({ length: 18 }, (_, i) => i + 1),
    '5 chapters must partition all 18 Materi slides consecutively'
  );

  for (let i = 0; i < MATERI_PAGES.length; i += 1) {
    const page = MATERI_PAGES[i];
    const expectedMatId = `MAT-${String(i + 1).padStart(2, '0')}`;
    assert.equal(page.matId, expectedMatId);
    assert.equal(page.subsceneId, `S02-M${i + 1}`);
    assert.ok(page.bullets.length >= 2 && page.bullets.length <= 3, `Slide ${page.matId} must stay concise (2–3 bullets)`);
    assert.ok(page.example.length > 10, `Slide ${page.matId} must include a concrete greenhouse example`);
    assert.ok(page.takeaway.length > 10);
    const cue = VOICE_OVER_CUES[page.subsceneId];
    assert.ok(cue, `Missing VO cue for ${page.subsceneId}`);
    assert.equal(cue.cueId, page.cueId);
    assert.equal(cue.category, AUDIO_CATEGORIES.MATERI);
    assert.equal(cue.audioStatus, 'PENDING_OWNER_RECORDING');
  }

  assert.equal(Object.keys(VOICE_OVER_CUES).length, 41, 'Active runtime VO catalog must contain 41 cues (S00, S01, MAT-01..18, S03_LOBBY, S03_EXPLORE, S04..S22)');
  for (const cue of Object.values(VOICE_OVER_CUES)) {
    assert.equal(cue.audioStatus, 'PENDING_OWNER_RECORDING', 'No TTS or unauthorized voice clone allowed');
    assert.ok(Object.values(AUDIO_CATEGORIES).includes(cue.category), `Cue ${cue.cueId} missing valid category`);
    assert.ok(cue.subtitle.length >= 20);
  }
});

test('CP05-R1 Materi Sebelum Praktik: acceptBriefing strictly blocked until all 18 slides MAT-01..MAT-18 visited', () => {
  const store = createGreenhouseStore();
  assert.equal(store.startFromCover(), true);
  assert.equal(store.submitIdentity('Alya Rahma (KKA Fase F)'), true);
  assert.equal(store.state.sceneId, SCENES.S02);
  assert.equal(store.state.learning.materiPage, 1);
  assert.deepEqual(store.state.learning.materiVisited, [1]);
  assert.equal(store.state.learning.materiCompleted, false);

  // Attempting to skip to S03 on slides 1..17 MUST fail
  assert.equal(store.acceptBriefing(), false);
  for (let p = 2; p <= 17; p += 1) {
    assert.equal(store.nextMateriPage(), true);
    assert.equal(store.state.learning.materiPage, p);
    assert.equal(store.state.learning.materiCompleted, false);
    assert.equal(store.acceptBriefing(), false, `Must not unlock S03 on Materi slide ${p}`);
  }

  // Visiting slide 18 unlocks materiCompleted and logs MATERI_COMPLETED with STUDENT actor
  assert.equal(store.nextMateriPage(), true);
  assert.equal(store.state.learning.materiPage, 18);
  assert.equal(store.state.learning.materiVisited.length, 18);
  assert.equal(store.state.learning.materiCompleted, true);
  assert.equal(store.nextMateriPage(), false, 'Cannot advance past slide 18');

  const materiLog = store.state.journal.entries.find(
    (e) => e.eventType === 'MATERI_COMPLETED' && e.actor === ACTORS.STUDENT
  );
  assert.ok(materiLog, 'MATERI_COMPLETED journal entry with STUDENT actor must exist');

  // Prev navigation works without revoking completion
  assert.equal(store.prevMateriPage(), true);
  assert.equal(store.state.learning.materiPage, 17);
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

test('CP05-R1 AudioManager: honors mute-by-default, stops VO on scene change, and never plays while muted', () => {
  const mgr = new AudioManager();
  assert.equal(mgr.muted, true);
  mgr.setSceneCue('DUB-MAT-01');
  assert.equal(mgr.activeSceneCueId, 'DUB-MAT-01');
  const res = mgr.replayVO();
  assert.equal(res.played, false);
  assert.ok(
    res.status === 'MUTED' || res.status === 'PENDING_OWNER_RECORDING',
    `Expected MUTED or PENDING_OWNER_RECORDING while muted, got ${res.status}`
  );
  mgr.setSceneCue('DUB-MAT-02');
  assert.equal(mgr.activeSceneCueId, 'DUB-MAT-02');
  assert.equal(mgr.narrating, false);
  mgr.skipVO();
  mgr.dispose();
});

test('CP05-R1 Snapshot v9 Integrity: rejects v8 legacy, forged materiCompleted, & forged S03 jump without all 18 Materi slides', () => {
  assert.equal(SNAPSHOT_SCHEMA_VERSION, 9);

  const store = createGreenhouseStore();
  store.startFromCover();
  store.submitIdentity('Bima Sakti (KKA Fase F)');
  const snapS02Incomplete = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(snapS02Incomplete).ok, true);

  // 1. Legacy v8 snapshot must be deterministically rejected
  const legacyV8 = JSON.parse(JSON.stringify(snapS02Incomplete));
  legacyV8.schemaVersion = 8;
  assert.equal(validateSnapshotSchema(legacyV8).ok, false);

  // 2. Forged materiCompleted=true while only [1] visited must be rejected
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

  // 6. Valid completed v7 snapshot restores cleanly and resets cleanly
  while (store.nextMateriPage()) {
    // visit all 18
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
