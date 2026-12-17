import { calculateChart } from './calculator';
import { computeSunriseSunsetForLocalDay } from './ephemeris';
import { computeDailySpecials } from './panchangSpecialsEngine';
import { formatLocalTimeFromUtc } from './time';
import type { CalcSettings } from './types';

export interface JainPachchakkhanItem {
  id: string;
  nameEn: string;
  nameHi: string;
  ruleEn: string;
  ruleHi: string;
  timeStr: string;
}

export interface JainPachchakkhanReport {
  dateIso: string;
  sunriseStr: string;
  sunsetStr: string;
  dinamanaHours: string;
  tithiName: string;
  paksha: string;
  vowNoteEn: string;
  vowNoteHi: string;
  timings: JainPachchakkhanItem[];
}

export type PanchakaDoshaType = 'Panchaka Rahita (Shubh)' | 'Mrityu' | 'Agni' | 'Raja' | 'Chora' | 'Roga';

export interface PanchakaRahitaSlot {
  lagnaIndex: number; // 1..12
  signName: string;
  startTime: string;
  endTime: string;
  sumTotal: number;
  remainder: number; // 0..8
  panchakaType: PanchakaDoshaType;
  isAuspicious: boolean;
  meaningEn: string;
  meaningHi: string;
}

export interface PanchakaRahitaReport {
  dateIso: string;
  tithiNumber: number;
  tithiName: string;
  varaNumber: number;
  varaName: string;
  nakshatraNumber: number;
  nakshatraName: string;
  slots: PanchakaRahitaSlot[];
  shubhCount: number;
}

