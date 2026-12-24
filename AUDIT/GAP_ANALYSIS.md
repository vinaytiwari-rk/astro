# System-Wise Prioritized Gap Analysis

**Priority Definitions:**
- **P0:** Critical calculation, rule-evaluation, or data-integrity failure.
- **P1:** Major missing or broken functionality, route failure, or security/validation gap.
- **P2:** Significant functional, localization, or interpretive gap.
- **P3:** Minor improvement, dead code, or usability issue.

---

## P0 — Critical Findings

| ID | Module | File & Symbol | Exact Problem | Recommended Solution | Test Required |
|---|---|---|---|---|---|
| GAP-01 | Yoga Engine | `src/astro/predictions/parashara1001YogasEngine.ts` (`evaluateRuleCode`:363-375), `src/data/parashara1001Yogas.json` | 695/1001 `ruleCode` entries contain unsupported tokens (`@W`, `7d`, `L1E`, etc.) hitting `termMatch = false`; `if (isNeg) termMatch = !termMatch` flips `-<unknown>` to `true` (98 yogas affected; IDs `519` & `537` Always-True). | Fail-closed on unsupported tokens (`return false` for the entire branch before negation) and implement parsers for missing token types or quarantine unparsed rules. | Unit test verifying IDs 519 & 537 and all `-<unknown>` tokens never evaluate true on unmatched charts. |
| GAP-02 | Yoga Engine | `src/astro/predictions/classicalYogasKb.ts` (`detectClassicalYogas`:4331,4342) | **Lakshmi Yoga** calls `addYoga(14, ...)` (ID 14 = Parvata Yoga) and **Dharma-Karmadhipati** calls `addYoga(251, ...)` (ID 251 = generic Raja Yoga). | Fix ID mappings to match actual `CLASSICAL_YOGAS_KB` entries and add automated ID-to-name integrity test. | Test asserting `detectClassicalYogas` output name matches `CLASSICAL_YOGAS_KB[id].name`. |
| GAP-03 | Mode Router / App Shell | `src/modes/ModeRouter.tsx:142-153`, `src/App.tsx` | `ModeRouter` initializes `screenState` and lazy-imports `MediniApp`, `AstroVastuApp`, `AstrologyModeSelector`, but unconditionally returns `<PersonalApp>` without `onSwitchMode={switchScreen}`. | Render based on `screenState` and pass `onSwitchMode={switchScreen}` into `PersonalApp`, `MediniApp`, and `AstroVastuApp`. | Integration test switching between Personal, Medini, and Vastu modes via `ModeRouter`. |

---

## P1 — High Priority Findings

| ID | Module | File & Symbol | Exact Problem | Recommended Solution | Test Required |
|---|---|---|---|---|---|
| GAP-04 | Prediction Engine | `src/astro/predictions/engine.ts:379,996,1068-1069` | `targetAtMs` (adjusted for `offsetMinutesUsed`) is unused while `buildDashaPrediction` ignores `offsetMinutesUsed`; skipped tabs cast incomplete objects `as unknown as TransitForecast`. | Pass `targetAtMs` to `buildDashaPrediction` and make skipped-tab fields explicitly optional (`TransitForecast \| undefined`) instead of unsafe `as unknown as` casts. | Test Dasha prediction across IST/UTC midnight boundary. |
| GAP-05 | Prediction Engine | `src/astro/predictions/propheticPlanetPredictor.ts:27-748` | Static 9×12 `(planetId, houseNumber)` lookup ignores sign, dignity, lordships, and aspects. | Incorporate dignity, functional benefic/malefic status, and aspects into `getPropheticPlanetReading`. | Unit test verifying exalted vs debilitated planet in same house produces distinct guidance. |
| GAP-06 | Prediction / KB | `src/astro/predictions/parasharasLightYogasKb.ts:33-3635` | `PARASHARA_LIGHT_YOGAS_CORPUS` (300 entries) has no runtime detector and untranslated English strings in `*Hi` fields. | Implement runtime evaluator or mark as reference-only corpus; translate Hindi fields. | Detector + Hindi localization test. |
| GAP-07 | Classical Yogas | `src/astro/predictions/classicalYogasKb.ts` | Only ~62/339 KB entries have detection logic; 45 duplicate names; 276/339 unverified sources; untranslated `conditionHi`. | Deduplicate KB entries, separate reference-only entries from active rules, translate `conditionHi`. | KB uniqueness & translation completeness test. |
| GAP-08 | Medini | `src/medini/events/mediniBacktestEngine.ts`, `MediniHistoricalEventsView.tsx:206` | Retrospective backtest evaluates only 20 positive event dates with no negative controls (non-event baseline). | Add matched non-event control dates and display FPR/precision alongside recall, matching `forecasts/mediniBacktestEngine.ts`. | Contingency-table test with negative controls. |
| GAP-09 | Vastu | `src/vastu/AstroVastuApp.tsx` | No interactive 81-Pada Vastu Purusha Mandala grid, no floor-plan polygon/coordinate input, and no live `DeviceOrientationEvent` compass. | Build interactive 9×9 SVG Pada grid + optional coordinate/compass input. | Unit test for 9×9 Pada mapping & coordinate-to-zone classification. |
| GAP-10 | Palmistry | `src/astro/palmScannerCv.ts` | Uses fixed template-guided ridge snapping (`traceZoneCurve`) without hand landmarking or rotation deskewing. | Add palm orientation/angle normalization and explicit alignment confidence feedback. | Regression test with rotated synthetic palm canvas. |
| GAP-11 | Desktop UI | `src/components/mobile/ActualLifeEventsDiary.tsx:86`, `src/App.tsx:1383` | `if (!isMobile) return null;` renders a blank screen on desktop when navigating to `#actual-life-diary`. | Remove `!isMobile` early return or hide route from desktop navigation. | Smoke render test at desktop width. |
| GAP-12 | Web/Mobile Parity | `src/App.tsx:552`, `MobileAppHome.tsx`, `MobileKundliScreen.tsx` | Mobile omits `split-studio`, live RSS feed toggle, and GeoVision XML import/export. | Document intentional mobile omissions or expose XML export and RSS toggle on mobile. | Mobile parity checklist test. |
| GAP-13 | Security / Network | `src/astro/externalHoroscopeFeeds.ts:665-668` | Falls back to third-party public CORS proxies (`corsproxy.io`, `api.allorigins.win`). | Remove untrusted public CORS proxies; rely solely on `/api/clickastro-feed` or direct RSS with graceful offline fallback. | Unit test asserting no third-party proxy URLs are called. |
| GAP-14 | CI / Deploy | `.github/workflows/build-android-apk.yml`, `deploy.yml`, `ci.yml` | Duplicate Android workflow interpolates secret in bash `echo`; hardcoded `/logo.png` breaks GitHub Pages subpath (`VITE_BASE_PATH`); `npm audit --omit=dev` lacks `--audit-level`. | Remove duplicate `build-android-apk.yml`, replace `/logo.png` with `${import.meta.env.BASE_URL}logo.png`, add `--audit-level=high`. | Build check with `VITE_BASE_PATH=/astro/`. |

