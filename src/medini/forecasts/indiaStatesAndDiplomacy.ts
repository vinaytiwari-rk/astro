import type { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
type MediniSnapshot = ReturnType<typeof computeMediniSnapshot>;
import type { LiveSkyRadarReport } from '../classical/liveSkyRadarEngine';
import type { SarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import type { PredictionPolarity } from './countryOutlookEngine';

export type KoormaDirection =
  | 'Center'
  | 'East'
  | 'South-East'
  | 'South'
  | 'South-West'
  | 'West'
  | 'North-West'
  | 'North'
  | 'North-East';

export interface IndianRegionSpec {
  id: string;
  kind: 'State' | 'UT';
  nameEn: string;
  nameHi: string;
  citiesEn: string;
  citiesHi: string;
  koormaDir: KoormaDirection;
  rulingSignIndex: number; // 0..11
}

/**
 * Complete 28 Indian States + 8 Union Territories (36 total) mapped to
 * classical Brihat Samhita Koorma Chakra directions, ruling Rashis, and major cities.
 */
export const INDIA_ALL_STATES_AND_UTS: ReadonlyArray<IndianRegionSpec> = [
  // 28 STATES
  { id: 'IN-AP', kind: 'State', nameEn: 'Andhra Pradesh', nameHi: 'आंध्र प्रदेश', citiesEn: 'Amaravati, Visakhapatnam, Tirupati', citiesHi: 'अमरावती, विशाखापत्तनम, तिरुपति', koormaDir: 'South-East', rulingSignIndex: 5 },
  { id: 'IN-AR', kind: 'State', nameEn: 'Arunachal Pradesh', nameHi: 'अरुणाचल प्रदेश', citiesEn: 'Itanagar, Tawang', citiesHi: 'ईटानगर, तवांग', koormaDir: 'North-East', rulingSignIndex: 8 },
  { id: 'IN-AS', kind: 'State', nameEn: 'Assam', nameHi: 'असम', citiesEn: 'Dispur, Guwahati, Dibrugarh', citiesHi: 'दिसपुर, गुवाहाटी, डिब्रूगढ़', koormaDir: 'North-East', rulingSignIndex: 8 },
  { id: 'IN-BR', kind: 'State', nameEn: 'Bihar', nameHi: 'बिहार', citiesEn: 'Patna, Gaya, Muzaffarpur', citiesHi: 'पटना, गया, मुजफ्फरपुर', koormaDir: 'East', rulingSignIndex: 3 },
  { id: 'IN-CG', kind: 'State', nameEn: 'Chhattisgarh', nameHi: 'छत्तीसगढ़', citiesEn: 'Raipur, Bilaspur', citiesHi: 'रायपुर, बिलासपुर', koormaDir: 'Center', rulingSignIndex: 4 },
  { id: 'IN-GA', kind: 'State', nameEn: 'Goa', nameHi: 'गोवा', citiesEn: 'Panaji, Vasco da Gama', citiesHi: 'पणजी, वास्को द गामा', koormaDir: 'South-West', rulingSignIndex: 11 },
  { id: 'IN-GJ', kind: 'State', nameEn: 'Gujarat', nameHi: 'गुजरात', citiesEn: 'Gandhinagar, Ahmedabad, Surat, Vadodara', citiesHi: 'गांधीनगर, अहमदाबाद, सूरत, वडोदरा', koormaDir: 'West', rulingSignIndex: 1 },
  { id: 'IN-HR', kind: 'State', nameEn: 'Haryana', nameHi: 'हरियाणा', citiesEn: 'Chandigarh, Gurugram, Faridabad', citiesHi: 'चंडीगढ़, गुरुग्राम, फरीदाबाद', koormaDir: 'North', rulingSignIndex: 0 },
  { id: 'IN-HP', kind: 'State', nameEn: 'Himachal Pradesh', nameHi: 'हिमाचल प्रदेश', citiesEn: 'Shimla, Dharamshala, Manali', citiesHi: 'शिमला, धर्मशाला, मनाली', koormaDir: 'North', rulingSignIndex: 9 },
  { id: 'IN-JH', kind: 'State', nameEn: 'Jharkhand', nameHi: 'झारखंड', citiesEn: 'Ranchi, Jamshedpur, Dhanbad', citiesHi: 'रांची, जमशेदपुर, धनबाद', koormaDir: 'East', rulingSignIndex: 4 },
  { id: 'IN-KA', kind: 'State', nameEn: 'Karnataka', nameHi: 'कर्नाटक', citiesEn: 'Bengaluru, Mysuru, Mangaluru', citiesHi: 'बेंगलुरु, मैसूर, मंगलुरु', koormaDir: 'South', rulingSignIndex: 6 },
  { id: 'IN-KL', kind: 'State', nameEn: 'Kerala', nameHi: 'केरल', citiesEn: 'Thiruvananthapuram, Kochi, Kozhikode', citiesHi: 'तिरुवनंतपुरम, कोच्चि, कोझिकोड', koormaDir: 'South', rulingSignIndex: 11 },
  { id: 'IN-MP', kind: 'State', nameEn: 'Madhya Pradesh', nameHi: 'मध्य प्रदेश', citiesEn: 'Bhopal, Indore, Ujjain, Jabalpur', citiesHi: 'भोपाल, इंदौर, उज्जैन, जबलपुर', koormaDir: 'Center', rulingSignIndex: 4 },
  { id: 'IN-MH', kind: 'State', nameEn: 'Maharashtra', nameHi: 'महाराष्ट्र', citiesEn: 'Mumbai, Pune, Nagpur, Nashik', citiesHi: 'मुंबई, पुणे, नागपुर, नासिक', koormaDir: 'West', rulingSignIndex: 6 },
  { id: 'IN-MN', kind: 'State', nameEn: 'Manipur', nameHi: 'मणिपुर', citiesEn: 'Imphal', citiesHi: 'इम्फाल', koormaDir: 'East', rulingSignIndex: 2 },
  { id: 'IN-ML', kind: 'State', nameEn: 'Meghalaya', nameHi: 'मेघालय', citiesEn: 'Shillong', citiesHi: 'शिलॉन्ग', koormaDir: 'North-East', rulingSignIndex: 3 },
  { id: 'IN-MZ', kind: 'State', nameEn: 'Mizoram', nameHi: 'मिज़ोरम', citiesEn: 'Aizawl', citiesHi: 'आइज़ोल', koormaDir: 'South-East', rulingSignIndex: 7 },
  { id: 'IN-NL', kind: 'State', nameEn: 'Nagaland', nameHi: 'नागालैंड', citiesEn: 'Kohima, Dimapur', citiesHi: 'कोहिमा, दीमापुर', koormaDir: 'North-East', rulingSignIndex: 7 },
  { id: 'IN-OD', kind: 'State', nameEn: 'Odisha', nameHi: 'ओडिशा', citiesEn: 'Bhubaneswar, Puri, Cuttack', citiesHi: 'भुवनेश्वर, पुरी, कटक', koormaDir: 'South-East', rulingSignIndex: 5 },
  { id: 'IN-PB', kind: 'State', nameEn: 'Punjab', nameHi: 'पंजाब', citiesEn: 'Chandigarh, Amritsar, Ludhiana', citiesHi: 'चंडीगढ़, अमृतसर, लुधियाना', koormaDir: 'North-West', rulingSignIndex: 0 },
  { id: 'IN-RJ', kind: 'State', nameEn: 'Rajasthan', nameHi: 'राजस्थान', citiesEn: 'Jaipur, Jodhpur, Udaipur, Kota', citiesHi: 'जयपुर, जोधपुर, उदयपुर, कोटा', koormaDir: 'North-West', rulingSignIndex: 9 },
  { id: 'IN-SK', kind: 'State', nameEn: 'Sikkim', nameHi: 'सिक्किम', citiesEn: 'Gangtok', citiesHi: 'गंगटोक', koormaDir: 'North-East', rulingSignIndex: 10 },
  { id: 'IN-TN', kind: 'State', nameEn: 'Tamil Nadu', nameHi: 'तमिलनाडु', citiesEn: 'Chennai, Coimbatore, Madurai', citiesHi: 'चेन्नई, कोयंबटूर, मदुरै', koormaDir: 'South', rulingSignIndex: 5 },
  { id: 'IN-TS', kind: 'State', nameEn: 'Telangana', nameHi: 'तेलंगाना', citiesEn: 'Hyderabad, Warangal', citiesHi: 'हैदराबाद, वारंगल', koormaDir: 'South', rulingSignIndex: 6 },
  { id: 'IN-TR', kind: 'State', nameEn: 'Tripura', nameHi: 'त्रिपुरा', citiesEn: 'Agartala', citiesHi: 'अगरतला', koormaDir: 'South-East', rulingSignIndex: 2 },
  { id: 'IN-UP', kind: 'State', nameEn: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश', citiesEn: 'Lucknow, Varanasi, Prayagraj, Kanpur, Noida', citiesHi: 'लखनऊ, वाराणसी, प्रयागराज, कानपुर, नोएडा', koormaDir: 'Center', rulingSignIndex: 2 },
  { id: 'IN-UK', kind: 'State', nameEn: 'Uttarakhand', nameHi: 'उत्तराखंड', citiesEn: 'Dehradun, Haridwar, Rishikesh', citiesHi: 'देहरादून, हरिद्वार, ऋषिकेश', koormaDir: 'North', rulingSignIndex: 8 },
  { id: 'IN-WB', kind: 'State', nameEn: 'West Bengal', nameHi: 'पश्चिम बंगाल', citiesEn: 'Kolkata, Siliguri, Howrah', citiesHi: 'कोलकाता, सिलीगुड़ी, हावड़ा', koormaDir: 'East', rulingSignIndex: 3 },

  // 8 UNION TERRITORIES
  { id: 'IN-AN', kind: 'UT', nameEn: 'Andaman & Nicobar Islands', nameHi: 'अंडमान व निकोबार द्वीप समूह', citiesEn: 'Sri Vijaya Puram (Port Blair)', citiesHi: 'श्री विजय पुरम (पोर्ट ब्लेयर)', koormaDir: 'South-East', rulingSignIndex: 11 },
  { id: 'IN-CH', kind: 'UT', nameEn: 'Chandigarh', nameHi: 'चंडीगढ़', citiesEn: 'Chandigarh', citiesHi: 'चंडीगढ़', koormaDir: 'North', rulingSignIndex: 1 },
  { id: 'IN-DN', kind: 'UT', nameEn: 'Dadra & Nagar Haveli and Daman & Diu', nameHi: 'दादरा व नगर हवेली और दमन व दीव', citiesEn: 'Daman, Silvassa', citiesHi: 'दमन, सिलवासा', koormaDir: 'West', rulingSignIndex: 6 },
  { id: 'IN-DL', kind: 'UT', nameEn: 'Delhi (NCT)', nameHi: 'दिल्ली (NCT)', citiesEn: 'New Delhi, Central Delhi', citiesHi: 'नई दिल्ली, मध्य दिल्ली', koormaDir: 'Center', rulingSignIndex: 0 },
  { id: 'IN-JK', kind: 'UT', nameEn: 'Jammu & Kashmir', nameHi: 'जम्मू और कश्मीर', citiesEn: 'Srinagar, Jammu, Anantnag', citiesHi: 'श्रीनगर, जम्मू, अनंतनाग', koormaDir: 'North', rulingSignIndex: 10 },
  { id: 'IN-LA', kind: 'UT', nameEn: 'Ladakh', nameHi: 'लद्दाख', citiesEn: 'Leh, Kargil', citiesHi: 'लेह, कारगिल', koormaDir: 'North', rulingSignIndex: 9 },
  { id: 'IN-LD', kind: 'UT', nameEn: 'Lakshadweep', nameHi: 'लक्षद्वीप', citiesEn: 'Kavaratti', citiesHi: 'कवरत्ती', koormaDir: 'South-West', rulingSignIndex: 3 },
  { id: 'IN-PY', kind: 'UT', nameEn: 'Puducherry', nameHi: 'पुडुचेरी', citiesEn: 'Puducherry, Karaikal', citiesHi: 'पुडुचेरी, कराईकल', koormaDir: 'South', rulingSignIndex: 5 },
];

/**
 * Classical Brihat Samhita Kurma Vibhaga: 27 Nakshatras (0=Ashwini..26=Revati)
 * divided into 9 directional triads (3 Nakshatras per direction).
 */
const KOORMA_NAKSHATRA_MAP: Record<KoormaDirection, number[]> = {
  Center: [2, 3, 4], // Krittika, Rohini, Mrigashira
  East: [5, 6, 7], // Ardra, Punarvasu, Pushya
  'South-East': [8, 9, 10], // Ashlesha, Magha, Purva Phalguni
  South: [11, 12, 13], // Uttara Phalguni, Hasta, Chitra
  'South-West': [14, 15, 16], // Swati, Vishakha, Anuradha
  West: [17, 18, 19], // Jyeshtha, Mula, Purva Ashadha
  'North-West': [20, 21, 22], // Uttara Ashadha, Shravana, Dhanishta
  North: [23, 24, 25], // Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada
  'North-East': [26, 0, 1], // Revati, Ashwini, Bharani
};

export interface EvaluatedIndianRegion {
  spec: IndianRegionSpec;
  polarity: PredictionPolarity;
  score: number;
  triggerEn: string;
  triggerHi: string;
}

export interface IndiaRegionalReport {
  regions: EvaluatedIndianRegion[];
  polarity: PredictionPolarity;
  summaryEn: string;
  summaryHi: string;
}

export function evaluateAllIndianStatesAndUts(
  snapshot: MediniSnapshot,
  sbc: SarvatobhadraReport,
  radar: LiveSkyRadarReport,
  horizonLabel: 'Daily' | 'Weekly' | 'Monthly' | 'Annual',
): IndiaRegionalReport {
  const sbcIn = sbc.countryScores.find((x) => x.countryId === 'IN');
  const sbcDelta = (sbcIn?.supportCount ?? 0) - (sbcIn?.stressCount ?? 0);

  const benefics = snapshot.planets.filter((p) => p.id === 'Jupiter' || p.id === 'Venus' || (p.id === 'Mercury' && !p.isRetrograde));
  const malefics = snapshot.planets.filter((p) => p.id === 'Saturn' || p.id === 'Mars' || p.id === 'Rahu' || p.id === 'Ketu');
  const moon = snapshot.planets.find((p) => p.id === 'Moon');
  const sun = snapshot.planets.find((p) => p.id === 'Sun');

  const regions: EvaluatedIndianRegion[] = INDIA_ALL_STATES_AND_UTS.map((spec) => {
    let score = sbcDelta;
    const koormaNaks = KOORMA_NAKSHATRA_MAP[spec.koormaDir];
    const triggersEn: string[] = [];
    const triggersHi: string[] = [];

    for (const b of benefics) {
      if (b.signIndex === spec.rulingSignIndex || koormaNaks.includes(b.nakshatraIndex)) {
        score += 2;
        triggersEn.push(`${b.id} (${b.signName} · ${b.nakshatraName}) supports ${spec.koormaDir}`);
        triggersHi.push(`${b.id} (${b.signName} · ${b.nakshatraName}) ${spec.koormaDir} को बल दे रहा है`);
      }
    }
    for (const m of malefics) {
      if (m.signIndex === spec.rulingSignIndex || koormaNaks.includes(m.nakshatraIndex)) {
        score -= 2;
        triggersEn.push(`${m.id} (${m.signName} · ${m.nakshatraName}) tests ${spec.koormaDir}`);
        triggersHi.push(`${m.id} (${m.signName} · ${m.nakshatraName}) ${spec.koormaDir} में परीक्षा दे रहा है`);
      }
    }
    if (moon && moon.signIndex === spec.rulingSignIndex) {
      score += 1;
      triggersEn.push(`Moon activates ${spec.citiesEn.split(',')[0]}`);
      triggersHi.push(`चंद्र ${spec.citiesHi.split(',')[0]} को सक्रिय कर रहा है`);
    }
    if (sun && sun.signIndex === spec.rulingSignIndex) {
      score += 1;
      triggersEn.push(`Sun highlights governance`);
      triggersHi.push(`सूर्य प्रशासनिक सक्रियता दे रहा है`);
    }
    if (radar.strainScore >= 50 && (spec.koormaDir === 'North' || spec.koormaDir === 'North-West' || spec.koormaDir === 'North-East')) {
      score -= 1;
    }

    const polarity: PredictionPolarity = score >= 2 ? 'positive' : score <= -2 ? 'negative' : 'mixed';
    return {
      spec,
      polarity,
      score,
      triggerEn: triggersEn[0] || `${spec.koormaDir} Koorma steady`,
      triggerHi: triggersHi[0] || `${spec.koormaDir} कूर्म संतुलित`,
    };
  });

  const pos = regions.filter((r) => r.polarity === 'positive');
  const mix = regions.filter((r) => r.polarity === 'mixed');
  const neg = regions.filter((r) => r.polarity === 'negative');

  const overallPol: PredictionPolarity =
    neg.length >= 16 ? 'negative' : pos.length >= 14 ? 'positive' : 'mixed';

  const fmtEn = (list: EvaluatedIndianRegion[]) =>
    list.map((r) => `${r.spec.nameEn} [${r.spec.citiesEn}]`).join('; ') || 'None';
  const fmtHi = (list: EvaluatedIndianRegion[]) =>
    list.map((r) => `${r.spec.nameHi} [${r.spec.citiesHi}]`).join('; ') || 'कोई नहीं';

  const summaryEn =
    `${horizonLabel} All-India 36 States & UTs (28 States + 8 UTs) Koorma & SBC Breakdown — ` +
    `Favorable/Growth (${pos.length}): ${fmtEn(pos)}. ` +
    `Balanced/Watchful (${mix.length}): ${fmtEn(mix)}. ` +
    `High-Vigilance/Weather/Admin Caution (${neg.length}): ${fmtEn(neg)}.`;

  const summaryHi =
    `${horizonLabel === 'Daily' ? 'दैनिक' : horizonLabel === 'Weekly' ? 'साप्ताहिक' : horizonLabel === 'Monthly' ? 'मासिक' : 'वार्षिक'} संपूर्ण भारत (28 राज्य + 8 केंद्र शासित प्रदेश = 36 क्षेत्र) कूर्म चक्र व SBC विश्लेषण — ` +
    `सकारात्मक/उन्नति (${pos.length}): ${fmtHi(pos)}। ` +
    `संतुलित/मध्यम (${mix.length}): ${fmtHi(mix)}। ` +
    `सतर्कता/मौसम/प्रशासनिक दबाव (${neg.length}): ${fmtHi(neg)}।`;

  return { regions, polarity: overallPol, summaryEn, summaryHi };
}

export interface ForeignRelationsReport {
  polarity: PredictionPolarity;
  detailEn: string;
  detailHi: string;
}

const INDIA_BILATERAL_PROFILES: Array<{
  countryId: string;
  nameEn: string;
  nameHi: string;
  baselineTier: 'friendly' | 'neutral' | 'enemy';
}> = [
  { countryId: 'RU', nameEn: 'Russia', nameHi: 'रूस', baselineTier: 'friendly' },
  { countryId: 'FR', nameEn: 'France', nameHi: 'फ़्रांस', baselineTier: 'friendly' },
  { countryId: 'JP', nameEn: 'Japan', nameHi: 'जापान', baselineTier: 'friendly' },
  { countryId: 'IL', nameEn: 'Israel', nameHi: 'इज़राइल', baselineTier: 'friendly' },
  { countryId: 'US', nameEn: 'United States', nameHi: 'अमेरिका', baselineTier: 'friendly' },
  { countryId: 'AU', nameEn: 'Australia', nameHi: 'ऑस्ट्रेलिया', baselineTier: 'friendly' },
  { countryId: 'SA', nameEn: 'Saudi Arabia', nameHi: 'सऊदी अरब', baselineTier: 'friendly' },
  { countryId: 'DE', nameEn: 'Germany', nameHi: 'जर्मनी', baselineTier: 'neutral' },
  { countryId: 'GB', nameEn: 'United Kingdom', nameHi: 'ब्रिटेन', baselineTier: 'neutral' },
  { countryId: 'BR', nameEn: 'Brazil', nameHi: 'ब्राज़ील', baselineTier: 'neutral' },
  { countryId: 'ID', nameEn: 'Indonesia', nameHi: 'इंडोनेशिया', baselineTier: 'neutral' },
  { countryId: 'KR', nameEn: 'South Korea', nameHi: 'दक्षिण कोरिया', baselineTier: 'neutral' },
  { countryId: 'IR', nameEn: 'Iran', nameHi: 'ईरान', baselineTier: 'neutral' },
  { countryId: 'CA', nameEn: 'Canada', nameHi: 'कनाडा', baselineTier: 'neutral' },
  { countryId: 'PK', nameEn: 'Pakistan', nameHi: 'पाकिस्तान', baselineTier: 'enemy' },
  { countryId: 'CN', nameEn: 'China', nameHi: 'चीन', baselineTier: 'enemy' },
  { countryId: 'TR', nameEn: 'Turkey', nameHi: 'तुर्किये', baselineTier: 'enemy' },
  { countryId: 'BD', nameEn: 'Bangladesh', nameHi: 'बांग्लादेश', baselineTier: 'enemy' },
];

export function evaluateForeignRelations(
  countryId: string,
  countryNameEn: string,
  countryNameHi: string,
  snapshot: MediniSnapshot,
  sbc: SarvatobhadraReport,
  radar: LiveSkyRadarReport,
  horizonLabel: 'Daily' | 'Weekly' | 'Monthly' | 'Annual',
): ForeignRelationsReport {
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');
  const jupiter = snapshot.planets.find((p) => p.id === 'Jupiter');
  const venus = snapshot.planets.find((p) => p.id === 'Venus');
  const rahu = snapshot.planets.find((p) => p.id === 'Rahu');

  const hOf = (p?: { signIndex: number }) =>
    p ? ((p.signIndex - snapshot.ascendantSignIndex + 12) % 12) + 1 : 1;

  const marsH = hOf(mars);
  const satH = hOf(saturn);
  const jupH = hOf(jupiter);
  const venH = hOf(venus);
  const rahuH = hOf(rahu);

  const conflictPressure =
    (marsH === 6 || marsH === 7 || marsH === 8 ? 1 : 0) +
    (satH === 6 || satH === 7 || satH === 12 ? 1 : 0) +
    (rahuH === 6 || rahuH === 7 ? 1 : 0) +
    (radar.marsSaturnSeparationDeg <= 15 ? 1 : 0);

  const diplomaticSupport =
    (jupH === 7 || jupH === 9 || jupH === 11 || jupH === 1 ? 1 : 0) +
    (venH === 7 || venH === 9 || venH === 11 ? 1 : 0);

  const polarity: PredictionPolarity =
    conflictPressure >= 2 ? 'negative' : diplomaticSupport >= 1 && conflictPressure === 0 ? 'positive' : 'mixed';

  if (countryId === 'IN') {
    const scoreOf = (cid: string) => {
      const s = sbc.countryScores.find((x) => x.countryId === cid);
      return (s?.supportCount ?? 0) - (s?.stressCount ?? 0);
    };

    const friends = INDIA_BILATERAL_PROFILES.filter((p) => p.baselineTier === 'friendly').map((p) => {
      const d = scoreOf(p.countryId);
      const tagEn = d >= 0 ? 'strong defence/trade synergy' : 'requires diplomatic balancing';
      const tagHi = d >= 0 ? 'रक्षा/व्यापार सहयोग मजबूत' : 'कूटनीतिक संतुलन अपेक्षित';
      return { en: `${p.nameEn} (${tagEn})`, hi: `${p.nameHi} (${tagHi})` };
    });

    const neutrals = INDIA_BILATERAL_PROFILES.filter((p) => p.baselineTier === 'neutral').map((p) => {
      const d = scoreOf(p.countryId);
      const tagEn = d > 0 ? 'constructive economic ties' : d < 0 ? 'mixed bilateral signals' : 'steady neutrality';
      const tagHi = d > 0 ? 'व्यापारिक संवाद अनुकूल' : d < 0 ? 'मिश्रित संकेत' : 'संतुलित तटस्थता';
      return { en: `${p.nameEn} (${tagEn})`, hi: `${p.nameHi} (${tagHi})` };
    });

    const enemies = INDIA_BILATERAL_PROFILES.filter((p) => p.baselineTier === 'enemy').map((p) => {
      const d = scoreOf(p.countryId);
      const tagEn =
        conflictPressure >= 2 || d < 0
          ? 'elevated border/proxy/diplomatic friction'
          : 'guarded watchfulness along borders & rhetoric';
      const tagHi =
        conflictPressure >= 2 || d < 0
          ? 'सीमा/प्रॉक्सी व कूटनीतिक तनाव की आशंका'
          : 'सीमा व बयानबाज़ी पर सतर्क निगरानी';
      return { en: `${p.nameEn} (${tagEn})`, hi: `${p.nameHi} (${tagHi})` };
    });

    return {
      polarity,
      detailEn:
        `${horizonLabel} India Foreign Relations (7th/6th/9th/11th Mundane Houses; Mars H${marsH}, Saturn H${satH}, Jupiter H${jupH}, Mars-Saturn sep ${radar.marsSaturnSeparationDeg}°): ` +
        `Friendly & Strategic Partners: ${friends.map((x) => x.en).join('; ')}. ` +
        `Neutral & Balancing Nations: ${neutrals.map((x) => x.en).join('; ')}. ` +
        `Enemy / Adversarial & High-Friction Nations: ${enemies.map((x) => x.en).join('; ')}.`,
      detailHi:
        `${horizonLabel === 'Daily' ? 'दैनिक' : horizonLabel === 'Weekly' ? 'साप्ताहिक' : horizonLabel === 'Monthly' ? 'मासिक' : 'वार्षिक'} भारत के विदेश संबंध (सप्तम/षष्ठ/नवम/एकादश भाव; मंगल ${marsH}वां, शनि ${satH}वां, गुरु ${jupH}वां, मंगल-शनि अंतर ${radar.marsSaturnSeparationDeg}°): ` +
        `मित्र व रणनीतिक साझेदार देश: ${friends.map((x) => x.hi).join('; ')}। ` +
        `तटस्थ व संतुलित देश: ${neutrals.map((x) => x.hi).join('; ')}। ` +
        `शत्रु / प्रतिद्वंद्वी व तनाव वाले देश: ${enemies.map((x) => x.hi).join('; ')}।`,
    };
  }

  return {
    polarity,
    detailEn:
      `${horizonLabel} Foreign Relations for ${countryNameEn} (Mars H${marsH}, Saturn H${satH}, Jupiter H${jupH}, Venus H${venH}, Mars-Saturn sep ${radar.marsSaturnSeparationDeg}°): ` +
      `Allied/Trade channels (${jupH === 9 || jupH === 11 ? 'active expansion' : 'selective coordination'}) vs Adversarial/7th-6th house friction (${conflictPressure >= 2 ? 'high strategic vigilance required' : 'contained diplomatic posture'}).`,
    detailHi:
      `${countryNameHi} के विदेश संबंध (मंगल ${marsH}वां, शनि ${satH}वां, गुरु ${jupH}वां, शुक्र ${venH}वां, मंगल-शनि अंतर ${radar.marsSaturnSeparationDeg}°): ` +
      `मित्र व व्यापारिक चैनल (${jupH === 9 || jupH === 11 ? 'सकारात्मक विस्तार' : 'संतुलित संवाद'}) तथा प्रतिद्वंद्वी/सीमा दबाव (${conflictPressure >= 2 ? 'उच्च सतर्कता आवश्यक' : 'नियंत्रित कूटनीति'})।`,
  };
}
