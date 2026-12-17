# Muhurta Shastra Validation Register

Status: initial source audit; not a blanket certification of every rule in the engine.

## Source hierarchy

1. **Rashtriya Panchang / India Meteorological Department, Positional astronomy explanation**
   - https://packolkata.imd.gov.in/panchang/en/explanation
   - Supports computational definitions: tithi from 12-degree Sun–Moon elongation intervals; nakshatra from 13°20′ lunar segments; yoga from summed nirayana Sun and Moon longitudes in 13°20′ segments; karana from 6-degree half-tithi intervals and the repeating/fixed karana sequence.
2. **Muhurta Cintamani, chapter 2 (Nakshatra Prakarana), VedicReader transcription**
   - https://jyotisha.vedicreader.com/s/shl?s=345ce21c530&sec=%E0%A4%B6%E0%A5%8D%E0%A4%B2%E0%A5%8B%E0%A4%95+%E0%A5%AA
   - Provides classical nakshatra classification and presiding-deity verse. Transcription of a 1907 Venkateshvara Press edition; exact edition/page should be retained when adding rule citations.
3. **Muhurta Cintamani, Samskara Prakarana, Karma Sakha**
   - https://karmasakha.com/texts/muhurta-chintamani
   - Examples include Simantonnayana (verse 5.8), Vidyarambha (verse 5.37), and Vastu worship (verse 13.3). They show that suitable tithi, weekday, nakshatra, month/season and actual lagna/planetary placements vary by ritual.
4. **Apastamba Grihya Sutra 2.13 (secondary accessible translation)**
   - https://ebooks.inflibnet.ac.in/icp05/chapter/sixteen-sa%E1%B9%83skaras-%E1%B9%A3o%E1%B8%8Dasasa%E1%B9%83skara%E1%B8%A5-part-2-vivaha%E1%B8%A5-and-antye%E1%B9%A3%E1%B9%ADi/
   - Marriage discussion refers to auspicious nakshatras and strength of Jupiter and Venus. It is not a complete modern algorithm.
5. **Ṣoḍaśa Saṁskāras, National Culture Fund**
   - https://ncf.nic.in/annual_reports/Shodasha_Samskaras_Full_Book.pdf
   - Documents lifecycle context and variations in timing/custom for rites such as Cūḍākaraṇa.

## Validation decisions

| Engine rule / feature | Source support | Implementation decision |
|---|---|---|
| Tithi boundaries | IMD/Rashtriya Panchang | Verify astronomy against reference Panchang; a noon sample is not the whole day. |
| Nakshatra boundaries | IMD/Rashtriya Panchang | Use nirayana Moon longitude and calculate ingress/egress times. |
| Yoga boundaries | IMD/Rashtriya Panchang | Use sum of nirayana Sun and Moon longitudes; verify transitions. |
| Karana / Vishti | IMD/Rashtriya Panchang | Use half-tithi boundaries and canonical karana sequence; never infer Bhadra from a simplistic tithi list. |
| Ritual-specific nakshatra/tithi/vara | Muhurta Cintamani, chapter 5 examples | Maintain per-purpose rules with verse-level source and variant notes; no single global list. |
| Lagna and house strength | Muhurta Cintamani examples | Evaluate actual candidate time; descriptive metadata alone is not an applied rule. |
| Guru/Shukra combustion | Traditional muhurta literature; ritual-specific | Do not apply globally; record which rite and tradition requires exclusion and calculate using declared convention/orb. |
| Rahu Kalam / Yamaganda / Gulika | Sunrise/sunset-based Panchanga convention | Compute from local sunrise/sunset and weekday; apply exclusions only where the selected rule requires them. |
| Tarabala / Chandrabala | Personal natal factors | Only include in Personal mode; disclose whose natal Moon is used. Confirm tara counting convention and exceptions by text/lineage. |
| Antyeshti | Lifecycle rite; not ordinary future electional muhurta | Keep outside living person's general/personal future-date finder. Provide post-death ritual guidance tied to actual event, local custom and qualified officiant. |
| Abujha / universal dates | Regional and tradition-dependent | Label as tradition-specific exceptions, not universal overrides of all doshas or ritual-specific restrictions. |

