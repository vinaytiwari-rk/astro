# Third-Party Content & Licensing Audit

**Status:** Active Review (Pre-Public / Store Release)

## Items Flagged for Provenance Verification
1. **`src/astro/predictions/parasharasLightYogasKb.ts` (and related `parashara_*.json` / `scripts/extract_all_pl7.cjs`):**
   - Classical Sanskrit *BPHS* / *Phaladeepika* / *Saravali* principles are public-domain traditional knowledge, but any verbatim wording or compiled datasets derived from commercial software must be replaced with original or verified public-domain/open-licensed translations prior to commercial App Store / Play Store distribution.
2. **`src/data/celebrityDatabase1000.json`:**
   - Currently lazy-loaded on demand (`import('./celebrityDatabase1000')` in `src/astro/celebrityTwins.ts`).
   - Attribution and redistribution terms for Astro-Databank / Rodden-derived biographical birth data must be verified for commercial redistribution or replaced with a verified open-licensed dataset before public store release.

## Completed Hardening Controls
- `celebrityDatabase1000` is isolated behind dynamic `import()` and excluded from startup `manualChunks` in `vite.config.ts`.
- `vastuGalleryStore.ts` authenticates via server-side `/api/vastu/admin` without hardcoded client credentials.
- `android/app/src/main/AndroidManifest.xml` enforces `android:allowBackup="false"`.
- `android/app/build.gradle` disables debug-signing fallback for release builds.
- Root `LICENSE` (MIT) and `PRIVACY.md` added.
