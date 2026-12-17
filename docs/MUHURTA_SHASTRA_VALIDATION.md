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