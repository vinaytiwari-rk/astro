# Palmistry / Samudrika Shastra — Audit & Remediation Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| PAL-01 | P0 | `src/astro/palmScannerCv.ts` (`traceZoneCurve`) | Removed forced template snap (`bestVal > 2.5 ? bestX / w : gx`); emits points only when actual crease evidence exists (`observedRatio >= 0.35 && meanEnergy >= 3.8`), returning `[]` and `confidence: 0` otherwise. | `palmScanner.test.ts` |
| PAL-02 | P1 | `src/astro/palmScannerCv.ts` | Added Laplacian `blurScore` (`0..100`) and rejected blurry frames (`blurScore < 4`); applied `fitBox()` consistently to all secondary traces and 9 mounts. | `palmScanner.test.ts` |
| PAL-03 | P1 | `src/astro/palmistryEngine.ts`, `palmistryClassicalRules.ts` | Removed deterministic lifespan/death claims (`80–90+ years`, `manibandhaCount * 28–30 years`) and replaced with non-deterministic traditional vitality symbolism. | `trackEOverhaulValidation.test.tsx` |
| PAL-04 | P1 | `src/astro/samudrikaShastra.ts` | Fixed Bhrigu/Varahamihira & B.V. Raman citation errors and relabelled chart-derived `sacredMarks` as `Indicative` / `Uncertain`. | `phase4Validation.test.ts` |
| PAL-05 | P1 | `src/components/onlinejyotish/InteractivePalmistryView.tsx` | Exposed `offsetX`, `offsetY`, `mirrorHorizontal`, `blurScore`, line `confidence`, responsive mounts grid, gallery upload without forced camera, and inline Manual Line Correction. | `viewsSmoke.test.tsx` |

**Remaining Limitations:** Uses anatomical search bands (when crease evidence exists) rather than a 21-point hand landmark model; 2D mount scores are luminance/texture proxies rather than 3D depth.
