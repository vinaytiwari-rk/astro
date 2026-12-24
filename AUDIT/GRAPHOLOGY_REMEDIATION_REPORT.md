# Graphology — Audit & Remediation Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| GRA-01 | P0 | `src/astro/graphologyCv.ts` | Replaced square center-crop with aspect-preserving `fitContain` to preserve true paper margins; added Laplacian `blurScore`, `lineCount`, and median line x-height `size`. | `graphology.test.ts` |
| GRA-02 | P1 | `src/astro/graphologyCv.ts` | Added explicit `measuredFeatures`, `unavailableFeatures` (`letterTraits`, `connectingStrokes`, `dominantZone`, `writingSpeed`, `penLiftsQuality`, `physicalPenPressure`), and `pressureIsProxy: true`. | `graphology.test.ts` |
| GRA-03 | P0 | `src/components/onlinejyotish/GraphologyView.tsx` | Fixed `applyCvResult()` default-leakage bug by clearing unmeasured `letterTraits` (`[]`) and `signatureExtras`; added `img.onerror` error feedback. | `viewsSmoke.test.tsx` |
| GRA-04 | P1 | `src/components/onlinejyotish/GraphologyView.tsx` | Added explicit scientific-framing & ink-contrast proxy notice explaining Graphology is traditional interpretation, not a scientifically validated diagnosis. | `viewsSmoke.test.tsx` |

**Remaining Limitations:** Letter-specific traits (`t-bar`, `i-dot`, loops, connecting strokes) remain manual-selection features when scanning a page.
