import { NAKSHATRAS, SIGNS } from '../../astro/constants';
import { normalizeDeg, resolveUtcFromBirth } from '../../astro/time';
import {
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniSettings } from '../types';

export interface D9PlanetPlacement {
  bodyId: string;
  d1SignIndex: number;
  d1SignName: string;
  d1Dms: string;
  d1House: number;
  nakshatraName: string;
  pada: number;
  isRetrograde: boolean;
  dignity: 'Exalted' | 'Own Sign' | 'Debilitated' | 'Normal';
  d9SignIndex: number;
  d9SignName: string;
  elementTatva: 'Agni (Fire)' | 'Bhoomi (Earth)' | 'Vayu (Air)' | 'Jala (Water)';
}

export interface PanchangYogAlert {
  name: string;
  severity: 'caution' | 'high' | 'info';
  detailEn: string;
  detailHi: string;
}

export interface VarshaMunthaAudit {
  countryId: string;
  countryNameEn: string;
  foundationChartLabel: string;
  targetYear: number;
  foundationLagnaSign: string;
  munthaSignIndex: number;
  munthaSignName: string;
  munthaHouseInMesha: number;
  munthaInSensitiveHouse: boolean;
  varsheshLord: string;
  varsheshHousePlaced: number;
  varsheshInDusthana: boolean;
  summaryEn: string;
}

export interface GuruShaniSynodicStatus {
  jupiterLon: number;
  jupiterSign: string;
  saturnLon: number;
  saturnSign: string;
  angularSeparationDeg: number;
  cycleProgressPct: number;
  phaseKind: 'waxing_shukla' | 'waning_krishna';
  phaseLabelEn: string;
  phaseLabelHi: string;
  saturnRetrograde: boolean;
  jupiterRetrograde: boolean;
  lastConjunctionRef: string;
  nextMajorPhaseRef: string;
}

export interface TopicalDomainSignal {
  domainId: 'war_conflict' | 'earthquake_seismic' | 'governance_politics' | 'economy_markets' | 'weather_health';
  titleEn: string;
  titleHi: string;
  vigilanceLevel: 'Low / Quiet' | 'Moderate Watch' | 'Elevated Structural';
  activeSignals: string[];
  d9AndTatvaNotes: string[];
}

export interface LiveTopicalSkyReport {
  timestampUtcIso: string;
  countryId: string;
  countryNameEn: string;
  weekdayName: string;
  nityaYogaName: string;
  lagnaSignName: string;
  lagnaNakshatra: string;
  d9Placements: D9PlanetPlacement[];
  d9ParivartanaPairs: string[];
  tatvaBalance: Record<'Agni' | 'Bhoomi' | 'Vayu' | 'Jala', number>;
  panchangAlerts: PanchangYogAlert[];
  varshaMuntha: VarshaMunthaAudit | null;
  guruShani: GuruShaniSynodicStatus;
  topicalDomains: TopicalDomainSignal[];
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

const NITYA_YOGAS = [
  'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
] as const;

const EXALT_SIGN: Record<string, number> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6,
};
const DEBIL_SIGN: Record<string, number> = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0,
};
const OWN_SIGNS: Record<string, number[]> = {
  Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10],
};

function signElement(signIdx: number): 'Agni (Fire)' | 'Bhoomi (Earth)' | 'Vayu (Air)' | 'Jala (Water)' {
  const mod = signIdx % 4;
  if (mod === 0) return 'Agni (Fire)';
  if (mod === 1) return 'Bhoomi (Earth)';
  if (mod === 2) return 'Vayu (Air)';
  return 'Jala (Water)';
}

function getDignity(bodyId: string, signIdx: number): 'Exalted' | 'Own Sign' | 'Debilitated' | 'Normal' {
  if (EXALT_SIGN[bodyId] === signIdx) return 'Exalted';
  if (DEBIL_SIGN[bodyId] === signIdx) return 'Debilitated';
  if (OWN_SIGNS[bodyId]?.includes(signIdx)) return 'Own Sign';
  return 'Normal';
}

function getD9SignIndex(siderealLon: number): number {
  return Math.floor((normalizeDeg(siderealLon) * 9) / 30) % 12;
}

