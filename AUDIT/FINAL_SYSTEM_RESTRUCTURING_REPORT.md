# AV Astro Vibe — Final System Restructuring & Integration Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Starting Audit Baseline:** `9096361`  
**App Version:** `2.24.26` (`AV_VERSION_CODE=88` — unchanged; no APK rebuild required)

---

## 1. Major Structural Changes

The prediction architecture is now organized into clear, decoupled layers without breaking existing UI screens or APIs:

| Layer | Implementation | Role |
| :--- | :--- | :--- |
| **A. Common Chart Evidence** | `ChartData` (`calculator.ts`, `ephemeris.ts`, `jaimini.ts`, `shadbala`, `vargas`, `ashtakavarga`) | Single source of truth for longitudes, houses, dignity, lordships, aspects, Shadbala, and Dashas |
| **B. Domain Prediction Engines** | `generalPrediction.ts`, `houseWise.ts`, `bhavesha144.ts`, `yutiPredictions.ts`, `educationAstrologyEngine.ts`, `classicalDoshasEngine.ts`, `marriageAstrologyEngine.ts`, `relationshipCalculatorsEngine.ts`, `bhriguSaralPaddhati.ts`, `parashara1001YogasEngine.ts`, `classicalYogasKb.ts` | Retained separately by domain while consuming shared chart evidence |
| **C. Independent Timing Engines** | Vedic (`Vimshottari`, `Gochar`, `canonicalMarriageTiming.ts`) & Western (`westernHellenisticPro.ts` — **strictly tropical**) | Never mix sidereal and tropical coordinates |
| **D. Unified 16-Pillar Synthesis Engine** | `src/astro/predictions/unifiedPredictionSynthesis.ts` | Aggregates all 16 Pillars with explicit `sourceStatus`, `evidenceStrength`, opposing/mitigating factors, conflict detection, and independent Vedic vs Western comparison |

---

## 2. Duplicate Engines Consolidated vs Retained Separately

- **Consolidated — Marriage Timing:** Created `src/astro/predictions/canonicalMarriageTiming.ts` as the single canonical source of truth. Both `marriageAstrologyEngine.ts` and `relationshipCalculatorsEngine.ts` now delegate to it; `classicalSynthesisEngine.ts` no longer emits hardcoded fallback marriage ages.
- **Retained Separately (by design):**
  - Vedic sidereal vs Western tropical engines (never merged into a single artificial score).
  - Vastu (`81-Pada Mandala`) and Palmistry (`Samudrika Shastra` / Online AI Vision + MediaPipe 21-pt fallback), explicitly marked independent in Pillars 12 & 13 so they are never fabricated from birth chart data.
  - Past Life Karma (Pillar 10), explicitly marked `unverified` / `insufficient_evidence` (traditional philosophical framework only).

---

## 3. Audit Findings & Bugs Fixed

- **BUG-01 (`westernHellenisticPro.ts`):** Removed sidereal `ayanamsa` subtraction from tropical Secondary Progressions & Solar Arc Directions; Lots of Fortune/Spirit & Annual Profections also use tropical coordinates (verified ayanamsa-independent across `lahiri` vs `raman`).
- **CLM-01 to CLM-06 (Marriage Timing):** Eliminated competing hardcoded age fallbacks (`22–26`, `24–28`, `26–30`, `28–34`), base-`65` arbitrary 3-year scores, and fixed vulnerability ages `[28, 36, 44, 52, 60, 68]`. Missing Dasha windows explicitly return `Timing Unavailable`.
- **CLM-07 (Competitive Exams):** Removed fixed `22–27` / `23–25` exam ages and assured 2nd/3rd-attempt success guarantees in `lifeDossierHelpers.ts`.
- **CLM-08 to CLM-13 (Doshas & BSP):** Replaced fixed Kaal Sarp (`27–54`), Manglik (`18–28`), Pitra (`25–45`), Guru Chandal (`16–32`), Angarak (`18–35`), and Kemadruma (`20–40`) ages with Dasha/transit-linked notes; preserved all 20 BSP rules labelled `[Traditional Heuristic — Source Verification Pending]`.
- **CLM-14 (Govt Job Percentage):** Removed `"लाल-बत्ती/अधिकारी संवर्ग"` guaranteed phrasing; clearly marked as an internal non-probability heuristic index.
- **CLM-16 (Education):** Softened single-factor break wording in `educationAstrologyEngine.ts` so it is not presented as proof of exam failure or memory disorder.
- **CLM-18 & CLM-19 (Yuti Alerts):** Removed `"Concrete Event Alert"` and guaranteed accident/surgery/layoff wording across `yutiPredictions.ts`.
- **CLM-20 (Ethical Safeguards):** Existing longevity disclaimer preserved.

---

## 4. Classical Knowledge & 1,001-Yoga Inventory (Separated Counts)

- **Catalogued 1,001-Yoga Rules:** `1,001`
- **Evaluated Rules (`parashara1001YogasEngine.ts`):** `517`
- **Unsupported / Fail-Closed Rules:** `484`
- **`CLASSICAL_YOGAS_KB` Entries:** `340` (`30` direct detectors + `32` Nabhasa + `278` catalog-only reference entries)
- **Registry `sourceVerified: true` Rules:** `3 / 21` (`DASHA_VIMSHOTTARI_PATH`, `GOCHAR_CHANDRA_VEDHA`, `VARGA_LORD_AND_KARAKA`); `18 / 21` awaiting verse-level verification
- **Empirically Validated Out-of-Sample:** `0`

---

## 5. OTA Update & Hosting Status (Transparent Disclosure)

- **Web Hosting:** Every push to `main` triggers Vercel (`npm run build:web`), deploying the live Web app and generating `/ota/av-astro-vibe-web.zip` + `/app-version.json` with SHA-256 checksum.
- **Android OTA:** Uses the existing self-hosted open-source `@capgo/capacitor-updater@8.54.10` plugin (`autoUpdate: false` in `capacitor.config.ts`) pointing **exclusively to `https://astrovibeav.vercel.app/app-version.json`** — **zero Capgo Cloud SaaS, zero Codemagic, zero paid services**.
  - Checks `minSupportedBuild <= installedBuildCode`, verifies SHA-256 checksum, stages bundle via `CapacitorUpdater.next()`, and calls `notifyAppReady()` for rollback protection.
  - Native/manifest/plugin/permission changes still require a new APK via the manual `build-android-apk.yml` workflow.
- **APK Requirement:** No new APK is needed for these JS/TS/prediction changes (existing `2.24.26` build `88` OTA-enabled base APK downloads the update automatically).
- **End-to-End Physical Device Limitation:** Physical Android device installation and live OTA download/swap testing were not performed in this headless environment (`adb` unavailable).

---

## 6. Remaining Limitations

- Full verse-level classical verification for the `18/21` registry rules, `484` unsupported 1,001-Yoga rules, and `20` BSP rules remains open.
- No empirical historical/prospective accuracy claim is made for astrological interpretations.
- `govtJobLikelihoodPct` property name is retained for backward compatibility while its output text explicitly states it is not a real-world probability.
