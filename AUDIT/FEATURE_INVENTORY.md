# AV Astro Vibe — Complete Feature-to-Code Inventory

**Repository:** `vinaytiwari-rk/astro` (`H:\jyotish-hora`)  
**Branch / Commit:** `main` @ `074b1431849fb6df113cd7acaed2e8eaded748e2`  
**Audit Date:** 2026-12-24  
**Total Source Files (`src/`):** 590 files

---

## 1. Personal Astrology — Core Calculation & Ephemeris

| Feature | UI Location / Entry | Calculation Module(s) | Rule / Formula Source | Status | Test Coverage | Key Gaps |
|---|---|---|---|---|---|---|
| Birth Input & Timezone / DST | `BirthEditorModal.tsx` | `src/astro/time.ts` (`resolveUtcFromBirth`) | Fixed-point `Intl.DateTimeFormat` IANA resolution | Verified Complete | `timezoneDates.test.ts`, `birthValidation.test.ts` | Rejects non-existent DST spring-forward times cleanly |
| Ephemeris & Ayanamsha | `AvDesktopWorkstationHeader.tsx`, `SettingsModal.tsx` | `src/astro/ephemeris.ts`, `calculator.ts` | `astronomy-engine` (VSOP87/ELP2000-82), Lahiri/KP/Raman/Fagan-Bradley/Yukteswar/True Chitra/Tropical | Verified Complete | `astro.test.ts` | None in core calculation |
| Houses (Whole Sign, Equal, Sripati) | `VedicChartSvg.tsx`, `BasicsView.tsx` | `src/astro/ephemeris.ts` (`computeHouses`, `findHouseForLongitude`) | Whole Sign, Equal, Sripati (Porphyry) | Verified Complete | `astro.test.ts` | None |
| Panchanga (Tithi, Vara, Nakshatra, Yoga, Karana, Hora) | `OnlineJyotishPanchangView.tsx`, `HomeDashboardView.tsx` | `src/astro/panchang.ts`, `panchangExtra.ts` | Classical lunisolar Panchanga + Chaldean Hora | Implemented with Gaps | `panchangAccuracy.test.ts` | `panchang.ts` line 93 uses `civilWeekday` for Rahu/Yamaganda/Gulika vs `vedicDayIndex` (sunrise-based) for Vara |
| Divisional Charts (D1–D60) | `VargasView.tsx`, `CalculationsDossierView.tsx` | `src/astro/vargas.ts` (`getDivisionalSignIndex`), `higherVargas.ts` | Parashari Shodashavarga + explicit D5/D6/D8/D11 conventions | Verified Complete | `astro.test.ts`, `vargaPredictionsEngine.test.ts` | Non-Shodashavarga (D5/D6/D8/D11) vary by school (documented in code) |
| Shadbala & Bhavabala | `StrengthYogasView.tsx`, `CalculationsDossierView.tsx` | `src/astro/strength.ts`, `bhavabalaEngine.ts`, `shadbalaDrilldown.ts` | BPHS Ch. 27 (6-fold strength + Ayana/Cheshta/Drik/Yuddha) | Verified Complete | `astro.test.ts`, `bhavabalaEngine.test.ts` | None |
| Ashtakavarga (BAV, SAV, Shodhana) | `AshtakavargaView.tsx` | `src/astro/ashtakavarga.ts`, `ashtakavargaHeatmap.ts` | BPHS BAV rules + Trikona & Ekadhipatya Shodhana | Verified Complete | `astro.test.ts` | None |
| Vimshottari, Yogini & Tribhagi Dasha | `DashaView.tsx`, `DashaMatrix81View.tsx` | `src/astro/dasha.ts` | 120-yr Vimshottari (5 levels), 36-yr Yogini, 80-yr Tribhagi | Verified Complete | `astro.test.ts`, `aifasYoginiDasha.test.ts` | Tropical/Sidereal/Savana year supported |
| Ashtottari, Narayana, Kalachakra, Sudarshana | `DashaView.tsx`, `SudarshanaChakraView.tsx` | `src/astro/advancedDashas.ts`, `conditionalDashas.ts` | Classical conditional & Rashi Dasha rules | Verified Complete | `kalachakraAndMandookDasha.test.ts` | Ashtottari eligibility check properly flags non-eligible charts |
| Jaimini (Karakas, Arudha, Karakamsha, Argala, Chara Dasha) | `JaiminiView.tsx` | `src/astro/jaimini.ts`, `jaiminiProSuite.ts` | K.N. Rao Chara Dasha + Jaimini Sutras | Verified Complete | `astro.test.ts` | None |
| KP System & Cuspal Interlinks | `OnlineJyotishKpView.tsx`, `KPEnterpriseView.tsx` | `src/astro/kp.ts`, `kpCuspalInterlinks.ts`, `kpHorary.ts`, `kpRulingPlanetsTrigger.ts` | KP Ayanamsha, Placidus cusps, 249 Horary, 2193 SSL | Verified Complete | `kpCuspalInterlinks.test.ts`, `kpHorary.test.ts` | None |
| Tajika / Varshaphala | `VarshaphalaView.tsx` | `src/astro/varshaphala.ts`, `tajakaSahams.ts`, `tajika16YogasAndMudda.ts` | Solar return secant solver, Panchadhikari, Muntha, Sahams, Mudda Dasha | Verified Complete | `tajakaSahams.test.ts` | None |
| Nadi (Agastya, Kaushik, Shiva, Nandi, Jeeva, Bhrigu Bindu) | `EasternAndPrashnaView.tsx` | `src/astro/nadiAstrology.ts`, `bhriguChakraEngine.ts` | Bhrigu Bindu, BCP 12-yr progression, Nadi templates | Implemented with Gaps | `specializedVedicEngines.test.ts` | `shivaNadi.karmaClassification` hardcoded `'Prarabdha'`; `shivaPariharaEn` static; `kaushikBreakthroughAge` simple modulo `28 + (saturn.signIndex % 7)` |
| Marriage Matching & Porutham | `MatchMakingView.tsx`, `AdvanceMarriageMatchingView.tsx` | `src/astro/matchmaking.ts`, `matchmakingDeep.ts`, `porutham.ts`, `marriageMatchingEngine.ts` | 36-Guna Ashtakoota + Nadi/Bhakoot cancellation + Manglik + Porutham | Verified Complete | `advanceMarriageMatching.test.ts`, `astro.test.ts` | None |
| Muhurta & Multi-Year Calendar | `MuhurtaPrashnaView.tsx`, `MuhurtaResearchCentreView.tsx` | `src/astro/muhurtaFinder.ts`, `muhurtaCandidateEngine.ts`, `muhurtaCalendar.ts`, `drikMuhuratEngine.ts` | Panchang Shuddhi, Choghadiya, Hora, Lagna, Tarabala/Chandrabala | Verified Complete | `muhurtaAllSpheres.test.ts`, `muhurtaCandidateEngine.test.ts`, `perpetualYearAgnostic.test.ts` | None |
| Birth Time Rectification (BTR) | `SynastryBTRView.tsx`, `NashtaJatakaBtrPanel.tsx` | `src/astro/btr.ts`, `birthTimeRectification.ts`, `nashtaJatakaBtrEngine.ts` | Event matching + Nashta Jataka | Verified Complete | `nashtaJatakaAndHobbies.test.ts` | None |

