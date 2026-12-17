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


## Second source-to-code pass — printed chapter scan and adjacent rites (17 Dec 2026)

### Source hierarchy refinement

A university-hosted scan of the complete *Muhurta Cintamani*, Saṃskāra Prakaraṇa, 5th chapter is now included as a higher-value collation witness:
- https://www.csu-guruvayoor.edu.in/studymaterial/jyothisha/MUHURTACHINTAMANI-5TH%20CHAPTER_s1.pdf
- PDF page 21 (zero-based page index 20; printed folio/page number is not clearly legible in the extracted scan), lines 182–200 in the accessible text extraction contain verses 5.37–5.40 and their Hindi explanatory prose.
- The scan's publisher/edition metadata is not visible in the accessible page extraction. Therefore this is a scan witness, not yet a fully identified critical/printed edition. Record it as such; do not invent publisher, year or page number.

A catalog record identifies a separate 2004 Hindi/Sanskrit edition edited by Chandika Prasad Awasthi, Tejkumar Book Depot, 242 pages. It is a useful candidate for edition-level collation, but it has not yet been checked line-by-line against the scan: https://www.ndl.iitkgp.ac.in/ch_document/e_bharatisampat/e_bharatisampat/njy3ndu3mtkymzgymdix

### Akṣarārambha — 5.37 (status: Source-checked at scan/transcription level; not implementation-verified)

The university scan's explanatory prose for 5.37 explicitly states:
- fifth year of the child;
- Uttarāyaṇa;
- Aśvinī, Hasta, Puṣya, Śravaṇa, Svātī, Revatī, Punarvasu, Ārdrā, Citrā and Anurādhā;
- tithis 11, 12, 10, 2, 6, 5, 3;
- exclude movable Lagna; use another sign/Lagna with benefic influence/strength;
- benefic weekday;
- worship of Gaṇeśa, Viṣṇu, Sarasvatī and Lakṣmī before the child's letter practice.

This resolves the laghu-star expansion for this scan's commentary: the full ten-star list is explicit. It also supports the earlier finding that the current `vidyarambha` array is not a valid 5.37 transcription. However, it does not authorize changing the combined code purpose until the 5.37/5.38 purpose split is safely designed and existing stored IDs are handled.

### Vidyārambha — 5.38 (status: Source-checked at scan/transcription level; not implementation-verified)

The same scan's explanatory prose gives the main star list:
Mṛgaśira, Ārdrā, Punarvasu, Hasta, Citrā, Svātī, Śravaṇa, Dhaniṣṭhā, Śatabhiṣā, Aśvinī, Mūla, the three Pūrvā stars, Puṣya and Āśleṣā. It then explicitly records a variant/alternative view of some teachers: Uttarā-traya, Rohiṇī, Revatī and Anurādhā are also auspicious.

It specifies weekdays Ravi, Guru, Budha and Śukra (Sunday, Thursday, Wednesday, Friday); tithis 6, 5, 3, 11, 12, 10 and 2; and benefics in Kendra and Trikoṇa. Unlike 5.37, the 5.38 commentary does not state the fifth-year condition or Uttarāyaṇa condition. These must not be copied from Akṣarārambha.

**Variant handling:** VedicPupil's verse explanation interprets *gurudvaye* as Pushya and Ashlesha but itself flags the inference; Astro-Fusion's Hindi transcription/translation gives a different compressed reading; the university scan commentary explicitly gives Pushya and Ashlesha and separately marks the additional Uttara-traya/Rohini/Revati/Anuradha group as some teachers' view. The engine must store the main list and optional tradition-specific variant separately, with a selected tradition setting; it must not silently union every variant into one universal list.
References:
- https://www.csu-guruvayoor.edu.in/studymaterial/jyothisha/MUHURTACHINTAMANI-5TH%20CHAPTER_s1.pdf (page 21, 5.38)
- https://vedicpupil.in/library/books/muhurta-chintamani/chapter-5/verse-38
- https://learning.astro-fusion.com/en/books/muhurta-chintamani/chapter/5/verse/38

