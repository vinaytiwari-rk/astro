# 1,001 Classical Yoga Implementation Register

- **Dataset (`src/data/parashara1001Yogas.json`):** `1,001` rules (`0` missing sources; `131` duplicate name groups representing distinct classical variants).
- **Evaluated Rules (`parashara1001YogasEngine.ts`):** **`517 / 1,001`** (`+13` newly added in this pass via `L<h>i<p>`, e.g., `L1i7` in Yogaristha Yoga IDs `714` & `718`; total `+213` rules since Phase 2's `304`).
- **Unsupported (Fail-Closed):** **`484 / 1,001`** — all complex/ambiguous tokens (`(%I2)2`, `@bD`, `LniR*`, `L1IRM`, `2IRTe`, etc.) remain `evalStatus: 'unsupported'`, `matched: false`. Unknown negated tokens never flip to `true`.
- **`CLASSICAL_YOGAS_KB` (`classicalYogasKb.ts`):** `340` entries (`30` direct `addYoga()` detectors + `32` Nabhasa Yogas in `classicalNabhasaYogas.ts`; `278` non-Nabhasa catalog entries remain unimplemented reference entries).
