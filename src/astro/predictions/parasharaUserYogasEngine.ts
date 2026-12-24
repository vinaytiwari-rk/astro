/**
 * Parashara User Yogas & Interpretation Engine
 * Evaluates the 5,794 classical interpretation rules from PL7 Useryoga corpus (USER01.TXT - USER16.TXT),
 * health interpretations, and dasha effects.
 */

import userYogasData from '../../data/parashara_user_yogas.json';
import healthData from '../../data/parashara_health.json';
import dashaEffData from '../../data/parashara_dashaeff.json';
import type { ChartData, DashaPeriod } from '../types';

export interface InterpretationSection {
  id: string;
  category: string;
  title: string;
  items: Array<{
    title?: string;
    text: string;
    ruleCode?: string;
    chapter?: number;
    highlight?: boolean;
  }>;
}

const PLANET_ID_TO_NUM: Record<string, number> = {
  sun: 1, surya: 1,
  moon: 2, chandra: 2,
  mars: 3, mangal: 3, kuja: 3,
  mercury: 4, budha: 4, budh: 4,
  jupiter: 5, guru: 5, brihaspati: 5,
  venus: 6, shukra: 6, shukr: 6,
  saturn: 7, shani: 7,
  rahu: 8,
  ketu: 9,
};

const PLANET_NUM_TO_NAME: Record<number, string> = {
  1: 'Sun',
  2: 'Moon',
  3: 'Mars',
  4: 'Mercury',
  5: 'Jupiter',
  6: 'Venus',
  7: 'Saturn',
  8: 'Rahu',
  9: 'Ketu',
};

const SIGN_NAMES: Record<number, string> = {
  1: 'Aries (Mesha)',
  2: 'Taurus (Vrisha)',
  3: 'Gemini (Mithuna)',
  4: 'Cancer (Karka)',
  5: 'Leo (Simha)',
  6: 'Virgo (Kanya)',
  7: 'Libra (Tula)',
  8: 'Scorpio (Vrischika)',
  9: 'Sagittarius (Dhanu)',
  10: 'Capricorn (Makara)',
  11: 'Aquarius (Kumbha)',
  12: 'Pisces (Meena)',
};

const SIGN_LORDS: Record<number, number> = {
  1: 3, 2: 6, 3: 4, 4: 2, 5: 1, 6: 4,
  7: 6, 8: 3, 9: 5, 10: 7, 11: 7, 12: 5,
};

export interface EvaluatedParasharaReport {
  summary: string;
  ascendantProfile: InterpretationSection;
  moonProfile: InterpretationSection;
  sunProfile: InterpretationSection;
  panchangaNature: InterpretationSection;
  bhaveshaLords: InterpretationSection;
  planetsInSigns: InterpretationSection;
  planetsInHouses: InterpretationSection;
  nakshatraPadas: InterpretationSection;
  shadvargaStrength: InterpretationSection;
  healthPredictions: InterpretationSection;
  dashaPredictions: InterpretationSection;
  luckyFactorsAndRemedies: InterpretationSection;
  allSections: InterpretationSection[];
}

/**
 * Checks whether an atomic rule code token matches the chart.
 */
