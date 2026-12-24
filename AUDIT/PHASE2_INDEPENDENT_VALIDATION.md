# PR #13 — Second Independent Validation Report
**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `fix/phase2-prediction-engine`  
**Verified Code Commit:** `6effd9571c93a167b091db83695a51dcf1ed4939` (`6effd95`)  
**Documentation Audit Commit (prior):** `7bbe594421c81c832f8d30f85d1762e249ce154c` (`7bbe594`)  
**Status:** Ready for Merge Review (all P0/Phase 2 validation gates verified; 104/104 test files, 629/629 tests passing, `VITEST_EXIT_CODE=0`, 0 lint errors, TypeScript + Vite production build passing, GitHub Actions CI & Vercel preview deployment passing).

---

## 1. Confirmed Issues (Prior to Remediation)
1. **Manufactured Classical Yoga Dasha Activation Fallback (`src/astro/predictions/classicalYogasKb.ts`):**
   - `detectClassicalYogas()` previously fell back to generic strings such as `"Activates during Antardasha/Pratyantardasha of ..."` without computing actual Mahadasha / Antardasha / Pratyantardasha windows or handling missing Dasha data.
2. **Unregistered / Descriptive `ruleIds` & Unverified Classical Attributions:**
   - Prediction provenance emitted rule IDs without a central registry distinguishing `executed` calculations, `interpretive_template` mappings, `informational` references, and `unverified` rules, and without an explicit `sourceVerified` flag.
3. **Missing-Data Crashes on Incomplete Charts (`vimshottari: []`, `shadbala: []`, `divisionalCharts: {}`, invalid date):**
   - `gocharDeep.ts:172` accessed `D9.lagnaSignIndex` without optional chaining.
   - `jaiminiLalKitab.ts:55,142` accessed `D9.placements` without optional chaining.
   - `familyDoshas.ts` accessed `D12`, `D3`, and `D9` placements without optional chaining.
   - `engine.ts` (`buildRemedies`) crashed on `REMEDY_KB['Unavailable']` when Dasha was unavailable (`dasha.mahadashaLord === 'Unavailable'`), and `strongestShadbala` assumed non-empty `shadbala`.
   - `houseWise.ts:270` accessed `chart.divisionalCharts.D9.placements` without optional chaining.
   - `lifeEventsLedger.ts` crashed on empty `vimshottari`, empty `shadbala`, and missing `D3`/`D7`/`D9` placements.
   - `pastFutureLife.ts` crashed on missing `D60`/`D12`/`D20`/`D10`/`D9` divisional charts.

---

## 2. Fixed Issues
| File | Fix Applied | Verification |
|---|---|---|
| `src/astro/predictions/predictionRuleRegistry.ts` | Created central `PREDICTION_RULE_REGISTRY` (16 rules), `areAllRulesSourceVerified()`, and `validateProvenanceIntegrity()` enforcing strict 1:1 `ruleIds`↔`executedRules` set equality (rejecting duplicate `ruleIds`, duplicate `executedRules`, extra unlisted `executedRules`, missing `executedRules`, unregistered IDs, registry kind mismatches, empty evidence, invalid outcomes, interpretive templates labelled `executed`, and `sourceVerified: true` when any included rule is unverified). | `phase2IndependentValidation.test.ts` (Test 2 & 3 — all 6 negative failure modes tested) |
| `src/astro/predictions/types.ts` | Added `executedRules?: ExecutedRuleRecord[]` and `sourceVerified?: boolean` to `PredictionProvenance`. | TypeScript + Vitest |
| `src/astro/predictions/classicalYogasKb.ts` | Implemented independent MD, AD (under every MD), and PD (under every MD & AD — not gated by parent MD/AD participation or active AD) extraction from `chart.vimshottari` across `past`/`current`/`future` with `dashaActivationStatus: 'active_now' \| 'upcoming' \| 'historical_only' \| 'unavailable'` and explicit `hasD9` missing-D9 handling. | `phase2IndependentValidation.test.ts` (Test 1 & 7, incl. PD-only regression) |
| `src/astro/predictions/propheticPlanetPredictor.ts` | Wired registered `GRAHA_BHAVA_TEMPLATE` & `GRAHA_DIGNITY_LORDSHIP_MODIFIER`, `executedRules`, and `sourceVerified: false` (template-based interpretation). | `phase2IndependentValidation.test.ts` (Test 2, 3, 5 & 6) |
| `src/astro/predictions/engine.ts` | Added `options.targetAtMs` deterministic timestamp API on `generatePredictionReport`, derived combined `sourceVerified` from `PREDICTION_RULE_REGISTRY` via `areAllRulesSourceVerified()` (fixing Dasha & Transit combined `sourceVerified` to `false` when unverified rules are included), wired registered `ruleIds` and `executedRules`, invalid-date normalization, empty `vimshottari` / `shadbala` / missing varga guards, and `buildRemedies` guard for `'Unavailable'` Dasha lord. | `phase2IndependentValidation.test.ts` (Test 2, 3, 4, 8) |
| `src/astro/predictions/gocharDeep.ts` | Guarded missing `D9` (`natalChart.divisionalCharts?.D9?.lagnaSignIndex ?? lagnaSign`). | `phase2IndependentValidation.test.ts` (Test 8) |
| `src/astro/jaiminiLalKitab.ts` | Guarded missing `D9` placements. | `phase2IndependentValidation.test.ts` (Test 8) |
| `src/astro/predictions/familyDoshas.ts` | Guarded missing `D12`, `D3`, and `D9` placements. | `phase2IndependentValidation.test.ts` (Test 8) |
| `src/astro/predictions/houseWise.ts` | Guarded `chart.divisionalCharts?.D9?.placements?.find(...)`. | `phase2IndependentValidation.test.ts` (Test 8) |
| `src/astro/predictions/lifeEventsLedger.ts` | Guarded empty `vimshottari`, empty `shadbala`, and missing `D3`/`D7`/`D9` placements. | `phase2IndependentValidation.test.ts` (Test 8) |
| `src/astro/predictions/pastFutureLife.ts` | Added D1 fallback varga when `D60`/`D12`/`D20`/`D10`/`D9` are absent. | `phase2IndependentValidation.test.ts` (Test 8) |