### Jātakarma and Nāmakaraṇa — 5.11 (status: Source-checked at scan/commentary level; not implementation-verified)

The scan commentary explains that both rites are performed on the 11th or 12th day after birth; avoid Rikta tithis and Parvan days; choose a benefic weekday; and use Mṛdu, Dhruva, Kṣipra or Cara nakṣatra classes.

This clarifies the grouped Sanskrit phrase in 5.11, but also shows that the code's detailed enumerated favored/avoided arrays still need a separate mapping from each named category and tithi class to its members. Do not treat the current weekday and nakṣatra arrays as validated solely because the verse is cited.

### Pumsavana — 5.10 cross-reference (status: Source-checked at scan/commentary level; not implementation-verified)

The scan commentary resolves the immediate cross-reference more clearly than the verse alone: puṃsavana is performed in the third month counted from conception, using the muhurta described for Sīmantonnayana (5.8)—including its nakṣatra, weekday, tithi, Lagna and planetary conditions. The separate eighth-month passage is for Viṣṇu worship for fetal protection in Śravaṇa, Rohiṇī or Puṣya, with benefics associated with the Lagna and the eighth house clear.

**Code discrepancy:** `PURPOSE_META.pumsavana` currently contains its own independent arrays (favored tithis [2,3,5,7,10,11,13], avoided [4,8,9,14,30], selected nakṣatras and weekdays) and a different descriptive Lagna condition. These are not visibly inherited from the 5.8 Sīmantonnayana rule set. The current implementation therefore does not demonstrate the 5.10 cross-reference and must remain Unverified. Do not copy the Sīmantonnayana arrays mechanically until every 5.8 clause is separately extracted and compared.

### Upanayana — 5.39–5.40 (status: Source-checked at scan/commentary level; not implementation-verified)

The scan commentary for 5.39 records historical age prescriptions by varṇa/community. These are historical textual context, not acceptable modern software eligibility criteria; AV Astro must not deny access or imply a child is ineligible based on caste/varna.

The commentary for 5.40 gives:
- nakṣatra classes: Kṣipra, Dhruva, Cara, Mṛdu, plus named exceptions Āśleṣā, Mūla, the three Pūrvā stars and Ārdrā;
- weekdays: Sunday, Wednesday, Thursday, Friday and Monday;
- tithis in Śukla pakṣa: 2, 3, 5, 11, 12, 10; in Kṛṣṇa pakṣa: 2, 3, 5;
- perform before afternoon; the morning portion is especially praised.

**Code comparison:** `PURPOSE_META.upanayana` currently has favored tithis [2,3,5,7,10,11,13], avoided tithis [4,6,8,9,14,15,30], and a broad nakṣatra list; it does not represent the distinct Śukla/Kṛṣṇa tithi sets or the morning-before-afternoon constraint. It also sets `avoidKharmas`, `avoidGuruShukraAst` and `preferUttarayana`, which are not established by 5.40 itself and need separate cited source rows before being hard exclusions. This is a confirmed incomplete/mismatched mapping, not a claim that no other text/tradition supports those rules.

### Updated status ledger

| Purpose | Evidence status | Main unresolved implementation/source work |
|---|---|---|
| Pumsavana | Source-checked (scan commentary) | Implement/cross-check 5.8 reference, third-month timing; separate 8th-month Viṣṇu-pūjā |
| Jātakarma | Source-checked (scan commentary) | Map tithi classes, Parvan/Rikta, weekday and nakṣatra classes to code |
| Nāmakaraṇa | Source-checked (grouped with 5.11 in scan) | Same shared passage, but ritual-specific applicability and code arrays need explicit mapping |
| Akṣarārambha | Source-checked (scan commentary) | Separate purpose ID/profile; enforce year, Uttarāyaṇa and actual Lagna |
| Vidyārambha | Source-checked (scan commentary) | Separate 5.38 profile; resolve star variants and enforce benefics in Kendra/Trikoṇa |
| Upanayana | Source-checked (scan commentary) | Separate pakṣa tithis, weekday/nakṣatra categories and pre-afternoon window; no caste eligibility |
| Marriage / Vadhu Praveśa | Unverified / partial source leads | Exact complete electional rules and edition/variant audit remain open |

