import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, VARA_INFO } from '../../astro/constants';
import { computeAyanamsaDeg, getTropicalPosition } from '../../astro/ephemeris';
import { normalizeDeg } from '../../astro/time';
import type { AyanamsaId, NodeMode, PlanetId, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
  findLocalSunriseAfterMs,
  formatLocalIsoParts,
} from '../astronomy/mediniCalculationEngine';
import { findSunSiderealDegreeUtcMs } from './navVarshCabinetEngine';

export interface MeghaDescriptor {
  index: number; // 1..9
  nameEn: string;
  nameHi: string;
  rainfallEn: string;
  rainfallHi: string;
}

export const NINE_MEGHAS: ReadonlyArray<MeghaDescriptor> = [
  { index: 1, nameEn: 'Avarta', nameHi: 'आवर्त मेघ', rainfallEn: 'Below-average / uneven rains; wheat, rice, oilseed caution.', rainfallHi: 'कम व असमान वर्षा; अनाज-तिलहन में महँगाई संभव।' },
  { index: 2, nameEn: 'Samvarta', nameHi: 'संवर्त मेघ', rainfallEn: 'Adequate rains with strong easterly winds; steady agriculture.', rainfallHi: 'पर्याप्त वर्षा और पूर्वी हवाएँ; संतुलित कृषि वर्ष।' },
  { index: 3, nameEn: 'Pushkara', nameHi: 'पुष्कर मेघ', rainfallEn: 'Scarce rainfall; root crops, fruits & health require vigilance.', rainfallHi: 'न्यून वर्षा; कंद-मूल व जनस्वास्थ्य में सतर्कता।' },
  { index: 4, nameEn: 'Drona', nameHi: 'द्रोण मेघ', rainfallEn: 'Excellent timely rains, bountiful harvest & treasury wellness.', rainfallHi: 'उत्तम व समयोचित वर्षा, भरपूर फसल एवं समृद्धि।' },
  { index: 5, nameEn: 'Kala', nameHi: 'काल मेघ', rainfallEn: 'Inadequate rainfall; political friction alongside moderate comfort.', rainfallHi: 'अल्प वर्षा तथा शासन-स्तर पर तनाव का संकेत।' },
  { index: 6, nameEn: 'Neela', nameHi: 'नील मेघ', rainfallEn: 'Rich plentiful rainfall supporting cotton, dairy & crops.', rainfallHi: 'पर्याप्त व उत्तम वर्षा; कपास, दुग्ध व फसलों के लिए शुभ।' },
  { index: 7, nameEn: 'Varuna', nameHi: 'वरुण मेघ', rainfallEn: 'Good timely rains supporting social happiness and prosperity.', rainfallHi: 'अच्छी व समयबद्ध वर्षा; जन-सुख और समृद्धि।' },
  { index: 8, nameEn: 'Vayu', nameHi: 'वायु मेघ', rainfallEn: 'Wind-dominated season with lower rains; grain storage pressure.', rainfallHi: 'तेज हवाएँ और वर्षा में कमी; अन्न भंडार पर दबाव।' },
  { index: 9, nameEn: 'Tama / Vega', nameHi: 'वेग / तम मेघ', rainfallEn: 'Reduced rainfall & crop/disease risk requiring contingency.', rainfallHi: 'कम वर्षा व फसल/रोग प्रबंधन की आवश्यकता।' },
];

export interface NagaDescriptor {
  index: number; // 1..12
  nameEn: string;
  nameHi: string;
  effectEn: string;
  effectHi: string;
}

