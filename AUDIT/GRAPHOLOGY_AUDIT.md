# Graphology — Technical & Interpretive Audit

**Scope:** `src/astro/graphologyEngine.ts`, `src/astro/graphologyCv.ts`, `src/components/onlinejyotish/GraphologyView.tsx`, `src/astro/__tests__/graphology.test.ts`.

---

## 1. Capture & Computer Vision (`src/astro/graphologyCv.ts`)

- **Capture Methods**: Live camera capture (`getUserMedia`), image file upload, and manual trait builder (`GraphologyView.tsx`).
- **Image Processing (`scanHandwritingOffline`)**:
  - Draws centered `280×280` grayscale luminance map onto HTML5 Canvas.
  - Performs **adaptive local-threshold ink segmentation** (`r = 7`, `drop >= 24 && gray < 175`) rather than naive global thresholding.
  - **Blank / Featureless Rejection**: Strictly rejects blank paper or overly dark frames (`inkCoveragePct < 1.5 || inkCoveragePct > 60 || meanLum < 50`), returning `isUsable = false` with explicit warning.
  - **Measured Features**:
    - **Baseline Slope**: Linear regression over vertical column ink centroids (`baselineAngleDeg`).
    - **Slant Angle**: Measured from ink stroke orientation.
    - **Pen Pressure**: Derived from average ink darkness drop (`inkDropSum / inkCount`).
    - **Margins**: Left and right whitespace percentages (`leftMarginPct`, `rightMarginPct`).
    - **Writing Size**: Derived from vertical ink span.
    - **Signature Underscore**: Horizontal stroke detection below main signature body.

---

## 2. Parameter Coverage & Interpretive Engine (`src/astro/graphologyEngine.ts`)

- **Inputs Supported**: `baseline` (6 types), `slant` (5 types), `size` (5 types), `pressure` (4 types), `margin` (5 types), `spacing` (4 types), `dominantZone` (4 types), `connectingStrokes` (6 types incl. `wavyline`), 14 `letterTraits` (`high_t_bar`, `low_t_bar`, `downward_t_bar`, `close_i_dots`, `flying_i_dots`, `circle_i_dots`, `needle_m_n`, `rounded_m_n`, `open_o_a`, `double_loop_o`, `full_lower_y_g`, `retracted_y_g`, `upper_retraced`, `lower_cradle`), `signatureStyle` (7 types), `signatureExtras` (5 types), `letterWidth`, `lineSpacing`, `wordEnding`, `writingSpeed`, `writingPosition`, `writingInstrument`, `movementType`, `tallShortRatio`, and `penLiftsQuality`.
- **Empty-State Honesty**: `GraphologyView.tsx` withholds any prediction until a real scan succeeds or manual traits are explicitly applied (`!showReading`).
- **Kundali × Graphology Sync (`computeKundaliGraphologySync`)**: Compares 5 natal Shadbala ratios (`Mercury`, `Sun`, `Moon`, `Mars`, `Saturn`) against measured/selected handwriting traits.
- **21–66 Day Graphotherapy Plan**: Dynamically selects exercises (`gt_t_bar`, `gt_baseline`, `gt_signature_clean`, `gt_garlands`, `gt_maintenance`) based on actual detected/selected traits.

---

## 3. Limitations & Scientific Framing

| ID | Priority | Finding |
|---|---|---|
| GRA-01 | **P2** | **Manual-Only Micro-Traits**: Letter-specific micro-features (`t`-bar height, `i`-dots, `m`/`n` arches, `o`/`a` loops, `penLiftsQuality`) are not segmented by `graphologyCv.ts` (which measures macro geometry: baseline, slant, pressure, margins, underscore); micro-traits rely on user selection. |
| GRA-02 | **P3** | **Interpretive Status**: Graphology personality readings and Graphotherapy exercises represent traditional interpretive graphology rather than empirically validated psychological or medical diagnostics. Physical handwriting changes (tremor, pressure drops) can reflect posture, pen type, or fatigue. |
