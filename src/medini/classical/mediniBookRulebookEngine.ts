import type { AyanamsaId, NodeMode } from '../../astro/types';
import {
  computeMediniEclipsesForYear,
  computeMediniSnapshot,
  type MediniPlanetaryBody,
} from '../astronomy/mediniCalculationEngine';

export type RuleValidationStatus = 'source_verified' | 'ambiguous_ocr' | 'incomplete_source' | 'software_derived';

export interface StructuredMediniPrediction {
  ruleId: string;
  chapterRef: string;
  pageRef: string;
  titleEn: string;
  titleHi: string;
  subject: string;
  indicationHi: string;
  indicationEn: string;
  astrologicalBasis: string;
  supportingRules: string[];
  contradictoryRules: string[];
  duration?: string;
  validationStatus: RuleValidationStatus;
}

export interface GrahaCharPlanetEvaluation {
  planetId: string;
  signName: string;
  nakshatraName: string;
  pada: number;
  motionState: 'Retrograde' | 'Direct';
  commodityTrend: 'तेजी (Bullish)' | 'मंदी (Bearish)' | 'मिश्रित (Mixed)';
  indicationHi: string;
  indicationEn: string;
  ruleId: string;
  validationStatus: RuleValidationStatus;
}

export interface MediniBookRulebookReport {
  computedAtUtc: string;
  year: number;
  month: number;
  samvatsaraGroupLord: { group: string; lord: string; ruleId: string };
  angaAfflictions: StructuredMediniPrediction[];
  nakshatraSankhyaBodhak: {
    sunCategory: 'Sun' | 'Moon';
    moonCategory: 'Sun' | 'Moon';
    sunGender: 'Purusha' | 'Stri' | 'Napunsaka';
    moonGender: 'Purusha' | 'Stri' | 'Napunsaka';
    resultHi: string;
    resultEn: string;
    ruleIds: string[];
  };
  planetaryRainfallYogas: StructuredMediniPrediction[];
  prashnaRainfall: StructuredMediniPrediction[];
  grahaCharMonthly: GrahaCharPlanetEvaluation[];
  conflictingTrendsCount: number;
  eclipseMonthRules: StructuredMediniPrediction[];
}

const SUN_CATEGORY_NAKS = new Set([
  'Rohini', 'Mrigashira', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra',
  'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Moola', 'Shatabhisha', 'Purva Bhadrapada',
]);

const STRI_NAKS = new Set([
  'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
  'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
]);

const NAPUNSAKA_NAKS = new Set(['Vishakha', 'Anuradha', 'Jyeshtha']);

const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

function getNakGender(nakName: string): 'Purusha' | 'Stri' | 'Napunsaka' {
  if (STRI_NAKS.has(nakName)) return 'Stri';
  if (NAPUNSAKA_NAKS.has(nakName)) return 'Napunsaka';
  return 'Purusha';
}

/**
 * Evaluates Chapters 1, 5, 6, 10 & 11 rules from "मेदिनीय ज्योतिष.pdf" (117 pages)
 * strictly preserving Rule IDs, page citations, supporting/contradictory separation,
 * and validation status without inventing weights.
 */
