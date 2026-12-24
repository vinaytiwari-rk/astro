# PR #12 — Final Independent Review & Phase 1 Acceptance Gate

**Repository:** `vinaytiwari-rk/astro`  
**Pull Request:** https://github.com/vinaytiwari-rk/astro/pull/12  
**Branch:** `fix/phase1-p0-remediation` (base `main` @ `074b143`)  
**Review Date:** 2026-12-24  

---

## 1. Files Changed in PR #12

| File | Purpose |
|---|---|
| `src/astro/predictions/parashara1001YogasEngine.ts` | P0-1 fix: fail-closed on unsupported tokens before negation inversion; block partially parsed OR-branch rules from returning `matched: true`; expose `evalStatus`, `unsupportedTokens`, and `unsupportedCount` |
| `src/astro/predictions/classicalYogasKb.ts` | P0-2 fix: map Lakshmi Yoga to `id: 27` (was `14` Parvata Yoga) and add dedicated `id: 340` for Dharma-Karmadhipati Raja Yoga (was `251` generic Raja Yoga) |
| `src/modes/ModeRouter.tsx` | P0-3 fix: route `selector`, `world`, `vastu`, and `personal` screens with typed props & `onSwitchMode={switchScreen}`, plus Browser Back/Forward `hashchange` return to `personal` |
| `src/modes/ModePreferenceService.ts` | Review fix: allow `'vastu'` in `loadPreferredMode()` direct-key fallback |
| `src/astro/__tests__/parashara1001Yogas.test.ts` | Parameterized regression tests across all **98** negation-affected rules, partially parsed OR-branch guard, and supported rule parity |
| `src/astro/__tests__/classicalYogaIntegrity.test.ts` | Unique ID check across all **340** `CLASSICAL_YOGAS_KB` entries + detector-to-KB name/condition parity across 12 benchmark charts + Lakshmi/Dharma-Karmadhipati assertions |
| `src/modes/__tests__/modeRouter.test.tsx` | Integration tests for `#medini/world-dashboard`, `#vastu`, `#mode-selector`, and `localStorage` persistence across refresh |
| `AUDIT/*.md` (12 baseline reports + this final review) | Full baseline audit & PR #12 acceptance documentation |

---

## 2. Additional Bugs Discovered & Fixed During Independent Review

1. **Partially Parsed OR-Branch Rules (`parashara1001YogasEngine.ts`)**: Initially, a rule like `A + -UNKNOWN` (`90` rules in `parashara1001Yogas.json`) could still return `matched: true` if `A` matched. Updated `evaluateRuleCode` to evaluate all OR-blocks and return `matched: false, evalStatus: 'unsupported'` whenever `unsupportedTokens.length > 0`.
2. **Browser Back/Forward Stuck on `world` / `vastu` (`ModeRouter.tsx`)**: `onHash` only handled `#mode-selector`, `#medini/*`, and `#vastu/*`, leaving `screenState` stuck when navigating back to `#workstation`. Added `else if (h)` fallback to restore `'personal'`.
3. **Vastu Refresh Fallback (`ModePreferenceService.ts`)**: `loadPreferredMode()` direct-storage fallback accepted `'personal' | 'world'` and omitted `'vastu'`. Added `'vastu'` support.

---

## 3. 1001 Yoga Parser Coverage Report (`parashara1001Yogas.json`)

- **Total Yogas Inspected:** `1,001` (`0` empty rules)
- **Fully Supported Rules (`0` unsupported tokens):** `304` (`30.4%`)
- **Rules with Unsupported Tokens:** `697` (`69.6%`; `1,219` unique unsupported tokens; `90` have both a supported OR-branch and an unsupported OR-branch)
- **Previously Negation-Affected Rules (`-<unknown>`):** `98` — **all 98 verified** via parameterized test (`matched === false` for every rule)
- **Top Unsupported Tokens:** `@W` (32), `2v` (11), `7d` (11), `(%I2)2` (9), `(%I12)2` (9), `L1DB` (9), `1Dm` (9), `1v` (8), `4O` (8), `5O` (8), `(3I2)2` (8), `(3I12)2` (8), `L1E` (8), `L1IRM` (8), `1d` (8), `LniR4` (8), `L1v` (8), `N2IR1` (8), `!10DB` (8)
- **Duplicate Names in `parashara1001Yogas.json`:** `131` duplicate names (`130` distinct classical `ruleCode` variants; `1` identical-`ruleCode` duplicate).

---

## 4. Classical Yoga Database Integrity (`classicalYogasKb.ts`)

- **Total Entries:** `340` (`id: 1..340`, zero ID collisions).
- **Lakshmi Yoga:** Verified mapped to `id: 27` (`Lakshmi Yoga`).
- **Dharma-Karmadhipati Raja Yoga:** Verified mapped to `id: 340` (`Dharma-Karmadhipati Raja Yoga`).
- **Detector-to-KB Parity:** Verified across 12 `RESEARCH_BENCHMARK_CHARTS` that every detected yoga's `name`, `nameHi`, and `conditionEn` match its `CLASSICAL_YOGAS_KB` entry.

---

## 5. ModeRouter Integration Verification

- **Verified:** Initial navigation, `#medini/world-dashboard`, `#vastu`, `#mode-selector`, `localStorage` persistence across refresh (`personal`, `world`, `vastu`), `hashchange` back-navigation to `personal`, and typed callbacks (`onSwitchMode`, `onSelectMode`, `onToggleTheme`).
- **Note on Android Back Button:** Standard WebView history back triggers `hashchange` (now handled cleanly for all modes); dedicated hardware `@capacitor/app` `backButton` listener is not currently registered (non-blocking, tracked for Phase 6).

---

## 6. Post-Edit Test, Lint & Build Execution Results

| Check | Result | Details |
|---|---|---|
| **P0 & Mode Regression Tests** | **PASS** | `4` files, `15` tests passed (`parashara1001Yogas.test.ts`, `classicalYogaIntegrity.test.ts`, `modeRouter.test.tsx`, `dualMode.test.tsx`) |
| **Complete Vitest Suite** | **PASS** | **102 test files passed (102)**, **620 tests passed (620)**, `0` failed, `0` skipped (`151.04s`) |
| **Oxlint (`npm run lint`)** | **PASS** | **0 errors**, `1258` warnings across `574` files |
| **TypeScript & Vite Build (`npm run build`)** | **PASS** | **0 TS errors**, `2540` modules transformed (`15.22s`) |

---

## 7. Remaining Limitations (Tracked for Phases 2–6)

1. `697` rules in `parashara1001Yogas.json` remain `evalStatus: 'unsupported'` until Phase 2/3 parsers are implemented for their tokens (`@W`, `L1E`, `N2IR1`, etc.).
2. `CLASSICAL_YOGAS_KB` still has `45` duplicate names (`301–332` vs earlier entries), `~277` unimplemented KB entries, and `276` unverified classical sources (tracked in Phase 2).
3. Android APK release build (`./gradlew assembleRelease`) cannot be executed locally without `JAVA_HOME`/`ANDROID_HOME` (built via GitHub Actions).

---

## 8. Merge Recommendation

**READY TO MERGE (Phase 1 P0 Accepted).**  
All P0 issues (`P0-1`, `P0-2`, `P0-3`) and review-discovered edge cases are resolved, parameterized regression tests pass across all 98 affected rules and 12 benchmark charts, and the full 102-file / 620-test Vitest suite, `oxlint`, and `tsc --noEmit && vite build` pass with zero errors. Awaiting explicit user approval before merging PR #12 or starting Phase 2.
