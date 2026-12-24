import { APP_BUILD_CODE, APP_MANIFEST_URL, APP_VERSION } from '../version';
import { syncOtaBundleInBackground } from './otaUpdater';

export interface RemoteAppManifest {
  version: string;
  buildCode: number;
  minSupportedBuild?: number;
  releasedAt?: string;
  title?: string;
  notes?: string[];
  apkUrl?: string;
  releasePageUrl?: string;
  otaVersion?: string;
  otaCommit?: string;
  otaBundleUrl?: string;
  otaSha256?: string;
  otaSizeBytes?: number;
  otaBuiltAt?: string;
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

const GITHUB_RELEASES_TAG_API =
  'https://api.github.com/repos/vinaytiwari-rk/astro/releases/tags';

interface GitHubReleaseAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
}

interface GitHubReleasePayload {
  tag_name?: string;
  assets?: GitHubReleaseAsset[];
}

async function resolveVerifiedApkUrl(version: string, manifestApkUrl?: string): Promise<string | null> {
  if (!manifestApkUrl) return null;
  if (!manifestApkUrl.includes('github.com/vinaytiwari-rk/astro/releases/download/')) {
    return manifestApkUrl;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${GITHUB_RELEASES_TAG_API}/v${version}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const rel = (await res.json()) as GitHubReleasePayload;
    const apk = rel.assets?.find(
      (a) => a.name && a.name.toLowerCase().endsWith('.apk') && (a.size ?? 0) > 1000 && a.browser_download_url
    );
    return apk?.browser_download_url ?? null;
  } catch {
    return null;
  }
}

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
        // Trigger background Capacitor OTA web-bundle sync on native Android
        void syncOtaBundleInBackground(json, installed.buildCode);
        let hasUpdate = json.buildCode > installed.buildCode;
        let verifiedRemote: RemoteAppManifest = { ...json };
        delete verifiedRemote.releasePageUrl;
        if (hasUpdate && installed.isNativeAndroid) {
          const verifiedApk = await resolveVerifiedApkUrl(json.version, json.apkUrl);
          if (!verifiedApk) {
            // Do not advertise an APK download until the built APK asset is live on the release endpoint
            hasUpdate = false;
          } else {
            verifiedRemote.apkUrl = verifiedApk;
          }
        }
        return {
          installed,
          remote: verifiedRemote,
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
