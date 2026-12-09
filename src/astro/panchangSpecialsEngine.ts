import { calculateChart } from './calculator';
import { NAKSHATRAS, SIGNS } from './constants';
import { computeSunriseSunsetForLocalDay } from './ephemeris';
import { computeAnnualHinduCalendar, getChoghadiyaForChart, type HinduCalendarEvent } from './panchangExtra';
import { formatLocalTimeFromUtc } from './time';
import type { CalcSettings } from './types';

export interface SpecialYogaStatus {
  id: 'guru_pushya' | 'ravi_pushya' | 'amrit_siddhi' | 'sarvartha_siddhi' | 'panchak' | 'bhadra';
  nameEn: string;
  nameHi: string;
  active: boolean;
  tone: 'auspicious' | 'caution' | 'neutral';
  detailEn: string;
  detailHi: string;
}

export interface DoGhatiSlot {
  index: number;
  nameEn: string;
  nameHi: string;
  startTime: string;
  endTime: string;
  isAuspicious: boolean;
}

export interface LagnaTableRow {
  signIndex: number;
  signName: string;
  lord: string;
  startTime: string;
  endTime: string;
  durationMin: number;
}

export interface RegionalCalendarMonthInfo {
  traditionId: 'hindi' | 'tamil' | 'telugu' | 'bengali' | 'kannada' | 'malayalam' | 'gujarati' | 'marathi';
  labelEn: string;
  labelHi: string;
  systemNoteEn: string;
  systemNoteHi: string;
  currentMonthEn: string;
  pravishteDay: number;
  solarSignEn: string;
}

export interface DailySpecialsReport {
  dateIso: string;
  brahmaMuhurat: { start: string; end: string };
  pravishteDay: number;
  solarSignEn: string;
  yogas: SpecialYogaStatus[];
  doGhatiSlots: DoGhatiSlot[];
  lagnaTable: LagnaTableRow[];
  tomorrowNallaNeram: Array<{ labelEn: string; labelHi: string; startTime: string; endTime: string }>;
  todayFasts: HinduCalendarEvent[];
}

// Classical weekday-nakshatra pairs (0=Sun..6=Sat, nakIdx 0=Ashwini..26=Revati)
const SARVARTHA_SIDDHI: Record<number, number[]> = {
  0: [0, 7, 11, 12, 18, 20, 25], // Sun: Ashwini, Pushya, U.Phalguni, Hasta, Mula, U.Ashadha, U.Bhadrapada
  1: [3, 4, 7, 16, 21], // Mon: Rohini, Mrigashira, Pushya, Anuradha, Shravana
  2: [0, 2, 8, 20], // Tue: Ashwini, Krittika, Ashlesha, U.Ashadha
  3: [2, 3, 4, 12, 16], // Wed: Krittika, Rohini, Mrigashira, Hasta, Anuradha
  4: [0, 6, 7, 16, 26], // Thu: Ashwini, Punarvasu, Pushya, Anuradha, Revati
  5: [0, 16, 21, 25, 26], // Fri: Ashwini, Anuradha, Shravana, U.Bhadrapada, Revati
  6: [3, 14, 16], // Sat: Rohini, Swati, Anuradha
};

const AMRIT_SIDDHI: Record<number, number[]> = {
  0: [12], // Sun + Hasta
  1: [4, 21], // Mon + Mrigashira / Shravana
  2: [0], // Tue + Ashwini
  3: [16], // Wed + Anuradha
  4: [7], // Thu + Pushya
  5: [26], // Fri + Revati
  6: [3], // Sat + Rohini
};

const PANCHAK_BY_WEEKDAY: Array<{ en: string; hi: string }> = [
  { en: 'Roga Panchak (health & rest caution)', hi: 'रोग पंचक (स्वास्थ्य व विश्राम सावधानी)' },
  { en: 'Raj Panchak (favourable for governance/property)', hi: 'राज पंचक (शासन व संपत्ति कार्यों हेतु शुभ)' },
  { en: 'Agni Panchak (fire, machinery & construction caution)', hi: 'अग्नि पंचक (अग्नि व निर्माण कार्य में सावधानी)' },
  { en: 'Mix / Mild Panchak (avoid south travel & roof laying)', hi: 'सामान्य पंचक (दक्षिण यात्रा व छत ढलाई वर्जित)' },
  { en: 'Mix / Mild Panchak (avoid south travel & roof laying)', hi: 'सामान्य पंचक (दक्षिण यात्रा व छत ढलाई वर्जित)' },
  { en: 'Chor Panchak (theft, finance & travel caution)', hi: 'चोर पंचक (धन, यात्रा व सुरक्षा सावधानी)' },
  { en: 'Mrityu Panchak (avoid risky or auspicious beginnings)', hi: 'मृत्यु पंचक (नए व जोखिम भरे कार्य वर्जित)' },
];

