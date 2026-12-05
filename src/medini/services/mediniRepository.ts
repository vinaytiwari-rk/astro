import { resolveMediniApiUrl } from '../mediniApiBase';
import type {
  ClassicalSamhitaRule,
  CountryChartCandidate,
  MediniBackendHealth,
  MediniSettings,
} from '../types';

export const MEDINI_STORAGE_KEYS = {
  settings: 'av_medini_settings_v1',
  customCharts: 'av_medini_custom_charts_v1',
  experimentalRules: 'av_medini_experimental_rules_v1',
} as const;

export const DEFAULT_MEDINI_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: new Date().getFullYear(),
};

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

/**
 * Best-effort IndexedDB write alongside synchronous localStorage fallback so
 * larger Medini records survive across web browsers and Capacitor Android WebView.
 */
async function writeToIndexedDb(storeName: string, key: string, value: unknown): Promise<void> {
  try {
    if (typeof indexedDB === 'undefined') return;
    await new Promise<void>((resolve) => {
      const req = indexedDB.open('av_medini_db_v1', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv_store')) {
          db.createObjectStore('kv_store');
        }
      };
      req.onsuccess = () => {
        try {
          const db = req.result;
          const tx = db.transaction('kv_store', 'readwrite');
          tx.objectStore('kv_store').put(value, `${storeName}:${key}`);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            resolve();
          };
        } catch {
          resolve();
        }
      };
      req.onerror = () => resolve();
    });
  } catch {
    // fallback gracefully
  }
}

export function loadMediniSettings(): MediniSettings {
  const storage = getSafeLocalStorage();
  if (!storage) return DEFAULT_MEDINI_SETTINGS;
  try {
    const raw = storage.getItem(MEDINI_STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_MEDINI_SETTINGS;
    return { ...DEFAULT_MEDINI_SETTINGS, ...(JSON.parse(raw) as Partial<MediniSettings>) };
  } catch {
    return DEFAULT_MEDINI_SETTINGS;
  }
}

export function saveMediniSettings(next: MediniSettings): void {
  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.setItem(MEDINI_STORAGE_KEYS.settings, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  void writeToIndexedDb('settings', 'active', next);
}

export function loadCustomCountryCharts(): CountryChartCandidate[] {
  const storage = getSafeLocalStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(MEDINI_STORAGE_KEYS.customCharts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CountryChartCandidate[]) : [];
  } catch {
    return [];
  }
}

export function addCustomCountryChart(chart: CountryChartCandidate): CountryChartCandidate[] {
  const existing = loadCustomCountryCharts();
  const next = [...existing.filter((c) => c.chartId !== chart.chartId), chart];
  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.setItem(MEDINI_STORAGE_KEYS.customCharts, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  void writeToIndexedDb('charts', 'custom_country_charts', next);
  return next;
}

export function loadExperimentalRules(): ClassicalSamhitaRule[] {
  const storage = getSafeLocalStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(MEDINI_STORAGE_KEYS.experimentalRules);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClassicalSamhitaRule[]) : [];
  } catch {
    return [];
  }
}

/**
 * Safeguards classical integrity: user-authored rules added locally are ALWAYS
 * tagged `experimental` and never silently promoted to `verified_source`.
 */
export function addExperimentalRule(
  rule: Omit<ClassicalSamhitaRule, 'ruleStatus' | 'sourceId'> & { ruleStatus?: 'experimental' }
): ClassicalSamhitaRule[] {
  const safeRule: ClassicalSamhitaRule = {
    ...rule,
    sourceId: 'medini_research_interpretations',
    ruleStatus: 'experimental',
  };
  const existing = loadExperimentalRules();
  const next = [...existing.filter((r) => r.ruleId !== safeRule.ruleId), safeRule];
  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.setItem(MEDINI_STORAGE_KEYS.experimentalRules, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  void writeToIndexedDb('classical', 'experimental_rules', next);
  return next;
}

export async function probeMediniBackendHealth(): Promise<MediniBackendHealth> {
  const fallbackResult: MediniBackendHealth = {
    storageMode: 'fallback_offline',
    postgresConfigured: false,
    mediniSchemaReady: false,
    adminWritesEnabled: false,
    checkedAtIso: new Date().toISOString(),
    note: 'Using local IndexedDB + localStorage offline store cleanly (PostgreSQL DATABASE_URL optional on server).',
  };

  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return fallbackResult;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(resolveMediniApiUrl('/api/medini/health'), { cache: 'no-store', signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return fallbackResult;
    const json = (await res.json()) as {
      storageMode?: string;
      postgresConfigured?: boolean;
      mediniSchemaReady?: boolean;
      adminWritesEnabled?: boolean;
      warning?: string | null;
    };
    return {
      storageMode: json.storageMode === 'postgres' ? 'postgres' : 'fallback_offline',
      postgresConfigured: Boolean(json.postgresConfigured),
      mediniSchemaReady: Boolean(json.mediniSchemaReady),
      adminWritesEnabled: Boolean(json.adminWritesEnabled),
      checkedAtIso: new Date().toISOString(),
      note:
        json.storageMode === 'postgres'
          ? 'Connected to PostgreSQL `medini` schema.'
          : json.warning || fallbackResult.note,
    };
  } catch {
    return fallbackResult;
  }
}