/**
 * Checks classical Vara–Nakshatra & Panchanga affliction yogas + violent planet nakshatra alerts.
 */
function evaluatePanchangaAndNakshatraAlerts(params: {
  weekdayIndex: number;
  moonNakIdx: number;
  nityaYogaName: string;
  snap: MediniMomentCalculation;
}): PanchangYogAlert[] {
  const { weekdayIndex, moonNakIdx, nityaYogaName, snap } = params;
  const alerts: PanchangYogAlert[] = [];

  // Roga Yoga pairs (e.g. Friday + Krittika = 2, Sunday + Magha, Tuesday + Ardra, etc.)
  const rogaMoonNaksByWeekday: Record<number, number[]> = {
    0: [9, 10], // Sun: Magha, Purva Phalguni
    1: [6, 17], // Mon: Punarvasu, Jyeshtha
    2: [5, 19], // Tue: Ardra, Purva Ashadha
    3: [1, 14], // Wed: Bharani, Swati
    4: [2, 22], // Thu: Krittika, Dhanishtha
    5: [2, 16], // Fri: Krittika, Anuradha (Krittika on Friday highlighted in Nikhil Gupta)
    6: [3, 25], // Sat: Rohini, Uttara Bhadrapada
  };

  const hasRoga = rogaMoonNaksByWeekday[weekdayIndex]?.includes(moonNakIdx) ?? false;
  if (hasRoga) {
    alerts.push({
      name: `Roga Yoga (${WEEKDAYS[weekdayIndex]} + ${NAKSHATRAS[moonNakIdx]?.name})`,
      severity: 'caution',
      detailEn: `Weekday ${WEEKDAYS[weekdayIndex]} combined with Moon in ${NAKSHATRAS[moonNakIdx]?.name} triggers classical Panchanga Roga Yoga.`,
      detailHi: `${WEEKDAYS[weekdayIndex]} और चंद्र नक्षत्र ${NAKSHATRAS[moonNakIdx]?.name} से रोग योग सक्रिय।`,
    });
  }

  if (nityaYogaName === 'Vishkumbha' || nityaYogaName === 'Vyatipata' || nityaYogaName === 'Vaidhriti') {
    alerts.push({
      name: `${hasRoga && nityaYogaName === 'Vishkumbha' ? 'Visha Yoga + ' : ''}${nityaYogaName} Nitya Yoga`,
      severity: hasRoga ? 'high' : 'caution',
      detailEn: `Active Nitya Yoga is ${nityaYogaName}${hasRoga && nityaYogaName === 'Vishkumbha' ? ' overlapping Roga Yoga (classical Visha Yoga alert).' : ' (challenging Panchanga window).'}`,
      detailHi: `सक्रिय नित्य योग: ${nityaYogaName}${hasRoga ? ' (रोग योग के साथ संवेदनशील योग)' : ''}।`,
    });
  }

  // Saturn in Hasta (12) / Mars in Shatabhisha (23) / Rahu in Moola (18) checks
  const saturn = snap.planets.find((p) => p.id === 'Saturn');
  const mars = snap.planets.find((p) => p.id === 'Mars');
  const rahu = snap.planets.find((p) => p.id === 'Rahu');

  if (saturn?.nakshatraIndex === 12 || (saturn && saturn.degreeInSign >= 27 && saturn.signIndex === 5)) {
    alerts.push({
      name: `Saturn in ${saturn.nakshatraName} (${saturn.signName} ${saturn.degreeInSign.toFixed(1)}°)`,
      severity: 'high',
      detailEn: 'Saturn in Hasta / Virgo Sandhi (Mrityu/Yamaghanta/Roga sensitive Samhita zone).',
      detailHi: `शनि ${saturn.nakshatraName} / ${saturn.signName} में संवेदनशील गोचर।`,
    });
  }
  if (mars?.nakshatraIndex === 23) {
    alerts.push({
      name: 'Mars in Shatabhisha Nakshatra',
      severity: 'caution',
      detailEn: 'Mars transiting Shatabhisha triggers Samhita Mrityu/agitation watch (intensifies on Tuesdays).',
      detailHi: 'मंगल शतभिषा नक्षत्र में — तीव्र ऊर्जा व आकस्मिक घटना सतर्कता।',
    });
  }
  if (rahu?.nakshatraIndex === 18) {
    alerts.push({
      name: 'Rahu in Moola (Ketu-ruled) Nakshatra',
      severity: 'caution',
      detailEn: 'Rahu transiting Moola Gandanta zone indicates heightened systemic instability alerts.',
      detailHi: 'राहु मूल (केतु नक्षत्र) में — गंडांत संवेदनशीलता।',
    });
  }

  return alerts;
}

