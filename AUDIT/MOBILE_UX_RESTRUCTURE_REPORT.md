# Mobile UX & Android Restructure Report

| Finding ID | Severity | File & Location | Fix Implemented | Tests |
|---|---|---|---|---|
| MOB-01 | P1 | `src/components/layout/AvMobileAppShell.tsx` | Restructured bottom navigation to native 5-tab dock: `Home`, `Kundli`, `Predictions`, `Dasha`, `More`. | `trackEOverhaulValidation.test.tsx` |
| MOB-02 | P0 | `src/styles.css` (`@media (max-width: 1023px)`) | Fixed dangling `.av-medini-header,` selector bug; clamped `.av-mobile-brand-title` (`max-width: 132px`); enforced `min-height: 44px` on back/nav tabs; suppressed duplicate desktop `h1` headings on mobile; added `.oj-table-wrapper` scroll containment. | `viewsSmoke.test.tsx` |
| MOB-03 | P1 | `src/components/onlinejyotish/OnlineJyotishPanchangView.tsx` | Wrapped unwrapped `<table className="oj-table">` blocks in `.oj-table-wrapper`. | `viewsSmoke.test.tsx` |
| MOB-04 | P0 | `android/app/src/main/java/com/avastrovibe/app/MainActivity.java`, `src/utils/androidBackHandler.ts`, `App.tsx`, `ModeRouter.tsx` | Implemented Capacitor/Android hardware back-button handler (`OnBackPressedCallback`) dismissing modals/dialogs first, popping view history, and minimizing (`moveTaskToBack(true)`) at root. | `androidBackNavigation.test.tsx` |
| MOB-05 | P1 | `src/modes/ModeRouter.tsx`, `src/App.tsx` | Added `ViewErrorBoundary` around `ModeRouter` `<React.Suspense>` and fixed `hashchange` stale closure via `navigateToRef`. | `modeRouter.test.tsx` |

**Remaining Limitations:** Physical Android device/emulator interactive testing was not executed in this headless environment.
