# Personal Astrology — Technical & Classical Audit

**Scope:** Astronomical foundation, Parashari, Divisional Charts (D1–D60), Jaimini, KP, Tajika, Nadi, and Dasha systems in `H:\jyotish-hora\src\astro\`.

---

## A. Birth Data, Timezone & Astronomical Foundation (`time.ts`, `ephemeris.ts`, `calculator.ts`)

### Verified Implementation
- **Time & Timezone (`src/astro/time.ts`)**:
  - `resolveUtcFromBirth` uses a 3-pass fixed-point iteration over `Intl.DateTimeFormat` (`hourCycle: 'h23'`) to convert wall-clock birth date/time + IANA timezone to UTC epoch ms (`utcMs`).
  - Explicitly rejects non-existent local times inside DST spring-forward gaps (`if (finalWall !== targetWallMs) throw new RangeError(...)`) rather than silently shifting to UTC.
  - `formatLocalIsoDate`, `getLocalTodayIso`, `formatEpochMsToLocalIso`, and `addDaysToIsoDate` prevent UTC midnight-shift calendar bugs.
- **Ephemeris (`src/astro/ephemeris.ts`, `calculator.ts`)**:
  - Uses `astronomy-engine` (`^2.1.19`) for geocentric/topocentric VSOP87 & ELP2000-82 positions (`SunPosition`, `EclipticGeoMoon`, `GeoVector` + `Ecliptic`).
  - Supports **Lahiri**, **KP**, **Raman**, **Fagan-Bradley**, **Yukteswar**, **True Chitra** (using Spica J2000 ICRS + proper motion), and **Tropical** (`0°`).
  - Computes **True Node** (via instantaneous Moon orbital angular momentum `GeoMoonState` cross product) and **Mean Node** (IAU polynomial).
  - Computes planetary speed via symmetric finite difference (`dt = 0.02` days for Moon, `0.05` days for others), retrograde status, and combustion (`isBodyCombust` with retrograde orbs).
  - Computes **Ascendant & MC** (`computeAscendantAndMcTropical`) using `SiderealTime` + `e_tilt().tobl` and **Whole Sign**, **Equal**, and **Sripati (Porphyry)** house cusps (`computeHouses`).
- **Panchanga (`src/astro/panchang.ts`)**:
  - Computes Vara, Tithi (`12°` steps), Nakshatra (`13°20'` + Pada), Nitya Yoga, Karana (Movable & Fixed), 24-Hour Chaldean Hora, Rahu Kaal, Yamaganda, Gulika, and Abhijit Muhurta.
  - **Gap (P3)**: Line 93 of `src/astro/panchang.ts` uses `civilWeekday` (midnight-to-midnight) for Rahu/Yamaganda/Gulika indices instead of `vedicDayIndex` (sunrise-to-sunrise), which can differ for pre-sunrise queries.

---

## B. Parashari & Divisional Charts (`vargas.ts`, `higherVargas.ts`, `strength.ts`, `ashtakavarga.ts`)

- **Divisional Charts (`src/astro/vargas.ts`)**:
  - Implements **D1, D2 (Parashara & Samasaptama), D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D16, D20, D24, D27, D30 (odd/even unequal Trimshamsha bounds), D40, D45, D60**.
  - Explicitly documents that D5, D6, D8, and D11 are outside the classical Parashari Shodashavarga and follow specific encoded conventions.
- **Panchadha Maitri & Dignity (`src/astro/vargas.ts`)**:
  - `computeMaitriMatrix` combines natural friendship + temporary friendship (`[2, 3, 4, 10, 11, 12]` house difference) into 5-fold dignity (`Exalted`, `Moolatrikona`, `Own Sign`, `Great Friend`..`Great Enemy`, `Debilitated`).
