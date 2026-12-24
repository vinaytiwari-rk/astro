# Vastu Shastra & Astro-Vastu — Technical & Classical Audit

**Scope:** `src/vastu/` (`AstroVastuApp.tsx`, `astroVastuEngine.ts`, `VastuChakraSvg.tsx`, `vastuGuidesCatalog.ts`, `vastuGalleryStore.ts`, `astroVastu.test.tsx`), `api/vastu/admin.js`.

---

## 1. Verified Capabilities

- **16-Zone Vastu Chakra (`astroVastuEngine.ts`, `VastuChakraSvg.tsx`)**: Genuine `22.5°` sector geometry (`VASTU_16_ZONES`) mapping Devta, Panchabhuta Element, Ruling Planet, Sign/House focus, interactive SVG zone selection, rotating compass needle (`facingDegrees`), and natal-chart dosha highlights.
- **8-Direction House Facing (`HOUSE_FACING_GUIDES`, `evaluateHouseFacing`)**: Normalizes `0°–359°` input into 8 cardinal/intercardinal directions and 16 sub-zones.
- **32 Dwara Pada (`PADA_32_DATA`, `evaluateDwaraPada32`)**: Evaluates all 32 perimeter entrance padas (`N1–N8`, `E1–E8`, `S1–S8`, `W1–W8`) with deity, auspiciousness verdict, and non-demolition remedies.
- **Ayadi Shad-Varga (`computeAyadiShadVarga`)**: Genuine mathematical calculation of `Aya`, `Vyaya`, `Yoni`, `Vara`, `Nakshatra`, and `Tithi` from `lengthFt * widthFt`.
- **Astro-Vastu Birth-Chart Integration (`AstroVastuApp.tsx`, `astroVastuEngine.ts`)**:
  - Loads active profile from `externalChart` or `localStorage` (`jyotish_hora_profiles_v1` / `jyotish_hora_active_id_v1`) via `calculateChart`.
  - `auditPropertyVastu(propertyInput, activeChart)` scores the property (`20–100`) and cross-references afflicted natal planets (houses `[6, 8, 12]`, `Debilitated`, `isCombust`, `shadbala < 0.85`) against stressed directional zones.
  - `evaluateBirthChartPropertyVastu(activeChart)` inspects 4th house/lord, Chaturthamsha (`D-4`), Mars (`Bhumi Karaka`), 8-planet-to-zone priority diagnostics, and active Vimshottari Mahadasha/Antardasha zone activation.
- **Supporting Evaluators**: `evaluateBhumiPariksha`, `evaluateDwaraVedha`, `evaluateVastuMuhurtaAndKhat`, `evaluateRashiVastuAlignment`, `evaluateHomeInteriorVastu`, `ROOM_DIRECTION_CHEAT_SHEET` (15×9 matrix), `VASTU_GUIDES_CATALOG` (34 guides), and `api/vastu/admin.js` (timing-safe admin auth via `crypto.timingSafeEqual`).

---

## 2. Identified Gaps (Vastu)

| ID | Priority | File & Symbol | Issue |
|---|---|---|---|
| VAS-01 | **P1** | `src/vastu/AstroVastuApp.tsx:553,743-747` | **No Interactive Vastu Purusha Mandala / 81-Pada Grid**: Displays only a static image (`vastu-purush-9-zone.jpg`) and descriptive text for `1×1` to `14×14` Mandalas; no computed 9×9 (81-Pada) or 8×8 (64-Pada) coordinate grid or limb/organ overlay. |
| VAS-02 | **P1** | `src/vastu/AstroVastuApp.tsx` | **No Floor-Plan Polygon/Coordinate Input or Device Compass**: Relies on dropdowns per room (`propertyInput`) and a manual `0°–359°` slider; no 2D floor-plan upload/canvas, room centroid-to-zone math, or `DeviceOrientationEvent` magnetic/true-north calibration. |
| VAS-03 | **P2** | `src/vastu/astroVastuEngine.ts:1489-1502` (`LAGNA_2027_TIMING`) | `evaluateBirthChartPropertyVastu` uses a hardcoded 12-Lagna lookup table for H1 2027 Jupiter/Saturn transits instead of computing live transit windows for the current/selected year. |
| VAS-04 | **P3** | `src/vastu/AstroVastuApp.tsx` | When `localStorage` has no saved profile, it silently falls back to `FALLBACK_BIRTH_INPUT` (`1990-05-15`, New Delhi) without a prominent UI banner indicating a demo chart is active. |
