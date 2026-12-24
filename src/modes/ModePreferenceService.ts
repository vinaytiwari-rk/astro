import { DEFAULT_SETTINGS } from '../data/cities';

export type AstrologyMode = 'personal' | 'world' | 'vastu';
export type DualModeScreenState = AstrologyMode | 'selector';

export const DUAL_MODE_STORAGE_KEYS = {
  preferredMode: 'av_dual_astrology_mode_v1',
  settings: 'jyotish_hora_settings_v1',
  personalLastHash: 'av_personal_last_hash_v1',
  mediniLastHash: 'av_medini_last_hash_v1',
  workContext: 'av_dual_work_context_v1',
} as const;

export interface DualWorkContextSnapshot {
  personalHash: string;
  mediniHash: string;
  lastSwitchedAt: number;
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore storage restriction
  }
  return null;
}

export function isMediniHash(rawHash: string): boolean {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return cleaned === 'medini' || cleaned.startsWith('medini/');
}

export function isVastuHash(rawHash: string): boolean {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return cleaned === 'vastu' || cleaned.startsWith('vastu/');
}

export function isSelectorHash(rawHash: string): boolean {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return cleaned === 'mode-selector' || cleaned === 'select-mode';
}

/**
 * Loads the persisted astrology mode from both the existing settings store
 * (jyotish_hora_settings_v1) and the dedicated dual-mode key so mode choice
 * survives refreshes, Capacitor Android restarts, and backups.
 */
export function loadPreferredMode(): AstrologyMode | null {
  const storage = getSafeStorage();
  if (!storage) return null;

  try {
    const settingsRaw = storage.getItem(DUAL_MODE_STORAGE_KEYS.settings);
    if (settingsRaw) {
      const parsed = JSON.parse(settingsRaw) as Record<string, unknown>;
      if (
        parsed?.preferredAstrologyMode === 'personal' ||
        parsed?.preferredAstrologyMode === 'world' ||
        parsed?.preferredAstrologyMode === 'vastu'
      ) {
        return parsed.preferredAstrologyMode;
      }
    }
  } catch {
    // ignore malformed settings JSON
  }

  try {
    const direct = storage.getItem(DUAL_MODE_STORAGE_KEYS.preferredMode);
    if (direct === 'personal' || direct === 'world' || direct === 'vastu') {
      return direct;
    }
  } catch {
    // ignore storage errors
  }

  return null;
}

/**
 * Saves selected astrology mode across dedicated storage and the existing
 * CalcSettings persistence object without disturbing any existing fields.
 */
export function savePreferredMode(mode: AstrologyMode): void {
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    storage.setItem(DUAL_MODE_STORAGE_KEYS.preferredMode, mode);
  } catch {
    // ignore storage errors
  }

  try {
    const raw = storage.getItem(DUAL_MODE_STORAGE_KEYS.settings);
    const base = raw ? (JSON.parse(raw) as Record<string, unknown>) : { ...DEFAULT_SETTINGS };
    base.preferredAstrologyMode = mode;
    storage.setItem(DUAL_MODE_STORAGE_KEYS.settings, JSON.stringify(base));
  } catch {
    // ignore storage errors
  }
}

export function clearPreferredMode(): void {
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    storage.removeItem(DUAL_MODE_STORAGE_KEYS.preferredMode);
    const raw = storage.getItem(DUAL_MODE_STORAGE_KEYS.settings);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      delete parsed.preferredAstrologyMode;
      storage.setItem(DUAL_MODE_STORAGE_KEYS.settings, JSON.stringify(parsed));
    }
  } catch {
    // ignore storage errors
  }
}

export function saveModeRouteHash(mode: AstrologyMode, rawHash: string): void {
  const storage = getSafeStorage();
  if (!storage) return;
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned || isSelectorHash(cleaned)) return;

  try {
    if (mode === 'world') {
      if (isMediniHash(cleaned)) {
        storage.setItem(DUAL_MODE_STORAGE_KEYS.mediniLastHash, cleaned);
      }
    } else if (!isMediniHash(cleaned)) {
      storage.setItem(DUAL_MODE_STORAGE_KEYS.personalLastHash, cleaned);
    }
  } catch {
    // ignore
  }
}

export function loadModeRouteHash(mode: AstrologyMode): string | null {
  const storage = getSafeStorage();
  if (!storage) return null;
  try {
    const key =
      mode === 'world'
        ? DUAL_MODE_STORAGE_KEYS.mediniLastHash
        : DUAL_MODE_STORAGE_KEYS.personalLastHash;
    const val = storage.getItem(key);
    return val && val.trim().length > 0 ? val.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Determines which screen opens on launch:
 * 1. Explicit #medini hash -> 'world'
 * 2. Explicit #mode-selector hash -> 'selector'
 * 3. Saved preference -> previously selected mode
 * 4. First launch (no saved preference) -> 'selector'
 */
export function resolveInitialScreenState(): DualModeScreenState {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash || '';
    if (isSelectorHash(hash)) return 'selector';
    if (isMediniHash(hash)) return 'world';
    if (isVastuHash(hash)) return 'vastu';
  }

  const saved = loadPreferredMode();
  if (saved === 'personal' || saved === 'world' || saved === 'vastu') {
    return saved;
  }

  return 'selector';
}
