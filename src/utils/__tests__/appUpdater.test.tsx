import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { getInstalledAppInfo } from '../appUpdater';
import { AppUpdateModal } from '../../components/common/AppUpdateModal';

describe('App Updater & In-App Update Modal', () => {
  it('returns installed app metadata in web mode cleanly', () => {
    const info = getInstalledAppInfo();
    expect(info.version).toBeTruthy();
    expect(info.buildCode).toBeGreaterThanOrEqual(2);
    expect(info.isNativeAndroid).toBe(false);
  });

  it('renders AppUpdateModal cleanly when an update is available', () => {
    const html = renderToString(
      <LanguageProvider lang="en" setLang={() => {}}>
        <AppUpdateModal
          open={true}
          onClose={() => {}}
          checking={false}
          onRecheck={() => {}}
          updateState={{
            installed: {
              version: '1.1.0',
              buildCode: 2,
              isNativeAndroid: true,
              canInstallPackages: true,
            },
            remote: {
              version: '1.2.0',
              buildCode: 3,
              notes: ['In-place Android update support'],
              apkUrl: 'https://astrovibeav.vercel.app/downloads/av-astro-vibe-latest.apk',
            },
            hasUpdate: true,
            checkedAt: Date.now(),
          }}
        />
      </LanguageProvider>
    );
    expect(html).toContain('New App Update Available');
    expect(html).toContain('v1.2.0');
    expect(html).toContain('Install Update');
    expect(html).not.toContain('Open GitHub Release Page');
  });
});
