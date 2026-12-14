import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import type { ChartData, NineGrahaId } from '../types';

export interface RelationshipArchetypeReport {
  seventhLord: NineGrahaId;
  darakaraka: NineGrahaId;
  upapadaSign: string;
  partnerArchetypeEn: string;
  partnerArchetypeHi: string;
  meetingContextEn: string;
  meetingContextHi: string;
  marriageWindows: Array<{ year: number; dasha: string; noteEn: string }>;
  synastryTimeline: Array<{ year: number; nativeDasha: string; partnerDasha: string; harmonyScore: number; noteEn: string }>;
}

const DK_ARCHETYPES: Record<NineGrahaId, { en: string; hi: string }> = {
  Sun: { en: 'Proud, principled, authoritative & leadership-oriented partner.', hi: 'तेजस्वी, स्वाभिमानी, नेतृत्व-कुशल एवं सिद्धांतवादी जीवनसाथी।' },
  Moon: { en: 'Nurturing, emotionally intuitive, family-centered & empathetic.', hi: 'संवेदनशील, स्नेहपूर्ण, परिवार-प्रेमी एवं सहृदय जीवनसाथी।' },
  Mars: { en: 'Energetic, protective, decisive & action-driven partner.', hi: 'ऊर्जावान, साहसी, निर्णायक एवं सक्रिय जीवनसाथी।' },
  Mercury: { en: 'Communicative, witty, youthful, analytical & business-minded.', hi: 'बुद्धिमान, वाक्पटु, युवा-स्वभाव एवं विश्लेषणात्मक जीवनसाथी।' },
  Jupiter: { en: 'Wise, ethical, scholarly, generous & spiritually grounded.', hi: 'ज्ञानी, धर्मपरायण, उदार एवं आध्यात्मिक जीवनसाथी।' },
  Venus: { en: 'Artistic, charming, affectionate, refined & comfort-loving.', hi: 'कलात्मक, आकर्षक, मधुरभाषी एवं सौंदर्य-प्रिय जीवनसाथी।' },
  Saturn: { en: 'Mature, disciplined, loyal, steady & responsibility-oriented.', hi: 'परिपक्व, अनुशासित, विश्वसनीय एवं धैर्यवान जीवनसाथी।' },
  Rahu: { en: 'Unconventional, ambitious, cross-cultural or tech-forward partner.', hi: 'मौलिक, महत्वाकांक्षी, आधुनिक या भिन्न पृष्ठभूमि से जीवनसाथी।' },
  Ketu: { en: 'Introspective, intuitive, minimalist & spiritually inclined.', hi: 'गहन अंतर्दृष्टि वाले, आध्यात्मिक एवं सरल जीवनसाथी।' },
};

const BENEFICS = new Set<string>(['Jupiter', 'Venus', 'Mercury', 'Moon']);

export function computeRelationshipArchetypeAndSync(
  chart: ChartData,
  partnerChart?: ChartData,
): RelationshipArchetypeReport {
  const seventhLord = SIGNS[(chart.ascendant.signIndex + 6) % 12].lord;
  const l7Body = chart.planets.find((p) => p.id === seventhLord)!;
  const dk = (chart.planets.find((p) => p.charaKaraka === 'DK')?.id ?? 'Venus') as NineGrahaId;
  const ul = chart.specialPoints.find((s) => s.id === 'UL');
  const upapadaSign = ul?.signName ?? SIGNS[(chart.ascendant.signIndex + 6) % 12].name;

  const arch = DK_ARCHETYPES[dk];
  const partnerArchetypeEn = `Darakaraka ${dk} + 7th Lord ${seventhLord} (in H${l7Body.rasiHouseNumber}): ${arch.en}`;
  const partnerArchetypeHi = `दारकारक ${dk} एवं सप्तमेश ${seventhLord} (भाव ${l7Body.rasiHouseNumber}): ${arch.hi}`;

  const h7 = l7Body.rasiHouseNumber;
  const meetingContextEn = [10, 6, 11].includes(h7)
    ? 'Likely through workplace, professional networks, or shared projects.'
    : [9, 12, 5].includes(h7)
      ? 'Likely through higher education, travel, cultural/spiritual events, or creative circles.'
      : 'Likely through family introductions, close friends, or neighborhood ties.';
  const meetingContextHi = [10, 6, 11].includes(h7)
    ? 'कार्यस्थल, पेशेवर नेटवर्क या साझा प्रोजेक्ट के माध्यम से परिचय संभव।'
    : [9, 12, 5].includes(h7)
      ? 'उच्च शिक्षा, यात्रा, सांस्कृतिक/आध्यात्मिक आयोजन के माध्यम से परिचय संभव।'
      : 'परिवार, मित्रों या पारिवारिक परिचय के माध्यम से संबंध जुड़ने की संभावना।';

  const nowYear = new Date().getFullYear();
  const marriageWindows: RelationshipArchetypeReport['marriageWindows'] = [];
  const synastryTimeline: RelationshipArchetypeReport['synastryTimeline'] = [];

  for (let y = nowYear; y < nowYear + 6; y += 1) {
    const tMs = Date.UTC(y, 6, 1, 12, 0, 0);
    const nPath = findActiveDashaPath(chart.vimshottari, tMs);
    const nMd = nPath[0]?.lord ?? 'Venus';
    const nAd = nPath[1]?.lord ?? nMd;

    if ([seventhLord, 'Venus', 'Jupiter', dk, 'Moon'].includes(nAd)) {
      marriageWindows.push({
        year: y,
        dasha: `${nMd} → ${nAd}`,
        noteEn: `${nAd} sub-period activates 7th-house / Venus / DK relationship axis.`,
      });
    }

    const pPath = partnerChart ? findActiveDashaPath(partnerChart.vimshottari, tMs) : nPath;
    const pMd = pPath[0]?.lord ?? 'Jupiter';
    const pAd = pPath[1]?.lord ?? pMd;

    let harmonyScore = 66;
    if (BENEFICS.has(nAd)) harmonyScore += 12;
    if (BENEFICS.has(pAd)) harmonyScore += 12;
    if (nAd === 'Saturn' || nAd === 'Rahu' || pAd === 'Saturn') harmonyScore -= 8;

    synastryTimeline.push({
      year: y,
      nativeDasha: `${nMd} → ${nAd}`,
      partnerDasha: partnerChart ? `${pMd} → ${pAd}` : 'Same Chart Baseline',
      harmonyScore: Math.max(35, Math.min(96, harmonyScore)),
      noteEn: harmonyScore >= 78 ? 'High mutual resonance & growth year' : harmonyScore >= 60 ? 'Steady partnership with mindful communication' : 'Patience advised during karmic Dasha shifts',
    });
  }

  return {
    seventhLord,
    darakaraka: dk,
    upapadaSign,
    partnerArchetypeEn,
    partnerArchetypeHi,
    meetingContextEn,
    meetingContextHi,
    marriageWindows: marriageWindows.slice(0, 5),
    synastryTimeline,
  };
}
