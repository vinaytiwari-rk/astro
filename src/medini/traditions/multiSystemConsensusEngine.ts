import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSamvatsara } from '../astronomy/mediniCalculationEngine';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import {
  computeMundaneAstrocartography,
  computeOuterPlanetCycles,
} from '../western/westernMundaneEngine';
import {
  computeHellenisticReport,
  computeMedievalEclipseReport,
  computePersianArabicReport,
  type HellenisticReport,
  type MedievalEclipseReport,
  type PersianArabicReport,
} from './persianHellenisticEngine';

export type TraditionStance = 'caution' | 'mixed' | 'constructive';

export interface TraditionOutputSummary {
  traditionId:
    | 'indian_samhita'
    | 'hellenistic_ptolemaic'
    | 'persian_arabic'
    | 'medieval_european'
    | 'modern_western';
  traditionNameEn: string;
  traditionNameHi: string;
  stance: TraditionStance;
  headlineEn: string;
  headlineHi: string;
  detailsEn: string;
  detailsHi: string;
  methodologyNoteEn: string;
}

export interface MultiSystemConsensusReport {
  year: number;
  computedAtUtc: string;
  latitude: number;
  longitude: number;
  timezone: string;
  traditionOutputs: TraditionOutputSummary[];
  commonThemesEn: string[];
  commonThemesHi: string[];
  conflictingIndicationsEn: string[];
  conflictingIndicationsHi: string[];
  experimentalNotesEn: string[];
  experimentalNotesHi: string[];
  raw: {
    hellenistic: HellenisticReport;
    persianArabic: PersianArabicReport;
    medieval: MedievalEclipseReport;
  };
}

const MALEFIC_LORDS = new Set(['Saturn', 'Mars', 'Sun', 'Rahu', 'Ketu']);
const BENEFIC_LORDS = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);

function classifyLordStance(lord: string): TraditionStance {
  if (MALEFIC_LORDS.has(lord)) return 'caution';
  if (BENEFIC_LORDS.has(lord)) return 'constructive';
  return 'mixed';
}

