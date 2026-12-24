import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSnapshot, type MediniPlanetaryBody } from '../astronomy/mediniCalculationEngine';
import { SBC_28_VEDHA_TABLE } from './mediniArghaTejiMandiEngine';

export interface SbcNakshatra28 {
  index: number; // 0..27 (including Abhijit at 21)
  nameEn: string;
  nameHi: string;
  /** Three Vedha target indices (Sammukha/Front, Vama/Left, Dakshina/Right) in 28-nakshatra SBC */
  vedhaTargets: [number, number, number];
}

export interface SbcCountryTarget {
  countryId: string;
  nameEn: string;
  nameHi: string;
  nakshatraIndex: number; // 0..27
  aksharaHint: string;
}

export interface SbcVedhaHit {
  planetId: string;
  isRetrograde: boolean;
  isMalefic: boolean;
  transitNakshatra: string;
  targetCountryId?: string;
  targetLabelEn: string;
  targetLabelHi: string;
  vedhaType: 'direct_occupation' | 'sammukha_front' | 'vama_left' | 'dakshina_right';
  impact: 'stress' | 'support';
}

export interface SarvatobhadraReport {
  computedAtUtc: string;
  hits: SbcVedhaHit[];
  countryScores: Array<{
    countryId: string;
    nameEn: string;
    nameHi: string;
    nakshatraName: string;
    stressCount: number;
    supportCount: number;
    statusEn: string;
    statusHi: string;
  }>;
  commodityAlerts: Array<{
    sectorEn: string;
    sectorHi: string;
    nakshatraName: string;
    stressCount: number;
    supportCount: number;
    noteEn: string;
    noteHi: string;
  }>;
}

export const SBC_28_NAKSHATRAS: ReadonlyArray<SbcNakshatra28> = [
  { index: 0, nameEn: 'Ashwini', nameHi: 'अश्विनी', vedhaTargets: [13, 6, 20] },
  { index: 1, nameEn: 'Bharani', nameHi: 'भरणी', vedhaTargets: [12, 5, 21] },
  { index: 2, nameEn: 'Krittika', nameHi: 'कृत्तिका', vedhaTargets: [11, 4, 22] },
  { index: 3, nameEn: 'Rohini', nameHi: 'रोहिणी', vedhaTargets: [10, 3, 23] },
  { index: 4, nameEn: 'Mrigashira', nameHi: 'मृगशिरा', vedhaTargets: [9, 2, 24] },
  { index: 5, nameEn: 'Ardra', nameHi: 'आर्द्रा', vedhaTargets: [8, 1, 25] },
  { index: 6, nameEn: 'Punarvasu', nameHi: 'पुनर्वसु', vedhaTargets: [7, 0, 26] },
  { index: 7, nameEn: 'Pushya', nameHi: 'पुष्य', vedhaTargets: [6, 27, 14] },
  { index: 8, nameEn: 'Ashlesha', nameHi: 'आश्लेषा', vedhaTargets: [5, 26, 15] },
  { index: 9, nameEn: 'Magha', nameHi: 'मघा', vedhaTargets: [4, 25, 16] },
  { index: 10, nameEn: 'Purva Phalguni', nameHi: 'पूर्वा फाल्गुनी', vedhaTargets: [3, 24, 17] },
  { index: 11, nameEn: 'Uttara Phalguni', nameHi: 'उत्तरा फाल्गुनी', vedhaTargets: [2, 23, 18] },
  { index: 12, nameEn: 'Hasta', nameHi: 'हस्त', vedhaTargets: [1, 22, 19] },
  { index: 13, nameEn: 'Chitra', nameHi: 'चित्रा', vedhaTargets: [0, 21, 20] },
  { index: 14, nameEn: 'Swati', nameHi: 'स्वाति', vedhaTargets: [27, 20, 7] },
  { index: 15, nameEn: 'Vishakha', nameHi: 'विशाखा', vedhaTargets: [26, 19, 8] },
  { index: 16, nameEn: 'Anuradha', nameHi: 'अनुराधा', vedhaTargets: [25, 18, 9] },
  { index: 17, nameEn: 'Jyeshtha', nameHi: 'ज्येष्ठा', vedhaTargets: [24, 17, 10] },
  { index: 18, nameEn: 'Moola', nameHi: 'मूल', vedhaTargets: [23, 16, 11] },
  { index: 19, nameEn: 'Purva Ashadha', nameHi: 'पूर्वाषाढ़ा', vedhaTargets: [22, 15, 12] },
  { index: 20, nameEn: 'Uttara Ashadha', nameHi: 'उत्तराषाढ़ा', vedhaTargets: [21, 14, 13] },
  { index: 21, nameEn: 'Abhijit', nameHi: 'अभिजित', vedhaTargets: [20, 13, 1] },
  { index: 22, nameEn: 'Shravana', nameHi: 'श्रवण', vedhaTargets: [19, 12, 2] },
  { index: 23, nameEn: 'Dhanishtha', nameHi: 'धनिष्ठा', vedhaTargets: [18, 11, 3] },
  { index: 24, nameEn: 'Shatabhisha', nameHi: 'शतभिषा', vedhaTargets: [17, 10, 4] },
  { index: 25, nameEn: 'Purva Bhadrapada', nameHi: 'पूर्वा भाद्रपद', vedhaTargets: [16, 9, 5] },
  { index: 26, nameEn: 'Uttara Bhadrapada', nameHi: 'उत्तरा भाद्रपद', vedhaTargets: [15, 8, 6] },
  { index: 27, nameEn: 'Revati', nameHi: 'रेवती', vedhaTargets: [14, 7, 0] },
];

