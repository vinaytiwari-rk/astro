# Mobile & Device Test Matrix

| Viewport / Target | Verification Method | Status | Key Observations |
|---|---|---|---|
| **320px / 360px / 375px / 390px / 430px** | CSS media query audit (`src/styles.css`) + `viewsSmoke.test.tsx` + `trackEOverhaulValidation.test.tsx` | **VERIFIED (Code/SSR)** | `.av-mobile-brand-title` clamped (`132px`); `.oj-table-wrapper` prevents horizontal page overflow; `.av-medini-core-tabbar` sticky & horizontally scrollable (`top: 56px`); `.av-vastu-tabbar` horizontally scrollable; `minmax(min(100%, 300px), 1fr)` in Vastu. |
| **Bottom Navigation (`Home, Kundli, Predictions, Dasha, More`)** | `AvMobileAppShell.tsx` + `trackEOverhaulValidation.test.tsx` (EN & HI) | **VERIFIED (Unit/SSR)** | All 5 tabs render in EN & HI with `min-height: 44px` touch targets. |
| **Android Hardware Back Button** | `MainActivity.java` (`OnBackPressedCallback`) + `androidBackHandler.ts` + `androidBackNavigation.test.tsx` (`3/3`) | **VERIFIED (Unit + Native Bridge)** | Dismisses modals/dialogs first, pops view history / exits standalone Medini/Vastu to selector, and calls `moveTaskToBack(true)` at root. |
| **Physical Android Device / Emulator** | Not available in headless environment | **NOT EXECUTED** | Requires local Android emulator or physical device run before APK release. |
