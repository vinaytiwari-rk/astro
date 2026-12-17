# AV Astro Vibe — Muhurta v2.24.6 Consolidated Audit

**Working branch:** `muhurta/v2.24.6-consolidated`  
**Baseline:** `main` at `2d1d211626439e465a285426c91b7afb07325a3f` (package version `2.24.6`)  
**Audit status:** IN PROGRESS — NOT SHASTRA-CERTIFIED  
**Release rule:** Do not publish v2.24.6 as the completed Muhurta release until production implementation, tests, signed APK and release asset have all been verified.

## 1. Scope inventory

The primary Finder currently exposes 44 purpose IDs:

### Sanskara and family
`garbhadhana`, `pumsavana`, `simantonnayana`, `jatakarma`, `namkaran`, `nishkramana`, `annaprashana`, `mundan`, `karnavedha`, `vidyarambha`, `upanayana`, `vedarambha`, `keshanta`, `samavartana`, `marriage`, `antyeshti`, `sagaai`, `vadhu_pravesh`.

### Vastu and property
`bhoomi_pujan`, `kupa_khanan`, `dwar_sthapana`, `griha_pravesh`, `dev_pratishtha`, `property`.

### Business, finance and assets
`business`, `company_registration`, `bahikhata`, `investment`, `karz_mukti`, `vehicle`, `suvarna_ratna`.

### Governance, politics and elections
`election_nomination`, `oath_taking`, `campaign_yatra`.

### Entertainment, cinema and digital media
`film_mahurat`, `media_tech_launch`.

### Career, education and travel
`job_joining`, `kala_arambha`, `travel`.

### Agriculture and health
`agriculture_plowing`, `agriculture_harvest`, `surgery`, `medicine_start`.

**Important modelling decisions to audit:** `antyeshti` is a post-death ritual workflow, not a routine future electional date finder for a living user. `akshararambha` is not currently a separate purpose ID even though the UI label combines Akṣarārambha/Vidyārambha; verses 5.37 and 5.38 need separate profiles if both are supported. Cradle ceremony may also require a separate purpose rather than being folded into Niṣkramaṇa.

## 2. Existing calculation paths found

| Path | Current responsibility | Baseline issue |
|---|---|---|
| `src/astro/muhurtaFinder.ts` | Primary 43-purpose Finder; per-purpose metadata and date scoring | Metadata includes unverified lists; some Lagna/planet conditions are descriptive; daily scoring is not a full transition-aware candidate-window evaluator. |
| `src/astro/muhurtaCalendar.ts` | Separate 6-purpose Calendar (`marriage`, `griha_pravesh`, `business`, `travel`, `medical`, `education`) | Independent generic good-star/weekday/tithi scoring; samples a single 11:30 UTC chart per date; not equivalent to the primary Finder. |
| `src/astro/muhurtaConstraintSolver.ts` | Separate multi-constraint 90-day solver | Fixed local-hour slots and a narrower set of Panchanga/Tara/Chandra checks; no proof of full sunrise-to-sunset candidate-time or exact Lagna evaluation. |

Other consumers include `MuhurtaPrashnaView.tsx`, `ToolsSuiteView.tsx`, `MuhurtaResearchCentreView.tsx`, `ProResearchLabPanel.tsx` and `research/muhurtaResearchEngine.ts`. UI and research consumers must be migrated without breaking their contracts.

## 3. Source coverage baseline

At baseline, `src/astro/muhurtaSourceRegistry.ts` contains purpose-specific entries for only:
`nishkramana`, `mundan`, `pumsavana`, `jatakarma`, `annaprashana`, `vidyarambha`, `upanayana`, `marriage`, `vadhu_pravesh`.

This is not complete coverage for the 43 selectable purposes. A source reference alone is not proof of a rule. Each hard filter must map to a traceable passage and interpretation. Evidence must record text, chapter/prakaraṇa, verse, named edition/publication, page/folio, Sanskrit, translation, tradition/variant, code rule ID and tests. If a page or edition cannot be confirmed, record that gap rather than fabricate it.

Existing detailed discrepancies are recorded in `docs/MUHURTA_SHASTRA_VALIDATION.md`. They include Sīmantonnayana/Puṃsavana, Jātakarma/Nāmakaraṇa, Annaprāśana, Niṣkramaṇa, Cūḍākaraṇa, Akṣarārambha/Vidyārambha and Upanayana. Those records remain source-audit findings, not production corrections or certification.

