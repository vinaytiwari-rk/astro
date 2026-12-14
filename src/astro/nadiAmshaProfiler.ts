import { SIGNS } from './constants';
import type { ChartData } from './types';

export interface NadiAmshaEntry {
  index150: number; // 1..150
  name: string;
  navamshaNadiPart: number; // 1..12
  degreeRange: string;
  themeEn: string;
  themeHi: string;
}

export interface NadiAmshaProfileReport {
  lagnaSignName: string;
  lagnaDegInSign: number;
  currentNadi: NadiAmshaEntry;
  previousNadi: NadiAmshaEntry;
  nextNadi: NadiAmshaEntry;
  secondsToBoundary: number;
  btrPrecisionNoteEn: string;
  btrPrecisionNoteHi: string;
}

const NADI_BASE_NAMES = [
  'Vasudha', 'Vaishnavi', 'Brahmi', 'Kalakuta', 'Shankari', 'Sudhakara', 'Sama', 'Soumya',
  'Sura', 'Maya', 'Manohara', 'Madhavi', 'Manjuswana', 'Ghora', 'Kumbhini', 'Kutila',
  'Prabha', 'Para', 'Payasvini', 'Mala', 'Jagati', 'Jharjhara', 'Dhruva', 'Musala',
  'Mudgara', 'Pasha', 'Champak', 'Dama', 'Mahi', 'Kalusha', 'Kamala', 'Kanta',
  'Kala', 'Karikara', 'Kshama', 'Durdhara', 'Durbhaga', 'Vishwa', 'Vishirna', 'Vikala',
  'Avila', 'Vibhrama', 'Sukhada', 'Snigdha', 'Sodara', 'Surasundari', 'Amritaprada', 'Karala',
  'Kamadhenu', 'Varaprada',
];

const NADI_THEMES: Array<{ en: string; hi: string }> = [
  { en: 'Scholarly clarity, principled leadership & enduring ancestral blessings.', hi: 'शास्त्रीय विद्वत्ता, सैद्धांतिक नेतृत्व एवं कुल-आशीर्वाद।' },
  { en: 'Material resourcefulness, trade acumen & steady rise after mid-life.', hi: 'व्यावसायिक कुशलता, संसाधन-संपन्नता एवं मध्य जीवन के बाद स्थिर उत्कर्ष।' },
  { en: 'Artistic refinement, diplomatic speech & protective family bonds.', hi: 'कलात्मक परिष्कार, कूटनीतिक वाणी एवं पारिवारिक सुरक्षा।' },
  { en: 'Intense karmic tests early in life that forge extraordinary resilience.', hi: 'प्रारंभिक जीवन में गहन कर्म-परीक्षा के पश्चात असाधारण दृढ़ता व सिद्धि।' },
  { en: 'Spiritual intuition, travel/foreign links & healing or advisory vocation.', hi: 'आध्यात्मिक अंतर्दृष्टि, विदेश/यात्रा संबंध एवं परामर्श/चिकित्सा कार्य।' },
];

function getNadiEntry(degInSign: number, signIndex: number): NadiAmshaEntry {
  const clamped = ((degInSign % 30) + 30) % 30;
  const span = 30 / 150; // 0.2 deg
  const zeroIdx = Math.min(149, Math.floor(clamped / span));
  // Movable signs count forward, Fixed reverse, Dual from middle (classical Chandra-Kala Nadi)
  const mod = signIndex % 3;
  const effectiveIdx = mod === 0 ? zeroIdx : mod === 1 ? 149 - zeroIdx : (zeroIdx + 75) % 150;
  const name = `${NADI_BASE_NAMES[effectiveIdx % NADI_BASE_NAMES.length]} #${effectiveIdx + 1}`;
  const theme = NADI_THEMES[effectiveIdx % NADI_THEMES.length];
  const subFrac = (clamped % span) / span;
  const navamshaNadiPart = Math.min(12, Math.floor(subFrac * 12) + 1);

  const startDeg = (zeroIdx * span).toFixed(2);
  const endDeg = ((zeroIdx + 1) * span).toFixed(2);

  return {
    index150: effectiveIdx + 1,
    name,
    navamshaNadiPart,
    degreeRange: `${startDeg}° – ${endDeg}°`,
    themeEn: theme.en,
    themeHi: theme.hi,
  };
}

export function computeNadiAmshaProfile(chart: ChartData): NadiAmshaProfileReport {
  const deg = chart.ascendant.degreeInSign;
  const signIdx = chart.ascendant.signIndex;
  const span = 0.2;
  const posInSpan = deg % span;
  const minMarginDeg = Math.min(posInSpan, span - posInSpan);
  // Ascendant moves ~1 deg in ~4 minutes -> 0.2 deg in ~48 seconds -> margin in seconds
  const secondsToBoundary = Math.max(1, Math.round(minMarginDeg * 240));

  const currentNadi = getNadiEntry(deg, signIdx);
  const previousNadi = getNadiEntry(deg - span, signIdx);
  const nextNadi = getNadiEntry(deg + span, signIdx);

  const btrPrecisionNoteEn = `Current Lagna (${SIGNS[signIdx].name} ${deg.toFixed(3)}°) sits in ${currentNadi.name} (Navamsha-Nadi ${currentNadi.navamshaNadiPart}/12). Next D-150 Nadi shift occurs within ±${secondsToBoundary}s.`;
  const btrPrecisionNoteHi = `वर्तमान लग्न (${SIGNS[signIdx].name} ${deg.toFixed(3)}°) '${currentNadi.name}' नाड़ी अंश (नवांश-नाड़ी ${currentNadi.navamshaNadiPart}/12) में है। अगला D-150 परिवर्तन ±${secondsToBoundary} सेकंड में है।`;

  return {
    lagnaSignName: SIGNS[signIdx].name,
    lagnaDegInSign: Number(deg.toFixed(3)),
    currentNadi,
    previousNadi,
    nextNadi,
    secondsToBoundary,
    btrPrecisionNoteEn,
    btrPrecisionNoteHi,
  };
}