**No production rule arrays or calculation behavior were changed in this pass.** The purpose is to establish evidence and identify code mismatches before making potentially breaking changes. All listed purposes remain non-certified until candidate-time calculation, reference corpus and regression gates pass.


## Third source-to-code pass — direct PDF line collation and confirmed metadata defects (17 Dec 2026)

The university-hosted chapter scan was reopened and its extracted lines 112–129 and 182–200 inspected directly. This pass corrects one overbroad statement in the previous audit: verse 5.11 and its commentary explicitly apply the stated electional conditions to **both Jātakarma and Nāmakaraṇa**, not just an unspecified related rite.

### Sīmantonnayana — 5.8 (source-checked; implementation mapping still open)

The scan commentary (PDF page 18, extracted lines 112–116) states:
- performed in the 6th or 8th month from conception;
- Thursday, Sunday or Tuesday;
- Mṛgaśīrṣa, Puṣya, Mūla, Śravaṇa, Punarvasu or Hasta;
- exclude Rikta, Amāvasyā, Dvādaśī, Ṣaṣṭhī and Aṣṭamī;
- month-lord strong;
- Lagna in a masculine sign or masculine navāṃśa;
- benefics in Kendra/Trikoṇa and malefics in 3/6/11.

This is the explicit rule profile that 5.10 points back to for Puṃsavana. The scan commentary also says special Chandra-bala/Tārā-bala consideration applies to women for marriage and pregnancy rites, including Garbhādhāna, Puṃsavana and Sīmantonnayana (lines 119–120).

**Code comparison:** current `simantonnayana` metadata has favored weekdays [Monday, Wednesday, Thursday, Friday], favored tithis [2,3,5,7,10,11,13,15], and a different nakṣatra list. This is not the scan's 5.8 profile. The current metadata is therefore not a faithful transcription of this witness. No arrays were changed pending full source/variant review.

### Puṃsavana — 5.10 (confirmed cross-reference)

The scan commentary (lines 121–125) explicitly states:
- Puṃsavana is in the third month from conception.
- It is to be performed under the Sīmantonnayana muhūrta itself: the same nakṣatra, weekday, tithi, Lagna and planetary condition.
- A separate eighth-month passage prescribes Viṣṇu-pūjā for fetal protection under Śravaṇa, Rohiṇī or Puṣya, with benefics joined to the Lagna and the 8th house clear.

**Confirmed code discrepancies:** current `pumsavana` says second or third month and has independent favored/avoided tithi, nakṣatra and weekday arrays. That is inconsistent with this scan's explicit third-month anchor and shared 5.8 conditions. Its current Lagna prose (dual/fixed, strong fifth lord) also does not match the scan's cross-reference. The separate eighth-month Viṣṇu-pūjā must not be conflated with the third-month Puṃsavana candidate.

### Jātakarma and Nāmakaraṇa — 5.11 (corrected source reading; code discrepancy confirmed)

The verse heading in the scan explicitly reads “Jātakarma-saṃskāraḥ Nāmakaraṇa-saṃskāraś ca” (lines 20–24); the commentary (lines 126–129) says both rites are performed on the 11th or 12th day after birth, excluding Rikta tithis and Parvan days, on a benefic weekday and in Mṛdu, Dhruva, Kṣipra or Cara nakṣatras.

**Confirmed code discrepancy:** `PURPOSE_META.jatakarma` currently describes the rite as “immediately post-birth” and says “No delay for Jatakarma itself.” That does not match the Muhūrta Cintāmaṇi 5.11 commentary. It must not be presented as a 5.11-derived muhurta. The `namkaran` metadata separately includes the 11th/12th/101st day; the 101st-day option is not supported by this 5.11 passage and needs a separate named source or removal from this source mapping.