---

## 2. Prediction & Yoga Engines

| Feature | UI Location | Calculation Module | Status | Key Gaps |
|---|---|---|---|---|
| Main Prediction Orchestrator | `PredictionsView.tsx`, `SimplePredictionsView.tsx` | `src/astro/predictions/engine.ts` | Implemented with Gaps | Dead `targetAtMs`; `buildDashaPrediction` ignores `offsetMinutesUsed`; unsafe `as unknown as` stubs on skipped tabs |
| Classical Yogas (339 KB) | `StrengthYogasView.tsx`, `PredictionsView.tsx` | `src/astro/predictions/classicalYogasKb.ts` | Implemented with Gaps (**P0**) | **Lakshmi Yoga** maps to ID 14 (Parvata Yoga); **Dharma-Karmadhipati** maps to ID 251 (generic Raja Yoga); only ~62/339 detected; 45 duplicate names; 276/339 unverified sources |
| Parashara 1001 Yogas | `ClassicalTextLibraryView.tsx` | `src/astro/predictions/parashara1001YogasEngine.ts`, `src/data/parashara1001Yogas.json` | Implemented with Gaps (**P0**) | **695/1001** have unparsed `ruleCode` tokens; negation inversion flips `-<unknown>` to `true` (IDs **519** & **537** Always-True); 131 duplicate names |
| Parashara's Light 300 Yogas | Exported in `classicalBookData.ts` | `src/astro/predictions/parasharasLightYogasKb.ts` | Partially Implemented | `PARASHARA_LIGHT_YOGAS_CORPUS` has **no runtime detector**; Hindi fields untranslated English |
| Prophetic Planet Matrix | `PredictionsView.tsx` | `src/astro/predictions/propheticPlanetPredictor.ts` | Implemented with Gaps | Static 9×12 lookup by `(planet, house)` only — ignores sign, dignity, lordships, aspects |
| General & Domain Predictions | `PredictionsView.tsx` | `src/astro/predictions/generalPrediction.ts`, `domainStrengthCore.ts`, `authenticHousePredictor.ts` | Verified Complete | Filters unverified yogas via `isClassicalYogaSourceUsable` |
| Dasha vs. Transit Separation | `DashaTransitLabView.tsx`, `PredictionsView.tsx` | `src/astro/predictions/dashaAnalysis.ts`, `propheticDashaGochar.ts` | Verified Complete | Strictly separated natal Dasha vs Gochar transit functions |

