# Phase 3 — Classical Knowledge Verification Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Baseline Commit Verified:** `321262f09685b717a1ee74bb67f399d9ff612e6e`  
**Web CI / Pages Baseline Runs:** Pull Request CI `51537309286` (`completed/success`), GitHub Pages `51537309205` (`completed/success`)  
**Android APK Status:** Strictly on hold (`2.24.25` / build code `87`; no tags, no APKs, no GitHub Releases)

---

## 1. Consolidated Audit Findings

1. **`CLASSICAL_YOGAS_KB` (`src/astro/predictions/classicalYogasKb.ts`)**:
   - `340` entries with unique IDs `1..340`.
   - `30` direct `addYoga()` detectors implemented (`310` KB entries remain unimplemented in `detectClassicalYogas()`).
   - `45` duplicate Yoga names exist across the `340` entries (e.g., `Sakata Yoga` x3, `Chapa Yoga` x2, `Gola Yoga` x3, `Yupa Yoga` x2).
   - `5` generic `"Classical Vedic Shastra Ch. 75 / Saravali Ch. 37"` strings were present on Pancha Mahapurusha Yogas (`id: 19..23`).
2. **1,001 Parashara Yogas (`src/data/parashara1001Yogas.json` + `src/astro/predictions/parashara1001YogasEngine.ts`)**:
   - Total rules: `1,001`.
   - Pre-Phase-3 coverage: `304` evaluated / `697` unsupported (`98` negation-affected rules).

---

## 2. Implemented Changes (Batches 3A & 3B)

### Changed Files
1. `src/astro/predictions/parashara1001YogasEngine.ts` (Batch 3A — Parser Expansion):
   - Added `planetD9Sign`, `planetDignity`, `planetVargottama`, and `hasD9` extraction.
   - Added unambiguous PL7 token handlers:
     - `<p>IR<r>`: Planet in Rashi/Sign `<r>`.
     - `N<p>IR<r>`: Planet in Navamsha (D9) Sign `<r>` — **fails closed** (`evalStatus: 'unsupported'`) when D9 data is missing.
     - `@W`: Female chart marker (`chart.input?.gender === 'female'`).
     - `<p>[EOdv]`: Planet dignity/vargottama (`Exalted`, `Own Sign`/`Moolatrikona`, `Debilitated`, `isVargottama`).
     - `L<h>[EOdv]`: House lord dignity/vargottama.
   - Preserved fail-closed behaviour for all remaining unknown/ambiguous tokens (`evalStatus: 'unsupported'`, `matched: false`), including negated unknown tokens.
2. `src/astro/predictions/classicalYogasKb.ts` (Batch 3A & 3B — Source Authenticity & Yoga-Specific Bhanga Sutras):
   - Replaced all `5` generic `"Classical Vedic Shastra Ch. 75 / Saravali Ch. 37"` strings on Pancha Mahapurusha Yogas (`id: 19..23`) with `"Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37"`.
   - Added `'verified'` to `bhangaVerificationStatus` (`'verified' | 'participant_gate_only' | 'unverified' | 'unavailable'`).
   - Encoded yoga-specific classical Bhanga/cancellation sutras in `detectClassicalYogas()`:
     - **Pancha Mahapurusha Yogas (`id: 19..23`)**: `Partial` if the Yoga-forming planet is combust (`isCombust`) or D9-debilitated (`Phaladeepika Ch. 6 / Saravali Ch. 37`), otherwise `Full` (`Brihat Parashara Hora Shastra, Ch. 75; Phaladeepika, Ch. 6`), evaluated only when `hasD9` is true (`unavailable` when D9 is missing).
     - **Kemadruma Yoga (`id: 5`)**: `Bhanga` if any of `Mars..Saturn` occupies a Kendra from Lagna or Moon, or Jupiter aspects/conjoins the Moon (`1, 5, 7, 9`), otherwise `Full` (`Phaladeepika, Ch. 13 (Kemadruma Bhanga); Brihat Jataka, Ch. 12`).
   - Preserved all other Yogas without unverified Bhanga verdicts (`bhangaStatus: undefined`, `bhangaVerificationStatus: 'participant_gate_only' | 'unverified' | 'unavailable'`).
3. Regression Tests:
   - Added `src/astro/__tests__/phase3ClassicalVerification.test.ts` (4 tests covering zero generic sources, unique `1..340` KB IDs, newly supported PL7 tokens + missing-D9 fail-closed guard, Pancha Mahapurusha `Full`/`Partial`/`unavailable` verdicts, Kemadruma `Bhanga`/`Full` verdicts, and unencoded Yogas remaining `unverified`).
   - Updated `src/astro/__tests__/parashara1001Yogas.test.ts` (updated unsupported threshold from `> 600` to `> 400` and `< 550` reflecting `504` evaluated / `497` unsupported; all `98` negation-affected rules still pass).
   - Updated `src/astro/__tests__/phase2IndependentValidation.test.ts` (allows `bhangaVerificationStatus === 'verified'` for Pancha Mahapurusha/Kemadruma while keeping `bhangaStatus === undefined` for all other Yogas).

---

## 3. 1,001 Yoga Parser Coverage (Post-Batch 3A)

Measured on `calculateChart` (`1990-05-15 09:30:00`, New Delhi):
- **Total Rules:** `1,001`
- **Evaluated:** `504` (up from `304`, `+200` rules)
- **Unsupported (Fail-Closed):** `497` (down from `697`)
- **Active Yogas on Reference Chart:** `31`
- **Distinct Remaining Unsupported Tokens:** `658`
- **Top Remaining Unsupported Tokens:** `(%I2)2` (9), `@bD` (7), `L1i7` (7), `(4I2)2` (6), `(6I2)2` (6), `(7I2)2` (6), `L1IRM` (6), `LniR4` (6), `LniR5` (6), `2IRTe` (6), `(3I2)2` (5), `(5I2)2` (5), `LniR7` (5), `L1S` (4), `LniR12` (4).

---

## 4. Verification Results

- **Targeted Phase 3 & Yoga Tests:** `5` test files passed, `25/25` tests passed (`phase3ClassicalVerification.test.ts`, `parashara1001Yogas.test.ts`, `classicalNabhasaYogas.test.ts`, `phase2IndependentValidation.test.ts`, `classicalYogaIntegrity.test.ts`).
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `107` test files passed, `651/651` tests passed (`181.00s`, exit code `0`).
- **Oxlint (`npm run lint`):** `0` errors (`1258` warnings across `581` files, exit code `0`).
- **TypeScript (`npx tsc --noEmit`) & Production Build (`npm run build`):** `0` errors, Vite production bundle built cleanly in `20.37s` (exit code `0`).

---

## 5. Unresolved Gaps (Explicitly Preserved)

1. **`310` Unimplemented `CLASSICAL_YOGAS_KB` Entries:** `310` of `340` KB definitions do not yet have runtime detectors in `detectClassicalYogas()`.
2. **`45` Duplicate Yoga Names in `CLASSICAL_YOGAS_KB`:** Retained intact without altering IDs to preserve downstream localization/UI mappings.
3. **Unencoded Yoga-Specific Bhanga Sutras:** All Yogas outside Pancha Mahapurusha (`19..23`) and Kemadruma (`5`) remain `bhangaStatus: undefined` (`participant_gate_only` or `unverified`).
4. **`497` Remaining Unsupported 1,001-Yoga Rules:** Complex PL7 tokens (`(%I2)2`, `@bD`, `L1i7`, `LniR*`, etc.) remain fail-closed (`evalStatus: 'unsupported'`).
