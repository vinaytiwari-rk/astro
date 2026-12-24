# Vastu Classical Mapping Validation Report

- **81-Pada Mandala (`src/vastu/VastuPurushaMandala81.tsx`):**
  - `build81PadaGrid()` verified across all `81` cells (`row 0..8, col 0..8`, unique `padaNumber 1..81`):
    - `9` Brahmasthan cells (`rows 3..5, cols 3..5`).
    - `32` Outer 32 Pada cells mapped to `PADA_32_DATA` (`N1..N8`, `E1..E8`, `S1..S8`, `W1..W8`).
    - `40` Inner Devata / transition cells.
- **Floor-Plan Coordinate Mapper (`src/vastu/VastuFloorPlanMapper.tsx`):**
  - `mapFloorPlanPointToZone()` verified on North (`0.5, 0.1 -> N`), East (`0.9, 0.5 -> E`), South (`0.5, 0.9 -> S`), West (`0.1, 0.5 -> W`), with per-marker delete (`×`) and North° rotation (`0–359°`).
- **Property Score & Dynamic Transits (`src/vastu/astroVastuEngine.ts`):**
  - Ideal configuration (`NE` entrance, `SE` kitchen, `NW` toilet, `SW` master, `NE` pooja, `WSW` study, `SW` safe, no Vedha) scores `100` (`Excellent`); `scoreBreakdown` sums identically to final clamped score.
  - `computeDynamicPropertyTransits()` produces year-specific sidereal Jupiter/Saturn windows (`2025 != 2028`).
