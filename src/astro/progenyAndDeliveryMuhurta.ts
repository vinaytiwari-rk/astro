import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SIGNS } from './constants';
import { computeAscendantAndMcTropical, computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { ChartData } from './types';
import { getDivisionalSignIndex } from './vargas';

export type ConceptionGenderPreference = 'any' | 'boy' | 'girl';

export interface ConceptionMuhurtaWindow {
  dateIso: string;
  startTimeLocal: string;
  endTimeLocal: string;
  weekday: string;
  nakshatra: string;
  tithiNumber: number;
  tithiPaksha: 'Shukla' | 'Krishna';
  lagnaSign: string;
  d9Sign: string;
  score: number;
  wifeTaraGood: boolean | null;
  husbandTaraGood: boolean | null;
  matchedRulesEn: string[];
  matchedRulesHi: string[];
}

export interface ConceptionMuhurtaReport {
  preference: ConceptionGenderPreference;
  beejaSphutaSign: string | null;
  kshetraSphutaSign: string | null;
  windows: ConceptionMuhurtaWindow[];
  disclaimerEn: string;
  disclaimerHi: string;
}

export interface DeliveryMuhurtaWindow {
  dateIso: string;
  startTimeLocal: string;
  endTimeLocal: string;
  weekday: string;
  infantLagna: string;
  infantMoonSign: string;
  infantNakshatra: string;
  tithiNumber: number;
  score: number;
  motherTaraGood: boolean | null;
  fatherTaraGood: boolean | null;
  matchedRulesEn: string[];
  matchedRulesHi: string[];
}

export interface DeliveryMuhurtaReport {
  pregnancyMonth: 7 | 8 | 9;
  scanWindowLabelEn: string;
  scanWindowLabelHi: string;
  windows: DeliveryMuhurtaWindow[];
  disclaimerEn: string;
  disclaimerHi: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const GOOD_TARA = new Set([1, 3, 5, 7, 8]); // Sampat, Kshema, Sadhana, Mitra, Parama Mitra
const GOOD_CHANDRA = new Set([1, 3, 6, 7, 10, 11]);
const AUSPICIOUS_CONCEPTION_NAKS = new Set([3, 4, 7, 11, 12, 14, 16, 21, 22, 23, 25, 26]); // Rohini, Mrigashira, Pushya, U.Phalguni, Hasta, Swati, Anuradha, U.Ashadha, Shravana, Dhanishta, U.Bhadrapada, Revati
const MALE_NAKS = new Set([0, 6, 7, 16, 21, 24, 25]);
const FEMALE_NAKS = new Set([3, 4, 10, 11, 12, 13, 14, 26]);

function checkParentTaraChandra(
  parentChart: ChartData | null | undefined,
  moonNakIdx: number,
  moonSignIdx: number,
): { taraGood: boolean; chandraGood: boolean } | null {
  if (!parentChart) return null;
  const pMoon = parentChart.planets.find((p) => p.id === 'Moon');
  if (!pMoon) return null;
  const taraOff = ((moonNakIdx - pMoon.nakshatraIndex + 27) % 27) % 9;
  const chandraH = ((moonSignIdx - pMoon.signIndex + 12) % 12) + 1;
  return {
    taraGood: GOOD_TARA.has(taraOff),
    chandraGood: GOOD_CHANDRA.has(chandraH),
  };
}

function getSkySnapshotAtMs(
  utcMs: number,
  lat: number,
  lon: number,
  ayanMode: ChartData['settings']['ayanamsa'],
  horaMode: ChartData['settings']['horaMode'],
) {
  const astroTime = Astronomy.MakeTime(new Date(utcMs));
  const ayan = computeAyanamsaDeg(astroTime, ayanMode);
  const { asc } = computeAscendantAndMcTropical(astroTime, lat, lon);
  const ascSid = normalizeDeg(asc - ayan);
  const ascSignIdx = Math.floor(ascSid / 30) % 12;
  const d9SignIdx = getDivisionalSignIndex(ascSid, 'D9', horaMode);

  const sunSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, astroTime, true)).elon - ayan);
  const moonSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, astroTime, true)).elon - ayan);
  const jupSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Jupiter, astroTime, true)).elon - ayan);
  const venSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Venus, astroTime, true)).elon - ayan);
  const marsSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mars, astroTime, true)).elon - ayan);
  const satSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Saturn, astroTime, true)).elon - ayan);

  const elong = normalizeDeg(moonSid - sunSid);
  const tithiNum = Math.floor(elong / 12) + 1;
  const tithiPaksha: 'Shukla' | 'Krishna' = tithiNum <= 15 ? 'Shukla' : 'Krishna';
  const moonNakIdx = Math.floor(moonSid / (360 / 27)) % 27;
  const moonSignIdx = Math.floor(moonSid / 30) % 12;

  const houseOf = (sidLon: number) => (((Math.floor(sidLon / 30) % 12) - ascSignIdx + 12) % 12) + 1;

  return {
    ascSignIdx,
    d9SignIdx,
    tithiNum,
    tithiPaksha,
    moonNakIdx,
    moonSignIdx,
    jupHouse: houseOf(jupSid),
    venHouse: houseOf(venSid),
    moonHouse: houseOf(moonSid),
    marsHouse: houseOf(marsSid),
    satHouse: houseOf(satSid),
  };
}