const TAMIL_MONTHS = ['Chithirai', 'Vaikasi', 'Aani', 'Aadi', 'Avani', 'Purattasi', 'Aippasi', 'Karthigai', 'Margazhi', 'Thai', 'Maasi', 'Panguni'];
const BENGALI_MONTHS = ['Boishakh', 'Joishtho', 'Asharh', 'Srabon', 'Bhadro', 'Ashwin', 'Kartik', 'Ogrohayon', 'Poush', 'Magh', 'Falgun', 'Choitro'];
const MALAYALAM_MONTHS = ['Medam', 'Edavam', 'Mithunam', 'Karkidakam', 'Chingam', 'Kanni', 'Thulam', 'Vrishchikam', 'Dhanu', 'Makaram', 'Kumbham', 'Meenam'];
const LUNAR_MONTHS_HI = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
const LUNAR_MONTHS_EN = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];

function addDaysIso(dateIso: string, delta: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

function fmtMinutes(baseUtcMs: number, offsetMinutes: number, addMinutes: number): string {
  return formatLocalTimeFromUtc(baseUtcMs + addMinutes * 60_000, offsetMinutes);
}

export function computeDailySpecials(params: {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  settings: CalcSettings;
}): DailySpecialsReport {
  const { dateIso, latitude, longitude, timezone, settings } = params;
  const noonChart = calculateChart(
    { id: 'sp-noon', name: 'Panchang', date: dateIso, time: '12:00:00', city: 'Selected', latitude, longitude, timezone },
    settings,
  );
  const [y, m, d] = dateIso.split('-').map(Number);
  const offsetMin = noonChart.input.utcOffsetMinutes ?? 330;
  const noonUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0) - offsetMin * 60_000;
  const sunTimes = computeSunriseSunsetForLocalDay(noonUtcMs, offsetMin, latitude, longitude);
  const sunriseMs = sunTimes.sunriseMs ?? Date.parse(`${dateIso}T06:00:00Z`) - offsetMin * 60_000;
  const sunsetMs = sunTimes.sunsetMs ?? sunriseMs + 12 * 3600_000;
  const dayLenMin = Math.max(480, Math.round((sunsetMs - sunriseMs) / 60_000));

  // Sunrise chart for accurate panchang elements
  const sunriseLocalTime = formatLocalTimeFromUtc(sunriseMs, offsetMin);
  const srChart = calculateChart(
    { id: 'sp-sr', name: 'Sunrise', date: dateIso, time: `${sunriseLocalTime}:00`.slice(0, 8), city: 'Selected', latitude, longitude, timezone },
    settings,
  );

  const sun = srChart.planets.find((p) => p.id === 'Sun')!;
  const moon = srChart.planets.find((p) => p.id === 'Moon')!;
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat

  // 1. Brahma Muhurat: 96 min to 48 min before sunrise
  const brahmaMuhurat = {
    start: fmtMinutes(sunriseMs, offsetMin, -96),
    end: fmtMinutes(sunriseMs, offsetMin, -48),
  };

  // 2. Pravishte / Gate (solar day of current sidereal solar sign, 1..32)
  const pravishteDay = Math.max(1, Math.min(32, Math.floor(sun.degreeInSign) + 1));
  const solarSignEn = sun.signName;

  // 3. Special Yogas + Panchak + Bhadra
  const nakIdx = moon.nakshatraIndex;
  const nakName = NAKSHATRAS[nakIdx]?.name ?? 'Ashwini';
  const isPushya = nakIdx === 7;
  const isGuruPushya = weekday === 4 && isPushya;
  const isRaviPushya = weekday === 0 && isPushya;
  const isAmritSiddhi = (AMRIT_SIDDHI[weekday] ?? []).includes(nakIdx);
  const isSarvarthaSiddhi = (SARVARTHA_SIDDHI[weekday] ?? []).includes(nakIdx);

  // Panchak: Moon in Dhanishta 3rd/4th pada (signIndex 10 Aquarius, deg >= 6°40') through Revati (signIndex 11 Pisces)
  const isPanchak = moon.signIndex === 11 || (moon.signIndex === 10 && moon.degreeInSign >= 6.6667);
  const panchakInfo = PANCHAK_BY_WEEKDAY[weekday];

  // Bhadra (Vishti Karana): check sunrise karana
  const diff = (moon.longitude - sun.longitude + 360) % 360;
  const karanaHalf = Math.floor(diff / 6); // 0..59
  // Vishti occurs at karanaHalf 7, 14, 21, 28, 35, 42, 49, 56
  const isBhadra = karanaHalf > 0 && karanaHalf < 57 && karanaHalf % 7 === 0;
  const bhadraVas =
    moon.signIndex === 3 || moon.signIndex === 4 || moon.signIndex === 10 || moon.signIndex === 11
      ? 'Prithvi (Earth — Most Caution)'
      : moon.signIndex === 0 || moon.signIndex === 1 || moon.signIndex === 2 || moon.signIndex === 7
        ? 'Swarga (Heaven — Mild)'
        : 'Patala (Nether — Moderate)';

  const yogas: SpecialYogaStatus[] = [
    {
      id: 'guru_pushya',
      nameEn: 'Guru Pushya Yoga',
      nameHi: 'गुरु पुष्य योग',
      active: isGuruPushya,
      tone: isGuruPushya ? 'auspicious' : 'neutral',
      detailEn: isGuruPushya ? 'Active today (Thursday + Pushya Nakshatra) — supreme for gold, property, study & business.' : `Inactive today (Moon in ${nakName}).`,
      detailHi: isGuruPushya ? 'आज सक्रिय (गुरुवार + पुष्य नक्षत्र) — स्वर्ण, संपत्ति, विद्या व व्यापार हेतु श्रेष्ठ।' : `आज नहीं (चंद्र ${nakName} में)।`,
    },
    {
      id: 'ravi_pushya',
      nameEn: 'Ravi Pushya Yoga',
      nameHi: 'रवि पुष्य योग',
      active: isRaviPushya,
      tone: isRaviPushya ? 'auspicious' : 'neutral',
      detailEn: isRaviPushya ? 'Active today (Sunday + Pushya Nakshatra) — auspicious for remedies, medicine & new ventures.' : `Inactive today (Moon in ${nakName}).`,
      detailHi: isRaviPushya ? 'आज सक्रिय (रविवार + पुष्य नक्षत्र) — औषधि, मंत्र सिद्धि व नए कार्य हेतु शुभ।' : `आज नहीं (चंद्र ${nakName} में)।`,
    },
    {
      id: 'amrit_siddhi',
      nameEn: 'Amrit Siddhi Yoga',
      nameHi: 'अमृत सिद्धि योग',
      active: isAmritSiddhi,
      tone: isAmritSiddhi ? 'auspicious' : 'neutral',
      detailEn: isAmritSiddhi ? `Active today (Weekday + ${nakName}) — multiplies success & longevity of undertakings.` : `Inactive today (${nakName}).`,
      detailHi: isAmritSiddhi ? `आज सक्रिय (वार + ${nakName}) — कार्य की सफलता और स्थायित्व को बढ़ाता है।` : `आज नहीं (${nakName})।`,
    },
    {
      id: 'sarvartha_siddhi',
      nameEn: 'Sarvartha Siddhi Yoga',
      nameHi: 'सर्वार्थ सिद्धि योग',
      active: isSarvarthaSiddhi,
      tone: isSarvarthaSiddhi ? 'auspicious' : 'neutral',
      detailEn: isSarvarthaSiddhi ? `Active today (Weekday + ${nakName}) — all-round auspicious yoga for new beginnings.` : `Inactive today (${nakName}).`,
      detailHi: isSarvarthaSiddhi ? `आज सक्रिय (वार + ${nakName}) — सभी शुभ कार्यों व नई शुरुआत के लिए उत्तम।` : `आज नहीं (${nakName})।`,
    },
    {
      id: 'panchak',
      nameEn: 'Panchak',
      nameHi: 'पंचक',
      active: isPanchak,
      tone: isPanchak ? 'caution' : 'neutral',
      detailEn: isPanchak ? `Active (${moon.signName}, ${nakName}) — ${panchakInfo.en}.` : `No Panchak today (Moon in ${moon.signName}).`,
      detailHi: isPanchak ? `आज पंचक सक्रिय (${moon.signName}, ${nakName}) — ${panchakInfo.hi}।` : `आज पंचक नहीं है (चंद्र ${moon.signName} में)।`,
    },
    {
      id: 'bhadra',
      nameEn: 'Bhadra (Vishti Karana)',
      nameHi: 'भद्रा (विष्टि करण)',
      active: isBhadra,
      tone: isBhadra ? 'caution' : 'neutral',
      detailEn: isBhadra ? `Active at sunrise — Residence: ${bhadraVas}. Avoid auspicious rituals during Vishti.` : 'No Bhadra at sunrise.',
      detailHi: isBhadra ? `सूर्योदय पर भद्रा सक्रिय — वास: ${bhadraVas}। शुभ मांगलिक कार्य टालें।` : 'सूर्योदय पर भद्रा नहीं है।',
    },
  ];

  // 4. Do Ghati Muhurat (15 daytime Muhurtas of 2 Ghatis = 1/15th of dinaman each)
  const slotMin = dayLenMin / 15;
  const muhurtaNames = [
    ['Rudra', 'रुद्र', false],
    ['Ahi', 'आहि', false],
    ['Mitra', 'मित्र', true],
    ['Pitri', 'पितृ', false],
    ['Vasu', 'वसु', true],
    ['Varaha', 'वराह', true],
    ['Vishvedeva', 'विश्वेदेव', true],
    ['Vidhi / Abhijit', 'विधि / अभिजीत', true],
    ['Satamukhi', 'शतमुखी', true],
    ['Puruhuta', 'पुरुहूत', false],
    ['Vahini', 'वाहिनी', false],
    ['Naktanakara', 'नक्तनकर', false],
    ['Varuna', 'वरुण', true],
    ['Aryaman', 'अर्यमन', true],
    ['Bhaga', 'भग', false],
  ] as const;

  const doGhatiSlots: DoGhatiSlot[] = muhurtaNames.map(([en, hi, good], idx) => ({
    index: idx + 1,
    nameEn: en,
    nameHi: hi,
    startTime: fmtMinutes(sunriseMs, offsetMin, Math.round(idx * slotMin)),
    endTime: fmtMinutes(sunriseMs, offsetMin, Math.round((idx + 1) * slotMin)),
    isAuspicious: good,
  }));

  // 5. Daily Lagna Table (12 Lagnas starting from sunrise)
  const lagnaTable: LagnaTableRow[] = [];
  let cursorMin = 0;
  let prevSign = srChart.ascendant.signIndex;
  let segStart = 0;
  for (let min = 15; min <= 1440; min += 15) {
    const tStr = fmtMinutes(sunriseMs, offsetMin, min);
    const probeDate = min + sunriseMs >= Date.parse(`${dateIso}T24:00:00Z`) - offsetMin * 60_000 ? addDaysIso(dateIso, 1) : dateIso;
    const ch = calculateChart(
      { id: `lg-${min}`, name: 'Lagna', date: probeDate, time: `${tStr}:00`.slice(0, 8), city: 'Selected', latitude, longitude, timezone },
      settings,
    );
    if (ch.ascendant.signIndex !== prevSign || min === 1440) {
      const sInfo = SIGNS[prevSign];
      lagnaTable.push({
        signIndex: prevSign,
        signName: sInfo.name,
        lord: sInfo.lord,
        startTime: fmtMinutes(sunriseMs, offsetMin, segStart),
        endTime: tStr,
        durationMin: min - segStart,
      });
      prevSign = ch.ascendant.signIndex;
      segStart = min;
    }
    cursorMin = min;
  }
  void cursorMin;

  // 6. Tomorrow's Nalla Neram (Gowri Panchangam good slots for tomorrow)
  const tomorrowIso = addDaysIso(dateIso, 1);
  const tomChart = calculateChart(
    { id: 'sp-tom', name: 'Tomorrow', date: tomorrowIso, time: '12:00:00', city: 'Selected', latitude, longitude, timezone },
    settings,
  );
  const tomMuhurta = getChoghadiyaForChart(tomChart);
  const tomorrowNallaNeram = tomMuhurta.dayGowri
    .filter((g) => g.quality === 'good')
    .slice(0, 4)
    .map((g) => ({
      labelEn: `Gowri ${g.nameEn} (Nalla Neram)`,
      labelHi: `गौरी ${g.nameHi} (शुभ समय)`,
      startTime: g.startTime,
      endTime: g.endTime,
    }));

  // 7. Today Fast
  const annual = computeAnnualHinduCalendar(y, settings.ayanamsa);
  const todayFasts = annual.filter((ev) => ev.date === dateIso);

  return {
    dateIso,
    brahmaMuhurat,
    pravishteDay,
    solarSignEn,
    yogas,
    doGhatiSlots,
    lagnaTable,
    tomorrowNallaNeram,
    todayFasts,
  };
}

