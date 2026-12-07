import React from 'react';

const RELOAD_GUARD_KEY = 'av_chunk_reload_attempted_v1';

export function isChunkLoadError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : String(error ?? '');
  const lower = msg.toLowerCase();
  return (
    lower.includes('dynamically imported module') ||
    lower.includes('loading chunk') ||
    lower.includes('loading css chunk') ||
    lower.includes('importing a module script failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('chunkloaderror')
  );
}

export async function clearCachesAndReload(): Promise<void> {
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // Ignore cache cleanup errors
  }
  if (typeof window !== 'undefined' && window.location) {
    window.location.reload();
  }
}

/**
 * Wraps React.lazy() so stale-chunk errors after a new Vercel deployment
 * automatically trigger a one-time cache-busted reload instead of crashing.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      const mod = await factory();
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem(RELOAD_GUARD_KEY);
        }
      } catch {
        // Ignore
      }
      return mod;
    } catch (err) {
      if (isChunkLoadError(err) && typeof window !== 'undefined') {
        const marker = `${window.location.pathname}${window.location.search}`;
        let alreadyTried = false;
        try {
          alreadyTried =
            typeof sessionStorage !== 'undefined' &&
            sessionStorage.getItem(RELOAD_GUARD_KEY) === marker;
          if (!alreadyTried && typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(RELOAD_GUARD_KEY, marker);
          }
        } catch {
          alreadyTried = false;
        }
        if (!alreadyTried) {
          await clearCachesAndReload();
          return new Promise<{ default: T }>(() => undefined);
        }
      }
      throw err;
    }
  });
}
