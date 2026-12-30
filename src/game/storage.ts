/**
 * Safe localStorage wrapper that tolerates denied storage, private browsing limits,
 * and corrupted JSON without crashing the application.
 */

let storageAvailableCache: boolean | null = null;

export function isStorageAvailable(): boolean {
  if (storageAvailableCache !== null) return storageAvailableCache;
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      storageAvailableCache = false;
      return false;
    }
    const probeKey = '__nans_storage_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    storageAvailableCache = true;
    return true;
  } catch {
    storageAvailableCache = false;
    return false;
  }
}

export function safeReadJSON<T>(
  key: string,
  fallback: T,
  validator?: (value: unknown) => value is T
): { value: T; error?: string } {
  if (!isStorageAvailable()) {
    return { value: fallback, error: 'Browser storage is unavailable in this session.' };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return { value: fallback };
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return { value: fallback, error: `Saved data for "${key}" was invalid and was safely skipped.` };
    }
    return { value: parsed as T };
  } catch {
    return { value: fallback, error: `Saved data for "${key}" could not be read and was safely skipped.` };
  }
}

export function safeWriteJSON<T>(key: string, value: T): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemove(key: string): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  activeAuctionGame: 'nans.auction120s.activeGame.v1',
  savedHouseRules: 'nans.auction120s.houseRules.v1',
  digitalHistory: 'nans.auction120s.digitalHistory.v1',
  manualScorePad: 'nans.manualScorePad.v1',
  gameRuleNotes: 'nans.ruleNotes.v1',
  settings: 'nans.settings.v1',
} as const;
