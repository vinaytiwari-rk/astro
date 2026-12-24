# Phase 4 — Medini, Vastu & Palmistry Final Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Baseline Commit:** `148127b8d4b61e5f1229e80eb5d228cc2a81f42a` (Phase 3 Closure)  
**Android APK Status:** Strictly on hold (`2.24.25` / build code `87`; no APKs, no tags, no GitHub Releases)

---

## 1. Consolidated Audit & Implemented Fixes

### A. Medini (Mundane Astrology)
1. **True Local Sunrise for Chaitra Shukla Pratipada (`mediniCalculationEngine.ts`, `mediniMeteorologyEngine.ts`):**
   - Added `findLocalSunriseAfterMs(afterMs, latitude, longitude)` using `astronomy-engine`'s `Astronomy.SearchRiseSet`, replacing the hardcoded `lastNewMoonMs + 14 * 3600_000` approximation in `computeMediniSamvatsara()` and `findNextShuklaPratipadaFromMs()`.
2. **Exact Sidereal Solar Return for Sudarshana Dasha Pravesha (`mediniCalculationEngine.ts`, `koormaAndSudarshanaEngine.ts`):**
   - Added `findSolarReturnMs()` (1-day bracket + 40-step binary search) and replaced `praveshaDate.setUTCFullYear(params.targetYear)` in `computeSudarshanaDashaReport()`.
3. **End-of-Year Conjunction Boundary (`mediniCalculationEngine.ts`):**
   - Extended `computeConjunctionsAndWarsForYear()` to flush any active conjunction (`bestLocalSep <= threshold`) at the Dec 31 boundary instead of silently dropping it.
4. **Samvatsara Group-Lord Alignment (`mediniBookRulebookEngine.ts`):**
   - Aligned `evaluateMediniBookRulebook()` with the Shaka Prabhava formula `(sakaYear + 11) % 60` used in `computeMediniSamvatsara()` (2026 CE = Saka 1948 = Parabhava #40, Vishnu group `21–40`), resolving the 13-year discrepancy.
5. **National Capital Coordinates for Oath Overlay (`oathAndInaugurationEngine.ts`):**
   - Added optional `nationalLatitude`, `nationalLongitude`, `nationalTimezone`, and `nationalUtcOffsetMinutes` to `evaluateOathOrInaugurationChart()` so `natChart` uses the nation's capital coordinates rather than the oath venue's coordinates.
6. **Unified 28-Nakshatra Sarvatobhadra & Sapta-Nadi (`sarvatobhadraEngine.ts`, `mediniArghaTejiMandiEngine.ts`, `mediniSectorForecasts.ts`):**
   - Included `Moon` in `computeSarvatobhadraReport()`, unified Vedha lookup on the canonical `SBC_28_VEDHA_TABLE` with retrograde/direct direction handling (`isRetrograde`), and added optional observer coordinates.
   - Aligned `evaluateSeasonalWeatherAndHazards()` with the 28-nakshatra `SAPTA_NADI_DEFS` table from `mediniMeteorologyEngine.ts` and added `provenanceNote` metadata on contextual regional baselines.

### B. Vastu Shastra
1. **Audit Scoring & Ignored Fields (`src/vastu/astroVastuEngine.ts`):**
   - Wired `studyOrDeskZone` and `cashSafeZone` into `auditPropertyVastu()` with directional checks and score adjustments.
   - Fixed the stale `grade` bug by computing `grade` **after** the birth-chart dosha loop adjusts `score`.
2. **Dark Theme, Mobile Layout & Accessibility (`src/vastu/AstroVastuApp.tsx`, `src/styles.css`):**
   - Added `[data-theme="dark"]` CSS overrides for `.av-vastu-studio` and `.av-medini-card`.
   - Changed `minmax(320px, 1fr)` to `minmax(min(100%, 300px), 1fr)` in `AstroVastuApp.tsx` to prevent horizontal overflow on 320px mobile viewports.
   - Added `role="tab"` and `aria-selected` to all 7 studio tab buttons inside `role="tablist"`.

### C. Palmistry (Samudrika Shastra & Cheiromancy)
1. **CV Coordinate Consistency & Mirroring (`src/astro/palmScannerCv.ts`):**
   - Applied `fitBox()` bounding-box normalization consistently to `sunTrace`, `marriageTrace`, `healthTrace`, `travelTrace`, `wristTrace`, and all 9 `mountDefs` (matching the 4 major lines).
   - Added `mirrorHorizontal?: boolean` to `PalmTransformOptions` and `blurScore?: number` to `PalmScanQuality`.
2. **Classical Source Accuracy & Uncertainty Labelling (`src/astro/samudrikaShastra.ts`):**
   - Fixed source misattributions (separated Varahamihira *Brihat Samhita* from Bhrigu and removed the misattributed B.V. Raman reference).
   - Relabelled chart-derived `sacredMarks` as `'Indicative (Chart-Based — Requires Physical Palm Verification)'` / `'Uncertain (Verify on Physical Palm)'` instead of unconditional `'Strongly Present'`.
3. **Hand Orientation SVG & Mobile Gallery Upload (`src/components/onlinejyotish/InteractivePalmistryView.tsx`):**
   - Updated `PalmIllustrationSvg` to mirror horizontally (`scaleX(-1)`) when `isRightHand` is true.
   - Removed `capture="environment"` from the file-upload `<input type="file" accept="image/*" />` so mobile users can pick existing gallery photos while retaining the dedicated Live Camera scanner.

---

## 2. Final Validation Results

- **Phase 4 Regression Tests (`src/astro/__tests__/phase4Validation.test.ts`):** `5/5` passed.
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `108` test files passed, `656/656` tests passed (`159.40s`, exit code `0`).
- **Oxlint (`npm run lint`):** `0` errors (`1257` warnings across `582` files, exit code `0`).
- **TypeScript (`npx tsc --noEmit`) & Production Build (`npm run build`):** `0` errors (`2541` modules transformed, exit code `0`).

---

## 3. Remaining Known Limitations

1. **Medini:**
   - Solar eclipse `durationMinutes` remains `null` in `computeMediniEclipsesForYear()`.
   - `navVarshCabinetEngine.ts` `surya_siddhanta` tradition shift remains a `0` no-op pending critical Surya Siddhanta constants.
   - `MediniCountryChartsView.tsx` custom candidate form remains anchored to capital coordinates; 4 hidden routes in `MediniApp.tsx` (`visibleInNav: false`) remain accessible only via command bar/quick links.
   - Regional seasonal blocks in `mediniSectorForecasts.ts` remain static contextual baselines (now explicitly labelled via `provenanceNote`).
2. **Vastu:**
   - No magnetic declination or `DeviceOrientationEvent` magnetometer integration; users enter compass degrees manually.
   - No 64/81-pada interactive floor-plan image upload/overlay tool exists; `LAGNA_2027_TIMING` remains a 2027 transit reference.
   - Modern Neo-Vastu / 16-zone remedies remain presented alongside classical treatises.
3. **Palmistry:**
   - `palmScannerCv.ts` uses template-guided crease tracking in 2D lighting rather than 21-point hand landmarking or 3D mount depth sensing; complex Samudrika markings (`matsya`, `padma`, `trishul`, `M`/`X`) remain manual-selection features.
   - Warm-toned textured non-hand surfaces can still pass basic YCbCr skin thresholds if 2+ crease bands appear.

---

## 4. Phase 4 Closure Decision

**PHASE 4 COMPLETE — READY FOR PHASE 5 (INDEPENDENT VALIDATION).** Phase 5 has not been started.
