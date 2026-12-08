/**
 * Offline local progress persistence & clean session reset (Blueprint v1.0 Bab XIII §13.3).
 * Never sends data externally; reset removes all previous student identity and answers.
 */
const STORAGE_KEY = 'ghs_smart_greenhouse_session_v1';

export function saveLocalSession(snapshot, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function loadLocalSession(storage = globalThis.localStorage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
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
