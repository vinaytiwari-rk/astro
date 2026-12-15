import { findActiveDashaPath } from './dasha';
import { getSadeSatiCurrentStatus } from './sadeSatiTransits';
import type { ChartData, NineGrahaId } from './types';

export type DoshaName = 'Vata' | 'Pitta' | 'Kapha';

export interface AyurvedicPrakritiReport {
  vataPct: number;
  pittaPct: number;
  kaphaPct: number;
  dominantPrakriti: string;
  dominantPrakritiHi: string;
  currentAggravation: DoshaName;
  dashaTriggerNoteEn: string;
  dashaTriggerNoteHi: string;
  dinacharyaEn: string[];
  dinacharyaHi: string[];
  dietEn: string[];
  dietHi: string[];
}

const SIGN_DOSHA: DoshaName[] = [
  'Pitta', 'Kapha', 'Vata', 'Kapha',
  'Pitta', 'Vata', 'Vata', 'Pitta',
  'Pitta', 'Vata', 'Vata', 'Kapha',
];

const PLANET_DOSHA: Record<NineGrahaId, DoshaName> = {
  Sun: 'Pitta',
  Moon: 'Kapha',
  Mars: 'Pitta',
  Mercury: 'Vata',
  Jupiter: 'Kapha',
  Venus: 'Kapha',
  Saturn: 'Vata',
  Rahu: 'Vata',
  Ketu: 'Pitta',
};

/**
 * Computes natal Ayurvedic Tridosha Prakriti (Vata/Pitta/Kapha %) from
 * Lagna, Moon, Sun, and D-30/D-1 planetary weights, plus current Dasha aggravation.
 */
