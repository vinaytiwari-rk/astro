# Phased Remediation Roadmap

**Objective:** Resolve all P0–P3 findings discovered during the end-to-end audit without breaking existing verified functionality.

---

## Phase 1 — Critical Integrity (P0)
1. **Fix `parashara1001YogasEngine.ts` Negation Inversion**:
   - In `evaluateRuleCode` (`src/astro/predictions/parashara1001YogasEngine.ts:363-375`), short-circuit any unknown/unparsed token so the entire branch evaluates to `false` *before* `isNeg` is applied. Audit and implement parsers for missing tokens (`@W`, `L1E`, `L1DB`, etc.) or quarantine unparsed rules.
   - Deduplicate `src/data/parashara1001Yogas.json` (131 duplicate names).
2. **Fix `classicalYogasKb.ts` Broken ID Mappings**:
   - Correct Lakshmi Yoga (`line 4331`) and Dharma-Karmadhipati Raja Yoga (`line 4342`) IDs to match `CLASSICAL_YOGAS_KB`.
   - Deduplicate the 45 duplicate names and add a strict ID-to-name invariant test.
3. **Fix `ModeRouter.tsx` Dead Mode Routing**:
   - Render `MediniApp`, `AstroVastuApp`, or `PersonalApp` based on `screenState` in `src/modes/ModeRouter.tsx:142-153` and pass `onSwitchMode={switchScreen}`.

---

## Phase 2 — Prediction Engine & Dasha/Transit Precision (P1)
1. **Fix `engine.ts` Timezone & Unsafe Stubs**:
   - Pass `targetAtMs` (incorporating `chart.offsetMinutesUsed`) to `buildDashaPrediction`.
   - Replace `as unknown as TransitForecast` / `deepGochar` stubs with properly typed optional fields.
2. **Upgrade `propheticPlanetPredictor.ts`**:
   - Replace static 9×12 `(planet, house)` lookup with sign, dignity, lordship, and aspect modifiers.
3. **Wire or Quarantine `parasharasLightYogasKb.ts` & Translate Hindi Fields**:
   - Either implement a runtime evaluator for `PARASHARA_LIGHT_YOGAS_CORPUS` or clearly mark it reference-only, and translate `conditionHi`/`resultHi`.

---

## Phase 3 — Missing Astrology & Nadi Refinements (P2/P3)
1. **Nadi Differentiation (`nadiAstrology.ts`)**: Compute `shivaNadi.karmaClassification` and remedies dynamically from Lagna/Moon/Saturn/Rahu–Ketu karma axes instead of hardcoded `'Prarabdha'`.
2. **Panchanga Sunrise Alignment (`panchang.ts:93`)**: Use `vedicDayIndex` consistently for Rahu/Yamaganda/Gulika or explicitly label civil vs. Vedic weekday transition before sunrise.

---

## Phase 4 — Medini, Vastu, Graphology & Palmistry (P1/P2)
1. **Medini**:
   - Add negative-control (non-event) dates to `src/medini/events/mediniBacktestEngine.ts` (or unify with `forecasts/mediniBacktestEngine.ts`).
   - Implement genuine `surya_siddhanta` mean-motion shift in `navVarshCabinetEngine.ts:256`.
   - Replace hardcoded `lagnaIdx = 1`, `moonIdx = 3` in `MediniCountryChartsView.tsx:55-73` with dynamic chart lookup.
2. **Vastu**:
   - Build an interactive 9×9 (81-Pada) Vastu Purusha Mandala SVG grid in `AstroVastuApp.tsx`.
   - Add optional 2D room-polygon / coordinate overlay + `DeviceOrientationEvent` compass calibration.
   - Replace hardcoded `LAGNA_2027_TIMING` in `astroVastuEngine.ts:1489-1502` with live transit calculations for the selected year.
3. **Palmistry**:
   - Add palm rotation/deskew normalization before `traceZoneCurve` in `palmScannerCv.ts` and show alignment guidance when tilted.

---

## Phase 5 — Validation & Reference Cross-Checking
1. Add unit tests for every P0/P1 fix (1001 Yogas negation guard, Classical Yoga ID parity, `engine.ts` timezone boundary, rotated palm canvas).
2. Add an offline Swiss Ephemeris / JPL Horizons reference fixture test (`1900–2100`) to `astro.test.ts` validating planetary longitudes, ascendant, and Dasha balances within arcminute tolerances.

---

## Phase 6 — UI, Mobile, Security & CI/CD Hardening
1. **Desktop/Mobile Routes**: Fix `ActualLifeEventsDiary.tsx` returning `null` on desktop; document or align mobile parity (`split-studio`, XML export, RSS toggle).
2. **Security & CI**:
   - Remove `corsproxy.io` and `api.allorigins.win` fallbacks from `externalHoroscopeFeeds.ts`.
   - Remove duplicate `.github/workflows/build-android-apk.yml`.
   - Replace hardcoded `/logo.png` with `${import.meta.env.BASE_URL}logo.png` for subpath deployments.
   - Translate remaining English strings in `MobileKundliScreen.tsx` / `MobileNavDrawer.tsx` and remove unused legacy files (`PortalMegaNav.tsx`, `VedicMasterWorkstation.tsx`).
