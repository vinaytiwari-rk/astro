import type { ChartData } from '../astro/types';
import { TAROT_DECK_78, type TarotCardSpec, type TarotElement } from './tarotDeckCatalog';

export type TarotSpreadId = 'daily_one' | 'three_card' | 'love_five' | 'career_wealth' | 'celtic_cross';

export interface TarotSpreadSpec {
  id: TarotSpreadId;
  nameEn: string;
  nameHi: string;
  positionsEn: string[];
  positionsHi: string[];
}

export const TAROT_SPREADS: ReadonlyArray<TarotSpreadSpec> = [
  {
    id: 'daily_one',
    nameEn: '1-Card Daily Guidance',
    nameHi: '1-कार्ड दैनिक मार्गदर्शन',
    positionsEn: ['Core Energy & Advice'],
    positionsHi: ['आज की मुख्य ऊर्जा व सलाह'],
  },
  {
    id: 'three_card',
    nameEn: '3-Card Past · Present · Future',
    nameHi: '3-कार्ड भूत · वर्तमान · भविष्य',
    positionsEn: ['Past / Root', 'Present Situation', 'Near Future Outcome'],
    positionsHi: ['भूत / मूल कारण', 'वर्तमान स्थिति', 'निकट भविष्य फल'],
  },
  {
    id: 'love_five',
    nameEn: '5-Card Love & Relationship',
    nameHi: '5-कार्ड प्रेम व संबंध',
    positionsEn: ['Your Heart', 'Partner’s Energy', 'Shared Bond', 'Hidden Challenge', 'Relationship Outcome'],
    positionsHi: ['आपका हृदय', 'साथी की ऊर्जा', 'आपसी संबंध', 'छुपी चुनौती', 'संबंध का परिणाम'],
  },
  {
    id: 'career_wealth',
    nameEn: '3-Card Career & Wealth',
    nameHi: '3-कार्ड करियर व धन',
    positionsEn: ['Current Work Path', 'Opportunity / Action', 'Financial Outcome'],
    positionsHi: ['वर्तमान कार्य पथ', 'अवसर / कर्म', 'आर्थिक परिणाम'],
  },
  {
    id: 'celtic_cross',
    nameEn: '10-Card Celtic Cross',
    nameHi: '10-कार्ड सेल्टिक क्रॉस',
    positionsEn: [
      '1. Present Heart',
      '2. Crossing Challenge',
      '3. Subconscious / Root',
      '4. Recent Past',
      '5. Conscious Goal',
      '6. Near Future',
      '7. Self / Attitude',
      '8. Environment / Others',
      '9. Hopes & Fears',
      '10. Final Outcome',
    ],
    positionsHi: [
      '1. वर्तमान स्थिति',
      '2. मुख्य चुनौती',
      '3. अवचेतन / मूल',
      '4. निकट भूत',
      '5. चेतन लक्ष्य',
      '6. निकट भविष्य',
      '7. आपका दृष्टिकोण',
      '8. बाहरी प्रभाव',
      '9. आशा व भय',
      '10. अंतिम परिणाम',
    ],
  },
];

export interface DrawnTarotCard {
  positionIndex: number;
  positionEn: string;
  positionHi: string;
  card: TarotCardSpec;
  reversed: boolean;
}

export interface TarotSpreadAnalysis {
  dominantElement: TarotElement;
  elementCounts: Record<TarotElement, number>;
  majorCount: number;
  karmicWeightEn: string;
  karmicWeightHi: string;
  yesNoVerdict: 'Yes' | 'No' | 'Balanced / Maybe';
  astroResonanceEn: string[];
  astroResonanceHi: string[];
  overallAdviceEn: string;
  overallAdviceHi: string;
}

export function drawTarotSpread(
  spreadId: TarotSpreadId,
  allowReversed: boolean = true,
  rng: () => number = Math.random,
): DrawnTarotCard[] {
  const spread = TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[1];
  const pool = [...TAROT_DECK_78];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return spread.positionsEn.map((posEn, idx) => ({
    positionIndex: idx,
    positionEn: posEn,
    positionHi: spread.positionsHi[idx] ?? posEn,
    card: pool[idx],
    reversed: allowReversed ? rng() < 0.28 : false,
  }));
}

