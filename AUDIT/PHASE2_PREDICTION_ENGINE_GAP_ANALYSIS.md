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
