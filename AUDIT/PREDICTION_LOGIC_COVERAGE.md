# Prediction Logic Coverage Report

1. **Prophetic Planet Matrix (`propheticPlanetPredictor.ts`):**
   - `VEDIC_PROPHETIC_MATRIX` (`9 × 12` base) is augmented by `sign`, `house`, `ownedHouses`, `functionalRole`, `dignity`, `conjoinedPlanets`, `aspectingPlanets`, `shadbalaRatio`, `bavBindus`, `isRetrograde`, and `isCombust`.
   - `supportingIndications` and `contradictoryIndications` are populated per chart factor.
   - `validateProvenanceIntegrity()` verified on **`74 / 74`** emitted provenance objects (`0` invalid).
   - `dashaActivation` and `transitActivation` remain `null` in `getPropheticPlanetReading()` (handled independently by `dashaAnalysis.ts` and transit modules).
2. **Classical Yoga KB (`classicalYogasKb.ts`):**
   - `340` unique IDs (`1..340`), `30` direct `addYoga()` detectors + `32` Nabhasa Yogas in `classicalNabhasaYogas.ts`.
   - Verified Bhanga sutras (`bhangaVerificationStatus = 'verified'`) strictly limited to Pancha Mahapurusha (`19–23`: BPHS Ch. 75, Saravali Ch. 37, Phaladeepika Ch. 6) and Kemadruma (`5`: Phaladeepika Ch. 6 vv. 5–7, Brihat Jataka Ch. 13 v. 3).
3. **1,001 Parashara Yogas (`parashara1001YogasEngine.ts`):**
   - `517 / 1,001` rules evaluated; `484 / 1,001` fail closed (`evalStatus: 'unsupported'`, `matched: false`), including all `98` negation-affected rules with unsupported tokens.
4. **Deterministic Language Audit:**
   - Removed remaining affirmative `"Guaranteed"` / `"गारंटी"` claims in `classicalBookData.ts:6313` and `educationAstrologyEngine.ts:720`.
