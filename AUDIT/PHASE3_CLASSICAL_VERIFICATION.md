# Phase 3 — Classical Knowledge Verification & Closure Audit Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Audited Commit:** `7739f232ae2f6989659323d02cb0f629fcdd4ad9` (plus closure corrections committed on `main`)  
**Web CI / Pages Baseline Runs:** Pull Request CI `51537309286` (`completed/success`), GitHub Pages `51537309205` (`completed/success`)  
**Android APK Status:** Strictly on hold (`2.24.25` / build code `87`; no APKs, no tags, no GitHub Releases)

---

## 1. Verified Classical References (`bhangaVerificationStatus === 'verified'`)

Every `bhangaVerificationStatus = 'verified'` assignment in `src/astro/predictions/classicalYogasKb.ts` was independently checked against primary classical texts:

1. **Pancha Mahapurusha Yogas (`id: 19–23`: Hamsa, Malavya, Sasa, Ruchaka, Bhadra)**
   - **Verified Sources:**
     - *Brihat Parashara Hora Shastra*, Chapter 75 (*Pañcamahāpuruṣalakṣaṇādhyāya*, v. 1+ — defines Mars, Mercury, Jupiter, Venus, Saturn in Kendra in own/exaltation sign, strong and free from combustion/defeat).
     - *Saravali*, Chapter 37 (*Pañcamahāpuruṣa Yogas*).
     - *Phaladeepika*, Chapter 6 (Mahapurusha Yogas & strength/combustion attenuation).
   - **Runtime Logic:** When `hasD9` is true, returns `Partial` if the participant is combust or D9-debilitated, else `Full`. When D9 is unavailable, returns `bhangaVerificationStatus = 'unavailable'` with `bhangaStatus = undefined`.

2. **Kemadruma Yoga & Kemadruma Bhanga (`id: 5`)**
   - **Closure Audit Correction:** Initial Phase 3 commit `7739f23` had swapped the chapter numbers (`Phaladeepika, Ch. 13` / `Brihat Jataka, Ch. 12`). Independently verified and corrected to:
     - *Phaladeepika*, Chapter 6, verses 5–7 (*Yogadhyaya* — Kemadruma definition & Bhanga via planet in Kendra from Lagna/Moon or Moon conjunction).
     - *Brihat Jataka*, Chapter 13, verse 3 (*Chandra Yoga* — Kemadruma & cancellations; Ch. 12 is Nabhasa Yogas).
   - **Runtime Logic:** Returns `Bhanga` if any of `Mars..Saturn` occupies a Kendra from Lagna or Moon, or Jupiter aspects/conjoins Moon (`1, 5, 7, 9`), else `Full`.

3. **Legacy Post-Loop Removal:**
   - Removed a legacy post-processing loop at the end of `detectClassicalYogas()` in `classicalYogasKb.ts` that previously overwrote `y.bhangaStatus = 'Partial'` on unencoded non-Arishta Yogas whenever a participant planet was combust, without setting `bhangaVerificationStatus` or a verified classical source.
   - Verified via `Select-String` that no other code path sets `bhangaVerificationStatus = 'verified'`; all other Yogas strictly emit `'participant_gate_only' | 'unverified' | 'unavailable'` with `bhangaStatus = undefined`.

---

## 2. Review of 497 Unsupported 1,001-Yoga Rules (`parashara1001YogasEngine.ts`)

