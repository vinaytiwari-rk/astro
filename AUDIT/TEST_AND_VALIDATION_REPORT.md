# Test Execution & Independent Validation Report

**Audit Commit:** `074b1431849fb6df113cd7acaed2e8eaded748e2` (`main`)  
**Execution Date:** 2026-12-24  
**Environment:** Windows, Node.js, Vitest `v5.1.1`, oxlint `v1.96.0`, TypeScript `v7.0.2`, Vite `v6.4.6`

---

## 1. Executed Command Results (Real Run Outputs)

| Check | Command | Result | Details |
|---|---|---|---|
| **Full Unit & Integration Suite** | `npx vitest run --testTimeout=30000` | **PASS** | **100 test files passed (100)**, **612 tests passed (612)**, `0` failed, `0` skipped. Duration: `172.56s`. |
| **Static Linting** | `npm run lint` (`oxlint --quiet src`) | **PASS** | **0 errors**, `1264` pre-existing warnings across `572` files (`4.6s`). |
| **TypeScript Typecheck & Production Build** | `npm run build` (`tsc --noEmit && vite build`) | **PASS** | **0 TypeScript errors**, `2539` modules transformed (`23.46s`). |
| **Android Signed APK Build** | `./gradlew assembleRelease` | **NOT TESTED (Blocked locally)** | Local machine lacks JDK (`JAVA_HOME`) and Android SDK (`ANDROID_HOME`); built via GitHub Actions `.github/workflows/android-apk.yml`. |

---

## 2. Highlighted Test Coverage Verified in Full Run

- **Astronomical & Vedic Core (`astro.test.ts` — 38 tests)**: Verified offline 246-country atlas, IANA timezone DST resolution, Avasthas, Upagrahas, Ashtottari/Narayana/Sudarshana, BTR, Muhurta Finder, 10-year calendar, Drik Panchang Ritu, Adhika Masa, sunrise Monthly Panchang, and 2026–2027 Hindu Festival Dates.
- **Muhurta All Spheres (`muhurtaAllSpheres.test.ts` — 9 tests)**: Verified all 43 purposes, Amavasya exclusion, Jain Pachchakkhan, Panchaka Rahita, Shubha Horai.
- **Classical Benchmark Backtesting (`classicalBenchmarkBacktest.test.ts`)**: Verified unified domain scoring, Bhanga/D9 verification gate, 4-system Dasha convergence, and ±15m BTR across `RESEARCH_BENCHMARK_CHARTS`.
- **Chi-Square Research Engine (`ultraProResearchSuite.test.ts` — 10 tests)**: Verified Chi-Square, p-value, and Odds Ratio across 10,646+ charts and 90-day constraint-solver Muhurta windows.
- **Medini Phases 7, 8, 10 & Milestone 3 (`mediniPhase7.test.tsx`, `mediniPhase8.test.tsx`, `mediniPhase10.test.tsx`, `mediniMilestone3.test.tsx`)**: Verified 2×2 contingency chronological backtesting (`trainEndYear < testStartYear`), immutable forecast v1/v2 revision ledger, IMD/RBI data importers, and all 15 Medini sections.
- **Vastu (`astroVastu.test.tsx` — 4 tests)**, **Graphology (`graphology.test.ts` — 5 tests)**, **Palmistry (`palmScanner.test.ts` — 8 tests)**, **Views Smoke (`viewsSmoke.test.tsx` — 63 tests)**, **Localization (`localization.test.tsx` — 7 tests)**, **Security/Utils (`bugReporter.test.tsx`, `backupRestore.test.tsx`, `appUpdater.test.tsx`)**: All passed.

---

## 3. Identified Validation Gaps (Required New Tests)

1. **Yoga Engine Negation & ID Integrity Tests**: No test currently catches `parashara1001YogasEngine.ts` negation inversion on `-<unknown>` tokens (IDs 519 & 537) or `classicalYogasKb.ts` broken ID mappings (Lakshmi Yoga → ID 14, Dharma-Karmadhipati → ID 251).
2. **Timezone Midnight Boundary for Dasha Predictions**: `engine.ts` (`buildDashaPrediction`) lacks a regression test for births/queries near midnight across UTC vs. IST (`offsetMinutesUsed`).
3. **Palmistry Rotated-Hand Regression**: `palmScanner.test.ts` tests straight synthetic palms and blank paper, not rotated/tilted hands.
4. **External Ephemeris Cross-Check**: `mediniHorizonsVerifier.ts` supports NASA JPL Horizons verification online, but offline CI tests do not compare planetary longitudes against an external JPL/Swiss Ephemeris reference fixture table across historical/future centuries (`1900–2100`).
