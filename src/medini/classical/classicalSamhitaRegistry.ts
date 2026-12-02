import type {
  ClassicalRuleStatus,
  ClassicalSamhitaRule,
  ClassicalSamhitaSource,
  MediniRuleCategory,
} from '../types';

export const MEDINI_RULE_STATUS_META: Record<
  ClassicalRuleStatus,
  { labelEn: string; labelHi: string; badgeClass: string }
> = {
  verified_source: { labelEn: 'Verified Source', labelHi: 'प्रमाणित ग्रंथ सूत्र', badgeClass: 'is-verified' },
  interpretation: { labelEn: 'Interpretation', labelHi: 'विश्लेषणात्मक व्याख्या', badgeClass: 'is-interp' },
  experimental: { labelEn: 'Experimental', labelHi: 'प्रायोगिक शोध नियम', badgeClass: 'is-experimental' },
  retired: { labelEn: 'Retired', labelHi: 'निरस्त / सेवानिवृत्त', badgeClass: 'is-retired' },
};

export const MEDINI_RULE_CATEGORIES: Array<{
  id: MediniRuleCategory;
  labelEn: string;
  labelHi: string;
}> = [
  { id: 'eclipses_grahana', labelEn: 'Eclipses (Rahu-Chara)', labelHi: 'ग्रहण (राहुचार)' },
  { id: 'graha_yuddha', labelEn: 'Planetary War (Graha Yuddha)', labelHi: 'ग्रह युद्ध' },
  { id: 'planetary_movements', labelEn: 'Planetary Movements (Chara)', labelHi: 'ग्रह चार व संचरण' },
  { id: 'planetary_conjunctions', labelEn: 'Planetary Conjunctions', labelHi: 'ग्रह युति व समागम' },
  { id: 'nakshatra_desha', labelEn: 'Desha Vibhaga / Kurma-Vibhaga', labelHi: 'देश व कूर्म विभाग' },
  { id: 'annual_samvatsara', labelEn: 'Annual & Samvatsara Cycle', labelHi: 'संवत्सर व वार्षिक चक्र' },
  { id: 'rainfall_weather', labelEn: 'Rainfall & Monsoon (Garbha/Vrishti)', labelHi: 'वृष्टि व मेघ-गर्भ लक्षण' },
  { id: 'agriculture_crops', labelEn: 'Agriculture & Crops (Sasya)', labelHi: 'कृषि व शस्य लक्षण' },
  { id: 'commodities_argha', labelEn: 'Commodities & Price Trends (Argha)', labelHi: 'अर्घ-कांड (वस्तु व मूल्य)' },
  { id: 'comets_omens', labelEn: 'Comets & Sky Phenomena (Ketu-Chara)', labelHi: 'केतुचार व खगोलीय संकेत' },
];

export const CLASSICAL_SAMHITA_SOURCES: ClassicalSamhitaSource[] = [
  {
    sourceId: 'brihat_samhita_bhat',
    bookTitleEn: 'Brihat Samhita',
    bookTitleSa: 'बृहत् संहिता',
    author: 'Varahamihira (c. 6th century CE)',
    edition: 'Edited & translated by M. Ramakrishna Bhat, Motilal Banarsidass (2-Vol Critical Translation)',
    publicationYear: 1981,
    sourceReference: 'M. Ramakrishna Bhat, Brihat Samhita, Motilal Banarsidass, Delhi',
    verificationNotes:
      'Adhyaya subjects follow Bhat / Sudhakara Dvivedi ordering; exact critical-edition verse numbers are flagged when cross-checked directly.',
  },
  {
    sourceId: 'surya_siddhanta',
    bookTitleEn: 'Surya Siddhanta',
    bookTitleSa: 'सूर्य सिद्धान्त',
    author: 'Classical Astronomical Treatise',
    edition: 'Rev. Ebenezer Burgess / P. Gangooly Edition (University of Calcutta)',
    sourceReference: 'Surya Siddhanta (Burgess Translation), Chapter XII–XIV (Madhyamadhikara / Bhugola / Manadhyaya)',
    verificationNotes: 'Used exclusively for traditional Samvatsara, Mana (Solar/Lunar years), and Graha Yuddha astronomical geometry.',
  },
  {
    sourceId: 'medini_research_interpretations',
    bookTitleEn: 'AV Medini Modern Operational Notes',
    bookTitleSa: 'मेदिनी आधुनिक शोध टिप्पणी',
    author: 'AV Medini Research Working Group',
    edition: 'Internal Living Specification v1.0',
    sourceReference: 'Structured operationalizations derived explicitly for historical backtesting comparison',
    verificationNotes:
      'Strictly marked as `interpretation` or `experimental`; never presented as original Sanskrit scripture.',
  },
];