export function evaluateMediniBookRulebook(params: {
  year: number;
  monthZeroIndexed?: number;
  utcMs?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  utcOffsetMinutes?: number;
}): MediniBookRulebookReport {
  const year = params.year;
  const month = params.monthZeroIndexed ?? new Date().getUTCMonth();
  const utcMs = params.utcMs ?? Date.UTC(year, month, 15, 6, 0, 0);
  const ayanamsha: AyanamsaId = params.ayanamsha || 'lahiri';
  const nodeMode: NodeMode = params.nodeMode || 'mean';
  const latitude = params.latitude ?? 28.6139;
  const longitude = params.longitude ?? 77.209;
  const timezone = params.timezone ?? 'Asia/Kolkata';
  const utcOffsetMinutes = params.utcOffsetMinutes ?? 330;

  const snap = computeMediniSnapshot({
    utcMs,
    latitude,
    longitude,
    timezone,
    utcOffsetMinutes,
    ayanamsha,
    nodeMode,
  });

  const byId = new Map<string, MediniPlanetaryBody>(snap.planets.map((p) => [p.id, p]));

  // M1-004: 20-20 Samvatsara Group Lord aligned with Shaka Prabhava standard (Saka 1948 = 2026 CE -> #40 Parabhava, Vishnu group 21-40)
  const sakaYear = year - 78;
  const samIndex = (((sakaYear + 11) % 60) + 60) % 60 + 1;
  const samvatsaraGroupLord =
    samIndex <= 20
      ? { group: '1–20 (प्रभव–व्यय)', lord: 'ब्रह्मा (Brahma)', ruleId: 'M1-004' }
      : samIndex <= 40
        ? { group: '21–40 (सर्वजित–पराभव)', lord: 'विष्णु (Vishnu)', ruleId: 'M1-004' }
        : { group: '41–60 (प्लवंग–क्षय)', lord: 'शिव (Shiva)', ruleId: 'M1-004' };

  // M1-006: Samvatsara Body-Part Nakshatra Afflictions (p. 22)
  const angaDefs = [
    { partHi: 'शरीर (Body)', naks: ['Krittika', 'Rohini'], fruitHi: 'मनुष्यों को वायु का भय', fruitEn: 'Wind / respiratory distress indicated for populace' },
    { partHi: 'नाभि (Navel)', naks: ['Purva Ashadha', 'Uttara Ashadha'], fruitHi: 'क्षुधाजन्य भय (खाद्यान्न चिंता)', fruitEn: 'Food scarcity / hunger anxiety' },
    { partHi: 'हृदय (Heart)', naks: ['Ashlesha'], fruitHi: 'धान्य को भय (फसल क्षति)', fruitEn: 'Risk to grain crops' },
    { partHi: 'पुष्प (Flower)', naks: ['Magha'], fruitHi: 'बच्चों को रोग आदि से कष्ट', fruitEn: 'Health distress to children' },
  ];
  const angaAfflictions: StructuredMediniPrediction[] = [];
  for (const anga of angaDefs) {
    const maleficsInAnga = snap.planets.filter((p) => MALEFICS.has(p.id) && anga.naks.includes(p.nakshatraName));
    if (maleficsInAnga.length > 0) {
      angaAfflictions.push({
        ruleId: 'M1-006',
        chapterRef: 'Chapter 1 — Samvatsara Anga',
        pageRef: 'p. 22',
        titleEn: `Samvatsara Anga Affliction: ${anga.partHi}`,
        titleHi: `संवत्सर अंग वेध: ${anga.partHi}`,
        subject: anga.naks.join(' / '),
        indicationHi: anga.fruitHi,
        indicationEn: anga.fruitEn,
        astrologicalBasis: `${maleficsInAnga.map((p) => `${p.id} in ${p.nakshatraName}`).join(', ')}`,
        supportingRules: ['M1-001', 'M1-002'],
        contradictoryRules: [],
        validationStatus: 'source_verified',
      });
    }
  }

  // M6-003..006: Nakshatra Sankhya Bodhak & Gender (p. 59-60)
  const sun = byId.get('Sun');
  const moon = byId.get('Moon');
  const sunNak = sun?.nakshatraName || 'Ashwini';
  const moonNak = moon?.nakshatraName || 'Rohini';
  const sunCategory = SUN_CATEGORY_NAKS.has(sunNak) ? 'Sun' : 'Moon';
  const moonCategory = SUN_CATEGORY_NAKS.has(moonNak) ? 'Sun' : 'Moon';
  const sunGender = getNakGender(sunNak);
  const moonGender = getNakGender(moonNak);

  const catFruit =
    sunCategory === 'Sun' && moonCategory === 'Sun'
      ? { hi: 'सूर्य+सूर्य श्रेणी: वायु अधिक चले', en: 'Sun+Sun category: strong winds' }
      : sunCategory === 'Moon' && moonCategory === 'Moon'
        ? { hi: 'चंद्र+चंद्र श्रेणी: वर्षा का अभाव', en: 'Moon+Moon category: lack of rain' }
        : { hi: 'सूर्य+चंद्र मिश्र श्रेणी: वर्षा का योग', en: 'Sun+Moon mixed category: rainfall indicated' };

  const genderFruit =
    sunGender === 'Purusha' && moonGender === 'Purusha'
      ? { hi: 'पुरुष+पुरुष संज्ञा: अधिक गर्मी, आकाश साफ', en: 'Purusha+Purusha: heat & clear skies' }
      : sunGender === 'Stri' && moonGender === 'Stri'
        ? { hi: 'स्त्री+स्त्री संज्ञा: हवा चले या बादल छाए रहें', en: 'Stri+Stri: wind or cloudy skies' }
        : (sunGender === 'Stri' && moonGender === 'Purusha') || (sunGender === 'Purusha' && moonGender === 'Stri')
          ? { hi: 'स्त्री+पुरुष संज्ञा: उत्तम वर्षा', en: 'Stri+Purusha: good rainfall' }
          : sunGender === 'Napunsaka' && moonGender === 'Napunsaka'
            ? { hi: 'नपुंसक+नपुंसक संज्ञा: हवा व अधिक गर्मी', en: 'Napunsaka+Napunsaka: wind & heat' }
            : { hi: 'नपुंसक मिश्र संज्ञा: बूंदाबांदी', en: 'Mixed Napunsaka: light drizzle' };

  // M6-016: Planetary Rainfall Yogas (selected exact testable rules from the 20 listed on p. 65-66)
  const mer = byId.get('Mercury');
  const jup = byId.get('Jupiter');
  const ven = byId.get('Venus');
  const mar = byId.get('Mars');
  const sat = byId.get('Saturn');
  const rah = byId.get('Rahu');

  const planetaryRainfallYogas: StructuredMediniPrediction[] = [];
  if (mer && ven && mer.signIndex === ven.signIndex) {
    const jupAspect = jup && ((jup.signIndex - mer.signIndex + 12) % 12 === 0 || (jup.signIndex - mer.signIndex + 12) % 12 === 4 || (jup.signIndex - mer.signIndex + 12) % 12 === 6 || (jup.signIndex - mer.signIndex + 12) % 12 === 8);
    planetaryRainfallYogas.push({
      ruleId: jupAspect ? 'M6-016-R2' : 'M6-016-R1',
      chapterRef: 'Chapter 6 — Graha Yoga Rainfall',
      pageRef: 'p. 65',
      titleEn: jupAspect ? 'Budha–Shukra Conjunction with Guru Aspect' : 'Budha–Shukra Conjunction',
      titleHi: jupAspect ? 'बुध–शुक्र युति व गुरु दृष्टि योग' : 'बुध–शुक्र युति योग',
      subject: 'Rainfall / Weather',
      indicationHi: jupAspect ? 'बहुत वर्षा का योग (गुरु दृष्टि सहित)।' : 'यदि क्रूर ग्रहों से संबंधित हों तो वर्षा में कमी; शुभ योग में सामान्य।',
      indicationEn: jupAspect ? 'Heavy rainfall indicated (with Jupiter aspect).' : 'Reduced rain if afflicted by malefics; normal if unafflicted.',
      astrologicalBasis: `Mercury & Venus in ${mer.signName}${jupAspect ? ` with Jupiter in ${jup?.signName}` : ''}`,
      supportingRules: ['M6-004'],
      contradictoryRules: [],
      validationStatus: 'source_verified',
    });
  }
  if (sun && jup && sun.signIndex === jup.signIndex) {
    planetaryRainfallYogas.push({
      ruleId: 'M6-016-R9',
      chapterRef: 'Chapter 6 — Graha Yoga Rainfall',
      pageRef: 'p. 66',
      titleEn: 'Sun–Jupiter Same-Sign Rainfall Yoga',
      titleHi: 'सूर्य–गुरु एक राशि वर्षा योग',
      subject: 'Rainfall Duration',
      indicationHi: 'गुरु के अस्त होने तक वर्षा के संकेत।',
      indicationEn: 'Rainfall indicated until Jupiter becomes combust.',
      astrologicalBasis: `Sun and Jupiter both in ${sun.signName}`,
      supportingRules: ['M6-016-R10'],
      contradictoryRules: [],
      validationStatus: 'source_verified',
    });
  }
  if (ven && sat && ven.signIndex === sat.signIndex) {
    planetaryRainfallYogas.push({
      ruleId: 'M6-016-R14',
      chapterRef: 'Chapter 6 — Graha Yoga Rainfall',
      pageRef: 'p. 66',
      titleEn: 'Venus–Saturn Conjunction (Low Rain)',
      titleHi: 'शुक्र–शनि युति (अल्प वर्षा योग)',
      subject: 'Rainfall Deficit',
      indicationHi: 'कम वर्षा का शास्त्रीय संकेत।',
      indicationEn: 'Classical indication of deficient rainfall.',
      astrologicalBasis: `Venus and Saturn both in ${ven.signName}`,
      supportingRules: [],
      contradictoryRules: [],
      validationStatus: 'source_verified',
    });
  }
  if (jup?.isRetrograde || sat?.isRetrograde || mar?.isRetrograde) {
    planetaryRainfallYogas.push({
      ruleId: jup?.isRetrograde ? 'M6-016-R15' : 'M6-016-R16',
      chapterRef: 'Chapter 6 — Graha Motion Rainfall',
      pageRef: 'p. 66',
      titleEn: 'Retrograde Planetary Rain Modulation',
      titleHi: 'वक्री ग्रह वर्षा प्रभाव',
      subject: 'Rainfall & Wind',
      indicationHi: jup?.isRetrograde ? 'गुरु वक्री होना वर्षा के लिए शुभ।' : 'क्रूर ग्रहों की गति बदलने पर वर्षा में उतार-चढ़ाव।',
      indicationEn: jup?.isRetrograde ? 'Retrograde Jupiter supports rainfall.' : 'Malefic motion shifts modulate rainfall.',
      astrologicalBasis: `Retrograde: ${[jup?.isRetrograde && 'Jupiter', sat?.isRetrograde && 'Saturn', mar?.isRetrograde && 'Mars'].filter(Boolean).join(', ')}`,
      supportingRules: [],
      contradictoryRules: [],
      validationStatus: 'source_verified',
    });
  }

  // M6-018: Prashna Shastra Rainfall Check on current Lagna
  const prashnaRainfall: StructuredMediniPrediction[] = [];
  const fourthPlanets = snap.planets.filter((p) => ((p.signIndex - snap.ascendantSignIndex + 12) % 12) + 1 === 4);
  if (fourthPlanets.some((p) => p.id === 'Saturn' || p.id === 'Rahu')) {
    prashnaRainfall.push({
      ruleId: 'M6-018-4H',
      chapterRef: 'Chapter 6 — Prashna Shastra',
      pageRef: 'p. 67',
      titleEn: 'Saturn/Rahu in 4th House of Prashna',
      titleHi: 'प्रश्न लग्न के चतुर्थ भाव में शनि/राहु',
      subject: 'Instant Prashna Rainfall',
      indicationHi: 'प्रश्न कुंडली के चतुर्थ भाव में शनि या राहु होने से वर्षा में बाधा/कमी।',
      indicationEn: 'Saturn or Rahu in 4th house of Prashna indicates dry spell / delayed rain.',
      astrologicalBasis: `Lagna ${snap.ascendantSignName}; 4th house occupied by ${fourthPlanets.map((p) => p.id).join(', ')}`,
      supportingRules: [],
      contradictoryRules: [],
      validationStatus: 'source_verified',
    });
  }

  // M10: Graha Char Monthly Transit Analysis (8 planets, independent evaluations, no fake scoring)
  const transitIds = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'];
  const grahaCharMonthly: GrahaCharPlanetEvaluation[] = transitIds
    .map((pid) => byId.get(pid))
    .filter((p): p is MediniPlanetaryBody => Boolean(p))
    .map((p) => {
      const isMalefic = MALEFICS.has(p.id);
      const isRetro = p.isRetrograde;
      const commodityTrend: GrahaCharPlanetEvaluation['commodityTrend'] =
        isMalefic && isRetro
          ? 'तेजी (Bullish)'
          : !isMalefic && !isRetro
            ? 'मंदी (Bearish)'
            : 'मिश्रित (Mixed)';

      const sectorMap: Record<string, string> = {
        Sun: 'सोना, ताँबा, गेहूँ व सरसों',
        Moon: 'चाँदी, चावल, रसदार व जल उत्पाद',
        Mars: 'ताँबा, गुड़, लाल वस्तुएँ व अस्त्र',
        Mercury: 'मूँग, अरहर, सब्ज़ी व व्यापारिक बाज़ार',
        Jupiter: 'सोना, हल्दी, पीले पदार्थ व सूती वस्त्र',
        Venus: 'चाँदी, घी, चीनी व रेशमी वस्त्र',
        Saturn: 'लोहा, स्टील, मशीनरी, तिल, उड़द व कोयला',
        Rahu: 'औषधि, प्याज-लहसुन व अचानक बाज़ार उतार-चढ़ाव',
      };

      return {
        planetId: p.id,
        signName: p.signName,
        nakshatraName: p.nakshatraName,
        pada: p.pada,
        motionState: isRetro ? 'Retrograde' : 'Direct',
        commodityTrend,
        indicationHi: `${sectorMap[p.id] || p.id}: ${p.signName} (${p.nakshatraName} चरण ${p.pada}, ${isRetro ? 'वक्री' : 'मार्गी'}) — ${commodityTrend} संकेत।`,
        indicationEn: `${p.id} in ${p.signName} (${p.nakshatraName} Pada ${p.pada}, ${isRetro ? 'Retrograde' : 'Direct'}): ${commodityTrend} indication for owned commodities (AV analytical summary).`,
        ruleId: `M10-${p.id.toUpperCase()}`,
        validationStatus: 'software_derived',
      };
    });

  const hasBullish = grahaCharMonthly.some((g) => g.commodityTrend === 'तेजी (Bullish)');
  const hasBearish = grahaCharMonthly.some((g) => g.commodityTrend === 'मंदी (Bearish)');
  const conflictingTrendsCount = hasBullish && hasBearish ? grahaCharMonthly.filter((g) => g.commodityTrend !== 'मिश्रित (Mixed)').length : 0;

  // M11: Dynamic Eclipse Analysis using actual Solar & Lunar Eclipses of `year`
  const yearEclipses = computeMediniEclipsesForYear({
    year,
    latitude,
    longitude,
    ayanamsha,
    nodeMode,
    offsetMinutes: utcOffsetMinutes,
  });
  const eclipseMonthRules: StructuredMediniPrediction[] = yearEclipses.map((ec, idx) => {
    const ecSnap = computeMediniSnapshot({
      utcMs: ec.peakMs,
      latitude,
      longitude,
      timezone,
      utcOffsetMinutes,
      ayanamsha,
      nodeMode,
    });
    const ecSat = ecSnap.planets.find((p) => p.id === 'Saturn');
    const ecMar = ecSnap.planets.find((p) => p.id === 'Mars');
    const satInSameSign = ecSat?.signIndex === ec.signIndex;
    const marAspect = ecMar && ((ecMar.signIndex - ec.signIndex + 12) % 12 === 0 || (ecMar.signIndex - ec.signIndex + 12) % 12 === 3 || (ecMar.signIndex - ec.signIndex + 12) % 12 === 6 || (ecMar.signIndex - ec.signIndex + 12) % 12 === 7);

    // Check 15-day sequential pair (M4-009)
    const nextEc = yearEclipses[idx + 1];
    const daysToNext = nextEc ? (nextEc.peakMs - ec.peakMs) / 86400_000 : 999;
    let seqNoteHi = '';
    let seqNoteEn = '';
    if (daysToNext > 10 && daysToNext <= 17 && nextEc) {
      if (ec.kind === 'lunar_eclipse' && nextEc.kind === 'solar_eclipse') {
        seqNoteHi = ' 15 दिन में चंद्र ग्रहण के बाद सूर्य ग्रहण: शासक वर्ग में अनीति/अस्थिरता का संकेत (M4-009)।';
        seqNoteEn = ' Lunar eclipse followed by Solar eclipse within ~15 days: administrative/ruler friction (M4-009).';
      } else if (ec.kind === 'solar_eclipse' && nextEc.kind === 'lunar_eclipse') {
        seqNoteHi = ' 15 दिन में सूर्य ग्रहण के बाद चंद्र ग्रहण: धार्मिक प्रवृत्ति व जन-सुख का संकेत (M4-009)।';
        seqNoteEn = ' Solar eclipse followed by Lunar eclipse within ~15 days: public resilience & harmony (M4-009).';
      }
    }

    return {
      ruleId: `M11-${ec.kind === 'solar_eclipse' ? 'SOL' : 'LUN'}-${idx + 1}`,
      chapterRef: 'Chapter 11 — Grahan Phala',
      pageRef: 'p. 113–117',
      titleEn: `${ec.kind === 'solar_eclipse' ? 'Solar' : 'Lunar'} Eclipse (${ec.localDateDmy}) in ${ec.signName}`,
      titleHi: `${ec.kind === 'solar_eclipse' ? 'सूर्य' : 'चंद्र'} ग्रहण (${ec.localDateDmy}) — ${ec.signName}`,
      subject: `${ec.signName} · ${ec.nakshatraName}`,
      indicationHi: `${ec.signName} (${ec.nakshatraName} नक्षत्र) में ${ec.eclipseClass} ग्रहण।${satInSameSign ? ' शनि उसी राशि में होने से अनावृष्टि/कठिनाई का योग।' : ''}${marAspect ? ' मंगल दृष्टि से अग्निकांड व तनाव की संभावना।' : ''}${seqNoteHi}`,
      indicationEn: `${ec.eclipseClass} eclipse in ${ec.signName} (${ec.nakshatraName}).${satInSameSign ? ' Saturn in same sign increases scarcity/rigidity.' : ''}${marAspect ? ' Mars aspect elevates fire/conflict sensitivity.' : ''}${seqNoteEn}`,
      astrologicalBasis: `Peak ${ec.peakUtcIso.slice(0, 16)} UTC · Visible locally: ${ec.locallyVisibleForCoords ? 'Yes' : 'No'}`,
      supportingRules: ['M4-006', 'M4-007', 'M4-008'],
      contradictoryRules: [],
      duration: ec.durationMinutes ? `${ec.durationMinutes} min eclipse duration` : undefined,
      validationStatus: 'source_verified',
    };
  });

  return {
    computedAtUtc: new Date(utcMs).toISOString(),
    year,
    month: month + 1,
    samvatsaraGroupLord,
    angaAfflictions,
    nakshatraSankhyaBodhak: {
      sunCategory,
      moonCategory,
      sunGender,
      moonGender,
      resultHi: `${catFruit.hi} | ${genderFruit.hi}`,
      resultEn: `${catFruit.en} | ${genderFruit.en}`,
      ruleIds: ['M6-003', 'M6-004', 'M6-005', 'M6-006'],
    },
    planetaryRainfallYogas,
    prashnaRainfall,
    grahaCharMonthly,
    conflictingTrendsCount,
    eclipseMonthRules,
  };
}