The scan's verse 5.11 groups both rites; it does not establish that the code's present large enumerated nakṣatra and tithi arrays are correct. The class-to-members mapping and the meaning of Parvan still need their own source-backed records.

### Source-quality and conflict note

The PDF's extracted commentary is useful and explicit, but OCR has visibly corrupted many Devanāgarī characters elsewhere in the same page. The Sanskrit verse headings and commentary should be checked against page images and a named print edition before being treated as a final machine-readable critical text. The Astro-Fusion online transcription is a useful cross-check, not a substitute for the edition witness; it numbers/labels some content differently in its site presentation.

### Newly confirmed mismatches requiring implementation tickets

| Purpose | Current metadata/code issue | Required correction path |
|---|---|---|
| Sīmantonnayana | weekday/tithi/nakṣatra lists differ from scan 5.8; months/planetary conditions need candidate-time evaluation | replace only after source variant adjudication; model month-lord and sign/navāṃśa conditions |
| Puṃsavana | says 2nd/3rd month and uses independent arrays, while 5.10 points to 3rd month and all 5.8 conditions | inherit validated Sīmantonnayana rule profile for 3rd month; keep 8th-month Viṣṇu-pūjā separate |
| Jātakarma | “immediately post-birth” conflicts with 5.11 11th/12th-day commentary | distinguish immediate birth ritual description from elective 5.11 muhurta profile; do not silently conflate |
| Nāmakaraṇa | 101st day not present in this passage; current arrays unproven | cite another source for 101st day or mark tradition-dependent; map 5.11 classes |
 
No production rule arrays or calculations were changed in this pass. The discrepancies are documented as confirmed against this scan witness, not asserted as universal across all traditions. Engine certification remains blocked.


## Fourth source-to-code pass — Annaprāśana 5.17 (17 Dec 2026)

### Source evidence

The university-hosted chapter scan's PDF page 19 gives the 5.17 commentary (also independently transcribed by Nithin Palal and Karma Sakha). The Sanskrit verse and commentary support these conditions:
- Boy: even month, from the sixth month onward (the scan commentary lists 6/8/10 months).
- Girl: odd month, from the fifth month onward (the scan commentary lists 5/7/9 months).
- Nakṣatra classes: Sthira/Dhruva, Mṛdu, Laghu/Kṣipra and Cara.
- Exclude Rikta and Nandā tithis, Aṣṭamī, Amāvasyā and Dvādaśī; Hari-day (Ekādaśī) is explicitly named in the Sanskrit.
- Exclude Saturday, Tuesday and Sunday.
- Exclude Pisces, Aries and Scorpio Lagna.
- Exclude Lagna or Navāṃśa conditions connected with the eighth from the birth nakṣatra/sign or birth Lagna; exact grammatical mapping should be verified from the print page before encoding as a hard rule.

References:
- University scan, PDF page 19: https://www.csu-guruvayoor.edu.in/studymaterial/jyothisha/MUHURTACHINTAMANI-5TH%20CHAPTER_s1.pdf
- Nithin Palal, 5.17 transcription/translation: https://nithinpalal.com/granthalaya/jyotisha/muhurta-cintamani/5
- Karma Sakha, 5.17 Sanskrit and note: https://karmasakha.com/texts/muhurta-chintamani

### Current code comparison