export function analyzeTarotSpread(
  drawn: ReadonlyArray<DrawnTarotCard>,
  chart?: ChartData | null,
): TarotSpreadAnalysis {
  const elementCounts: Record<TarotElement, number> = { Fire: 0, Water: 0, Air: 0, Earth: 0, Spirit: 0 };
  let majorCount = 0;
  let yesScore = 0;

  for (const d of drawn) {
    elementCounts[d.card.element] += 1;
    if (d.card.arcana === 'major') majorCount += 1;
    if (d.card.yesNo === 'Yes') yesScore += d.reversed ? -0.5 : 1;
    else if (d.card.yesNo === 'No') yesScore += d.reversed ? 0.5 : -1;
  }

  let dominantElement: TarotElement = 'Fire';
  let bestCount = -1;
  for (const el of ['Fire', 'Water', 'Air', 'Earth'] as const) {
    if (elementCounts[el] > bestCount) {
      bestCount = elementCounts[el];
      dominantElement = el;
    }
  }

  const yesNoVerdict: TarotSpreadAnalysis['yesNoVerdict'] =
    yesScore >= 0.75 ? 'Yes' : yesScore <= -0.75 ? 'No' : 'Balanced / Maybe';

  const karmicWeightEn =
    majorCount >= 2
      ? `High Karmic Destiny (${majorCount} Major Arcana): major life turning points are active beyond routine control.`
      : majorCount === 1
        ? 'Focused Archetypal Lesson (1 Major Arcana): one key destiny theme anchors practical daily choices.'
        : 'Practical Everyday Flow (Minor Arcana): outcomes respond directly to your immediate actions and habits.';
  const karmicWeightHi =
    majorCount >= 2
      ? `उच्च कर्मफल प्रभाव (${majorCount} मेजर आर्काना): जीवन में बड़े निर्णायक मोड़ सक्रिय हैं।`
      : majorCount === 1
        ? 'एक मुख्य आध्यात्मिक/नियति संकेत (1 मेजर आर्काना) आपके कर्मों को दिशा दे रहा है।'
        : 'व्यावहारिक दैनिक ऊर्जा (माइनर आर्काना): परिणाम सीधे आपके प्रयासों पर निर्भर हैं।';

  const astroResonanceEn: string[] = [];
  const astroResonanceHi: string[] = [];
  if (chart) {
    const seenPlanets = new Set<string>();
    for (const d of drawn) {
      const pid = d.card.rulingPlanetId;
      if (!pid || seenPlanets.has(pid)) continue;
      const planet = chart.planets.find((p) => p.id === pid);
      if (planet) {
        seenPlanets.add(pid);
        astroResonanceEn.push(
          `${d.card.name} resonates with ${planet.id} in House ${planet.houseNumber} (${planet.signName}${planet.isRetrograde ? ', Retrograde' : ''}).`,
        );
        astroResonanceHi.push(
          `${d.card.name} आपकी कुंडली के भाव ${planet.houseNumber} (${planet.signName}) में स्थित ${planet.id} से जुड़ा है।`,
        );
      }
    }
  }

  const last = drawn[drawn.length - 1];
  const overallAdviceEn = last
    ? `${dominantElement} energy leads this reading. Outcome card "${last.card.name}${last.reversed ? ' (Reversed)' : ''}": ${last.reversed ? last.card.reversedEn : last.card.uprightEn} Remedy: ${last.card.remedyEn}`
    : 'Draw cards to receive your Astro-Tarot synthesis.';
  const overallAdviceHi = last
    ? `इस रीडिंग में ${dominantElement} तत्व प्रमुख है। परिणाम कार्ड "${last.card.nameHi}${last.reversed ? ' (उल्टा)' : ''}": ${last.reversed ? last.card.reversedHi : last.card.uprightHi} उपाय: ${last.card.remedyHi}`
    : 'रीडिंग के लिए कार्ड चुनें।';

  return {
    dominantElement,
    elementCounts,
    majorCount,
    karmicWeightEn,
    karmicWeightHi,
    yesNoVerdict,
    astroResonanceEn: astroResonanceEn.slice(0, 4),
    astroResonanceHi: astroResonanceHi.slice(0, 4),
    overallAdviceEn,
    overallAdviceHi,
  };
}
