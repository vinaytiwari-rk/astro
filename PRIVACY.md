# Privacy Policy — AV Astro Vibe (Jyotish Hora)

**Last Updated:** 2026-12-14

## 1. Local-First Birth Data & Client Storage
- All natal charts, saved birth profiles, consultation notes, and Vastu configurations are computed locally on your device using `astronomy-engine` and stored in your browser/WebView `localStorage`.
- AV Astro Vibe does **not** upload your personal birth charts or client consultation diary to any proprietary cloud database.
- On Android, `android:allowBackup="false"` is enforced in `AndroidManifest.xml` to prevent unencrypted ADB or cloud backup extraction of local storage.

## 2. Optional Network Requests
Certain optional features make outbound network requests when explicitly triggered:
- **Location Search & Geocoding:** City lookups and reverse-geocoding send place names or coordinates to Open-Meteo, Nominatim (OpenStreetMap), or Photon.
- **AV Medini Live Feeds & Ephemeris:** News/event monitoring and JPL Horizons lookups query configured RSS/API endpoints through `/api/medini/*` and `/api/horizons` proxies.
- **Fonts & App Updates:** Web fonts may be loaded from Google Fonts, and the Android self-updater checks the pinned HTTPS release manifest.

## 3. Entertainment & Research Disclaimer
Astrological, Vastu, Tarot, and Mundane predictions provided by AV Astro Vibe are intended for educational, cultural, and entertainment purposes only. They do not constitute medical, legal, financial, or psychological advice.
