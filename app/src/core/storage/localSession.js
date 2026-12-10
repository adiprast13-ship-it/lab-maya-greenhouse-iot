/**
 * Offline local progress persistence, schema verification & clean session reset
 * (Blueprint v1.0 Bab XIII §13.3 + Codex Audit GHS-REV-005).
 * Never sends data externally; rejects corrupted/untrusted snapshots safely.
 */
const STORAGE_KEY = 'ghs_smart_greenhouse_session_v1';
export const SNAPSHOT_SCHEMA_VERSION = 2;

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