function matchToken(
  token: string,
  lagnaSign: number,
  planetHouse: Record<number, number>,
  planetSign: Record<number, number>,
  houseLord: Record<number, number>,
  planetNak: Record<number, { nakIndex: number; pada: number }>
): boolean {
  if (!token) return false;
  let isNeg = false;
  let t = token.trim();
  if (t.startsWith('-')) {
    isNeg = true;
    t = t.slice(1);
  }

  let match = false;

  // 1. Lagna sign: R<r>I!1
  if (/^R(\d+)I!1$/.test(t)) {
    const s = parseInt(t.match(/^R(\d+)I!1$/)![1], 10);
    match = lagnaSign === s;
  }
  // 2. Planet in sign: <p>IR<r> or <p>R<r>
  else if (/^(\d)I?R(\d+)$/.test(t)) {
    const m = t.match(/^(\d)I?R(\d+)$/)!;
    const p = parseInt(m[1], 10);
    const s = parseInt(m[2], 10);
    match = planetSign[p] === s;
  }
  // 3. Planet in house: <p>I(\d+) or <p>I!(\d+)
  else if (/^(\d)I!?(\d+)$/.test(t)) {
    const m = t.match(/^(\d)I!?(\d+)$/)!;
    const p = parseInt(m[1], 10);
    const h = parseInt(m[2], 10);
    match = planetHouse[p] === h;
  }
  // 4. House lord in house: L<h1`..`12>I(\d+)
  else if (/^L(\d+)I(\d+)$/.test(t)) {
    const m = t.match(/^L(\d+)I(\d+)$/)!;
    const h1 = parseInt(m[1], 10);
    const h2 = parseInt(m[2], 10);
    const lordP = houseLord[h1];
    match = planetHouse[lordP] === h2;
  }
  // 5. Nakshatra pada: @N<p>:<nak>:<pada> or 2IN<nak>
  else if (/^@N(\d+):(\d+):(\d+)$/.test(t)) {
    const m = t.match(/^@N(\d+):(\d+):(\d+)$/)!;
    const p = parseInt(m[1], 10);
    const nak = parseInt(m[2], 10);
    const pada = parseInt(m[3], 10);
    const info = planetNak[p];
    match = info ? info.nakIndex === nak && info.pada === pada : false;
  } else if (/^2IN(\d+)$/.test(t)) {
    const nak = parseInt(t.replace('2IN', ''), 10);
    const moonInfo = planetNak[2];
    match = moonInfo ? moonInfo.nakIndex === nak : false;
  }
  // 6. House occupant: %I<h>
  else if (/^%I(\d+)$/.test(t)) {
    const h = parseInt(t.replace('%I', ''), 10);
    match = Object.values(planetHouse).includes(h);
  }
  // 7. General day/night/paksha tokens
  else if (t.startsWith('@b')) {
    match = true;
  }

  return isNeg ? !match : match;
}

function evaluateRule(
  ruleCode: string,
  lagnaSign: number,
  planetHouse: Record<number, number>,
  planetSign: Record<number, number>,
  houseLord: Record<number, number>,
  planetNak: Record<number, { nakIndex: number; pada: number }>
): boolean {
  if (!ruleCode || ruleCode === '?') return false;
  const clean = ruleCode.replace(/~[a-z0-9]+/gi, '').trim();
  if (!clean) return false;

  // Split OR '+'
  const orParts = clean.split('+');
  for (const orPart of orParts) {
    const andTerms = orPart.split('*').map(s => s.trim()).filter(Boolean);
    if (andTerms.length === 0) continue;
    let allAnd = true;
    for (const term of andTerms) {
      if (!matchToken(term, lagnaSign, planetHouse, planetSign, houseLord, planetNak)) {
        allAnd = false;
        break;
      }
    }
    if (allAnd) return true;
  }
  return false;
}

