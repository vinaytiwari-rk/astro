# Remaining P0/P1 Gaps (Post-Remediation Verification)

No unfixed P0 blockers remain in the verified calculation or provenance pipelines. The following P1/P2 items remain explicitly open and documented:

1. **Medini Event Backtester Discriminative Power (Honest Empirical Finding):**
   - `runMediniHistoricalBacktest({ maxEvents: 20, cutoffYear: 2000 })` produces `TP = 19, FP = 8, FN = 1, TN = 0` (`precision = 0.7037`, `recall = 0.95`, `specificity = 0`, `FPR = 1.0`, `balancedAccuracy = 0.475`).
   - Because `evaluateMundaneChartDiagnostics` triggers at least 1 broad rule on every non-event control date as well, single-rule triggering has zero specificity on its own. Multi-factor conjunction/eclipse-only filtering is required before claiming statistical skill.
2. **Surya Siddhanta vs. Drik Siddhanta (`navVarshCabinetEngine.ts`):**
   - Marked **PARTIALLY VERIFIED (Explicitly Disclosed)**: `surya_siddhanta` uses the Drik (VSOP87) ephemeris and displays an explicit disclosure (`traditionNoteEn/Hi`) rather than distinct Surya Siddhanta mean-motion constants.
3. **Physical Android Device / Emulator Visual Testing:**
   - Not executed in this headless environment; mobile viewport behavior (`320px`, `360px`, `390px`, `430px`) is verified via CSS/SSR/Vitest tests rather than live device screenshots.
4. **Palmistry & Graphology Real-Photo Corpus:**
   - Verified on synthetic canvas patterns and code-level threshold inspection; multi-lighting real-hand / real-handwriting photograph benchmarking requires consented user samples on a visual/device harness.
5. **Classical Yoga KB Coverage (`310` unimplemented entries, `497` unsupported PL7 rules):**
   - Intentionally fail-closed; no fabricated detectors.
