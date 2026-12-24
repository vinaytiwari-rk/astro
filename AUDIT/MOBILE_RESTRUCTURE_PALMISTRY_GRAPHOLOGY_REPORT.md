# AV Astro Vibe — Mobile App Restructure, Palmistry CV & Graphology Overhaul Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Release Safety:** Version/build code (`2.24.25` / `87`) preserved; no APK built, signed, tagged, or published.  
**Physical Android Device Validation:** Not performed in this headless environment (validated via TypeScript, Oxlint, Vite build, SSR/Node Vitest suite, and CSS/layout audits).

---

## Track A — Mobile-Only App Restructure

### Audit Findings & Implemented Changes
1. **Native 5-Tab Bottom Navigation (`src/components/layout/AvMobileAppShell.tsx`):**
   - Updated the fixed bottom dock to **Home**, **Kundli**, **Predictions**, **Dasha**, and **More** (opening `MobileNavDrawer` for Vastu, Medini, Panchang, Palmistry, Graphology, and tools).
2. **Mobile CSS Restructure & Overflow Fixes (`src/styles.css`):**
   - Fixed the dangling `.av-medini-header,` selector bug inside `@media (max-width: 1023px)` that previously merged with `.av-vastu-studio[data-theme="dark"]`.
   - Clamped `.av-mobile-brand-title` (`max-width: 132px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`) so 320px/360px/390px top bars never overflow.
   - Enforced `min-height: 44px` on `.av-mobile-back-btn` and `.av-mobile-nav-tab`.
   - Suppressed duplicate desktop page headers (`.oj-page-header-card h1`, `.oj-page-subtitle`, `.av-vastu-hero-strip .av-vastu-hero-left`) on mobile (`<= 1023px`) while keeping action controls visible.
   - Added `.oj-table-wrapper` (`width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch`) on mobile.
3. **Panchang Table Overflow Fix (`src/components/onlinejyotish/OnlineJyotishPanchangView.tsx`):**
   - Wrapped previously unwrapped `<table className="oj-table">` instances (Hours, Tomorrow Nalla Neram, Daily Lagna Table) in `.oj-table-wrapper`.

---

## Tracks B & C — Palmistry Computer Vision & Interpretation Engine Overhaul

### Audit Findings & Implemented Changes
1. **Eliminated Forced Template Snapping (`src/astro/palmScannerCv.ts`):**
   - Replaced the fallback `bestVal > 2.5 ? bestX / w : gx` in `traceZoneCurve()` so points are recorded **only** where actual crease energy `>= 3.8` exists.
   - When `observedRatio < 0.35` or `meanEnergy < 3.8`, `points` is returned as `[]` (`confidence: 0`, `featureStatus: 'unavailable'`, `strength: 'Not Clearly Visible'`) — never drawing fabricated lines on the overlay.
   - Added real Laplacian sharpness calculation (`quality.blurScore`, `0..100`) and rejected severely blurry frames (`blurScore < 4`) with `isUsable: false`.
   - Applied `fitBox()` consistently to secondary lines (`childTrace`, `marsLineTrace`, `girdleTrace`, `intuitionTrace`, `solomonTrace`, `saturnRingTrace`).
2. **Removed Deterministic Lifespan & Medical Claims (`src/astro/palmistryEngine.ts`, `src/astro/palmistryClassicalRules.ts`):**
   - Replaced `"८० से ९०+ वर्ष"` / `"full long lifespan"` and `${manibandhaCount * 28}–${manibandhaCount * 30} years` with non-deterministic traditional Samudrika vitality symbolism (`"not a medical or lifespan prediction"` / `"आयु-निर्धारण नहीं है"`).
3. **Alignment & Manual Line Correction UI (`src/components/onlinejyotish/InteractivePalmistryView.tsx`):**
   - Exposed `offsetX`, `offsetY`, and `mirrorHorizontal` controls alongside `Zoom` and `Rotate`, plus `blurScore` and line `confidence` percentages.
   - Added inline **Manual Line Correction** selectors (`Life`, `Head`, `Heart`, `Fate`) directly below the scan preview and changed the mounts grid to responsive `grid-cols-2 sm:grid-cols-3`.

---

## Track D — Graphology Engine & View Overhaul

### Audit Findings & Implemented Changes
1. **Aspect-Preserving Fit-Contain & Line-Height Segmentation (`src/astro/graphologyCv.ts`):**
   - Replaced square center-cropping with aspect-preserving `fitContain` so true paper margins are preserved on rectangular uploads.
   - Added Laplacian `blurScore` (`0..100`), horizontal line segmentation (`lineCount`), and median line height (`size` based on line x-height rather than full-paragraph bounding box).
   - Explicitly separated `measuredFeatures`, `unavailableFeatures` (`letterTraits`, `connectingStrokes`, `dominantZone`, `writingSpeed`, `penLiftsQuality`, `physicalPenPressure`), and `pressureIsProxy: true`.
2. **Default-Leakage Fix & Scientific Framing (`src/components/onlinejyotish/GraphologyView.tsx`):**
   - Fixed `applyCvResult()` to clear unmeasured `letterTraits` (`[]`) and `signatureExtras` instead of merging onto `DEFAULT_GRAPHOLOGY_INPUT`.
   - Added `img.onerror` error reporting and rendered a clear notice explaining that Graphology is a traditional interpretive framework (not a scientifically validated diagnosis) and that digital photos measure ink contrast rather than physical pen pressure.

---

## Track E — Validation Results

- **Track E Regression Suite (`src/astro/__tests__/trackEOverhaulValidation.test.tsx`):** `2/2` passed (EN & HI bottom navigation, non-deterministic Palmistry vitality checks).
- **Oxlint (`npm run lint`):** `0` errors (`1256` warnings across `586` files).
- **TypeScript (`npx tsc --noEmit`) & Vite Production Build (`npm run build`):** `0` errors (`2542` modules transformed).
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `111` test files passed, `665/665` tests passed (`182.31s`, exit code `0`).

---

## Remaining Limitations
- Dedicated mobile-first card replacements for all remaining desktop sub-views (`Predictions`, `Medini`, `Dasha` matrix) are partially addressed via `.oj-table-wrapper` and compact mobile CSS; full view-by-view rewrites of secondary desktop tables can be done incrementally without breaking desktop parity.
- `palmScannerCv.ts` still uses anatomical search bands (only emitting curves when actual crease evidence exists) rather than a 21-point hand landmark model.
- Physical Android device / emulator visual testing was not performed in this environment.
