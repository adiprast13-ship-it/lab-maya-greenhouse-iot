/**
 * Session-generation guard & named async operation tracker (CP08 S2-02).
 *
 * Guarantees that any in-flight asynchronous sandbox evaluation or UI task
 * (S16, S17, S18, S19, S20, S21) from a previous session is strictly isolated
 * across full session reset, session restore, or explicit cancellation:
 *  - `invalidateAll()` bumps the session generation token and clears all running flags.
 *  - Late resolutions OR rejections from invalidated generations are discarded
 *    without mutating store state, writing DOM feedback, or corrupting new flags.
 */

export const ASYNC_OPS = Object.freeze([
  's16Run',
  's17Auto',
  's18Fluc',
  's19Auto',
  's20Probe',
  's21Run',
]);

export function createSessionGuard() {
  let generation = 0;
  const active = Object.fromEntries(ASYNC_OPS.map((op) => [op, false]));

  function assertKnownOp(opName) {
    if (!Object.prototype.hasOwnProperty.call(active, opName)) {
      throw new Error(`Unknown async operation: ${opName}`);
    }
  }

  function isRunning(opName) {
    assertKnownOp(opName);
    return active[opName];
  }

  function anyRunning() {
    return ASYNC_OPS.some((op) => active[op]);
  }

  function getGeneration() {
    return generation;
  }

  function begin(opName) {
    assertKnownOp(opName);
    if (active[opName]) return null;
    active[opName] = true;
    const tokenGen = generation;
    let ended = false;
    return {
      opName,
      generation: tokenGen,
      isCurrent() {
        return tokenGen === generation;
      },
      end() {
        if (ended) return;
        ended = true;
        if (tokenGen === generation) {
          active[opName] = false;
        }
      },
    };
  }

  function cancelOp(opName) {
    assertKnownOp(opName);
    generation += 1;
    active[opName] = false;
    return generation;
  }

  function invalidateAll() {
    generation += 1;
    ASYNC_OPS.forEach((op) => {
      active[op] = false;
    });
    return generation;
  }

  async function runGuarded(opName, workFn, onApply, onStateChange) {
    const handle = begin(opName);
    if (!handle) return { executed: false, stale: false, applied: false };
    if (typeof onStateChange === 'function') onStateChange();
    try {
      const result = await workFn(handle);
      if (!handle.isCurrent()) {
        return { executed: true, stale: true, applied: false };
      }
      if (typeof onApply === 'function') {
        await onApply(result, handle);
      }
      return { executed: true, stale: !handle.isCurrent(), applied: true, result };
    } catch (err) {
      if (!handle.isCurrent()) {
        return { executed: true, stale: true, applied: false, discardedError: err };
      }
      throw err;
    } finally {
      const stillCurrent = handle.isCurrent();
      handle.end();
      if (stillCurrent && typeof onStateChange === 'function') {
        onStateChange();
      }
    }
  }

  return {
    isRunning,
    anyRunning,
    getGeneration,
    begin,
    cancelOp,
    invalidateAll,
    runGuarded,
  };
}