Current `PURPOSE_META.annaprashana`:
- Favoured tithis: [2,3,5,7,10,11,12,13]; this includes Ekādaśī (11) and Dvādaśī (12), both explicitly excluded by the verse/commentary.
- Avoided tithis: [4,8,9,14,30]; it omits Nandā tithis 1 and 6 and Ekādaśī 11 and Dvādaśī 12.
- Favoured weekdays [Monday, Wednesday, Thursday, Friday] do correctly avoid Sunday, Tuesday and Saturday at the metadata level.
- Favoured nakṣatra array is an explicit list, not a demonstrated mapping of all Sthira, Mṛdu, Laghu and Cara classes.
- Current prose says even months for boys and odd months for girls, which agrees at a high level, but the age/month handling must be checked against exact month counting and candidate input.
- The current metadata adds Guru/Śukra combustion exclusion, which is not established by 5.17 itself; it requires a separate source before being a hard filter.
- The current Lagna prose ("2nd house & Moon unafflicted") does not represent the verse's explicit Pisces/Aries/Scorpio and eighth-from-birth Lagna/Navāṃśa exclusions.

**Conclusion:** Annaprāśana is not implementation-verified. The current tithi list contains direct contradictions to 5.17 and the Lagna condition is not represented by its metadata. Do not silently patch arrays only: first inspect the actual candidate scoring/filtering path and make a purpose-specific test matrix. The verse does not establish every other modern/customary rule sometimes associated with first feeding.

### Source conflict note — Sīmantonnayana month

The university scan commentary and some online transcriptions state sixth/eighth month, while another online commentary on the same verse gives fourth/sixth in its prose. A separate Ārya Samāj explanatory source also describes a fourth-month practice. These may reflect different textual/traditional authorities or commentary variants. Therefore retain the scan's reading as a named witness, record the conflict, and do not encode a universal month rule until the selected edition/tradition is explicitly chosen. Source comparison:
- Scan witness: https://www.csu-guruvayoor.edu.in/studymaterial/jyothisha/MUHURTACHINTAMANI-5TH%20CHAPTER_s1.pdf
- Astro-Fusion verse 5.8 commentary: https://learning.astro-fusion.com/en/books/muhurta-chintamani/read?chapter=5&sloka=mc-5-8
- Ārya Samāj explanatory source: https://elibrary.thearyasamaj.org/files/412#page=86

No production arrays or calculation behavior were changed. Annaprāśana remains Unverified pending exact print-edition collation, class-member mapping, candidate-time Lagna/Navāṃśa implementation and regression cases.


## Fifth source-to-code pass — Niṣkramaṇa and Cūḍākaraṇa (17 Dec 2026)

### Niṣkramaṇa — verse 5.15: significant source/recension conflict

The chapter witnesses do not agree on the operational reading of 5.15:
- The university-hosted chapter scan and VedicPupil present a combined cradle/first-outing verse. Their commentary says Niṣkramaṇa in the fourth month at a travel-suitable time, or on the twelfth day; the same verse gives cradle-day rules.
- Astro-Fusion presents a distinct Niṣkramaṇa text/reading: third month, Śukla-pakṣa night, clean transits; it further gives Anurādhā, Puṣya and Rohiṇī, bars Mūla and Āśleṣā, and lists tithi/Lagna/transit conditions. Its page attributes the reading to a Joshi edition, print p.300, OCR-corrected.
- Nithin Palal's chapter transcription follows the combined cradle/fourth-month form.

These are materially different rules, not cosmetic translation differences. Until the actual selected printed edition and its pagination are checked, the engine must not merge both readings into a single rule set or label either as universally definitive.

**Current code comparison:** `PURPOSE_META.nishkramana` says third or fourth month, uses generic tithi/nakṣatra/weekday arrays and describes daytime Sun/Jupiter signs. This combines incompatible month readings while not representing either witness's full rule conditions. It is not source-verified.

References:
- University scan, PDF page 18: https://www.csu-guruvayoor.edu.in/studymaterial/jyothisha/MUHURTACHINTAMANI-5TH%20CHAPTER_s1.pdf
- VedicPupil 5.15: https://vedicpupil.in/library/books/muhurta-chintamani/chapter-5/verse-15
- Astro-Fusion 5.15: https://learning.astro-fusion.com/en/books/muhurta-chintamani/read?chapter=5&sloka=mc-5-15
- Nithin Palal full chapter: https://nithinpalal.com/granthalaya/jyotisha/muhurta-cintamani/5