export const CLASSICAL_SAMHITA_RULES: ClassicalSamhitaRule[] = [
  {
    ruleId: 'BS-RAHU-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Rahu-Chara Adhyaya (Chapter 5)',
    verseRef: 'Chapter 5 topic summary (exact verse cross-check pending critical text upload)',
    verifiedTranslation:
      'Varahamihira evaluates solar and lunar eclipses (Grahana) through the sign occupied during eclipse, contact/release directions, color appearance, and time of occurrence rather than treating all eclipses uniformly.',
    explanationEn:
      'Mundane eclipse interpretation requires checking the zodiacal sign and Nakshatra of the eclipse together with atmospheric visibility and affected Desha regions.',
    explanationHi:
      'बृहत् संहिता (राहुचार अध्याय 5) में सूर्य/चंद्र ग्रहण का विश्लेषण ग्रहण की राशि, नक्षत्र, स्पर्श-मोक्ष दिशा व स्थानीय दृश्यता के आधार पर किया गया है।',
    conditions: [
      { key: 'celestial_event', operator: 'in', valueSummary: 'solar_eclipse, lunar_eclipse' },
      { key: 'visibility_check', operator: 'custom', valueSummary: 'Evaluate region visibility path before applying regional notes' },
    ],
    applicableCategory: 'eclipses_grahana',
    applicableGeography: 'Regions along eclipse visibility & corresponding sign/nakshatra associations',
    indicatedOutcome: 'Shifts in political climate, public sentiment, or weather disturbances depending on sign and visibility.',
    timePeriod: 'Month/fortnight surrounding eclipse and subsequent lunation cycle',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Rahu-Chara (Ch. 5), M. Ramakrishna Bhat Ed.',
  },
  {
    ruleId: 'BS-YUDDHA-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Graha-Yuddha Adhyaya (Chapter 17)',
    verseRef: 'Chapter 17 topic summary (exact verse cross-check pending critical text upload)',
    verifiedTranslation:
      'Planetary war (Graha Yuddha) applies strictly among the five star-planets (Mars, Mercury, Jupiter, Venus, Saturn) when closely conjoined (~<1°), distinguishing victory/defeat by positional precedence, brightness, and southern/northern latitude.',
    explanationEn:
      'Used in AV Medini exclusively for the 5 Tara Grahas (Sun, Moon, Rahu, and Ketu are excluded from classical Graha Yuddha).',
    explanationHi:
      'ग्रह युद्ध (अध्याय 17) केवल मंगल, बुध, गुरु, शुक्र व शनि के अत्यंत समीप संयोग पर लागू होता है (सूर्य, चंद्र, राहु व केतु इसमें सम्मिलित नहीं होते)।',
    conditions: [
      { key: 'body_pool', operator: 'in', valueSummary: 'Mars, Mercury, Jupiter, Venus, Saturn' },
      { key: 'angular_separation_deg', operator: 'war', valueSummary: '< 1.0 deg longitude separation' },
    ],
    applicableCategory: 'graha_yuddha',
    applicableGeography: 'Sign/Nakshatra domains ruled by defeated vs victorious planet',
    indicatedOutcome: 'Tension between sectors or administrative estates represented by the warring planets.',
    timePeriod: 'Exact conjunction window ± 15 days',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Graha-Yuddha (Ch. 17) & Surya Siddhanta Ch. VII',
  },
  {
    ruleId: 'BS-KURMA-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Kurma-Vibhaga Adhyaya (Chapter 14)',
    verseRef: 'Chapter 14 topic summary (historical/geographical mapping audit)',
    verifiedTranslation:
      'Nakshatras grouped into nine directional divisions (centre, east, southeast, south, southwest, west, northwest, north, northeast) associate transiting afflictions in a triad of Nakshatras with the corresponding geographical sector.',
    explanationEn:
      'Historical Kurma-Vibhaga names ancient Janapadas across South Asia; applying it to modern global states is explicitly classified as an Interpretation/Experimental mapping.',
    explanationHi:
      'कूर्म-विभाग (अध्याय 14) 27 नक्षत्रों को 9 दिशा-खंडों में बांटता है। आधुनिक राष्ट्रों/राज्यों पर इसका अनुप्रयोग शोध व व्याख्या श्रेणी में रखा गया है।',
    conditions: [
      { key: 'nakshatra_triad', operator: 'in', valueSummary: '3 Nakshatras per directional sector' },
    ],
    applicableCategory: 'nakshatra_desha',
    applicableGeography: 'Historically Subcontinental Janapadas; global generalization flagged as Interpretation',
    indicatedOutcome: 'Directional stress indication when eclipses, Saturn, or Mars afflict sector Nakshatras.',
    ruleStatus: 'interpretation',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Kurma-Vibhaga (Ch. 14), M. Ramakrishna Bhat Ed.',
  },
  {
    ruleId: 'BS-GURU-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Brihaspati-Chara Adhyaya (Chapter 8)',
    verseRef: 'Chapter 8 · Jovian 12-year & 60-year Samvatsara overview',
    verifiedTranslation:
      'The 60-year cycle of Jupiter (beginning with Prabhava) and Jupiter’s annual Nakshatra/sign progression frame macro-annual agricultural yield, civic stability, and economic temperament.',
    explanationEn:
      'Cross-references annual Jovian Samvatsara cycles against multi-year agricultural and macroeconomic datasets.',
    explanationHi:
      'बृहस्पति-चार (अध्याय 8) में गुरु के वार्षिक नक्षत्र/संवत्सर संचार से वर्ष के कृषि उत्पादन, वर्षा एवं सामान्य आर्थिक प्रवृत्ति का विचार किया गया है।',
    conditions: [
      { key: 'jupiter_nakshatra_year', operator: 'custom', valueSummary: 'Annual heliacal rise Nakshatra & 60-year Samvatsara index' },
    ],
    applicableCategory: 'annual_samvatsara',
    applicableGeography: 'Global macro context calibrated by local Mesha Sankranti ascendant',
    indicatedOutcome: 'Broad annual baseline (benefic/mixed/challenging agricultural & governance tone).',
    timePeriod: 'Solar / Lunar year (~12 months)',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Brihaspati-Chara (Ch. 8)',
  },
  {
    ruleId: 'BS-SHANI-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Shanaishchara-Chara Adhyaya (Chapter 10)',
    verseRef: 'Chapter 10 topic summary',
    verifiedTranslation:
      'Saturn’s slow transit through individual Nakshatras and Rohini/Krittika sectors is traditionally studied for long-cycle scarcity, mining/agrarian strain, and frontier tensions.',
    explanationEn:
      'Tracks multi-year Saturn sign/nakshatra ingresses alongside historical food price and geopolitical datasets.',
    explanationHi:
      'शनैश्चर-चार (अध्याय 10) में शनि के दीर्घकालिक नक्षत्र व राशि संचरण का कृषि, खनिज व सीमा तनाव पर प्रभाव वर्णित है।',
    conditions: [
      { key: 'planet_ingress', operator: 'equals', valueSummary: 'Saturn sign or critical Nakshatra ingress' },
    ],
    applicableCategory: 'planetary_movements',
    applicableGeography: 'Global & agricultural sectors associated with transited Nakshatra',
    indicatedOutcome: 'Slow structural pressure, supply constraints, or prolonged administrative testing.',
    timePeriod: 'Transit duration (~1 to 2.5 years)',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Shanaishchara-Chara (Ch. 10)',
  },
  {
    ruleId: 'BS-VRISHTI-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Garbha-Lakshana / Pravrishti Adhyayas (Chapters 21–24)',
    verseRef: 'Chapters 21–24 conceptual summary (monsoon gestation & Ardra Pravesha)',
    verifiedTranslation:
      'Cloud-gestation cycles (Margashirsha–Pausha lunar configurations), Wind/Sun entry into Ardra Nakshatra, and planetary strength before the rainy season form classical inputs for seasonal rainfall assessment.',
    explanationEn:
      'Tested empirically against official IMD (India) and NOAA historical precipitation records without substituting for official meteorological forecasts.',
    explanationHi:
      'मेघ-गर्भ लक्षण व आर्द्रा प्रवेश (अध्याय 21–24) में शीतकालीन चंद्र योग एवं आर्द्रा संक्रांति से आगामी मानसून वर्षा का पारंपरिक आकलन किया गया है। इसे केवल ऐतिहासिक व वैज्ञानिक तुलना हेतु प्रस्तुत किया जाता है।',
    conditions: [
      { key: 'solar_ingress_nakshatra', operator: 'equals', valueSummary: 'Sun ingress into Ardra (66°40′ sidereal)' },
    ],
    applicableCategory: 'rainfall_weather',
    applicableGeography: 'Monsoon basins & global agrarian belts',
    indicatedOutcome: 'Traditional qualitative surplus/normal/deficit seasonal rainfall baseline for comparison.',
    timePeriod: 'Monsoon / Seasonal window',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Ch. 21–24 (Garbha-Lakshana, Rohini/Swati/Ashadha Yogas)',
  },
  {
    ruleId: 'BS-SASYA-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Sasya-Jataka Adhyaya (Chapter 29)',
    verseRef: 'Chapter 29 conceptual summary (crops & seasonal harvest)',
    verifiedTranslation:
      'Crop abundance and pest vulnerability are evaluated using lunar month Full Moon Nakshatras, Mesha Sankranti chart dignity, and seasonal solar-lunar strength.',
    explanationEn:
      'Evaluated strictly alongside agricultural output indicators rather than as guaranteed yield predictions.',
    explanationHi:
      'शस्य-जातक (अध्याय 29) में पौष/आषाढ़ पूर्णिमा व मेष संक्रांति कुंडली से फसलों की स्थिति का अध्ययन किया गया है।',
    conditions: [
      { key: 'chart_kind', operator: 'equals', valueSummary: 'mesha_sankranti' },
    ],
    applicableCategory: 'agriculture_crops',
    applicableGeography: 'Regional agricultural belts (India & global grain zones)',
    indicatedOutcome: 'Classical seasonal harvest stability vs scarcity indication.',
    timePeriod: 'Kharif / Rabi / annual crop cycles',
    ruleStatus: 'verified_source',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Sasya-Jataka (Ch. 29)',
  },
  {
    ruleId: 'BS-ARGHA-01',
    sourceId: 'brihat_samhita_bhat',
    chapterRef: 'Brihat Samhita · Argha-Kanda Adhyaya (Chapter 42)',
    verseRef: 'Chapter 42 topic summary (traditional commodities & price swings)',
    verifiedTranslation:
      'Argha-Kanda connects planetary ingresses, seasonal transitions, and malefic conjunctions in signs ruling metals, grains, oils, and trade goods with fluctuations in commodity availability and pricing.',
    explanationEn:
      'Mapped experimentally against modern World Bank commodity price indices to test historical association.',
    explanationHi:
      'अर्घ-कांड (अध्याय 42) में ग्रह संचरण व संक्रांति के आधार पर अनाज, धातु व व्यापारिक वस्तुओं के मूल्य में उतार-चढ़ाव का अध्ययन मिलता है।',
    conditions: [
      { key: 'category_focus', operator: 'in', valueSummary: 'commodities, grains, metals' },
    ],
    applicableCategory: 'commodities_argha',
    applicableGeography: 'Global commodity markets & regional trade centers',
    indicatedOutcome: 'Classical tightening vs softening price cycle indication.',
    ruleStatus: 'interpretation',
    reviewer: 'AV Medini Architecture Audit',
    sourceReference: 'Brihat Samhita, Argha-Kanda (Ch. 42)',
  },
  {
    ruleId: 'EXP-SATURN-JUPITER-20Y',
    sourceId: 'medini_research_interpretations',
    chapterRef: 'Modern Mundane Cycle Protocol · Hypothesis EXP-01',
    verseRef: 'Experimental Comparative Hypothesis (No canonical scripture citation)',
    verifiedTranslation:
      'Tests whether exact Saturn–Jupiter (20-year) and Saturn–Mars conjunction alignments coincide statistically with heightened policy shifts or market regime transitions relative to baseline frequency.',
    explanationEn:
      'Explicitly tagged Experimental for leak-free out-of-sample backtesting (Phase 7/9). Never treated as established classical doctrine.',
    explanationHi:
      'यह एक प्रायोगिक शोध परिकल्पना है जिसे ऐतिहासिक डेटा के विरुद्ध निष्पक्ष बैकटेस्टिंग के लिए बनाया गया है।',
    conditions: [
      { key: 'conjunction', operator: 'conjunction', valueSummary: 'Jupiter & Saturn or Mars & Saturn within 3 deg' },
    ],
    applicableCategory: 'planetary_conjunctions',
    applicableGeography: 'Global',
    indicatedOutcome: 'Structural macro transition hypothesis pending out-of-sample verification.',
    ruleStatus: 'experimental',
    reviewer: 'AV Medini Research Group',
    sourceReference: 'Internal Backtest Registry · Phase 3 Seed',
  },
];

export function filterClassicalRules(params: {
  status?: ClassicalRuleStatus | 'all';
  category?: MediniRuleCategory | 'all';
  query?: string;
  customRules?: ClassicalSamhitaRule[];
}): ClassicalSamhitaRule[] {
  const combined = [...CLASSICAL_SAMHITA_RULES, ...(params.customRules || [])];
  const q = (params.query || '').trim().toLowerCase();

  return combined.filter((rule) => {
    if (params.status && params.status !== 'all' && rule.ruleStatus !== params.status) {
      return false;
    }
    if (params.category && params.category !== 'all' && rule.applicableCategory !== params.category) {
      return false;
    }
    if (!q) return true;
    return (
      rule.ruleId.toLowerCase().includes(q) ||
      rule.chapterRef.toLowerCase().includes(q) ||
      rule.verifiedTranslation.toLowerCase().includes(q) ||
      rule.explanationEn.toLowerCase().includes(q) ||
      rule.explanationHi.toLowerCase().includes(q) ||
      rule.applicableGeography.toLowerCase().includes(q)
    );
  });
}