---

## P2 & P3 — Medium / Low Priority Findings

| ID | Priority | Module | File & Symbol | Issue |
|---|---|---|---|---|
| GAP-15 | **P2** | Nadi | `src/astro/nadiAstrology.ts` | `shivaNadi.karmaClassification` hardcoded `'Prarabdha'`; `shivaPariharaEn` static; `kaushikBreakthroughAge` simple modulo. |
| GAP-16 | **P2** | Medini | `src/medini/classical/navVarshCabinetEngine.ts:256` | `surya_siddhanta` shift is `0` (identical to Drik Siddhanta). |
| GAP-17 | **P2** | Medini | `src/medini/pages/MediniCountryChartsView.tsx:55-73` | Hardcodes `lagnaIdx = 1` and `moonIdx = 3` for `indiaLiveTransits`. |
| GAP-18 | **P2** | Vastu | `src/vastu/astroVastuEngine.ts:1489-1502` | Hardcoded `LAGNA_2027_TIMING` instead of dynamic year transit lookup. |
| GAP-19 | **P2** | Graphology | `src/astro/graphologyCv.ts` | Micro-traits (`t`-bar, `i`-dots, loops) require manual selection; CV extracts macro geometry only. |
| GAP-20 | **P2** | Localization | `MobileKundliScreen.tsx:660-682`, `MobileNavDrawer.tsx:526`, `App.tsx:314` | English `trigger`/`reading` strings in Hindi mode; `DEFAULT_USER_PROFILE.name` hardcoded Hindi `'जातक'`; 5 regional language dictionaries unused at runtime. |
| GAP-21 | **P2** | Dead Code | `PortalMegaNav.tsx`, `VedicMasterWorkstation.tsx` | Unused legacy components (183 KB+) still in `src/components/`. |
| GAP-22 | **P3** | Panchang | `src/astro/panchang.ts:93` | Uses `civilWeekday` for Rahu/Yamaganda/Gulika instead of `vedicDayIndex` (sunrise-based). |
| GAP-23 | **P3** | Medini | `forecasts/mediniBacktestEngine.ts` vs `events/mediniBacktestEngine.ts` | Duplicate filename across two folders. |
| GAP-24 | **P3** | Vastu | `src/vastu/AstroVastuApp.tsx` | Silent fallback to `FALLBACK_BIRTH_INPUT` demo chart when `localStorage` is empty. |
| GAP-25 | **P3** | App Shell | `src/App.tsx:262`, `MobileNavDrawer.tsx:42-46` | Unused `theme`/`onToggleTheme` and `onSwitchMode` props after dark theme was disabled. |
