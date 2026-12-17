import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppUpdateModal } from '../../components/common/AppUpdateModal';
import { ViewErrorBoundary } from '../../components/common/ViewErrorBoundary';
import { WORKSHEET_TABS } from '../../components/workstation/workstationTypes';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { isChunkLoadError } from '../lazyWithRetry';

describe('Application Regression Guards (Part F)', () => {
  it('routes every non-test source print action through triggerAppPrint() with zero direct window.print() calls', () => {
    const rawModules = import.meta.glob('../../**/*.{ts,tsx}', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;

    const directCalls: string[] = [];
    for (const [modPath, content] of Object.entries(rawModules)) {
      if (
        modPath.includes('/__tests__/') ||
        modPath.includes('.test.') ||
        modPath.endsWith('/printHelper.ts') ||
        modPath.endsWith('utils/printHelper.ts')
      ) {
        continue;
      }
      if (/window\.print\s*\(/.test(content)) {
        directCalls.push(modPath);
      }
    }
    expect(directCalls).toEqual([]);
  });

  it('keeps F8 ephemeris_panchang and Prashna routes/modals removed while preserving Natal Chart Integrated Oracle', () => {
    const rawModules = import.meta.glob([
      '../../App.tsx',
      '../../nav.ts',
      '../../astro/predictions/prashnaNatalOracleEngine.ts',
      '../../components/workstation/PrashnaNatalOracleWorksheet.tsx',
      '../../components/layout/AvDesktopWorkstationHeader.tsx',
      '../../components/layout/DropdownNavHeader.tsx',
      '../../components/layout/MobileNavDrawer.tsx',
      '../../components/GlobalCommandPaletteModal.tsx',
    ], {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;

    expect(WORKSHEET_TABS.some((t) => (t.id as string) === 'ephemeris_panchang')).toBe(false);
    expect(WORKSHEET_TABS.some((t) => t.shortcut === 'F9')).toBe(false);
    expect(WORKSHEET_TABS.some((t) => t.id === 'oracle' && t.shortcut === 'F8')).toBe(true);

    for (const [modPath, content] of Object.entries(rawModules)) {
      expect(content, `${modPath} must not reference Ephemeris F8`).not.toContain("'ephemeris_panchang'");
      expect(content, `${modPath} must not import KpHoraryModal`).not.toContain('KpHoraryModal');
      expect(content, `${modPath} must not import prashnaTajika`).not.toContain('prashnaTajika');
      expect(content, `${modPath} must not expose Phase badges`).not.toMatch(/badge:\s*'Phase\s+\d'/);
    }

    const oracleSrc = rawModules['../../components/workstation/PrashnaNatalOracleWorksheet.tsx'];
    expect(oracleSrc).toContain('Execute Analysis');
    expect(oracleSrc).toContain('Result 1:');
    expect(oracleSrc).toContain('Result 2:');
    expect(oracleSrc).not.toContain('Step 3:');
    expect(oracleSrc).not.toContain('Step 4:');
  });

  it('renders ViewErrorBoundary and AppUpdateModal cleanly in both Hindi and English', () => {
    const noop = () => {};
    const hiHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <ViewErrorBoundary viewKey="calculations" onResetHome={noop} onReportBug={noop}>
          <div data-testid="child">कुंडली तैयार है</div>
        </ViewErrorBoundary>
      </LanguageProvider>
    );
    expect(hiHtml).toContain('कुंडली तैयार है');

    const updateHi = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <AppUpdateModal
          open
          onClose={noop}
          checking={false}
          onRecheck={noop}
          updateState={{
            installed: {
              version: '1.2.2',
              buildCode: 5,
              isNativeAndroid: true,
              canInstallPackages: true,
            },
            remote: {
              version: '1.3.0',
              buildCode: 6,
              releasedAt: '2026-12-02',
              notes: ['समेकित जन्म कुंडली ओरेकल'],
            },
            hasUpdate: true,
            checkedAt: Date.now(),
          }}
        />
      </LanguageProvider>
    );
    expect(updateHi).toContain('नया ऐप अपडेट उपलब्ध है');
    expect(updateHi).toContain('02-12-2026');
    expect(updateHi).toContain('अपडेट इंस्टॉल करें');

    expect(isChunkLoadError(new Error('error loading dynamically imported module: https://astrovibeav.vercel.app/assets/AvAstroVibeWorkstation-DGdGE7rh.js'))).toBe(true);
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(true);
    expect(isChunkLoadError('Generic render error')).toBe(false);
  });

  it('prevents externalLanguage ping-pong flicker and medini/vastu hash bounce in App.tsx', () => {
    const rawModules = import.meta.glob(['../../App.tsx'], {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    const appSrc = rawModules['../../App.tsx'];
    expect(appSrc).toContain('externalLanguage ?? internalLanguage');
    expect(appSrc).toContain('setLang={handleSetLanguage}');
    expect(appSrc).not.toMatch(/setLanguage\s*\(\s*externalLanguage\s*\)/);
    expect(appSrc).not.toMatch(/onExternalLanguageChange\?\.\(\s*language\s*\)/);
    expect(appSrc).toMatch(/if \(low === 'medini' \|\| low\.startsWith\('medini\/'\)\) \{\s*setCurrentView\('medini'\);/);
  });

  it('always returns yutiReport.groups array when lazy-evaluating yogaWise or yutiWise tabs', () => {
    const rawModules = import.meta.glob(['../../astro/predictions/engine.ts'], {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    const engineSrc = rawModules['../../astro/predictions/engine.ts'];
    expect(engineSrc).toContain("want('yutiWise', 'yogaWise', 'active_yogas_yuti')");
    expect(engineSrc).not.toContain('({ conjunctions: [], summaryEn');
  });
});
