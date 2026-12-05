const PRODUCTION_API_ORIGIN = 'https://astrovibeav.vercel.app';

/**
 * Resolves a Medini backend API path (`/api/medini/...`) so it works on both:
 * - Same-origin Vercel web deployment (`*.vercel.app`) -> relative `/api/medini/...`
 * - Mobile Capacitor APK (`https://localhost`, `capacitor://localhost`), GitHub Pages,
 *   and static offline shells -> CORS-enabled `https://astrovibeav.vercel.app/api/medini/...`
 */
export function resolveMediniApiUrl(
  path: string,
  locationOverride?: { protocol?: string; hostname?: string },
): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (locationOverride) {
    const host = (locationOverride.hostname || '').toLowerCase();
    if (host.endsWith('.vercel.app')) return cleanPath;
    return `${PRODUCTION_API_ORIGIN}${cleanPath}`;
  }
  if (typeof window !== 'undefined' && window.location) {
    const host = (window.location.hostname || '').toLowerCase();
    if (host.endsWith('.vercel.app')) {
      return cleanPath;
    }
    return `${PRODUCTION_API_ORIGIN}${cleanPath}`;
  }
  return `${PRODUCTION_API_ORIGIN}${cleanPath}`;
}
