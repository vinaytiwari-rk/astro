# AV Astro Vibe — Master End-to-End Audit Report

**Repository:** `vinaytiwari-rk/astro` (`H:\jyotish-hora`)  
**Branch / Commit:** `main` @ `074b1431849fb6df113cd7acaed2e8eaded748e2`  
**App Version:** `2.24.24` (`AV_VERSION_CODE = 86` in `android/gradle.properties`)  
**Audit Date:** 2026-12-24  
**Methodology:** Strict read-only source-code inspection across all 590 `src/` files, `api/`, `db/`, `android/`, `.github/workflows/`, plus full Vitest (`100` files / `612` tests), `oxlint` (`0` errors), and `tsc --noEmit && vite build` execution.

---

## 1. Executive Summary

**What genuinely works well:**
- **Astronomical & Mathematical Core (`ephemeris.ts`, `time.ts`, `vargas.ts`, `strength.ts`, `ashtakavarga.ts`, `dasha.ts`, `kp.ts`, `varshaphala.ts`, `jaimini.ts`)**: Built on `astronomy-engine` (VSOP87/ELP2000-82) with rigorous IANA DST handling (`resolveUtcFromBirth`), accurate Shodashavarga (D1–D60), BPHS Shadbala & Ashtakavarga, 5-level Vimshottari/Yogini/Tribhagi/Ashtottari/Narayana Dashas, KP Placidus + 249 Horary + 2193 CIL, and Tajika Secant Solar Return.
- **Medini Mundane Engine (`src/medini/`)**: Genuine country/region chart casting, 12 Sankrantis, eclipses, planetary wars, K.N. Rao condensed Vimshottari, 28-Nakshatra Sarvatobhadra Chakra, and a strict out-of-sample chronological backtester (`forecasts/mediniBacktestEngine.ts`).
- **Graphology (`graphologyEngine.ts`, `graphologyCv.ts`)**: Real adaptive-threshold ink segmentation & blank-paper rejection with clean, non-jargon interpretive output.

**Critical Risks & Gaps Requiring Remediation:**
1. **P0 — `parashara1001YogasEngine.ts` Negation Inversion Bug**: 695/1,001 yogas have unparsed tokens; `if (isNeg) termMatch = !termMatch` flips `false` → `true` for 98 yogas, making IDs `519` (`Buddhmaturya yoga`) and `537` (`Satkirti Yoga`) **unconditionally Always-True**.
2. **P0 — `classicalYogasKb.ts` Broken ID Mappings**: `Lakshmi Yoga` (`line 4331`) emits `id: 14` (**Parvata Yoga**), and `Dharma-Karmadhipati Raja Yoga` (`line 4342`) emits `id: 251` (generic **Raja Yoga**). Only ~62/339 KB entries have detection logic.
3. **P0 — `ModeRouter.tsx` Dead Mode Routing**: Ignores `screenState` and always renders `<PersonalApp>` without passing `onSwitchMode`.
4. **P1 — Static/Incomplete Predictors & Route/Security Issues**: `propheticPlanetPredictor.ts` uses a static 9×12 lookup; `engine.ts` has a dead `targetAtMs` and unsafe `as unknown as` stubs; `ActualLifeEventsDiary.tsx` renders blank on desktop; `externalHoroscopeFeeds.ts` falls back to public CORS proxies (`corsproxy.io`, `allorigins.win`); `Vastu` lacks an interactive 81-Pada grid and floor-plan/compass input; `Palmistry CV` uses fixed template-guided ridge snapping without rotation deskewing; `Medini` has a duplicate retrospective backtest without negative controls.

---

## 2. Final Audit Scorecard

