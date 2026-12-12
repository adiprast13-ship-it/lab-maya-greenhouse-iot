import test from 'node:test';
import assert from 'node:assert/strict';
import denah from '../../src/config/denah3d.json' with { type: 'json' };
import { STAGES, createPilotStore, computeEntryFrame } from '../../src/state/pilotState.js';

test('pilotState: COVER -> LOBBY_LOADING -> LOBBY_READY dan START idempoten', () => {
  const store = createPilotStore();
  assert.equal(store.state.stage, STAGES.COVER);
  assert.equal(store.startEntry(), false);

  assert.equal(store.openLab(), true);
  assert.equal(store.state.stage, STAGES.LOBBY_LOADING);
  assert.equal(store.openLab(), false);

  assert.equal(store.markLobbyReady(), true);
  assert.equal(store.state.stage, STAGES.LOBBY_READY);

  // Rapid double-click/tap triggers only ONE entry
  assert.equal(store.startEntry(), true);
  assert.equal(store.startEntry(), false);
  assert.equal(store.state.entryCount, 1);
  assert.equal(store.state.stage, STAGES.ENTERING);

  assert.equal(store.finishEntry(), true);
  assert.equal(store.state.stage, STAGES.EXPLORE);
});

test('computeEntryFrame: pintu terbuka >= 80 deg sebelum kamera melintasi z=0 dan lintasan C2 mulus tanpa lonjakan', () => {
  const duration = denah.camera.focus_ready_ms;
  let prevPos = null;
  let maxStepMeters = 0;
  for (let t = 0; t <= duration; t += 25) {
    const f = computeEntryFrame(t);
    if (f.crossedThreshold) {
      assert.ok(
        f.doorAngleDeg >= 80,
        `Pada t=${t}ms kamera z=${f.pos[2]} tetapi sudut pintu baru ${f.doorAngleDeg} deg (<80)`
      );
      assert.ok(Math.abs(f.pos[0]) < 0.01, `Saat melintasi pintu kamera harus tepat di tengah bukaan (x=${f.pos[0]})`);
    }
    if (prevPos) {
      const step = Math.hypot(f.pos[0] - prevPos[0], f.pos[1] - prevPos[1], f.pos[2] - prevPos[2]);
      if (step > maxStepMeters) maxStepMeters = step;
    }
    prevPos = f.pos;
  }
  // Smooth 2400ms C2 arc: peak speed ~13.6 m/s => max 25ms step <= 0.40 m (no sudden jump/kink!)
  assert.ok(maxStepMeters <= 0.45, `Lonjakan antar frame terlalu besar (${maxStepMeters.toFixed(3)} m/25ms)`);
  const end = computeEntryFrame(duration);
  assert.equal(end.done, true);
  assert.equal(end.warpIntensity, 0);
  assert.deepEqual(end.pos, [0, 1.54, -2.4]);
});

test('pilotState S04: eksplorasi 4 komponen dan kuis dua alur tidak mereset progres saat salah', () => {
  const store = createPilotStore();
  store.openLab();
  store.markLobbyReady();
  store.startEntry();
  store.finishEntry();

  assert.equal(store.allComponentsExplored(), false);
  ['sensor', 'controller', 'pump', 'dashboard'].forEach((id) => {
    assert.equal(store.selectComponent(id), true);
  });
  assert.equal(store.allComponentsExplored(), true);

  // Jawaban salah memberi petunjuk, tidak mereset eksplorasi
  assert.equal(store.submitQuiz('opt-b'), true);
  assert.equal(store.state.quizStatus, 'wrong');
  assert.equal(store.state.pilotCompleted, false);
  assert.equal(store.allComponentsExplored(), true);

  // Jawaban benar menuntaskan pilot
  assert.equal(store.submitQuiz('opt-a'), true);
  assert.equal(store.state.quizStatus, 'correct');
  assert.equal(store.state.pilotCompleted, true);
});
