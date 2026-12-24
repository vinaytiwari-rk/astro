# Classical Sources & Attribution Register

**Audit Principle:** A classical attribution is verified *only* when text name, chapter, and verse/sutra are traceable in the codebase. Generic book titles or `"Traditional"` placeholders are flagged as unverified.

---

## 1. Source Audit Summary Across Knowledge Bases

| Knowledge Base / File | Total Entries | Specific Chapter/Verse Citations | Generic Text Only (Unverified Verse) | Explicitly Marked Unverified / Synthetic |
|---|---|---|---|---|
| `src/astro/predictions/classicalYogasKb.ts` (`CLASSICAL_YOGAS_KB`) | 339 | 5 Mahapurusha (`Ch. 75 / Saravali Ch. 37`, remapped at runtime) + minor subset | ~58 | **276 (81.4%)** (`"Traditional yoga compilation — primary-text citation not verified"`) |
| `src/data/parashara1001Yogas.json` | 1,001 | **~34** (e.g., `Saravali 35/31`, `Bhava Kutuhalam 3/1`) | **967** (`920` generic `"Brihat Parashara Hora Shastra"`, `47` generic `"Jataka Parijata"`) | 0 |
| `src/astro/predictions/parasharasLightYogasKb.ts` | 300 | **0** | **300** (`"Parashara's Light 6.1 (BPHS / Saravali)"`) | 0 |
| `src/astro/strength.ts` (`computeAyanaBalaVirupas`, Shadbala) | Core engine | Verified (`BPHS 27.15–17` declination form documented) | — | — |
| `src/astro/ashtakavarga.ts` (`BAV_RULES`) | 8×8 table | Classical BPHS Ashtakavarga Adhyaya rules | — | — |
| `src/astro/vargas.ts` (`getDivisionalSignIndex`) | D1–D60 | Classical Shodashavarga (BPHS Ch. 6) | — | Explicitly notes D5, D6, D8, D11 vary by school |
| `src/medini/classical/classicalSamhitaRegistry.ts` | Samhita rules | Brihat Samhita / Mayura Chitraka / Varahamihira / K.N. Rao references | Partial | Custom experimental rules separated |
| `src/vastu/astroVastuEngine.ts` | 16 Zones, 32 Padas, Ayadi | Traditional Vastu Shastra / Vishwakarma / Samaranganasutradhara | — | `LAGNA_2027_TIMING` is software-derived H1 2027 table |

---

## 2. Classification Breakdown

1. **Directly Verified Classical Formulas (Implementation Matches Standard Text)**:
   - Parashari Shodashavarga (`D1–D60` excluding non-Shodashavarga `D5/D6/D8/D11`), BPHS Ashtakavarga Bindus + Trikona/Ekadhipatya Shodhana, Vimshottari/Yogini/Ashtottari/Tribhagi Dasha proportions, Parashari Graha Drishti piecewise Virupas, KP Placidus + 249 Horary subdivisions, Tajika Solar Return + Sahams.
2. **Traditional Attribution Present, Verse Unverified**:
   - 920 entries in `parashara1001Yogas.json` citing `"Brihat Parashara Hora Shastra"` without Adhyaya/Shloka; 300 entries in `parasharasLightYogasKb.ts`.
3. **Explicitly Unverified / Software-Synthesized**:
   - 276 entries in `classicalYogasKb.ts` (`"Traditional yoga compilation — primary-text citation not verified"` — filtered out of `generalPrediction.ts` via `isClassicalYogaSourceUsable`).
   - `nadiAstrology.ts` (`Agastya/Kaushik/Shiva Nadi` template verdicts — inspired by Nadi principles, not sourced from palm-leaf manuscripts).
   - `palmistryClassicalRules.ts` & `graphologyEngine.ts` (traditional Cheiro/Samudrika/Benham and Western graphology conventions; explicitly non-empirical).
