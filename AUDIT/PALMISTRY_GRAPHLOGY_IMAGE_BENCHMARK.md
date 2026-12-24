# Palmistry & Graphology Image Benchmark Report

- **Palmistry CV (`src/astro/palmScannerCv.ts`):**
  - Synthetic blank/white-paper rejection verified (`palmScanner.test.ts`: `isUsable: false`, `lines: []`, `mounts: []`).
  - Left/Right hand mirroring verified (`palmScanner.test.ts`).
  - `traceZoneCurve()` emits `points: []` (`confidence: 0`, `featureStatus: 'unavailable'`) when `observedRatio < 0.35 || meanEnergy < 3.8`, eliminating fabricated template overlays.
  - Real-photo multi-lighting / human-annotated corpus (`TP/FP/FN` across real photographs) is **not yet executed** in this headless Node environment and remains required before claiming real-world CV accuracy percentages.
- **Graphology CV (`src/astro/graphologyCv.ts`):**
  - Blank-page / dark-frame rejection (`isUsable: false`, `measuredFeatures: []`), aspect-preserving `fitContain`, Laplacian `blurScore`, `lineCount`, and `pressureIsProxy: true` verified.
  - Multi-pen / multi-paper real-photo benchmark corpus remains pending browser/device visual harness execution.