export const TWELVE_NAGAS: ReadonlyArray<NagaDescriptor> = [
  { index: 1, nameEn: 'Sunughna', nameHi: 'सुनुघ्न नाग', effectEn: 'Moderate rainfall & wise civic initiatives.', effectHi: 'मध्यम वर्षा व श्रेष्ठ कार्य।' },
  { index: 2, nameEn: 'Nandasari', nameHi: 'नन्दसारी नाग', effectEn: 'Abundant rainfall & general public prosperity.', effectHi: 'अधिक वर्षा व सुख-समृद्धि।' },
  { index: 3, nameEn: 'Karkotaka', nameHi: 'कर्कोटक नाग', effectEn: 'Low rainfall & leadership challenges.', effectHi: 'कम वर्षा व शासक कष्ट।' },
  { index: 4, nameEn: 'Prithushrava', nameHi: 'पृथुश्रवा नाग', effectEn: 'Deficit rains & grain vulnerability.', effectHi: 'न्यून वर्षा व अन्न हानि।' },
  { index: 5, nameEn: 'Vasuki', nameHi: 'वासुकी नाग', effectEn: 'Superb rains and bumper agricultural yields.', effectHi: 'अति उत्तम वर्षा व श्रेष्ठ फसलें।' },
  { index: 6, nameEn: 'Takshaka', nameHi: 'तक्षक नाग', effectEn: 'Moderate rains with diplomatic friction between states.', effectHi: 'मध्यम वर्षा व देशों के बीच तनाव।' },
  { index: 7, nameEn: 'Kambala', nameHi: 'कम्बल नाग', effectEn: 'Below-normal rain and crop output.', effectHi: 'वर्षा व अनाज की उपज में कमी।' },
  { index: 8, nameEn: 'Ashwatara', nameHi: 'अश्वतर नाग', effectEn: 'Very scarce rainfall raising drought risk.', effectHi: 'अत्यल्प वर्षा व सूखे की आशंका।' },
  { index: 9, nameEn: 'Hemamali', nameHi: 'हेममाली नाग', effectEn: 'Heavy rains boosting bumper harvests.', effectHi: 'अच्छी वर्षा और भरपूर अनाज उत्पादन।' },
  { index: 10, nameEn: 'Narendra', nameHi: 'नरेन्द्र नाग', effectEn: 'Timely and evenly distributed rainfall everywhere.', effectHi: 'सभी स्थानों पर समयोचित पर्याप्त वर्षा।' },
  { index: 11, nameEn: 'Vajradamshtra', nameHi: 'वज्रदंष्ट्र नाग', effectEn: 'Scarce rains causing moisture deficit for crops.', effectHi: 'बहुत कम वर्षा से फसलों को नुकसान।' },
  { index: 12, nameEn: 'Vrisha', nameHi: 'वृष नाग', effectEn: 'Moderate rains with reduced grain surplus.', effectHi: 'मध्यम वर्षा व उपज में कुछ कमी।' },
];

export interface SamvatStambhaItem {
  id: 'jala' | 'trina' | 'vayu' | 'anna';
  nameEn: string;
  nameHi: string;
  monthLabel: string;
  requiredNakshatra: string;
  presentAtPratipada: boolean;
  overlapPct: number;
  statusNoteEn: string;
}

export interface RohiniVasaResult {
  meshaSankrantiNakshatra: string;
  vasaLocation: 'Samudra (Ocean)' | 'Tata (Coast)' | 'Sandhi (Junction)' | 'Parvata (Mountain)';
  vasaLocationHi: string;
  samayaVasa: 'Mali (Gardener)' | 'Dhobi (Washerman)' | 'Vaishya (Trader)' | 'Kumhar (Potter)';
  rainForecastEn: string;
  rainForecastHi: string;
}

export const NAKSHATRAS_28_ORDERED: ReadonlyArray<string> = [
  ...NAKSHATRAS.slice(0, 21).map((n) => n.name), // 0..20 (Ashwini..U.Ashadha)
  'Abhijit', // inserted between U.Ashadha & Shravana
  ...NAKSHATRAS.slice(21).map((n) => n.name), // Shravana..Revati
];

export type SaptaNadiName = 'Chanda' | 'Vayu' | 'Dahana' | 'Saumya' | 'Neera' | 'Jala' | 'Amrita';

