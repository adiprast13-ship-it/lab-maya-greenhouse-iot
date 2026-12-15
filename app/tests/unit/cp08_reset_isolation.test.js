import assert from 'node:assert/strict';
import test from 'node:test';
import { ASYNC_OPS, createSessionGuard } from '../../src/core/simulation/sessionGuard.js';
import { createGreenhouseStore } from '../../src/core/simulation/greenhouseStore.js';

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('CP08 S2-02: Reset Sesi (invalidateAll) isolates ALL 6 async operations (S16-S21) against late resolution without mutating session 2', async () => {
  const guard = createSessionGuard();
  const store = createGreenhouseStore();

  for (const opName of ASYNC_OPS) {
    const deferred = createDeferred();
    let appliedCount = 0;
    let stateChanges = 0;

    const pending = guard.runGuarded(
      opName,
      () => deferred.promise,
      () => {
        appliedCount += 1;
        store.submitIdentity('LEAKED_FROM_SESSION_1');
      },
      () => {
        stateChanges += 1;
      }
    );

    assert.equal(guard.isRunning(opName), true, `${opName} must be active while awaiting`);
    assert.equal(guard.anyRunning(), true);

    // Trigger full session reset mid-flight!
    const genAfterReset = guard.invalidateAll();
    store.resetFullSession();
    assert.equal(guard.isRunning(opName), false, `${opName} flag must clear immediately on Reset Sesi`);
    assert.equal(guard.anyRunning(), false);

    // Start Session 2 concurrently BEFORE Session 1's promise settles!
    store.startFromCover();
    store.submitIdentity('Nadia Kusuma (Sesi 2)');
    const s2Deferred = createDeferred();
    let s2Applied = false;
    const s2Pending = guard.runGuarded(
      opName,
      () => s2Deferred.promise,
      () => {
        s2Applied = true;
      }
    );
    assert.equal(guard.isRunning(opName), true, `Session 2 must be able to run ${opName} immediately after Reset Sesi`);

    // Now Session 1's stale sandbox promise resolves late!
    deferred.resolve({ forged: true, allPassed: true });
    const staleOutcome = await pending;
    assert.equal(staleOutcome.stale, true, `${opName} late resolve must be marked stale`);
    assert.equal(staleOutcome.applied, false, `${opName} late resolve must NEVER apply`);
    assert.equal(appliedCount, 0, `${opName} onApply must never fire after Reset Sesi`);
    assert.equal(store.state.journal.studentIdentity, 'Nadia Kusuma (Sesi 2)');
    assert.equal(
      guard.isRunning(opName),
      true,
      `Session 1 stale finally() must NOT clear Session 2 active flag for ${opName}`
    );
    assert.equal(guard.getGeneration(), genAfterReset);
    assert.equal(stateChanges, 1, `Stale finally() must not trigger extra render on Session 2`);

    // Finish Session 2 cleanly
    s2Deferred.resolve({ ok: true });
    const s2Outcome = await s2Pending;
    assert.equal(s2Outcome.stale, false);
    assert.equal(s2Outcome.applied, true);
    assert.equal(s2Applied, true);
    assert.equal(guard.isRunning(opName), false);
    store.resetFullSession();
  }
});

test('CP08 S2-02: Reset Sesi (invalidateAll) discards late rejections from aborted sandbox workers without leaking errors into Session 2', async () => {
  const guard = createSessionGuard();

  for (const opName of ASYNC_OPS) {
    const deferred = createDeferred();
    const pending = guard.runGuarded(
      opName,
      () => deferred.promise,
      () => {
        throw new Error('Should never apply');
      }
    );

    assert.equal(guard.isRunning(opName), true);
    guard.invalidateAll();
    assert.equal(guard.isRunning(opName), false);

    // Late rejection from destroyed worker/iframe must be safely swallowed as stale
    deferred.reject(new Error(`Sandbox worker destroyed during ${opName}`));
    const outcome = await pending;
    assert.equal(outcome.stale, true);
    assert.equal(outcome.applied, false);
    assert.ok(outcome.discardedError instanceof Error);
    assert.equal(guard.isRunning(opName), false);
  }
});

test('CP08 S2-02: Explicit cancelOp (Stop / Reset Starter) invalidates multi-step in-flight S17/S21 sequence between awaits', async () => {
  const guard = createSessionGuard();
  const step1 = createDeferred();
  let step2Ran = false;
  let applied = false;

  const pending = guard.runGuarded(
    's21Run',
    async (handle) => {
      await step1.promise;
      if (!handle.isCurrent()) return null;
      step2Ran = true;
      return { ok: true };
    },
    (payload) => {
      if (payload) applied = true;
    }
  );

  assert.equal(guard.isRunning('s21Run'), true);
  guard.cancelOp('s21Run');
  assert.equal(guard.isRunning('s21Run'), false);

  step1.resolve('tSuiteDone');
  const out = await pending;
  assert.equal(out.stale, true);
  assert.equal(step2Ran, false, 'Second await step must not execute after cancelOp/Reset');
  assert.equal(applied, false, 'Stale result must never apply');
});
