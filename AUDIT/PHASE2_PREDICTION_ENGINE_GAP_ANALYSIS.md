# Phase 2 — Prediction Engine Gap Analysis

**Branch:** `fix/phase2-prediction-engine` (from `main` @ `1ca68ad`)  
**Date:** 2026-12-24  
**Scope:** End-to-end audit of `src/astro/predictions/` (`engine.ts`, `types.ts`, `propheticPlanetPredictor.ts`, `twelvePlanetsPredictions.ts`, `generalPrediction.ts`, `houseWise.ts`, `planetInSign.ts`, `planetInNakshatra.ts`, `dashaAnalysis.ts`, `propheticDashaGochar.ts`, `classicalYogasKb.ts`, `classicalVerificationGate.ts`).

---

## 1. End-to-End Trace Summary

`BirthInput` → `resolveUtcFromBirth` (`time.ts`) → `calculateChart` (`calculator.ts`, `ephemeris.ts`, `vargas.ts`, `strength.ts`, `ashtakavarga.ts`, `dasha.ts`, `yogas.ts`) → `generatePredictionReport` (`predictions/engine.ts`) → Tab-gated sub-engines (`buildLifeDomains`, `buildDashaPrediction`, `buildTransitForecast`, `buildDivisionalPredictions`, `computeHouseWisePredictions`, `computePlanetInSignPredictions`, `computePlanetInNakshatraPredictions`, `detectClassicalYogas`, `computeGeneralPrediction`).

---

## 2. Identified Prediction Engine Gaps

| ID | Priority | File & Symbol | Exact Problem | Expected Behaviour |
|---|---|---|---|---|
| **PE-01** | **P1** | `src/astro/predictions/propheticPlanetPredictor.ts` (`getPropheticPlanetReading`, lines 702–748) & `twelvePlanetsPredictions.ts` | Uses a static 9×12 `(planetId, houseNumber)` matrix (`VEDIC_PROPHETIC_MATRIX`) with 1-sentence retrograde/combust appendages. Ignores `dignity`, `ownedHouses` / functional role, `conjoinedPlanets`, `aspectingPlanets`, `shadbalaRatio`, and `bavBindus`. | Integrate chart-specific dignity, house ownership/functional role, aspects/conjunctions, Shadbala/BAV, contradictory signals, and structured `provenance`. |
| **PE-02** | **P1** | `src/astro/predictions/engine.ts` (`buildDashaPrediction`:379, line 996) | `targetAtMs` (adjusted for `chart.offsetMinutesUsed`) is computed at line 996 and unused; `buildDashaPrediction` parses `Date.parse(\`${targetDate}T12:00:00Z\`)` without subtracting `offsetMinutesUsed * 60_000`, causing ~5.5h shift near IST Dasha transitions. | Use timezone-adjusted `targetAtMs` in `buildDashaPrediction`, expose exact MD/AD/PD timing windows, and keep Dasha strictly independent of Transit. |
| **PE-03** | **P1** | `src/astro/predictions/engine.ts` (lines 1068–1069) | When `activeTab` skips `gocharWise` / `deep_life`, `transitForecast` and `deepGochar` are cast via `as unknown as` with missing required fields (`janmaRasi`, `sadeSatiStatus`, `jupiterTransitNote`, `sources`, `doubleTransitHouses`). | Return complete, validly-shaped default objects (no missing required properties or unsafe `as unknown as` casts). |
| **PE-04** | **P1** | `src/astro/predictions/types.ts`, `engine.ts` (`buildLifeDomains`, `buildDashaPrediction`, `buildTransitForecast`, `buildDivisionalPredictions`) | Predictions lack a unified, auditable `PredictionProvenance` record (`predictionId`, `system`, `chartEvidence`, `planetaryFactors`, `ruleIds`, `classicalSource`, `dashaActivation`, `transitActivation`, `supportingIndications`, `contradictoryIndications`, `timing`, `limitations`). | Attach genuine, chart-derived `provenance` to Life Domains, Planet Placements, Dasha, Transit, and Divisional predictions, explicitly surfacing contradictory indications (e.g., strong SAV vs. debilitated lord, favorable Gochar vs. Vedha). |
| **PE-05** | **P1** | `src/astro/predictions/classicalYogasKb.ts` (`detectClassicalYogas`) | Does not attach Yoga cancellation / Bhanga / D9 confirmation or Dasha activation windows to detected Yogas, leaving potential contradictions (e.g., combust/debilitated participant without Neechabhanga) unstated. | Integrate `evaluateBhangaAndD9Gate(chart)` and Vimshottari Mahadasha activation into `detectClassicalYogas` output (`supportingIndications`, `contradictoryIndications`, `dashaActivation`). |

---

## 3. Verified Healthy Separation (Preserved)
- **General, Planet-wise, House-wise, Sign-wise, Nakshatra-wise**: Separate engines (`generalPrediction.ts`, `twelvePlanetsPredictions.ts`, `houseWise.ts`, `planetInSign.ts`, `planetInNakshatra.ts`) with distinct inputs and calculations.
- **Dasha vs. Transit Independence**: `dashaAnalysis.ts` and `propheticDashaGochar.ts` keep natal Dasha evaluation separate from Gochar transit evaluation.
- **Unsupported Rules**: `parashara1001YogasEngine.ts` (fixed in Phase 1) preserves unsupported rules explicitly as `evalStatus: 'unsupported'`.