export function getRegionalCalendarsSnapshot(dateIso: string, solarSignIndex: number, pravishteDay: number, lunarMonthIdx: number): RegionalCalendarMonthInfo[] {
  // Solar index 0=Aries -> Tamil Chithirai / Bengali Boishakh / Malayalam Medam
  const solarMonthFromAries = (solarSignIndex + 12) % 12;
  const lunarEn = LUNAR_MONTHS_EN[(lunarMonthIdx + 12) % 12];
  const lunarHi = LUNAR_MONTHS_HI[(lunarMonthIdx + 12) % 12];

  return [
    {
      traditionId: 'hindi',
      labelEn: 'Hindi / North Indian Calendar',
      labelHi: 'हिंदी / उत्तर भारतीय पंचांग',
      systemNoteEn: 'Purnimanta Lunar Month (ends on Purnima)',
      systemNoteHi: 'पूर्णिमांत चंद्र मास',
      currentMonthEn: `${lunarEn} (${lunarHi})`,
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'tamil',
      labelEn: 'Tamil Calendar',
      labelHi: 'तमिल पंचांगम',
      systemNoteEn: 'Solar Month (Sankranti-based)',
      systemNoteHi: 'सौर मास (संक्रांति आधारित)',
      currentMonthEn: TAMIL_MONTHS[solarMonthFromAries],
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'bengali',
      labelEn: 'Bengali Panjika',
      labelHi: 'बंगाली पंजिका',
      systemNoteEn: 'Solar Month (Sankranti-based)',
      systemNoteHi: 'सौर मास',
      currentMonthEn: BENGALI_MONTHS[solarMonthFromAries],
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'malayalam',
      labelEn: 'Malayalam Kolla Varsham',
      labelHi: 'मलयालम पंचांगम',
      systemNoteEn: 'Solar Month (Simha/Chingam start)',
      systemNoteHi: 'सौर मास (चिंगम प्रारंभ)',
      currentMonthEn: MALAYALAM_MONTHS[solarMonthFromAries],
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'telugu',
      labelEn: 'Telugu Panchangam',
      labelHi: 'तेलुगु पंचांगम',
      systemNoteEn: 'Amanta Lunar Month (Ugadi start)',
      systemNoteHi: 'अमांत चंद्र मास',
      currentMonthEn: lunarEn,
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'kannada',
      labelEn: 'Kannada Panchanga',
      labelHi: 'कन्नड़ पंचांग',
      systemNoteEn: 'Amanta Lunar Month (Ugadi start)',
      systemNoteHi: 'अमांत चंद्र मास',
      currentMonthEn: lunarEn,
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'gujarati',
      labelEn: 'Gujarati Vikram Samvat',
      labelHi: 'गुजराती पंचांग',
      systemNoteEn: 'Amanta Lunar Month (Kartika New Year)',
      systemNoteHi: 'अमांत चंद्र मास (कार्तिक नववर्ष)',
      currentMonthEn: lunarEn,
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
    {
      traditionId: 'marathi',
      labelEn: 'Marathi Panchang',
      labelHi: 'मराठी पंचांग',
      systemNoteEn: 'Amanta Lunar Month (Gudi Padwa start)',
      systemNoteHi: 'अमांत चंद्र मास (गुड़ी पड़वा प्रारंभ)',
      currentMonthEn: lunarEn,
      pravishteDay,
      solarSignEn: SIGNS[solarSignIndex].name,
    },
  ];
}