### Cūḍākaraṇa / Caula — verse 5.31 (status: source-checked at e-text level; edition check pending)

Karma Sakha's Sanskrit e-text and explanatory note for 5.31 state:
- Tonsure from the third year, in an odd year.
- Exclude Aṣṭamī, Dvādaśī (arka), Rikta, Pratipad and Ṣaṣṭhī, and Parvan days.
- Uttarāyaṇa; exclude Caitra.
- Weekdays: Wednesday, Monday, Friday and Thursday (Budha, Indu, Śukra, Ijya).
- Lagna and its Navāṃśa should not be the sign of the birth nakṣatra or the 8th from it; the 8th house should be clean.
- Nakṣatra classes: Mṛdu, Cara and Laghu; include Jyeṣṭhā (Śākra) but exclude Anurādhā (Maitra).
- Malefics in 11th, 6th and 3rd.
- The note says the compressed compound concerning Lagna admits alternative grammatical divisions; this must remain an interpretive uncertainty until checked against a named print edition.

Related verses add essential context:
- 5.32: a strong Moon in a trine, exaltation or benefic/friendly/own varga may rescue a bad Tara for shaving and related acts.
- 5.33: do not perform the son's tonsure while the mother is menstruating or recently delivered; for the eldest child, Jyeṣṭha is avoided, and some authorities also avoid Mārgaśīrṣa.
- 5.34: ancillary shaving/nail/tooth actions follow the tonsure's day/star rules but avoid Saturday, Tuesday, Sunday, the ninth day, twilight, Rikta, Parvan and night, with additional situational cautions. This verse concerns ancillary grooming actions and should not automatically be applied as the complete caula rule.

**Current code comparison:** `PURPOSE_META.mundan` has favored tithis [2,3,5,7,10,11,13], which include 11 and 13 while omitting 12, and its avoided list [4,6,8,9,14,30] does not encode all 5.31 exclusions (notably Pratipad and Parvan). Its weekday list includes Monday/Wednesday/Thursday/Friday, matching the weekday set in 5.31 at a high level. Its nakṣatra array is not a demonstrated mapping of Mṛdu/Cara/Laghu plus Jyeṣṭhā minus Anurādhā. It does not represent the Lagna/Navāṃśa birth-star restrictions or clean eighth house. It adds Guru/Śukra combustion and Kharmas exclusions that are not established by 5.31 itself. The year and Uttarāyaṇa text is only partly reflected in prose and not demonstrated as a candidate-time filter.

**Conclusion:** Cūḍākaraṇa is not implementation-verified. No array-only patch should be made before source adjudication and actual Lagna/Navāṃśa evaluation exist.

### Cradle rite — verse 5.14 and 5.15 (purpose modelling note)

Verse 5.14 gives a separate cradle-selection calculation based on counting from the Sun's nakṣatra in groups of 5, 5, 5, 5 and 7, with stated outcomes. Verse 5.15 also includes a cradle-day rule in the combined witness. This is not the same ritual as Niṣkramaṇa and should not be silently represented by the Niṣkramaṇa purpose. If the product offers a cradle ceremony, it needs its own purpose ID and source mapping.

### Status update

| Purpose | Evidence status | Outstanding work |
|---|---|---|
| Niṣkramaṇa | Conflicting source witnesses; Unverified | identify chosen edition/recension; implement one tradition profile with explicit provenance |
| Cūḍākaraṇa | Source-checked at e-text level; not implementation-verified | print-edition collation; tithi/weekday/nakṣatra classes; Lagna/Navāṃśa and eighth-house test |
| Cradle rite | Separate passage identified | decide whether supported as a distinct product purpose; source-map 5.14/5.15 |

No production rule arrays or calculation behavior were changed. The Finder, Calendar and Constraint Solver still have separate, unreconciled rule paths and do not yet establish candidate-time certification. Engine status remains **NOT SHASTRICALLY CERTIFIED**.