---

## 3. Rule Registry & Source Verification
- All 16 emitted prediction rule IDs (`DOMAIN_H1_LAGNA_STRENGTH`, `DOMAIN_H2_H11_DHANA`, `DOMAIN_H10_KARMA_D10`, `DOMAIN_H7_KALATRA_D9`, `DOMAIN_H4_H5_VIDYA_D24_D7`, `DOMAIN_H1_H6_H8_HEALTH`, `DOMAIN_H9_BHAGYA`, `DOMAIN_H12_MOKSHA_D20`, `DASHA_VIMSHOTTARI_PATH`, `DASHA_MD_AD_MUTUAL_AXIS`, `GOCHAR_CHANDRA_VEDHA`, `GOCHAR_SADE_SATI`, `VARGA_LORD_AND_KARAKA`, `GRAHA_BHAVA_TEMPLATE`, `GRAHA_DIGNITY_LORDSHIP_MODIFIER`, `CLASSICAL_BHANGA_D9_GATE`) are registered in `src/astro/predictions/predictionRuleRegistry.ts`.
- Rules are explicitly separated by execution kind (`executed` vs. `interpretive_template`) and carry `sourceVerified: boolean`. Interpretive templates and unverified verse attributions are explicitly marked `sourceVerified: false` rather than fabricating chapter/verse numbers.

---

## 4. Dasha & Timezone Boundary Test Results
Verified in `src/astro/__tests__/phase2IndependentValidation.test.ts` (Section 4):
- Deterministic boundary checks across `Asia/Kolkata`, `UTC`, `Asia/Tokyo` (+09:00), and `America/New_York` (-05:00/-04:00), including near-midnight birth (`23:55:00`) and local midnight (`00:00:00`) transitions.
- Passed `targetAtMs` directly into `generatePredictionReport(chart, undefined, { activeTab: 'dashaWise', targetAtMs })` at **1 second before (`boundaryMs - 1000`)**, **at (`boundaryMs`)**, and **1 second after (`boundaryMs + 1000`)** each MD, AD, and PD transition.
- Verified exact `mahadashaLord`, `antardashaLord`, and `pratyantardashaLord` in the generated report against `findActiveDashaPath`, and verified that the transitioning level's lord changes across `boundaryMs - 1000` vs. `boundaryMs + 1000`.

---

## 5. Provenance Integrity & Prediction Differentiation
- **Provenance Integrity:** Every prediction provenance object links emitted `ruleIds` to `executedRules` with recorded chart evidence and evaluation outcome, and marks missing/unavailable data honestly without fabricating fallback windows.
- **Prediction Differentiation:** Parameterized tests verify that dignity, house ownership, functional role, aspects, Shadbala, and Ashtakavarga bindus alter interpretations where the implemented rule justifies a change.

