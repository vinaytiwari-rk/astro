/**
 * Professional Multi-Method Astrology System — 15 Independent Domain Engines
 *
 * Domains A–O:
 * A. parents              — Parents, Grandparents & Extended Family (derived houses clearly flagged)
 * B. siblings             — Siblings & Courage
 * C. children             — Children & Progeny (non-medical)
 * D. spouse-marriage      — Spouse & Marriage (reuses computeCanonicalMarriageTiming directly!)
 * E. friends-social       — Friends & Social Relationships
 * F. sexuality-intimacy   — Romantic & Emotional Intimacy (NEVER infers sexual orientation)
 * G. home-property        — Home, Land & Property
 * H. vehicles-luxury      — Vehicles, Comforts & Luxury
 * I. hobbies-interests    — Hobbies, Creative & Personal Interests
 * J. marital-affairs      — Marital Challenges & Stability (multi-indicator caution gate)
 * K. education-intelligence — Education, Intelligence & Specialization (no fixed exam ages)
 * L. profession-career    — Profession & Career
 * M. financial-wealth     — Financial Conditions & Wealth (no probability percentages)
 * N. health-vitality      — Health & Vitality Indicators (no diagnoses, death or treatments)
 * O. life-events-timing   — Integrated Life Events & Timing Engine
 */

import { SIGNS } from '../constants';
import type { ChartData, DivisionalChartId, NineGrahaId } from '../types';
import { computeCanonicalMarriageTiming } from '../predictions/canonicalMarriageTiming';
import { evaluateDomainContext, type LifeContextProfile } from './lifeContext';
import { computeCrossDomainIntelligence } from './crossDomainEngines';
import { buildRichDomainPredictions } from './domainPredictions';
import { evaluateSourceBankForDomain } from './classicalSourceBank';
import {
  PLANET_HI,
  SIGN_HI,
  buildDerivedHouseNote,
  buildDivisionalEvidence,
  buildPlanetaryEvidence,
  buildSharedEngineContext,
  buildTimingWindows,
  buildWesternDomainAnalysis,
  classifyEvidenceStrength,
  countSourceVerification,
  defaultLimitations,
  evaluateHouseState,
  mkPendingRef,
  mkVerifiedRef,
  wholeSignHouse,
  type SharedEngineContext,
} from './core';
import type {
  BilingualText,
  ClassicalSourceRef,
  DerivedHouseNote,
  DomainFinding,
  IntegratedLifeAnalysisReport,
  ProfessionalDomainId,
  ProfessionalDomainMeta,
  ProfessionalDomainReport,
  TimingWindowEntry,
} from './types';

export const PROFESSIONAL_DOMAINS: ProfessionalDomainMeta[] = [
  {
    id: 'self-personality',
    code: '0',
    titleEn: 'Self & Personality',
    titleHi: 'व्यक्तित्व व आंतरिक जीवन',
    shortEn: 'Temperament, decision-making, intellect, discipline & inner conflicts (non-medical)',
    shortHi: 'स्वभाव, निर्णय क्षमता, बुद्धि, अनुशासन व आंतरिक द्वंद्व',
    primaryHouses: [1, 3, 5],
    primaryVargas: ['D1', 'D9'],
    primaryKarakas: ['Sun', 'Moon', 'Mercury'],
  },
  {
    id: 'parents',
    code: 'A',
    titleEn: 'Parents Analysis',
    titleHi: 'माता-पिता व कुल विश्लेषण',
    shortEn: 'Father, mother, grandparents, uncles/aunts (derived houses labeled)',
    shortHi: 'माता, पिता, दादा-दादी, नाना-नानी व व्युत्पन्न भाव',
    primaryHouses: [4, 9, 10],
    primaryVargas: ['D1', 'D12', 'D9'],
    primaryKarakas: ['Sun', 'Moon'],
  },
  {
    id: 'siblings',
    code: 'B',
    titleEn: 'Siblings Analysis',
    titleHi: 'भाई-बहन विश्लेषण',
    shortEn: 'Elder/younger indicators, bonding, temperament & timing',
    shortHi: 'बड़े/छोटे भाई-बहन संकेत, संबंध व समय',
    primaryHouses: [3, 11],
    primaryVargas: ['D1', 'D3'],
    primaryKarakas: ['Mars', 'Jupiter'],
  },
  {
    id: 'children',
    code: 'C',
    titleEn: 'Children & Progeny',
    titleHi: 'संतान विश्लेषण',
    shortEn: 'Santan Yog, timing, D7 Saptamsha (non-medical)',
    shortHi: 'संतान योग, समय व D7 सप्तांश (गैर-चिकित्सीय)',
    primaryHouses: [5, 9],
    primaryVargas: ['D1', 'D7', 'D9'],
    primaryKarakas: ['Jupiter'],
  },
  {
    id: 'spouse-marriage',
    code: 'D',
    titleEn: 'Spouse & Marriage',
    titleHi: 'जीवनसाथी व विवाह',
    shortEn: 'Canonical marriage timing, UL, DK, D9 & Western synastry factors',
    shortHi: 'एकीकृत विवाह समय, उपपद, दाराकारक व D9',
    primaryHouses: [7, 2, 11],
    primaryVargas: ['D1', 'D9'],
    primaryKarakas: ['Venus', 'Jupiter'],
  },
  {
    id: 'friends-social',
    code: 'E',
    titleEn: 'Friends & Social Relationships',
    titleHi: 'मित्र व सामाजिक संबंध',
    shortEn: 'Social circle, networking, support & cautious friction checks',
    shortHi: 'मित्र-मंडली, नेटवर्किंग व सामाजिक प्रतिष्ठा',
    primaryHouses: [11, 3, 7],
    primaryVargas: ['D1', 'D9'],
    primaryKarakas: ['Mercury', 'Jupiter'],
  },
  {
    id: 'sexuality-intimacy',
    code: 'F',
    titleEn: 'Romantic & Emotional Intimacy',
    titleHi: 'भावनात्मक व दांपत्य अंतरंगता',
    shortEn: 'Romantic style, emotional closeness & compatibility (non-invasive)',
    shortHi: 'प्रेम स्वभाव, भावनात्मक निकटता व सामंजस्य',
    primaryHouses: [5, 7, 12],
    primaryVargas: ['D1', 'D9'],
    primaryKarakas: ['Venus', 'Moon', 'Mars'],
  },
  {
    id: 'home-property',
    code: 'G',
    titleEn: 'Home, Land & Property',
    titleHi: 'गृह, भूमि व संपत्ति',
    shortEn: 'Real estate, ancestral property, relocation & D4 Chaturthamsha',
    shortHi: 'मकान, भूमि, पैतृक संपत्ति व D4 चतुर्थांश',
    primaryHouses: [4, 2, 12],
    primaryVargas: ['D1', 'D4'],
    primaryKarakas: ['Mars', 'Moon', 'Saturn'],
  },
  {
    id: 'vehicles-luxury',
    code: 'H',
    titleEn: 'Vehicles & Luxury',
    titleHi: 'वाहन व भौतिक सुख',
    shortEn: 'Vehicle ownership, comfort, conveniences & D16 Shodashamsha',
    shortHi: 'वाहन सुख, विलासिता व D16 षोडशांश',
    primaryHouses: [4, 12, 2],
    primaryVargas: ['D1', 'D16', 'D4'],
    primaryKarakas: ['Venus', 'Saturn'],
  },
  {
    id: 'hobbies-interests',
    code: 'I',
    titleEn: 'Hobbies & Interests',
    titleHi: 'रुचियाँ व रचनात्मक प्रतिभा',
    shortEn: 'Arts, music, sports, intellectual, spiritual & travel inclinations',
    shortHi: 'कला, संगीत, खेल, बौद्धिक व आध्यात्मिक रुचियाँ',
    primaryHouses: [3, 5, 12],
    primaryVargas: ['D1', 'D3', 'D9'],
    primaryKarakas: ['Mercury', 'Venus', 'Jupiter'],
  },
  {
    id: 'marital-affairs',
    code: 'J',
    titleEn: 'Marital Challenges & Stability',
    titleHi: 'दांपत्य चुनौतियाँ व स्थिरता',
    shortEn: 'Emotional distance, communication & multi-indicator stability gate',
    shortHi: 'संवाद, भावनात्मक दूरी व बहु-संकेत स्थिरता जाँच',
    primaryHouses: [7, 6, 8, 12],
    primaryVargas: ['D1', 'D9'],
    primaryKarakas: ['Venus', 'Mars', 'Rahu'],
  },
  {
    id: 'education-intelligence',
    code: 'K',
    titleEn: 'Education & Intelligence',
    titleHi: 'शिक्षा व बुद्धि विश्लेषण',
    shortEn: 'Aptitude, specialization, higher/foreign study & D24',
    shortHi: 'अध्ययन प्रवृत्ति, उच्च/विदेश शिक्षा व D24',
    primaryHouses: [4, 5, 9],
    primaryVargas: ['D1', 'D24', 'D9'],
    primaryKarakas: ['Mercury', 'Jupiter'],
  },
  {
    id: 'profession-career',
    code: 'L',
    titleEn: 'Profession & Career',
    titleHi: 'आजीविका व करियर',
    shortEn: 'Job vs business, authority, growth, foreign work & D10 Dashamsha',
    shortHi: 'नौकरी बनाम व्यवसाय, पदोन्नति व D10 दशमांश',
    primaryHouses: [10, 6, 2, 11],
    primaryVargas: ['D1', 'D10', 'D9'],
    primaryKarakas: ['Saturn', 'Sun', 'Mercury', 'Jupiter'],
  },
  {
    id: 'financial-wealth',
    code: 'M',
    titleEn: 'Financial Conditions & Wealth',
    titleHi: 'आर्थिक स्थिति व धन',
    shortEn: 'Income, savings, liabilities, D2 Hora & Ashtakavarga',
    shortHi: 'आय, बचत, ऋण-भार, D2 होरा व अष्टकवर्ग',
    primaryHouses: [2, 11, 5, 9],
    primaryVargas: ['D1', 'D2', 'D9'],
    primaryKarakas: ['Jupiter', 'Venus'],
  },
  {
    id: 'health-vitality',
    code: 'N',
    titleEn: 'Health & Vitality Indicators',
    titleHi: 'स्वास्थ्य व जीवन-शक्ति संकेतक',
    shortEn: 'Constitution, resilience & caution windows (no medical diagnosis)',
    shortHi: 'शारीरिक प्रकृति, ऊर्जा व सावधानी काल (गैर-चिकित्सीय)',
    primaryHouses: [1, 6, 8, 12],
    primaryVargas: ['D1', 'D30', 'D9'],
    primaryKarakas: ['Sun', 'Moon', 'Saturn', 'Mars'],
  },
  {
    id: 'travel-migration',
    code: 'N2',
    titleEn: 'Travel & Migration',
    titleHi: 'यात्रा, विदेश व स्थानांतरण',
    shortEn: 'Domestic/foreign travel, relocation, return & pilgrimage (no visa guarantee)',
    shortHi: 'देश/विदेश यात्रा, स्थानांतरण, वापसी व तीर्थयात्रा',
    primaryHouses: [3, 9, 12, 4],
    primaryVargas: ['D1', 'D4', 'D9'],
    primaryKarakas: ['Moon', 'Rahu', 'Jupiter'],
  },
  {
    id: 'life-events-timing',
    code: 'O',
    titleEn: 'Life Events & Timing',
    titleHi: 'जीवन घटनाएँ व समय-चक्र',
    shortEn: 'Cross-domain Vedic Dasha, Chara Dasha & Hellenistic timing matrix',
    shortHi: 'एकीकृत दशा, चर दशा व हेलेनिस्टिक समय विश्लेषण',
    primaryHouses: [1, 5, 7, 9, 10],
    primaryVargas: ['D1', 'D9', 'D10'],
    primaryKarakas: ['Jupiter', 'Saturn'],
  },
  {
    id: 'sanyasa-renunciation',
    code: 'P',
    titleEn: 'Sanyasa & Renunciation',
    titleHi: 'संन्यास व आध्यात्मिक वैराग्य',
    shortEn: 'Moksha Trikona, Ketu, AK, Karakamsha, D20 & 6-stage distinction',
    shortHi: 'मोक्ष त्रिकोण, केतु, आत्मकारक, कारकांश व D20 विंशांश',
    primaryHouses: [4, 8, 9, 12],
    primaryVargas: ['D1', 'D20', 'D9'],
    primaryKarakas: ['Ketu', 'Saturn', 'Jupiter'],
  },
];