Measured on `calculateChart` (`1990-05-15 09:30:00`, New Delhi):
- **Evaluated:** `504 / 1,001` (up from `304`, `+200` rules via `<p>IR<r>`, `N<p>IR<r>`, `@W`, `<p>[EOdv]`, `L<h>[EOdv]`).
- **Unsupported (Fail-Closed):** `497 / 1,001` across `658` distinct unsupported tokens:
  - **Parenthesized / Multi-condition Shadbala or Count (`(%I2)2`, `(4I2)2`, `(*I*)n`):** `100` rules (top tokens: `(%I2)2` [9], `(4I2)2` [6], `(6I2)2` [6], `(7I2)2` [6], `(3I2)2` [5], `(5I2)2` [5]). Ambiguous without verified PL7 `(...)n` grammar; kept fail-closed.
  - **Nakshatra / Pada / Navamsha-extended (`LniR*`, `L*IRM`, `*IRTe`, `N*`):** `76` rules (top tokens: `L1IRM` [6], `LniR4` [6], `LniR5` [6], `2IRTe` [6], `LniR7` [5], `LniR12` [4], `LniR2` [4], `LniR9` [4]). Unverified PL7 abbreviations (`IRM`, `IRTe`, `LniR*`); kept fail-closed.
  - **House-lord / Aspect / Samasaptama / Drishti (`L*i*`, `L*S`, `@bD`):** `47` rules (top tokens: `@bD` [7], `L1i7` [7], `L1S` [4], `4S` [4], `4iL5` [4], `2Dm` [4], `1S` [3]). Kept fail-closed.
  - **Varga / Special Markers (`@*`, `.D*`):** `17` rules (e.g., `@SL` [4]). Kept fail-closed.
  - **Other / Mixed Tokens:** `257` rules. Kept fail-closed.
- **Decision:** None of the `497` rules are force-matched; all remain explicitly `evalStatus: 'unsupported'` and `matched: false`.

---

## 3. Classification of 310 KB Entries Without `detectClassicalYogas()` Detectors & 45 Duplicate Names

- **`CLASSICAL_YOGAS_KB` Total:** `340` entries (`id: 1..340`, zero generic `"Classical Vedic Shastra"` sources).
- **Direct `addYoga()` Detectors in `detectClassicalYogas()`:** `30` IDs (`1–7, 9, 13, 16–24, 27, 105–107, 333–340`).
- **Remaining `310` Entries Without `addYoga()` Detectors:**
  - **Handled by Dedicated Nabhasa Engine (`32` entries, `id: 301–332`):** Covered separately in `src/astro/predictions/classicalNabhasaYogas.ts` (`classicalNabhasaYogas.test.ts`).
  - **Informational / Catalog Entries Sharing Duplicate Names (`137` entries across `45` duplicate-name groups):** Distinct classical definitions sharing a traditional Yoga name across texts (e.g., `Sakata Yoga` [`12, 82, 307`], `Gola Yoga` [`68, 97, 332`], `Chapa Yoga` [`30, 78`]); `0` duplicates overlap the `30` implemented `addYoga()` detectors.
  - **Unimplemented Catalog Entries (`278` non-Nabhasa entries by category):** `Special: 176`, `Dhana: 36`, `Raja: 33`, `Arishta: 28`, `Chandra: 4`, `Surya: 1` (intentionally preserved as reference KB entries without fabricated detectors; IDs and localization keys remain intact).

---

## 4. Final Verification Results (Post-Closure Fixes)

- **Oxlint (`npm run lint`):** `0` errors (`1258` warnings across `581` files, exit code `0`).
- **TypeScript (`npx tsc --noEmit`) & Production Build (`npm run build`):** `0` errors, Vite build succeeded (exit code `0`).
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `107` test files passed, `651/651` tests passed (`177.23s`, exit code `0`).

---

## 5. Phase 3 Closure Decision

**DECISION: PHASE 3 CLOSED — READY FOR PHASE 4 (MEDINI, VASTU & PALMISTRY).**

- All `bhangaVerificationStatus = 'verified'` rules have independently verified classical chapter/verse references.
- Legacy unverified Bhanga post-processing has been removed and regression-tested.
- All `497` unverified 1,001-Yoga rules and `310` non-detector KB entries are explicitly classified and fail-closed / preserved without fabrication.
- Web CI/lint/typecheck/build/test suite is green; Android APK release remains strictly on hold.