export const SBC_COUNTRY_TARGETS: ReadonlyArray<SbcCountryTarget> = [
  { countryId: 'IN', nameEn: 'India (Bharata)', nameHi: 'भारत', nakshatraIndex: 19, aksharaHint: 'Bha / ध / म' },
  { countryId: 'US', nameEn: 'United States', nameHi: 'अमेरिका', nakshatraIndex: 13, aksharaHint: 'A / U' },
  { countryId: 'CN', nameEn: 'China', nameHi: 'चीन', nakshatraIndex: 1, aksharaHint: 'Ch / ची' },
  { countryId: 'RU', nameEn: 'Russia', nameHi: 'रूस', nakshatraIndex: 13, aksharaHint: 'Ru / रा' },
  { countryId: 'GB', nameEn: 'United Kingdom', nameHi: 'ब्रिटेन', nakshatraIndex: 0, aksharaHint: 'Yu / ई' },
  { countryId: 'PK', nameEn: 'Pakistan', nameHi: 'पाकिस्तान', nakshatraIndex: 11, aksharaHint: 'Pa / प' },
  { countryId: 'JP', nameEn: 'Japan', nameHi: 'जापान', nakshatraIndex: 9, aksharaHint: 'Ja / ज' },
  { countryId: 'DE', nameEn: 'Germany', nameHi: 'जर्मनी', nakshatraIndex: 9, aksharaHint: 'Ge / ज' },
  { countryId: 'IL', nameEn: 'Israel', nameHi: 'इज़राइल', nakshatraIndex: 0, aksharaHint: 'I / इ' },
  { countryId: 'UA', nameEn: 'Ukraine', nameHi: 'यूक्रेन', nakshatraIndex: 16, aksharaHint: 'Yu / य' },
];

const SBC_COMMODITY_TARGETS = [
  { sectorEn: 'Food Grains & Agriculture', sectorHi: 'अनाज व कृषि उत्पाद', nakshatraIndex: 3 },
  { sectorEn: 'Gold, Silver & Bullion', sectorHi: 'सोना, चाँदी व धातु बाज़ार', nakshatraIndex: 7 },
  { sectorEn: 'Crude Oil & Energy', sectorHi: 'कच्चा तेल व ऊर्जा क्षेत्र', nakshatraIndex: 5 },
  { sectorEn: 'Currency & Equity Indices', sectorHi: 'मुद्रा व शेयर बाज़ार', nakshatraIndex: 22 },
];

const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

/** Maps sidereal longitude (0..360) to 28-Nakshatra SBC index (with Abhijit between U.Ashadha & Shravana). */
export function siderealLonToSbc28Index(lonDeg: number): number {
  const norm = ((lonDeg % 360) + 360) % 360;
  // Uttarashadha ends at 280 deg; Abhijit spans 276°40' to 280°53'20"
  if (norm >= 276.6667 && norm < 280.8889) return 21;
  const idx27 = Math.floor(norm / (360 / 27));
  return idx27 <= 20 ? idx27 : idx27 + 1;
}

