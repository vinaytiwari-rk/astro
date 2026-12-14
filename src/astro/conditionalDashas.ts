import { SIGNS } from './constants';
import { getDaysPerYear } from './dasha';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';

export interface ConditionalDashaPeriod {
  lord: NineGrahaId;
  years: number;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
}

export interface ConditionalDashaSystem {
  id:
    | 'dwisaptati'
    | 'shodashottari'
    | 'dwadashottari'
    | 'chaturashiti'
    | 'shatabdika'
    | 'panchottari'
    | 'shastihayani'
    | 'shattrimsha';
  nameEn: string;
  nameHi: string;
  totalYears: number;
  isApplicable: boolean;
  conditionEn: string;
  conditionHi: string;
  currentMahadasha: ConditionalDashaPeriod | null;
  periods: ConditionalDashaPeriod[];
}

const MS_PER_DAY = 86_400_000;

function getHouseLord(chart: ChartData, house: number): SevenPlanetId {
  const idx = (chart.ascendant.signIndex + house - 1) % 12;
  return SIGNS[idx].lord;
}

function buildNakshatraDashaTimeline(
  chart: ChartData,
  sequence: Array<{ lord: NineGrahaId; years: number }>,
  startIdx: number,
  fractionElapsed: number,
): ConditionalDashaPeriod[] {
  const birthMs = Date.parse(chart.utcIso);
  const daysPerYear = getDaysPerYear(chart.settings.dashaYearType);
  const periods: ConditionalDashaPeriod[] = [];
  let cursorMs = birthMs;

  for (let i = 0; i < sequence.length; i += 1) {
    const item = sequence[(startIdx + i) % sequence.length];
    const effectiveYears = i === 0 ? item.years * (1 - fractionElapsed) : item.years;
    const endMs = cursorMs + effectiveYears * daysPerYear * MS_PER_DAY;
    periods.push({
      lord: item.lord,
      years: item.years,
      startIso: new Date(cursorMs).toISOString().slice(0, 10),
      endIso: new Date(endMs).toISOString().slice(0, 10),
      startMs: cursorMs,
      endMs,
    });
    cursorMs = endMs;
  }

  return periods;
}