export function getProfessionalDomainMeta(id: ProfessionalDomainId): ProfessionalDomainMeta {
  return PROFESSIONAL_DOMAINS.find((d) => d.id === id) || PROFESSIONAL_DOMAINS[0];
}

function getHouseLabel(h: number): { en: string; hi: string } {
  const labels: Record<number, { en: string; hi: string }> = {
    1: { en: '1st House (Lagna / Self)', hi: 'प्रथम भाव (लग्न / स्वयं)' },
    2: { en: '2nd House (Family & Wealth)', hi: 'द्वितीय भाव (कुटुंब व धन)' },
    3: { en: '3rd House (Younger Siblings & Effort)', hi: 'तृतीय भाव (छोटे भाई-बहन व पराक्रम)' },
    4: { en: '4th House (Mother, Home & Comfort)', hi: 'चतुर्थ भाव (माता, गृह व सुख)' },
    5: { en: '5th House (Children, Intellect & Creativity)', hi: 'पंचम भाव (संतान, बुद्धि व सृजन)' },
    6: { en: '6th House (Service, Health & Friction)', hi: 'षष्ठ भाव (सेवा, रोग व विवाद)' },
    7: { en: '7th House (Spouse & Partnership)', hi: 'सप्तम भाव (जीवनसाथी व साझेदारी)' },
    8: { en: '8th House (Transformation & Obstacles)', hi: 'अष्टम भाव (परिवर्तन व बाधा)' },
    9: { en: '9th House (Father, Dharma & Higher Study)', hi: 'नवम भाव (पिता, धर्म व उच्च शिक्षा)' },
    10: { en: '10th House (Career & Status)', hi: 'दशम भाव (कर्म व प्रतिष्ठा)' },
    11: { en: '11th House (Gains, Friends & Elder Siblings)', hi: 'एकादश भाव (लाभ, मित्र व बड़े भाई-बहन)' },
    12: { en: '12th House (Expenses, Foreign & Retreat)', hi: 'द्वादश भाव (व्यय, विदेश व एकांत)' },
  };
  return labels[h] || { en: `House ${h}`, hi: `भाव ${h}` };
}

function findArudhaSign(ctx: SharedEngineContext, houseNum: number): string {
  const ap = (ctx.jaimini.arudhaPadas || []).find((a) => a.house === houseNum);
  return ap ? `${ap.signName} (H${ap.houseFromLagna})` : 'Unavailable';
}

function buildGenericDomainReport(
  ctx: SharedEngineContext,
  domainId: ProfessionalDomainId,
  houseSpecs: Array<{ h: number; en: string; hi: string }>,
  vargaSpecs: Array<{ varga: DivisionalChartId; house: number; relevanceEn: string; relevanceHi: string }>,
  karakas: NineGrahaId[],
  derivedHouses: DerivedHouseNote[],
  refs: ClassicalSourceRef[],
  extraLimitations: BilingualText[],
  customBuilder: (helpers: {
    houses: ReturnType<typeof evaluateHouseState>[];
    supporting: BilingualText[];
    contradictory: BilingualText[];
    findings: DomainFinding[];
    relevantPlanets: NineGrahaId[];
    timing: TimingWindowEntry[];
  }) => {
    summaryEn: string;
    summaryHi: string;
    synthesisEn: string;
    synthesisHi: string;
    jaiminiEn: string[];
    jaiminiHi: string[];
    customTiming?: TimingWindowEntry[];
  },
): ProfessionalDomainReport {
  const meta = getProfessionalDomainMeta(domainId);
  const houses = houseSpecs.map((s) => evaluateHouseState(ctx, s.h, s.en, s.hi));
  const lordPlanets = houses.map((h) => h.lord as NineGrahaId);
  const relevantPlanets: NineGrahaId[] = Array.from(new Set([...karakas, ...lordPlanets]));

  const supporting: BilingualText[] = [];
  const contradictory: BilingualText[] = [];
  const findings: DomainFinding[] = [];

  for (const h of houses) {
    if (h.strengthTier === 'strong') {
      supporting.push({
        en: `H${h.house} (${h.labelEn}) is strong: lord ${h.lord} in H${h.lordHouse} (${h.lordDignity})${h.savBindus !== null ? `, SAV ${h.savBindus}` : ''}.`,
        hi: `भाव ${h.house} (${h.labelHi}) सबल है: स्वामी ${PLANET_HI[h.lord] || h.lord} भाव ${h.lordHouse} में (${h.lordDignity})${h.savBindus !== null ? `, SAV ${h.savBindus}` : ''}।`,
      });
    } else if (h.strengthTier === 'moderate') {
      supporting.push({
        en: `H${h.house} (${h.labelEn}) shows moderate support via lord ${h.lord} in H${h.lordHouse} (${h.lordDignity}).`,
        hi: `भाव ${h.house} (${h.labelHi}) को स्वामी ${PLANET_HI[h.lord] || h.lord} (भाव ${h.lordHouse}) से मध्यम समर्थन प्राप्त है।`,
      });
    } else if (h.strengthTier === 'strained') {
      contradictory.push({
        en: `H${h.house} (${h.labelEn}) faces strain: lord ${h.lord} in H${h.lordHouse} (${h.lordDignity})${h.maleficAspects.length ? `, malefic aspects from ${h.maleficAspects.join(', ')}` : ''}.`,
        hi: `भाव ${h.house} (${h.labelHi}) पर दबाव है: स्वामी ${PLANET_HI[h.lord] || h.lord} भाव ${h.lordHouse} में (${h.lordDignity})।`,
      });
    }
    if (h.beneficAspects.length > 0 && h.maleficAspects.length > 0) {
      contradictory.push({
        en: `H${h.house} receives mixed Graha Drishti: benefic (${h.beneficAspects.join(', ')}) vs. malefic (${h.maleficAspects.join(', ')}).`,
        hi: `भाव ${h.house} पर शुभ (${h.beneficAspects.join(', ')}) व क्रूर (${h.maleficAspects.join(', ')}) दोनों दृष्टियाँ हैं।`,
      });
    }

    findings.push({
      id: `${domainId}-h${h.house}`,
      titleEn: `${h.labelEn} — ${h.signEn}`,
      titleHi: `${h.labelHi} — ${h.signHi}`,
      findingEn: `Lord ${h.lord} placed in H${h.lordHouse} (${h.lordDignity}); occupants: ${h.occupants.length ? h.occupants.join(', ') : 'none'}.`,
      findingHi: `स्वामी ${PLANET_HI[h.lord] || h.lord} भाव ${h.lordHouse} में (${h.lordDignity}); स्थित ग्रह: ${h.occupants.length ? h.occupants.map((o) => PLANET_HI[o] || o).join(', ') : 'कोई नहीं'}।`,
      whyEn: `Evaluated from sign ${h.signEn}, lordship strength (${h.lordShadbalaRatio !== null ? `Shadbala ${h.lordShadbalaRatio}x` : 'Shadbala n/a'}), aspects (${h.beneficAspects.length} benefic / ${h.maleficAspects.length} malefic), and SAV (${h.savBindus ?? 'n/a'}).`,
      whyHi: `${h.signHi} राशि, भावेश बल, ग्रह दृष्टि तथा SAV (${h.savBindus ?? 'उपलब्ध नहीं'}) से मूल्यांकित।`,
      method: 'Parashari',
      indicatorType: 'direct',
      polarity: h.strengthTier === 'strong' || h.strengthTier === 'moderate' ? 'supportive' : h.strengthTier === 'strained' ? 'challenging' : 'mixed',
      sourceIds: refs.slice(0, 1).map((r) => r.id),
    });
  }

  const baseTiming = buildTimingWindows(ctx, relevantPlanets);
  const custom = customBuilder({
    houses,
    supporting,
    contradictory,
    findings,
    relevantPlanets,
    timing: baseTiming,
  });

  const evidence = classifyEvidenceStrength(supporting.length, contradictory.length, ctx.birthTimeMissing);
  const western = buildWesternDomainAnalysis(ctx, meta.primaryHouses, relevantPlanets);
  const yogasMatched = (ctx.chart.yogas || [])
    .filter((y) => y.planets?.some((p) => relevantPlanets.includes(p as NineGrahaId)))
    .slice(0, 5)
    .map((y) => ({
      name: y.name,
      category: y.category,
      noteEn: y.description || 'Matched via chart yoga engine (check classical verification separately).',
    }));

  return {
    domain: meta,
    generatedAtIso: new Date(ctx.targetMs).toISOString(),
    birthTimeMissing: ctx.birthTimeMissing,
    executiveSummary: { en: custom.summaryEn, hi: custom.summaryHi },
    mainFindings: findings,
    vedicAnalysis: {
      housesEvaluated: houses,
      jaiminiNotesEn: custom.jaiminiEn,
      jaiminiNotesHi: custom.jaiminiHi,
      derivedHouses,
      yogasMatched,
    },
    westernAnalysis: western,
    planetaryEvidence: buildPlanetaryEvidence(ctx, relevantPlanets),
    divisionalEvidence: buildDivisionalEvidence(ctx, vargaSpecs),
    timingAnalysis: custom.customTiming ?? baseTiming,
    supportingFactors: supporting,
    contradictoryFactors: contradictory,
    classicalReferences: refs,
    finalSynthesis: { en: custom.synthesisEn, hi: custom.synthesisHi },
    evidenceStrength: evidence.label,
    evidenceStrengthReason: evidence.reason,
    limitations: defaultLimitations(ctx.birthTimeMissing, extraLimitations),
    sourceVerificationCounts: countSourceVerification(refs),
  };
}

function computeParentsReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const derived = [
    buildDerivedHouseNote(9, 9, 'Paternal Grandfather (9th from 9th)', 'पितामह / दादा (नवम से नवम)'),
    buildDerivedHouseNote(9, 4, 'Paternal Grandmother (4th from 9th)', 'पितामही / दादी (नवम से चतुर्थ)'),
    buildDerivedHouseNote(4, 9, 'Maternal Grandfather (9th from 4th)', 'मातामह / नाना (चतुर्थ से नवम)'),
    buildDerivedHouseNote(4, 4, 'Maternal Grandmother (4th from 4th)', 'मातामही / नानी (चतुर्थ से चतुर्थ)'),
    buildDerivedHouseNote(9, 3, 'Paternal Uncles/Aunts — Younger (3rd from 9th)', 'पिता के छोटे भाई-बहन (नवम से तृतीय)'),
    buildDerivedHouseNote(4, 3, 'Maternal Uncles/Aunts — Younger (3rd from 4th)', 'माता के छोटे भाई-बहन (चतुर्थ से तृतीय)'),
  ];
  const refs = [
    mkVerifiedRef(
      'parents-bhava-karaka',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (Shodashavarga / D12), Ch. 15 (Bandhu Bhava H4), Ch. 20 (Dharma Bhava H9), Ch. 24 (Bhava Lords)',
      '4th house & Moon indicate mother; 9th (and 10th in some traditions) & Sun indicate father; D12 Dwadashamsha refines parental lineage.',
      'Evaluate H4/L4/Moon (Mother), H9/L9/Sun (Father), H10 context, and D12 placements.',
      ['H4', 'H9', 'H10', 'Moon', 'Sun', 'D12'],
    ),
    mkVerifiedRef(
      'parents-derived-bhavat-bhavam',
      'Phaladeepika',
      'Mantreswara',
      'Parashari',
      'Ch. 15, Slokas 20–21 (Derived House / Relative Lagna Principle)',
      'Grandparents and parental siblings are inferred via derived houses from H9 (father) and H4 (mother), treating each relative’s house as temporary Lagna.',
      'target = ((base - 1) + (offset - 1)) mod 12 + 1',
      ['H4', 'H9'],
      'Verified via Phaladeepika Ch. 15 (Sl. 20–21, wisdomlib.org). Indirect inference; never read as certainty about relatives’ independent lives.',
    ),
  ];

  return buildGenericDomainReport(
    ctx,
    'parents',
    [
      { h: 4, ...getHouseLabel(4) },
      { h: 9, ...getHouseLabel(9) },
      { h: 10, ...getHouseLabel(10) },
    ],
    [
      { varga: 'D12', house: 4, relevanceEn: 'Mother axis in Dwadashamsha', relevanceHi: 'द्वादशांश में माता भाव' },
      { varga: 'D12', house: 9, relevanceEn: 'Father axis in Dwadashamsha', relevanceHi: 'द्वादशांश में पिता भाव' },
      { varga: 'D1', house: 4, relevanceEn: 'Natal emotional foundation & mother', relevanceHi: 'मूल कुंडली में माता भाव' },
    ],
    ['Sun', 'Moon'],
    derived,
    refs,
    [
      {
        en: 'Relatives’ personal lives, exact sibling counts, professions, and health cannot be established with certainty from the native’s birth chart alone.',
        hi: 'जातक की कुंडली से रिश्तेदारों के जीवन, आयु, सटीक संख्या या व्यवसाय को निश्चित रूप से नहीं बताया जा सकता।',
      },
    ],
    ({ houses, findings }) => {
      const sun = ctx.planetMap.get('Sun');
      const moon = ctx.planetMap.get('Moon');
      const h4 = houses[0];
      const h9 = houses[1];
      findings.push({
        id: 'parents-karaka-axis',
        titleEn: 'Natural Karakas: Sun (Father) & Moon (Mother)',
        titleHi: 'नैसर्गिक कारक: सूर्य (पिता) व चंद्र (माता)',
        findingEn: `Sun in ${SIGNS[sun?.signIndex ?? 0].name} (H${sun ? wholeSignHouse(ctx.ascSign, sun.signIndex) : '-'}, ${sun?.dignity || 'n/a'}); Moon in ${SIGNS[moon?.signIndex ?? 0].name} (H${moon ? wholeSignHouse(ctx.ascSign, moon.signIndex) : '-'}, ${moon?.dignity || 'n/a'}).`,
        findingHi: `सूर्य ${SIGN_HI[sun?.signIndex ?? 0]} में (${sun?.dignity || 'उपलब्ध नहीं'}); चंद्र ${SIGN_HI[moon?.signIndex ?? 0]} में (${moon?.dignity || 'उपलब्ध नहीं'})।`,
        whyEn: 'Traditional Parashari karaka evaluation complements house-lord strength and D12 Dwadashamsha.',
        whyHi: 'नैसर्गिक कारक विश्लेषण भावेश बल व D12 द्वादशांश का पूरक है।',
        method: 'Parashari',
        indicatorType: 'direct',
        polarity: 'neutral',
        sourceIds: ['parents-bhava-karaka'],
      });
      return {
        summaryEn: `Direct parental synthesis combines H4/Moon (${h4.strengthTier}) for mother and H9/Sun (${h9.strengthTier}) for father, refined by D12 Dwadashamsha. Grandparents and uncles/aunts are listed separately as derived-house inferences.`,
        summaryHi: `माता के लिए चतुर्थ भाव/चंद्र (${h4.strengthTier}) व पिता के लिए नवम भाव/सूर्य (${h9.strengthTier}) का प्रत्यक्ष विश्लेषण किया गया है। दादा-दादी/नाना-नानी व चाचा-मामा व्युत्पन्न भावों के अंतर्गत अलग चिह्नित हैं।`,
        synthesisEn: 'Distinguish direct natal parental indicators (H4, H9, Sun, Moon, D12) from derived-house projections for extended relatives. Cross-check Western Sun/Moon/IC/MC axis for temperament themes.',
        synthesisHi: 'प्रत्यक्ष माता-पिता संकेतों (H4, H9, सूर्य, चंद्र, D12) को विस्तारित परिवार के व्युत्पन्न भावों से अलग रखें।',
        jaiminiEn: [
          `Arudha of 4th (A4 - Mother/Home image): ${findArudhaSign(ctx, 4)}`,
          `Arudha of 9th (A9 - Father/Fortune image): ${findArudhaSign(ctx, 9)}`,
        ],
        jaiminiHi: [
          `चतुर्थ आरूढ़ (A4): ${findArudhaSign(ctx, 4)}`,
          `नवम आरूढ़ (A9): ${findArudhaSign(ctx, 9)}`,
        ],
      };
    },
  );
}

function computeSiblingsReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'siblings-bphs-d3',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D3 Drekkana), Ch. 14 (Sahaja Bhava H3), Ch. 22 (Labha Bhava H11)',
      '3rd house & Mars indicate younger siblings and initiative; 11th house & Jupiter indicate elder siblings; D3 Drekkana supports sibling analysis.',
      'Evaluate H3/L3/Mars (younger), H11/L11/Jupiter (elder), and D3 Drekkana.',
      ['H3', 'H11', 'Mars', 'Jupiter', 'D3'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'siblings',
    [
      { h: 3, ...getHouseLabel(3) },
      { h: 11, ...getHouseLabel(11) },
    ],
    [
      { varga: 'D3', house: 3, relevanceEn: 'Younger sibling & courage axis in Drekkana', relevanceHi: 'द्रेष्काण में छोटे भाई-बहन भाव' },
      { varga: 'D3', house: 11, relevanceEn: 'Elder sibling axis in Drekkana', relevanceHi: 'द्रेष्काण में बड़े भाई-बहन भाव' },
    ],
    ['Mars', 'Jupiter'],
    [],
    refs,
    [
      {
        en: 'Sibling count, gender, profession, and lifespan are never guaranteed outcomes from a natal chart.',
        hi: 'भाई-बहनों की संख्या, लिंग, व्यवसाय या आयु को जन्मकुंडली से निश्चित नहीं माना जा सकता।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Younger siblings (H3, ${houses[0].strengthTier}) and elder siblings (H11, ${houses[1].strengthTier}) evaluated with Mars/Jupiter karakas and D3 Drekkana.`,
      summaryHi: `छोटे भाई-बहन (तृतीय भाव, ${houses[0].strengthTier}) व बड़े भाई-बहन (एकादश भाव, ${houses[1].strengthTier}) का मंगल/गुरु व D3 द्रेष्काण से विश्लेषण।`,
      synthesisEn: 'Use sibling-house harmony vs. friction to reflect bonding patterns rather than fixed sibling counts or genders.',
      synthesisHi: 'भाई-बहन भावों के बल से आपसी सहयोग व संबंध प्रकृति देखें, निश्चित संख्या या लिंग का अनुमान नहीं।',
      jaiminiEn: [`Arudha of 3rd (A3): ${findArudhaSign(ctx, 3)}`, `Arudha of 11th (A11): ${findArudhaSign(ctx, 11)}`],
      jaiminiHi: [`तृतीय आरूढ़ (A3): ${findArudhaSign(ctx, 3)}`, `एकादश आरूढ़ (A11): ${findArudhaSign(ctx, 11)}`],
    }),
  );
}

function computeChildrenReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const pk = (ctx.jaimini.karakas || []).find((k) => k.role === 'PK');
  const refs = [
    mkVerifiedRef(
      'children-bphs-d7',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D7 Saptamsha), Ch. 16 (Putra Bhava H5), Ch. 20 (H9)',
      '5th house, its lord, Jupiter (Putrakaraka), and D7 Saptamsha represent traditional progeny indicators.',
      'Evaluate H5/L5/Jupiter, 9th house support, Jaimini PK, and D7 Saptamsha.',
      ['H5', 'H9', 'Jupiter', 'D7'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'children',
    [
      { h: 5, ...getHouseLabel(5) },
      { h: 9, ...getHouseLabel(9) },
    ],
    [
      { varga: 'D7', house: 5, relevanceEn: 'Primary Saptamsha progeny indicator', relevanceHi: 'सप्तांश में संतान भाव' },
      { varga: 'D7', house: 1, relevanceEn: 'Saptamsha lagna vitality context', relevanceHi: 'सप्तांश लग्न संदर्भ' },
      { varga: 'D9', house: 5, relevanceEn: 'Navamsha support to 5th house', relevanceHi: 'नवांश में पंचम भाव समर्थन' },
    ],
    ['Jupiter'],
    [buildDerivedHouseNote(5, 5, '9th House (5th from 5th — fortune & progeny)', 'नवम भाव (पंचम से पंचम — संतान भाग्य)')],
    refs,
    [
      {
        en: 'Non-medical disclaimer: Astrology cannot diagnose infertility, predict medical outcomes, determine child gender, or state whether IVF or assisted reproduction is needed.',
        hi: 'गैर-चिकित्सीय अस्वीकरण: ज्योतिष बांझपन का निदान, चिकित्सकीय परिणाम, संतान लिंग या IVF आवश्यकता नहीं बताता।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Traditional Santan Yog evaluated across H5 (${houses[0].strengthTier}), H9 (${houses[1].strengthTier}), Jupiter, Jaimini PK (${pk?.planet || 'n/a'}), and D7 Saptamsha.`,
      summaryHi: `पारंपरिक संतान योग का मूल्यांकन पंचम (${houses[0].strengthTier}), नवम (${houses[1].strengthTier}), गुरु, जैमिनी पुत्रकारक (${pk?.planet || 'उपलब्ध नहीं'}) व D7 सप्तांश से किया गया है।`,
      synthesisEn: 'Traditional indicators describe timing themes and supportive/delaying factors only — always keep medical fertility questions strictly with qualified healthcare professionals.',
      synthesisHi: 'पारंपरिक संकेत केवल समय व सहायक/विलंब कारकों को दर्शाते हैं; चिकित्सकीय विषय के लिए विशेषज्ञ डॉक्टर से परामर्श लें।',
      jaiminiEn: [`Putrakaraka (PK): ${pk ? `${pk.planet} in ${SIGNS[pk.signIndex]?.name || '-'}` : 'Unavailable'}`, `Arudha of 5th (A5): ${findArudhaSign(ctx, 5)}`],
      jaiminiHi: [`पुत्रकारक (PK): ${pk ? PLANET_HI[pk.planet] || pk.planet : 'उपलब्ध नहीं'}`, `पंचम आरूढ़ (A5): ${findArudhaSign(ctx, 5)}`],
    }),
  );
}

function computeSpouseMarriageReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  // Reuse the single canonical marriage timing engine — ZERO duplicate calculation!
  const canonical = computeCanonicalMarriageTiming(ctx.chart);
  const refs = [
    mkVerifiedRef(
      'marriage-canonical',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D9 Navamsha), Ch. 18 (Yuvati Bhava H7), Ch. 46 (Vimshottari Dasha)',
      'Marriage analysis integrates H7/L7, Venus/Jupiter karakas, D9 Navamsha, Upapada Lagna, Darakaraka, and canonical Vimshottari windows.',
      'Reuses computeCanonicalMarriageTiming(chart) directly.',
      ['H7', 'Venus', 'Jupiter', 'UL', 'DK', 'D9', 'Vimshottari'],
    ),
  ];

  return buildGenericDomainReport(
    ctx,
    'spouse-marriage',
    [
      { h: 7, ...getHouseLabel(7) },
      { h: 2, ...getHouseLabel(2) },
      { h: 11, ...getHouseLabel(11) },
    ],
    [
      { varga: 'D9', house: 7, relevanceEn: 'Primary Navamsha partnership house', relevanceHi: 'नवांश सप्तम भाव (विवाह)' },
      { varga: 'D9', house: 1, relevanceEn: 'Navamsha ascendant inner strength', relevanceHi: 'नवांश लग्न' },
    ],
    ['Venus', 'Jupiter'],
    [],
    refs,
    [{ en: canonical.limitationsEn, hi: canonical.limitationsHi }],
    ({ houses, supporting, contradictory, timing }) => {
      for (const s of canonical.supportingFactorsEn.slice(0, 3)) {
        supporting.push({ en: `[Canonical] ${s}`, hi: `[एकीकृत] ${s}` });
      }
      for (const d of canonical.delayFactorsEn.slice(0, 3)) {
        contradictory.push({ en: `[Delay/Caution] ${d}`, hi: `[विलंब/सावधानी] ${d}` });
      }
      const canonicalTiming: TimingWindowEntry[] = [];
      if (canonical.primaryWindow) {
        canonicalTiming.push({
          system: 'Canonical Marriage',
          labelEn: `Canonical Primary Window: ${canonical.primaryWindow.mdLord} → ${canonical.primaryWindow.adLord}`,
          labelHi: `एकीकृत प्रमुख अवधि: ${PLANET_HI[canonical.primaryWindow.mdLord] || canonical.primaryWindow.mdLord} → ${PLANET_HI[canonical.primaryWindow.adLord] || canonical.primaryWindow.adLord}`,
          periodStr: `${canonical.primaryWindow.startYear}–${canonical.primaryWindow.endYear} (Age ${canonical.primaryWindow.ageStart}–${canonical.primaryWindow.ageEnd})`,
          status: 'calculated',
          detailEn: canonical.primaryWindow.reasonEn,
          detailHi: canonical.primaryWindow.reasonHi,
        });
      }
      canonicalTiming.push(...timing);

      return {
        summaryEn: `Canonical promise status: ${canonical.promise}. Window: ${canonical.displayWindowEn}. Upapada: ${canonical.upapadaLagnaSign} (lord ${canonical.upapadaLord}), Darakaraka: ${canonical.daraKaraka}. H7 strength: ${houses[0].strengthTier}.`,
        summaryHi: `एकीकृत विवाह स्थिति: ${canonical.promise}। अवधि: ${canonical.displayWindowHi}। उपपद: ${canonical.upapadaLagnaSign}, दाराकारक: ${PLANET_HI[canonical.daraKaraka] || canonical.daraKaraka}।`,
        synthesisEn: 'Marriage timing is sourced exclusively from the single canonical marriage timing engine (computeCanonicalMarriageTiming) with zero duplicate calculations, paired with independent Western 7th-house/Venus analysis.',
        synthesisHi: 'विवाह समय सीधे एकीकृत गणना इंजन से लिया गया है और स्वतंत्र सायण (वेस्टर्न) सप्तम भाव/शुक्र विश्लेषण से मिलान किया गया है।',
        jaiminiEn: [
          `Upapada Lagna (UL): ${canonical.upapadaLagnaSign} (lord: ${canonical.upapadaLord})`,
          `Darakaraka (DK): ${canonical.daraKaraka}`,
        ],
        jaiminiHi: [
          `उपपद लग्न (UL): ${canonical.upapadaLagnaSign}`,
          `दाराकारक (DK): ${PLANET_HI[canonical.daraKaraka] || canonical.daraKaraka}`,
        ],
        customTiming: canonicalTiming,
      };
    },
  );
}

function computeFriendsSocialReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'friends-h11-h3',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 14 (H3), Ch. 18 (H7), Ch. 22 (Labha Bhava H11)',
      '11th house governs social networks, allies, and gains through community; 3rd house governs peer communication; 7th governs open alliances.',
      'Evaluate H11, H3, H7, Mercury, Jupiter, and Western 11th house.',
      ['H11', 'H3', 'H7', 'Mercury', 'Jupiter'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'friends-social',
    [
      { h: 11, ...getHouseLabel(11) },
      { h: 3, ...getHouseLabel(3) },
      { h: 7, ...getHouseLabel(7) },
    ],
    [{ varga: 'D9', house: 11, relevanceEn: 'Navamsha alliance stability', relevanceHi: 'नवांश एकादश भाव' }],
    ['Mercury', 'Jupiter'],
    [],
    refs,
    [],
    ({ houses }) => ({
      summaryEn: `Social circle and networking strength measured via H11 (${houses[0].strengthTier}), H3 (${houses[1].strengthTier}), and H7 (${houses[2].strengthTier}).`,
      summaryHi: `मित्र-मंडली व सामाजिक नेटवर्किंग का मूल्यांकन भाव 11 (${houses[0].strengthTier}), भाव 3 (${houses[1].strengthTier}) व भाव 7 (${houses[2].strengthTier}) से किया गया है।`,
      synthesisEn: 'Friction or betrayal themes are treated cautiously as communication patterns rather than guaranteed events.',
      synthesisHi: 'मित्रता में मतभेद या सावधानी को निश्चित घटना के बजाय संवाद-संतुलन संकेत के रूप में पढ़ें।',
      jaiminiEn: [`Arudha Lagna (AL - public/social image): ${findArudhaSign(ctx, 1)}`],
      jaiminiHi: [`आरूढ़ लग्न (AL - सामाजिक छवि): ${findArudhaSign(ctx, 1)}`],
    }),
  );
}

function computeSexualityIntimacyReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    {
      id: 'intimacy-romantic-style',
      text: 'Modern Privacy & Relationship Ethics Policy',
      tradition: 'Derived Method' as const,
      interpretation: 'Assesses non-invasive romantic temperament, emotional closeness, and partnership expectations via H5, H7, H12, Venus, Moon, and Mars. Never infers sexual orientation.',
      formula: 'Evaluate H5, H7, H12, Venus, Moon, Mars, and D9.',
      requiredInputs: ['H5', 'H7', 'H12', 'Venus', 'Moon', 'Mars', 'D9'],
      status: 'derived_heuristic' as const,
      lifecycle: 'evaluated' as const,
      notes: 'Intentionally a modern software ethics/privacy policy — NOT attributed to any ancient verse.',
    },
  ];
  return buildGenericDomainReport(
    ctx,
    'sexuality-intimacy',
    [
      { h: 5, ...getHouseLabel(5) },
      { h: 7, ...getHouseLabel(7) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [{ varga: 'D9', house: 7, relevanceEn: 'Emotional intimacy & harmony in D9', relevanceHi: 'नवांश में दांपत्य सामंजस्य' }],
    ['Venus', 'Moon', 'Mars'],
    [],
    refs,
    [
      {
        en: 'Privacy & ethics policy: This module NEVER infers, labels, or predicts sexual orientation or private sexual identity from a birth chart.',
        hi: 'गोपनीयता व नीति: यह मॉड्यूल जन्मकुंडली से यौन अभिविन्यास (sexual orientation) या निजी पहचान का अनुमान कभी नहीं लगाता।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Non-invasive romantic and emotional intimacy profile across H5 (${houses[0].strengthTier}), H7 (${houses[1].strengthTier}), and H12 (${houses[2].strengthTier}) with Venus/Moon/Mars.`,
      summaryHi: `प्रेम स्वभाव, भावनात्मक निकटता व दांपत्य अपेक्षाओं का गैर-हस्तक्षेप विश्लेषण (भाव 5, 7, 12 एवं शुक्र/चंद्र/मंगल)।`,
      synthesisEn: 'Use these indicators to reflect on emotional needs, communication pace, and relational harmony within consenting partnerships.',
      synthesisHi: 'इन संकेतों का उपयोग संबंधों में भावनात्मक संवाद और आपसी समझ को बेहतर बनाने हेतु करें।',
      jaiminiEn: [`Upapada Lagna (UL): ${findArudhaSign(ctx, 12)}`],
      jaiminiHi: [`उपपद लग्न (UL): ${findArudhaSign(ctx, 12)}`],
    }),
  );
}

function computeHomePropertyReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'property-bphs-d4',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D4 Chaturthamsha), Ch. 15 (Bandhu Bhava H4), Ch. 24 (Bhava Lords)',
      '4th house, Mars (land/property), and D4 Chaturthamsha indicate real estate, residence, and property stability.',
      'Evaluate H4/L4/Mars/Saturn, H2 (family assets), H12 (relocation), and D4.',
      ['H4', 'H2', 'H12', 'Mars', 'D4'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'home-property',
    [
      { h: 4, ...getHouseLabel(4) },
      { h: 2, ...getHouseLabel(2) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [
      { varga: 'D4', house: 4, relevanceEn: 'Primary Chaturthamsha property house', relevanceHi: 'चतुर्थांश संपत्ति भाव' },
      { varga: 'D4', house: 1, relevanceEn: 'Chaturthamsha lagna fortune in assets', relevanceHi: 'चतुर्थांश लग्न' },
    ],
    ['Mars', 'Moon', 'Saturn'],
    [],
    refs,
    [],
    ({ houses }) => ({
      summaryEn: `Home, land, and real-estate indicators from H4 (${houses[0].strengthTier}), ancestral link H2 (${houses[1].strengthTier}), relocation H12 (${houses[2].strengthTier}), and D4 Chaturthamsha.`,
      summaryHi: `मकान, भूमि व संपत्ति संकेतक: चतुर्थ भाव (${houses[0].strengthTier}), द्वितीय (${houses[1].strengthTier}), द्वादश (${houses[2].strengthTier}) व D4 चतुर्थांश।`,
      synthesisEn: 'Property acquisition periods favor Dasha/transit overlap involving H4 lord, Mars, or D4 lagna lord.',
      synthesisHi: 'संपत्ति प्राप्ति के लिए चतुर्थेश, मंगल या D4 लग्नेश की दशा/गोचर अनुकूल माने जाते हैं।',
      jaiminiEn: [`Arudha of 4th (A4): ${findArudhaSign(ctx, 4)}`],
      jaiminiHi: [`चतुर्थ आरूढ़ (A4): ${findArudhaSign(ctx, 4)}`],
    }),
  );
}

function computeVehiclesLuxuryReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'vehicles-bphs-d16',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D16 Shodashamsha), Ch. 15 (Bandhu Bhava H4 — Conveyances)',
      '4th house, Venus (comforts/conveyances), and D16 Shodashamsha reflect vehicle ownership and material conveniences.',
      'Evaluate H4, H12 (expenses/comfort), Venus, Saturn, and D16.',
      ['H4', 'H12', 'Venus', 'D16'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'vehicles-luxury',
    [
      { h: 4, ...getHouseLabel(4) },
      { h: 12, ...getHouseLabel(12) },
      { h: 2, ...getHouseLabel(2) },
    ],
    [
      { varga: 'D16', house: 4, relevanceEn: 'Primary Shodashamsha vehicle/comfort house', relevanceHi: 'षोडशांश वाहन/सुख भाव' },
      { varga: 'D4', house: 4, relevanceEn: 'Supporting fixed-asset context', relevanceHi: 'सहायक संपत्ति संदर्भ' },
    ],
    ['Venus', 'Saturn'],
    [],
    refs,
    [],
    ({ houses }) => ({
      summaryEn: `Vehicles and material comforts evaluated across H4 (${houses[0].strengthTier}), H12 (${houses[1].strengthTier}), Venus, and D16 Shodashamsha.`,
      summaryHi: `वाहन व भौतिक सुख का मूल्यांकन चतुर्थ (${houses[0].strengthTier}), द्वादश (${houses[1].strengthTier}), शुक्र व D16 षोडशांश से।`,
      synthesisEn: 'Compare H4 strength against H12 expenditure pressure before major luxury commitments.',
      synthesisHi: 'बड़े वाहन/सुख व्यय से पूर्व चतुर्थ सुख बल व द्वादश व्यय संतुलन देखें।',
      jaiminiEn: [`Arudha of 4th (A4): ${findArudhaSign(ctx, 4)}`],
      jaiminiHi: [`चतुर्थ आरूढ़ (A4): ${findArudhaSign(ctx, 4)}`],
    }),
  );
}

function computeHobbiesInterestsReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'hobbies-expression',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 14 (Sahaja Bhava H3), Ch. 16 (Putra Bhava H5), Ch. 23 (Vyaya Bhava H12)',
      '3rd house (skill/craft), 5th house (creative expression/play), and 12th house (retreat/spirituality/travel) outline personal interests.',
      'Evaluate H3, H5, H12, Mercury, Venus, and Jupiter.',
      ['H3', 'H5', 'H12', 'Mercury', 'Venus', 'Jupiter'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'hobbies-interests',
    [
      { h: 3, ...getHouseLabel(3) },
      { h: 5, ...getHouseLabel(5) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [
      { varga: 'D3', house: 3, relevanceEn: 'Manual/creative skills in Drekkana', relevanceHi: 'द्रेष्काण कौशल भाव' },
      { varga: 'D9', house: 5, relevanceEn: 'Refined creative inclinations in D9', relevanceHi: 'नवांश पंचम भाव' },
    ],
    ['Mercury', 'Venus', 'Jupiter'],
    [],
    refs,
    [],
    ({ houses }) => ({
      summaryEn: `Personal talents and interests mapped from H3 (${houses[0].strengthTier}), H5 (${houses[1].strengthTier}), and H12 (${houses[2].strengthTier}).`,
      summaryHi: `व्यक्तिगत रुचियाँ व रचनात्मक प्रतिभा भाव 3 (${houses[0].strengthTier}), 5 (${houses[1].strengthTier}) व 12 (${houses[2].strengthTier}) से।`,
      synthesisEn: 'Venus accents arts/music; Mercury accents literature/puzzles/tech; Jupiter accents philosophy/teaching/spirituality.',
      synthesisHi: 'शुक्र कला/संगीत, बुध साहित्य/तकनीक व गुरु अध्ययन/अध्यात्म रुचियों का पोषण करते हैं।',
      jaiminiEn: [`Karakamsha (Swamsha) insights follow Jaimini AK placement in D9.`],
      jaiminiHi: [`जैमिनी नवांश आत्मकारक (कारकांश) आंतरिक प्रतिभा दर्शाता है।`],
    }),
  );
}

function computeMaritalAffairsReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    {
      id: 'marital-stability-gate',
      text: 'Modern Multi-Indicator Relationship Safety Policy',
      tradition: 'Derived Method' as const,
      interpretation: 'Requires at least 3 independent challenging indicators across H7, H6/H8/H12, Venus/Mars/Rahu, and D9 before flagging elevated relationship friction.',
      formula: 'Count independent strained indicators; never infer infidelity from a single Yoga or placement.',
      requiredInputs: ['H7', 'H6', 'H8', 'H12', 'Venus', 'Mars', 'Rahu', 'D9'],
      status: 'derived_heuristic' as const,
      lifecycle: 'evaluated' as const,
      notes: 'Intentionally a modern software safety/ethics gate — NOT attributed to any ancient verse.',
    },
  ];
  return buildGenericDomainReport(
    ctx,
    'marital-affairs',
    [
      { h: 7, ...getHouseLabel(7) },
      { h: 6, ...getHouseLabel(6) },
      { h: 8, ...getHouseLabel(8) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [{ varga: 'D9', house: 7, relevanceEn: 'Navamsha marital stability check', relevanceHi: 'नवांश दांपत्य स्थिरता' }],
    ['Venus', 'Mars', 'Rahu'],
    [],
    refs,
    [
      {
        en: 'Ethical safeguard: This module NEVER accuses a native or spouse of infidelity from any single placement or Yoga. Multiple independent indicators are required to even note elevated relationship stress.',
        hi: 'नैतिक सुरक्षा: किसी एक योग या ग्रह से अविश्वास/विवाहेतर संबंध का आरोप कभी नहीं लगाया जाता।',
      },
    ],
    ({ houses, contradictory }) => {
      const strainedCount = houses.filter((h) => h.strengthTier === 'strained').length;
      const multiGateTriggered = strainedCount >= 3 || contradictory.length >= 3;
      return {
        summaryEn: multiGateTriggered
          ? `Multiple independent tension indicators (${strainedCount} strained houses) warrant extra care in communication, trust-building, and emotional boundaries.`
          : `Single-indicator caution gate NOT triggered (${strainedCount} strained house(s)). No elevated marital-instability pattern is flagged from isolated placements.`,
        summaryHi: multiGateTriggered
          ? `एकाधिक स्वतंत्र चुनौतीपूर्ण संकेतों (${strainedCount} प्रभावित भाव) के कारण संवाद, विश्वास व भावनात्मक संतुलन पर विशेष ध्यान दें।`
          : `बहु-संकेत चेतावनी सक्रिय नहीं हुई (${strainedCount} प्रभावित भाव)। एकाकी योग से अस्थिरता का निष्कर्ष नहीं निकाला जाता।`,
        synthesisEn: 'Use relationship-challenge periods (Dasha/transit) constructively for counseling, transparency, and mutual respect rather than suspicion.',
        synthesisHi: 'चुनौतीपूर्ण दशा/गोचर काल का उपयोग संदेह के बजाय पारदर्शी संवाद व आपसी समझ बढ़ाने में करें।',
        jaiminiEn: [`Upapada (UL) stability should be weighed alongside D9 H7 and Darakaraka.`],
        jaiminiHi: [`उपपद लग्न (UL) की स्थिरता D9 सप्तम व दाराकारक के साथ देखें।`],
      };
    },
  );
}

function computeEducationReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'education-bphs-d24',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D24 Chaturvimshamsha), Ch. 15 (H4), Ch. 16 (H5), Ch. 20 (H9)',
      '4th (foundational), 5th (intellect), 9th (higher/research/foreign study), Mercury, Jupiter, and D24 Chaturvimshamsha guide education analysis.',
      'Evaluate H4, H5, H9, Mercury, Jupiter, and D24.',
      ['H4', 'H5', 'H9', 'Mercury', 'Jupiter', 'D24'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'education-intelligence',
    [
      { h: 4, ...getHouseLabel(4) },
      { h: 5, ...getHouseLabel(5) },
      { h: 9, ...getHouseLabel(9) },
    ],
    [
      { varga: 'D24', house: 4, relevanceEn: 'Chaturvimshamsha formal education house', relevanceHi: 'चतुर्विंशांश शिक्षा भाव' },
      { varga: 'D24', house: 5, relevanceEn: 'Chaturvimshamsha intellect & recall', relevanceHi: 'चतुर्विंशांश बुद्धि भाव' },
      { varga: 'D24', house: 9, relevanceEn: 'Higher study & specialization in D24', relevanceHi: 'D24 उच्च शिक्षा भाव' },
    ],
    ['Mercury', 'Jupiter'],
    [],
    refs,
    [
      {
        en: 'No fixed examination ages or guaranteed competitive-exam selection claims are generated.',
        hi: 'कोई निश्चित परीक्षा आयु या चयन की गारंटी नहीं दी जाती।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Learning profile across foundational study H4 (${houses[0].strengthTier}), analytical intellect H5 (${houses[1].strengthTier}), and higher/foreign study H9 (${houses[2].strengthTier}) with D24.`,
      summaryHi: `शिक्षा विश्लेषण: आधारभूत अध्ययन भाव 4 (${houses[0].strengthTier}), बुद्धि भाव 5 (${houses[1].strengthTier}) व उच्च शिक्षा भाव 9 (${houses[2].strengthTier}) एवं D24।`,
      synthesisEn: 'Match study streams with actual planetary strength and sustained effort during supportive Mercury/Jupiter/H5/H9 Dasha windows.',
      synthesisHi: 'बुध, गुरु व पंचम/नवम भाव की अनुकूल दशा में निरंतर अध्ययन से श्रेष्ठ परिणाम संभावित हैं।',
      jaiminiEn: [`Arudha of 4th (A4): ${findArudhaSign(ctx, 4)}`, `Arudha of 5th (A5): ${findArudhaSign(ctx, 5)}`],
      jaiminiHi: [`चतुर्थ आरूढ़ (A4): ${findArudhaSign(ctx, 4)}`, `पंचम आरूढ़ (A5): ${findArudhaSign(ctx, 5)}`],
    }),
  );
}

function computeCareerReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'career-bphs-d10',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D10 Dashamsha), Ch. 21 (Karma Bhava H10), Ch. 17 (Ari Bhava H6)',
      '10th house (status/karma), 6th (service), 2nd/11th (income), Saturn/Sun/Mercury/Jupiter, and D10 Dashamsha define vocational themes.',
      'Evaluate H10, H6, H2, H11, karakas, and D10 Dashamsha.',
      ['H10', 'H6', 'H2', 'H11', 'Saturn', 'Sun', 'D10'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'profession-career',
    [
      { h: 10, ...getHouseLabel(10) },
      { h: 6, ...getHouseLabel(6) },
      { h: 11, ...getHouseLabel(11) },
    ],
    [
      { varga: 'D10', house: 10, relevanceEn: 'Primary Dashamsha career house', relevanceHi: 'दशमांश कर्म भाव' },
      { varga: 'D10', house: 1, relevanceEn: 'Dashamsha lagna professional drive', relevanceHi: 'दशमांश लग्न' },
      { varga: 'D9', house: 10, relevanceEn: 'Navamsha support to career', relevanceHi: 'नवांश कर्म भाव' },
    ],
    ['Saturn', 'Sun', 'Mercury', 'Jupiter'],
    [],
    refs,
    [],
    ({ houses }) => {
      const h10 = houses[0];
      const h6 = houses[1];
      const leanEn =
        h6.strengthTier === 'strong' && h10.strengthTier !== 'strong'
          ? 'Stronger service/structured employment emphasis (H6).'
          : h10.strengthTier === 'strong'
            ? 'Balanced leadership/authority or independent enterprise potential (H10).'
            : 'Mixed service and independent-growth indicators.';
      const leanHi =
        h6.strengthTier === 'strong' && h10.strengthTier !== 'strong'
          ? 'नियमित सेवा/नौकरी प्रवृत्ति (षष्ठ भाव प्रबल)।'
          : h10.strengthTier === 'strong'
            ? 'नेतृत्व, अधिकार अथवा स्वतंत्र व्यवसाय क्षमता (दशम भाव प्रबल)।'
            : 'सेवा व स्वतंत्र प्रगति के मिश्रित संकेत।';
      return {
        summaryEn: `Career synthesis: H10 (${h10.strengthTier}), H6 (${h6.strengthTier}), H11 (${houses[2].strengthTier}) with D10 Dashamsha. ${leanEn}`,
        summaryHi: `करियर संश्लेषण: भाव 10 (${h10.strengthTier}), भाव 6 (${h6.strengthTier}), भाव 11 (${houses[2].strengthTier}) व D10। ${leanHi}`,
        synthesisEn: 'Cross-check D10 Dashamsha lordship against Western 10th house / Midheaven and Annual Profection for practical career timing.',
        synthesisHi: 'व्यावहारिक करियर समय के लिए D10 दशमांश का सायण दशम भाव व वार्षिक प्रोफेक्शन से मिलान करें।',
        jaiminiEn: [`Arudha of 10th (A10 / Rajapada): ${findArudhaSign(ctx, 10)}`],
        jaiminiHi: [`दशम आरूढ़ (A10 / राज्यपद): ${findArudhaSign(ctx, 10)}`],
      };
    },
  );
}

function computeWealthReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'wealth-bphs-d2',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D2 Hora), Ch. 13 (Dhana Bhava H2), Ch. 22 (Labha Bhava H11)',
      '2nd (accumulated wealth), 11th (gains), 5th/9th (supportive trikonas), Ashtakavarga SAV, and D2 Hora evaluate traditional prosperity.',
      'Evaluate H2, H11, H5, H9, SAV bindus, and D2 Hora.',
      ['H2', 'H11', 'H5', 'H9', 'SAV', 'D2'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'financial-wealth',
    [
      { h: 2, ...getHouseLabel(2) },
      { h: 11, ...getHouseLabel(11) },
      { h: 5, ...getHouseLabel(5) },
      { h: 9, ...getHouseLabel(9) },
    ],
    [
      { varga: 'D2', house: 2, relevanceEn: 'Hora wealth accumulation context', relevanceHi: 'होरा धन संचय भाव' },
      { varga: 'D2', house: 11, relevanceEn: 'Hora income & gains context', relevanceHi: 'होरा आय भाव' },
    ],
    ['Jupiter', 'Venus'],
    [],
    refs,
    [
      {
        en: 'Financial disclaimer: Traditional astrological indicators are NOT investment advice and are NEVER presented as financial probability percentages.',
        hi: 'आर्थिक अस्वीकरण: पारंपरिक ज्योतिषीय संकेत निवेश सलाह या वित्तीय संभावना प्रतिशत नहीं हैं।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Financial profile: savings H2 (${houses[0].strengthTier}), income H11 (${houses[1].strengthTier}), trikona support H5/H9 (${houses[2].strengthTier}/${houses[3].strengthTier}), plus D2 Hora & SAV.`,
      summaryHi: `आर्थिक विश्लेषण: संचय भाव 2 (${houses[0].strengthTier}), आय भाव 11 (${houses[1].strengthTier}), त्रिकोण समर्थन (${houses[2].strengthTier}/${houses[3].strengthTier}) व D2 होरा।`,
      synthesisEn: 'Use financial caution windows for budgeting and debt control rather than speculative risk-taking.',
      synthesisHi: 'चुनौतीपूर्ण अवधि में सट्टेबाजी के बजाय बजट और ऋण-नियंत्रण पर ध्यान दें।',
      jaiminiEn: [`Arudha of 2nd (A2): ${findArudhaSign(ctx, 2)}`, `Arudha of 11th (A11): ${findArudhaSign(ctx, 11)}`],
      jaiminiHi: [`द्वितीय आरूढ़ (A2): ${findArudhaSign(ctx, 2)}`, `एकादश आरूढ़ (A11): ${findArudhaSign(ctx, 11)}`],
    }),
  );
}

function computeHealthReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'health-vitality-nonmedical',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D30 Trimshamsha), Ch. 12 (Tanu Bhava H1), Ch. 17 (Ari Bhava H6), Ch. 19 (Randhra Bhava H8), Ch. 23 (Vyaya Bhava H12)',
      'Lagna (constitution/vitality), 6th/8th/12th (caution periods), Sun/Moon/Saturn, and D30 Trimshamsha are read strictly as traditional lifestyle caution windows.',
      'Evaluate H1, H6, H8, H12, Sun/Moon vitality, and D30.',
      ['H1', 'H6', 'H8', 'H12', 'D30'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'health-vitality',
    [
      { h: 1, ...getHouseLabel(1) },
      { h: 6, ...getHouseLabel(6) },
      { h: 8, ...getHouseLabel(8) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [
      { varga: 'D30', house: 1, relevanceEn: 'Trimshamsha resilience/caution indicator', relevanceHi: 'त्रिंशांश सावधानी संकेतक' },
      { varga: 'D9', house: 1, relevanceEn: 'Navamsha inner vitality', relevanceHi: 'नवांश जीवन-शक्ति' },
    ],
    ['Sun', 'Moon', 'Saturn', 'Mars'],
    [],
    refs,
    [
      {
        en: 'Strict medical disclaimer: This module NEVER diagnoses diseases, predicts death or lifespan, or recommends medical treatments.',
        hi: 'सख्त चिकित्सकीय अस्वीकरण: यह मॉड्यूल रोग का निदान, मृत्यु/आयु भविष्यवाणी या चिकित्सकीय उपचार की सलाह कभी नहीं देता।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `General vitality and resilience overview: Lagna H1 (${houses[0].strengthTier}) balanced against caution houses H6 (${houses[1].strengthTier}), H8 (${houses[2].strengthTier}), H12 (${houses[3].strengthTier}).`,
      summaryHi: `सामान्य जीवन-शक्ति अवलोकन: लग्न (${houses[0].strengthTier}) के साथ सावधानी भाव 6 (${houses[1].strengthTier}), 8 (${houses[2].strengthTier}) व 12 (${houses[3].strengthTier})।`,
      synthesisEn: 'Use caution windows solely as reminders for sleep, stress management, preventive checkups, and balanced daily routines with qualified medical doctors.',
      synthesisHi: 'सावधानी काल को केवल स्वस्थ दिनचर्या, तनाव-नियंत्रण व नियमित चिकित्सकीय जाँच के अनुस्मारक के रूप में लें।',
      jaiminiEn: [`Atmakaraka (AK) vitality context complements H1 strength.`],
      jaiminiHi: [`आत्मकारक (AK) संदर्भ लग्न बल का पूरक है।`],
    }),
  );
}

function computeLifeEventsTimingReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const canonicalMarriage = computeCanonicalMarriageTiming(ctx.chart);
  const refs = [
    mkVerifiedRef(
      'timing-multi-system',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 46 (Vimshottari Dasha)',
      'Keeps Vedic Vimshottari/Chara Dasha and Western Tropical Profection/ZR/Firdaria mathematically independent and aligns them only at the final timing stage.',
      'Compare active MD/AD/PD, Chara sign, Annual Profection house/lord, ZR Fortune/Spirit, and Firdaria.',
      ['Vimshottari', 'Chara Dasha', 'Annual Profection', 'ZR', 'Firdaria'],
    ),
  ];

  return buildGenericDomainReport(
    ctx,
    'life-events-timing',
    [
      { h: 1, ...getHouseLabel(1) },
      { h: 5, ...getHouseLabel(5) },
      { h: 7, ...getHouseLabel(7) },
      { h: 9, ...getHouseLabel(9) },
      { h: 10, ...getHouseLabel(10) },
    ],
    [
      { varga: 'D9', house: 1, relevanceEn: 'Navamsha maturation context', relevanceHi: 'नवांश परिपक्वता संदर्भ' },
      { varga: 'D10', house: 10, relevanceEn: 'Dashamsha career timing anchor', relevanceHi: 'दशमांश करियर समय' },
    ],
    ['Jupiter', 'Saturn', 'Sun', 'Moon'],
    [],
    refs,
    [],
    ({ timing }) => {
      const merged: TimingWindowEntry[] = [...timing];
      if (canonicalMarriage.primaryWindow) {
        merged.push({
          system: 'Canonical Marriage',
          labelEn: `Marriage Window: ${canonicalMarriage.primaryWindow.mdLord} → ${canonicalMarriage.primaryWindow.adLord}`,
          labelHi: `विवाह अवधि: ${PLANET_HI[canonicalMarriage.primaryWindow.mdLord] || canonicalMarriage.primaryWindow.mdLord} → ${PLANET_HI[canonicalMarriage.primaryWindow.adLord] || canonicalMarriage.primaryWindow.adLord}`,
          periodStr: `${canonicalMarriage.primaryWindow.startYear}–${canonicalMarriage.primaryWindow.endYear}`,
          status: 'calculated',
          detailEn: canonicalMarriage.primaryWindow.reasonEn,
          detailHi: canonicalMarriage.primaryWindow.reasonHi,
        });
      }
      return {
        summaryEn: `Cross-method timing overview combining independent Vedic Dashas (Vimshottari + Chara) and Western/Hellenistic time-lords (Annual Profection age ${ctx.hellenistic.profection.age}, ZR, Firdaria).`,
        summaryHi: `स्वतंत्र वैदिक दशा (विंशोत्तरी व चर दशा) तथा हेलेनिस्टिक समय-चक्र (प्रोफेक्शन आयु ${ctx.hellenistic.profection.age}, ZR, फिरदरिया) का एकीकृत समय अवलोकन।`,
        synthesisEn: 'Look for multi-system convergence (e.g., Vedic Dasha lord activating the same life theme as the Hellenistic Profected House / Lord of the Year) rather than relying on any single timing trigger.',
        synthesisHi: 'किसी एक संकेत के बजाय वैदिक दशा और हेलेनिस्टिक प्रोफेक्शन के पारस्परिक मिलान (convergence) को प्राथमिकता दें।',
        jaiminiEn: [`Active Chara Dasha and Arudha axes provide an independent Rashi-based timing cross-check.`],
        jaiminiHi: [`सक्रिय चर दशा स्वतंत्र राशि-आधारित समय जाँच प्रदान करती है।`],
        customTiming: merged,
      };
    },
  );
}

function computeSelfPersonalityReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const ak = (ctx.jaimini.karakas || []).find((k) => k.role === 'AK');
  const refs = [
    mkVerifiedRef(
      'self-lagna-moon-sun',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 6–7 (D9 Navamsha), Ch. 12 (Tanu Bhava H1), Ch. 24 (Bhava Lords)',
      'Lagna (temperament & agency), Moon (emotional response & mind), Sun (vitality & self-expression), and D9 (inner maturation) outline personality symbolism.',
      'Evaluate H1/L1, Moon, Sun, Mercury, Atmakaraka, and D9 Lagna.',
      ['H1', 'Moon', 'Sun', 'Mercury', 'AK', 'D9'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'self-personality',
    [
      { h: 1, ...getHouseLabel(1) },
      { h: 3, ...getHouseLabel(3) },
      { h: 5, ...getHouseLabel(5) },
    ],
    [
      { varga: 'D9', house: 1, relevanceEn: 'Navamsha inner temperament & values', relevanceHi: 'नवांश आंतरिक स्वभाव व मूल्य' },
      { varga: 'D1', house: 1, relevanceEn: 'Natal self-expression & agency', relevanceHi: 'मूल लग्न व आत्म-अभिव्यक्ति' },
    ],
    ['Sun', 'Moon', 'Mercury'],
    [],
    refs,
    [
      {
        en: 'Personality symbolism is NOT a verified psychological assessment and NEVER diagnoses mental-health conditions.',
        hi: 'व्यक्तित्व संकेत कोई मनोवैज्ञानिक या मानसिक स्वास्थ्य निदान नहीं हैं।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Personality & inner life anchored by Lagna H1 (${houses[0].strengthTier}), initiative H3 (${houses[1].strengthTier}), and intellect H5 (${houses[2].strengthTier}). Atmakaraka: ${ak?.planet || 'n/a'}.`,
      summaryHi: `व्यक्तित्व व आंतरिक जीवन: लग्न (${houses[0].strengthTier}), पराक्रम भाव 3 (${houses[1].strengthTier}) व बुद्धि भाव 5 (${houses[2].strengthTier})। आत्मकारक: ${ak ? PLANET_HI[ak.planet] || ak.planet : 'उपलब्ध नहीं'}।`,
      synthesisEn: 'Compare Vedic Lagna/Moon/AK against Western Sun/Moon/Ascendant Big Three for balanced self-reflection without deterministic labeling.',
      synthesisHi: 'संतुलित आत्म-अवलोकन के लिए वैदिक लग्न/चंद्र/AK का सायण सूर्य/चंद्र/लग्न से मिलान करें।',
      jaiminiEn: [`Atmakaraka (AK): ${ak?.planet || 'Unavailable'}`, `Arudha Lagna (AL): ${findArudhaSign(ctx, 1)}`],
      jaiminiHi: [`आत्मकारक (AK): ${ak ? PLANET_HI[ak.planet] || ak.planet : 'उपलब्ध नहीं'}`, `आरूढ़ लग्न (AL): ${findArudhaSign(ctx, 1)}`],
    }),
  );
}

function computeTravelMigrationReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const refs = [
    mkVerifiedRef(
      'travel-h3-h9-h12',
      'Brihat Parashara Hora Shastra (BPHS)',
      'Maharshi Parashara (trans. R. Santhanam)',
      'Parashari',
      'Ch. 14 (H3), Ch. 15 (H4), Ch. 20 (H9), Ch. 23 (Vyaya Bhava H12 — Foreign Travels)',
      '3rd house (short/domestic travel), 9th (long journeys & pilgrimage), 12th (foreign lands), 4th (home base/return), and Rahu/Moon indicate mobility themes.',
      'Evaluate H3, H9, H12, H4, D4, and Rahu/Moon/Jupiter.',
      ['H3', 'H9', 'H12', 'H4', 'D4', 'Rahu', 'Moon'],
    ),
  ];
  return buildGenericDomainReport(
    ctx,
    'travel-migration',
    [
      { h: 3, ...getHouseLabel(3) },
      { h: 9, ...getHouseLabel(9) },
      { h: 12, ...getHouseLabel(12) },
      { h: 4, ...getHouseLabel(4) },
    ],
    [
      { varga: 'D4', house: 4, relevanceEn: 'Residential stability vs relocation in D4', relevanceHi: 'चतुर्थांश निवास/स्थानांतरण भाव' },
      { varga: 'D9', house: 9, relevanceEn: 'Long journeys & dharma travel in D9', relevanceHi: 'नवांश लंबी यात्रा भाव' },
    ],
    ['Moon', 'Rahu', 'Jupiter'],
    [],
    refs,
    [
      {
        en: 'Short-term travel and permanent migration are distinct themes. Visa, citizenship, or immigration approval is never guaranteed by astrology.',
        hi: 'अल्पकालिक यात्रा व स्थायी प्रवास अलग विषय हैं। वीज़ा या आव्रजन स्वीकृति की गारंटी नहीं दी जाती।',
      },
    ],
    ({ houses }) => ({
      summaryEn: `Mobility profile: short travel H3 (${houses[0].strengthTier}), long journeys/pilgrimage H9 (${houses[1].strengthTier}), foreign axis H12 (${houses[2].strengthTier}), home anchor H4 (${houses[3].strengthTier}).`,
      summaryHi: `यात्रा व प्रवास विश्लेषण: छोटी यात्रा H3 (${houses[0].strengthTier}), लंबी/तीर्थयात्रा H9 (${houses[1].strengthTier}), विदेश H12 (${houses[2].strengthTier}) व गृह आधार H4 (${houses[3].strengthTier})।`,
      synthesisEn: 'Distinguish temporary travel triggers (transit/AD) from permanent relocation (strong H12/Rahu coupled with movable/D4 shifts).',
      synthesisHi: 'अस्थायी यात्रा व स्थायी स्थानांतरण को अलग-अलग दशा/गोचर से परखें।',
      jaiminiEn: [`Arudha of 4th (A4 - home base): ${findArudhaSign(ctx, 4)}`],
      jaiminiHi: [`चतुर्थ आरूढ़ (A4 - निवास आधार): ${findArudhaSign(ctx, 4)}`],
    }),
  );
}

function computeSanyasaRenunciationReport(ctx: SharedEngineContext): ProfessionalDomainReport {
  const ak = (ctx.jaimini.karakas || []).find((k) => k.role === 'AK');
  const karakamshaSign = ctx.jaimini.karakamsha?.karakamshaSignName || 'Unavailable';
  const refs = [
    mkVerifiedRef(
      'sanyasa-moksha-trikona',
      'Brihat Jataka & Phaladeepika (Pravrajya Yoga)',
      'Varahamihira / Mantreswara',
      'Parashari',
      'Brihat Jataka Ch. 15 (Pravrajyāyogādhyāyaḥ); Phaladeepika Ch. 27 (Pravrajya Yoga)',
      'Examines Moksha Trikona (H4, H8, H12), H9 Dharma, Ketu, Saturn, Atmakaraka, Karakamsha, and D20 Vimshamsha. Never declares formal Sanyasa from a single placement.',
      'Evaluate H4/H8/H9/H12 strength, Ketu/Saturn links, AK/Karakamsha, D20 Vimshamsha, and Western H9/H12/Saturn.',
      ['H4', 'H8', 'H9', 'H12', 'Ketu', 'Saturn', 'AK', 'Karakamsha', 'D20'],
      'Classical Pravrajya chapters verified (wisdomlib.org); modern 6-stage distinction is an ethical software framework.',
    ),
  ];

  return buildGenericDomainReport(
    ctx,
    'sanyasa-renunciation',
    [
      { h: 4, ...getHouseLabel(4) },
      { h: 8, ...getHouseLabel(8) },
      { h: 9, ...getHouseLabel(9) },
      { h: 12, ...getHouseLabel(12) },
    ],
    [
      { varga: 'D20', house: 1, relevanceEn: 'Primary Vimshamsha spiritual lagna', relevanceHi: 'विंशांश आध्यात्मिक लग्न' },
      { varga: 'D20', house: 9, relevanceEn: 'Vimshamsha dharma & guru lineage', relevanceHi: 'विंशांश धर्म/गुरु भाव' },
      { varga: 'D20', house: 12, relevanceEn: 'Vimshamsha contemplation & liberation', relevanceHi: 'विंशांश ध्यान/मोक्ष भाव' },
      { varga: 'D9', house: 12, relevanceEn: 'Navamsha inner detachment', relevanceHi: 'नवांश वैराग्य भाव' },
    ],
    ['Ketu', 'Saturn', 'Jupiter'],
    [],
    refs,
    [
      {
        en: 'Distinction required: Spiritual inclination, meditation, religious interest, temporary withdrawal, voluntary simplicity, formal Sanyasa, and established monastic life are distinct stages. No single Yoga declares anyone a Sanyasi.',
        hi: 'स्पष्ट भेद आवश्यक: आध्यात्मिक रुचि, ध्यान, अस्थायी एकांत, सादा जीवन, औपचारिक संन्यास और मठवासी जीवन अलग-अलग अवस्थाएँ हैं।',
      },
    ],
    ({ houses, supporting, contradictory }) => {
      const h12 = houses[3];
      const ketu = ctx.planetMap.get('Ketu');
      const ketuHouse = ketu ? wholeSignHouse(ctx.ascSign, ketu.signIndex) : 0;
      const mokshaKetu = [4, 8, 9, 12].includes(ketuHouse);
      if (mokshaKetu) {
        supporting.push({
          en: `Ketu in H${ketuHouse} falls in Moksha/Dharma axis — traditional indicator of contemplative depth (not standalone formal Sanyasa).`,
          hi: `केतु भाव ${ketuHouse} (मोक्ष/धर्म अक्ष) में है — यह चिंतनशील प्रवृत्ति का संकेत है, केवल औपचारिक संन्यास का प्रमाण नहीं।`,
        });
      }
      const multiCount =
        (mokshaKetu ? 1 : 0) +
        (h12.strengthTier === 'strong' ? 1 : 0) +
        (houses[2].strengthTier === 'strong' ? 1 : 0) +
        (houses[0].strengthTier === 'strained' ? 1 : 0);

      const stageEn =
        multiCount >= 3
          ? 'Strong multi-factor Vairagya / detachment themes (still requires personal choice & context — never automatically declares formal Sanyasa).'
          : multiCount === 2
            ? 'Moderate spiritual inclination & reflective depth (compatible with householder spirituality or voluntary simplicity).'
            : 'Balanced worldly-spiritual pattern (spiritual interest does not equate to renunciation or monasticism).';
      const stageHi =
        multiCount >= 3
          ? 'बहु-कारकीय वैराग्य व गहन आध्यात्मिक संकेत (व्यक्तिगत निर्णय व संदर्भ अनिवार्य; स्वतः संन्यास की घोषणा नहीं)।'
          : multiCount === 2
            ? 'मध्यम आध्यात्मिक रुचि व चिंतनशीलता (गृहस्थ आध्यात्मिकता या सादे जीवन के अनुकूल)।'
            : 'संतुलित लौकिक व आध्यात्मिक प्रवृत्ति।';

      // Western H9/H12/Saturn context note
      const wSat = ctx.western.planets.find((p) => p.id === 'Saturn');
      const westernNoteEn = wSat
        ? `Western tropical Saturn in ${wSat.signNameEn} (H${wSat.house}) alongside H9/H12 themes provides an independent psychological/Hellenistic perspective.`
        : 'Western Saturn/H9/H12 evaluated independently.';
      if (contradictory.length === 0 && multiCount < 2) {
        contradictory.push({
          en: 'Absence of multiple converging Pravrajya factors favors integrated worldly + spiritual life.',
          hi: 'एकाधिक प्रव्रज्या योगों के अभाव में संतुलित गृहस्थ/व्यावहारिक जीवन अधिक संभावित।',
        });
      }
      return {
        summaryEn: `${stageEn} Atmakaraka: ${ak?.planet || 'n/a'}, Karakamsha: ${karakamshaSign}. ${westernNoteEn}`,
        summaryHi: `${stageHi} आत्मकारक: ${ak ? PLANET_HI[ak.planet] || ak.planet : 'उपलब्ध नहीं'}, कारकांश: ${karakamshaSign}।`,
        synthesisEn: 'Keep the 6 stages distinct: (1) Spiritual inclination, (2) Vairagya, (3) Temporary withdrawal, (4) Voluntary simplicity, (5) Formal Sanyasa, (6) Established monastic life. User-reported status always governs real-world framing.',
        synthesisHi: '६ अवस्थाओं में भेद रखें: आध्यात्मिक रुचि, वैराग्य, अस्थायी एकांत, सादा जीवन, औपचारिक संन्यास और मठवासी जीवन।',
        jaiminiEn: [
          `Atmakaraka (AK): ${ak?.planet || 'Unavailable'}`,
          `Karakamsha (AK in D9): ${karakamshaSign}`,
        ],
        jaiminiHi: [
          `आत्मकारक (AK): ${ak ? PLANET_HI[ak.planet] || ak.planet : 'उपलब्ध नहीं'}`,
          `कारकांश (D9 में AK): ${karakamshaSign}`,
        ],
      };
    },
  );
}