## Known limitations requiring further engineering

- Current findAuspiciousMuhurtas still creates a single midday chart per date. This cannot prove tithi, nakshatra, yoga or karana remain unchanged throughout a proposed time window.
- Current report may expose an Abhijit interval but does not yet search every minute/lagna candidate and apply all purpose-specific conditions.
- favLagnas and several rule-summary fields remain descriptive until a candidate-time chart actually checks them.
- Global bad-yoga/Vishti hard-exclusion policy needs purpose-specific source adjudication; texts do not support assuming every restriction applies identically to every activity.
- Separate muhurtaCalendar.ts implementation must be reconciled with the primary Finder before claiming internal consistency.
- No rule should be called verified until a reference corpus exists: date, location, local sunrise/sunset, tithi/nakshatra/yoga/karana transition instants, Rahu/Yama/Gulika intervals and selected muhurta outcomes from named Panchangs, with edition/region/method recorded.

## User-facing terminology

- **General / Common Muhurta:** location/date Panchanga rules only; no natal birth chart.
- **Personal / Janma Kundli Muhurta:** adds explicitly identified person's natal Moon-based Tarabala and Chandrabala. Current implementation is a partial personal filter, not a fully chart-specific muhurta.
- **Antyeshti / Post-death Ritual Guidance:** not a future muhurta for a living person; separate workflow after an actual death.


## Mandatory certification gate (effective immediately)

**Overall status: NOT SHASTRICALLY CERTIFIED.** This status must remain visible in developer documentation and must not be replaced by a positive certification label until every applicable gate below passes.

A purpose may be marked **Shastra-verified** only when all of the following evidence is recorded for that purpose:

1. **Rule-by-rule source concordance**
   - Every implemented positive rule, exclusion, exception, priority and override is listed separately.
   - Each rule links to a traceable primary-text passage: text name, chapter/prakarana, verse, edition/publication, page or folio, Sanskrit text, translation and interpretive note.
   - If editions or traditions disagree, record the variants and the selected tradition; do not silently merge them.
   - A source citation is not proof that an implementation array was transcribed correctly. Each code rule must map to its own evidence row.
   - Rules without adequate evidence remain explicitly **unverified** and must not create hard exclusions or claims of Shastric approval.

2. **Actual candidate-time Panchanga and Lagna**
   - Evaluate the entire candidate interval at transition-aware time points, not one midday chart for the date.
   - Calculate local sunrise/sunset for the selected coordinates and timezone.
   - Recalculate the actual Lagna and relevant houses/planetary strengths at each candidate time.
   - Resolve tithi, nakshatra, yoga and karana at the candidate instant, including exact ingress/egress boundaries and boundary precision.
   - Evaluate weekday, month/season, prohibited periods, tara/chandra bala (Personal mode only), and every purpose-specific rule only where its cited source requires it.
   - Split or reject a window when a required condition changes during the interval. Do not label an entire interval auspicious based only on its start, end or noon sample.

3. **Independent reference corpus**
   - Store reference cases with date, latitude/longitude, timezone, sunrise/sunset, calculation convention/ayanamsha, source Panchang name/edition/region, and the reference transition times.
   - Compare computed tithi, nakshatra, yoga, karana, Lagna and relevant intervals against the recorded references with declared tolerances.
   - Include boundary cases, different latitudes, daylight/timezone edge cases, and cases where a transition occurs inside a proposed window.
   - Explain disagreements between Panchangs or calculation conventions; do not hide them by widening tolerances.

4. **Automated regression and release gate**
   - Each evidence row must have a corresponding unit/integration test where computationally testable.
   - Tests must prove both positive and negative cases, including exact boundary behavior.
   - The Muhurta Finder and Calendar must use the same validated rule engine or pass parity tests.
   - CI must fail if a purpose is labelled verified while it has unresolved source rows, missing candidate-time checks, or missing reference cases.

## Purpose-by-purpose audit order

Audit each selectable purpose independently. Do not infer one purpose's rules from another purpose or from a generic "good Panchanga" list.

Initial queue from the current source registry:

- Pumsavana — source lead: Muhurta Cintamani 5.10; verify the exact edition and every implemented condition.
- Jatakarma — source lead: Muhurta Cintamani 5.11; verify the exact edition and every implemented condition.
- Annaprashana — exact verse/edition remains to be established; no Shastra-verified label until then.
- Vidyarambha — source lead: Muhurta Cintamani 5.37; verify the exact edition and every implemented condition.
- Upanayana — source lead: Muhurta Cintamani 5.39–5.40; record historical/contextual prescriptions without encoding discriminatory eligibility.
- Marriage — source lead: Muhurta Cintamani 6.94 supports assessment of relevant strengths, but is not by itself a complete date-selection rule set.
- Vadhu Pravesh — exact verse and textual variant remain unresolved; no Shastra-verified label until checked against a selected edition.
- Vastu and other selectable activities — add only after identifying the exact purpose metadata and source passages; do not treat this initial queue as exhaustive.

For each purpose, publish a compact audit record with these fields: purpose ID; source/edition; verse; Sanskrit; translation; rule statement; code location; calculation convention; candidate-time behavior; reference cases; tests; unresolved variants; reviewer; status.

## Status vocabulary

- **Unverified:** source or implementation mapping incomplete.
- **Source-checked:** passage inspected, but implementation and/or astronomical tests incomplete.
- **Calculation-verified:** implementation passes reference calculations, but full purpose-specific Shastra audit is incomplete.
- **Purpose-verified:** all source, candidate-time, reference-corpus and regression gates pass for that purpose.
- **Engine-certified:** every selectable purpose is Purpose-verified and Finder/Calendar parity passes.

The current engine remains **Unverified / partially source-checked**. Do not describe all AV Astro Muhurta results as fully Shastrically certified.


## First rule-level concordance pass (17 Dec 2026)

This is a source-to-code discrepancy record, **not a certification**. The accessible web transcriptions are useful for locating and comparing verses, but the final evidence record still needs a named printed edition/page checked against the Sanskrit. In particular, the Nithin Pālāl transcription states that its verse meanings are the editor's own; VedicPupil likewise cautions that its Sanskrit-based explanation may contain errors.

### Pumsavana — verses 5.8 and 5.10 (status: Unverified; cross-reference unresolved)

**Text inspected:** Muhūrtacintāmaṇi, Saṃskāraprakaraṇam 5.8 and 5.10. Sources:
- https://nithinpalal.com/granthalaya/jyotisha/muhurta-cintamani/5 (5.8 at lines 162–165; 5.10 at lines 173–177)
- https://karmasakha.com/texts/muhurta-chintamani

Verse 5.10 reads: *pūrvoditaiḥ puṃsavanaṃ vidheyaṃ māse tṛtīye tvatha viṣṇupūjā / māse’ṣṭame viṣṇuvidhātṛjīvairlagne śubhe mṛtyugṛhe ca śuddhe*. The passage explicitly places puṃsavana in the third month and refers back to previously stated conditions (*pūrvoditaiḥ*). It separately describes eighth-month Viṣṇu worship under Śravaṇa, Rohiṇī or Puṣya, with a favorable Lagna and clear eighth house.

Verse 5.8 gives a Simantonnayana rule: sixth/eighth month; Thursday, Sunday or Tuesday; Mṛgaśiras, Puṣya, Mūla, Śravaṇa, Punarvasu or Hasta, with an alternative fixed-star/Revatī clause; avoid rikta, Amāvasyā, Dvādaśī, Ṣaṣṭhī and Aṣṭamī; month-lord strength and specified benefic/malefic house placements. However, the precise antecedent of *pūrvoditaiḥ* in 5.10 must be checked in the selected printed commentary/edition before assuming that all of 5.8 is mechanically inherited by puṃsavana.

**Code comparison:** `PURPOSE_META.pumsavana` currently contains independent favored-tithi, avoided-tithi, nakṣatra and weekday arrays, plus Guru/Shukra-asta exclusion and a Lagna description. The registry note itself says that the preceding-factor cross-reference is unresolved. These arrays are not yet individually mapped to the Sanskrit clauses above; the source does not justify treating the current arrays as a verified transcription. Candidate-time Lagna/8th-house checks are also not demonstrated by this metadata.

