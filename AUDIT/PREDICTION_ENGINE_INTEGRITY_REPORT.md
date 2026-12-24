# Shared Prediction Engine — Integrity Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| PRE-01 | P0 | `src/astro/predictions/propheticPlanetPredictor.ts`, `engine.ts`, `predictionRuleRegistry.ts` | Strict 1:1 `PredictionProvenance` (`ruleIds`, `executedRules`, `chartEvidence`, `supportingIndications`, `contradictoryIndications`, `dashaActivation`, `transitActivation`) enforced by `validateProvenanceIntegrity()` (`74/74` objects valid). | `phase2IndependentValidation.test.ts`, `phase5IndependentValidation.test.ts` |
| PRE-02 | P0 | `src/astro/predictions/parashara1001YogasEngine.ts` | Negated unknown PL7 tokens fail closed (`evalStatus: 'unsupported'`, `matched: false`). Expanded unambiguous token support (`504/1,001` evaluated, `497` fail-closed). | `parashara1001Yogas.test.ts`, `phase3ClassicalVerification.test.ts` |
| PRE-03 | P0 | `src/astro/predictions/classicalYogasKb.ts` | Verified Lakshmi (`27`) & Dharma-Karmadhipati (`340`) IDs; removed legacy unverified Bhanga post-loop; encoded verified Pancha Mahapurusha (`19–23`) & Kemadruma (`5`) Bhanga sutras. | `classicalYogaIntegrity.test.ts`, `phase3ClassicalVerification.test.ts` |
| PRE-04 | P1 | `src/astro/predictions/classicalBookData.ts:6313`, `educationAstrologyEngine.ts:720` | Replaced affirmative `"Guaranteed..."` / `"गारंटी"` claims with non-deterministic classical potential phrasing. | `masterAuditRemediation.test.ts` |
| PRE-05 | P2 | `src/astro/predictions/parasharasLightYogasKb.ts` | Verified `lookupParasharaConjunction` remains actively used by `yutiPredictions.ts`; `PARASHARA_LIGHT_YOGAS_CORPUS` superseded by `classicalYogasKb.ts` & `parashara1001YogasEngine.ts`. | `parasharaClassicalPreds.test.ts` |

**Remaining Limitations:** `310` KB entries in `CLASSICAL_YOGAS_KB` lack runtime detectors (`32` Nabhasa handled separately in `classicalNabhasaYogas.ts`); `497` complex PL7 tokens remain fail-closed.
