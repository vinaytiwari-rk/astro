/**
 * Cross-platform print trigger supporting Web browsers (deferred so dropdowns close)
 * and Capacitor Android WebView (via AndroidPrintBridge -> PrintManager).
 */
export function triggerAppPrint(documentTitle = 'AV Astro Vibe - Vedic Report'): void {
  if (typeof window === 'undefined') return;

  const w = window as unknown as {
    AndroidPrintBridge?: { printPage?: (title: string) => void };
  };

  window.setTimeout(() => {
    try {
      if (w.AndroidPrintBridge && typeof w.AndroidPrintBridge.printPage === 'function') {
        w.AndroidPrintBridge.printPage(documentTitle);
        return;
      }
    } catch {
      // Fallback to browser window.print()
    }

    try {
      if (typeof window.print === 'function') {
        window.print();
      }
    } catch {
      // Ignore unsupported print dialog errors in headless environments
    }
  }, 90);
}
