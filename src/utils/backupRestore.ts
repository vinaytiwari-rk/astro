import type { BirthInput, CalcSettings } from '../astro/types';
import { DEFAULT_SETTINGS } from '../data/cities';
import type { AppLanguage } from '../i18n/translations';

export const BACKUP_SCHEMA_VERSION = '1.0' as const;

export const STORAGE_KEYS_MAP = {
  profiles: 'jyotish_hora_profiles_v1',
  activeProfileId: 'jyotish_hora_active_v1',
  settings: 'jyotish_hora_settings_v1',
  theme: 'jyotish_hora_theme_v1',
  language: 'jyotish_hora_lang_v1',
  astrologerFooter: 'av_astrologer_footer_v1',
} as const;

export type BackupConflictStrategy = 'merge_skip_existing' | 'merge_rename_duplicates' | 'replace_all';

export interface AstroBackupPayload {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  appName: 'AV Astro Vibe';
  exportedAtIso: string;
  profiles: BirthInput[];
  activeProfileId: string;
  settings: CalcSettings;
  theme: 'light' | 'dark';
  language: AppLanguage;
  astrologerFooter?: string;
  profileScopedStorage: Record<string, unknown>;
}

export interface BackupPreviewSummary {
  valid: boolean;
  error?: string;
  payload?: AstroBackupPayload;
  profileCount: number;
  existingDuplicateCount: number;
  scopedRecordCount: number;
  exportedAtIso: string;
}

const SCOPED_PREFIXES = [
  'av_life_events_research_v1_',
  'av_actual_life_events_',
  'av_client_diary_',
] as const;

function isValidBirthInput(item: unknown): item is BirthInput {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.name === 'string' &&
    typeof obj.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(obj.date) &&
    typeof obj.time === 'string' &&
    typeof obj.city === 'string' &&
    typeof obj.latitude === 'number' &&
    Number.isFinite(obj.latitude) &&
    typeof obj.longitude === 'number' &&
    Number.isFinite(obj.longitude)
  );
}

export function collectLocalBackup(params: {
  profiles: BirthInput[];
  activeProfileId: string;
  settings: CalcSettings;
  theme: 'light' | 'dark';
  language: AppLanguage;
}): AstroBackupPayload {
  const profileScopedStorage: Record<string, unknown> = {};
  let astrologerFooter: string | undefined;

  if (typeof localStorage !== 'undefined') {
    try {
      astrologerFooter = localStorage.getItem(STORAGE_KEYS_MAP.astrologerFooter) ?? undefined;
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (SCOPED_PREFIXES.some((prefix) => key.startsWith(prefix))) {
          const raw = localStorage.getItem(key);
          if (raw) {
            try {
              profileScopedStorage[key] = JSON.parse(raw);
            } catch {
              profileScopedStorage[key] = raw;
            }
          }
        }
      }
    } catch {
      // Ignore restricted storage environments
    }
  }

  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appName: 'AV Astro Vibe',
    exportedAtIso: new Date().toISOString(),
    profiles: params.profiles,
    activeProfileId: params.activeProfileId,
    settings: params.settings,
    theme: params.theme,
    language: params.language,
    astrologerFooter,
    profileScopedStorage,
  };
}

