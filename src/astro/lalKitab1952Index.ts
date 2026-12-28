/**
 * lalKitab1952Index.ts — Structured Reference Index for:
 *   Lal Kitab (Red Book of Astrology), 1952 Edition
 *   Pt. Beni Madhav Goswami & Pt. Laxmi Kant Vashisth
 *
 * All summaries are concise, original paraphrases with exact verified page
 * numbers from the 1952 edition Table of Contents (no verbatim copyrighted
 * passages and no OCR artifacts).
 */

import type { NineGrahaId } from './types';

export const LAL_KITAB_1952_EDITION = {
  title: 'Lal Kitab (Red Book of Astrology) — 1952 Edition',
  titleHi: 'लाल किताब (1952 संस्करण)',
  authors: 'Pt. Beni Madhav Goswami & Pt. Laxmi Kant Vashisth',
  totalPages: 778,
  noteEn: 'Traditional household astrology reference (distinct from BPHS). Use remedies as gentle cultural/practical practices — never ingest herbs/alum without medical advice.',
  noteHi: 'पारंपरिक गृहस्थ ज्योतिष संदर्भ (पाराशर पद्धति से भिन्न)। उपायों को व्यावहारिक/सांस्कृतिक अभ्यास के रूप में देखें — किसी भी जड़ी-बूटी या फिटकरी का सेवन न करें।',
} as const;

export interface LalKitabVolumeIPrinciple {
  chapter: number;
  titleEn: string;
  titleHi: string;
  pageRef: number;
  summaryEn: string;
  summaryHi: string;
}

export const LAL_KITAB_VOL1_PRINCIPLES: LalKitabVolumeIPrinciple[] = [
  {
    chapter: 1,
    titleEn: 'Introduction & Old vs. New Systems',
    titleHi: 'परिचय एवं प्राचीन बनाम नवीन पद्धति',
    pageRef: 1,
    summaryEn: 'Distinguishes Lal Kitab fixed-house (Aries as H1 Kalpurusha) analysis from traditional sign-based Rashi methods.',
    summaryHi: 'कालपुरुष (मेष = प्रथम भाव) पर आधारित स्थिर-भाव पद्धति और पारंपरिक राशि-आधारित पद्धति का अंतर।',
  },
  {
    chapter: 9,
    titleEn: 'Artificial Planets, Joint Houses & Lone Planets',
    titleHi: 'मस्नूई (कृत्रिम) ग्रह, संयुक्त भाव व एकाकी ग्रह',
    pageRef: 172,
    summaryEn: 'Covers combined planetary influences (Masnui/Artificial planets), joint house chains (1-7-8-11, 2-6-8-11-12, 3-5-9-10-11, etc.), lone planets, and general signs of debilitation/exaltation.',
    summaryHi: 'दो ग्रहों के संयोग से बनने वाले मस्नूई ग्रह, संयुक्त भाव श्रृंखला, एकाकी ग्रह प्रभाव और उच्च/नीच के सामान्य लक्षण।',
  },
  {
    chapter: 10,
    titleEn: 'Planetary Movement & Changing Conditions',
    titleHi: 'ग्रह गति एवं परिवर्ती अवस्थाएँ',
    pageRef: 191,
    summaryEn: 'Explains how life circumstances evolve year by year as natal placements shift under annual (Varshphal) progressions.',
    summaryHi: 'वर्षफल चक्र के अनुसार ग्रहों की बदलती स्थिति और जीवन परिस्थितियों में परिवर्तन।',
  },
  {
    chapter: 11,
    titleEn: 'Horoscope Rectification & Comparative Strength',
    titleHi: 'कुंडली संशोधन एवं तुलनात्मक बल',
    pageRef: 196,
    summaryEn: 'Practical cross-checks (Moon chart, house chart, joint family chart) to verify and understand relative chart strength.',
    summaryHi: 'चंद्र कुंडली, भाव कुंडली एवं संयुक्त परिवार कुंडली के माध्यम से तुलनात्मक बल परीक्षण।',
  },
  {
    chapter: 12,
    titleEn: 'Annual Predictions (Varshphal) & General Principles',
    titleHi: 'वार्षिक फल (वर्षफल) एवं सामान्य सिद्धांत',
    pageRef: 210,
    summaryEn: 'Outlines how to evaluate annual house transitions and time general periods carefully before prescribing any remedy.',
    summaryHi: 'वार्षिक भाव परिवर्तन का विश्लेषण और किसी भी उपाय से पूर्व समग्र परीक्षण का सिद्धांत।',
  },
  {
    chapter: 13,
    titleEn: 'Rajayogas in Lal Kitab',
    titleHi: 'लाल किताब में राजयोग',
    pageRef: 243,
    summaryEn: 'Specific planetary alliances and house placements associated with authority, stability, and public standing.',
    summaryHi: 'प्रतिष्ठा, अधिकार और स्थिरता से जुड़े विशिष्ट ग्रह-भाव संयोग।',
  },
  {
    chapter: 14,
    titleEn: 'Items, Professions & Relations by Planet',
    titleHi: 'ग्रह-अनुसार वस्तुएँ, व्यवसाय एवं रिश्तेदार',
    pageRef: 246,
    summaryEn: 'Maps household objects, trades, metals, colors, and family relatives to each of the 9 planets for symbolic remedies (Upaya).',
    summaryHi: 'उपायों के चयन हेतु प्रत्येक ग्रह से संबंधित घरेलू वस्तुएँ, धातु, व्यवसाय और पारिवारिक संबंध।',
  },
];

