# Prediction Engine & Classical Yogas — Deep Integrity Audit

**Scope:** `src/astro/predictions/` (`engine.ts`, `classicalVerificationGate.ts`, `classicalYogasKb.ts`, `parashara1001YogasEngine.ts`, `parasharasLightYogasKb.ts`, `authenticHousePredictor.ts`, `propheticPlanetPredictor.ts`, `generalPrediction.ts`, `dashaAnalysis.ts`, `propheticDashaGochar.ts`, `bhavaKarakatwaKb.ts`, `referencePdfPredictions.ts`, `lifeDossierEngine.ts`) and `src/data/parashara1001Yogas.json`.

---

## 1. End-to-End Flow Trace

`BirthInput` → `resolveUtcFromBirth` (`time.ts`) → `calculateChart` (`calculator.ts`, `ephemeris.ts`, `vargas.ts`, `strength.ts`, `ashtakavarga.ts`, `dasha.ts`, `yogas.ts`) → `generatePredictionReport(chart, targetDate, options)` (`predictions/engine.ts`) → `buildLifeDomains`, `buildDashaPrediction`, `buildTransitForecast`, `buildRemedies`, `buildDivisionalPredictions` + `generalPrediction.ts` + `classicalVerificationGate.ts`.

---

## 2. Critical Integrity Findings (P0 & P1)

### P0-1: `parashara1001YogasEngine.ts` Negation Inversion Bug (Always-True Yogas)
- **File:** `src/astro/predictions/parashara1001YogasEngine.ts` (`evaluateRuleCode`, lines 95–385; `src/data/parashara1001Yogas.json`).
- **Evidence:**
  - **695 out of 1,001 yogas (69.4%)** contain at least one `ruleCode` token not handled by `evaluateRuleCode` (e.g., `@W`, `7d`, `2v`, `(%I12)2`, `1Dm`, `L1E`, `L1DB`, `4O`, `LniR4`), falling into `else { termMatch = false; }` (lines 363–366).
  - At lines 368–375, `if (isNeg) { termMatch = !termMatch; }` executes *after* the unknown-token fallback, flipping `false` → `true` for **98 yogas** with `-<unknown>` tokens.
  - **2 yogas evaluate to unconditionally Always-True** for every chart via an OR-branch containing only a negated unknown token:
    - ID `519`: `Buddhmaturya yoga` (`ruleCode: "L5iB**L5DB+-L5IRa"`)
    - ID `537`: `Satkirti Yoga` (`ruleCode: "L10iB**L10E+L10F+L10O+-L10ISC"`)
- **Additional Data Quality Issues:** **131 duplicate yoga names** in `parashara1001Yogas.json` (e.g., `Gaja-Kesari Yoga` 10×).

### P0-2: `classicalYogasKb.ts` Broken ID Mappings
- **File:** `src/astro/predictions/classicalYogasKb.ts` (`detectClassicalYogas`, lines 4136–4661).
- **Evidence:**
  1. **Lakshmi Yoga (line 4331)** calls `addYoga(14, 'Supreme', ...)`. Entry `id: 14` (lines 206–215) in `CLASSICAL_YOGAS_KB` is **Parvata Yoga** (`"6th or 8th houses should be either unoccupied or occupied by benefic planets"`). Triggering Lakshmi Yoga outputs Parvata Yoga's name, Hindi name, and condition paired with Lakshmi Yoga's result.
  2. **Dharma-Karmadhipati Raja Yoga (line 4342)** calls `addYoga(251, 'Supreme', ...)`. Entry `id: 251` (lines 3050–3058) is a generic **Raja Yoga** (`"The Moon is in a kendra other than Lagna..."`).
- **Additional Issues:** Only ~62 of 339 KB entries have detection logic (~277 never detected); **45 duplicate names** (IDs 301–332 duplicate earlier entries); `conditionHi` is untranslated English in sampled entries (lines 52, 64, 76, 213, 3057).

### P1-1: `engine.ts` Dead Timezone Timestamp & Unsafe Tab Stubs
- **File:** `src/astro/predictions/engine.ts`.
- **Evidence:**
  - Line 996 computes `const targetAtMs = Date.parse(\`${dateStr}T12:00:00.000Z\`) - chart.offsetMinutesUsed * 60_000;` and never uses it, while `buildDashaPrediction` (line 379) uses `Date.parse(\`${targetDate}T12:00:00Z\`) || Date.now()` without `offsetMinutesUsed`.
  - Lines 1068–1069 cast incomplete objects `as unknown as TransitForecast` / `ReturnType<typeof computeDeepGochar>` when `activeTab` skips `gocharWise` / `deep_life`, leaving `janmaRasi`, `sadeSatiStatus`, `jupiterTransitNote`, `sources`, and `doubleTransitHouses` undefined at runtime if accessed.

### P1-2: `propheticPlanetPredictor.ts` Static 9×12 Lookup Matrix
- **File:** `src/astro/predictions/propheticPlanetPredictor.ts` (`VEDIC_PROPHETIC_MATRIX`, lines 27–700; `getPropheticPlanetReading`, lines 702–748).
- **Evidence:** Keyed strictly by `(planetId, houseNumber)` with 1-sentence retrograde/combust appendages; ignores sign placement, dignity, house lordships, and aspects.

### P1-3: `parasharasLightYogasKb.ts` Unwired Corpus & Untranslated Hindi
- **File:** `src/astro/predictions/parasharasLightYogasKb.ts` (`PARASHARA_LIGHT_YOGAS_CORPUS`, 300 entries, lines 33–3635).
- **Evidence:** Only re-exported in `classicalBookData.ts` (line 7492) and tested for presence; **no runtime detection engine** evaluates it. `nameHi`, `conditionHi`, and `resultHi` are untranslated English copies.

---

## 3. Verified Healthy Subsystems
- **Zero `Math.random` / `TODO` / `FIXME` / `mock` / `placeholder` hits** across `src/astro/predictions/*.ts` (earlier substring hit on `stub` was the word `"Stubborn"` in `bhavaKarakatwaKb.ts`).
- **`classicalVerificationGate.ts`**: Clean, deterministic Neechabhanga, D1–D9 confirmation, 4-system multi-Dasha convergence, and ±15-min BTR logic.
- **`generalPrediction.ts`**: Chart-reactive across 20 domains; excludes unverified yogas via `isClassicalYogaSourceUsable` (lines 108–110).
- **Dasha vs. Transit Separation (`dashaAnalysis.ts`, `propheticDashaGochar.ts`)**: Dasha predictions (`predictDashaDetail`, `computePropheticDashaEvents`) evaluate natal Dasha lords/Shadbala/SAV/D9/D10 without live transits, while `computePropheticTransitRoadmap` evaluates Gochar independently.
