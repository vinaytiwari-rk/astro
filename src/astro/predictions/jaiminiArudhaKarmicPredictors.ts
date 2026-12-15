import { SIGNS } from '../constants';
import type { ChartData, NineGrahaId } from '../types';

export interface ArudhaLagnaGapReport {
  alSignName: string;
  alHouseFromLagna: number;
  publicImageScore: number;
  innerRealityScore: number;
  gapVerdictEn: string;
  gapVerdictHi: string;
}

export interface UpapadaPostMarriageReport {
  ulSignName: string;
  secondFromUlSign: string;
  secondFromUlLord: string;
  harmonyScore: number;
  inLawDynamicsEn: string;
  inLawDynamicsHi: string;
}

export interface D60KarmicPlanetItem {
  planet: NineGrahaId;
  d60SignName: string;
  d60Deity: string;
  nature: 'Auspicious Windfall' | 'Mixed Karma' | 'Karmic Test';
  forecastEn: string;
  forecastHi: string;
}

const BENEFICS = new Set<string>(['Jupiter', 'Venus', 'Mercury', 'Moon']);
const MALEFICS = new Set<string>(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

const D60_DEITIES_SAMPLE = [
  { name: 'Ghora', nature: 'Karmic Test' as const },
  { name: 'Rakshasa', nature: 'Karmic Test' as const },
  { name: 'Deva', nature: 'Auspicious Windfall' as const },
  { name: 'Kubera', nature: 'Auspicious Windfall' as const },
  { name: 'Yaksha', nature: 'Mixed Karma' as const },
  { name: 'Kinnara', nature: 'Auspicious Windfall' as const },
  { name: 'Bhrashta', nature: 'Karmic Test' as const },
  { name: 'Kulaghna', nature: 'Karmic Test' as const },
  { name: 'Garala', nature: 'Karmic Test' as const },
  { name: 'Vahni', nature: 'Mixed Karma' as const },
  { name: 'Maya', nature: 'Mixed Karma' as const },
  { name: 'Purishaka', nature: 'Karmic Test' as const },
  { name: 'Apampati', nature: 'Auspicious Windfall' as const },
  { name: 'Marut', nature: 'Mixed Karma' as const },
  { name: 'Kala', nature: 'Karmic Test' as const },
  { name: 'Sarpa', nature: 'Karmic Test' as const },
  { name: 'Amrita', nature: 'Auspicious Windfall' as const },
  { name: 'Indu', nature: 'Auspicious Windfall' as const },
  { name: 'Mridu', nature: 'Auspicious Windfall' as const },
  { name: 'Komala', nature: 'Auspicious Windfall' as const },
];

export function computeArudhaVsLagnaGapPredictor(chart: ChartData): ArudhaLagnaGapReport {
  const al = chart.specialPoints.find((s) => s.id === 'AL');
  const alSignIdx = al?.signIndex ?? chart.ascendant.signIndex;
  const alHouseFromLagna = ((alSignIdx - chart.ascendant.signIndex + 12) % 12) + 1;

  let publicScore = 62;
  let innerScore = 62;

  for (const p of chart.planets) {
    const hFromAl = ((p.signIndex - alSignIdx + 12) % 12) + 1;
    if ([1, 10, 11].includes(hFromAl)) publicScore += BENEFICS.has(p.id) ? 10 : 5;
    if ([1, 4, 5, 9].includes(p.rasiHouseNumber)) innerScore += BENEFICS.has(p.id) ? 9 : -4;
  }

  publicScore = Math.min(96, Math.max(35, publicScore));
  innerScore = Math.min(96, Math.max(35, innerScore));

  const diff = publicScore - innerScore;
  const gapVerdictEn =
    diff >= 12
      ? `Public Image (${publicScore}) outshines Inner Ease (${innerScore}) — external recognition & status stay high even when working quietly under pressure.`
      : diff <= -12
        ? `Inner Strength (${innerScore}) exceeds Public Image (${publicScore}) — deep personal wisdom & resilience despite modest public fanfare.`
        : `Balanced Alignment between Public Image (${publicScore}) and Inner Reality (${innerScore}).`;
  const gapVerdictHi =
    diff >= 12
      ? `बाहरी प्रतिष्ठा (${publicScore}) आंतरिक सहजता (${innerScore}) से अधिक है — दबाव में भी समाज में मान-सम्मान बढ़ता है।`
      : diff <= -12
        ? `आंतरिक बल (${innerScore}) बाहरी दिखावे (${publicScore}) से अधिक है — शांत व स्थिर आंतरिक विकास।`
        : `बाहरी छवि (${publicScore}) व आंतरिक स्थिति (${innerScore}) में उत्तम संतुलन।`;

  return {
    alSignName: SIGNS[alSignIdx].name,
    alHouseFromLagna,
    publicImageScore: publicScore,
    innerRealityScore: innerScore,
    gapVerdictEn,
    gapVerdictHi,
  };
}

export function computeUpapadaPostMarriagePredictor(chart: ChartData): UpapadaPostMarriageReport {
  const ul = chart.specialPoints.find((s) => s.id === 'UL');
  const ulSignIdx = ul?.signIndex ?? (chart.ascendant.signIndex + 6) % 12;
  const secondIdx = (ulSignIdx + 1) % 12;
  const secondLord = SIGNS[secondIdx].lord;
  const secondLordPos = chart.planets.find((p) => p.id === secondLord);

  let harmonyScore = 66;
  const in2ndFromUl = chart.planets.filter((p) => p.signIndex === secondIdx);
  for (const p of in2ndFromUl) {
    if (BENEFICS.has(p.id)) harmonyScore += 10;
    if (MALEFICS.has(p.id)) harmonyScore -= 9;
  }
  if (secondLordPos && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(secondLordPos.dignity)) {
    harmonyScore += 10;
  }
  harmonyScore = Math.min(96, Math.max(35, harmonyScore));

  const inLawDynamicsEn =
    harmonyScore >= 75
      ? `Upapada (${SIGNS[ulSignIdx].name}) & 2nd-from-UL (${SIGNS[secondIdx].name}, lord ${secondLord}) indicate enduring marriage longevity and supportive in-laws.`
      : harmonyScore >= 55
        ? `Steady post-marriage bond under ${SIGNS[ulSignIdx].name} Upapada; mindful communication with extended family keeps harmony strong.`
        : `2nd-from-UL (${SIGNS[secondIdx].name}) carries malefic pressure — patience and clear household boundaries protect longevity.`;

  const inLawDynamicsHi =
    harmonyScore >= 75
      ? `उपपद (${SIGNS[ulSignIdx].name}) व द्वितीय भाव (${SIGNS[secondIdx].name}) दीर्घायु दांपत्य व ससुराल पक्ष से सहयोग दर्शाते हैं।`
      : harmonyScore >= 55
        ? `उपपद (${SIGNS[ulSignIdx].name}) स्थिर दांपत्य दर्शाता है; पारिवारिक संवाद से सामंजस्य बना रहेगा।`
        : `उपपद से द्वितीय भाव पर दबाव होने से धैर्य व स्पष्ट पारिवारिक सीमाएं लाभकारी रहेंगी।`;

  return {
    ulSignName: SIGNS[ulSignIdx].name,
    secondFromUlSign: SIGNS[secondIdx].name,
    secondFromUlLord: secondLord,
    harmonyScore,
    inLawDynamicsEn,
    inLawDynamicsHi,
  };
}

export function computeD60KarmicForecaster(chart: ChartData): D60KarmicPlanetItem[] {
  const d60 = chart.divisionalCharts.D60;
  const planets: NineGrahaId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

  return planets.map((planet) => {
    const p = chart.planets.find((x) => x.id === planet)!;
    const d60Pl = d60.placements.find((x) => x.id === planet);
    const shashtiIdx = Math.floor((p.degreeInSign / 0.5)) % D60_DEITIES_SAMPLE.length;
    const deity = D60_DEITIES_SAMPLE[shashtiIdx];
    const d60Strong = d60Pl && ['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend'].includes(d60Pl.dignity);
    const nature: D60KarmicPlanetItem['nature'] = d60Strong ? 'Auspicious Windfall' : deity.nature;

    return {
      planet,
      d60SignName: d60Pl?.signName ?? p.signName,
      d60Deity: deity.name,
      nature,
      forecastEn:
        nature === 'Auspicious Windfall'
          ? `${planet} in D-60 ${deity.name} Amsha brings unexpected karmic protection & sudden gains during its Dasha.`
          : nature === 'Karmic Test'
            ? `${planet} in D-60 ${deity.name} Amsha indicates past-life karmic clearance — discipline & service unlock growth.`
            : `${planet} in D-60 ${deity.name} Amsha gives mixed results proportional to ethical effort.`,
      forecastHi:
        nature === 'Auspicious Windfall'
          ? `${planet} का D-60 ${deity.name} अंश दशा में आकस्मिक शुभ फल व पूर्वपुण्य लाभ देता है।`
          : nature === 'Karmic Test'
            ? `${planet} का D-60 ${deity.name} अंश पूर्वजन्म कर्म-शुद्धि व धैर्य की परीक्षा दर्शाता है।`
            : `${planet} का D-60 ${deity.name} अंश कर्म के अनुरूप संतुलित फल देता है।`,
    };
  });
}
