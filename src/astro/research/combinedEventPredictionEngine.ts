import { SIGNS } from '../constants';
import { expandSookshmaDasha, findActiveDashaPath } from '../dasha';
import { computeDeepGochar, type DeepGocharReport } from '../predictions/gocharDeep';
import { getLocalTodayIso } from '../time';
import type { ChartData, DashaPeriod, DignityLevel, DivisionalChartId, NineGrahaId } from '../types';
import { getHousesAspectedByPlanet, getHousesRuledByPlanet } from './planetaryRelationshipEngine';

export type EventDomainId =
  | 'career_change'
  | 'promotion_authority'
  | 'marriage_partnership'
  | 'property_vehicle'
  | 'foreign_travel'
  | 'progeny_children'
  | 'financial_windfall'
  | 'health_recovery';

export interface PredictionExplanation {
  whySummaryEn: string;
  whySummaryHi: string;
  responsiblePlanets: Array<{ planet: NineGrahaId; reasonEn: string; reasonHi: string }>;
  activeHouses: Array<{ house: number; reasonEn: string; reasonHi: string }>;
  confirmingSignals: Array<{ en: string; hi: string }>;
  opposingSignals: Array<{ en: string; hi: string }>;
  uncertaintyEn: string;
  uncertaintyHi: string;
}

export interface CombinedEventPrediction {
  id: EventDomainId;
  titleEn: string;
  titleHi: string;
  primaryVarga: DivisionalChartId;
  natalScore: number;
  dashaScore: number;
  transitScore: number;
  vargaScore: number;
  combinedScore: number;
  convictionBand: 'High Conviction' | 'Favorable' | 'Moderate / Mixed' | 'Low / Delayed';
  convictionBandHi: 'उच्च संभावना' | 'अनुकूल' | 'मध्यम / मिश्रित' | 'प्रतीक्षा / बाधा';
  windowSummaryEn: string;
  windowSummaryHi: string;
  explanation: PredictionExplanation;
}

export interface CombinedEventReport {
  targetDate: string;
  activeDasha: {
    mahadasha: DashaPeriod | null;
    antardasha: DashaPeriod | null;
    pratyantardasha: DashaPeriod | null;
    sookshma: DashaPeriod | null;
  };
  gocharSummary: DeepGocharReport;
  predictions: CombinedEventPrediction[];
}

interface DomainSpec {
  id: EventDomainId;
  titleEn: string;
  titleHi: string;
  houses: number[];
  karakas: NineGrahaId[];
  primaryVarga: DivisionalChartId;
  secondaryVarga: DivisionalChartId;
}

const EVENT_SPECS: DomainSpec[] = [
  {
    id: 'career_change',
    titleEn: 'Career Change / Job Switch',
    titleHi: 'करियर परिवर्तन / नई नौकरी',
    houses: [10, 6, 3, 11],
    karakas: ['Saturn', 'Mercury', 'Sun', 'Rahu'],
    primaryVarga: 'D10',
    secondaryVarga: 'D9',
  },
  {
    id: 'promotion_authority',
    titleEn: 'Promotion, Status & Leadership',
    titleHi: 'पदोन्नति, प्रतिष्ठा एवं अधिकार',
    houses: [10, 11, 9, 1],
    karakas: ['Sun', 'Jupiter', 'Saturn'],
    primaryVarga: 'D10',
    secondaryVarga: 'D9',
  },
  {
    id: 'marriage_partnership',
    titleEn: 'Marriage & Committed Partnership',
    titleHi: 'विवाह एवं साझेदारी योग',
    houses: [7, 2, 11],
    karakas: ['Venus', 'Jupiter'],
    primaryVarga: 'D9',
    secondaryVarga: 'D1',
  },
  {
    id: 'property_vehicle',
    titleEn: 'Home, Land & Vehicle Acquisition',
    titleHi: 'भवन, भूमि एवं वाहन सुख',
    houses: [4, 2, 11],
    karakas: ['Mars', 'Venus', 'Moon'],
    primaryVarga: 'D4',
    secondaryVarga: 'D9',
  },
  {
    id: 'foreign_travel',
    titleEn: 'Foreign Travel & Relocation',
    titleHi: 'विदेश यात्रा एवं स्थान परिवर्तन',
    houses: [12, 9, 3],
    karakas: ['Rahu', 'Moon', 'Saturn'],
    primaryVarga: 'D9',
    secondaryVarga: 'D12',
  },
  {
    id: 'progeny_children',
    titleEn: 'Childbirth, Education & Creative Expansion',
    titleHi: 'संतान, विद्या एवं सृजन विस्तार',
    houses: [5, 9, 2],
    karakas: ['Jupiter', 'Moon'],
    primaryVarga: 'D7',
    secondaryVarga: 'D9',
  },
  {
    id: 'financial_windfall',
    titleEn: 'Wealth Surge & Income Expansion',
    titleHi: 'धन वृद्धि एवं आय विस्तार',
    houses: [2, 11, 5, 9],
    karakas: ['Jupiter', 'Venus', 'Mercury'],
    primaryVarga: 'D2',
    secondaryVarga: 'D9',
  },
  {
    id: 'health_recovery',
    titleEn: 'Vitality, Healing & Obstacle Recovery',
    titleHi: 'स्वास्थ्य सुधार एवं संकट-मुक्ति',
    houses: [1, 6, 8, 11],
    karakas: ['Sun', 'Jupiter', 'Mars'],
    primaryVarga: 'D6',
    secondaryVarga: 'D9',
  },
];

