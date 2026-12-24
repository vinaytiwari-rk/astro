# Vastu Shastra / Astro-Vastu — Audit & Remediation Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| VAS-01 | P0 | `src/vastu/astroVastuEngine.ts` (`LAGNA_2027_TIMING`) | Replaced hardcoded 2027 timing table with `computeDynamicPropertyTransits(h4Idx, targetYear)` scanning actual sidereal Jupiter & Saturn positions for any year. | `masterAuditRemediation.test.ts` |
| VAS-02 | P1 | `src/vastu/VastuPurushaMandala81.tsx`, `AstroVastuApp.tsx` | Replaced static `./vastu-yantras/vastu-purush-9-zone.jpg` with interactive 9×9 (`81-Pada` Paramashayika) grid mapped to Brahmasthan, inner Devatas & `PADA_32_DATA`. | `masterAuditRemediation.test.ts` |
| VAS-03 | P1 | `src/vastu/VastuFloorPlanMapper.tsx`, `AstroVastuApp.tsx` | Implemented optional floor-plan upload, North rotation (`0–359°`), click-to-map room markers (`mapFloorPlanPointToZone`), and `localStorage` persistence. | `masterAuditRemediation.test.ts` |
| VAS-04 | P1 | `src/vastu/astroVastuEngine.ts` | Wired `studyOrDeskZone` & `cashSafeZone`, fixed stale `grade` before chart loop, and added `scoreBreakdown` + `formulaNoteEn/Hi`. | `phase4Validation.test.ts`, `masterAuditRemediation.test.ts` |
| VAS-05 | P1 | `src/vastu/AstroVastuApp.tsx` | Added explicit demonstration-chart warning banner (`isUsingDemoFallback`) and `DeviceOrientationEvent` compass reader with magnetic-vs-true-north notice & manual fallback. | `astroVastu.test.tsx` |

**Remaining Limitations:** Floor-plan mapper uses manual coordinate placement (no automatic room recognition); magnetic declination offset requires local reference.
