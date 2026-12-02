import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ViewErrorBoundary } from '../../components/common/ViewErrorBoundary';
import { LanguageProvider } from '../../i18n/LanguageContext';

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

  it('renders ViewErrorBoundary healthy child cleanly in both Hindi and English', () => {
    const noop = () => {};
    const hiHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <ViewErrorBoundary viewKey="calculations" onResetHome={noop} onReportBug={noop}>
          <div data-testid="child">कुंडली तैयार है</div>
        </ViewErrorBoundary>
      </LanguageProvider>
    );
    expect(hiHtml).toContain('कुंडली तैयार है');

    const enHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <ViewErrorBoundary viewKey="calculations" onResetHome={noop} onReportBug={noop}>
          <div data-testid="child">Kundli Ready</div>
        </ViewErrorBoundary>
      </LanguageProvider>
    );
    expect(enHtml).toContain('Kundli Ready');
  });
});
