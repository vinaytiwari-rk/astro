# Remaining Limitations & Known Risks

1. **Physical Android Device Validation:** Not performed in this headless environment; APK build/signing/publishing remains on hold at `2.24.25` / build code `87`.
2. **Medini:**
   - Solar eclipse `durationMinutes` remains `null` in `mediniCalculationEngine.ts`.
   - `navVarshCabinetEngine.ts` `surya_siddhanta` mode uses Drik (VSOP87) ephemeris (explicitly disclosed in `traditionNoteEn/Hi`).
   - Regional seasonal blocks in `mediniSectorForecasts.ts` remain contextual baselines (tagged via `provenanceNote`).
3. **Vastu:**
   - Floor-plan mapper (`VastuFloorPlanMapper.tsx`) uses manual coordinate placement rather than automatic room detection.
   - `DeviceOrientationEvent` compass reads Magnetic North when available; True North requires local declination.
4. **Palmistry & Graphology:**
   - Palmistry CV uses crease-verified anatomical search bands rather than a 21-point hand landmark model; 2D mount scores are luminance/texture proxies.
   - Graphology letter-level traits (`t-bar`, `i-dot`, loops, connecting strokes) remain manual-selection features; `pressure` from photos is explicitly marked as an ink-contrast proxy.
5. **Classical Yoga KB:**
   - `310` of `340` KB entries lack runtime detectors (`32` Nabhasa handled in `classicalNabhasaYogas.ts`); `484` of `1,001` PL7 Yoga rules remain fail-closed (`evalStatus: 'unsupported'`).