| Module | Coverage | Calculation Correctness | Prediction Integrity | Test Coverage | Status |
|---|---|---|---|---|---|
| **Personal Astrology** | High | High (`astronomy-engine`, `time.ts`) | Moderate–High | High (`astro.test.ts` 38 tests) | **Verified Complete** |
| **Parashari** | High | High (BPHS Shadbala, BAV/SAV, Drishti) | High (`generalPrediction.ts`) | High | **Verified Complete** |
| **Jaimini** | High | High (7/8 Karakas, AL/UL, Argala, Chara Dasha) | Moderate–High | Moderate | **Verified Complete** |
| **KP** | High | High (Placidus, 249 Horary, 2193 CIL) | High | Good (`kpCuspalInterlinks.test.ts`, `kpHorary.test.ts`) | **Verified Complete** |
| **Tajika** | High | High (Secant Solar Return, Sahams, Mudda) | Moderate–High | Good (`tajakaSahams.test.ts`) | **Verified Complete** |
| **Nadi** | Moderate | Moderate (Bhrigu Bindu, BCP, Agastya) | Moderate (`shivaNadi` static `Prarabdha`/Parihara) | Moderate (`specializedVedicEngines.test.ts`) | **Implemented with Gaps** |
| **Dasha** | High | High (5-level Vimshottari, Yogini, Ashtottari, Narayana) | High (separate from Gochar) | High | **Verified Complete** |
| **Divisional Charts** | High (D1–D60) | High (Parashari Shodashavarga verified) | Moderate–High | Good (`vargaPredictionsEngine.test.ts`) | **Verified Complete** |
| **Yoga Engine** | High (339 + 1001 + 300) | **Low in 1001/339** (negation bug + ID mismatch) | **Low–Moderate** (IDs 519/537 Always-True; 300 corpus unwired) | Low on rule-level edge cases | **Implemented with Gaps** |
| **Transit Engine** | High | High (`astronomy-engine`) | High (separate from Dasha) | Good (`kakshyaGocharEngine.test.ts`) | **Verified Complete** |
| **Prediction Engine** | High | Moderate (`engine.ts` `targetAtMs` unused + unsafe casts) | Moderate (`propheticPlanetPredictor` static 9×12) | High (`masterPredictionEngines.test.ts`) | **Implemented with Gaps** |
| **Medini** | High (104 files) | High (Sankranti, Eclipses, SBC, Horizons) | Moderate (`events` backtest lacks negative controls; `surya_siddhanta` shift `0`) | High (16 test files) | **Implemented with Gaps** |
| **Vastu** | Moderate–High | High (16-Zone, 32-Pada, Ayadi, Astro-Vastu) | Moderate (hardcoded H1 2027 table; static 81-Pada JPG) | Low (`astroVastu.test.tsx` 4 tests) | **Implemented with Gaps** |
| **Graphology** | High | High (adaptive ink CV + blank rejection) | Interpretive (non-empirical, honest empty state) | Good (`graphology.test.ts` 5 tests) | **Verified Complete** |
| **Palmistry** | High | Moderate (YCbCr + template-guided ridge snap, no deskew) | Interpretive (non-empirical, honest empty state) | Good (`palmScanner.test.ts` 8 tests) | **Implemented with Gaps** |
| **Mobile App** | Moderate–High | High (shared core, `gradle.properties` v2.24.24/86) | Same as web minus `split-studio` & RSS | Moderate (`viewsSmoke.test.tsx`, `appUpdater.test.tsx`) | **Implemented with Gaps** |
| **Classical Knowledge Base** | High volume | Low–Moderate (`parasharasLight` unwired; 276/339 unverified) | Mixed (filtered in `generalPrediction.ts`) | Moderate (`classicalBookData.test.ts`) | **Implemented with Gaps** |

---

## 3. Audit Deliverables Index

- [MASTER_AUDIT_REPORT.md](file:///H:/jyotish-hora/AUDIT/MASTER_AUDIT_REPORT.md) — Executive summary & scorecard
- [FEATURE_INVENTORY.md](file:///H:/jyotish-hora/AUDIT/FEATURE_INVENTORY.md) — Complete feature-to-code inventory
- [PERSONAL_ASTROLOGY_AUDIT.md](file:///H:/jyotish-hora/AUDIT/PERSONAL_ASTROLOGY_AUDIT.md) — Ephemeris, Parashari, Vargas, Jaimini, KP, Tajika, Nadi, Dasha
- [MEDINI_AUDIT.md](file:///H:/jyotish-hora/AUDIT/MEDINI_AUDIT.md) — Mundane astrology, backtesting & backend
- [VASTU_AUDIT.md](file:///H:/jyotish-hora/AUDIT/VASTU_AUDIT.md) — Vastu 16-Zone, 32-Pada, Ayadi & Astro-Vastu
- [GRAPHOLOGY_AUDIT.md](file:///H:/jyotish-hora/AUDIT/GRAPHOLOGY_AUDIT.md) — Handwriting CV & interpretive engine
- [PALMISTRY_AUDIT.md](file:///H:/jyotish-hora/AUDIT/PALMISTRY_AUDIT.md) — Samudrika Shastra & Palm CV heuristics
- [PREDICTION_ENGINE_AUDIT.md](file:///H:/jyotish-hora/AUDIT/PREDICTION_ENGINE_AUDIT.md) — Rule engines, Yoga bugs & Dasha/Transit separation
- [CLASSICAL_SOURCES_REGISTER.md](file:///H:/jyotish-hora/AUDIT/CLASSICAL_SOURCES_REGISTER.md) — Source attribution integrity
- [GAP_ANALYSIS.md](file:///H:/jyotish-hora/AUDIT/GAP_ANALYSIS.md) — Prioritized P0–P3 gap register
- [TEST_AND_VALIDATION_REPORT.md](file:///H:/jyotish-hora/AUDIT/TEST_AND_VALIDATION_REPORT.md) — Real Vitest/Lint/Build results & validation gaps
- [REMEDIATION_ROADMAP.md](file:///H:/jyotish-hora/AUDIT/REMEDIATION_ROADMAP.md) — 6-phase remediation plan
