import { computeVimshottariDasha } from './dasha';
import { normalizeDeg } from './time';
import type { ChartData, DashaPeriod, DashaYearType } from './types';

export type VimshottariSeedType =
  | 'moon'
  | 'lagna'
  | 'sun'
  | 'utpanna_tara'
  | 'kshema_tara'
  | 'adhana_tara'
  | 'd9_moon';

export interface VimshottariSeedOption {
  id: VimshottariSeedType;
  labelEn: string;
  labelHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const VIMSHOTTARI_SEEDS: VimshottariSeedOption[] = [
  {
    id: 'moon',
    labelEn: 'Janma Moon (Standard)',
    labelHi: 'जन्म चंद्र (मानक विंशोत्तरी)',
    descriptionEn: 'Classical BPHS Moon-based Vimshottari Dasha (Default)',
    descriptionHi: 'महर्षि पाराशर प्रतिपादित जन्म नक्षत्र आधारित विंशोत्तरी',
  },
  {
    id: 'lagna',
    labelEn: 'Lagna (Ascendant)',
    labelHi: 'लग्न आधारित विंशोत्तरी',
    descriptionEn: 'BPHS Ch. 46 Lagna-seeded Vimshottari for physical body and vitality',
    descriptionHi: 'लग्न स्फुट आधारित दशा — देह, स्वास्थ्य एवं भौतिक सिद्धि हेतु',
  },
  {
    id: 'sun',
    labelEn: 'Surya (Sun Seed)',
    labelHi: 'सूर्य आधारित विंशोत्तरी',
    descriptionEn: 'Sun constellation seeded for soul, power, status, and father',
    descriptionHi: 'सूर्य नक्षत्र आधारित दशा — आत्मबल, राजकृपा एवं सत्ता हेतु',
  },
  {
    id: 'utpanna_tara',
    labelEn: 'Utpanna Tara (5th Star)',
    labelHi: 'उत्पन्न तारा विंशोत्तरी (५वां नक्षत्र)',
    descriptionEn: '5th Nakshatra from Moon — for sudden wealth and progeny creation',
    descriptionHi: 'जन्म नक्षत्र से पंचम तारा — संतान, विद्या व अकस्मात भाग्योदय',
  },
  {
    id: 'kshema_tara',
    labelEn: 'Kshema Tara (4th Star)',
    labelHi: 'क्षेम तारा विंशोत्तरी (४था नक्षत्र)',
    descriptionEn: '4th Nakshatra from Moon — for domestic peace, safety, and property',
    descriptionHi: 'जन्म नक्षत्र से चतुर्थ तारा — सुरक्षा, सुख, गृह व संपत्ति सिद्धि',
  },
  {
    id: 'adhana_tara',
    labelEn: 'Adhana Tara (8th Star)',
    labelHi: 'आधान तारा विंशोत्तरी (८वां नक्षत्र)',
    descriptionEn: '8th Nakshatra from Moon — conception star for karmic transitions',
    descriptionHi: 'जन्म नक्षत्र से अष्टम तारा — गर्भधारण, पूर्व संचित कर्म व रूपांतरण',
  },
  {
    id: 'd9_moon',
    labelEn: 'D9 Navamsha Moon',
    labelHi: 'नवांश चंद्र विंशोत्तरी',
    descriptionEn: 'Navamsha Moon position for inner spiritual and marital destiny',
    descriptionHi: 'नवांश कुंडली में चंद्र स्फुट — आंतरिक प्रकृति व दांपत्य भाग्य',
  },
];

export function computeSeededVimshottari(
  chart: ChartData,
  seed: VimshottariSeedType = 'moon',
  birthDate: Date,
  maxDepth: 2 | 3 | 4 | 5 = 3,
  yearType?: DashaYearType
): DashaPeriod[] {
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const sun = chart.planets.find((p) => p.id === 'Sun');
  const moonLong = moon ? moon.longitude : 0;
  const sunLong = sun ? sun.longitude : 0;
  const lagnaLong = chart.ascendant.longitude;

  const NAK_SPAN = 360 / 27; // 13.33333333°

  let targetLong = moonLong;

  switch (seed) {
    case 'lagna':
      targetLong = lagnaLong;
      break;
    case 'sun':
      targetLong = sunLong;
      break;
    case 'utpanna_tara':
      // 5th Nakshatra from birth Moon: +4 spans
      targetLong = normalizeDeg(moonLong + 4 * NAK_SPAN);
      break;
    case 'kshema_tara':
      // 4th Nakshatra from birth Moon: +3 spans
      targetLong = normalizeDeg(moonLong + 3 * NAK_SPAN);
      break;
    case 'adhana_tara':
      // 8th Nakshatra from birth Moon: +7 spans
      targetLong = normalizeDeg(moonLong + 7 * NAK_SPAN);
      break;
    case 'd9_moon': {
      // Navamsha Moon longitude
      const d9Placement = chart.divisionalCharts.D9.placements.find((p) => p.id === 'Moon');
      if (d9Placement) {
        targetLong = normalizeDeg(d9Placement.signIndex * 30 + d9Placement.degreeInSign);
      } else {
        targetLong = normalizeDeg(moonLong * 9);
      }
      break;
    }
    case 'moon':
    default:
      targetLong = moonLong;
      break;
  }

  return computeVimshottariDasha(targetLong, birthDate.getTime(), yearType || 'tropical');
}
