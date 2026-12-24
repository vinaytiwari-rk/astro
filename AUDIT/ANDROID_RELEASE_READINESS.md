# AV Astro Vibe — Final Android Release Readiness Report

**Repository:** `vinaytiwari-rk/astro`  
**Branch:** `main`  
**Baseline Audited:** `be638b458a2d5362a2b34a8287b0e5ec2a5660ca` (Phase 5 Complete)  
**APK Publishing Status:** **ON HOLD** (No version/build-code change, no APK built/signed, no tags or GitHub Releases created)

---

## 1. Capacitor / Android Hardware Back-Button Implementation

1. **Native Dispatcher (`android/app/src/main/java/com/avastrovibe/app/MainActivity.java`):**
   - Registered `OnBackPressedCallback(true)` on `getOnBackPressedDispatcher()` in `MainActivity.onCreate()`.
   - Evaluates `window.__avHandleAndroidBack()` in `Bridge.getWebView()`.
   - When the web layer returns `"handled"`, native back navigation is consumed cleanly; when it returns `"exit"`, `moveTaskToBack(true)` minimizes the app at the root screen without destroying WebView state.
2. **Web Back-Resolution Layer (`src/utils/androidBackHandler.ts`, `src/App.tsx`, `src/modes/ModeRouter.tsx`):**
   - **Priority 1 (Modals & Overlays):** Dismisses open `CommandPalette`, `UpdateModal`, `BugReport`, `BackupRestore`, `BirthEditor`, `Settings`, `KundaliBooklet`, `ClassicalModal`, `MobileNavDrawer`, or any open `[role="dialog"]` / `.av-modal-backdrop` via `Escape` before navigating.
   - **Priority 2 (App Navigation History):** Pops `viewHistoryRef.current` via `handleGoBack()` when history exists or `currentView !== 'home'`, or returns to `'selector'` from standalone `MediniApp` / `AstroVastuApp`.
   - **Priority 3 (Root Screen):** Returns `'exit'` at root `'home'` or `'selector'` when no overlays or history remain.
3. **Regression Tests (`src/astro/__tests__/androidBackNavigation.test.tsx`):**
   - `3/3` tests passing for modal/dialog dismissal priority, history back-stepping, standalone mode return, and root exit.

---

## 2. Android Navigation, Deep Links, Lifecycle & WebView Compatibility

- **Hash Routing & Deep Links:** `ModeRouter.tsx` and `App.tsx` synchronize `#mode-selector`, `#medini/...`, `#vastu/...`, and personal workstation view hashes via `hashchange` (using `navigateToRef` to avoid stale closures).
- **Lifecycle & Edge-to-Edge WebView (`MainActivity.java`):**
  - `android:launchMode="singleTask"` in `AndroidManifest.xml`.
  - `WindowCompat.setDecorFitsSystemWindows(getWindow(), true)`, light status/navigation bar appearance (`#FFF7EB` / `#FFFDF8`), and `WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()` safe-area padding for Android 15/16 devices.
  - Native `@JavascriptInterface` bridges: `AndroidPrintBridge`, `AndroidAppUpdater` (with HTTPS-only `ALLOWED_UPDATE_HOSTS`), and `AndroidAppShareBridge` (via `FileProvider` `${applicationId}.fileprovider`).

---

## 3. Signing Configuration, GitHub Secrets & APK Workflow Audit

- **Gradle Signing (`android/app/build.gradle`):**
  - `signingConfigs.release` reads `AV_KEYSTORE_PATH`, `AV_KEYSTORE_PASS`, `AV_KEY_ALIAS`, and `AV_KEY_PASS`.
  - Release builds explicitly abort with `GradleException` if `AV_KEYSTORE_PATH` is missing or invalid (debug signing fallback is disabled for release builds).
- **Workflow (`.github/workflows/android-apk.yml`):**
  - Triggered **only** via `workflow_dispatch:` (automatic `push: branches: [main]` trigger remains removed).
  - Decodes `secrets.AV_KEYSTORE_BASE64` to `android/app/av-release.jks`, runs `./gradlew assembleRelease --no-daemon --stacktrace`, uploads artifact, and creates/updates the GitHub Release only when manually dispatched.

---

## 4. Application ID, Version & SDK Audit

- **Application ID (`android/app/build.gradle`, `capacitor.config.ts`):** `com.avastrovibe.app`
- **Version Name (`android/gradle.properties`, `package.json`):** `2.24.25` (unchanged)
- **Version Code (`android/gradle.properties`):** `87` (unchanged)
- **SDK Levels (`android/variables.gradle`):** `minSdkVersion = 24`, `compileSdkVersion = 36`, `targetSdkVersion = 36`

---

## 5. Permissions & Production API Configuration

- **Manifest Permissions (`android/app/src/main/AndroidManifest.xml`):** `INTERNET`, `CAMERA` (for live palm scanner), `REQUEST_INSTALL_PACKAGES` (for verified in-app APK updater), `android:allowBackup="false"`.
- **WebView Security (`capacitor.config.ts`):** `allowMixedContent: false` (HTTPS enforced).
- **Production Manifest & Update Hosts (`src/utils/appUpdater.ts`, `MainActivity.java`):** Update checks use `APP_MANIFEST_URL` over HTTPS with 8s/10s `AbortController` timeouts, and APK downloads are restricted to `github.com`, `objects.githubusercontent.com`, `release-assets.githubusercontent.com`, `*.githubusercontent.com`, and `astrovibeav.vercel.app`.

---

## 6. Final Validation Results

- **Oxlint (`npm run lint`):** `0` errors (`1256` warnings across `585` files, exit code `0`).
- **TypeScript (`npx tsc --noEmit`) & Production Build (`npm run build`):** `0` errors (`2542` modules transformed, exit code `0`).
- **Complete Vitest Suite (`npx vitest run --testTimeout=30000`):** `110` test files passed, `663/663` tests passed (`212.51s`, exit code `0`).

---

## 7. Release Readiness Decision

**ANDROID RELEASE READINESS: APPROVED FOR FINAL RELEASE EXECUTION (WAITING FOR EXPLICIT USER APPROVAL).**  
No version bump, APK build/signing, tag, or GitHub Release has been executed.
