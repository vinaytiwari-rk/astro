import { NAKSHATRAS, SIGNS } from '../../astro/constants';
import { normalizeDeg } from '../../astro/time';
import type { AyanamsaId, NodeMode, PlanetId } from '../../astro/types';
import {
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { NAKSHATRAS_28_ORDERED } from './mediniMeteorologyEngine';

export interface SasyaJatakaChartEvaluation {
  type: 'sharad' | 'grishma';
  titleEn: string;
  titleHi: string;
  ingressUtcIso: string;
  localDateDmy: string;
  sunSignName: string;
  lagnaSignName: string;
  cropSupplyOutlookEn: string;
  cropSupplyOutlookHi: string;
  yogasTriggered: string[];
  priceBiasEn: string;
}

export type SankrantiMuhurtiClass = '15_muhurti_teji' | '30_muhurti_balanced' | '45_muhurti_mandi_rain';

export interface SankrantiMuhurtiItem {
  sankrantiNameEn: string;
  localDateDmy: string;
  moonNakshatra: string;
  muhurtiClass: SankrantiMuhurtiClass;
  effectEn: string;
  effectHi: string;
}

export type PlanetMotionType = 'vakri_retrograde' | 'atichari_fast' | 'madhyama_normal';

export interface SarvatobhadraVedhaHit {
  targetNak28: string;
  commoditySectorEn: string;
  commoditySectorHi: string;
  vedhaSources: Array<{
    planet: PlanetId;
    motion: PlanetMotionType;
    vedhaType: 'dakshina_right' | 'vama_left' | 'sammukha_opposite' | 'conjunction';
    isMalefic: boolean;
  }>;
  netBias: 'teji_bullish_up' | 'mandi_bearish_down' | 'mixed_volatile';
}

export interface ArghaCommodityReport {
  targetUtcIso: string;
  sharadSasya: SasyaJatakaChartEvaluation;
  grishmaSasya: SasyaJatakaChartEvaluation;
  meshaMuhurti: SankrantiMuhurtiItem;
  sbcCommoditySignals: SarvatobhadraVedhaHit[];
  topTejiCommodities: SarvatobhadraVedhaHit[];
  topMandiCommodities: SarvatobhadraVedhaHit[];
  disclaimerEn: string;
}

// Planet & Rashi / Nakshatra Commodity Rulership (Ch. 8 Mediniya Jyotish)
export const PLANET_COMMODITY_BASKETS: Readonly<Record<PlanetId, { en: string; hi: string }>> = {
  Sun: { en: 'Gold, Copper, Wheat, Mustard, Red textiles', hi: 'सोना, तांबा, गेहूँ, धान्य, सरसों' },
  Moon: { en: 'Silver, Rice, Wheat, Barley, Salt, Liquids, Pearls', hi: 'चाँदी, चावल, जौ, नमक, रसादि, मोती' },
  Mars: { en: 'Copper, Jaggery, Brass, Coral, Spices, Bricks', hi: 'तांबा, गुड़, लाल वस्तुएँ, मसाले, शस्त्र' },
  Mercury: { en: 'Pulses (Moong/Arhar/Peas), Spices, Paper, Commerce & Volatility', hi: 'मूंग, अरहर, मटर, सब्जियाँ, व्यापार-उतार' },
  Jupiter: { en: 'Gold, Turmeric, Cotton Textiles, Rock Salt, Yellow commodities', hi: 'स्वर्ण, हल्दी, सूती वस्त्र, पीली वस्तुएँ' },
  Venus: { en: 'Silver, Silk, Ghee, Sugar, Cosmetics, Cotton & Textiles', hi: 'चाँदी, रेशमी वस्त्र, घी, चीनी, सुगंधित द्रव्य' },
  Saturn: { en: 'Iron, Steel, Machinery, Chemicals, Leather, Sesamum, Black Gram', hi: 'लौह, स्टील, मशीनरी, केमिकल, तिल, उड़द, चना' },
  Rahu: { en: 'Onions, Garlic, Speculative Spikes, Foreign Supply Shocks', hi: 'प्याज, लहसुन, अचानक अस्थिरता, विदेशी आयात' },
  Ketu: { en: 'Trend reversals, extreme tail moves & exotic botanicals', hi: 'तीव्र मोड़, अप्रत्याशित उछाल या गिरावट' },
  Uranus: { en: 'Power Grids, Gas/Utility Equities', hi: 'विद्युत, गैस व तकनीक' },
  Neptune: { en: 'Maritime Oil & Pharma Speculation', hi: 'समुद्री तेल व रसायन' },
  Pluto: { en: 'Defense Tech, Mining & Nuclear Minerals', hi: 'खनिज, परमाणु व रक्षा तकनीक' },
};

// Classical Ch. 8 Nakshatra-wise Commodities (all 28 Nakshatras incl. Abhijit)
export const NAKSHATRA_28_COMMODITIES: Readonly<Record<string, { en: string; hi: string }>> = {
  Ashwini: { en: 'Rice, Flour, All Grains, Cloth, Ghee', hi: 'चावल, आटा, सर्व धान्य, वस्त्र, घी' },
  Bharani: { en: 'Jowar, Bajra, Millets, Red Chillies, Medicines', hi: 'ज्वार, बाजरा, मिर्च, औषधियाँ' },
  Krittika: { en: 'Rice, Barley, Base Metals, Sesame, Diamonds', hi: 'चावल, जौ, धातु, तिल, हीरा' },
  Rohini: { en: 'All Grains, Liquids, Gold/Silver/Metals, Woolens', hi: 'समस्त धान्य, तरल पदार्थ, धातु, ऊनी वस्त्र' },
  Mrigashira: { en: 'Tur-Arhar Pulses, Millets, Metals, Dairy Livestock', hi: 'तुअर दाल, मोटे अनाज, धातु, पशुधन' },
  Ardra: { en: 'Salt, Edible Oils, Spices, Alkalis, Liquids', hi: 'नमक, तेल, क्षार, रस व मसाले' },
  Punarvasu: { en: 'Gold, Silver, Cotton, Cloth, Silk, Jowar/Bajra', hi: 'सोना, चाँदी, कपास, रेशमी व सूती वस्त्र' },
  Pushya: { en: 'Gold, Silver, Ghee, Rice, Rock Salt, Mustard Oil', hi: 'सोना, चाँदी, घी, चावल, सैंधा नमक, सरसों तेल' },
  Ashlesha: { en: 'Wheat, Jaggery, Brown Sugar, Ginger, Chillies, Oils', hi: 'गेहूँ, गुड़, खाँड, सोंठ, मिर्च' },
  Magha: { en: 'Sesame, Oils, Ghee, Moong, Gram, Linseed, Jaggery', hi: 'तिल, तेल, घी, मूंग, चना, अलसी, गुड़' },
  'Purva Phalguni': { en: 'Wool, Jowar-Bajra, Sesame, Silverware, Textiles', hi: 'ऊन, ज्वार-बाजरा, तिल, चाँदी के आइटम' },
  'Uttara Phalguni': { en: 'Urad, Moong, Rice, Rock Salt, Garlic, Vegetables', hi: 'उड़द, मूंग, चावल, लहसुन, सब्जियाँ' },
  Hasta: { en: 'Sandalwood, Camphor, Timber, Aromatic Roots', hi: 'चंदन, कपूर, देवदार, अगर, कंद' },
  Chitra: { en: 'Gold, Gems, Moong, Urad, Rice, Jaggery, Vehicles', hi: 'सोना, रत्न, मूंग, उड़द, चावल, वाहन' },
  Swati: { en: 'Areca Nut, Chillies, Mustard Oil, Dates, Asafetida', hi: 'सुपारी, मिर्च, सरसों का तेल, हींग, खजूर' },
  Vishakha: { en: 'Barley, Wheat, Rice, Moong, Masoor, Grain Futures', hi: 'जौ, गेहूँ, चावल, मूंग, मसूर, धान्य' },
  Anuradha: { en: 'Toor Dal, Moth, Rice, Gram, Coarse Grains', hi: 'तुअर व बिना छिलके की दालें, चावल, चना' },
  Jyeshtha: { en: 'Guggul, Jaggery, Camphor, Mercury, Brass/Metals', hi: 'गुग्गुल, गुड़, कपूर, पारा, काँसा' },
  Moola: { en: 'White Commodities, Liquids, Rock Salt, Cotton Yarn', hi: 'सफेद वस्तुएँ, रस, सैंधा नमक, कपास' },
  'Purva Ashadha': { en: 'Pulses, Ghee, Roots, Rice, Medicinal Herbs', hi: 'दालें, घी, कंद-मूल, चावल' },
  'Uttara Ashadha': { en: 'Iron & Steel Goods, Timber, Ghee, Machinery', hi: 'लोहा, मशीनरी, घी, पशुधन' },
  Abhijit: { en: 'Dry Fruits, Grapes, Dates, Cardamom, Saffron', hi: 'सूखे मेवे, इलायची, जायफल, दाख, खजूर' },
  Shravana: { en: 'Walnuts, Almonds, Chironji, Pippali, Areca Nut', hi: 'अखरोट, बादाम, चिरौंजी, सुपारी' },
  Dhanishta: { en: 'Gold, Silver, Forex/Currency, Pearls & Gems', hi: 'सोना, चाँदी, मुद्रा-बाज़ार, रत्न' },
  Shatabhisha: { en: 'Edible Oils, Spirits/Chemicals, Amla, Medicinal Roots', hi: 'तेल, रसायन, आंवला, औषधियाँ' },
  'Purva Bhadrapada': { en: 'All Metals, Pharmaceuticals, Timber & Grain Futures', hi: 'सभी धातुएँ, औषधि, धान्य' },
  'Uttara Bhadrapada': { en: 'Jaggery, Raw Sugar, Oilseeds, Oilcake, Rice, Pearls', hi: 'गुड़, खाँड, शक्कर, तिल-सरसों, खल, चावल' },
  Revati: { en: 'Coconut, Areca Nut, Grocery Staples, Rubies & Pearls', hi: 'नारियल, सुपारी, किराना, माणिक, मोती' },
};

// Exact Ch. 9 Narapati Jayacharya Sarvatobhadra Vedha Map (indices in 28-Nakshatra order)
// Format: { right (Dakshina/Vakri), left (Vama/Atichari), opposite (Sammukha/Normal) }
export const SBC_28_VEDHA_TABLE: Readonly<
  Record<number, { right: number; left: number; opposite: number }>
> = {
  0: { right: 17, left: 3, opposite: 10 }, // Ashwini -> Jyeshtha (18->17), Rohini(3), P.Phalguni(10)
  1: { right: 16, left: 2, opposite: 9 }, // Bharani -> Anuradha, Krittika, Magha
  2: { right: 1, left: 15, opposite: 23 }, // Krittika -> Bharani, Vishakha, Shravana
  3: { right: 0, left: 14, opposite: 21 }, // Rohini -> Ashwini, Swati, Abhijit
  4: { right: 27, left: 13, opposite: 20 }, // Mrigashira -> Revati, Chitra, U.Ashadha
  5: { right: 26, left: 12, opposite: 19 }, // Ardra -> U.Bhadra, Hasta, P.Ashadha
  6: { right: 25, left: 11, opposite: 18 }, // Punarvasu -> P.Bhadra, U.Phalguni, Moola
  7: { right: 24, left: 10, opposite: 17 }, // Pushya -> Shatabhisha, P.Phalguni, Jyeshtha
  8: { right: 23, left: 9, opposite: 16 }, // Ashlesha -> Dhanishta, Magha, Anuradha
  9: { right: 8, left: 22, opposite: 1 }, // Magha -> Ashlesha, Shravana, Bharani
  10: { right: 7, left: 21, opposite: 0 }, // P.Phalguni -> Pushya, Abhijit, Ashwini
  11: { right: 6, left: 20, opposite: 27 }, // U.Phalguni -> Punarvasu, U.Ashadha, Revati
  12: { right: 5, left: 19, opposite: 26 }, // Hasta -> Ardra, P.Ashadha, U.Bhadra
  13: { right: 4, left: 18, opposite: 25 }, // Chitra -> Mrigashira, Moola, P.Bhadra
  14: { right: 3, left: 17, opposite: 24 }, // Swati -> Rohini, Jyeshtha, Shatabhisha
  15: { right: 2, left: 16, opposite: 23 }, // Vishakha -> Krittika, Anuradha, Dhanishta
  16: { right: 15, left: 1, opposite: 8 }, // Anuradha -> Vishakha, Bharani, Ashlesha
  17: { right: 14, left: 0, opposite: 7 }, // Jyeshtha -> Swati, Ashwini, Pushya
  18: { right: 13, left: 27, opposite: 6 }, // Moola -> Chitra, Revati, Punarvasu
  19: { right: 12, left: 26, opposite: 5 }, // P.Ashadha -> Hasta, U.Bhadra, Ardra
  20: { right: 11, left: 25, opposite: 4 }, // U.Ashadha -> U.Phalguni, P.Bhadra, Mrigashira
  21: { right: 10, left: 24, opposite: 3 }, // Abhijit -> P.Phalguni, Shatabhisha, Rohini
  22: { right: 9, left: 23, opposite: 2 }, // Shravana -> Magha, Dhanishta, Krittika
  23: { right: 22, left: 8, opposite: 15 }, // Dhanishta -> Shravana, Ashlesha, Vishakha
  24: { right: 21, left: 7, opposite: 14 }, // Shatabhisha -> Abhijit, Pushya, Swati
  25: { right: 20, left: 6, opposite: 13 }, // P.Bhadra -> U.Ashadha, Punarvasu, Chitra
  26: { right: 19, left: 5, opposite: 12 }, // U.Bhadra -> P.Ashadha, Ardra, Hasta
  27: { right: 18, left: 4, opposite: 11 }, // Revati -> Moola, Mrigashira, U.Phalguni
};

const MEAN_DAILY_MOTION: Readonly<Record<string, number>> = {
  Sun: 0.9856,
  Moon: 13.176,
  Mars: 0.524,
  Mercury: 1.0,
  Jupiter: 0.083,
  Venus: 1.1,
  Saturn: 0.033,
};

function getPlanetMotionType(id: PlanetId, speed: number, isRetro: boolean): PlanetMotionType {
  if (id === 'Rahu' || id === 'Ketu' || isRetro || speed < 0) {
    return 'vakri_retrograde';
  }
  if (id === 'Sun' || id === 'Moon') {
    return 'atichari_fast'; // Classical rule: luminaries always cast left + right + opposite aspect in SBC
  }
  const mean = MEAN_DAILY_MOTION[id] ?? 0.5;
  if (speed >= mean * 1.25) return 'atichari_fast';
  return 'madhyama_normal';
}

function get28Index(siderealLon: number): number {
  const lon = normalizeDeg(siderealLon);
  if (lon >= 276 + 40 / 60 && lon <= 280 + 53.3333 / 60) {
    return 21; // Abhijit
  }
  const base27 = Math.floor(lon / (360 / 27)) % 27;
  return base27 >= 21 ? base27 + 1 : base27;
}

const FIFTEEN_MUHURTI = new Set(['Bharani', 'Ardra', 'Ashlesha', 'Jyeshtha', 'Shatabhisha']);
const FORTY_FIVE_MUHURTI = new Set([
  'Rohini',
  'Punarvasu',
  'Uttara Phalguni',
  'Vishakha',
  'Uttara Ashadha',
  'Uttara Bhadrapada',
]);

export function classifySankrantiMuhurti(
  sankrantiNameEn: string,
  localDateDmy: string,
  moonNakName: string
): SankrantiMuhurtiItem {
  if (FIFTEEN_MUHURTI.has(moonNakName)) {
    return {
      sankrantiNameEn,
      localDateDmy,
      moonNakshatra: moonNakName,
      muhurtiClass: '15_muhurti_teji',
      effectEn: '15 Muhurti Sankranti — Classically dry spell & bullish (Teji) push on grains & oils.',
      effectHi: '15 मुहूर्ती संक्रांति — धान्य एवं रसादि पदार्थों में तेजी व अल्प वर्षा संकेत।',
    };
  }
  if (FORTY_FIVE_MUHURTI.has(moonNakName)) {
    return {
      sankrantiNameEn,
      localDateDmy,
      moonNakshatra: moonNakName,
      muhurtiClass: '45_muhurti_mandi_rain',
      effectEn: '45 Muhurti Sankranti — Good moisture, abundant crops & softening (Mandi) grain prices.',
      effectHi: '45 मुहूर्ती संक्रांति — अच्छी वर्षा, उत्तम उपज तथा धान्य/तेल-घी में मंदा संकेत।',
    };
  }
  return {
    sankrantiNameEn,
    localDateDmy,
    moonNakshatra: moonNakName,
    muhurtiClass: '30_muhurti_balanced',
    effectEn: '30 Muhurti Sankranti — Balanced harvest supply and neutral price equilibrium.',
    effectHi: '30 मुहूर्ती संक्रांति — मध्यम वर्षा तथा बाजार में संतुलित भाव।',
  };
}

function evaluateSasyaChart(
  type: 'sharad' | 'grishma',
  snap: MediniMomentCalculation,
  ingressUtcIso: string,
  localDateDmy: string
): SasyaJatakaChartEvaluation {
  const sun = snap.planets.find((p) => p.id === 'Sun')!;
  const jup = snap.planets.find((p) => p.id === 'Jupiter')!;
  const ven = snap.planets.find((p) => p.id === 'Venus')!;
  const mer = snap.planets.find((p) => p.id === 'Mercury')!;
  const mar = snap.planets.find((p) => p.id === 'Mars')!;
  const sat = snap.planets.find((p) => p.id === 'Saturn')!;

  const yogas: string[] = [];
  const sunHouseDiff = (targetSign: number) => ((targetSign - sun.signIndex + 12) % 12) + 1;
  const benefics = [jup, ven, mer];
  const beneficsInSunKendra = benefics.filter((b) => [1, 4, 7, 10].includes(sunHouseDiff(b.signIndex)));
  if (beneficsInSunKendra.length >= 2) {
    yogas.push('Benefics in 1/4/7/10 from Sun — Strong seasonal harvest yield.');
  }
  const merPos = sunHouseDiff(mer.signIndex);
  const venPos = sunHouseDiff(ven.signIndex);
  if (merPos === 2 || merPos === 12 || venPos === 2 || venPos === 12) {
    yogas.push('Mercury/Venus flanking Sun (2nd/12th) — Supports affordable crop supply (aided further by Jupiter aspect).');
  }
  const marPos = sunHouseDiff(mar.signIndex);
  const satPos = sunHouseDiff(sat.signIndex);
  if ((marPos === 2 && satPos === 12) || (marPos === 12 && satPos === 2)) {
    yogas.push('Paapa-Madhya (Sun hemmed between Mars & Saturn) — Crop damage risk & upward (Teji) price pressure.');
  }
  if (marPos === 7 || satPos === 7) {
    yogas.push('Mars or Saturn in 7th from Sun — Potential localized hail/pest vigilance (or oversupply price drop if 6th+7th split).');
  }

  const bullishPressure = (marPos === 2 && satPos === 12) || (marPos === 12 && satPos === 2);

  return {
    type,
    titleEn: type === 'sharad' ? 'Sharad Sasya Jataka (Vrishabha / Kharif)' : 'Grishma Sasya Jataka (Vrischika / Rabi)',
    titleHi: type === 'sharad' ? 'शरद् सस्य जातक (वृष संक्रांति / खरीफ)' : 'ग्रीष्म सस्य जातक (वृश्चिक संक्रांति / रबी)',
    ingressUtcIso,
    localDateDmy,
    sunSignName: sun.signName,
    lagnaSignName: snap.ascendantSignName,
    cropSupplyOutlookEn: yogas.length > 0 ? yogas[0] : 'Neutral seasonal configuration; inspect SBC Vedha.',
    cropSupplyOutlookHi: bullishPressure ? 'फसल व भावों में सतर्कता/तेजी संकेत।' : 'संतुलित फसल उत्पादन संकेत।',
    yogasTriggered: yogas.length > 0 ? yogas : ['No extreme Paapa-Madhya or double-benefic Kendra Sasya Yoga detected.'],
    priceBiasEn: bullishPressure ? 'Upward (Teji) Grain Pressure' : beneficsInSunKendra.length >= 2 ? 'Abundant Output (Mandi Bias)' : 'Balanced Supply',
  };
}

const SBC_HARD_MALEFICS = new Set<PlanetId>(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);

/**
 * Evaluates full Future Point Mediniya Jyotish Argha & Velocity-Aware Sarvatobhadra Teji-Mandi signals.
 */
export function evaluateArghaAndTejiMandi(params: {
  year: number;
  targetUtcMs: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
}): ArghaCommodityReport {
  const sankrantis = computeYearlySankrantis({
    year: params.year,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.offsetMinutes,
  });

  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const vrishabha = sankrantis.find((s) => s.signIndex === 1) ?? sankrantis[0];
  const vrischika = sankrantis.find((s) => s.signIndex === 7) ?? sankrantis[sankrantis.length - 1];

  const vrishSnap = computeMediniSnapshot({
    utcMs: vrishabha.ingressMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const vrischSnap = computeMediniSnapshot({
    utcMs: vrischika.ingressMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const meshaSnap = computeMediniSnapshot({
    utcMs: mesha.ingressMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });
  const meshaMoon = meshaSnap.planets.find((p) => p.id === 'Moon');
  const meshaMuhurti = classifySankrantiMuhurti(
    mesha.sankrantiNameEn,
    mesha.localDateDmy,
    meshaMoon?.nakshatraName || NAKSHATRAS[0].name
  );

  // Evaluate Velocity-Aware Sarvatobhadra Chakra on targetUtcMs
  const targetSnap = computeMediniSnapshot({
    utcMs: params.targetUtcMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const hitsByNak28 = new Map<number, SarvatobhadraVedhaHit['vedhaSources']>();
  for (const pl of targetSnap.planets.slice(0, 9)) {
    const nak28Idx = get28Index(pl.siderealLongitude);
    const motion = getPlanetMotionType(pl.id, pl.speedDegPerDay, pl.isRetrograde);
    const isMal = SBC_HARD_MALEFICS.has(pl.id);
    const rule = SBC_28_VEDHA_TABLE[nak28Idx];
    const addHit = (idx28: number, vtype: SarvatobhadraVedhaHit['vedhaSources'][0]['vedhaType']) => {
      const list = hitsByNak28.get(idx28) || [];
      list.push({ planet: pl.id, motion, vedhaType: vtype, isMalefic: isMal });
      hitsByNak28.set(idx28, list);
    };

    // Direct occupancy
    addHit(nak28Idx, 'conjunction');
    // Velocity-based Vedha rule (Ch. 9)
    if (pl.id === 'Sun' || pl.id === 'Moon' || pl.id === 'Rahu' || pl.id === 'Ketu') {
      addHit(rule.left, 'vama_left');
      addHit(rule.right, 'dakshina_right');
      addHit(rule.opposite, 'sammukha_opposite');
    } else if (motion === 'vakri_retrograde') {
      addHit(rule.right, 'dakshina_right');
    } else if (motion === 'atichari_fast') {
      addHit(rule.left, 'vama_left');
    } else {
      addHit(rule.opposite, 'sammukha_opposite');
    }
  }

  const sbcCommoditySignals: SarvatobhadraVedhaHit[] = Array.from(hitsByNak28.entries())
    .map(([idx28, sources]) => {
      const nakName = NAKSHATRAS_28_ORDERED[idx28];
      const malCount = sources.filter((s) => s.isMalefic).length;
      const benCount = sources.length - malCount;
      const comm = NAKSHATRA_28_COMMODITIES[nakName] || { en: SIGNS[0].name, hi: 'विविध वस्तुएँ' };
      const netBias: SarvatobhadraVedhaHit['netBias'] =
        malCount > benCount ? 'teji_bullish_up' : benCount > malCount ? 'mandi_bearish_down' : 'mixed_volatile';
      return {
        targetNak28: nakName,
        commoditySectorEn: comm.en,
        commoditySectorHi: comm.hi,
        vedhaSources: sources,
        netBias,
      };
    })
    .sort((a, b) => b.vedhaSources.length - a.vedhaSources.length);

  return {
    targetUtcIso: new Date(params.targetUtcMs).toISOString(),
    sharadSasya: evaluateSasyaChart('sharad', vrishSnap, vrishabha.ingressUtcIso, vrishabha.localDateDmy),
    grishmaSasya: evaluateSasyaChart('grishma', vrischSnap, vrischika.ingressUtcIso, vrischika.localDateDmy),
    meshaMuhurti,
    sbcCommoditySignals,
    topTejiCommodities: sbcCommoditySignals.filter((s) => s.netBias === 'teji_bullish_up').slice(0, 6),
    topMandiCommodities: sbcCommoditySignals.filter((s) => s.netBias === 'mandi_bearish_down').slice(0, 6),
    disclaimerEn:
      'Commodity Research Notice: Classical Sarvatobhadra & Sasya Jataka Teji-Mandi evaluations represent traditional Vedic Samhita studies only — NOT regulated financial or commodity trading advice.',
  };
}
