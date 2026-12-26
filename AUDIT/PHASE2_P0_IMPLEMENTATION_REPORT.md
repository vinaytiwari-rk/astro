# AV Astro Vibe — Phase 2: P0 Critical Prediction Engine Correction Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Starting Audit Baseline:** `9096361`  
**Prior P0 Commit Already on `main`:** `5ed7397`  
**Status:** Implemented locally — **NOT pushed, deployed, released, or built into an APK** (awaiting review/approval).

---

## 1. Original Problems

1. **BUG-01 (`westernHellenisticPro.ts`):** Secondary Progressions subtracted sidereal `ayanamsa` from tropical ecliptic longitudes (`ecl.elon - ayan`), mixing tropical and sidereal coordinates.
2. **Task 2 (Marriage Timing Duplication):** Three separate engines (`marriageAstrologyEngine.ts`, `relationshipCalculatorsEngine.ts`, `classicalSynthesisEngine.ts`) independently generated hardcoded fallback marriage ages (`22–26`, `24–28`, `26–30`, `28–34`).
3. **Task 3 (Unsupported Fixed Ages & Attempt Counts):** Hardcoded exam age `22–27`, second/third-attempt success guarantees, fixed Kaal Sarp/Manglik/Pitra/Guru Chandal/Angarak/Kemadruma age ranges, fixed vulnerability ages `[28, 36, 44, 52, 60, 68]`, and unlabelled BSP heuristic rules.
4. **Task 4 (Misleading Government Job Percentages):** `lifeDossierHelpers.ts` framed `govtJobLikelihoodPct` with guaranteed authority phrasing (`"लाल-बत्ती/अधिकारी संवर्ग... पूर्ण शास्त्रीय पात्रता"`).
5. **Task 5 (Deterministic Severe-Event Alerts):** `yutiPredictions.ts` emitted `"Concrete Event Alert"` and guaranteed accident, surgery, layoff, and legal-split warnings.

---

## 2. Files Inspected & Modified

### Created
- `src/astro/predictions/canonicalMarriageTiming.ts` — Single canonical Marriage Timing & Promise engine.
- `src/astro/__tests__/phase1AuditFixes.test.ts` — Regression tests (commit `5ed7397`).
- `src/astro/__tests__/phase2P0Remediation.test.ts` — Regression tests covering Tasks 1, 2, 3, and 5.
- `AUDIT/PHASE2_P0_IMPLEMENTATION_REPORT.md` — This report.

### Modified (including `5ed7397` + this pass)
- `src/astro/westernHellenisticPro.ts`
- `src/astro/predictions/marriageAstrologyEngine.ts`
- `src/astro/relationshipCalculatorsEngine.ts`
- `src/astro/predictions/classicalSynthesisEngine.ts`
- `src/astro/predictions/classicalDoshasEngine.ts`
- `src/astro/predictions/lifeDossierHelpers.ts`
- `src/astro/predictions/bhriguSaralPaddhati.ts`
- `src/astro/predictions/yutiPredictions.ts`
- `src/astro/__tests__/marriageAstrologyEngine.test.ts`
- `src/astro/__tests__/relationshipCalculatorsEngine.test.ts`
- `AUDIT/PREDICTION_LOGIC_COVERAGE.md`
- `AUDIT/REMAINING_LIMITATIONS.md`

---

## 3. Exact Changes Summary

### Task 1 — Western Tropical Coordinate Correction (`westernHellenisticPro.ts`)
- Replaced `getProgressedLon(body, progTime, ayan)` (`ecl.elon - ayan`) with `getProgressedLonTropical(body, progTime)` (`ecl.elon`).
- Converted natal longitudes (`Sun`, `Moon`, `Ascendant`, planets) to tropical using birth `natalAyan` before computing `solarArcDeg`, `progressedBodies`, `profection.profectedSign`, `zrFortune`, and `zrSpirit`.
- Verified **ayanamsa independence** across `lahiri` vs `raman` charts in `phase2P0Remediation.test.ts`.
- **Vedic sidereal calculations were not altered.**

### Task 2 — Canonical Marriage Timing Engine (`canonicalMarriageTiming.ts`)
- Separates:
  - `promise`: `'favorable' | 'mixed' | 'delayed' | 'challenging' | 'insufficient_evidence'`
  - `delayFactors` vs `obstacles` (distinct from denial)
  - `timingStatus`: `'calculated_window' | 'timing_unavailable'`
  - `dashaWindows`: derived strictly from actual Vimshottari MD/AD periods matching 7th lord / Venus / Jupiter / Upapada lord / Dara Karaka.
- Returns explicit `"Timing Unavailable"` when no qualifying MD/AD window matches or chart data is missing.
- `marriageAstrologyEngine.ts` and `relationshipCalculatorsEngine.ts` now consume `computeCanonicalMarriageTiming(chart)` directly instead of computing independent hardcoded age ranges (`22–26`, `24–28`, `26–30`, `28–34`).
- `classicalSynthesisEngine.ts` returns explicit unavailable text when no Dasha window matches.