---

## 4. Final Reconciliation Status (PR #13 — Code @ `6effd95`, Docs @ `7bbe594`+, 104/104 test files, 629/629 tests passing)

| ID | Status | Implementation Proof | Regression Test Proof | Remaining Gap / Limitation |
|---|---|---|---|---|
| **PE-01** | **FIXED** | `propheticPlanetPredictor.ts` (`getPropheticPlanetReading`) integrates `dignity`, `ownedHouses`, `functionalRoleEn`/`Hi`, `conjoinedPlanets`, `aspectingPlanets`, `shadbalaRatio`, `bavBindus`, and attaches `provenance`; `twelvePlanetsPredictions.ts` (lines 1127–1144) passes all chart-derived fields. | `phase2PredictionEngine.test.ts` (PE-01) & `phase2IndependentValidation.test.ts` (Sections 5 & 6). | `GRAHA_BHAVA_TEMPLATE` narrative remains `sourceVerified: false`. |
| **PE-02** | **FIXED** | `engine.ts` (`buildDashaPrediction`, lines 604–755; `generatePredictionReport`, lines 1360–1377) uses timezone-adjusted `targetAtMs` / `options.targetAtMs` with `findActiveDashaPath`, emits exact MD/AD/PD windows, and keeps `transitActivation: null`. | `phase2PredictionEngine.test.ts` (PE-02) & `phase2IndependentValidation.test.ts` (Section 4: `-1s`/`0s`/`+1s` across MD/AD/PD and local midnight in 4 timezones). | None in Dasha timing or independence. |
| **PE-03** | **FIXED** | `engine.ts` (lines 1522–1536) & `skippedTabDefaults.ts`: removed all 10 `as ReturnType<...>` / `{}` fallback casts (plus earlier `transitForecast` & `deepGochar` fixes) and replaced them with complete typed default objects. Codebase-wide cast audit: no remaining skipped-tab `{}` stubs in `src/astro/predictions/`; remaining `{}` casts in `ashtakavarga.ts`, `calculator.ts`, `vargas.ts`, `higherVargas.ts`, `patrikaBook.ts` are loop-populated accumulators (`familyDoshas.ts:108` & `mundaneChartDiagnostics.ts:309` noted as minor non-tab casts). | `phase2PredictionEngine.test.ts` (PE-03) & `phase2IndependentValidation.test.ts` (Test 9: all 19 `activeTab` combinations tested). | None in `PredictionReport` tab fallbacks. |
| **PE-04** | **FIXED** | `types.ts` (`PredictionProvenance`), `predictionRuleRegistry.ts` (`PREDICTION_RULE_REGISTRY`, `areAllRulesSourceVerified`, `validateProvenanceIntegrity`), `engine.ts` (`buildLifeDomains`, `buildDashaPrediction`, `buildTransitForecast`, `buildDivisionalPredictions`, `planetPlacements`), plus Batch 2A (`P2-G1` & `P2-G2`): `houseWise.ts`, `planetInSign.ts`, `planetInNakshatra.ts`, `degreeWise.ts`, and `generalPrediction.ts`. | `phase2PredictionEngine.test.ts` (PE-04) & `phase2IndependentValidation.test.ts` (Sections 2, 3, 8, Test 10 — all 6 negative tampering cases + 42 sub-engine items + `GeneralPredictionDomain` tested). | Interpretive templates remain `sourceVerified: false` until Phase 3 verse-level citation verification. |
| **PE-05** | **PARTIALLY FIXED** | `classicalYogasKb.ts` (`detectClassicalYogas`, lines 4166–4385) integrates `evaluateBhangaAndD9Gate(chart)` with `bhangaVerificationStatus` (`'participant_gate_only' \| 'unverified' \| 'unavailable'`), `bhangaClassicalSource`, `bhangaRuleEvidence`, `bhangaVerificationNoteEn`/`Hi` (leaving `bhangaStatus` unset), explicit missing-D9 handling, and independent MD/AD/PD `dashaPeriods` across `past`/`current`/`future` with `dashaActivationStatus`. | `phase2PredictionEngine.test.ts` (PE-05), `classicalNabhasaYogas.test.ts` (7/7), & `phase2IndependentValidation.test.ts` (Sections 1 & 7, incl. PD-only participation & missing D9/Dasha). | Yoga-specific classical cancellation verdicts (`bhangaStatus`, `bhangaReasonEn`, `bhangaReasonHi`) remain intentionally unset (`undefined`) until Phase 3 encodes individual yoga-cancellation sutras. |
| **P2-G3** | **FIXED** | `familyDoshas.ts` (typed `VargaPlacementSummary` fallback), `jaimini.ts` (`CharaDashaChartInput`), and `mundaneChartDiagnostics.ts` (removed `as unknown as ChartData` & `as BodyPosition`). | `familyDoshas.test.ts` (4/4), `mediniPhase5.test.tsx` (3/3), `phase2IndependentValidation.test.ts` (Test 10), `tsc --noEmit` (0 errors). | None. |