export interface SaptaNadiRow {
  nadi: SaptaNadiName;
  nadiHi: string;
  ruler: SevenPlanetId;
  gender: 'Male' | 'Female' | 'Neuter';
  nakshatras: string[];
  occupants: PlanetId[];
  weatherSignalEn: string;
  weatherSignalHi: string;
}

export interface TriNadiResult {
  swargaPlanets: PlanetId[];
  bhumiPlanets: PlanetId[];
  patalaPlanets: PlanetId[];
  interpretationEn: string;
  interpretationHi: string;
}

export interface ArdraPraveshaDeepReport {
  ingressUtcIso: string;
  localDateDmy: string;
  localTimeHms: string;
  tithiName: string;
  tithiEffectEn: string;
  varaLord: SevenPlanetId;
  varaEffectEn: string;
  moonNakshatra: string;
  nakshatraEffectEn: string;
  yogaName: string;
  dayPhaseEn: string;
  moonInWateryKendraTrikona: boolean;
}

export interface MediniMeteorologyReport {
  year: number;
  sakaYear: number;
  megha: MeghaDescriptor;
  naga: NagaDescriptor;
  stambhas: SamvatStambhaItem[];
  activeStambhaCount: number;
  rohiniVasa: RohiniVasaResult;
  ardraPravesha: ArdraPraveshaDeepReport;
  triNadiAtArdra: TriNadiResult;
  saptaNadiAtArdra: SaptaNadiRow[];
  summaryNoteEn: string;
  summaryNoteHi: string;
}

function getSiderealBodyLon(id: PlanetId, utcMs: number, ayanamsha: AyanamsaId, nodeMode: NodeMode): number {
  const time = new Astronomy.AstroTime(new Date(utcMs));
  const trop = getTropicalPosition(id, time, nodeMode).lon;
  const ayan = ayanamsha === 'tropical' ? 0 : computeAyanamsaDeg(time, ayanamsha);
  return normalizeDeg(trop - ayan);
}

function findNextShuklaPratipadaFromMs(
  startSearchMs: number,
  ayanamsha: AyanamsaId,
  latitude = 28.6139,
  longitude = 77.209
): number {
  const start = new Astronomy.AstroTime(new Date(startSearchMs));
  const nm = Astronomy.SearchMoonPhase(0, start, 35);
  const nmMs = nm ? nm.date.getTime() : startSearchMs;
  void ayanamsha;
  return findLocalSunriseAfterMs(nmMs, latitude, longitude);
}

export function get28NakshatraName(siderealLon: number): string {
  const lon = normalizeDeg(siderealLon);
  // Abhijit Classical Span: 276°40' (276.6667°) to 280°53'20" (280.8889°)
  if (lon >= 276 + 40 / 60 && lon <= 280 + 53.3333 / 60) {
    return 'Abhijit';
  }
  const idx = Math.floor(lon / (360 / 27)) % 27;
  return NAKSHATRAS[idx].name;
}