export function evaluateNationalVarshaAndMuntha(params: {
  countryId: string;
  targetYear: number;
  settings: MediniSettings;
}): VarshaMunthaAudit | null {
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === params.countryId);
  if (!country) return null;
  const candidate = getCountryChartCandidates(country.countryId)[0];
  if (!candidate || !candidate.localTimeHms) return null;

  const foundYear = Number(candidate.eventDateIso.slice(0, 4));
  const foundTime = resolveUtcFromBirth(candidate.eventDateIso, candidate.localTimeHms, candidate.timezone);
  const foundSnap = computeMediniSnapshot({
    utcMs: foundTime.utcMs,
    latitude: candidate.latitude,
    longitude: candidate.longitude,
    timezone: candidate.timezone,
    utcOffsetMinutes: foundTime.offsetMinutes,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });

  const offsetMin = resolveUtcFromBirth(`${params.targetYear}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;
  const sankrantis = computeYearlySankrantis({
    year: params.targetYear,
    ayanamsha: params.settings.ayanamsa,
    offsetMinutes: offsetMin,
  });
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaSnap = computeMediniSnapshot({
    utcMs: mesha.ingressMs,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    utcOffsetMinutes: offsetMin,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });

  const completedYears = Math.max(0, params.targetYear - foundYear);
  const munthaSignIndex = (foundSnap.ascendantSignIndex + completedYears) % 12;
  const munthaHouseInMesha = ((munthaSignIndex - meshaSnap.ascendantSignIndex + 12) % 12) + 1;
  const munthaInSensitiveHouse = [4, 6, 7, 11, 12].includes(munthaHouseInMesha);

  const varsheshLord = SIGNS[meshaSnap.ascendantSignIndex].lord;
  const varsheshBody = meshaSnap.planets.find((p) => p.id === varsheshLord);
  const varsheshHousePlaced = varsheshBody?.houseNumber ?? 1;
  const varsheshInDusthana = [6, 8, 12].includes(varsheshHousePlaced);

  return {
    countryId: country.countryId,
    countryNameEn: country.nameEn,
    foundationChartLabel: candidate.labelEn,
    targetYear: params.targetYear,
    foundationLagnaSign: SIGNS[foundSnap.ascendantSignIndex].name,
    munthaSignIndex,
    munthaSignName: SIGNS[munthaSignIndex].name,
    munthaHouseInMesha,
    munthaInSensitiveHouse,
    varsheshLord,
    varsheshHousePlaced,
    varsheshInDusthana,
    summaryEn: `Varshaphala Muntha falls in ${SIGNS[munthaSignIndex].name} (H${munthaHouseInMesha} of Mesha chart${munthaInSensitiveHouse ? ' — sensitive Mundane Tajika house' : ''}); Year Lord (Varshesh) ${varsheshLord} occupies H${varsheshHousePlaced}${varsheshInDusthana ? ' (6/8/12 Dusthana stress)' : ''}.`,
  };
}

export function computeGuruShaniSynodicStatus(snap: MediniMomentCalculation): GuruShaniSynodicStatus {
  const jup = snap.planets.find((p) => p.id === 'Jupiter')!;
  const sat = snap.planets.find((p) => p.id === 'Saturn')!;
  const separation = normalizeDeg(jup.siderealLongitude - sat.siderealLongitude);
  const progressPct = Number(((separation / 360) * 100).toFixed(1));
  const phaseKind = separation < 180 ? 'waxing_shukla' : 'waning_krishna';

  return {
    jupiterLon: jup.siderealLongitude,
    jupiterSign: jup.signName,
    saturnLon: sat.siderealLongitude,
    saturnSign: sat.signName,
    angularSeparationDeg: Number(separation.toFixed(2)),
    cycleProgressPct: progressPct,
    phaseKind,
    phaseLabelEn:
      phaseKind === 'waxing_shukla'
        ? 'Waxing Phase (Shukla Paksha · Post-Conjunction Expansion)'
        : 'Waning Phase (Krishna Paksha · Consolidation & Reset)',
    phaseLabelHi:
      phaseKind === 'waxing_shukla'
        ? 'शुक्ल पक्ष (विस्तार व निर्माण चरण)'
        : 'कृष्ण पक्ष (समेकन व पुनर्संतुलन चरण)',
    saturnRetrograde: sat.isRetrograde,
    jupiterRetrograde: jup.isRetrograde,
    lastConjunctionRef: 'Dec 2020 (Capricorn / Makara Great Conjunction)',
    nextMajorPhaseRef: separation < 180 ? 'Opposition (~180°) approaching next' : 'Next Conjunction Cycle building (~2040)',
  };
}

/**
 * Evaluates a live or custom-epoch sky chart across D1 + D9 Navamsa + Pancha-Tatva balance +
 * Samhita Panchanga Yogas + Security Houses (1,3,4,6,8) + Tajika Varsha/Muntha + Guru-Shani Cycle.
 */
export function evaluateLiveSkyTopicalDomains(params: {
  utcMs: number;
  countryId: string;
  settings: MediniSettings;
}): LiveTopicalSkyReport {
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === params.countryId) ?? MEDINI_COUNTRIES[0];
  const d = new Date(params.utcMs);
  const dateStr = d.toISOString().slice(0, 10);
  const timeStr = d.toISOString().slice(11, 19);
  const offsetMin = resolveUtcFromBirth(dateStr, timeStr, country.primaryTimezone).offsetMinutes;

  const snap = computeMediniSnapshot({
    utcMs: params.utcMs,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    utcOffsetMinutes: offsetMin,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });

  const d9Placements: D9PlanetPlacement[] = snap.planets.slice(0, 9).map((p) => ({
    bodyId: p.id,
    d1SignIndex: p.signIndex,
    d1SignName: p.signName,
    d1Dms: p.dms,
    d1House: p.houseNumber,
    nakshatraName: p.nakshatraName,
    pada: p.pada,
    isRetrograde: p.isRetrograde,
    dignity: getDignity(p.id, p.signIndex),
    d9SignIndex: getD9SignIndex(p.siderealLongitude),
    d9SignName: SIGNS[getD9SignIndex(p.siderealLongitude)].name,
    elementTatva: signElement(p.signIndex),
  }));

  // Detect D9 mutual Parivartana (e.g. Moon-Saturn or Mars-Mercury)
  const d9ParivartanaPairs: string[] = [];
  for (let i = 0; i < d9Placements.length; i++) {
    for (let j = i + 1; j < d9Placements.length; j++) {
      const a = d9Placements[i];
      const b = d9Placements[j];
      const aOwn = OWN_SIGNS[a.bodyId] ?? [];
      const bOwn = OWN_SIGNS[b.bodyId] ?? [];
      if (aOwn.includes(b.d9SignIndex) && bOwn.includes(a.d9SignIndex)) {
        d9ParivartanaPairs.push(`D9 Parivartana: ${a.bodyId} (in ${a.d9SignName}) ↔ ${b.bodyId} (in ${b.d9SignName})`);
      }
    }
  }

  const tatvaBalance: Record<'Agni' | 'Bhoomi' | 'Vayu' | 'Jala', number> = {
    Agni: 0,
    Bhoomi: 0,
    Vayu: 0,
    Jala: 0,
  };
  for (const dp of d9Placements) {
    if (dp.elementTatva.startsWith('Agni')) tatvaBalance.Agni++;
    else if (dp.elementTatva.startsWith('Bhoomi')) tatvaBalance.Bhoomi++;
    else if (dp.elementTatva.startsWith('Vayu')) tatvaBalance.Vayu++;
    else tatvaBalance.Jala++;
  }

  const sunLon = snap.planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 0;
  const moonBody = snap.planets.find((p) => p.id === 'Moon');
  const moonLon = moonBody?.siderealLongitude ?? 0;
  const nityaIdx = Math.floor(normalizeDeg(sunLon + moonLon) / (360 / 27)) % 27;
  const nityaYogaName = NITYA_YOGAS[nityaIdx];

  const localMs = params.utcMs + offsetMin * 60_000;
  const weekdayIndex = new Date(localMs).getUTCDay();
  const weekdayName = WEEKDAYS[weekdayIndex];

  const panchangAlerts = evaluatePanchangaAndNakshatraAlerts({
    weekdayIndex,
    moonNakIdx: moonBody?.nakshatraIndex ?? 0,
    nityaYogaName,
    snap,
  });

  const targetYear = d.getUTCFullYear();
  const varshaMuntha = evaluateNationalVarshaAndMuntha({
    countryId: country.countryId,
    targetYear,
    settings: params.settings,
  });
  const guruShani = computeGuruShaniSynodicStatus(snap);

  // Evaluate Security Houses (1,3,4,6,8) malefic clusters & Earthquake Bhoomi/Jala factors
  const malefics = new Set(['Mars', 'Saturn', 'Rahu', 'Ketu']);
  const securityMalefics = d9Placements.filter(
    (p) => malefics.has(p.bodyId) && [1, 3, 4, 6, 8].includes(p.d1House),
  );
  const marsPlace = d9Placements.find((p) => p.bodyId === 'Mars')!;
  const saturnPlace = d9Placements.find((p) => p.bodyId === 'Saturn')!;
  const mercuryPlace = d9Placements.find((p) => p.bodyId === 'Mercury')!;
  const sunPlace = d9Placements.find((p) => p.bodyId === 'Sun')!;

  const sunMarsRelHouse = ((marsPlace.d1SignIndex - sunPlace.d1SignIndex + 12) % 12) + 1;
  const marsSaturnSameSign = marsPlace.d1SignIndex === saturnPlace.d1SignIndex;

  const seismicSignals: string[] = [];
  if (mercuryPlace.dignity === 'Debilitated') {
    seismicSignals.push(`Earth indicator Mercury is Debilitated in ${mercuryPlace.d1SignName} (D1) — reduced Bhoomi stability.`);
  }
  if (mercuryPlace.d9SignIndex === 11) {
    seismicSignals.push(`Mercury is debilitated (Pisces) in Navamsa D9.`);
  }
  if (sunMarsRelHouse === 6 || sunMarsRelHouse === 8) {
    seismicSignals.push(`Sun & Mars stand in mutual 6/8 Shadashataka axis (${sunPlace.d1SignName} vs ${marsPlace.d1SignName}) — Agni stress.`);
  }
  if (d9ParivartanaPairs.length > 0) {
    seismicSignals.push(...d9ParivartanaPairs);
  }
  if (moonBody && getDignity('Moon', moonBody.signIndex) === 'Exalted') {
    seismicSignals.push('Moon is Exalted in Taurus — elevated Jala (water/tidal) Tatva strength.');
  }

  const securitySignals: string[] = [];
  if (securityMalefics.length > 0) {
    securitySignals.push(
      `Malefics in Samhita Security Houses (1,3,4,6,8): ${securityMalefics.map((m) => `${m.bodyId} in H${m.d1House}`).join(', ')}.`,
    );
  }
  if (marsSaturnSameSign) {
    securitySignals.push(`Mars–Saturn conjunction active in ${marsPlace.d1SignName}.`);
  }
  if (varshaMuntha?.munthaInSensitiveHouse) {
    securitySignals.push(`Muntha sits in sensitive H${varshaMuntha.munthaHouseInMesha} (${varshaMuntha.munthaSignName}).`);
  }

  const topicalDomains: TopicalDomainSignal[] = [
    {
      domainId: 'earthquake_seismic',
      titleEn: 'Earthquakes & Geophysical Hazards (Samhita + D9 Pancha-Tatva)',
      titleHi: 'भूकंप एवं प्राकृतिक आपदा संकेत (संहिता + नवमांश पंचतत्व)',
      vigilanceLevel: seismicSignals.length >= 2 ? 'Elevated Structural' : seismicSignals.length === 1 ? 'Moderate Watch' : 'Low / Quiet',
      activeSignals:
        seismicSignals.length > 0
          ? seismicSignals
          : ['No acute Mercury D1/D9 debilitation or 6/8 Agni triggers active at selected instant.'],
      d9AndTatvaNotes: [
        `Pancha-Tatva Count: Agni ${tatvaBalance.Agni}, Bhoomi ${tatvaBalance.Bhoomi}, Vayu ${tatvaBalance.Vayu}, Jala ${tatvaBalance.Jala}.`,
        ...panchangAlerts.map((a) => a.detailEn),
      ],
    },
    {
      domainId: 'war_conflict',
      titleEn: 'Security, Armed Tension & Infrastructure Houses (H1, H3, H4, H6, H8)',
      titleHi: 'सुरक्षा, संघर्ष एवं आधारभूत संरचना (भाव 1, 3, 4, 6, 8)',
      vigilanceLevel: securityMalefics.length >= 2 || marsSaturnSameSign ? 'Elevated Structural' : securitySignals.length > 0 ? 'Moderate Watch' : 'Low / Quiet',
      activeSignals:
        securitySignals.length > 0 ? securitySignals : ['No dense malefic clustering in H1/H3/H4/H6/H8 at selected instant.'],
      d9AndTatvaNotes: varshaMuntha ? [varshaMuntha.summaryEn] : [],
    },
    {
      domainId: 'governance_politics',
      titleEn: 'Governance, Parliament & Leadership (Sun, H10, Varshesh)',
      titleHi: 'शासन, संसद एवं नेतृत्व स्थिरता',
      vigilanceLevel: varshaMuntha?.varsheshInDusthana ? 'Moderate Watch' : 'Low / Quiet',
      activeSignals: [
        `Sun in ${sunPlace.d1SignName} (H${sunPlace.d1House}, ${sunPlace.nakshatraName}) · Moon in ${moonBody?.signName} (${moonBody?.nakshatraName}).`,
        ...(varshaMuntha ? [`Varshesh ${varshaMuntha.varsheshLord} in H${varshaMuntha.varsheshHousePlaced}.`] : []),
      ],
      d9AndTatvaNotes: [],
    },
    {
      domainId: 'economy_markets',
      titleEn: 'Economy, Grains, Metals & Guru–Shani Synodic Phase',
      titleHi: 'अर्थव्यवस्था, वस्तु बाज़ार व गुरु–शनि चक्र',
      vigilanceLevel: guruShani.saturnRetrograde ? 'Moderate Watch' : 'Low / Quiet',
      activeSignals: [
        `Guru–Shani Separation: ${guruShani.angularSeparationDeg}° (${guruShani.cycleProgressPct}% of 20-year cycle · ${guruShani.phaseLabelEn}).`,
        `Commodities Focus: Grains (Jupiter in ${guruShani.jupiterSign}) · Metals/Crude/Crops (Saturn in ${guruShani.saturnSign}${guruShani.saturnRetrograde ? ' Retrograde' : ''}).`,
      ],
      d9AndTatvaNotes: [],
    },
    {
      domainId: 'weather_health',
      titleEn: 'Weather Patterns & Public Health Baseline (Rahu/Ketu + Jala Tatva)',
      titleHi: 'मौसम व जन-स्वास्थ्य (राहु/केतु व जल तत्व)',
      vigilanceLevel: tatvaBalance.Jala >= 3 ? 'Moderate Watch' : 'Low / Quiet',
      activeSignals: [
        `Jala Tatva Strength: ${tatvaBalance.Jala}/9 Grahas in Watery Signs · Venus (${d9Placements.find((p) => p.bodyId === 'Venus')?.dignity}) & Jupiter (${d9Placements.find((p) => p.bodyId === 'Jupiter')?.dignity}).`,
      ],
      d9AndTatvaNotes: [],
    },
  ];

  const lagnaNak = NAKSHATRAS[Math.floor(snap.ascendantSidereal / (360 / 27)) % 27]?.name ?? 'N/A';

  return {
    timestampUtcIso: snap.provenance.eventUtcIso,
    countryId: country.countryId,
    countryNameEn: country.nameEn,
    weekdayName,
    nityaYogaName,
    lagnaSignName: snap.ascendantSignName,
    lagnaNakshatra: lagnaNak,
    d9Placements,
    d9ParivartanaPairs,
    tatvaBalance,
    panchangAlerts,
    varshaMuntha,
    guruShani,
    topicalDomains,
  };
}
