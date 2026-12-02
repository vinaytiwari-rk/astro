import { APP_BUILD_CODE, APP_MANIFEST_URL, APP_VERSION } from '../version';

export interface RemoteAppManifest {
  version: string;
  buildCode: number;
  minSupportedBuild?: number;
  releasedAt?: string;
  title?: string;
  notes?: string[];
  apkUrl?: string;
  releasePageUrl?: string;
}

export interface InstalledAppInfo {
  version: string;
  buildCode: number;
  isNativeAndroid: boolean;
  canInstallPackages: boolean;
}

export interface UpdateCheckResult {
  installed: InstalledAppInfo;
  remote: RemoteAppManifest | null;
  hasUpdate: boolean;
  checkedAt: number;
  error?: string;
}

interface NativeUpdaterBridge {
  getInstalledVersionCode?: () => number;
  getInstalledVersionName?: () => string;
  canInstallPackages?: () => boolean;
  openInstallPermissionSettings?: () => void;
  downloadAndInstallApk?: (apkUrl: string) => void;
}

function getNativeBridge(): NativeUpdaterBridge | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AndroidAppUpdater?: NativeUpdaterBridge;
  };
  return w.AndroidAppUpdater ?? null;
}

export function getInstalledAppInfo(): InstalledAppInfo {
  const bridge = getNativeBridge();
  if (bridge && typeof bridge.getInstalledVersionCode === 'function') {
    try {
      const code = Number(bridge.getInstalledVersionCode()) || APP_BUILD_CODE;
      const name =
        typeof bridge.getInstalledVersionName === 'function'
          ? bridge.getInstalledVersionName() || APP_VERSION
          : APP_VERSION;
      const canInstall =
        typeof bridge.canInstallPackages === 'function'
          ? Boolean(bridge.canInstallPackages())
          : true;
      return {
        version: name,
        buildCode: code,
        isNativeAndroid: true,
        canInstallPackages: canInstall,
      };
    } catch {
      // ignore bridge errors
    }
  }
  return {
    version: APP_VERSION,
    buildCode: APP_BUILD_CODE,
    isNativeAndroid: false,
    canInstallPackages: true,
  };
}

const GITHUB_RAW_MANIFEST_URL =
  'https://raw.githubusercontent.com/vinaytiwari-rk/astro/main/public/app-version.json';

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  const installed = getInstalledAppInfo();
  const checkedAt = Date.now();
  const candidates: string[] = [];

  if (
    typeof window !== 'undefined' &&
    window.location?.protocol?.startsWith('http') &&
    window.location?.hostname !== 'localhost'
  ) {
    candidates.push(`/app-version.json?t=${checkedAt}`);
  }
  candidates.push(`${APP_MANIFEST_URL}?t=${checkedAt}`);
  candidates.push(`${GITHUB_RAW_MANIFEST_URL}?t=${checkedAt}`);

  for (const url of candidates) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = (await res.json()) as RemoteAppManifest;
      if (json && typeof json.buildCode === 'number') {
        const hasUpdate = json.buildCode > installed.buildCode;
        return {
          installed,
          remote: json,
          hasUpdate,
          checkedAt,
        };
      }
    } catch {
      // try next candidate
    }
  }

  return {
    installed,
    remote: null,
    hasUpdate: false,
    checkedAt,
    error: 'Could not reach update server. Please verify internet connectivity.',
  };
}

export function startInPlaceAppUpdate(remote: RemoteAppManifest | null): {
  startedNative: boolean;
  needsPermission?: boolean;
} {
  const bridge = getNativeBridge();
  const apkUrl = remote?.apkUrl || '';

  if (bridge && typeof bridge.downloadAndInstallApk === 'function' && apkUrl) {
    if (
      typeof bridge.canInstallPackages === 'function' &&
      !bridge.canInstallPackages() &&
      typeof bridge.openInstallPermissionSettings === 'function'
    ) {
      bridge.openInstallPermissionSettings();
      return { startedNative: false, needsPermission: true };
    }
    bridge.downloadAndInstallApk(apkUrl);
    return { startedNative: true };
  }

  // Fallback for PWA / Mobile Web: clear caches and reload cleanly
  if (typeof window !== 'undefined') {
    const win = window as Window & { caches?: CacheStorage };
    if (win.caches) {
      win.caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => win.caches?.delete(k))))
        .catch(() => {})
        .finally(() => {
          win.location.reload();
        });
      return { startedNative: false };
    }
    win.location.reload();
  }
  return { startedNative: false };
}