// Verified TOC page numbers for all 9 planets × 12 houses (1952 Goswami/Vashisth edition)
export const LAL_KITAB_1952_HOUSE_PAGES: Record<NineGrahaId, Record<number, number>> = {
  Jupiter: { 1: 327, 2: 332, 3: 337, 4: 339, 5: 342, 6: 344, 7: 346, 8: 348, 9: 350, 10: 352, 11: 355, 12: 357 },
  Sun:     { 1: 370, 2: 372, 3: 374, 4: 375, 5: 378, 6: 381, 7: 384, 8: 387, 9: 389, 10: 390, 11: 392, 12: 394 },
  Moon:    { 1: 405, 2: 408, 3: 411, 4: 414, 5: 417, 6: 419, 7: 421, 8: 423, 9: 426, 10: 428, 11: 431, 12: 434 },
  Venus:   { 1: 444, 2: 447, 3: 450, 4: 452, 5: 454, 6: 456, 7: 460, 8: 462, 9: 464, 10: 466, 11: 468, 12: 470 },
  Mars:    { 1: 479, 2: 481, 3: 483, 4: 485, 5: 490, 6: 492, 7: 494, 8: 496, 9: 498, 10: 499, 11: 501, 12: 502 },
  Mercury: { 1: 515, 2: 517, 3: 520, 4: 523, 5: 525, 6: 527, 7: 529, 8: 531, 9: 534, 10: 537, 11: 538, 12: 539 },
  Saturn:  { 1: 551, 2: 554, 3: 557, 4: 558, 5: 560, 6: 563, 7: 566, 8: 569, 9: 570, 10: 573, 11: 575, 12: 577 },
  Rahu:    { 1: 586, 2: 588, 3: 591, 4: 592, 5: 594, 6: 596, 7: 597, 8: 599, 9: 601, 10: 602, 11: 603, 12: 606 },
  Ketu:    { 1: 614, 2: 615, 3: 616, 4: 618, 5: 619, 6: 620, 7: 622, 8: 623, 9: 626, 10: 628, 11: 629, 12: 630 },
};

// Classical Lal Kitab Pakka Ghar (permanent house) per planet
export const LAL_KITAB_PAKKA_GHAR: Record<NineGrahaId, number[]> = {
  Jupiter: [2, 5, 9, 12],
  Sun: [1],
  Moon: [4],
  Venus: [7],
  Mars: [3, 8],
  Mercury: [7],
  Saturn: [8, 10, 11],
  Rahu: [12],
  Ketu: [6],
};

// Verified 2-planet conjunction page index (1952 edition)
export const LAL_KITAB_1952_CONJUNCTION_PAGES: Array<{ pair: string; page: number }> = [
  { pair: 'Jupiter–Sun', page: 634 },
  { pair: 'Jupiter–Moon', page: 638 },
  { pair: 'Sun–Moon', page: 662 },
  { pair: 'Sun–Venus', page: 664 },
  { pair: 'Sun–Mars', page: 667 },
  { pair: 'Sun–Mercury', page: 668 },
  { pair: 'Sun–Saturn', page: 673 },
  { pair: 'Sun–Rahu', page: 678 },
  { pair: 'Sun–Ketu', page: 680 },
  { pair: 'Moon–Venus', page: 682 },
  { pair: 'Moon–Mars', page: 684 },
  { pair: 'Moon–Mercury', page: 686 },
  { pair: 'Moon–Saturn', page: 689 },
  { pair: 'Moon–Rahu', page: 693 },
  { pair: 'Moon–Ketu', page: 695 },
  { pair: 'Venus–Mars', page: 697 },
  { pair: 'Venus–Mercury', page: 699 },
  { pair: 'Venus–Saturn', page: 703 },
  { pair: 'Venus–Rahu', page: 706 },
  { pair: 'Venus–Ketu', page: 707 },
  { pair: 'Mars–Mercury', page: 708 },
  { pair: 'Mars–Saturn', page: 711 },
  { pair: 'Mars–Rahu', page: 716 },
  { pair: 'Mars–Ketu', page: 716 },
  { pair: 'Mercury–Saturn', page: 718 },
  { pair: 'Mercury–Rahu', page: 720 },
  { pair: 'Mercury–Ketu', page: 722 },
];