### Task 3 — Fixed Ages & Attempt Guarantees
- `lifeDossierHelpers.ts`: removed `Ages 22 to 27 (Peak Focus Epoch: 23–25)` and second/third-attempt success guarantees.
- `classicalDoshasEngine.ts`: replaced 12 Kaal Sarp fixed ages (`27–54`), Manglik (`18–28`), Pitra (`25–45`), Guru Chandal (`16–32`), Angarak (`18–35`), and Kemadruma (`20–40`) with Dasha/transit-linked notes.
- `relationshipCalculatorsEngine.ts`: removed hardcoded base-`65` upcoming year score and fixed `vulnerableAgeMilestones` (`[28, 36, 44, 52, 60, 68]` → `[]`).
- `bhriguSaralPaddhati.ts`: preserved all 20 traditional BSP rules and explicitly prefixed each reading with `[Traditional Heuristic — Source Verification Pending]` / `[पारंपरिक अनुमान — मूल ग्रंथ सत्यापन लंबित]`.

### Task 4 — Government Job Percentage Framing (`lifeDossierHelpers.ts`)
- Removed `"लाल-बत्ती/अधिकारी संवर्ग... पूर्ण शास्त्रीय पात्रता"` and guaranteed authority phrasing.
- Reframed output explicitly as internal heuristic indicator (`NOT a statistical probability`).

### Task 5 — Yuti Severe-Event Alerts (`yutiPredictions.ts`)
- Removed `"Concrete Event Alert"` and `"दुर्घटना-कारक युति"`.
- Softened `Mars-Saturn`, `Mars-Ketu`, `Saturn-Rahu`, and `Saturn-Ketu` pair entries from guaranteed accidents/surgeries/layoffs to balanced traditional caution themes requiring orb, dignity, lordship, Shadbala, D9, and transit context.

---

## 4. Separated Classical Rule & 1,001-Yoga Inventory Counts

*(Per audit rules, evaluated rules are NOT presented as verified classical rules.)*

| Category | Count | Notes |
| :--- | ---: | :--- |
| **Catalogued 1,001-Yoga Rules** | `1,001` | Total rows in Parashara 1,001 dataset |
| **Evaluated 1,001-Yoga Rules** | `517` | Rules parsed without unsupported tokens (`parashara1001YogasEngine.ts`) |
| **Unsupported (Fail-Closed) 1,001-Yoga Rules** | `484` | Explicitly `evalStatus: 'unsupported'`, `matched: false` |
| **`CLASSICAL_YOGAS_KB` Entries** | `340` | Unique IDs `1..340` |
| **Direct `addYoga()` Detectors** | `30` | Runtime detectors in `detectClassicalYogas()` |
| **Nabhasa Detectors** | `32` | Handled in `classicalNabhasaYogas.ts` |
| **Catalog-Only KB Entries (No Runtime Detector)** | `278` | Preserved for reference |
| **Registry `sourceVerified: true` Rules** | `3 / 21` | `DASHA_VIMSHOTTARI_PATH`, `GOCHAR_CHANDRA_VEDHA`, `VARGA_LORD_AND_KARAKA` |
| **Registry `sourceVerified: false` Rules** | `18 / 21` | Composite synthesis/template rules awaiting verse-level verification |
| **Independently Validated (Empirical Out-of-Sample)** | `0` | No empirical real-world accuracy claim is made |

---

## 5. Before / After Behaviour

| Area | Before | After |
| :--- | :--- | :--- |
| Western Progressions | Mixed tropical + sidereal (`ecl.elon - ayan`) | Pure tropical, ayanamsa-independent |
| Marriage Timing | 3 conflicting hardcoded age fallbacks | Single `computeCanonicalMarriageTiming()` MD/AD engine; `Timing Unavailable` when missing |
| Upcoming Marriage Years | Hardcoded base-`65` + year-offset score | Actual canonical MD/AD window match (`score: 0`) |
| Vulnerable Ages | Fixed `[28, 36, 44, 52, 60, 68]` | Empty array `[]` (no fabricated fixed ages) |
| Competitive Exam | Fixed `22–27`, assured 2nd/3rd attempt | Dasha/preparation-dependent traditional indicators |
| Dosha Ages | Fixed age cutoffs (`27–54`, `18–28`, etc.) | Dasha/transit-linked notes |
| BSP Rules | Presented as direct Sage Bhrigu triggers | Preserved with `Traditional Heuristic — Source Verification Pending` |
| Yuti Alerts | `"Concrete Event Alert"` / guaranteed accidents/surgeries | Balanced traditional risk-indicator language |

---

## 6. Remaining Limitations & Compatibility Notes

- Full classical **verse-level verification** of the `18/21` registry rules, `484` unsupported 1,001-Yoga rules, and `20` BSP heuristic rules remains open for Phase 3.
- `govtJobLikelihoodPct` property name is kept for API compatibility while its verdict text clearly marks it as a non-probability internal heuristic index.
- Complete **16-Pillar unified synthesis** and **empirical historical/prospective backtesting** are intentionally deferred (out of scope for this P0 pass).
- No Web UI or Android UI/UX layouts, app versions, or APKs were modified.