const ROHINI_PATTERN: ReadonlyArray<{
  loc: RohiniVasaResult['vasaLocation'];
  locHi: string;
  samaya: RohiniVasaResult['samayaVasa'];
  rainEn: string;
  rainHi: string;
}> = [
  { loc: 'Samudra (Ocean)', locHi: 'समुद्र वास', samaya: 'Mali (Gardener)', rainEn: 'Abundant monsoon rainfall and strong agricultural yields.', rainHi: 'अत्यधिक व उत्तम वर्षा, कृषि उपज श्रेष्ठ।' },
  { loc: 'Samudra (Ocean)', locHi: 'समुद्र वास', samaya: 'Mali (Gardener)', rainEn: 'Abundant monsoon rainfall and strong agricultural yields.', rainHi: 'अत्यधिक व उत्तम वर्षा, कृषि उपज श्रेष्ठ।' },
  { loc: 'Tata (Coast)', locHi: 'तट (किनारा) वास', samaya: 'Dhobi (Washerman)', rainEn: 'Adequate, well-balanced rains nourishing soil moisture.', rainHi: 'पर्याप्त व संतुलित वर्षा तथा अन्न वृद्धि।' },
  { loc: 'Tata (Coast)', locHi: 'तट (किनारा) वास', samaya: 'Dhobi (Washerman)', rainEn: 'Adequate, well-balanced rains nourishing soil moisture.', rainHi: 'पर्याप्त व संतुलित वर्षा तथा अन्न वृद्धि।' },
  { loc: 'Parvata (Mountain)', locHi: 'पर्वत वास', samaya: 'Kumhar (Potter)', rainEn: 'Sub-normal / patchy mountain-shadow rains requiring water conservation.', rainHi: 'कम वर्षा एवं पहाड़ी/सूखे क्षेत्रों में जल प्रबंधन आवश्यक।' },
  { loc: 'Sandhi (Junction)', locHi: 'संधि वास', samaya: 'Vaishya (Trader)', rainEn: 'Split/intermittent showers (Khanda-Vrishti); crops survive without total failure.', rainHi: 'खंडवृष्टि (रुक-रुककर वर्षा), लेकिन फसल पूर्णतः सूखती नहीं।' },
  { loc: 'Sandhi (Junction)', locHi: 'संधि वास', samaya: 'Vaishya (Trader)', rainEn: 'Split/intermittent showers (Khanda-Vrishti); crops survive without total failure.', rainHi: 'खंडवृष्टि (रुक-रुककर वर्षा), लेकिन फसल पूर्णतः सूखती नहीं।' },
];

export function computeRohiniVasa(meshaNakshatraName: string): RohiniVasaResult {
  const startIdx = Math.max(0, NAKSHATRAS_28_ORDERED.indexOf(meshaNakshatraName));
  const rohiniIdx = NAKSHATRAS_28_ORDERED.indexOf('Rohini');
  const dist = ((rohiniIdx - startIdx) % 28 + 28) % 28;
  const slot = ROHINI_PATTERN[dist % 7];
  return {
    meshaSankrantiNakshatra: meshaNakshatraName,
    vasaLocation: slot.loc,
    vasaLocationHi: slot.locHi,
    samayaVasa: slot.samaya,
    rainForecastEn: slot.rainEn,
    rainForecastHi: slot.rainHi,
  };
}

// Tri-Nadi 3x9 snake layout from Ch. 6
const TRI_NADI_ROWS = {
  swarga: ['Ashwini', 'Ardra', 'Punarvasu', 'Uttara Phalguni', 'Hasta', 'Jyeshtha', 'Moola', 'Shatabhisha', 'Purva Bhadrapada'],
  bhumi: ['Bharani', 'Mrigashira', 'Pushya', 'Purva Phalguni', 'Chitra', 'Anuradha', 'Purva Ashadha', 'Dhanishta', 'Uttara Bhadrapada'],
  patala: ['Krittika', 'Rohini', 'Ashlesha', 'Magha', 'Swati', 'Vishakha', 'Uttara Ashadha', 'Shravana', 'Revati'],
};

export const SAPTA_NADI_DEFS: ReadonlyArray<{
  nadi: SaptaNadiName;
  nadiHi: string;
  ruler: SevenPlanetId;
  gender: 'Male' | 'Female' | 'Neuter';
  nakshatras: string[];
}> = [
  { nadi: 'Chanda', nadiHi: 'चण्डा नाड़ी', ruler: 'Saturn', gender: 'Neuter', nakshatras: ['Krittika', 'Vishakha', 'Anuradha', 'Bharani'] },
  { nadi: 'Vayu', nadiHi: 'वायु नाड़ी', ruler: 'Sun', gender: 'Male', nakshatras: ['Rohini', 'Swati', 'Jyeshtha', 'Ashwini'] },
  { nadi: 'Dahana', nadiHi: 'दहन नाड़ी', ruler: 'Mars', gender: 'Male', nakshatras: ['Mrigashira', 'Chitra', 'Moola', 'Revati'] },
  { nadi: 'Saumya', nadiHi: 'सौम्या नाड़ी', ruler: 'Jupiter', gender: 'Male', nakshatras: ['Ardra', 'Hasta', 'Purva Ashadha', 'Uttara Bhadrapada'] },
  { nadi: 'Neera', nadiHi: 'नीरा नाड़ी', ruler: 'Venus', gender: 'Female', nakshatras: ['Punarvasu', 'Uttara Phalguni', 'Uttara Ashadha', 'Purva Bhadrapada'] },
  { nadi: 'Jala', nadiHi: 'जला नाड़ी', ruler: 'Mercury', gender: 'Male', nakshatras: ['Pushya', 'Purva Phalguni', 'Abhijit', 'Shatabhisha'] },
  { nadi: 'Amrita', nadiHi: 'अमृता नाड़ी', ruler: 'Moon', gender: 'Female', nakshatras: ['Ashlesha', 'Magha', 'Shravana', 'Dhanishta'] },
];

