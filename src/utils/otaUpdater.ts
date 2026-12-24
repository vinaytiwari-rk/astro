import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import type { RemoteAppManifest } from './appUpdater';

declare const __BUILD_COMMIT_SHA__: string | undefined;

export interface OtaSyncStatus {
  state: 'idle' | 'checking' | 'downloading' | 'ready' | 'up_to_date' | 'skipped' | 'error';
  activeVersion?: string;
  pendingVersion?: string;
  bundleId?: string;
  message?: string;
}

const OTA_STATUS_EVENT = 'av-ota-status';

let otaReadyNotified = false;
let pendingBundleId: string | null = null;
let lastOtaStatus: OtaSyncStatus = { state: 'idle' };

function emitOtaStatus(status: OtaSyncStatus): void {
  lastOtaStatus = status;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<OtaSyncStatus>(OTA_STATUS_EVENT, { detail: status }));
  }
}

export function getLastOtaStatus(): OtaSyncStatus {
  return lastOtaStatus;
}

export function isNativeAndroidCapacitor(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function getBuildCommitSha(): string {
  try {
    return typeof __BUILD_COMMIT_SHA__ === 'string' && __BUILD_COMMIT_SHA__
      ? __BUILD_COMMIT_SHA__
      : 'dev';
  } catch {
    return 'dev';
  }
}

/**
 * Determine whether a remote OTA web bundle is newer than the currently active
 * Capacitor bundle without triggering redundant downloads.
 */
export function shouldDownloadOtaBundle(params: {
  remote: RemoteAppManifest | null;
  installedBuildCode: number;
  activeBundleVersion: string;
  builtinCommitSha: string;
}): { shouldDownload: boolean; reason: string } {
  const { remote, installedBuildCode, activeBundleVersion, builtinCommitSha } = params;
  if (!remote?.otaBundleUrl || !remote.otaVersion) {
    return { shouldDownload: false, reason: 'no_ota_manifest' };
  }
  if (
    typeof remote.minSupportedBuild === 'number' &&
    remote.minSupportedBuild > installedBuildCode
  ) {
    return { shouldDownload: false, reason: 'requires_native_apk_upgrade' };
  }
  if (activeBundleVersion === 'builtin' || !activeBundleVersion) {
    if (remote.otaCommit && remote.otaCommit === builtinCommitSha) {
      return { shouldDownload: false, reason: 'builtin_matches_commit' };
    }
    return { shouldDownload: true, reason: 'newer_than_builtin' };
  }
  if (activeBundleVersion === remote.otaVersion) {
    return { shouldDownload: false, reason: 'already_on_ota_version' };
  }
  return { shouldDownload: true, reason: 'newer_ota_version' };
}

/**
 * Must be called on startup in native Android so CapacitorUpdater marks the
 * running bundle healthy and avoids automatic rollback.
 */
export async function notifyOtaBundleReady(): Promise<void> {
  if (!isNativeAndroidCapacitor() || otaReadyNotified) return;
  try {
    await CapacitorUpdater.notifyAppReady();
    otaReadyNotified = true;
  } catch {
    // Non-fatal in case plugin is unavailable
  }
}

/**
 * Silently downloads and stages a new web bundle from Vercel OTA hosting so it
 * activates automatically on next app launch (or immediately via applyPendingOtaBundle).
 */
export async function syncOtaBundleInBackground(
  remote: RemoteAppManifest | null,
  installedBuildCode: number
): Promise<OtaSyncStatus> {
  if (!isNativeAndroidCapacitor()) {
    return { state: 'skipped', message: 'Web runtime updates directly on reload.' };
  }

  await notifyOtaBundleReady();
  emitOtaStatus({ state: 'checking' });

  try {
    const current = await CapacitorUpdater.current();
    const activeVersion = current?.bundle?.version || 'builtin';
    const decision = shouldDownloadOtaBundle({
      remote,
      installedBuildCode,
      activeBundleVersion: activeVersion,
      builtinCommitSha: getBuildCommitSha(),
    });

    if (!decision.shouldDownload || !remote?.otaBundleUrl || !remote.otaVersion) {
      const status: OtaSyncStatus = {
        state: decision.reason === 'requires_native_apk_upgrade' ? 'skipped' : 'up_to_date',
        activeVersion,
        message: decision.reason,
      };
      emitOtaStatus(status);
      return status;
    }

    emitOtaStatus({
      state: 'downloading',
      activeVersion,
      pendingVersion: remote.otaVersion,
    });

    const bundle = await CapacitorUpdater.download({
      url: remote.otaBundleUrl,
      version: remote.otaVersion,
      ...(remote.otaSha256 ? { checksum: remote.otaSha256 } : {}),
    });

    await CapacitorUpdater.next({ id: bundle.id });
    pendingBundleId = bundle.id;

    const readyStatus: OtaSyncStatus = {
      state: 'ready',
      activeVersion,
      pendingVersion: remote.otaVersion,
      bundleId: bundle.id,
      message: 'Web update staged automatically for next launch.',
    };
    emitOtaStatus(readyStatus);
    return readyStatus;
  } catch (err) {
    const errorStatus: OtaSyncStatus = {
      state: 'error',
      message: err instanceof Error ? err.message : 'OTA sync failed',
    };
    emitOtaStatus(errorStatus);
    return errorStatus;
  }
}

export async function applyPendingOtaBundle(): Promise<boolean> {
  if (!isNativeAndroidCapacitor() || !pendingBundleId) return false;
  try {
    await CapacitorUpdater.set({ id: pendingBundleId });
    return true;
  } catch {
    return false;
  }
}