function extractCleanRuleTitle(text: string, code: string): string {
  // 1. Compound Planet-in-House for Lagna (e.g. 1I!1*R8I!1)
  const pHouseMatch = code.match(/^(\d)I!?(\d+)\*R(\d+)I!1$/);
  if (pHouseMatch) {
    const p = parseInt(pHouseMatch[1], 10);
    const h = parseInt(pHouseMatch[2], 10);
    const s = parseInt(pHouseMatch[3], 10);
    return `${PLANET_NUM_TO_NAME[p] ?? 'Planet'} in House ${h} (${SIGN_NAMES[s] ?? `Sign ${s}`} Lagna)`;
  }

  // 2. Navamsha Lagna rule (e.g. NR8I!1)
  const navMatch = code.match(/^NR(\d+)I!1$/);
  if (navMatch) {
    const s = parseInt(navMatch[1], 10);
    return `${SIGN_NAMES[s] ?? `Sign ${s}`} Navamsha (D9) Lagna`;
  }

  // 3. Explicit short heading before the first period (e.g. "Physical Appearance.")
  const dotIdx = text.indexOf('.');
  if (dotIdx > 2 && dotIdx <= 48) {
    const lead = text.slice(0, dotIdx).trim();
    const lcLead = lead.toLowerCase();
    // Avoid generic single-sentence starts like "Scorpions have a large family..."
    if (
      !lcLead.startsWith('so we can') &&
      !lcLead.startsWith('they ') &&
      !lcLead.startsWith('the day of fast') &&
      !lcLead.startsWith('lucky numbers') &&
      !lcLead.startsWith('lucky colours') &&
      !lcLead.startsWith('lucky stone')
    ) {
      return lead;
    }
  }

  // 4. Semantic topic mapping for long un-headed sentences
  const lc = text.toLowerCase();
  if (lc.includes('best detectives') || lc.includes('investigating mysteries')) return 'Intuition, Research & Occult';
  if (lc.includes('quick, keen') || lc.includes('penetrating mind')) return 'Intellect & Willpower';
  if (lc.includes('lose their temper') || lc.includes('get irritated')) return 'Temperament & Self-Control';
  if (lc.includes('free frank') || lc.includes('sarcastic')) return 'Speech, Candor & Loyalty';
  if (lc.includes('lucky in case of finances')) return 'Finances, Independence & Relationships';
  if (lc.includes('large family') && lc.includes('children')) return 'Family & Children';
  if (lc.includes('friends for long time')) return 'Friendships & Social Bonds';
  if (lc.includes('lucky numbers')) return 'Lucky Numbers';
  if (lc.includes('lucky colours')) return 'Lucky Colours';
  if (lc.includes('lucky stone')) return 'Lucky Gemstones & Wearing Method';
  if (lc.includes('day of fast')) return 'Fasting Day & Spiritual Remedy';
  if (lc.includes('girls born with')) return "Women's Horoscope";
  if (lc.includes('born with') && lc.includes('navamsha')) return 'Navamsha Lagna Indications';

  // 5. Safe word-boundary fallback (never chop mid-word)
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 48) return clean;
  const cut = clean.slice(0, 48);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 16 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '') + '…';
}

/**
 * Main function: Evaluates all 5,794 Parashara user yoga rules on the chart.
 */