export function evaluateConditionalDashas(chart: ChartData, asOfMs: number = Date.now()): ConditionalDashaSystem[] {
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const sun = chart.planets.find((p) => p.id === 'Sun')!;
  const moonNakSpan = 360 / 27;
  const moonFracElapsed = ((moon.longitude % moonNakSpan) + moonNakSpan) % moonNakSpan / moonNakSpan;

  const l1 = getHouseLord(chart, 1);
  const l7 = getHouseLord(chart, 7);
  const l10 = getHouseLord(chart, 10);
  const l1Body = chart.planets.find((p) => p.id === l1)!;
  const l7Body = chart.planets.find((p) => p.id === l7)!;
  const l10Body = chart.planets.find((p) => p.id === l10)!;

  const isShukla = chart.panchang.tithi.paksha === 'Shukla';
  const localHour = parseInt(chart.input.time.split(':')[0] || '12', 10);
  const isDayBirth = localHour >= 6 && localHour < 18;
  const d9AscSign = chart.divisionalCharts.D9.lagnaSignIndex;
  const d12AscSign = chart.divisionalCharts.D12.lagnaSignIndex;

  const defs: Array<{
    id: ConditionalDashaSystem['id'];
    nameEn: string;
    nameHi: string;
    totalYears: number;
    isApplicable: boolean;
    conditionEn: string;
    conditionHi: string;
    sequence: Array<{ lord: NineGrahaId; years: number }>;
    startIdx: number;
  }> = [
    {
      id: 'dwisaptati',
      nameEn: 'Dwisaptati Sama Dasha (72 yrs)',
      nameHi: 'द्विसप्तति सम दशा (72 वर्ष)',
      totalYears: 72,
      isApplicable: l1Body.rasiHouseNumber === 7 || l7Body.rasiHouseNumber === 1,
      conditionEn: '7th lord in Lagna OR Lagna lord in 7th house (BPHS)',
      conditionHi: 'सप्तमेश लग्न में अथवा लग्नेश सप्तम भाव में हो',
      sequence: [
        { lord: 'Sun', years: 9 }, { lord: 'Moon', years: 9 }, { lord: 'Mars', years: 9 },
        { lord: 'Mercury', years: 9 }, { lord: 'Jupiter', years: 9 }, { lord: 'Venus', years: 9 },
        { lord: 'Saturn', years: 9 }, { lord: 'Rahu', years: 9 },
      ],
      startIdx: ((moon.nakshatraIndex - 18 + 27) % 27) % 8, // Mula-based count
    },
    {
      id: 'shodashottari',
      nameEn: 'Shodashottari Dasha (116 yrs)',
      nameHi: 'षोडशोत्तरी दशा (116 वर्ष)',
      totalYears: 116,
      isApplicable: (!isShukla && !isDayBirth) || (isShukla && isDayBirth),
      conditionEn: 'Krishna Paksha night birth OR Shukla Paksha day birth',
      conditionHi: 'कृष्ण पक्ष रात्रि जन्म अथवा शुक्ल पक्ष दिन जन्म',
      sequence: [
        { lord: 'Sun', years: 11 }, { lord: 'Mars', years: 12 }, { lord: 'Jupiter', years: 13 },
        { lord: 'Saturn', years: 14 }, { lord: 'Ketu', years: 15 }, { lord: 'Moon', years: 16 },
        { lord: 'Mercury', years: 17 }, { lord: 'Venus', years: 18 },
      ],
      startIdx: ((moon.nakshatraIndex - 7 + 27) % 27) % 8, // Pushya-based count
    },
    {
      id: 'dwadashottari',
      nameEn: 'Dwadashottari Dasha (112 yrs)',
      nameHi: 'द्वादशोत्तरी दशा (112 वर्ष)',
      totalYears: 112,
      isApplicable: d9AscSign === 1 || d9AscSign === 6, // Taurus or Libra Navamsha
      conditionEn: 'Lagna in Taurus or Libra Navamsha (Venusian D-9)',
      conditionHi: 'लग्न वृषभ अथवा तुला नवांश (शुक्र नवांश) में हो',
      sequence: [
        { lord: 'Sun', years: 7 }, { lord: 'Jupiter', years: 9 }, { lord: 'Ketu', years: 11 },
        { lord: 'Mercury', years: 13 }, { lord: 'Rahu', years: 15 }, { lord: 'Mars', years: 17 },
        { lord: 'Saturn', years: 19 }, { lord: 'Moon', years: 21 },
      ],
      startIdx: ((26 - moon.nakshatraIndex + 27) % 27) % 8, // Reverse from Revati
    },
    {
      id: 'chaturashiti',
      nameEn: 'Chaturashiti Sama Dasha (84 yrs)',
      nameHi: 'चतुरशीति सम दशा (84 वर्ष)',
      totalYears: 84,
      isApplicable: l10Body.rasiHouseNumber === 10,
      conditionEn: '10th lord placed in the 10th house (Karma-sthana)',
      conditionHi: 'दशमेश दशम भाव (स्वभाव) में स्थित हो',
      sequence: [
        { lord: 'Sun', years: 12 }, { lord: 'Moon', years: 12 }, { lord: 'Mars', years: 12 },
        { lord: 'Mercury', years: 12 }, { lord: 'Jupiter', years: 12 }, { lord: 'Venus', years: 12 },
        { lord: 'Saturn', years: 12 },
      ],
      startIdx: ((moon.nakshatraIndex - 14 + 27) % 27) % 7, // Swati-based count
    },
    {
      id: 'shatabdika',
      nameEn: 'Shatabdika Dasha (100 yrs)',
      nameHi: 'शताब्दिका दशा (100 वर्ष)',
      totalYears: 100,
      isApplicable: chart.ascendant.isVargottama,
      conditionEn: 'Vargottama Lagna (same sign in D-1 and D-9)',
      conditionHi: 'वर्गोत्तम लग्न (D-1 और D-9 में समान लग्न राशि)',
      sequence: [
        { lord: 'Sun', years: 5 }, { lord: 'Moon', years: 5 }, { lord: 'Venus', years: 10 },
        { lord: 'Mercury', years: 10 }, { lord: 'Jupiter', years: 20 }, { lord: 'Mars', years: 20 },
        { lord: 'Saturn', years: 30 },
      ],
      startIdx: ((moon.nakshatraIndex - 26 + 27) % 27) % 7, // Revati-based
    },
    {
      id: 'panchottari',
      nameEn: 'Panchottari Dasha (105 yrs)',
      nameHi: 'पञ्चोत्तरी दशा (105 वर्ष)',
      totalYears: 105,
      isApplicable: chart.ascendant.signIndex === 3 && d12AscSign === 3,
      conditionEn: 'Cancer Lagna in both D-1 Rasi and D-12 Dwadasamsa',
      conditionHi: 'D-1 तथा D-12 द्वादशांश दोनों में कर्क लग्न हो',
      sequence: [
        { lord: 'Sun', years: 12 }, { lord: 'Mercury', years: 13 }, { lord: 'Saturn', years: 14 },
        { lord: 'Mars', years: 15 }, { lord: 'Venus', years: 16 }, { lord: 'Moon', years: 17 },
        { lord: 'Jupiter', years: 18 },
      ],
      startIdx: ((moon.nakshatraIndex - 16 + 27) % 27) % 7, // Anuradha-based
    },
    {
      id: 'shastihayani',
      nameEn: 'Shastihayani Dasha (60 yrs)',
      nameHi: 'षष्टिहायनी दशा (60 वर्ष)',
      totalYears: 60,
      isApplicable: sun.rasiHouseNumber === 1,
      conditionEn: 'Sun placed in the 1st house (Lagna)',
      conditionHi: 'सूर्य प्रथम भाव (लग्न) में स्थित हो',
      sequence: [
        { lord: 'Jupiter', years: 10 }, { lord: 'Sun', years: 10 }, { lord: 'Mars', years: 10 },
        { lord: 'Moon', years: 6 }, { lord: 'Mercury', years: 6 }, { lord: 'Venus', years: 6 },
        { lord: 'Saturn', years: 6 }, { lord: 'Rahu', years: 6 },
      ],
      startIdx: moon.nakshatraIndex % 8,
    },
    {
      id: 'shattrimsha',
      nameEn: 'Shattrimsha Sama Dasha (36 yrs)',
      nameHi: 'षट्त्रिंश सम दशा (36 वर्ष)',
      totalYears: 36,
      isApplicable: isDayBirth === (chart.ascendant.signIndex % 2 === 0),
      conditionEn: 'Day birth in Sun Hora / Odd sign OR Night birth in Moon Hora',
      conditionHi: 'दिन में सूर्य होरा या रात्रि में चंद्र होरा का जन्म',
      sequence: [
        { lord: 'Moon', years: 1 }, { lord: 'Sun', years: 2 }, { lord: 'Jupiter', years: 3 },
        { lord: 'Mars', years: 4 }, { lord: 'Mercury', years: 5 }, { lord: 'Saturn', years: 6 },
        { lord: 'Venus', years: 7 }, { lord: 'Rahu', years: 8 },
      ],
      startIdx: ((moon.nakshatraIndex - 21 + 27) % 27) % 8, // Shravana-based
    },
  ];

  return defs.map((d) => {
    const periods = buildNakshatraDashaTimeline(chart, d.sequence, d.startIdx, moonFracElapsed);
    const currentMahadasha = periods.find((p) => asOfMs >= p.startMs && asOfMs < p.endMs) ?? periods[0] ?? null;
    return {
      id: d.id,
      nameEn: d.nameEn,
      nameHi: d.nameHi,
      totalYears: d.totalYears,
      isApplicable: d.isApplicable,
      conditionEn: d.conditionEn,
      conditionHi: d.conditionHi,
      currentMahadasha,
      periods,
    };
  });
}
