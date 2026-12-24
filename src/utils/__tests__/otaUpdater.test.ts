import { describe, expect, it } from 'vitest';
import { shouldDownloadOtaBundle } from '../otaUpdater';
import type { RemoteAppManifest } from '../appUpdater';

const baseRemote: RemoteAppManifest = {
  version: '2.24.26',
  buildCode: 88,
  otaVersion: '2.24.26+abc1234',
  otaCommit: 'abc1234',
  otaBundleUrl: 'https://astrovibeav.vercel.app/ota/av-astro-vibe-web.zip',
  otaSha256: 'deadbeef',
};

describe('OTA live update decision logic', () => {
  it('skips when OTA fields are absent in manifest', () => {
    const res = shouldDownloadOtaBundle({
      remote: { version: '2.24.26', buildCode: 88 },
      installedBuildCode: 88,
      activeBundleVersion: 'builtin',
      builtinCommitSha: '0000000',
    });
    expect(res.shouldDownload).toBe(false);
    expect(res.reason).toBe('no_ota_manifest');
  });

  it('skips OTA when minSupportedBuild requires a native APK upgrade', () => {
    const res = shouldDownloadOtaBundle({
      remote: { ...baseRemote, minSupportedBuild: 89 },
      installedBuildCode: 88,
      activeBundleVersion: 'builtin',
      builtinCommitSha: '0000000',
    });
    expect(res.shouldDownload).toBe(false);
    expect(res.reason).toBe('requires_native_apk_upgrade');
  });

  it('skips when builtin APK commit already matches remote otaCommit', () => {
    const res = shouldDownloadOtaBundle({
      remote: baseRemote,
      installedBuildCode: 88,
      activeBundleVersion: 'builtin',
      builtinCommitSha: 'abc1234',
    });
    expect(res.shouldDownload).toBe(false);
    expect(res.reason).toBe('builtin_matches_commit');
  });

  it('downloads when builtin APK commit differs from remote otaCommit', () => {
    const res = shouldDownloadOtaBundle({
      remote: baseRemote,
      installedBuildCode: 88,
      activeBundleVersion: 'builtin',
      builtinCommitSha: '1111111',
    });
    expect(res.shouldDownload).toBe(true);
    expect(res.reason).toBe('newer_than_builtin');
  });

  it('skips when already running the same OTA bundle version', () => {
    const res = shouldDownloadOtaBundle({
      remote: baseRemote,
      installedBuildCode: 88,
      activeBundleVersion: '2.24.26+abc1234',
      builtinCommitSha: '1111111',
    });
    expect(res.shouldDownload).toBe(false);
    expect(res.reason).toBe('already_on_ota_version');
  });

  it('downloads when a newer OTA bundle version is published', () => {
    const res = shouldDownloadOtaBundle({
      remote: { ...baseRemote, otaVersion: '2.24.26+def5678', otaCommit: 'def5678' },
      installedBuildCode: 88,
      activeBundleVersion: '2.24.26+abc1234',
      builtinCommitSha: '1111111',
    });
    expect(res.shouldDownload).toBe(true);
    expect(res.reason).toBe('newer_ota_version');
  });
});
