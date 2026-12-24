# Post-Remediation Independent Verification Report

**Audited Baseline:** `2b92972ee5f9923e7d40be57cf6c9c0dec4a1fb9`  
**Verification Scope:** Code-level diff inspection, live Node/esbuild execution, Vitest (`112` files, `670` tests), Oxlint, TypeScript, Vite production build.  
**Release Policy:** Version/build code (`2.24.25` / `87`) untouched; no APK built, signed, tagged, or published.

---

## 1. Item-by-Item Independent Verification Status

| Module | Claimed Change | Status | Exact Code Evidence & Observations |
|---|---|---|---|
| **Medini** | Event backtester negative controls, TP/FP/FN/TN, specificity, balancedAccuracy & chronological split | **VERIFIED** | `src/medini/events/mediniBacktestEngine.ts`: `TP=19, FP=8, FN=1, TN=0, precision=0.7037, recall=0.95, specificity=0, balancedAccuracy=0.475, FPR=1.0` (`cutoffYear=2000` -> `trainBalancedAccuracy=0.5`, `testBalancedAccuracy=0.4706`). Honest finding: single-rule triggering has `0` specificity on its own. |
| **Medini** | Chronological backtester `specificity` & `balancedAccuracy` | **VERIFIED** | `src/medini/forecasts/mediniBacktestEngine.ts`: `SplitClassificationMetrics` & `summarizeSplit()` compute `specificity` & `balancedAccuracy`. |
| **Medini** | Surya Siddhanta vs Drik Siddhanta | **PARTIALLY VERIFIED (Explicitly Disclosed)** | `src/medini/classical/navVarshCabinetEngine.ts`: Uses Drik (VSOP87) ephemeris; `traditionNoteEn/Hi` explicitly discloses that Surya Siddhanta mean-motion constants are not differentiated. |
| **Medini** | India live transits dynamic 1947 Lagna/Moon | **VERIFIED** | `src/medini/pages/MediniCountryChartsView.tsx`: Computes 1947 Independence chart (`1947-08-14T18:30:00Z`) via `computeMediniSnapshot` instead of hardcoded integers. |
| **Medini** | Mobile Medini sticky compact nav & reduced scrolling | **FIXED IN THIS PASS -> VERIFIED (CSS/Code)** | `src/medini/MediniApp.tsx` + `src/styles.css` (`@media (max-width: 1023px)`): Added `.av-medini-core-tabbar` sticky (`top: 56px`) horizontally scrollable bar. |
| **Vastu** | Interactive 81-Pada Mandala (`9×9`) | **VERIFIED** | `src/vastu/VastuPurushaMandala81.tsx`: `build81PadaGrid()` verified (`81` cells: `9` Brahmasthan, `32` Outer 32 Pada mapped to `PADA_32_DATA`, `40` Inner Devata/transition cells). |
| **Vastu** | Dynamic multi-year transits (`computeDynamicPropertyTransits`) | **VERIFIED** | `src/vastu/astroVastuEngine.ts`: Replaced `LAGNA_2027_TIMING` with real sidereal Jupiter/Saturn scan for any `targetYear` (`2025 != 2028` verified). |
| **Vastu** | Floor-plan mapper & per-marker manual correction | **FIXED IN THIS PASS -> VERIFIED (Code/Unit)** | `src/vastu/VastuFloorPlanMapper.tsx`: Added per-marker remove (`×`) button alongside North° rotation & `mapFloorPlanPointToZone()`. |
| **Vastu** | Device compass with true-north declination | **FIXED IN THIS PASS -> VERIFIED (Code)** | `src/vastu/AstroVastuApp.tsx`: Added `declinationDeg` (`-30..30°`) input added to `rawHeading` for True North calculation; manual slider remains fallback. |
| **Vastu** | Missing-profile demo fallback notice & transparent score | **VERIFIED** | `src/vastu/AstroVastuApp.tsx` (`isUsingDemoFallback` banner) & `astroVastuEngine.ts` (`scoreBreakdown` sum parity verified). |
| **Palmistry** | Template-snap removal, `blurScore`, original/overlay toggle | **FIXED IN THIS PASS -> VERIFIED (Code/Unit)** | `src/astro/palmScannerCv.ts` (`points: []` when `observedRatio < 0.35 || meanEnergy < 3.8`, `blurScore`) + `InteractivePalmistryView.tsx` (`showOverlay` toggle `"Show Original Photo"` / `"Show Detection Overlay"` added in this pass). |
| **Graphology** | Aspect-preserving `fitContain`, default-leakage fix, scientific disclaimer | **VERIFIED** | `src/astro/graphologyCv.ts` (`measuredFeatures`, `unavailableFeatures`, `pressureIsProxy: true`) + `GraphologyView.tsx` (`applyCvResult` clears unmeasured `letterTraits`, `img.onerror`, scientific disclaimer). |
| **Predictions** | Deterministic claims removed, `PredictionProvenance`, Yoga fail-closed | **VERIFIED** | `classicalBookData.ts:6313` & `educationAstrologyEngine.ts:720` cleaned; `74/74` provenance objects valid; `497/1,001` unsupported Yoga rules fail closed. |
| **Mobile & Android** | 5-tab bottom nav, table wrappers, hardware back button | **VERIFIED (Code/Unit/SSR)** | `AvMobileAppShell.tsx`, `styles.css`, `MainActivity.java` (`OnBackPressedCallback`), `androidBackNavigation.test.tsx` (`3/3`), `trackEOverhaulValidation.test.tsx` (`2/2`). Physical Android device testing not executed in headless environment. |

---

## 2. Final Verification Evidence

- **Oxlint (`npm run lint`):** `0` errors (`1259` warnings across `589` files, exit code `0`).
- **TypeScript (`npx tsc --noEmit`) & Vite Production Build (`npm run build`):** `0` errors (`2544` modules transformed, exit code `0`).
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `112` test files passed, `670/670` tests passed (`194.07s`, exit code `0`).