const SAPTA_MALEFICS = new Set<PlanetId>(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);

export function evaluateSaptaNadiChakra(
  planets: Array<{ id: PlanetId; siderealLongitude: number }>
): SaptaNadiRow[] {
  return SAPTA_NADI_DEFS.map((def) => {
    const occupants = planets
      .filter((p) => def.nakshatras.includes(get28NakshatraName(p.siderealLongitude)))
      .map((p) => p.id);

    let weatherSignalEn = 'Inactive (< 2 planets in Nadi)';
    let weatherSignalHi = 'सामान्य (नाड़ी वेध नहीं)';
    if (occupants.length >= 2) {
      const hasMal = occupants.some((p) => SAPTA_MALEFICS.has(p));
      const hasBen = occupants.some((p) => !SAPTA_MALEFICS.has(p));
      if (def.nadi === 'Chanda') {
        weatherSignalEn = hasMal ? 'Heavy gales & storm gusts' : 'Brisk winds / gusty squalls';
        weatherSignalHi = hasMal ? 'तेज तूफ़ान व आंधी' : 'तेज हवाएँ व आंधी';
      } else if (def.nadi === 'Vayu') {
        weatherSignalEn = 'High wind speeds / dry drafts';
        weatherSignalHi = 'तीव्र वायु वेग';
      } else if (def.nadi === 'Dahana') {
        weatherSignalEn = 'Heatwaves & fire / lightning spells';
        weatherSignalHi = 'प्रचंड गर्मी व अग्नि/बिजली जोखिम';
      } else if (def.nadi === 'Saumya') {
        weatherSignalEn = 'Auspicious, moderate climate';
        weatherSignalHi = 'सौम्य व अनुकूल मौसम';
      } else if (def.nadi === 'Neera') {
        weatherSignalEn = 'Light showers / drizzle';
        weatherSignalHi = 'बूंदा-बांदी व हल्की वर्षा';
      } else if (def.nadi === 'Jala') {
        weatherSignalEn = hasBen && hasMal ? 'Abundant / heavy rainfall' : 'Very heavy downpours (Ati-Vrishti risk)';
        weatherSignalHi = 'अतिवृष्टि / भारी वर्षा संकेत';
      } else {
        weatherSignalEn = 'Steady, replenishing rainfall';
        weatherSignalHi = 'उत्तम व जीवनदायी वर्षा';
      }
    }

    return {
      nadi: def.nadi,
      nadiHi: def.nadiHi,
      ruler: def.ruler,
      gender: def.gender,
      nakshatras: def.nakshatras,
      occupants,
      weatherSignalEn,
      weatherSignalHi,
    };
  });
}

