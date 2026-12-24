# Android Device Verification Report

- **Environment Check (`adb devices`):** `adb` is not installed and **no physical Android device or emulator is attached** in this headless Windows environment.
- **What Is Verified (Code / Unit / Build):**
  - `MainActivity.java` `OnBackPressedCallback` + `window.__avHandleAndroidBack()` bridge (`androidBackNavigation.test.tsx`: `3/3` passed).
  - `AvMobileAppShell.tsx` 5-tab bottom nav (`Home`, `Kundli`, `Predictions`, `Dasha`, `More`) & EN/HI parity (`trackEOverhaulValidation.test.tsx`: `2/2` passed).
  - `android/gradle.properties` (`AV_VERSION_CODE=87`, `AV_VERSION_NAME=2.24.25`), `android/variables.gradle` (`minSdk=24`, `targetSdk=36`), `capacitor.config.ts` (`allowMixedContent: false`).
- **What Requires Physical Device / Emulator Sign-Off:**
  - Interactive touch-scroll & sticky header behavior on Medini (`320px–430px`), Vastu floor-plan touch placement & `DeviceOrientationEvent` compass, live camera Palm & Handwriting capture, and hardware back-button minimization on Android 14/15/16.