---

## 3. Specialized Systems (Medini, Vastu, Graphology, Palmistry) & Mobile/Web Shell

| Feature | UI Location | Calculation Module | Status | Key Gaps |
|---|---|---|---|---|
| **Medini (Mundane Astrology)** | `MediniApp.tsx` (18 views) | `src/medini/**`, `api/medini/*.js`, `db/medini*.sql` | Implemented with Gaps | `events/mediniBacktestEngine.ts` lacks negative controls; `navVarshCabinetEngine.ts` `surya_siddhanta` shift = `0`; `MediniCountryChartsView` hardcodes 1947 Lagna/Moon |
| **Vastu Shastra & Astro-Vastu** | `AstroVastuApp.tsx`, `VastuChakraSvg.tsx` | `src/vastu/astroVastuEngine.ts` | Implemented with Gaps | No interactive 81-Pada grid (static JPG); no floor-plan polygon/coordinate input or device compass; hardcoded H1 2027 timing table |
| **Graphology & Graphotherapy** | `GraphologyView.tsx` | `src/astro/graphologyEngine.ts`, `graphologyCv.ts` | Verified Complete | Offline CV measures baseline/slant/pressure/margins/underscore and rejects blank paper; clean non-jargon interpretations |
| **Palmistry (Samudrika Shastra)** | `InteractivePalmistryView.tsx` | `src/astro/palmistryEngine.ts`, `palmistryClassicalRules.ts`, `palmScannerCv.ts` | Implemented with Gaps | `palmScannerCv.ts` uses YCbCr skin + crease map + template-guided ridge snapping (not free-form landmark/skeleton CV); manual confirmation supported |
| **Mode Router & Desktop/Mobile Shell** | `App.tsx`, `ModeRouter.tsx`, `components/mobile/*` | `src/modes/ModeRouter.tsx`, `src/utils/appUpdater.ts` | Implemented with Gaps (**P0/P1**) | `ModeRouter.tsx` ignores `screenState` and always renders `PersonalApp`; `actual-life-diary` renders `null` on desktop; `corsproxy.io`/`allorigins.win` fallback; hardcoded `/logo.png` breaks subpath deploy |
