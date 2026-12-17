import type { AppLanguage } from '../i18n/translations';

export const APP_PUBLIC_PORTAL_URL = 'https://astrovibeav.vercel.app/';

export async function shareAvAstroVibe(lang: AppLanguage): Promise<'shared' | 'copied' | 'failed'> {
  const isHi = lang === 'hi';
  const title = 'AV Astro Vibe — Vedic Kundli, Drik Panchang & Vastu';
  const text = isHi
    ? 'AV Astro Vibe — वैदिक जन्म कुंडली, कुंडली मिलान, दृक् पंचांग, १६ संस्कार, ४३+ मुहूर्त, वास्तु शास्त्र और एवी मेदिनी। अभी देखें:'
    : 'AV Astro Vibe — Complete Vedic Kundli, Matchmaking, Drik Panchang, 16 Sanskaras, 43+ Muhurats, Astro-Vastu & AV Medini.';

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({
        title,
        text,
        url: APP_PUBLIC_PORTAL_URL,
      });
      return 'shared';
    }
  } catch (err) {
    // User cancelled share sheet or native WebView share unavailable — fall through to clipboard if not AbortError
    if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
      return 'failed';
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(`${text} ${APP_PUBLIC_PORTAL_URL}`);
      return 'copied';
    }
  } catch {
    // ignore
  }

  return 'failed';
}