export function computeAyurvedicPrakriti(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): AyurvedicPrakritiReport {
  const scores: Record<DoshaName, number> = { Vata: 10, Pitta: 10, Kapha: 10 };

  // Lagna & Lagna Lord (highest weight)
  scores[SIGN_DOSHA[chart.ascendant.signIndex]] += 28;
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const sun = chart.planets.find((p) => p.id === 'Sun')!;
  scores[SIGN_DOSHA[moon.signIndex]] += 22;
  scores[SIGN_DOSHA[sun.signIndex]] += 14;

  // Planets in Lagna or 6th/8th house
  for (const p of chart.planets) {
    const d = PLANET_DOSHA[p.id as NineGrahaId];
    if (!d) continue;
    if (p.houseNumber === 1) scores[d] += 18;
    else if (p.houseNumber === 6 || p.houseNumber === 8) scores[d] += 8;
    else scores[d] += 3;
  }

  const total = scores.Vata + scores.Pitta + scores.Kapha;
  const vataPct = Math.round((scores.Vata / total) * 100);
  const pittaPct = Math.round((scores.Pitta / total) * 100);
  const kaphaPct = Math.max(0, 100 - vataPct - pittaPct);

  const ranked = (
    [
      ['Vata', vataPct],
      ['Pitta', pittaPct],
      ['Kapha', kaphaPct],
    ] as Array<[DoshaName, number]>
  ).sort((a, b) => b[1] - a[1]);

  const primary = ranked[0][0];
  const secondary = ranked[1][0];
  const isDual = ranked[0][1] - ranked[1][1] <= 8;
  const dominantPrakriti = isDual ? `${primary}-${secondary}` : primary;
  const hiMap: Record<DoshaName, string> = { Vata: 'वात', Pitta: 'पित्त', Kapha: 'कफ' };
  const dominantPrakritiHi = isDual ? `${hiMap[primary]}-${hiMap[secondary]}` : hiMap[primary];

  // Current Dasha + Sade Sati aggravation
  const tMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const active = findActiveDashaPath(chart.vimshottari, tMs);
  const mdLord = (active[0]?.lord ?? 'Sun') as NineGrahaId;
  const adLord = (active[1]?.lord ?? mdLord) as NineGrahaId;
  const sade = getSadeSatiCurrentStatus(chart, tMs);

  const currentAggravation: DoshaName = sade.isInSadeSati
    ? 'Vata'
    : PLANET_DOSHA[adLord] ?? PLANET_DOSHA[mdLord] ?? primary;

  const dinacharyaByDosha: Record<DoshaName, { en: string[]; hi: string[]; dietEn: string[]; dietHi: string[] }> = {
    Vata: {
      en: ['Warm sesame oil Abhyanga (self-massage) before bath', 'Fixed sleep before 10:30 PM; avoid cold/raw late dinners', 'Pranayama: Anulom-Vilom (10 mins) to calm nervous system'],
      hi: ['स्नान से पहले हल्के गर्म तिल तेल से अभ्यंग करें', 'रात्रि 10:30 से पहले शयन और ठंडे/बासी भोजन से बचाव', 'नाड़ी शोधन / अनुलोम-विलोम प्राणायाम (10 मिनट)'],
      dietEn: ['Warm cooked meals, ghee, ginger, cumin, soaked almonds', 'Minimize iced drinks, excessive dry snacks & caffeine'],
      dietHi: ['गर्म पका भोजन, देसी घी, अदरक, जीरा, भीगे बादाम', 'बर्फ के पेय, रूखा-सूखा व अधिक कैफीन कम करें'],
    },
    Pitta: {
      en: ['Morning walk in cool breeze; avoid intense midday sun', 'Sheetali Pranayama & moonlight exposure for cooling', 'Avoid anger triggers and overworking late at night'],
      hi: ['प्रातः शीतल हवा में टहलना; दोपहर की तेज़ धूप से बचें', 'शीतली प्राणायाम व चंद्र-दर्शन मानसिक शांति हेतु', 'रात्रि जागरण व क्रोध से बचाव'],
      dietEn: ['Sweet juicy fruits, cucumber, coconut water, coriander/fennel tea', 'Reduce deep-fried, ultra-spicy, sour fermented foods'],
      dietHi: ['मीठे रसीले फल, खीरा, नारियल पानी, धनिया-सौंफ जल', 'अधिक तला-भुना, तीखा व खट्टा-खमीर भोजन कम करें'],
    },
    Kapha: {
      en: ['Wake before sunrise (~6 AM); brisk cardio or Surya Namaskar', 'Dry brushing (Garshana) and warm water with lemon/honey', 'Avoid daytime sleeping and sedentary stagnation'],
      hi: ['सूर्योदय से पूर्व जागरण व तीव्र सूर्य नमस्कार / व्यायाम', 'गुनगुना जल व नियमित सक्रिय दिनचर्या', 'दिन में सोने व आलस्य से बचें'],
      dietEn: ['Light warm spiced foods, turmeric, black pepper, steamed greens', 'Limit heavy dairy, refined sugar, cold sweets & overeating'],
      dietHi: ['हल्का गर्म मसालेदार भोजन, हल्दी, काली मिर्च, हरी सब्ज़ियाँ', 'भारी डेयरी, मिठाई, ठंडे पदार्थ व अधिक भोजन सीमित करें'],
    },
  };

  const guide = dinacharyaByDosha[currentAggravation];

  return {
    vataPct,
    pittaPct,
    kaphaPct,
    dominantPrakriti,
    dominantPrakritiHi,
    currentAggravation,
    dashaTriggerNoteEn: `Active ${mdLord}–${adLord} Dasha${sade.isInSadeSati ? ' + Sade Sati' : ''} elevates ${currentAggravation} Dosha.`,
    dashaTriggerNoteHi: `वर्तमान ${mdLord}–${adLord} दशा${sade.isInSadeSati ? ' एवं साढ़ेसाती' : ''} के कारण ${hiMap[currentAggravation]} दोष की संवेदनशीलता बढ़ी है।`,
    dinacharyaEn: guide.en,
    dinacharyaHi: guide.hi,
    dietEn: guide.dietEn,
    dietHi: guide.dietHi,
  };
}