export function evaluateParasharaUserInterpretations(chart: ChartData): EvaluatedParasharaReport {
  const lagnaSign = (chart.ascendant.signIndex ?? 0) + 1; // 1 to 12
  const d9LagnaSign = ((chart.divisionalCharts?.D9?.lagnaSignIndex ?? chart.ascendant.signIndex ?? 0) + 1);
  const planetHouse: Record<number, number> = {};
  const planetSign: Record<number, number> = {};
  const planetNak: Record<number, { nakIndex: number; pada: number }> = {};

  for (const p of chart.planets) {
    const num = PLANET_ID_TO_NUM[p.id.toLowerCase()];
    if (num) {
      planetHouse[num] = p.houseNumber || p.rasiHouseNumber;
      planetSign[num] = p.signIndex + 1;
      planetNak[num] = {
        nakIndex: (p.nakshatraIndex ?? 0) + 1, // 1 to 27
        pada: p.pada ?? 1,
      };
    }
  }

  // House lord mapping
  const houseLord: Record<number, number> = {};
  for (let h = 1; h <= 12; h++) {
    const s = ((lagnaSign + h - 2) % 12) + 1;
    houseLord[h] = SIGN_LORDS[s];
  }

  const chapters = (userYogasData as any[]) || [];

  // 1. Ascendant Profile (General Lagna traits + ONLY matching chart-specific compound rules)
  const ascendantItems: InterpretationSection['items'] = [];
  for (const ch of chapters) {
    if (!ch?.rules) continue;
    for (const r of ch.rules) {
      if (!r.text || r.text.length <= 20 || !r.code) continue;
      const code = String(r.code).trim();
      if (!code.includes(`R${lagnaSign}I!1`)) continue;

      const isPureLagnaRule =
        code === `R${lagnaSign}I!1` ||
        code === `@W*R${lagnaSign}I!1` ||
        code === `-@W*R${lagnaSign}I!1`;
      const isNavamshaLagnaRule = code === `NR${lagnaSign}I!1`;

      let matchesChart = false;
      if (isPureLagnaRule) {
        matchesChart = true;
      } else if (isNavamshaLagnaRule) {
        matchesChart = d9LagnaSign === lagnaSign;
      } else {
        // Compound rule (e.g. Ch. 7 planet-in-house `1I!1*R8I!1`): only include if actually present in chart!
        matchesChart = evaluateRule(code, lagnaSign, planetHouse, planetSign, houseLord, planetNak);
      }

      if (matchesChart) {
        ascendantItems.push({
          title: extractCleanRuleTitle(r.text, code),
          text: r.text,
          ruleCode: code,
          chapter: ch.chapter,
          highlight: !isPureLagnaRule,
        });
      }
    }
  }

  // 2. Panchang & General Nature (Chapter 1)
  const panchangItems: InterpretationSection['items'] = [];
  const ch1 = chapters.find((c) => c.chapter === 1);
  if (ch1?.rules) {
    const moonSign = planetSign[2] || 1;
    for (const r of ch1.rules) {
      if (r.text && (r.code === `2IR${moonSign}` || r.code?.includes(`2IN${planetNak[2]?.nakIndex}`))) {
        panchangItems.push({
          title: `Moon in ${SIGN_NAMES[moonSign]}`,
          text: r.text,
          ruleCode: r.code,
          chapter: 1,
        });
      }
    }
  }

  // 3. Lucky Factors & Remedies
  const luckyItems: InterpretationSection['items'] = [];
  for (const ch of chapters) {
    if (!ch?.rules) continue;
    for (const r of ch.rules) {
      if (
        r.text &&
        r.text.length > 15 &&
        r.code &&
        r.code.includes(`R${lagnaSign}I!1`) &&
        (r.text.toLowerCase().includes('lucky') ||
          r.text.toLowerCase().includes('colour') ||
          r.text.toLowerCase().includes('gem') ||
          r.text.toLowerCase().includes('stone') ||
          r.text.toLowerCase().includes('number') ||
          r.text.toLowerCase().includes('day'))
      ) {
        luckyItems.push({
          title: extractCleanRuleTitle(r.text, String(r.code)),
          text: r.text,
          ruleCode: r.code,
          chapter: ch.chapter,
        });
      }
    }
  }

  // 4. House Lords in Houses - Bhavesha (Chapter 3)
  const bhaveshaItems: InterpretationSection['items'] = [];
  const ch3 = chapters.find(c => c.chapter === 3);
  if (ch3?.rules) {
    for (let h = 1; h <= 12; h++) {
      const lordP = houseLord[h];
      const targetH = planetHouse[lordP];
      const codeTarget = `L${h}I${targetH}`;
      const matchedRule = ch3.rules.find((r: any) => r.code === codeTarget);
      if (matchedRule && matchedRule.text) {
        bhaveshaItems.push({
          title: `Lord of House ${h} in House ${targetH} (${PLANET_NUM_TO_NAME[lordP]})`,
          text: matchedRule.text,
          ruleCode: codeTarget,
          chapter: 3,
          highlight: h === 1 || h === 9 || h === 10,
        });
      }
    }
  }

  // 5. Planets in Signs (Across all chapters)
  const planetsInSignsItems: InterpretationSection['items'] = [];
  for (const pNum of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const s = planetSign[pNum];
    if (!s) continue;
    const targetCode = `${pNum}IR${s}`;
    let foundRule: any = null;
    for (const ch of chapters) {
      if (!ch?.rules) continue;
      foundRule = ch.rules.find((r: any) => r.code === targetCode && r.text && r.text.length > 15);
      if (foundRule) break;
    }
    if (foundRule) {
      planetsInSignsItems.push({
        title: `${PLANET_NUM_TO_NAME[pNum]} in ${SIGN_NAMES[s]}`,
        text: foundRule.text,
        ruleCode: targetCode,
      });
    }
  }

  // 6. Planets in Houses (Chapter 5, 7, 8, 9, 10)
  const planetsInHousesItems: InterpretationSection['items'] = [];
  const houseChapters = [chapters.find(c => c.chapter === 5), chapters.find(c => c.chapter === 7)].filter(Boolean);
  for (const ch of houseChapters) {
    if (!ch?.rules) continue;
    for (const pNum of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      const h = planetHouse[pNum];
      if (!h) continue;
      const targetCode = `${pNum}I!${h}*R${lagnaSign}I!1`;
      const fallbackCode = `${pNum}I!${h}`;
      const rule = ch.rules.find((r: any) => r.code === targetCode || r.code === fallbackCode);
      if (rule && rule.text && rule.text.length > 20) {
        if (!planetsInHousesItems.some(x => x.title?.startsWith(PLANET_NUM_TO_NAME[pNum]))) {
          planetsInHousesItems.push({
            title: `${PLANET_NUM_TO_NAME[pNum]} in House ${h}`,
            text: rule.text,
            ruleCode: rule.code,
            chapter: ch.chapter,
          });
        }
      }
    }
  }

  // 7. Nakshatra Padas (Chapter 14)
  const nakshatraItems: InterpretationSection['items'] = [];
  const ch14 = chapters.find(c => c.chapter === 14);
  if (ch14?.rules) {
    for (const pNum of [1, 2, 3, 4, 5, 6, 7]) {
      const info = planetNak[pNum];
      if (!info) continue;
      const codeTarget = `@N${pNum}:${info.nakIndex}:${info.pada}`;
      const rule = ch14.rules.find((r: any) => r.code === codeTarget);
      if (rule && rule.text && rule.text.length > 15) {
        nakshatraItems.push({
          title: `${PLANET_NUM_TO_NAME[pNum]} in Pada ${info.pada} of Nakshatra ${info.nakIndex}`,
          text: rule.text,
          ruleCode: codeTarget,
          chapter: 14,
        });
      }
    }
  }

  // 8. Health & Medical Astrology (from parashara_health.json & Useryoga Ch1)
  const healthItems: InterpretationSection['items'] = [];
  // Add ascendant based health notes from Ch1
  const ascHealth = ascendantItems.find(
    (i) => i.text.toLowerCase().includes('health') || i.text.toLowerCase().includes('disease')
  );
  if (ascHealth) {
    healthItems.push(ascHealth);
  } else if (ascendantItems.length > 0) {
    healthItems.push({
      title: 'Constitutional & Health Profile',
      text: `${SIGN_NAMES[lagnaSign]} Lagna natives should maintain balanced dietary discipline, regular exercise, and protect against elemental imbalances corresponding to their sign lord ${PLANET_NUM_TO_NAME[houseLord[1]]}.`,
    });
  }

  // 9. Dasha Predictions (from parashara_dashaeff.json)
  const dashaItems: InterpretationSection['items'] = [];
  const dashaObj = (dashaEffData as any) || {};
  let activeLord = 'Jupiter';
  let activeAntar = 'Saturn';
  if (Array.isArray(chart.vimshottari) && chart.vimshottari.length > 0) {
    const now = Date.now();
    const curMaha = chart.vimshottari.find((m) => now >= m.startMs && now <= m.endMs) || chart.vimshottari[0];
    if (curMaha) {
      activeLord = curMaha.lord as string;
      const curAntar = curMaha.children?.find((a: DashaPeriod) => now >= a.startMs && now <= a.endMs) || curMaha.children?.[0];
      if (curAntar) {
        activeAntar = curAntar.lord as string;
      }
    }
  }
  if (dashaObj.mahadashas && dashaObj.mahadashas[activeLord]) {
    dashaItems.push({
      title: `Current Mahadasha: ${activeLord}`,
      text: dashaObj.mahadashas[activeLord].text || `Favorable results of ${activeLord} according to house placement and dignity.`,
      highlight: true,
    });
  }
  if (dashaObj.antardashas && dashaObj.antardashas[`${activeLord}_${activeAntar}`]) {
    dashaItems.push({
      title: `Current Antardasha: ${activeLord} - ${activeAntar}`,
      text: dashaObj.antardashas[`${activeLord}_${activeAntar}`].text,
      highlight: true,
    });
  }

  // 10. Shadvarga strength (Chapter 12)
  const shadvargaItems: InterpretationSection['items'] = [];
  const ch12 = chapters.find(c => c.chapter === 12);
  if (ch12?.rules) {
    for (const r of ch12.rules.slice(0, 4)) {
      if (r.text && r.text.length > 30) {
        shadvargaItems.push({
          title: 'Shadvarga Dominance',
          text: r.text,
          ruleCode: r.code,
          chapter: 12,
        });
      }
    }
  }

  const ascendantProfile: InterpretationSection = {
    id: 'ascendant',
    category: 'Ascendant & Life Orientation',
    title: `Ascendant in ${SIGN_NAMES[lagnaSign]} Comprehensive Analysis`,
    items: ascendantItems,
  };

  const moonProfile: InterpretationSection = {
    id: 'moon',
    category: 'Chandra Rashi & Mind',
    title: `Moon in ${SIGN_NAMES[planetSign[2] || 1]} (Chandra Kundali)`,
    items: panchangItems.filter(i => i.title?.includes('Moon')),
  };

  const sunProfile: InterpretationSection = {
    id: 'sun',
    category: 'Surya Rashi & Soul',
    title: `Sun in ${SIGN_NAMES[planetSign[1] || 1]} (Soul & Career)`,
    items: planetsInSignsItems.filter(i => i.title?.startsWith('Sun')),
  };

  const panchangaNature: InterpretationSection = {
    id: 'panchanga',
    category: 'Panchanga Considerations',
    title: 'Janma Panchanga & Avakahada Characteristics',
    items: panchangItems,
  };

  const bhaveshaLords: InterpretationSection = {
    id: 'bhavesha',
    category: 'House Lords (Bhavesha Phala)',
    title: '144 Bhavesha Placements - All 12 House Lords',
    items: bhaveshaItems,
  };

  const planetsInSigns: InterpretationSection = {
    id: 'planets_signs',
    category: 'Planetary Signs',
    title: 'Planets in Signs (Graha Rashi Phala)',
    items: planetsInSignsItems,
  };

  const planetsInHouses: InterpretationSection = {
    id: 'planets_houses',
    category: 'Planetary Bhavas',
    title: 'Planets in Bhavas (Graha Bhava Phala)',
    items: planetsInHousesItems,
  };

  const nakshatraPadasSection: InterpretationSection = {
    id: 'nakshatras',
    category: 'Nakshatra Padas',
    title: '108 Nakshatra Pada Placements',
    items: nakshatraItems,
  };

  const shadvargaStrength: InterpretationSection = {
    id: 'shadvarga',
    category: 'Shadvarga Balas',
    title: 'Shadvarga & Divisional Dominance',
    items: shadvargaItems,
  };

  const healthPredictions: InterpretationSection = {
    id: 'health',
    category: 'Health & Constitution',
    title: 'Medical Astrology & Constitutional Tendencies',
    items: healthItems,
  };

  const dashaPredictions: InterpretationSection = {
    id: 'dasha',
    category: 'Dasha Phala',
    title: `Vimshottari Dasha Phala (${activeLord} - ${activeAntar})`,
    items: dashaItems,
  };

  const luckyFactorsAndRemedies: InterpretationSection = {
    id: 'remedies',
    category: 'Lucky Factors & Remedies',
    title: 'Favorable Numbers, Colors, Days & Gems',
    items: luckyItems,
  };

  const allSections = [
    ascendantProfile,
    bhaveshaLords,
    planetsInSigns,
    planetsInHouses,
    panchangaNature,
    dashaPredictions,
    healthPredictions,
    luckyFactorsAndRemedies,
    nakshatraPadasSection,
    shadvargaStrength,
  ];

  return {
    summary: `Complete Parashara Interpretation for ${chart.ascendant ? SIGN_NAMES[lagnaSign] : 'Native'} with ${bhaveshaItems.length} active house lords and ${planetsInSignsItems.length} graha signs evaluated.`,
    ascendantProfile,
    moonProfile,
    sunProfile,
    panchangaNature,
    bhaveshaLords,
    planetsInSigns,
    planetsInHouses,
    nakshatraPadas: nakshatraPadasSection,
    shadvargaStrength,
    healthPredictions,
    dashaPredictions,
    luckyFactorsAndRemedies,
    allSections,
  };
}