- **Shadbala & Bhavabala (`src/astro/strength.ts`, `bhavabalaEngine.ts`)**:
  - Implements Sthana, Dig, Kala (incl. Ayana Bala via ecliptic declination `computeEclipticDeclinationDeg` and `23.45°`), Cheshta, Naisargika, and Drik Bala (`parasharaAspectVirupas` piecewise curve + Mars/Jupiter/Saturn special drishti), plus `computeGrahaYuddhaAdjustments` (planetary war within `1°`).
- **Ashtakavarga (`src/astro/ashtakavarga.ts`)**:
  - Implements classical BPHS 8-contributor `BAV_RULES`, `SAV`, `applyTrikonaShodhana`, and `applyEkadhipatyaShodhana`.

---

## C. Jaimini, KP, Tajika & Nadi Systems

- **Jaimini (`src/astro/jaimini.ts`, `jaiminiProSuite.ts`)**:
  - Computes 7/8 Chara Karakas (`AK..DK`), all 12 Arudha Padas (`AL, A2..A12 / UL`), `KarakamshaData` (`isSwamsha`, `ishtaDevata`, `dhanaYoga`), 12×12 `rashiAspects`, `Argala` + `Virodhargala`, and K.N. Rao Chara Dasha.
- **KP Astrology (`src/astro/kp.ts`, `kpCuspalInterlinks.ts`, `kpHorary.ts`)**:
  - Placidus house cusps (`computePlacidusCuspsTropical`), Sign/Star/Sub/Sub-Sub lords (`computeSubSubLord`), 4-level house significators (`levelA..levelD`), Nakshatra Nadi, Chart & Live Ruling Planets, authentic **249 KP Horary** table splitting at `30°` sign boundaries (`kpHorary.ts`), and **2193 Sub-Sub-Lord Cuspal Interlinks** (`kpCuspalInterlinks.ts`).
- **Tajika / Varshaphala (`src/astro/varshaphala.ts`, `tajakaSahams.ts`, `tajika16YogasAndMudda.ts`)**:
  - Secant/Newton solar-return solver (`findSolarReturnMs`, `< 1e-5°` tolerance), casts full `varshaChart` at return moment, computes `Muntha`, `Varshesh`, `Panchadhikari`, `Sahams`, `Mudda Dasha`, and 16 Tajika Yogas.
- **Nadi (`src/astro/nadiAstrology.ts`, `bhriguChakraEngine.ts`)**:
  - Agastya 14 Kandams (checks house lord + occupants + dignity), Nandi Trines, Jeeva-Karma (Jupiter-Saturn) synthesis, **Bhrigu Bindu** (`Moon + (Rahu - Moon)/2`), and **BCP** (`(age % 12) + 1`).
  - **Gaps (P2)**: `shivaNadi.karmaClassification` is hardcoded to `'Prarabdha'`; `shivaPariharaEn` is identical for every chart; `kaushikBreakthroughAge` uses `28 + (saturn.signIndex % 7)`.

---

## D. Dasha Systems (`dasha.ts`, `advancedDashas.ts`, `conditionalDashas.ts`)

- **Vimshottari (`dasha.ts`)**: 120-year cycle from Moon's birth Nakshatra balance, supporting 5 levels (`MD`, `AD`, `PD`, `Sookshma`, `Prana`) and `tropical` (`365.2425`), `sidereal` (`365.256363`), and `savana` (`360.0`) year lengths.
- **Yogini & Tribhagi (`dasha.ts`)**: 36-year Yogini Dasha and 80-year (`2/3` of 120) Tribhagi Dasha.
- **Ashtottari, Narayana, Sudarshana (`advancedDashas.ts`)**:
  - Ashtottari checks classical Rahu-from-Lagna-Lord eligibility (`[1, 4, 5, 7, 9, 10]` and not in Lagna) and explicitly labels non-eligible charts as comparative.
  - Narayana Dasha computes stronger seed sign + zodiacal/anti-zodiacal progression + Paka/Bhoga signs.
  - Sudarshana Chakra computes annual Lagna/Moon/Sun progression.
