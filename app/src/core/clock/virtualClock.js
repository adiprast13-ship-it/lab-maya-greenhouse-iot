/**
 * Monotonic virtual clock (Blueprint v1.0 Bab VI §6.4).
 * Accelerated time always executes every 1-second logical tick so timeouts/thresholds are never skipped.
 */
export function createVirtualClock(initialSec = 0) {
  let nowSec = Math.max(0, Math.floor(initialSec));
  let paused = false;

  function getNowSec() {
    return nowSec;
  }

  function isPaused() {
    return paused;
  }

  function setPaused(value) {
    paused = Boolean(value);
    return paused;
  }

  function advanceSeconds(seconds, onTick) {
    if (paused) return 0;
    const steps = Math.max(0, Math.floor(seconds));
    for (let i = 0; i < steps; i++) {
      nowSec += 1;
      if (onTick) onTick(1, nowSec);
    }
    return steps;
  }

  function advanceMinutes(minutes, onTick) {
    return advanceSeconds(Math.round(minutes * 60), onTick);
  }

  function advanceHours(hours, onTick) {
    return advanceSeconds(Math.round(hours * 3600), onTick);
  }

  function reset(startSec = 0) {
    nowSec = Math.max(0, Math.floor(startSec));
    paused = false;
  }

  function getClockDisplay() {
    // Simulation starts at Day 1, 07:00:00 morning
    const baseSec = 7 * 3600 + nowSec;
    const day = Math.floor(baseSec / 86400) + 1;
    const secInDay = baseSec % 86400;
    const hh = Math.floor(secInDay / 3600);
    const mm = Math.floor((secInDay % 3600) / 60);
    const ss = secInDay % 60;
    const pad = (n) => String(n).padStart(2, '0');

    let phase = 'Pagi';
    let sunlightFactor = 1.0;
    if (hh >= 11 && hh < 15) {
      phase = 'Siang';
      sunlightFactor = 1.15;
    } else if (hh >= 15 && hh < 18) {
      phase = 'Sore';
      sunlightFactor = 0.88;
    } else if (hh >= 18 || hh < 6) {
      phase = 'Malam';
      sunlightFactor = 0.58;
    }

    return {
      day,
      hour: hh,
      label: `Hari ${day} • ${pad(hh)}:${pad(mm)}:${pad(ss)} (${phase})`,
      phase,
      sunlightFactor,
    };
  }

  return {
    getNowSec,
    isPaused,
    setPaused,
    advanceSeconds,
    advanceMinutes,
    advanceHours,
    reset,
    getClockDisplay,
  };
}