export function computeProfessionalDomainReport(
  chart: ChartData,
  domainId: ProfessionalDomainId,
  options?: { targetDateIso?: string; lifeContext?: LifeContextProfile | null },
): ProfessionalDomainReport {
  const ctx = buildSharedEngineContext(chart, options?.targetDateIso);
  let report: ProfessionalDomainReport;
  switch (domainId) {
    case 'self-personality': report = computeSelfPersonalityReport(ctx); break;
    case 'parents': report = computeParentsReport(ctx); break;
    case 'siblings': report = computeSiblingsReport(ctx); break;
    case 'children': report = computeChildrenReport(ctx); break;
    case 'spouse-marriage': report = computeSpouseMarriageReport(ctx); break;
    case 'friends-social': report = computeFriendsSocialReport(ctx); break;
    case 'sexuality-intimacy': report = computeSexualityIntimacyReport(ctx); break;
    case 'home-property': report = computeHomePropertyReport(ctx); break;
    case 'vehicles-luxury': report = computeVehiclesLuxuryReport(ctx); break;
    case 'hobbies-interests': report = computeHobbiesInterestsReport(ctx); break;
    case 'marital-affairs': report = computeMaritalAffairsReport(ctx); break;
    case 'education-intelligence': report = computeEducationReport(ctx); break;
    case 'profession-career': report = computeCareerReport(ctx); break;
    case 'financial-wealth': report = computeWealthReport(ctx); break;
    case 'health-vitality': report = computeHealthReport(ctx); break;
    case 'travel-migration': report = computeTravelMigrationReport(ctx); break;
    case 'life-events-timing': report = computeLifeEventsTimingReport(ctx); break;
    case 'sanyasa-renunciation': report = computeSanyasaRenunciationReport(ctx); break;
  }

  // Attach Universal Life Circumstances Context Evaluation (never modifies astronomical math!)
  const contextReport = evaluateDomainContext(domainId, options?.lifeContext);
  report.contextReport = contextReport;

  // Prepend rich, chart-driven bilingual PREDICTIONS (nature, temperament, profession, bonding, timing)
  // ahead of the raw house/lord/Varga calculation breakdown so every domain delivers real predictions!
  const richPred = buildRichDomainPredictions(
    ctx,
    domainId,
    report.vedicAnalysis.housesEvaluated,
    contextReport,
  );
  const sourceBankHits = evaluateSourceBankForDomain(ctx, domainId);
  if (richPred.findings.length > 0 || sourceBankHits.length > 0) {
    report.mainFindings = [...richPred.findings, ...sourceBankHits, ...report.mainFindings];
  }
  if (richPred.summaryEn) {
    report.executiveSummary = {
      en: richPred.summaryEn,
      hi: richPred.summaryHi,
    };
  }

  // Apply respectful, context-aware reframing when user reports deceased parents, orphanhood, Sanyasa, etc.
  if (contextReport.contextualGuidance.length > 0) {
    const firstG = contextReport.contextualGuidance[0];
    report.finalSynthesis = {
      en: `[Context Adjustment] ${firstG.en} ${report.finalSynthesis.en}`,
      hi: `[संदर्भ समायोजन] ${firstG.hi} ${report.finalSynthesis.hi}`,
    };
  }
  if (domainId === 'parents' && contextReport.flags.bothParentsDeceased) {
    report.executiveSummary = {
      en: 'Both parents reported deceased — present-tense relationship, lifespan, and health warnings are suppressed. Report focuses on family history, upbringing legacy, ancestral lineage (D12), and emotional imprint.',
      hi: 'दोनों माता-पिता दिवंगत बताए गए हैं — वर्तमान संबंध, आयु व स्वास्थ्य चेतावनियाँ निलंबित कर दी गई हैं। यह रिपोर्ट पारिवारिक इतिहास, संस्कार व पैतृक विरासत (D12) पर केंद्रित है।',
    };
  } else if (domainId === 'parents' && (contextReport.flags.fatherDeceased || contextReport.flags.motherDeceased)) {
    const decEn = contextReport.flags.fatherDeceased ? 'Father' : 'Mother';
    const decHi = contextReport.flags.fatherDeceased ? 'पिता' : 'माता';
    report.executiveSummary = {
      en: `${decEn} reported deceased — present-tense predictions, lifespan, and health warnings for ${decEn} are suppressed (treated strictly as past-life history & family impact). ${report.executiveSummary.en}`,
      hi: `${decHi} दिवंगत बताए गए हैं — उनके लिए वर्तमान भविष्यवाणियाँ व स्वास्थ्य चेतावनियाँ निलंबित हैं। ${report.executiveSummary.hi}`,
    };
  } else if (domainId === 'parents' && contextReport.flags.orphanOrNonParental) {
    report.executiveSummary = {
      en: 'Non-parental / orphan upbringing reported — biological parent indicators are presented strictly as traditional symbolism, separate from actual caregiving environment.',
      hi: 'गैर-पारंपरिक / अनाथ पालन-पोषण स्थिति — जैविक संकेतक केवल पारंपरिक प्रतीक के रूप में प्रस्तुत हैं, वास्तविक देखभाल से अलग।',
    };
  }
  if (domainId === 'spouse-marriage' && contextReport.flags.isSanyasiOrMonastic) {
    report.executiveSummary = {
      en: 'Renunciate / celibate lifestyle reported — assumed marriage timing and spouse predictions are suppressed. H7/D9 retained solely for broader public/dharma relations.',
      hi: 'संन्यास/ब्रह्मचर्य जीवनशैली — विवाह समय व जीवनसाथी अनुमान निलंबित हैं।',
    };
  }
  if (domainId === 'children' && contextReport.flags.isSanyasiOrMonastic) {
    report.executiveSummary = {
      en: 'Renunciate / monastic lifestyle reported — conventional childbirth timing suppressed. H5/D7 reframed toward teaching, mentorship, and intellectual/spiritual legacy.',
      hi: 'संन्यास/मठवासी जीवन — पारंपरिक संतान समय निलंबित; पंचम भाव/D7 शिक्षण व शिष्य-परंपरा संदर्भ में।',
    };
  }
  if (domainId === 'siblings' && contextReport.flags.isOnlyChild) {
    report.executiveSummary = {
      en: 'Only-child context reported — sibling count/temperament narratives suppressed. H3/D3 retained for courage, communication, and peer alliances.',
      hi: 'इकलौती संतान स्थिति — भाई-बहन संख्या व स्वभाव व्याख्या निलंबित; H3/D3 केवल साहस व संवाद संदर्भ में।',
    };
  }

  return report;
}

export function computeIntegratedLifeAnalysis(
  chart: ChartData,
  options?: { targetDateIso?: string; lifeContext?: LifeContextProfile | null },
): IntegratedLifeAnalysisReport {
  const ctx = buildSharedEngineContext(chart, options?.targetDateIso);
  const reports = PROFESSIONAL_DOMAINS.map((d) =>
    computeProfessionalDomainReport(chart, d.id, options),
  );

  const domainSummaries = reports.map((r) => ({
    domain: r.domain,
    evidenceStrength: r.evidenceStrength,
    headlineEn: r.executiveSummary.en,
    headlineHi: r.executiveSummary.hi,
    supportingCount: r.supportingFactors.length,
    contradictoryCount: r.contradictoryFactors.length,
  }));

  const strong = reports.filter((r) => r.evidenceStrength === 'Strong Traditional Indicators');
  const conflicting = reports.filter((r) => r.evidenceStrength === 'Conflicting Indicators');

  const timingReport = reports.find((r) => r.domain.id === 'life-events-timing');
  const keyConvergences: BilingualText[] = strong.map((r) => ({
    en: `${r.domain.titleEn}: Strong traditional indicators (${r.supportingFactors.length} supportive, ${r.contradictoryFactors.length} caution).`,
    hi: `${r.domain.titleHi}: प्रबल पारंपरिक संकेत (${r.supportingFactors.length} सहायक, ${r.contradictoryFactors.length} सावधानी)।`,
  }));
  const keyDivergences: BilingualText[] = conflicting.map((r) => ({
    en: `${r.domain.titleEn}: Mixed/conflicting signals (${r.supportingFactors.length} vs. ${r.contradictoryFactors.length}).`,
    hi: `${r.domain.titleHi}: मिश्रित/विरोधाभासी संकेत (${r.supportingFactors.length} बनाम ${r.contradictoryFactors.length})।`,
  }));

  return {
    generatedAtIso: new Date(ctx.targetMs).toISOString(),
    birthTimeMissing: ctx.birthTimeMissing,
    overallOverview: {
      en: `Integrated multi-method synthesis across ${reports.length} independent life domains (${strong.length} strong traditional, ${conflicting.length} conflicting). Vedic sidereal and Western tropical engines are computed independently.`,
      hi: `${reports.length} स्वतंत्र जीवन विषयों का एकीकृत बहु-पद्धति संश्लेषण (${strong.length} प्रबल, ${conflicting.length} मिश्रित)। वैदिक निरयण और वेस्टर्न सायण गणनाएँ पूर्णतः स्वतंत्र हैं।`,
    },
    domainSummaries,
    crossDomainTimingHighlights: timingReport?.timingAnalysis ?? [],
    keyConvergences,
    keyDivergences,
    crossDomain: computeCrossDomainIntelligence(chart, reports),
    limitations: defaultLimitations(ctx.birthTimeMissing, [
      {
        en: 'Integrated Life Analysis aggregates all independent domain reports plus cross-domain intelligence (life patterns, delayed results, birth-time sensitivity ±1/±2/±5/±10m) without reproducing the retired generic 360° Snapshot Dossier.',
        hi: 'एकीकृत जीवन विश्लेषण सभी स्वतंत्र रिपोर्टों व अंतर-क्षेत्रीय इंजन (समय-संवेदनशीलता सहित) को संयोजित करता है।',
      },
    ]),
  };
}