**Decision:** retain status Unverified; do not add or strengthen hard exclusions from this passage until the cross-reference and exact edition are resolved. Record the third-month timing and the distinct eighth-month Viṣṇu-pūjā as separate ritual facts, not as interchangeable rules.

### Jātakarma — verse 5.11 (status: Unverified; partial textual concordance only)

**Text inspected:**  
*tajjātakarmādi śiśorvidheyaṃ parvākhyariktonatithau śubhe’hni / ekādaśe dvādaśake’pi ghasre mṛdudhruvakṣipracaroḍuṣu syāt.*

The verse says the child's Jātakarma and related birth rites are to be performed on a good day, on a tithi other than Parvan and Rikta; it also mentions the eleventh or twelfth day and the soft, fixed, swift or movable nakṣatras. Sources:
- https://nithinpalal.com/granthalaya/jyotisha/muhurta-cintamani/5 (5.11 at lines 179–183)
- https://vedicpupil.in/library/books/muhurta-chintamani/chapter-5/verse-11

**Code comparison:** `PURPOSE_META.jatakarma` currently supplies explicit favored and avoided tithi/nakṣatra/weekday lists. The verse does not itself enumerate those specific lists or name favored weekdays; it uses classifications (Parvan/Rikta, śubha day, mṛdu/dhruva/kṣipra/cara stars). A separate, source-backed classification mapping is required before treating the current arrays as verse-derived. The wording groups Jātakarma and related rites, so it must not be assumed that every grouped rite has identical timing in every tradition.

**Decision:** status remains Unverified. Preserve the textual categories as the evidence baseline; do not claim the existing arrays are fully validated.

### Vidyārambha — verse 5.37 (status: Unverified; direct array discrepancies found)

**Text inspected:**  
*gaṇeśaviṣṇuvāgramāḥ prapūjya pañcamābdake tithau śivārkadigdviṣaṭśaratrike ravāvudak / laghuśravo’nilāntyabhāditīśatakṣamitrabhe caronasattanau śiśorlipigrahaḥ satāṃ dine.*

The accessible explanation identifies: fifth year; tithis 11, 12, 10, 2, 6, 5, 3; Uttarāyaṇa; the light/quick group and Śravaṇa, Svātī, Revatī, Punarvasu, Ārdrā, Citrā and Anurādhā; a good non-movable Lagna; and a benefic weekday. Sources:
- https://vedicpupil.in/library/books/muhurta-chintamani/chapter-5/verse-37
- https://learning.astro-fusion.com/en/books/muhurta-chintamani/chapter/5/verse/37

**Code comparison:** `PURPOSE_META.vidyarambha` currently has `favTithis: [2, 3, 5, 7, 10, 11, 13]` and `favNakshatras: [0, 6, 7, 12, 13, 14, 21, 26]`. Against the accessible 5.37 explanation:
- The tithi list does not match: code includes 7 and 13, while the verse explanation lists 6 and 12.
- The nakṣatra list does not match: code includes Pushya and Hasta, while the verse explanation includes Ārdrā and Anurādhā.
- The source requires a non-movable good Lagna and a benefic weekday, but these are currently descriptive strings in the purpose metadata; the Finder has no demonstrated candidate-time enforcement for these conditions.
- The source specifies the fifth-year timing and Uttarāyaṇa, which must be represented as ritual eligibility/context and not confused with a daily Panchanga score.

**Decision:** confirmed source-to-code discrepancy. Keep Vidyārambha Unverified; do not mark it Shastra-verified. Correcting the arrays alone is insufficient: first verify the Sanskrit reading/number-words against the chosen printed edition, determine the precise nakṣatra-class interpretation, and implement/test the Lagna and Uttarāyaṇa conditions at each candidate instant. Do not silently broaden the list to make the current implementation appear to match.

### Audit outcome of this pass

- Pumsavana: Unverified — antecedent of *pūrvoditaiḥ* unresolved; current purpose arrays not clause-mapped.
- Jātakarma: Unverified — verse categories located; current enumerated arrays not justified directly by the verse.
- Vidyārambha: Unverified — direct tithi/nakṣatra discrepancies and missing applied candidate-Lagna condition identified.
- No engine rules were changed in this pass. This avoids replacing one unverified rule set with another based on an unverified transcription.