export function computeMultiSystemConsensus(params?: {
  year?: number;
  utcMs?: number;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
}): MultiSystemConsensusReport {
  const utcMs = params?.utcMs ?? Date.now();
  const year = params?.year ?? new Date(utcMs).getUTCFullYear();
  const latitude = params?.latitude ?? 28.6139;
  const longitude = params?.longitude ?? 77.209;
  const timezone = params?.timezone ?? 'Asia/Kolkata';
  const offsetMinutes = params?.offsetMinutes ?? 330;
  const ayanamsha: AyanamsaId = params?.ayanamsha ?? 'lahiri';
  const nodeMode: NodeMode = params?.nodeMode ?? 'mean';

  // 1. Indian Samhita (Samvatsara Raja/Mantri + Sarvatobhadra Chakra)
  const samvatsara = computeMediniSamvatsara({ year, ayanamsha, offsetMinutes });
  const sbc = computeSarvatobhadraReport({ utcMs, ayanamsha, nodeMode });
  const totalStressVedha = sbc.countryScores.reduce((acc, c) => acc + c.stressCount, 0);
  const totalSupportVedha = sbc.countryScores.reduce((acc, c) => acc + c.supportCount, 0);
  const rajaMalefic = MALEFIC_LORDS.has(samvatsara.rajaLord);
  const mantriMalefic = MALEFIC_LORDS.has(samvatsara.mantriLord);
  const indianStance: TraditionStance =
    rajaMalefic && mantriMalefic
      ? 'caution'
      : !rajaMalefic && !mantriMalefic && totalSupportVedha >= totalStressVedha
        ? 'constructive'
        : 'mixed';

  const indianSummary: TraditionOutputSummary = {
    traditionId: 'indian_samhita',
    traditionNameEn: 'Indian Samhita & Sarvatobhadra (Sidereal)',
    traditionNameHi: 'भारतीय संहिता एवं सर्वतोभद्र चक्र (निरयण)',
    stance: indianStance,
    headlineEn: `${samvatsara.samvatsaraNameEn} Samvatsara · Raja: ${samvatsara.rajaLord}, Mantri: ${samvatsara.mantriLord}`,
    headlineHi: `${samvatsara.samvatsaraNameHi} संवत्सर · राजा: ${samvatsara.rajaLord}, मंत्री: ${samvatsara.mantriLord}`,
    detailsEn: `SBC Vedha across 10 tracked regions shows ${totalStressVedha} malefic vs ${totalSupportVedha} benefic hits.`,
    detailsHi: `10 प्रमुख क्षेत्रों में सर्वतोभद्र वेध: ${totalStressVedha} क्रूर बनाम ${totalSupportVedha} शुभ प्रभाव।`,
    methodologyNoteEn: `Sidereal (${ayanamsha}, ${nodeMode} node) Chaitra Pratipada & 28-Nakshatra SBC Vedha.`,
  };

  // 2. Hellenistic (Ptolemy Book II)
  const hellenistic = computeHellenisticReport({
    year,
    latitude,
    longitude,
    timezone,
    offsetMinutes,
    ayanamsha,
    nodeMode,
  });
  const helMaleficStations = hellenistic.stationingPlanets.filter((planetId) =>
    MALEFIC_LORDS.has(planetId),
  ).length;
  const hellenisticStance: TraditionStance =
    helMaleficStations > 0 && hellenistic.fixedStarHits.length > 0
      ? 'caution'
      : hellenistic.stationingPlanets.length > 0 || hellenistic.fixedStarHits.length > 0
        ? 'mixed'
        : 'constructive';

  const hellenisticSummary: TraditionOutputSummary = {
    traditionId: 'hellenistic_ptolemaic',
    traditionNameEn: 'Hellenistic Mundane (Ptolemy Book II)',
    traditionNameHi: 'हेलेनिस्टिक मेदिनी (टॉलेमी अध्याय II)',
    stance: hellenisticStance,
    headlineEn: `Triplicity: ${hellenistic.triplicityDominant} · Stations: ${hellenistic.stationingPlanets.length} · Fixed Stars: ${hellenistic.fixedStarHits.length}`,
    headlineHi: `त्रिभुज तत्व: ${hellenistic.triplicityDominant} · स्तम्भी ग्रह: ${hellenistic.stationingPlanets.length} · स्थिर तारे: ${hellenistic.fixedStarHits.length}`,
    detailsEn: hellenistic.summaryEn,
    detailsHi: hellenistic.summaryHi,
    methodologyNoteEn: 'Tropical Aries Ingress triplicity, Ptolemaic regional quadrants, stations & royal fixed stars.',
  };

  // 3. Persian-Arabic (Masha'allah / Abu Ma'shar)
  const persian = computePersianArabicReport({
    year,
    latitude,
    longitude,
    timezone,
    offsetMinutes,
  });
  const persianStance = classifyLordStance(persian.lordOfTheYear);
  const persianSummary: TraditionOutputSummary = {
    traditionId: 'persian_arabic',
    traditionNameEn: "Persian-Arabic (Masha'allah & Abu Ma'shar)",
    traditionNameHi: 'फ़ारसी-अरबी पद्धति (माशाअल्लाह एवं अबू मशर)',
    stance: persianStance,
    headlineEn: `Aries Asc: ${persian.ariesAscendantSign} · Lord of Year: ${persian.lordOfTheYear} · ${persian.activeTriplicityEra}`,
    headlineHi: `मेष प्रवेश लग्न: ${persian.ariesAscendantSign} · वर्ष स्वामी: ${persian.lordOfTheYear}`,
    detailsEn: persian.summaryEn,
    detailsHi: persian.summaryHi,
    methodologyNoteEn: 'Tropical Aries World Horoscope, Almuten/Lord of the Year, and Great Conjunction triplicity era.',
  };

  // 4. Medieval European (Lilly / Bonatti / Ibn Ezra)
  const medieval = computeMedievalEclipseReport({
    year,
    latitude,
    longitude,
    offsetMinutes,
    ayanamsha,
    nodeMode,
  });
  const totalEclipses = medieval.eclipses.length;
  const solarCount = medieval.eclipses.filter((e) => e.kind === 'solar_eclipse').length;
  const medievalStance: TraditionStance =
    totalEclipses >= 4
      ? 'caution'
      : totalEclipses > 0
        ? 'mixed'
        : 'constructive';
  const decanSample = medieval.eclipses
    .slice(0, 2)
    .map((e) => `${e.kind === 'solar_eclipse' ? 'Solar' : 'Lunar'} (${e.signName} D${e.decanateNumber})`)
    .join(', ');

  const medievalSummary: TraditionOutputSummary = {
    traditionId: 'medieval_european',
    traditionNameEn: 'Medieval Mundane (Lilly, Bonatti & Ibn Ezra)',
    traditionNameHi: 'मध्यकालीन यूरोपीय (लिली, बोनाटी व इब्न एज्रा)',
    stance: medievalStance,
    headlineEn: `${totalEclipses} Eclipses (${solarCount} solar) · Decanates: ${decanSample || 'None'}`,
    headlineHi: `${totalEclipses} ग्रहण (${solarCount} सूर्य) · डेकन: ${decanSample || 'कोई नहीं'}`,
    detailsEn: medieval.firdariaNoteExperimental,
    detailsHi: `मध्यकालीन ग्रहण डेकन नियम (प्रयोगात्मक): ${medieval.firdariaNoteExperimental}`,
    methodologyNoteEn: 'Chaldean decan rulership of eclipses, visibility-based duration rule, and experimental Firdaria context.',
  };

  // 5. Modern Western (Outer Planet Cycles + Astrocartography)
  const outerCycles = computeOuterPlanetCycles(utcMs);
  const acgHits = computeMundaneAstrocartography(utcMs);
  const hardOuter = outerCycles.filter((c) =>
    ['Conjunction', 'Square', 'Opposition'].includes(c.aspectName),
  ).length;
  const softOuter = outerCycles.filter((c) =>
    ['Trine', 'Sextile'].includes(c.aspectName),
  ).length;
  const modernStance: TraditionStance =
    hardOuter > softOuter ? 'caution' : softOuter > hardOuter ? 'constructive' : 'mixed';
  const topCycle = outerCycles[0];

  const modernSummary: TraditionOutputSummary = {
    traditionId: 'modern_western',
    traditionNameEn: 'Modern Western (Outer Cycles & Astrocartography)',
    traditionNameHi: 'आधुनिक पाश्चात्य (बाह्य ग्रह चक्र व एस्ट्रोकार्टोग्राफ़ी)',
    stance: modernStance,
    headlineEn: `${outerCycles.length} Outer Cycles (${hardOuter} hard / ${softOuter} soft) · ${acgHits.length} Capital ACG lines`,
    headlineHi: `${outerCycles.length} बाह्य ग्रह चक्र (${hardOuter} कठिन / ${softOuter} सहज) · ${acgHits.length} राजधानी ACG रेखाएँ`,
    detailsEn: topCycle
      ? `${topCycle.pair} (${topCycle.aspectName}, ${topCycle.angleDeg.toFixed(1)}°): ${topCycle.cycleEraEn}`
      : 'No active outer-planet cycle summary.',
    detailsHi: topCycle
      ? `${topCycle.pairHi} (${topCycle.aspectName}, ${topCycle.angleDeg.toFixed(1)}°): ${topCycle.cycleEraHi}`
      : 'कोई बाह्य ग्रह चक्र उपलब्ध नहीं।',
    methodologyNoteEn: 'Tropical synodic outer-planet aspects (Jupiter-Pluto) and capital MC/IC/ASC/DSC angularity.',
  };

  const traditionOutputs: TraditionOutputSummary[] = [
    indianSummary,
    hellenisticSummary,
    persianSummary,
    medievalSummary,
    modernSummary,
  ];

  // Cross-tradition convergence & contradiction extraction (transparent, no opaque score)
  const commonThemesEn: string[] = [];
  const commonThemesHi: string[] = [];
  const conflictingIndicationsEn: string[] = [];
  const conflictingIndicationsHi: string[] = [];

  const cautionCount = traditionOutputs.filter((t) => t.stance === 'caution').length;
  const constructiveCount = traditionOutputs.filter((t) => t.stance === 'constructive').length;

  if (cautionCount >= 2) {
    commonThemesEn.push(
      `${cautionCount} of 5 traditions flag elevated caution/stress (e.g., malefic year-lords, hard outer-planet aspects, or visible eclipses).`,
    );
    commonThemesHi.push(
      `5 में से ${cautionCount} परंपराएँ अतिरिक्त सतर्कता/दबाव का संकेत देती हैं (क्रूर वर्ष-स्वामी, कठिन बाह्य योग या दृश्य ग्रहण)।`,
    );
  }
  if (constructiveCount >= 2) {
    commonThemesEn.push(
      `${constructiveCount} of 5 traditions indicate constructive or stabilizing conditions.`,
    );
    commonThemesHi.push(
      `5 में से ${constructiveCount} परंपराएँ स्थिर व सहयोगी परिस्थितियों का संकेत देती हैं।`,
    );
  }
  if (totalEclipses > 0 && sbc.hits.length > 0) {
    commonThemesEn.push(
      'Both Indian SBC Vedha and Medieval Eclipse analysis highlight localized geopolitical/commodity sensitivity around eclipse & stationing windows.',
    );
    commonThemesHi.push(
      'भारतीय सर्वतोभद्र वेध और मध्यकालीन ग्रहण विश्लेषण दोनों ही ग्रहण व स्तम्भी ग्रहों के समय क्षेत्रीय संवेदनशीलता दिखाते हैं।',
    );
  }
  if (commonThemesEn.length === 0) {
    commonThemesEn.push(
      'Traditions converge on a mixed/transitional year without a single dominant directional consensus.',
    );
    commonThemesHi.push(
      'सभी परंपराएँ एक मिश्रित/संक्रमणकालीन वर्ष की ओर संकेत करती हैं, कोई एकतरफ़ा सहमति नहीं है।',
    );
  }

  // Explicit contradictions
  if (cautionCount > 0 && constructiveCount > 0) {
    const cautionNames = traditionOutputs
      .filter((t) => t.stance === 'caution')
      .map((t) => t.traditionNameEn.split(' (')[0])
      .join(', ');
    const constructiveNames = traditionOutputs
      .filter((t) => t.stance === 'constructive')
      .map((t) => t.traditionNameEn.split(' (')[0])
      .join(', ');
    conflictingIndicationsEn.push(
      `Stance divergence: ${cautionNames} lean cautious, whereas ${constructiveNames} lean constructive.`,
    );
    conflictingIndicationsHi.push(
      `मतभेद: ${cautionNames} सतर्कता दर्शाते हैं, जबकि ${constructiveNames} सहयोगी संकेत देते हैं।`,
    );
  }

  if (samvatsara.rajaLord !== persian.lordOfTheYear) {
    conflictingIndicationsEn.push(
      `Annual Ruler Divergence: Sidereal Indian Raja is ${samvatsara.rajaLord}, whereas Tropical Persian-Arabic Lord of the Year is ${persian.lordOfTheYear}.`,
    );
    conflictingIndicationsHi.push(
      `वर्ष-स्वामी अंतर: निरयण भारतीय राजा ${samvatsara.rajaLord} हैं, जबकि सायन फ़ारसी-अरबी वर्ष स्वामी ${persian.lordOfTheYear} हैं।`,
    );
  }

  conflictingIndicationsEn.push(
    'Zodiac Frame Difference: Indian Samhita & SBC use Sidereal longitudes, whereas Hellenistic, Persian-Arabic, and Modern Western ingress/outer-cycle engines use Tropical longitudes.',
  );
  conflictingIndicationsHi.push(
    'राशि चक्र अंतर: भारतीय संहिता व सर्वतोभद्र निरयण (Sidereal) पर आधारित हैं, जबकि हेलेनिस्टिक, फ़ारसी-अरबी व आधुनिक पाश्चात्य सायन (Tropical) पर।',
  );

  const experimentalNotesEn = [
    'All 5 traditions are displayed side by side without an opaque weighted score so agreements and contradictions remain transparent.',
    'Astrological indications are presented as traditional or experimental research signals, not scientifically established predictions.',
  ];
  const experimentalNotesHi = [
    'सभी 5 परंपराएँ बिना किसी अपारदर्शी भारित अंक (weighted score) के अलग-अलग दिखाई गई हैं ताकि सहमति और मतभेद स्पष्ट रहें।',
    'ज्योतिषीय संकेत पारंपरिक या प्रयोगात्मक शोध संकेतक हैं, वैज्ञानिक रूप से सिद्ध भविष्यवाणियाँ नहीं।',
  ];

  return {
    year,
    computedAtUtc: new Date(utcMs).toISOString(),
    latitude,
    longitude,
    timezone,
    traditionOutputs,
    commonThemesEn,
    commonThemesHi,
    conflictingIndicationsEn,
    conflictingIndicationsHi,
    experimentalNotesEn,
    experimentalNotesHi,
    raw: {
      hellenistic,
      persianArabic: persian,
      medieval,
    },
  };
}