function dignityWeight(d: DignityLevel): number {
  switch (d) {
    case 'Exalted':
      return 96;
    case 'Moolatrikona':
      return 88;
    case 'Own Sign':
      return 84;
    case 'Great Friend':
      return 74;
    case 'Friend':
      return 66;
    case 'Neutral':
      return 52;
    case 'Enemy':
      return 36;
    case 'Great Enemy':
      return 26;
    case 'Debilitated':
      return 20;
    default:
      return 50;
  }
}

function getHouseLord(chart: ChartData, houseNum: number): NineGrahaId {
  const signIdx = (chart.ascendant.signIndex + houseNum - 1) % 12;
  return SIGNS[signIdx].lord;
}

export function resolveIsoTargetMs(dateIso: string, offsetMinutes: number): number {
  const parts = dateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return Date.now();
  }
  const [y, m, d] = parts;
  return Date.UTC(y, m - 1, d, 12, 0, 0) - offsetMinutes * 60_000;
}

export function computeCombinedEventPredictions(
  chart: ChartData,
  targetDateIso?: string
): CombinedEventReport {
  const iso =
    targetDateIso && /^\d{4}-\d{2}-\d{2}$/.test(targetDateIso)
      ? targetDateIso
      : getLocalTodayIso(chart.input.timezone);

  const targetMs = resolveIsoTargetMs(iso, chart.offsetMinutesUsed);
  const path = findActiveDashaPath(chart.vimshottari, targetMs);
  const mahadasha = path[0] ?? chart.vimshottari[0] ?? null;
  const antardasha = path[1] ?? null;
  const pratyantardasha = path[2] ?? null;
  let sookshma: DashaPeriod | null = null;
  if (pratyantardasha) {
    const sookshmas = expandSookshmaDasha(pratyantardasha);
    sookshma = sookshmas.find((s) => targetMs >= s.startMs && targetMs < s.endMs) ?? sookshmas[0] ?? null;
  }

  const gocharSummary = computeDeepGochar(chart, iso);
  const lagnaSignIndex = chart.ascendant.signIndex;

  const predictions: CombinedEventPrediction[] = EVENT_SPECS.map((spec) => {
    const primaryHouse = spec.houses[0];
    const primaryLord = getHouseLord(chart, primaryHouse);
    const houseLords = Array.from(new Set(spec.houses.map((h) => getHouseLord(chart, h))));

    const responsibleMap = new Map<NineGrahaId, { en: string; hi: string }>();
    const addResponsible = (g: NineGrahaId, en: string, hi: string) => {
      if (!responsibleMap.has(g)) {
        responsibleMap.set(g, { en, hi });
      }
    };
    const confirmingSignals: Array<{ en: string; hi: string }> = [];
    const opposingSignals: Array<{ en: string; hi: string }> = [];

    // 1. Natal Score: Dignity of house lords + Shadbala + occupants in target houses
    let natalPoints = 0;
    let lordCount = 0;
    for (const h of spec.houses) {
      const lord = getHouseLord(chart, h);
      const body = chart.planets.find((p) => p.id === lord);
      if (body) {
        natalPoints += dignityWeight(body.dignity);
        const sb = chart.shadbala.find((s) => s.planet === lord);
        if (sb?.isStrong) natalPoints += 12;
        if (body.isCombust || body.dignity === 'Debilitated') {
          opposingSignals.push({
            en: `${lord} (Lord of House ${h}) is ${body.isCombust ? 'combust' : 'debilitated'}, requiring persistence.`,
            hi: `${lord} (भाव ${h} के स्वामी) ${body.isCombust ? 'अस्त' : 'नीच'} होने से परिणाम में अतिरिक्त परिश्रम आवश्यक।`,
          });
        }
        if (h === primaryHouse) {
          addResponsible(
            lord,
            `Rules primary House ${primaryHouse}`,
            `मुख्य भाव ${primaryHouse} के स्वामी`
          );
        }
        lordCount++;
      }
    }
    const occupantsInPrimary = chart.planets.filter((p) => p.rasiHouseNumber === primaryHouse);
    for (const occ of occupantsInPrimary) {
      if (occ.id === 'Jupiter' || occ.id === 'Venus' || occ.id === 'Mercury') {
        natalPoints += 8;
        confirmingSignals.push({
          en: `Natal ${occ.id} occupies House ${primaryHouse} directly.`,
          hi: `जन्म कुंडली में ${occ.id} स्वयं भाव ${primaryHouse} में स्थित हैं।`,
        });
      }
      if (spec.karakas.includes(occ.id as NineGrahaId)) {
        addResponsible(
          occ.id as NineGrahaId,
          `Sits in House ${primaryHouse} & Karaka`,
          `भाव ${primaryHouse} में स्थित एवं कारक`
        );
      }
    }
    const savPrimary = chart.ashtakavarga.sarva[(lagnaSignIndex + primaryHouse - 1) % 12] ?? 28;
    if (savPrimary >= 30) {
      natalPoints += 10;
      confirmingSignals.push({
        en: `High Ashtakavarga support (${savPrimary} SAV bindus) in House ${primaryHouse}.`,
        hi: `भाव ${primaryHouse} में उच्च सर्वाष्टकवर्ग बल (${savPrimary} बिंदु)।`,
      });
    } else if (savPrimary <= 22) {
      opposingSignals.push({
        en: `Lower Ashtakavarga strength (${savPrimary} SAV bindus) in House ${primaryHouse}.`,
        hi: `भाव ${primaryHouse} में अपेक्षाकृत कम अष्टकवर्ग बिंदु (${savPrimary})।`,
      });
    }
    const natalScore = Math.max(25, Math.min(98, Math.round(natalPoints / Math.max(1, lordCount))));

    // 2. Dasha Activation Score
    let dashaScore = 36;
    const dashaLinks: string[] = [];
    const evalDashaLord = (period: DashaPeriod | null, tierLabel: string, weight: number) => {
      if (!period) return;
      const lord = period.lord as NineGrahaId;
      const body = chart.planets.find((p) => p.id === lord);
      const ruled = getHousesRuledByPlanet(lagnaSignIndex, lord);
      const aspected = body ? getHousesAspectedByPlanet(body.rasiHouseNumber, lord) : [];
      const hitsHouse =
        (body && spec.houses.includes(body.rasiHouseNumber)) ||
        ruled.some((h) => spec.houses.includes(h)) ||
        aspected.some((h) => spec.houses.includes(h));
      const isLordOrKaraka = houseLords.includes(lord) || spec.karakas.includes(lord);

      if (hitsHouse && isLordOrKaraka) {
        dashaScore += weight;
        dashaLinks.push(`${tierLabel} ${lord}`);
        addResponsible(lord, `Active ${tierLabel} lord linked to Houses ${spec.houses.join('/')}`, `${tierLabel} स्वामी, भाव ${spec.houses.join('/')} से संबद्ध`);
      } else if (hitsHouse || isLordOrKaraka) {
        dashaScore += Math.round(weight * 0.65);
        dashaLinks.push(`${tierLabel} ${lord}`);
      }
    };
    evalDashaLord(mahadasha, 'MD', 26);
    evalDashaLord(antardasha, 'AD', 22);
    evalDashaLord(pratyantardasha, 'PD', 14);
    if (dashaLinks.length > 0) {
      confirmingSignals.push({
        en: `Dasha activation via ${dashaLinks.join(' · ')}.`,
        hi: `दशा सक्रियता: ${dashaLinks.join(' · ')} द्वारा।`,
      });
    } else {
      opposingSignals.push({
        en: `Current MD/AD (${mahadasha?.lord || '-'} / ${antardasha?.lord || '-'}) does not directly trigger primary houses (${spec.houses.join(', ')}).`,
        hi: `वर्तमान महादशा/अंतर्दशा (${mahadasha?.lord || '-'} / ${antardasha?.lord || '-'}) मुख्य भावों (${spec.houses.join(', ')}) को प्रत्यक्ष सक्रिय नहीं कर रही।`,
      });
    }
    dashaScore = Math.max(20, Math.min(98, dashaScore));

    // 3. Transit Confirmation Score (Saturn, Jupiter, Rahu + Double Transit)
    let transitScore = 38;
    const jup = gocharSummary.items.find((it) => it.planet === 'Jupiter');
    const sat = gocharSummary.items.find((it) => it.planet === 'Saturn');
    const rah = gocharSummary.items.find((it) => it.planet === 'Rahu');

    const jupTouches = jup
      ? spec.houses.includes(jup.houseFromLagna) ||
        getHousesAspectedByPlanet(jup.houseFromLagna, 'Jupiter').some((h) => spec.houses.includes(h))
      : false;
    const satTouches = sat
      ? spec.houses.includes(sat.houseFromLagna) ||
        getHousesAspectedByPlanet(sat.houseFromLagna, 'Saturn').some((h) => spec.houses.includes(h))
      : false;
    const rahTouches = rah ? spec.houses.includes(rah.houseFromLagna) : false;

    const dtActivated = gocharSummary.doubleTransitHouses.some((dt) => spec.houses.includes(dt.house));

    if (dtActivated) {
      transitScore += 32;
      confirmingSignals.push({
        en: `Jupiter + Saturn Double Transit actively converges on target houses (${spec.houses.join(', ')}).`,
        hi: `गुरु एवं शनि का द्वि-गोचर लक्ष्य भावों (${spec.houses.join(', ')}) पर एक साथ सक्रिय है।`,
      });
    } else {
      if (jupTouches) {
        transitScore += 20;
        confirmingSignals.push({
          en: `Transit Jupiter activates domain houses from Lagna House ${jup?.houseFromLagna}.`,
          hi: `गोचर गुरु लग्न से भाव ${jup?.houseFromLagna} द्वारा इस क्षेत्र को बल दे रहे हैं।`,
        });
      }
      if (satTouches) {
        transitScore += 14;
        confirmingSignals.push({
          en: `Transit Saturn focuses karmic maturity on House ${sat?.houseFromLagna}.`,
          hi: `गोचर शनि भाव ${sat?.houseFromLagna} के माध्यम से ठोस परिणाम दिला रहे हैं।`,
        });
      }
    }
    if (rahTouches) {
      transitScore += 8;
    }
    if (jup?.hasVedha || sat?.hasVedha) {
      transitScore -= 8;
      opposingSignals.push({
        en: `Transit obstruction (Vedha) moderates immediate Gochar speed (${jup?.hasVedha ? 'Jupiter Vedha' : 'Saturn Vedha'}).`,
        hi: `गोचर वेध (${jup?.hasVedha ? 'गुरु वेध' : 'शनि वेध'}) के कारण फल मिलने की गति थोड़ी धीमी रह सकती है।`,
      });
    }
    transitScore = Math.max(22, Math.min(98, transitScore));

    // 4. Varga Confirmation Score
    const vChart = chart.divisionalCharts[spec.primaryVarga] ?? chart.divisionalCharts.D9;
    const vargaLordPl = vChart?.placements.find((p) => p.id === primaryLord);
    let vargaScore = vargaLordPl ? dignityWeight(vargaLordPl.dignity) : 55;
    if (vargaLordPl && [1, 4, 5, 7, 9, 10, 11].includes(vargaLordPl.houseFromVargaLagna)) {
      vargaScore = Math.min(98, vargaScore + 14);
      confirmingSignals.push({
        en: `${spec.primaryVarga} confirmation: ${primaryLord} well-placed in Kendra/Trikona/Labha (House ${vargaLordPl.houseFromVargaLagna}).`,
        hi: `${spec.primaryVarga} वर्ग पुष्टि: ${primaryLord} शुभ भाव (${vargaLordPl.houseFromVargaLagna}) में स्थित हैं।`,
      });
    }

    const combinedScore = Math.round(
      natalScore * 0.28 + dashaScore * 0.34 + transitScore * 0.24 + vargaScore * 0.14
    );

    const convictionBand: CombinedEventPrediction['convictionBand'] =
      combinedScore >= 75
        ? 'High Conviction'
        : combinedScore >= 60
          ? 'Favorable'
          : combinedScore >= 46
            ? 'Moderate / Mixed'
            : 'Low / Delayed';

    const convictionBandHi: CombinedEventPrediction['convictionBandHi'] =
      combinedScore >= 75
        ? 'उच्च संभावना'
        : combinedScore >= 60
          ? 'अनुकूल'
          : combinedScore >= 46
            ? 'मध्यम / मिश्रित'
            : 'प्रतीक्षा / बाधा';

    const activeHouses = spec.houses.map((h) => ({
      house: h,
      reasonEn: `Ruled by ${getHouseLord(chart, h)} · ${SIGNS[(lagnaSignIndex + h - 1) % 12].name}`,
      reasonHi: `स्वामी ${getHouseLord(chart, h)} · ${SIGNS[(lagnaSignIndex + h - 1) % 12].sanskrit}`,
    }));

    if (opposingSignals.length === 0) {
      opposingSignals.push({
        en: 'No major planetary obstruction detected; pace depends primarily on personal initiative and Pratyantardasha timing.',
        hi: 'कोई बड़ा ग्रह अवरोध नहीं है; गति मुख्यतः प्रत्यंतर दशा और आपके प्रयास पर निर्भर करेगी।',
      });
    }

    const whySummaryEn = `Score ${combinedScore}/100 synthesizes House ${spec.houses.join('/')} natal promise (${natalScore}%), ${mahadasha?.lord || '-'}-${antardasha?.lord || '-'} Dasha (${dashaScore}%), Gochar triggers on ${iso} (${transitScore}%), and ${spec.primaryVarga} chart support (${vargaScore}%).`;
    const whySummaryHi = `कुल ${combinedScore}/100 अंक: भाव ${spec.houses.join('/')} जन्म बल (${natalScore}%), ${mahadasha?.lord || '-'}-${antardasha?.lord || '-'} दशा (${dashaScore}%), ${iso} गोचर (${transitScore}%), व ${spec.primaryVarga} पुष्टि (${vargaScore}%) का संयुक्त निष्कर्ष।`;

    const uncertaintyEn =
      combinedScore >= 70
        ? `Low ambiguity: Natal promise, Dasha, and ${spec.primaryVarga} align cleanly; exact day trigger narrows via Pratyantardasha (${pratyantardasha?.lord || '-'}).`
        : dtActivated
          ? `Moderate ambiguity: Gochar supports movement, while full fruition depends on stronger AD/PD resonance.`
          : `Timing sensitivity: Without Double Transit convergence on Houses ${spec.houses.join('/')}, results arrive gradually or in smaller steps.`;

    const uncertaintyHi =
      combinedScore >= 70
        ? `न्यून अनिश्चितता: जन्म बल, दशा व ${spec.primaryVarga} एकमत हैं; सटीक समय प्रत्यंतर (${pratyantardasha?.lord || '-'}) से स्पष्ट होता है।`
        : dtActivated
          ? `मध्यम अनिश्चितता: गोचर सहायक है, परंतु पूर्ण परिणाम के लिए अंतर्दशा/प्रत्यंतर संयोग आवश्यक।`
          : `समय संवेदनशीलता: भाव ${spec.houses.join('/')} पर गुरु-शनि द्वि-गोचर के अभाव में फल धीरे-धीरे प्राप्त होंगे।`;

    return {
      id: spec.id,
      titleEn: spec.titleEn,
      titleHi: spec.titleHi,
      primaryVarga: spec.primaryVarga,
      natalScore,
      dashaScore,
      transitScore,
      vargaScore,
      combinedScore,
      convictionBand,
      convictionBandHi,
      windowSummaryEn: `${mahadasha?.lord || '-'} MD · ${antardasha?.lord || '-'} AD · ${spec.primaryVarga} ${vargaScore}%`,
      windowSummaryHi: `${mahadasha?.lord || '-'} महादशा · ${antardasha?.lord || '-'} अंतर्दशा · ${spec.primaryVarga} ${vargaScore}%`,
      explanation: {
        whySummaryEn,
        whySummaryHi,
        responsiblePlanets: Array.from(responsibleMap.entries()).map(([planet, r]) => ({
          planet,
          reasonEn: r.en,
          reasonHi: r.hi,
        })),
        activeHouses,
        confirmingSignals,
        opposingSignals,
        uncertaintyEn,
        uncertaintyHi,
      },
    };
  });

  return {
    targetDate: iso,
    activeDasha: {
      mahadasha,
      antardasha,
      pratyantardasha,
      sookshma,
    },
    gocharSummary,
    predictions,
  };
}