### Important correction and scope split — Akṣarārambha 5.37 vs Vidyārambha 5.38

The previous comparison used the UI/code label **“Vidyarambha / Akshararambha”** as though verse 5.37 alone covered both. That conflates two adjacent but distinct prescriptions and must be corrected in the audit model.

**Verse 5.37 is specifically lipigraha / Akṣarārambha (the child's first taking up of letters).** The Karma Sakha transcription gives:

*gaṇeśaviṣṇuvāgramāḥ prapūjya pañcamābdake tithau śivārkadigdviṣaṭśaratrike ravāvudak / laghuśravo’nilāntyabhāditīśatakṣamitrabhe caronasattanau śiśorlipigrahaḥ satāṃ dine.*

Its own word-number explanation yields tithis 11, 12, 10, 2, 6, 5, 3. It specifies the fifth year, Sun in the northern course, laghu stars plus Śravaṇa, Svātī, Revatī, Punarvasu, Citrā and Anurādhā, a good Lagna that is not movable (interpreted as fixed or dual), and a benefic's weekday. The separate laghu class must be expanded transparently: commonly Aśvinī, Puṣya and Hasta. Sources:
- https://karmasakha.com/texts/muhurta-chintamani (5.37 and editor's note)
- https://vedicpupil.in/library/books/muhurta-chintamani/chapter-5/verse-37 (independent transcription/explanation; its author explicitly warns that the explanation may be wrong)
- https://learning.astro-fusion.com/en/books/muhurta-chintamani/chapter/5/verse/37 (reports Joshi edition, print p.324, OCR-corrected; still a secondary web transcription, not a substitute for checking the printed page)

**Verse 5.38 is separately headed/treated as Vidyārambha (commencement of study).** Its text begins *mṛgāt karatraye śruty-arvi-mūla-punarvasutraye...* and has a distinct nakṣatra/weekday/lagna/benefic-placement prescription. The Astro-Fusion transcription reports Joshi edition, print p.324, OCR-corrected, and describes the Mṛga-traya, Kara-traya, Śruti, Aśvinī, Mūla, Punarvasu and Uttara-traya groups, Thursday/Friday with combustion caveat, and benefics in kendra/trikoṇa. A separate source summary also lists a broader set of stars and a variant clause. These details require direct printed-edition verification before encoding:
- https://learning.astro-fusion.com/en/books/muhurta-chintamani/chapter/5/verse/38
- https://www.livepanditji.com/blog/vidyarambh-aksharabhyasam-nakshatra-muhurta-chintamani/

**Code impact:** the current single `PURPOSE_META.vidyarambha` label and its one set of arrays do not distinguish first-letter initiation (5.37) from commencement of study (5.38). Its present favored tithis `[2, 3, 5, 7, 10, 11, 13]` and stars `[0, 6, 7, 12, 13, 14, 21, 26]` are not a faithful one-to-one encoding of the 5.37 transcription: tithi 7 and 13 appear without support in that verse, while 6 and 12 are omitted; the nakṣatra group also omits Ārdrā and Anurādhā and includes entries whose relationship to the verse's laghu/group wording must be resolved. In addition, the Lagna requirement is only descriptive, not proven to be evaluated at each candidate instant. This is a confirmed mismatch, not permission to patch the array by guesswork.

**Required engineering decision:** split the purposes (or model separate, explicitly named rule profiles) into:
- `akshararambha` — first letters / lipigraha, source lead 5.37;
- `vidyarambha` — commencement of learning/study, source lead 5.38.

Do not silently migrate existing users' saved purpose IDs or results. Add migration/compatibility behavior only after checking all UI, storage, analytics and test references. Do not apply 5.37's tithis/stars to 5.38 or vice versa. Both remain **Unverified** until the full printed edition, Sanskrit parsing, actual candidate-time Lagna/benefic placements, Uttarāyaṇa handling, reference cases and tests are complete.

**Correction to earlier audit wording:** the previous section's statement that 5.37 is simply “Vidyarambha” should be read as “Akṣarārambha / lipigraha”; Vidyārambha has its own adjacent verse 5.38. The source-to-code discrepancy remains, but the two ritual purposes must be audited separately.