export interface LalKitab1952HouseRef {
  planet: NineGrahaId;
  house: number;
  page: number;
  isPakkaGhar: boolean;
  citation: string;
  guidanceEn: string;
  guidanceHi: string;
}

const HOUSE_THEME_EN: Record<number, string> = {
  1: 'Self, discipline & personal conduct directly shape planetary results.',
  2: 'Wealth, family values & calm speech act as the core stabilizer.',
  3: 'Effort, courage & relations with siblings guide outcomes.',
  4: 'Home harmony, mother’s blessing & inner peace govern stability.',
  5: 'Education, creativity, ethics & children reflect key karmic themes.',
  6: 'Service, hygiene, daily routine & patience reduce friction and debt.',
  7: 'Partnerships, marriage dignity & mutual fairness balance this house.',
  8: 'Caution, transparency & restraint from risky shortcuts protect reserves.',
  9: 'Respect for elders, mentors & dharma strengthens fortune.',
  10: 'Work ethics, honesty & consistent execution build authority.',
  11: 'Measured gains, ethical earnings & steady savings sustain growth.',
  12: 'Quiet reflection, charity & clutter-free sleep space ease pressure.',
};

const HOUSE_THEME_HI: Record<number, string> = {
  1: 'आचरण, आत्म-अनुशासन और सादगी सीधे फल को संतुलित रखते हैं।',
  2: 'धन संचय, कुटुंब सम्मान और मधुर वाणी प्रमुख आधार बनते हैं।',
  3: 'परिश्रम, साहस और भाई-बहनों से संबंध परिणाम को दिशा देते हैं।',
  4: 'घर की शांति, माता का आशीर्वाद और मन की स्थिरता मुख्य कुंजी है।',
  5: 'शिक्षा, विवेक, नैतिकता और संतान सुख प्रमुख कारक रहते हैं।',
  6: 'सेवा, स्वच्छता, नियमित दिनचर्या और धैर्य से ऋण व बाधा घटती है।',
  7: 'दांपत्य सम्मान, साझेदारी में न्याय और संतुलन अनिवार्य है।',
  8: 'सावधानी, पारदर्शिता और जोखिम/शॉर्टकट से परहेज़ सुरक्षा देता है।',
  9: 'गुरुजनों व बड़ों का सम्मान और धर्मनिष्ठा भाग्य को मजबूत करती है।',
  10: 'कर्मनिष्ठा, ईमानदारी और नियमित प्रयास प्रतिष्ठा बढ़ाते हैं।',
  11: 'संतुलित लाभ, नैतिक आय और बचत से स्थायी प्रगति मिलती है।',
  12: 'शांत आत्मचिंतन, दान और स्वच्छ शयनकक्ष दबाव कम करते हैं।',
};

export function getLalKitab1952Ref(planet: NineGrahaId, house: number): LalKitab1952HouseRef {
  const safeHouse = Math.max(1, Math.min(12, Math.round(house)));
  const page = LAL_KITAB_1952_HOUSE_PAGES[planet]?.[safeHouse] ?? 1;
  const isPakkaGhar = (LAL_KITAB_PAKKA_GHAR[planet] ?? []).includes(safeHouse);
  const pakkaEn = isPakkaGhar ? ' (Pakka Ghar — natural permanent house in Lal Kitab).' : '.';
  const pakkaHi = isPakkaGhar ? ' (पक्का घर — लाल किताब में स्थायी नैसर्गिक भाव)।' : '।';
  return {
    planet,
    house: safeHouse,
    page,
    isPakkaGhar,
    citation: `Lal Kitab 1952 (Goswami/Vashisth), p.${page}`,
    guidanceEn: `${HOUSE_THEME_EN[safeHouse]}${pakkaEn}`,
    guidanceHi: `${HOUSE_THEME_HI[safeHouse]}${pakkaHi}`,
  };
}
