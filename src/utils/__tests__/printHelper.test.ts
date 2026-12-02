import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetPrintLockForTests, triggerAppPrint } from '../printHelper';

describe('Centralized Print Engine (triggerAppPrint)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetPrintLockForTests();
  });

  afterEach(() => {
    resetPrintLockForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('routes print requests to AndroidPrintBridge when running in Capacitor Android WebView', async () => {
    const printPage = vi.fn();
    const browserPrint = vi.fn();
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      AndroidPrintBridge: { printPage },
      print: browserPrint,
      dispatchEvent: vi.fn(),
    });

    const promise = triggerAppPrint('AV Astro Vibe - Mobile Kundli');
    vi.advanceTimersByTime(100);
    const result = await promise;

    expect(result).toEqual({ ok: true, method: 'android' });
    expect(printPage).toHaveBeenCalledTimes(1);
    expect(printPage).toHaveBeenCalledWith('AV Astro Vibe - Mobile Kundli');
    expect(browserPrint).not.toHaveBeenCalled();
  });

  it('falls back to browser window.print() cleanly when AndroidPrintBridge is absent', async () => {
    const browserPrint = vi.fn();
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      print: browserPrint,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });

    const promise = triggerAppPrint({ title: 'AV Astro Vibe - Booklet', orientation: 'landscape' });
    vi.advanceTimersByTime(100);
    const result = await promise;

    expect(result).toEqual({ ok: true, method: 'browser' });
    expect(browserPrint).toHaveBeenCalledTimes(1);
  });

  it('prevents duplicate concurrent print triggers while a print job is already active', async () => {
    const browserPrint = vi.fn();
    const onError = vi.fn();
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      print: browserPrint,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });

    const firstPromise = triggerAppPrint({ title: 'First Print' });
    const duplicateResult = await triggerAppPrint({ title: 'Duplicate Tap', onError });

    expect(duplicateResult.ok).toBe(false);
    expect(duplicateResult.error).toContain('already in progress');
    expect(onError).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    const firstResult = await firstPromise;
    expect(firstResult.ok).toBe(true);
    expect(browserPrint).toHaveBeenCalledTimes(1);
  });

  it('reports explicit unsupported error feedback instead of silently swallowing failures', async () => {
    const onError = vi.fn();
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      dispatchEvent,
    });

    const promise = triggerAppPrint({ title: 'Unsupported Test', onError });
    vi.advanceTimersByTime(100);
    const result = await promise;

    expect(result.ok).toBe(false);
    expect(result.method).toBe('unsupported');
    expect(result.error).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
  });
});