export function validateAndPreviewBackup(
  rawJson: string,
  currentProfiles: BirthInput[]
): BackupPreviewSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      error: 'Invalid JSON file format.',
      profileCount: 0,
      existingDuplicateCount: 0,
      scopedRecordCount: 0,
      exportedAtIso: '',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      valid: false,
      error: 'Backup root must be a JSON object.',
      profileCount: 0,
      existingDuplicateCount: 0,
      scopedRecordCount: 0,
      exportedAtIso: '',
    };
  }

  const root = parsed as Record<string, unknown>;
  if (root.schemaVersion !== BACKUP_SCHEMA_VERSION || !Array.isArray(root.profiles)) {
    return {
      valid: false,
      error: 'Unsupported backup schema or missing profiles array.',
      profileCount: 0,
      existingDuplicateCount: 0,
      scopedRecordCount: 0,
      exportedAtIso: '',
    };
  }

  const validProfiles = root.profiles.filter(isValidBirthInput);
  if (validProfiles.length === 0) {
    return {
      valid: false,
      error: 'Backup contains zero valid Kundali profiles.',
      profileCount: 0,
      existingDuplicateCount: 0,
      scopedRecordCount: 0,
      exportedAtIso: '',
    };
  }

  const existingIds = new Set(currentProfiles.map((p) => p.id));
  const duplicateCount = validProfiles.filter((p) => existingIds.has(p.id)).length;
  const scopedRaw =
    root.profileScopedStorage && typeof root.profileScopedStorage === 'object'
      ? (root.profileScopedStorage as Record<string, unknown>)
      : {};

  const payload: AstroBackupPayload = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appName: 'AV Astro Vibe',
    exportedAtIso: typeof root.exportedAtIso === 'string' ? root.exportedAtIso : new Date().toISOString(),
    profiles: validProfiles,
    activeProfileId:
      typeof root.activeProfileId === 'string' ? root.activeProfileId : validProfiles[0].id,
    settings:
      root.settings && typeof root.settings === 'object'
        ? { ...DEFAULT_SETTINGS, ...(root.settings as Partial<CalcSettings>) }
        : DEFAULT_SETTINGS,
    theme: root.theme === 'dark' ? 'dark' : 'light',
    language: root.language === 'hi' ? 'hi' : 'en',
    astrologerFooter: typeof root.astrologerFooter === 'string' ? root.astrologerFooter : undefined,
    profileScopedStorage: scopedRaw,
  };

  return {
    valid: true,
    payload,
    profileCount: validProfiles.length,
    existingDuplicateCount: duplicateCount,
    scopedRecordCount: Object.keys(scopedRaw).length,
    exportedAtIso: payload.exportedAtIso,
  };
}

export function applyBackupRestore(
  payload: AstroBackupPayload,
  currentProfiles: BirthInput[],
  strategy: BackupConflictStrategy
): {
  nextProfiles: BirthInput[];
  nextActiveId: string;
  nextSettings: CalcSettings;
  nextTheme: 'light' | 'dark';
  nextLanguage: AppLanguage;
  importedCount: number;
} {
  let nextProfiles: BirthInput[];
  let importedCount = 0;

  if (strategy === 'replace_all') {
    nextProfiles = payload.profiles;
    importedCount = payload.profiles.length;
  } else if (strategy === 'merge_skip_existing') {
    const existingIds = new Set(currentProfiles.map((p) => p.id));
    const additions = payload.profiles.filter((p) => !existingIds.has(p.id));
    importedCount = additions.length;
    nextProfiles = [...additions, ...currentProfiles];
  } else {
    // merge_rename_duplicates
    const existingIds = new Set(currentProfiles.map((p) => p.id));
    const additions = payload.profiles.map((p, idx) => {
      if (!existingIds.has(p.id)) return p;
      const newId = `${p.id}_restored_${Date.now()}_${idx}`;
      return { ...p, id: newId, name: `${p.name} (Restored)` };
    });
    importedCount = additions.length;
    nextProfiles = [...additions, ...currentProfiles];
  }

  if (typeof localStorage !== 'undefined') {
    try {
      if (payload.astrologerFooter !== undefined) {
        localStorage.setItem(STORAGE_KEYS_MAP.astrologerFooter, payload.astrologerFooter);
      }
      for (const [k, v] of Object.entries(payload.profileScopedStorage || {})) {
        if (!SCOPED_PREFIXES.some((prefix) => k.startsWith(prefix))) continue;
        localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      }
    } catch {
      // Ignore quota errors
    }
  }

  const nextActiveId = nextProfiles.some((p) => p.id === payload.activeProfileId)
    ? payload.activeProfileId
    : nextProfiles[0]?.id || '';

  return {
    nextProfiles,
    nextActiveId,
    nextSettings: payload.settings,
    nextTheme: payload.theme,
    nextLanguage: payload.language,
    importedCount,
  };
}

export function downloadBackupJsonFile(payload: AstroBackupPayload): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `av-astro-vibe-backup-${payload.exportedAtIso.slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
