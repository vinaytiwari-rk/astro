# Medini (Mundane Astrology) — Technical & Classical Audit

**Scope:** `src/medini/**` (104 files), `api/medini/*.js` (9 endpoints), `db/medini*.sql` (3 SQL schemas).

---

## 1. Astronomical & Chart Foundation (`src/medini/astronomy/`, `src/medini/charts/`)

- **Ephemeris (`mediniCalculationEngine.ts`)**: Genuine `astronomy-engine` calculations for `computeMediniSnapshot`, `computeYearlySankrantis` (12 solar ingresses), `computeMediniSamvatsara`, `computeMediniEclipsesForYear`, `computePlanetaryIngressesForYear`, `computeConjunctionsAndWarsForYear`, and `computeMediniPlanetaryCycles`.
- **NASA/JPL Horizons Cross-Check (`mediniHorizonsVerifier.ts`, `api/medini/horizons.js`)**: `verifyPlanetWithNasaHorizons` queries `ssd.jpl.nasa.gov/api/horizons.api` for tropical ecliptic longitude and computes arcsecond delta; returns explicit `unavailable` status when offline.
- **9-Chart Builder (`mediniChartsEngine.ts`)**: `buildMediniChart` casts `mesha_sankranti`, `samvatsara`, `monthly_sankranti`, `solar_eclipse`, `lunar_eclipse`, `planetary_conjunction`, `planetary_war`, `country_chart`, and `regional_chart` using the selected country/region's coordinates, timezone, ayanamsha, and node mode.

---

## 2. Classical Medini Engines (`src/medini/classical/`)

- **`mediniRuleEngine.ts`**: Evaluates `CLASSICAL_SAMHITA_RULES` + custom rules against computed Mesha Sankranti, eclipses, wars, ingresses, Ardra ingress (`findArdraIngressSnapshot`), and Kendra benefic/malefic buffers, outputting `matched | partial | not_matched | contradictory`.
- **`knRaoMundaneEngine.ts`**: Implements `findDiwaliNewMoonUtc`, `computeCondensedAnnualVimshottari` (365.25-day), `computeSanghattaRashiChakra`, `computeSolarCycleContext`, and `computeNewMoonDiwaliReport`.
- **`sarvatobhadraEngine.ts`**: 28-Nakshatra Sarvatobhadra Chakra (`SBC_28_NAKSHATRAS`, `siderealLonToSbc28Index`, `computeSarvatobhadraReport`) computing `direct_occupation`, `sammukha_front`, `vama_left`, and `dakshina_right` vedhas.
- **`navVarshCabinetEngine.ts`**: Computes 11-Adhikari Nav-Varsha cabinet across 5 `PANCHANGA_TRADITIONS`.
- **`oathAndInaugurationEngine.ts`**: Evaluates oath/inauguration charts, national Vimshottari timelines, transit overlays, and `localStorage` CRUD (`loadAllOathPresets`, `upsertOathPreset`, `deleteOathPreset`).
- **`mediniBookRulebookEngine.ts`**: Evaluates Samvatsara Anga, Nakshatra Sankhya Bodhak/Gender, rainfall yogas, and monthly Graha Char.

---

## 3. Forecasts, Country Specificity & Backtesting (`src/medini/forecasts/`, `src/medini/events/`)

- **Country-Specific Forecasts (`mediniForecastEngine.ts`, `countryOutlookEngine.ts`)**: Forecasts genuinely depend on the selected country/region's coordinates, Sankranti, Samvatsara, eclipses, SBC, Sky Radar, and `evaluateMediniClassicalRules` — with explicit falsifiable criteria and no fabricated confidence percentages.
- **Two Distinct Backtest Engines**:
  1. **Genuine Out-of-Sample (`src/medini/forecasts/mediniBacktestEngine.ts`)**: `runMediniChronologicalBacktest` enforces `trainEndYear < testStartYear` (anti-lookahead), compares triggers against historical series, and outputs TP/FP/FN/TN, precision, recall, FPR, and small-sample disclosure.
  2. **Retrospective Recall-Only (`src/medini/events/mediniBacktestEngine.ts`)**: `runMediniHistoricalBacktest` evaluates the first 20 `CURATED_HISTORICAL_EVENT_SEEDS` (`historicalEventBaseline.ts`) and computes `hitRatePercent` where `verifiedTrigger: triggeredRules.length >= 1` without negative controls.
- **Backend & DB (`api/medini/*.js`, `db/medini*.sql`)**: Complete PostgreSQL `medini` schema + Vercel serverless endpoints with clean `fallback_offline` mode when `DATABASE_URL` is unset.

---

## 4. Identified Gaps (Medini)

| ID | Priority | File & Symbol | Issue |
|---|---|---|---|
| MED-01 | **P1** | `MediniHistoricalEventsView.tsx:206`, `src/medini/events/mediniBacktestEngine.ts` | Retrospective backtest has **no negative controls** (non-event baseline dates) and marks any `>= 1` diagnostic trigger as `verifiedTrigger`, inflating apparent hit rates compared to `forecasts/mediniBacktestEngine.ts`. |
| MED-02 | **P2** | `src/medini/classical/navVarshCabinetEngine.ts:256` | `const shift = params.tradition === 'surya_siddhanta' ? 0 : 0;` — Surya Siddhanta shift is a no-op (`0`), making its Raja/Mantri identical to Drik Siddhanta. |
| MED-03 | **P2** | `src/medini/pages/MediniCountryChartsView.tsx:55-73` | Hardcodes `lagnaIdx = 1` (Vrishabha) and `moonIdx = 3` (Karka) for `indiaLiveTransits` instead of reading the active selected country/candidate chart. |
| MED-04 | **P3** | `src/medini/forecasts/mediniBacktestEngine.ts` & `src/medini/events/mediniBacktestEngine.ts` | Duplicate filename `mediniBacktestEngine.ts` in two directories creates import/maintenance ambiguity. |
