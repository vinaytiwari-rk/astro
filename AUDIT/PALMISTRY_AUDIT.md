# Palmistry (Samudrika Shastra & Cheiromancy) — Technical & Interpretive Audit

**Scope:** `src/astro/palmScannerCv.ts`, `src/astro/palmistryEngine.ts`, `src/astro/palmistryClassicalRules.ts`, `src/astro/samudrikaShastra.ts`, `src/components/onlinejyotish/InteractivePalmistryView.tsx`, `src/astro/__tests__/palmScanner.test.ts`.

---

## 1. Computer Vision Pipeline (`src/astro/palmScannerCv.ts`)

- **Skin Segmentation (`isSkinPixel`)**: Uses YCbCr skin-tone bounds (`y > 45`, `74 <= cb <= 130`, `132 <= cr <= 178`, `r > b + 12`) plus `chroma >= 18` so white/gray paper never matches as skin.
- **Crease Energy Map (`buildCreaseMap`)**: Applies 3×3 Gaussian smoothing followed by multi-scale local-valley contrast (`rInner = 3`, `rOuter = 6`) within skin pixels.
- **Quality Gate**: Rejects frames with insufficient skin coverage or fewer than 2 visible major lines (`visibleMajorLines < 2`, `continuity >= 0.22 && meanEnergy >= 3.2`), preventing fake readings on blank paper.
- **Left vs. Right Hand Orientation**: Mirrors normalized X coordinates (`isRightHand ? 1 - x : x`) for thumb, mounts, and line zones.
- **Manual Confirmation & Wizard**: Supports manual override/wizard across all traits in `InteractivePalmistryView.tsx`, and withholds readings until a valid scan or manual wizard input is submitted.

---

## 2. Line, Mount & Feature Extraction — Capabilities vs. Limitations

| Feature | Implementation in `palmScannerCv.ts` | Assessment |
|---|---|---|
| Major Lines (`life`, `head`, `heart`, `fate`, `sun`, `marriage`, `health`, `travel`) | `traceZoneCurve` searches within a fixed `0.04–0.07` normalized radius around canonical anatomical template curves for peak crease energy | **Template-Guided Heuristic** (not free-form ridge tracking or hand landmarking; accuracy drops if palm is rotated/tilted outside alignment guide) |
| 9 Samudrika Mounts | `measureMountProminence` samples brightness + crease density in canonical mount zones | Approximate luminance/texture proxy (2D photo cannot measure true 3D mount elevation) |
| Hand Type, Thumb, Finger Ratio, Knots | Pixel bounding-box aspect ratio (`palmAspectRatio`), column top-Y (`indexTopY` vs `ringTopY`), thumb-zone fill, and phalange band crease energy | Approximate geometric heuristics; sensitive to camera perspective and background skin/sleeve bleed |
| Special Signs (`triangle`, `cross_saturn`) & Minor Formations | Zone-curve energy thresholds (`line_of_mars`, `girdle_of_venus`, `line_of_intuition`, `ring_of_solomon`, `ring_of_saturn`, `wide/narrow_quadrangle`, `mystic_cross`) | High false-positive/false-negative risk under uneven lighting or palm hair/wrinkles; complex signs (Lotus, Fish, Trident) require manual confirmation |

---

## 3. Interpretive Engine (`palmistryEngine.ts`, `palmistryClassicalRules.ts`)

- Evaluates Cheiro 7-type hand classification, thumb/finger/nail diagnostics, Benham age-timing intersections, 12-domain life analysis, and Kundali-Palmistry synchronization when a birth chart is loaded.
- **Identified Gaps**:
  - **PAL-01 (P1)**: `palmScannerCv.ts` relies on fixed normalized zone templates (`traceZoneCurve`) without 21-point hand landmarking or perspective/rotation deskewing. Misaligned hands can snap lines to wrong zones.
  - **PAL-02 (P2)**: `measureMountProminence` infers 3D mount prominence from 2D pixel brightness/crease density, which varies strongly with ambient lighting angle.
  - **PAL-03 (P3)**: Traditional Samudrika Shastra & Cheiromancy interpretations must be explicitly understood as traditional/interpretive rather than scientifically validated predictions.