function getDinamanaText(durationMs: number): string {
  const totalMin = Math.max(0, Math.round(durationMs / 60_000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function computeJainPachchakkhanReport(params: {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  settings: CalcSettings;
}): JainPachchakkhanReport {
  const { dateIso, latitude, longitude, timezone, settings } = params;
  const noonChart = calculateChart(
    {
      id: 'jain-pachchakkhan',
      name: 'Jain Panchang',
      date: dateIso,
      time: '12:00:00',
      city: 'Selected',
      latitude,
      longitude,
      timezone,
    },
    settings
  );

  const offsetMin = noonChart.input.utcOffsetMinutes ?? noonChart.offsetMinutesUsed ?? 330;
  const [y, m, d] = dateIso.split('-').map(Number);
  const noonUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0) - offsetMin * 60_000;
  const sunTimes = computeSunriseSunsetForLocalDay(noonUtcMs, offsetMin, latitude, longitude);

  const sunriseMs = sunTimes.sunriseMs ?? Date.UTC(y, m - 1, d, 6, 0, 0) - offsetMin * 60_000;
  const sunsetMs = sunTimes.sunsetMs ?? sunriseMs + 12 * 3600_000;
  const dinamanaMs = Math.max(6 * 3600_000, sunsetMs - sunriseMs);

  const fmt = (ms: number) => formatLocalTimeFromUtc(ms, offsetMin);

  const timings: JainPachchakkhanItem[] = [
    {
      id: 'sunrise',
      nameEn: 'Jain Sunrise (Suryodaya)',
      nameHi: 'सूर्योदय (जैन सूर्योदय)',
      ruleEn: 'Daytime Pachchakkhan begins at clear solar disc rise',
      ruleHi: 'स्पष्ट सूर्योदय के साथ दिन के पच्चक्खाण नियम प्रारंभ',
      timeStr: fmt(sunriseMs),
    },
    {
      id: 'navkarshi',
      nameEn: 'Navkarshi (2 Ghatis)',
      nameHi: 'नवकारशी (सूर्योदय + 48 मिनट)',
      ruleEn: 'Sunrise + 48 minutes — earliest time for water/food after Navkar Mantra',
      ruleHi: 'सूर्योदय के 48 मिनट बाद (नवकार जाप पश्चात् प्रथम जल/आहार)',
      timeStr: fmt(sunriseMs + 48 * 60_000),
    },
    {
      id: 'porsi',
      nameEn: 'Porsi (1 Prahara)',
      nameHi: 'पोरसी (1 प्रहर / दिनमान का ¼)',
      ruleEn: 'Sunrise + ¼ Dinamana — end of Porsi vow period',
      ruleHi: 'सूर्योदय से ¼ दिनमान पूर्ण होने पर पोरसी पारणा समय',
      timeStr: fmt(sunriseMs + Math.round(dinamanaMs * 0.25)),
    },
    {
      id: 'sadhporsi',
      nameEn: 'Sadhporsi (1.5 Prahara)',
      nameHi: 'साढ़पोरसी (1½ प्रहर / दिनमान का ⅜)',
      ruleEn: 'Sunrise + ⅜ Dinamana — extended morning fasting vow',
      ruleHi: 'सूर्योदय से ⅜ दिनमान पूर्ण होने पर साढ़पोरसी समय',
      timeStr: fmt(sunriseMs + Math.round(dinamanaMs * 0.375)),
    },
    {
      id: 'purimaddha',
      nameEn: 'Purimaddha (Midday)',
      nameHi: 'पुरिमड्ढ (मध्याह्न / ½ दिनमान)',
      ruleEn: 'Sunrise + ½ Dinamana — Solar noon milestone for Ekasana / Ayambil',
      ruleHi: 'सूर्योदय से ठीक मध्य दिनमान (एकासना/आयंबिल मध्य बिंदु)',
      timeStr: fmt(sunriseMs + Math.round(dinamanaMs * 0.5)),
    },
    {
      id: 'avaddha',
      nameEn: 'Avaddha (3 Prahara)',
      nameHi: 'अवड्ढ (३ प्रहर / ¾ दिनमान)',
      ruleEn: 'Sunrise + ¾ Dinamana — late afternoon spiritual milestone',
      ruleHi: 'सूर्योदय से ¾ दिनमान (सायंकालीन संवर/स्वाध्याय समय)',
      timeStr: fmt(sunriseMs + Math.round(dinamanaMs * 0.75)),
    },
    {
      id: 'chauvihar_48',
      nameEn: 'Chauvihar Window (-48m)',
      nameHi: 'चौविहार पूर्व सीमा (सूर्यास्त से 48 मि. पूर्व)',
      ruleEn: '48 minutes before Sunset — recommended cutoff for Chauvihar (all food & water)',
      ruleHi: 'सूर्यास्त से 48 मिनट पूर्व (चौविहार त्याग हेतु आदर्श समय)',
      timeStr: fmt(sunsetMs - 48 * 60_000),
    },
    {
      id: 'sunset',
      nameEn: 'Chauvihar / Tivihar Sunset',
      nameHi: 'चौविहार / तिविहार सूर्यास्त सीमा',
      ruleEn: 'Exact Sunset cutoff — Ratri Bhojana Tyaga & Pratikramana starts',
      ruleHi: 'पूर्ण सूर्यास्त — रात्रि भोजन त्याग एवं प्रतिक्रमण समय',
      timeStr: fmt(sunsetMs),
    },
  ];

  const tithiNum = noonChart.panchang.tithi.number;
  const paksha = noonChart.panchang.tithi.paksha;
  const isParva = [8, 14, 15, 23, 29, 30].includes(tithiNum);
  const vowNoteEn = isParva
    ? `Parva Tithi (${paksha} ${noonChart.panchang.tithi.name}): Auspicious for Ashtami/Chaturdashi Posadh, Ekasana, Ayambil, and green-vegetable restraint.`
    : `Regular Tithi (${paksha} ${noonChart.panchang.tithi.name}): Standard Navkarshi, Ratri-Bhojan Tyaga & Pratikramana schedule applies.`;
  const vowNoteHi = isParva
    ? `पर्व तिथि (${paksha} ${noonChart.panchang.tithi.name}): अष्टमी/चतुर्दशी/पूर्णिमा पौषध, एकासना, आयंबिल व सचित्त हरी त्याग हेतु विशेष शुभ दिन।`
    : `तिथि (${paksha} ${noonChart.panchang.tithi.name}): नवकारशी, चौविहार/तिविहार व रात्रि भोजन त्याग हेतु नियमित सारणी लागू है।`;

  return {
    dateIso,
    sunriseStr: fmt(sunriseMs),
    sunsetStr: fmt(sunsetMs),
    dinamanaHours: getDinamanaText(dinamanaMs),
    tithiName: noonChart.panchang.tithi.name,
    paksha,
    vowNoteEn,
    vowNoteHi,
    timings,
  };
}

export function computePanchakaRahitaReport(params: {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  settings: CalcSettings;
}): PanchakaRahitaReport {
  const { dateIso, latitude, longitude, timezone, settings } = params;
  const noonChart = calculateChart(
    {
      id: 'panchaka-rahita',
      name: 'Panchaka Check',
      date: dateIso,
      time: '12:00:00',
      city: 'Selected',
      latitude,
      longitude,
      timezone,
    },
    settings
  );

  const specials = computeDailySpecials({
    dateIso,
    latitude,
    longitude,
    timezone,
    settings,
  });

  const [y, m, d] = dateIso.split('-').map(Number);
  const tithiNumber = noonChart.panchang.tithi.number; // 1..30
  const varaZero = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  const varaNumber = varaZero + 1; // 1=Sun..7=Sat
  const nakshatraNumber = noonChart.panchang.nakshatra.index + 1; // 1..27

  const slots: PanchakaRahitaSlot[] = specials.lagnaTable.map((lagna) => {
    const lagnaNum = lagna.signIndex + 1; // 1..12
    const sumTotal = tithiNumber + varaNumber + nakshatraNumber + lagnaNum;
    const remainder = sumTotal % 9;

    let panchakaType: PanchakaDoshaType = 'Panchaka Rahita (Shubh)';
    let isAuspicious = true;
    let meaningEn = 'Free of all 5 Panchakas — Auspicious Lagna window';
    let meaningHi = 'पंचक रहित (दोष-मुक्त) — सभी शुभ कार्यों हेतु उत्तम लग्न';

    if (remainder === 1) {
      panchakaType = 'Mrityu';
      isAuspicious = false;
      meaningEn = 'Mrityu Panchaka — avoid ceremonies, Griha Pravesh & risky tasks';
      meaningHi = 'मृत्यु पंचक — मांगलिक कार्य व गृह प्रवेश वर्जित';
    } else if (remainder === 2) {
      panchakaType = 'Agni';
      isAuspicious = false;
      meaningEn = 'Agni Panchaka — fire/machinery/kitchen setup caution';
      meaningHi = 'अग्नि पंचक — अग्नि, मशीनरी व निर्माण आरंभ में सावधानी';
    } else if (remainder === 4) {
      panchakaType = 'Raja';
      isAuspicious = false;
      meaningEn = 'Raja Panchaka — avoid official, legal or administrative launches';
      meaningHi = 'राज पंचक — राजकीय व प्रशासनिक कार्य टालें';
    } else if (remainder === 6) {
      panchakaType = 'Chora';
      isAuspicious = false;
      meaningEn = 'Chora Panchaka — avoid travel, treasure & vehicle purchase';
      meaningHi = 'चोर पंचक — यात्रा, धन संग्रह व वाहन क्रय वर्जित';
    } else if (remainder === 8) {
      panchakaType = 'Roga';
      isAuspicious = false;
      meaningEn = 'Roga Panchaka — avoid health interventions & stressful events';
      meaningHi = 'रोग पंचक — स्वास्थ्य व विश्राम पर ध्यान दें, शुभ आरंभ टालें';
    }

    return {
      lagnaIndex: lagnaNum,
      signName: lagna.signName,
      startTime: lagna.startTime,
      endTime: lagna.endTime,
      sumTotal,
      remainder,
      panchakaType,
      isAuspicious,
      meaningEn,
      meaningHi,
    };
  });

  return {
    dateIso,
    tithiNumber,
    tithiName: `${noonChart.panchang.tithi.paksha} ${noonChart.panchang.tithi.name}`,
    varaNumber,
    varaName: noonChart.panchang.vara.name,
    nakshatraNumber,
    nakshatraName: noonChart.panchang.nakshatra.name,
    slots,
    shubhCount: slots.filter((s) => s.isAuspicious).length,
  };
}

export interface HoraWindowRow {
  horaNumber: number; // 1..12
  period: 'day' | 'night';
  planetEn: string;
  planetHi: string;
  startTime: string;
  endTime: string;
  quality: 'Shubh' | 'Madhyam' | 'Ashubh';
  suitableEn: string;
  suitableHi: string;
}

export interface ShubhaHoraiAndAbhijitReport {
  dateIso: string;
  weekdayName: string;
  sunrise: string;
  sunset: string;
  abhijitStart: string;
  abhijitEnd: string;
  abhijitWednesdayCaution: boolean;
  brahmaMuhurat: string;
  vijayMuhurat: string;
  godhuliMuhurat: string;
  nishitaMuhurat: string;
  dayHoras: HoraWindowRow[];
  nightHoras: HoraWindowRow[];
}

const CHALDEAN_ORDER: Array<{
  en: string;
  hi: string;
  quality: 'Shubh' | 'Madhyam' | 'Ashubh';
  suitableEn: string;
  suitableHi: string;
}> = [
  { en: 'Sun', hi: 'सूर्य', quality: 'Madhyam', suitableEn: 'Government, authority & promotion requests', suitableHi: 'राजकीय कार्य, उच्चाधिकारी भेंट व पदोन्नति' },
  { en: 'Venus', hi: 'शुक्र', quality: 'Shubh', suitableEn: 'Marriage, jewellery, romance, arts & luxury', suitableHi: 'विवाह, आभूषण क्रय, कला, वस्त्र व मांगलिक कार्य' },
  { en: 'Mercury', hi: 'बुध', quality: 'Shubh', suitableEn: 'Business, accounts, study, writing & trade', suitableHi: 'व्यापार, लेखा-जोखा, शिक्षा, लेखन व निवेश' },
  { en: 'Moon', hi: 'चंद्र', quality: 'Shubh', suitableEn: 'Water, silver, travel, dairy & gentle starts', suitableHi: 'यात्रा, जल/चांदी कार्य, कृषि व सौम्य आरंभ' },
  { en: 'Saturn', hi: 'शनि', quality: 'Ashubh', suitableEn: 'Iron, real-estate repair, labor & discipline', suitableHi: 'लोहा, भूमि-सुधार, श्रम व अनुशासन कार्य (नए शुभ कार्य टालें)' },
  { en: 'Jupiter', hi: 'गुरु', quality: 'Shubh', suitableEn: 'Auspicious ceremonies, wisdom, puja & finance', suitableHi: 'धर्म, पूजा, विवाह, शिक्षा व दीर्घकालिक धन कार्य' },
  { en: 'Mars', hi: 'मंगल', quality: 'Ashubh', suitableEn: 'Courage, defence, sports & debt clearance', suitableHi: 'साहस, भूमि-निर्माण, ऋण चुकता (मांगलिक आरंभ टालें)' },
];

const WEEKDAY_CHALDEAN_IDX = [0, 3, 6, 2, 5, 1, 4]; // Sun=0, Mon=3, Tue=6, Wed=2, Thu=5, Fri=1, Sat=4

export function computeShubhaHoraiAndAbhijit(params: {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  settings: CalcSettings;
}): ShubhaHoraiAndAbhijitReport {
  const { dateIso, latitude, longitude, timezone, settings } = params;
  const noonChart = calculateChart(
    {
      id: 'horai-abhijit',
      name: 'Horai Abhijit',
      date: dateIso,
      time: '12:00:00',
      city: 'Selected',
      latitude,
      longitude,
      timezone,
    },
    settings
  );

  const offsetMin = noonChart.input.utcOffsetMinutes ?? noonChart.offsetMinutesUsed ?? 330;
  const [y, m, d] = dateIso.split('-').map(Number);
  const noonUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0) - offsetMin * 60_000;
  const sunToday = computeSunriseSunsetForLocalDay(noonUtcMs, offsetMin, latitude, longitude);
  const sunTomorrow = computeSunriseSunsetForLocalDay(noonUtcMs + 86_400_000, offsetMin, latitude, longitude);

  const srMs = sunToday.sunriseMs ?? Date.UTC(y, m - 1, d, 6, 0, 0) - offsetMin * 60_000;
  const ssMs = sunToday.sunsetMs ?? srMs + 12 * 3600_000;
  const nextSrMs = sunTomorrow.sunriseMs ?? srMs + 24 * 3600_000;

  const dayDur = Math.max(6 * 3600_000, ssMs - srMs);
  const nightDur = Math.max(6 * 3600_000, nextSrMs - ssMs);

  const fmt = (ms: number) => formatLocalTimeFromUtc(ms, offsetMin);

  const abhijitStartMs = srMs + (7 / 15) * dayDur;
  const abhijitEndMs = srMs + (8 / 15) * dayDur;
  const vijayStartMs = srMs + (10 / 15) * dayDur;
  const vijayEndMs = srMs + (11 / 15) * dayDur;

  const wdIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  const startChaldean = WEEKDAY_CHALDEAN_IDX[wdIdx] ?? 0;

  const dayHoras: HoraWindowRow[] = Array.from({ length: 12 }, (_, i) => {
    const p = CHALDEAN_ORDER[(startChaldean + i) % 7];
    return {
      horaNumber: i + 1,
      period: 'day',
      planetEn: p.en,
      planetHi: p.hi,
      startTime: fmt(srMs + (i / 12) * dayDur),
      endTime: fmt(srMs + ((i + 1) / 12) * dayDur),
      quality: p.quality,
      suitableEn: p.suitableEn,
      suitableHi: p.suitableHi,
    };
  });

  const nightHoras: HoraWindowRow[] = Array.from({ length: 12 }, (_, i) => {
    const p = CHALDEAN_ORDER[(startChaldean + 12 + i) % 7];
    return {
      horaNumber: i + 1,
      period: 'night',
      planetEn: p.en,
      planetHi: p.hi,
      startTime: fmt(ssMs + (i / 12) * nightDur),
      endTime: fmt(ssMs + ((i + 1) / 12) * nightDur),
      quality: p.quality,
      suitableEn: p.suitableEn,
      suitableHi: p.suitableHi,
    };
  });

  const nishitaMidMs = ssMs + nightDur * 0.5;

  return {
    dateIso,
    weekdayName: noonChart.panchang.vara.name,
    sunrise: fmt(srMs),
    sunset: fmt(ssMs),
    abhijitStart: fmt(abhijitStartMs),
    abhijitEnd: fmt(abhijitEndMs),
    abhijitWednesdayCaution: wdIdx === 3,
    brahmaMuhurat: `${fmt(srMs - 96 * 60_000)} – ${fmt(srMs - 48 * 60_000)}`,
    vijayMuhurat: `${fmt(vijayStartMs)} – ${fmt(vijayEndMs)}`,
    godhuliMuhurat: `${fmt(ssMs - 12 * 60_000)} – ${fmt(ssMs + 12 * 60_000)}`,
    nishitaMuhurat: `${fmt(nishitaMidMs - 24 * 60_000)} – ${fmt(nishitaMidMs + 24 * 60_000)}`,
    dayHoras,
    nightHoras,
  };
}