---

## 6. Test, Lint & Build Verification
Executed after the final code edit:
- **Phase 2 Tests (`npx vitest run src/astro/__tests__/classicalNabhasaYogas.test.ts src/astro/__tests__/phase2PredictionEngine.test.ts src/astro/__tests__/phase2IndependentValidation.test.ts --testTimeout=20000`):** 3 test files passed, 16 tests passed.
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** 104 test files passed (104), 629 tests passed (629), 0 failed (`VITEST_EXIT_CODE=0`, 149.93s).
- **GitHub Actions & Vercel (`gh pr checks 13`):** `Tests and production build` passed (2m46s — `https://github.com/vinaytiwari-rk/astro/actions/runs/51521373846/job/159225753588`), `Vercel` passed (`https://vercel.com/rpf7/astro/9vos15cCzUvjCPvuhWfWFDtk96Ze`), `Vercel Preview Comments` passed.
- **Lint (`npm run lint` / `oxlint --quiet src`):** 0 errors (1,257 pre-existing warnings).
- **TypeScript (`npx tsc --noEmit`):** 0 errors.
- **Production Build (`npm run build` / `tsc --noEmit && vite build`):** Passed (built in 15.79s).

---

## 7. Remaining Gaps & P1 Reconciliation (PE-01 to PE-05)
- **PE-01 (`FIXED`):** `getPropheticPlanetReading` and `twelvePlanetsPredictions.ts` integrate dignity, lordship, functional role, aspects, conjunctions, Shadbala, BAV, and provenance.
- **PE-02 (`FIXED`):** `buildDashaPrediction` uses timezone-adjusted `targetAtMs` / `options.targetAtMs` and remains independent of Gochar.
- **PE-03 (`FIXED`):** All 10 remaining `{}` / `as ReturnType<...>` casts in `engine.ts` (`yutiReport`, `lifeEventsLedger`, `bhavatBhavamReport`, `drishtiReport`, `bhriguNandiNadi`, `pastFutureLife`, `advancedTechniques`, `kpFourStepReport`, `lalKitabSystemReport`, `bhavarthaRatnakaraReport`) were replaced with typed default builders in `src/astro/predictions/skippedTabDefaults.ts` and verified across all 19 `activeTab` combinations (`phase2IndependentValidation.test.ts` Test 9).
- **PE-04 (`FIXED`):** `PredictionProvenance` + strict 1:1 `PREDICTION_RULE_REGISTRY` + `areAllRulesSourceVerified()` are enforced across `lifeDomains`, `planetPlacements`, `dashaForecast`, `transitForecast`, `divisionalPredictions`, and `getPropheticPlanetReading`. (Sub-engines outside PE-04 scope such as `houseWisePredictions`, `planetInSigns`, `planetInNakshatras`, `degreePredictions`, and `houseLordships` do not yet emit `PredictionProvenance`.)
- **PE-05 (`PARTIALLY FIXED`):** `detectClassicalYogas` integrates participant-level `evaluateBhangaAndD9Gate` notes with explicit `bhangaVerificationStatus` (`'participant_gate_only' | 'unverified' | 'unavailable'`), `bhangaClassicalSource`, `bhangaRuleEvidence`, `bhangaVerificationNoteEn`/`Hi` (leaving `bhangaStatus` unset), missing-D9 handling, and independent MD/AD/PD `dashaPeriods` (`active_now` / `upcoming` / `historical_only` / `unavailable`). Yoga-specific classical cancellation verdicts (`bhangaStatus`, `bhangaReasonEn`, `bhangaReasonHi`) remain intentionally unset (`undefined`) until individual yoga-cancellation sutras are encoded.
- Interpretive narrative templates (`GRAHA_BHAVA_TEMPLATE`, `GOCHAR_SADE_SATI`, `DASHA_MD_AD_MUTUAL_AXIS`, and domain summaries) remain `sourceVerified: false` until verse-level classical text citations are independently verified.
- `pastFutureLife.ts` falls back to D1 placements when `D60`/`D12`/`D20`/`D10`/`D9` are omitted on synthetic/incomplete charts.

---

## 8. Merge Recommendation
**READY FOR MERGE REVIEW (PR #13):** All Section 1–8 validation requirements, negative/missing-data guards, Dasha/timezone boundary tests, full Vitest suite (104/104 files, 629/629 tests), `oxlint` (0 errors), production Vite build, GitHub Actions CI, and Vercel preview deployment pass cleanly.