## 4. Consolidated target architecture

1. **Canonical purpose catalogue:** one canonical purpose ID and metadata contract shared by Finder, Calendar, Solver, UI, exports and tests.
2. **Rule provenance:** every rule is a typed record with source/edition/verse/page, tradition, interpretation, applicability and evidence status. Unverified rules cannot silently become hard exclusions.
3. **Astronomical interval engine:** local sunrise/sunset and timezone-aware date boundaries; transition-aware tithi, nakṣatra, yoga and karaṇa boundaries; local vara; Rahu/Yamaganda/Gulika and other intervals where applicable.
4. **Candidate-time evaluator:** evaluate every relevant condition at the actual candidate instant, including Lagna, Navāṃśa, houses and declared planetary-strength rules. Split a window whenever a required condition changes.
5. **Purpose policy layer:** only apply a condition when the selected purpose's cited rule requires it. Personal Tara/Chandra Bala must be an explicit optional personal mode and identify the natal chart used.
6. **Unified outputs:** Finder, Calendar and Constraint Solver consume the same evaluator and return the same explanation/provenance model. Calendar views aggregate canonical windows; they do not calculate a second answer.
7. **Bilingual presentation:** user-facing reason codes map to centralized English/Hindi strings; no hard-coded language-specific calculation messages.
8. **Validation corpus:** reference cases record date, coordinates, timezone, ayanāṃśa/convention, sunrise/sunset, source Panchāṅga edition/region and transition instants. Include boundary and cross-latitude cases.
9. **Release gate:** tests must fail on missing purpose rules, missing provenance, Finder/Calendar/Solver parity drift, untranslated reason codes, or unverified rules represented as certified.

## 5. Required test matrix

- Astronomy: tithi, nakṣatra, yoga and karaṇa ingress/egress; exact boundary before/at/after; sunrise/sunset and timezone/date rollover.
- Local periods: vara, Rahu Kalam, Yamaganda, Gulika and Abhijit from the actual local day, not a fixed UTC probe.
- Candidate chart: Lagna changes, Navāṃśa changes, house occupancy and planet-strength rule boundaries.
- Purpose rules: positive, negative, exception and variant-specific cases for every supported purpose.
- Personal mode: Tara/Chandra Bala only when explicitly enabled; no natal factors in General mode.
- Integration: identical canonical windows/reasons from Finder, Calendar and Solver for equivalent query inputs.
- UI/i18n: every purpose visible under the right category; Hindi/English parity; no untranslated reason IDs.
- Android: web build, type-check, lint, all tests, Capacitor sync, signed release APK, install/signature verification and release asset checksum.

## 6. Execution sequence for this consolidated release

- [x] Confirm the repository baseline and package version is 2.24.6.
- [x] Create isolated working branch `muhurta/v2.24.6-consolidated`.
- [x] Inventory all selectable primary Finder purpose IDs and all three existing calculation paths.
- [x] Record baseline source-registry coverage and consumer/test discovery.
- [ ] Build a complete purpose-by-purpose source/evidence matrix for every selectable purpose.
- [ ] Inspect and design a backward-compatible canonical shared engine and candidate-window contract.
- [ ] Implement transition-aware local-day candidate generation and candidate-time evaluation.
- [ ] Migrate Finder, Calendar and Constraint Solver to the shared engine; remove duplicate scoring logic only after parity tests.
- [ ] Correct purpose-specific rules only where the selected source/edition supports the correction; keep variant-dependent rules explicit.
- [ ] Audit mobile/web UI and centralize bilingual explanations.
- [ ] Add reference corpus, rule tests, boundary tests, integration/parity tests and UI tests.
- [ ] Run full CI and fix all regressions.
- [ ] Build and verify signed Android APK and publish the final v2.24.6 release.

## 7. Release integrity

The previous v2.24.5 APK and any v2.24.6 version-bump-only build are not evidence of this completed work. Do not overwrite or describe an existing release asset as the final consolidated update until the functional changes have passed the complete release gate. If GitHub already has a v2.24.6 tag/asset, inspect it and preserve provenance; the final asset must be traceable to the final tested commit.