// Ch. 6: May 25 – June 6 Rohini Rain Blockage Days (Avarodhaka Chakra)
export const ROHINI_AVARODHAKA_DAYS: ReadonlyArray<{
  dayLabel: string;
  month: number; // 5=May, 6=June
  day: number;
  blockageDays: number;
}> = [
  { dayLabel: 'May 25', month: 5, day: 25, blockageDays: 72 },
  { dayLabel: 'May 26', month: 5, day: 26, blockageDays: 50 },
  { dayLabel: 'May 27', month: 5, day: 27, blockageDays: 45 },
  { dayLabel: 'May 28', month: 5, day: 28, blockageDays: 42 },
  { dayLabel: 'May 29', month: 5, day: 29, blockageDays: 39 },
  { dayLabel: 'May 30', month: 5, day: 30, blockageDays: 34 },
  { dayLabel: 'May 31', month: 5, day: 31, blockageDays: 21 },
  { dayLabel: 'June 1', month: 6, day: 1, blockageDays: 30 },
  { dayLabel: 'June 2', month: 6, day: 2, blockageDays: 28 },
  { dayLabel: 'June 3', month: 6, day: 3, blockageDays: 24 },
  { dayLabel: 'June 4', month: 6, day: 4, blockageDays: 21 },
  { dayLabel: 'June 5', month: 6, day: 5, blockageDays: 16 },
  { dayLabel: 'June 6', month: 6, day: 6, blockageDays: 12 },
];

/**
 * Ch. 6 Varsha-Vigyan Mirror Table: Maps a Winter rainfall/cloud date (Dec 12 – Apr 30)
 * to its classical Monsoon echo date (~Jun 14 – Nov 11, +184 days / 6-month astronomical mirror).
 */