export function computeSarvatobhadraReport(params: {
  utcMs?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
}): SarvatobhadraReport {
  const utcMs = params.utcMs ?? Date.now();
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: params.latitude ?? 28.6139,
    longitude: params.longitude ?? 77.209,
    timezone: params.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: params.offsetMinutes ?? 330,
    ayanamsha: params.ayanamsha || 'lahiri',
    nodeMode: params.nodeMode || 'mean',
  });

  const transitBodies = snap.planets.filter((p: MediniPlanetaryBody) =>
    ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Jupiter', 'Sun', 'Moon', 'Mercury', 'Venus'].includes(p.id)
  );

  const hits: SbcVedhaHit[] = [];

  const checkTarget = (targetIdx: number, targetLabelEn: string, targetLabelHi: string, countryId?: string) => {
    for (const p of transitBodies) {
      const pIdx = siderealLonToSbc28Index(p.siderealLongitude);
      const nak = SBC_28_NAKSHATRAS[pIdx];
      const canonical = SBC_28_VEDHA_TABLE[pIdx] ?? {
        right: nak.vedhaTargets[2],
        left: nak.vedhaTargets[1],
        opposite: nak.vedhaTargets[0],
      };
      // Narapati Jayacharya velocity-aware Vedha: retrograde activates right (Dakshina), direct activates left (Vama) & opposite (Sammukha)
      let vedhaType: SbcVedhaHit['vedhaType'] | null = null;
      if (pIdx === targetIdx) vedhaType = 'direct_occupation';
      else if (canonical.opposite === targetIdx) vedhaType = 'sammukha_front';
      else if (p.isRetrograde && canonical.right === targetIdx) vedhaType = 'dakshina_right';
      else if (!p.isRetrograde && canonical.left === targetIdx) vedhaType = 'vama_left';

      if (!vedhaType) continue;
      const isMalefic = MALEFICS.has(p.id);
      hits.push({
        planetId: p.id,
        isRetrograde: p.isRetrograde,
        isMalefic,
        transitNakshatra: nak.nameEn,
        targetCountryId: countryId,
        targetLabelEn,
        targetLabelHi,
        vedhaType,
        impact: isMalefic ? 'stress' : 'support',
      });
    }
  };

  const countryScores = SBC_COUNTRY_TARGETS.map((ct) => {
    checkTarget(ct.nakshatraIndex, ct.nameEn, ct.nameHi, ct.countryId);
    const related = hits.filter((h) => h.targetCountryId === ct.countryId);
    const stressCount = related.filter((h) => h.impact === 'stress').length;
    const supportCount = related.filter((h) => h.impact === 'support').length;
    const statusEn = stressCount > supportCount
      ? `Vedha Pressure (${stressCount} malefic vs ${supportCount} benefic)`
      : supportCount > stressCount
        ? `Protective Vedha (${supportCount} benefic vs ${stressCount} malefic)`
        : `Balanced SBC Vedha (${stressCount}/${supportCount})`;
    const statusHi = stressCount > supportCount
      ? `वेध दबाव (${stressCount} क्रूर बनाम ${supportCount} शुभ)`
      : supportCount > stressCount
        ? `रक्षात्मक शुभ वेध (${supportCount} शुभ बनाम ${stressCount} क्रूर)`
        : `संतुलित सर्वतोभद्र वेध (${stressCount}/${supportCount})`;

    return {
      countryId: ct.countryId,
      nameEn: ct.nameEn,
      nameHi: ct.nameHi,
      nakshatraName: SBC_28_NAKSHATRAS[ct.nakshatraIndex].nameEn,
      stressCount,
      supportCount,
      statusEn,
      statusHi,
    };
  });

  const commodityAlerts = SBC_COMMODITY_TARGETS.map((cm) => {
    const beforeLen = hits.length;
    checkTarget(cm.nakshatraIndex, cm.sectorEn, cm.sectorHi);
    const rel = hits.slice(beforeLen);
    const stressCount = rel.filter((h) => h.impact === 'stress').length;
    const supportCount = rel.filter((h) => h.impact === 'support').length;
    return {
      sectorEn: cm.sectorEn,
      sectorHi: cm.sectorHi,
      nakshatraName: SBC_28_NAKSHATRAS[cm.nakshatraIndex].nameEn,
      stressCount,
      supportCount,
      noteEn: stressCount > supportCount ? 'Volatility / supply-side pressure indicated by SBC Vedha.' : 'Stable to supportive SBC Vedha flow.',
      noteHi: stressCount > supportCount ? 'सर्वतोभद्र वेध से मूल्य अस्थिरता / आपूर्ति दबाव का संकेत।' : 'सर्वतोभद्र वेध सामान्य व सहयोगी।',
    };
  });

  return {
    computedAtUtc: new Date(utcMs).toISOString(),
    hits,
    countryScores,
    commodityAlerts,
  };
}
