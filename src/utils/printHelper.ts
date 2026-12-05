/**
 * Cross-platform print trigger supporting Web browsers (deferred so dropdowns close)
 * and Capacitor Android WebView (via AndroidPrintBridge -> PrintManager).
 * Includes concurrency lock, animation-frame readiness flush, and empty-content guard.
 */
export interface AppPrintOptions {
  title?: string;
  orientation?: 'portrait' | 'landscape';
  delayMs?: number;
  onError?: (reason: string) => void;
}

export interface PrintTriggerResult {
  ok: boolean;
  method: 'android' | 'browser' | 'unsupported';
  error?: string;
}

let activePrintInFlight = false;

export function resetPrintLockForTests(): void {
  activePrintInFlight = false;
}

function emitPrintStatus(detail: PrintTriggerResult & { title: string }): void {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(new CustomEvent('av-print-status', { detail }));
  } catch {
    // Ignore in environments without CustomEvent support
  }
}

function scheduleAfterPaint(fn: () => void, delayMs: number): void {
  window.setTimeout(() => {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => fn());
    } else {
      fn();
    }
  }, delayMs);
}

import { loadAstrologerBrand } from './dailyAlertsAndCache';

export function triggerAppPrint(
  titleOrOptions: string | AppPrintOptions = 'AV Astro Vibe - Vedic Report'
): Promise<PrintTriggerResult> {
  const brand = loadAstrologerBrand();
  const opts: AppPrintOptions =
    typeof titleOrOptions === 'string' ? { title: titleOrOptions } : titleOrOptions || {};
  const documentTitle = (opts.title || `${brand.studioName} - ${brand.tagline}`).trim();
  const orientation = opts.orientation === 'landscape' ? 'landscape' : 'portrait';
  const delayMs = typeof opts.delayMs === 'number' && opts.delayMs >= 0 ? opts.delayMs : 90;

  if (typeof window === 'undefined') {
    const res: PrintTriggerResult = { ok: false, method: 'unsupported', error: 'Print window is unavailable' };
    opts.onError?.(res.error!);
    return Promise.resolve(res);
  }

  if (activePrintInFlight) {
    const busyRes: PrintTriggerResult = {
      ok: false,
      method: 'unsupported',
      error: 'A print request is already in progress. Please wait for it to finish.',
    };
    opts.onError?.(busyRes.error!);
    emitPrintStatus({ ...busyRes, title: documentTitle });
    return Promise.resolve(busyRes);
  }

  if (
    typeof document !== 'undefined' &&
    document.body &&
    typeof document.body.innerText === 'string' &&
    document.body.innerText.trim().length === 0 &&
    document.body.children.length === 0
  ) {
    const emptyRes: PrintTriggerResult = {
      ok: false,
      method: 'unsupported',
      error: 'No printable report content is currently rendered.',
    };
    opts.onError?.(emptyRes.error!);
    emitPrintStatus({ ...emptyRes, title: documentTitle });
    return Promise.resolve(emptyRes);
  }

  const w = window as unknown as {
    AndroidPrintBridge?: { printPage?: (title: string) => void };
  };

  activePrintInFlight = true;

  return new Promise<PrintTriggerResult>((resolve) => {
    scheduleAfterPaint(() => {
      const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
      const prevTitle = typeof document !== 'undefined' ? document.title : '';

      const applyPrintContext = () => {
        if (typeof document !== 'undefined' && documentTitle) {
          document.title = documentTitle;
        }
        if (rootEl) {
          rootEl.classList.add('av-printing');
          if (orientation === 'landscape') {
            rootEl.classList.add('av-print-landscape');
          }
        }
      };

      const cleanupPrintContext = () => {
        activePrintInFlight = false;
        if (typeof document !== 'undefined' && prevTitle) {
          document.title = prevTitle;
        }
        if (rootEl) {
          rootEl.classList.remove('av-printing', 'av-print-landscape');
        }
      };

      try {
        if (w.AndroidPrintBridge && typeof w.AndroidPrintBridge.printPage === 'function') {
          applyPrintContext();
          w.AndroidPrintBridge.printPage(documentTitle);
          window.setTimeout(cleanupPrintContext, 1200);
          const okRes: PrintTriggerResult = { ok: true, method: 'android' };
          emitPrintStatus({ ...okRes, title: documentTitle });
          resolve(okRes);
          return;
        }
      } catch (err) {
        cleanupPrintContext();
        const androidMsg = err instanceof Error ? err.message : 'Android PrintManager failed';
        if (typeof window.print !== 'function') {
          const failRes: PrintTriggerResult = { ok: false, method: 'unsupported', error: androidMsg };
          opts.onError?.(androidMsg);
          emitPrintStatus({ ...failRes, title: documentTitle });
          resolve(failRes);
          return;
        }
        activePrintInFlight = true;
      }

      try {
        if (typeof window.print === 'function') {
          applyPrintContext();
          const onAfterPrint = () => {
            cleanupPrintContext();
            window.removeEventListener?.('afterprint', onAfterPrint);
          };
          window.addEventListener?.('afterprint', onAfterPrint);
          window.print();
          window.setTimeout(onAfterPrint, 2000);
          const okRes: PrintTriggerResult = { ok: true, method: 'browser' };
          emitPrintStatus({ ...okRes, title: documentTitle });
          resolve(okRes);
          return;
        }
      } catch (err) {
        cleanupPrintContext();
        const msg = err instanceof Error ? err.message : 'Browser print dialog failed';
        const failRes: PrintTriggerResult = { ok: false, method: 'unsupported', error: msg };
        opts.onError?.(msg);
        emitPrintStatus({ ...failRes, title: documentTitle });
        resolve(failRes);
        return;
      }

      cleanupPrintContext();
      const unsupported: PrintTriggerResult = {
        ok: false,
        method: 'unsupported',
        error: 'Printing is not supported in this runtime environment.',
      };
      opts.onError?.(unsupported.error!);
      emitPrintStatus({ ...unsupported, title: documentTitle });
      resolve(unsupported);
    }, delayMs);
  });
}
