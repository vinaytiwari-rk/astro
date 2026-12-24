# Medini Jyotish — Audit & Remediation Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| MED-01 | P0 | `src/medini/events/mediniBacktestEngine.ts` | Added `NEGATIVE_CONTROL_DATES`, `tp/fp/fn/tn`, `precision`, `recall`, `specificity`, `balancedAccuracy`, and chronological `cutoffYear` train/test split. | `masterAuditRemediation.test.ts` |
| MED-02 | P1 | `src/medini/forecasts/mediniBacktestEngine.ts` | Added `specificity` and `balancedAccuracy` to `SplitClassificationMetrics` & `summarizeSplit()`. | `masterAuditRemediation.test.ts` |
| MED-03 | P1 | `src/medini/classical/navVarshCabinetEngine.ts` | Explicitly disclosed in `traditionNoteEn/Hi` when `surya_siddhanta` is selected that mean-motion constants are not yet differentiated from Drik (VSOP87). | `masterAuditRemediation.test.ts` |
| MED-04 | P1 | `src/medini/pages/MediniCountryChartsView.tsx` | Replaced hardcoded `lagnaIdx = 1` / `moonIdx = 3` in `indiaLiveTransits` with dynamic `computeMediniSnapshot` for `1947-08-15 00:00 IST`. | `mediniPhase10.test.tsx` |
| MED-05 | P1 | `src/medini/astronomy/mediniCalculationEngine.ts`, `koormaAndSudarshanaEngine.ts` | Replaced `+14h` Pratipada approximation with `findLocalSunriseAfterMs`, added `findSolarReturnMs()` for Sudarshana Dasha Pravesha, and flushed Dec 31 conjunctions. | `phase4Validation.test.ts` |
| MED-06 | P1 | `src/medini/classical/mediniBookRulebookEngine.ts`, `sarvatobhadraEngine.ts`, `oathAndInaugurationEngine.ts` | Aligned Samvatsara group-lord with Shaka Prabhava standard, unified 28-Nakshatra Sarvatobhadra + Moon + `isRetrograde`, and added national capital coordinates to oath overlay. | `phase4Validation.test.ts` |

**Remaining Limitations:** Solar eclipse `durationMinutes` remains `null`; 4 hidden routes in `MediniApp.tsx` remain accessible via command bar/quick links; regional seasonal baselines carry explicit `provenanceNote` context tags.