export function computeConceptionMuhurta(
  husbandChart: ChartData | null | undefined,
  wifeChart: ChartData | null | undefined,
  preference: ConceptionGenderPreference = 'any',
  startDateIso: string = new Date().toISOString().slice(0, 10),
  scanDays: number = 45,
): ConceptionMuhurtaReport {
  const refChart = wifeChart ?? husbandChart;
  if (!refChart) {
    return {
      preference,
      beejaSphutaSign: null,
      kshetraSphutaSign: null,
      windows: [],
      disclaimerEn: 'Traditional Vedic Garbhadhana Muhurta for cultural/educational planning only; not medical advice.',
      disclaimerHi: 'यह केवल पारंपरिक वैदिक गर्भाधान मुहूर्त मार्गदर्शन है; चिकित्सीय सलाह नहीं है।',
    };
  }

  let beejaSphutaSign: string | null = null;
  if (husbandChart) {
    const hSun = husbandChart.planets.find((p) => p.id === 'Sun')!.longitude;
    const hVen = husbandChart.planets.find((p) => p.id === 'Venus')!.longitude;
    const hJup = husbandChart.planets.find((p) => p.id === 'Jupiter')!.longitude;
    beejaSphutaSign = SIGNS[Math.floor(normalizeDeg(hSun + hVen + hJup) / 30) % 12].name;
  }

  let kshetraSphutaSign: string | null = null;
  if (wifeChart) {
    const wMoon = wifeChart.planets.find((p) => p.id === 'Moon')!.longitude;
    const wMars = wifeChart.planets.find((p) => p.id === 'Mars')!.longitude;
    const wJup = wifeChart.planets.find((p) => p.id === 'Jupiter')!.longitude;
    kshetraSphutaSign = SIGNS[Math.floor(normalizeDeg(wMoon + wMars + wJup) / 30) % 12].name;
  }

  const startMs = Date.parse(`${startDateIso}T00:00:00.000Z`) - refChart.offsetMinutesUsed * 60_000;
  const slotsLocalHours = [5.0, 20.5, 21.5, 22.5, 23.5];
  const totalDays = Math.min(90, Math.max(14, scanDays));
  const windows: ConceptionMuhurtaWindow[] = [];

  for (let d = 0; d < totalDays; d += 1) {
    for (const hr of slotsLocalHours) {
      const tMs = startMs + d * 86_400_000 + hr * 3600_000;
      const snap = getSkySnapshotAtMs(
        tMs,
        refChart.input.latitude,
        refChart.input.longitude,
        refChart.settings.ayanamsa,
        refChart.settings.horaMode,
      );

      // Avoid Amavasya (30), Rikta Tithis (4,9,14,19,24,29), and Panchaka
      const bhadraFree = ![4, 8, 11, 14, 18, 22, 25, 29, 30].includes(snap.tithiNum);
      const panchakaFree = ![22, 23, 24, 25, 26].includes(snap.moonNakIdx);
      if (!bhadraFree || !panchakaFree) continue;

      const wifeTC = checkParentTaraChandra(wifeChart, snap.moonNakIdx, snap.moonSignIdx);
      const husbTC = checkParentTaraChandra(husbandChart, snap.moonNakIdx, snap.moonSignIdx);

      const loc = new Date(tMs + refChart.offsetMinutesUsed * 60_000);
      const dayIdx = loc.getUTCDay();
      const weekday = WEEKDAYS[dayIdx];

      let score = 45;
      const rulesEn: string[] = [];
      const rulesHi: string[] = [];

      if (AUSPICIOUS_CONCEPTION_NAKS.has(snap.moonNakIdx)) {
        score += 12;
        rulesEn.push(`Auspicious Nakshatra (${NAKSHATRAS[snap.moonNakIdx].name})`);
        rulesHi.push(`शुभ नक्षत्र (${NAKSHATRAS[snap.moonNakIdx].name})`);
      }
      if (wifeTC?.taraGood) {
        score += 12;
        rulesEn.push('Wife Tarabala ✓');
        rulesHi.push('पत्नी ताराबल ✓');
      }
      if (wifeTC?.chandraGood) {
        score += 8;
        rulesEn.push('Wife Chandrabala ✓');
        rulesHi.push('पत्नी चंद्रबल ✓');
      }
      if (husbTC?.taraGood) {
        score += 10;
        rulesEn.push('Husband Tarabala ✓');
        rulesHi.push('पति ताराबल ✓');
      }
      if ([1, 4, 5, 7, 9, 10].includes(snap.jupHouse)) {
        score += 8;
        rulesEn.push(`Jupiter in H${snap.jupHouse}`);
        rulesHi.push(`गुरु भाव ${snap.jupHouse}`);
      }
      if (![1, 8].includes(snap.marsHouse) && ![1, 8].includes(snap.satHouse)) {
        score += 6;
      }

      // Gender-specific classical Garbhadhana scoring
      const isOddLagna = snap.ascSignIdx % 2 === 0; // Aries(0)=1st(Odd)
      const isOddD9 = snap.d9SignIdx % 2 === 0;
      const isOddTithi = snap.tithiNum % 2 === 1;

      if (preference === 'boy') {
        if (isOddLagna) { score += 9; rulesEn.push(`Odd Lagna (${SIGNS[snap.ascSignIdx].name})`); rulesHi.push(`विषम लग्न (${SIGNS[snap.ascSignIdx].name})`); }
        if (isOddD9) { score += 6; rulesEn.push('Odd D-9'); rulesHi.push('विषम नवांश'); }
        if (isOddTithi) { score += 5; rulesEn.push('Odd Tithi'); rulesHi.push('विषम तिथि'); }
        if ([0, 2, 4].includes(dayIdx)) { score += 5; rulesEn.push(`${weekday} (Putra-day)`); rulesHi.push(`${weekday} शुभ`); }
        if (MALE_NAKS.has(snap.moonNakIdx)) { score += 5; }
      } else if (preference === 'girl') {
        if (!isOddLagna) { score += 9; rulesEn.push(`Even Lagna (${SIGNS[snap.ascSignIdx].name})`); rulesHi.push(`सम लग्न (${SIGNS[snap.ascSignIdx].name})`); }
        if (!isOddD9) { score += 6; rulesEn.push('Even D-9'); rulesHi.push('सम नवांश'); }
        if (!isOddTithi) { score += 5; rulesEn.push('Even Tithi'); rulesHi.push('सम तिथि'); }
        if ([1, 3, 5].includes(dayIdx)) { score += 5; rulesEn.push(`${weekday} (Kanya-day)`); rulesHi.push(`${weekday} शुभ`); }
        if (FEMALE_NAKS.has(snap.moonNakIdx)) { score += 5; }
      } else {
        if (snap.tithiPaksha === 'Shukla') {
          score += 6;
          rulesEn.push('Shukla Paksha');
          rulesHi.push('शुक्ल पक्ष');
        }
      }

      if (score >= 72) {
        const pad = (n: number) => String(n).padStart(2, '0');
        const dateIso = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())}`;
        const h1 = Math.floor(hr);
        const m1 = Math.round((hr - h1) * 60);
        const h2 = Math.floor(hr + 1);
        windows.push({
          dateIso,
          startTimeLocal: `${pad(h1)}:${pad(m1)}`,
          endTimeLocal: `${pad(h2 % 24)}:${pad(m1)}`,
          weekday,
          nakshatra: NAKSHATRAS[snap.moonNakIdx].name,
          tithiNumber: snap.tithiNum,
          tithiPaksha: snap.tithiPaksha,
          lagnaSign: SIGNS[snap.ascSignIdx].name,
          d9Sign: SIGNS[snap.d9SignIdx].name,
          score: Math.min(98, Math.round(score)),
          wifeTaraGood: wifeTC?.taraGood ?? null,
          husbandTaraGood: husbTC?.taraGood ?? null,
          matchedRulesEn: rulesEn,
          matchedRulesHi: rulesHi,
        });
      }
    }
  }

  windows.sort((a, b) => b.score - a.score || a.dateIso.localeCompare(b.dateIso));
  return {
    preference,
    beejaSphutaSign,
    kshetraSphutaSign,
    windows: windows.slice(0, 12),
    disclaimerEn: 'Traditional Vedic Garbhadhana Muhurta for cultural/educational planning only; not medical advice.',
    disclaimerHi: 'यह केवल पारंपरिक वैदिक गर्भाधान मुहूर्त मार्गदर्शन है; चिकित्सीय सलाह नहीं है।',
  };
}

export function computeDeliveryMuhurta(
  fatherChart: ChartData | null | undefined,
  motherChart: ChartData | null | undefined,
  pregnancyMonth: 7 | 8 | 9 = 9,
  baseDateIso: string = new Date().toISOString().slice(0, 10),
): DeliveryMuhurtaReport {
  const refChart = motherChart ?? fatherChart;
  if (!refChart) {
    return {
      pregnancyMonth,
      scanWindowLabelEn: 'No parent chart selected',
      scanWindowLabelHi: 'माता या पिता की कुंडली चुनें',
      windows: [],
      disclaimerEn: 'Medical safety and your obstetrician’s clinical guidance always take absolute priority over Muhurta timing.',
      disclaimerHi: 'प्रसव में चिकित्सक की सलाह और माता-शिशु की स्वास्थ्य सुरक्षा सर्वोपरि है।',
    };
  }

  // Offset scan window based on running pregnancy month to target full-term Month 9
  const offsetStartDays = pregnancyMonth === 9 ? 0 : pregnancyMonth === 8 ? 25 : 55;
  const spanDays = 30;
  const baseMs = Date.parse(`${baseDateIso}T00:00:00.000Z`) - refChart.offsetMinutesUsed * 60_000 + offsetStartDays * 86_400_000;

  const endDate = new Date(baseMs + spanDays * 86_400_000).toISOString().slice(0, 10);
  const startDate = new Date(baseMs).toISOString().slice(0, 10);

  const slotsLocalHours = [7.5, 9.0, 10.5, 12.0, 14.5, 16.5];
  const windows: DeliveryMuhurtaWindow[] = [];

  for (let d = 0; d < spanDays; d += 1) {
    for (const hr of slotsLocalHours) {
      const tMs = baseMs + d * 86_400_000 + hr * 3600_000;
      const snap = getSkySnapshotAtMs(
        tMs,
        refChart.input.latitude,
        refChart.input.longitude,
        refChart.settings.ayanamsa,
        refChart.settings.horaMode,
      );

      const bhadraFree = ![4, 8, 11, 14, 18, 22, 25, 29, 30].includes(snap.tithiNum);
      const panchakaFree = ![22, 23, 24, 25, 26].includes(snap.moonNakIdx);
      if (!bhadraFree || !panchakaFree) continue;

      const motherTC = checkParentTaraChandra(motherChart, snap.moonNakIdx, snap.moonSignIdx);
      const fatherTC = checkParentTaraChandra(fatherChart, snap.moonNakIdx, snap.moonSignIdx);

      const loc = new Date(tMs + refChart.offsetMinutesUsed * 60_000);
      const dayIdx = loc.getUTCDay();
      const weekday = WEEKDAYS[dayIdx];

      let score = 46;
      const rulesEn: string[] = [];
      const rulesHi: string[] = [];

      if ([1, 4, 5, 7, 9, 10].includes(snap.jupHouse)) {
        score += 12;
        rulesEn.push(`Jupiter Kendra/Trikona (H${snap.jupHouse})`);
        rulesHi.push(`शिशु कुंडली में गुरु केंद्र/त्रिकोण (H${snap.jupHouse})`);
      }
      if ([1, 4, 5, 7, 9, 10].includes(snap.venHouse)) {
        score += 8;
        rulesEn.push(`Venus H${snap.venHouse}`);
        rulesHi.push(`शुक्र H${snap.venHouse}`);
      }
      if (![6, 8, 12].includes(snap.moonHouse)) {
        score += 10;
        rulesEn.push(`Strong Infant Moon (H${snap.moonHouse})`);
        rulesHi.push(`बलवान चंद्र (H${snap.moonHouse})`);
      }
      if (snap.satHouse !== 1 && snap.satHouse !== 8 && snap.marsHouse !== 8) {
        score += 8;
        rulesEn.push('Clean Lagna & 8th House');
        rulesHi.push('शुद्ध लग्न व अष्टम भाव');
      }
      if (motherTC?.taraGood) {
        score += 10;
        rulesEn.push('Mother Tarabala ✓');
        rulesHi.push('माता ताराबल ✓');
      }
      if (fatherTC?.taraGood) {
        score += 6;
        rulesEn.push('Father Tarabala ✓');
        rulesHi.push('पिता ताराबल ✓');
      }
      if (hr === 12.0 && dayIdx !== 3) {
        score += 6;
        rulesEn.push('Abhijit Muhurta');
        rulesHi.push('अभिजीत मुहूर्त');
      }

      if (score >= 74) {
        const pad = (n: number) => String(n).padStart(2, '0');
        const dateIso = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())}`;
        const h1 = Math.floor(hr);
        const m1 = Math.round((hr - h1) * 60);
        const h2 = Math.floor(hr + 1);
        windows.push({
          dateIso,
          startTimeLocal: `${pad(h1)}:${pad(m1)}`,
          endTimeLocal: `${pad(h2)}:${pad(m1)}`,
          weekday,
          infantLagna: SIGNS[snap.ascSignIdx].name,
          infantMoonSign: SIGNS[snap.moonSignIdx].name,
          infantNakshatra: NAKSHATRAS[snap.moonNakIdx].name,
          tithiNumber: snap.tithiNum,
          score: Math.min(98, Math.round(score)),
          motherTaraGood: motherTC?.taraGood ?? null,
          fatherTaraGood: fatherTC?.taraGood ?? null,
          matchedRulesEn: rulesEn,
          matchedRulesHi: rulesHi,
        });
      }
    }
  }

  windows.sort((a, b) => b.score - a.score || a.dateIso.localeCompare(b.dateIso));
  return {
    pregnancyMonth,
    scanWindowLabelEn: `Month ${pregnancyMonth} running → Full-term delivery window (${startDate} to ${endDate})`,
    scanWindowLabelHi: `गर्भावस्था माह ${pregnancyMonth} → प्रसव मुहूर्त अवधि (${startDate} से ${endDate})`,
    windows: windows.slice(0, 12),
    disclaimerEn: 'Medical safety and your obstetrician’s clinical guidance always take absolute priority over Muhurta timing.',
    disclaimerHi: 'प्रसव में चिकित्सक की सलाह और माता-शिशु की स्वास्थ्य सुरक्षा सर्वोपरि है।',
  };
}
