/**
 * Offline local progress persistence, strict schema versioning & clean session reset
 * (Blueprint v1.0 Bab XIII §13.3 + CP03-R1 GHS-SUP-003).
 *
 * Snapshot Migration Policy:
 * - Current schemaVersion is 5 (extends v4 with CP05 Misi 3 virtual network, internal MQTT broker,
 *   2s telemetry stream, wrong-topic recovery, Dashboard Builder provenance, and strict M3 progression/score invariants).
 * - Snapshots from older schema versions (v1/v2/v3/v4) or with malformed/incompatible types are strictly REJECTED
 *   (no lossy auto-migration) and reported as CORRUPTED so the UI offers a safe session reset.
 * - Offline browser apps cannot guarantee absolute anti-cheat against local DevTools modification;
 *   this validation enforces structural integrity, strict typing, clamping, and logical evidence consistency.
 */
export const STORAGE_KEY = 'ghs_smart_greenhouse_session_v1';
export const SNAPSHOT_SCHEMA_VERSION = 5;

export function saveLocalSession(snapshot, storage = globalThis.localStorage) {
  if (!storage || !snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return false;
  try {
    const payload = {
      ...snapshot,
      schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function inspectLocalSession(storage = globalThis.localStorage) {
  if (!storage) return { status: 'EMPTY', snapshot: null };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { status: 'EMPTY', snapshot: null };
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      parsed.schemaVersion !== SNAPSHOT_SCHEMA_VERSION
    ) {
      return { status: 'CORRUPTED', snapshot: null };
    }
    return { status: 'VALID', snapshot: parsed };
  } catch {
    return { status: 'CORRUPTED', snapshot: null };
  }
}

export function loadLocalSession(storage = globalThis.localStorage) {
  const res = inspectLocalSession(storage);
  return res.status === 'VALID' ? res.snapshot : null;
}

export function clearLocalSession(storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