export function lookupWinterToMonsoonMirrorDate(winterDateIso: string): {
  validWindow: boolean;
  monsoonEchoDateIso: string;
  noteEn: string;
} {
  const ms = Date.parse(winterDateIso);
  if (!Number.isFinite(ms)) {
    return { validWindow: false, monsoonEchoDateIso: '', noteEn: 'Invalid date' };
  }
  const d = new Date(ms);
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const inWinterWindow = (m === 12 && day >= 12) || m === 1 || m === 2 || m === 3 || m === 4;
  const echo = new Date(ms + 184 * 86_400_000);
  return {
    validWindow: inWinterWindow,
    monsoonEchoDateIso: echo.toISOString().slice(0, 10),
    noteEn: inWinterWindow
      ? 'Matches Classical Varsha Vigyan 6-month (Dec 12–Apr 30 → Jun 14–Nov 11) synoptic mirror.'
      : 'Outside primary Dec 12–Apr 30 mirror window; 184-day offset shown as reference.',
  };
}

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const YOGA_NAMES = [
  'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shoola',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

/**
 * Computes complete classical Future Point Mediniya Jyotish Meteorology Report for a year & location.
 */
export function computeMediniMeteorologyReport(params: {
  year: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
}): MediniMeteorologyReport {
  const samvatsara = computeMediniSamvatsara({
    year: params.year,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.offsetMinutes,
  });

  // 9 Megha: (Saka * 8) % 9 (0 -> 9)
  const rawMegha = ((samvatsara.sakaYear * 8) % 9) || 9;
  const megha = NINE_MEGHAS[rawMegha - 1];

  // 12 Naga: (Saka + 2) % 12 (0 -> 12)
  const rawNaga = (((samvatsara.sakaYear + 2) % 12) || 12);
  const naga = TWELVE_NAGAS[rawNaga - 1];

  // 4 Samvat Stambha: Check Moon Nakshatra overlap during Chaitra, Vaishakha, Jyeshtha, Ashadha Shukla Pratipada
  const pratipadaBaseMs = Date.parse(samvatsara.pratipadaUtcIso);
  const stambhaSpecs: Array<{
    id: 'jala' | 'trina' | 'vayu' | 'anna';
    nameEn: string;
    nameHi: string;
    monthLabel: string;
    requiredNak: string;
    monthOffset: number;
  }> = [
    { id: 'jala', nameEn: 'Jala Stambha (Water)', nameHi: 'जल स्तम्भ', monthLabel: 'Chaitra Shukla 1', requiredNak: 'Revati', monthOffset: 0 },
    { id: 'trina', nameEn: 'Trina Stambha (Fodder/Flora)', nameHi: 'तृण स्तम्भ', monthLabel: 'Vaishakha Shukla 1', requiredNak: 'Bharani', monthOffset: 1 },
    { id: 'vayu', nameEn: 'Vayu Stambha (Wind Circulation)', nameHi: 'वायु स्तम्भ', monthLabel: 'Jyeshtha Shukla 1', requiredNak: 'Mrigashira', monthOffset: 2 },
    { id: 'anna', nameEn: 'Anna Stambha (Foodgrains)', nameHi: 'अन्न स्तम्भ', monthLabel: 'Ashadha Shukla 1', requiredNak: 'Punarvasu', monthOffset: 3 },
  ];

  const stambhas: SamvatStambhaItem[] = stambhaSpecs.map((spec) => {
    const sampleMs = findNextShuklaPratipadaFromMs(pratipadaBaseMs + spec.monthOffset * 28.5 * 86_400_000 - 4 * 86_400_000, params.ayanamsha);
    let hitHours = 0;
    for (let h = -12; h <= 12; h += 2) {
      const moonLon = getSiderealBodyLon('Moon', sampleMs + h * 3600_000, params.ayanamsha, params.nodeMode);
      const nak = NAKSHATRAS[Math.floor(moonLon / (360 / 27)) % 27].name;
      if (nak === spec.requiredNak) hitHours += 2;
    }
    const pct = Math.min(100, Math.round((hitHours / 26) * 100));
    const present = hitHours > 0;
    return {
      id: spec.id,
      nameEn: spec.nameEn,
      nameHi: spec.nameHi,
      monthLabel: spec.monthLabel,
      requiredNakshatra: spec.requiredNak,
      presentAtPratipada: present,
      overlapPct: pct,
      statusNoteEn: present
        ? `${spec.requiredNak} active (~${pct}% of Pratipada tithi window).`
        : `${spec.requiredNak} absent at Pratipada sunrise.`,
    };
  });

  // Rohini Vasa at Mesha Sankranti
  const sankrantis = computeYearlySankrantis({
    year: params.year,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.offsetMinutes,
  });
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaMs = mesha ? mesha.ingressMs : pratipadaBaseMs;
  const meshaMoonLon = getSiderealBodyLon('Moon', meshaMs, params.ayanamsha, params.nodeMode);
  const rohiniVasa = computeRohiniVasa(get28NakshatraName(meshaMoonLon));

  // Ardra Pravesha (Sun at 66°40')
  const ardraMs = findSunSiderealDegreeUtcMs(params.year, 66 + 40 / 60, params.ayanamsha);
  const ardraSnap = computeMediniSnapshot({
    utcMs: ardraMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });
  const ardraLocal = formatLocalIsoParts(ardraMs, params.offsetMinutes);
  const sunBody = ardraSnap.planets.find((p) => p.id === 'Sun')!;
  const moonBody = ardraSnap.planets.find((p) => p.id === 'Moon')!;
  const sunMoonDiff = normalizeDeg(moonBody.siderealLongitude - sunBody.siderealLongitude);
  const tithiIdx = Math.floor(sunMoonDiff / 12) % 30;
  const yogaIdx = Math.floor(normalizeDeg(sunBody.siderealLongitude + moonBody.siderealLongitude) / (360 / 27)) % 27;
  const hour = Number(ardraLocal.localTimeHms.slice(0, 2));
  const dayPhaseEn =
    hour >= 5 && hour < 10
      ? 'Morning / Sunrise (Slight disease vigilance; fair crops)'
      : hour >= 10 && hour < 16
        ? 'Midday / Afternoon (Mixed moisture; price pressure)'
        : hour >= 16 && hour < 20
          ? 'Evening / Sunset (Abundant prosperity & cheaper grains)'
          : 'Night / Midnight (Calm social mood; balanced rains)';

  const waterySigns = new Set([3, 7, 11]); // Cancer, Scorpio, Pisces
  const moonWaterKendra = waterySigns.has(moonBody.signIndex) && [1, 4, 5, 7, 9, 10].includes(moonBody.houseNumber);

  const saptaNadiAtArdra = evaluateSaptaNadiChakra(ardraSnap.planets);

  const swargaPlanets = ardraSnap.planets.filter((p) => TRI_NADI_ROWS.swarga.includes(p.nakshatraName)).map((p) => p.id);
  const bhumiPlanets = ardraSnap.planets.filter((p) => TRI_NADI_ROWS.bhumi.includes(p.nakshatraName)).map((p) => p.id);
  const patalaPlanets = ardraSnap.planets.filter((p) => TRI_NADI_ROWS.patala.includes(p.nakshatraName)).map((p) => p.id);
  const swargaHasMal = swargaPlanets.some((p) => SAPTA_MALEFICS.has(p));
  const patalaHasBen = patalaPlanets.some((p) => !SAPTA_MALEFICS.has(p));
  const triNadiAtArdra: TriNadiResult = {
    swargaPlanets,
    bhumiPlanets,
    patalaPlanets,
    interpretationEn:
      swargaHasMal && patalaHasBen
        ? 'Malefics in Swarga & benefics in Patala classically caution dry breaks; monitor IMD anomalies.'
        : 'Balanced Tri-Nadi (Swarga-Bhumi-Patala) distribution favoring constructive monsoon rain.',
    interpretationHi:
      swargaHasMal && patalaHasBen
        ? 'स्वर्ग नाड़ी में पाप व पाताल में शुभ ग्रह होने से वर्षा में अनियमितता के प्रति सतर्कता।'
        : 'त्रिनाड़ी चक्र में वर्षा हेतु संतुलित ग्रह वितरण।',
  };

  const activeStambhaCount = stambhas.filter((s) => s.presentAtPratipada).length;

  return {
    year: params.year,
    sakaYear: samvatsara.sakaYear,
    megha,
    naga,
    stambhas,
    activeStambhaCount,
    rohiniVasa,
    ardraPravesha: {
      ingressUtcIso: new Date(ardraMs).toISOString(),
      localDateDmy: ardraLocal.localDateDmy,
      localTimeHms: ardraLocal.localTimeHms,
      tithiName: `${tithiIdx >= 15 ? 'Krishna' : 'Shukla'} ${TITHI_NAMES[tithiIdx]}`,
      tithiEffectEn: tithiIdx === 29 ? 'Amavasya ingress urges crop protection' : 'Tithi yields moderate-to-favorable rains',
      varaLord: VARA_INFO[ardraLocal.weekdayIndex].lord,
      varaEffectEn:
        VARA_INFO[ardraLocal.weekdayIndex].lord === 'Moon' ||
        VARA_INFO[ardraLocal.weekdayIndex].lord === 'Mercury' ||
        VARA_INFO[ardraLocal.weekdayIndex].lord === 'Jupiter' ||
        VARA_INFO[ardraLocal.weekdayIndex].lord === 'Venus'
          ? 'Benefic weekday supports timely rains & ample harvest.'
          : 'Weekday calls for dry-spell / pest vigilance.',
      moonNakshatra: moonBody.nakshatraName,
      nakshatraEffectEn: `Moon in ${moonBody.nakshatraName} shapes regional cloud moisture.`,
      yogaName: YOGA_NAMES[yogaIdx],
      dayPhaseEn,
      moonInWateryKendraTrikona: moonWaterKendra,
    },
    triNadiAtArdra,
    saptaNadiAtArdra,
    summaryNoteEn: `Megha: ${megha.nameEn} | Naga: ${naga.nameEn} | Stambhas: ${activeStambhaCount}/4 | Rohini Vasa: ${rohiniVasa.vasaLocation}. Research indices do not replace official IMD advisories.`,
    summaryNoteHi: `मेघ: ${megha.nameHi} | नाग: ${naga.nameHi} | स्तम्भ: ${activeStambhaCount}/4 | रोहिणी वास: ${rohiniVasa.vasaLocationHi}। आधिकारिक मौसम सूचना केवल IMD से प्राप्त करें।`,
  };
}
