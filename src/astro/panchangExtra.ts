import * as Astronomy from 'astronomy-engine';
import { SIGNS } from './constants';
import { computeAyanamsaDeg, computeSunriseSunsetForLocalDay } from './ephemeris';
import { formatLocalTimeFromUtc, normalizeDeg } from './time';
import type { AyanamsaId, ChartData } from './types';

export interface ChoghadiyaSlot {
  index: number;
  period: 'day' | 'night';
  nameEn: string;
  nameHi: string;
  rulerEn: string;
  rulerHi: string;
  quality: 'best' | 'good' | 'neutral' | 'avoid';
  qualityLabelEn: string;
  qualityLabelHi: string;
  startTime: string;
  endTime: string;
  purposeEn: string;
  purposeHi: string;
}

export interface GowriSlot {
  index: number;
  period: 'day' | 'night';
  nameEn: string;
  nameHi: string;
  quality: 'good' | 'neutral' | 'avoid';
  startTime: string;
  endTime: string;
}

export interface DailyMuhurtaSuite {
  date: string;
  sunrise: string;
  sunset: string;
  dayChoghadiya: ChoghadiyaSlot[];
  nightChoghadiya: ChoghadiyaSlot[];
  dayGowri: GowriSlot[];
  nightGowri: GowriSlot[];
}

export interface HinduCalendarEvent {
  date: string;
  category: 'festival' | 'ekadashi' | 'pradosham' | 'sankashti' | 'purnima_amavasya' | 'sankranti';
  nameEn: string;
  nameHi: string;
  tithiNoteEn: string;
  tithiNoteHi: string;
}

interface ChogDef {
  nameEn: string;
  nameHi: string;
  rulerEn: string;
  rulerHi: string;
  quality: 'best' | 'good' | 'neutral' | 'avoid';
  qualityLabelEn: string;
  qualityLabelHi: string;
  purposeEn: string;
  purposeHi: string;
}

const CHOGHADIYA_DEFS: ChogDef[] = [
  {
    nameEn: 'Udveg',
    nameHi: 'उद्वेग',
    rulerEn: 'Sun',
    rulerHi: 'सूर्य',
    quality: 'avoid',
    qualityLabelEn: 'Inauspicious',
    qualityLabelHi: 'अशुभ (सरकारी कार्य हेतु सामान्य)',
    purposeEn: 'Avoid new starts; suitable only for government tasks.',
    purposeHi: 'नए शुभ कार्य टालें; केवल राजकीय/सरकारी कार्यों में ठीक।',
  },
  {
    nameEn: 'Chal',
    nameHi: 'चर (चंचल)',
    rulerEn: 'Venus',
    rulerHi: 'शुक्र',
    quality: 'neutral',
    qualityLabelEn: 'Good for Travel',
    qualityLabelHi: 'यात्रा एवं गतिशील कार्यों हेतु शुभ',
    purposeEn: 'Ideal for travel, transit, vehicle starts, and movement.',
    purposeHi: 'यात्रा, वाहन संचालन एवं भ्रमण कार्यों हेतु अनुकूल।',
  },
  {
    nameEn: 'Labh',
    nameHi: 'लाभ',
    rulerEn: 'Mercury',
    rulerHi: 'बुध',
    quality: 'good',
    qualityLabelEn: 'Beneficial',
    qualityLabelHi: 'शुभ एवं लाभप्रद',
    purposeEn: 'Great for commerce, learning, accounting, and business.',
    purposeHi: 'व्यापार, लेखा-जोखा, विद्या एवं लाभ-निवेश के लिए उत्तम।',
  },
  {
    nameEn: 'Amrit',
    nameHi: 'अमृत',
    rulerEn: 'Moon',
    rulerHi: 'चंद्र',
    quality: 'best',
    qualityLabelEn: 'Most Auspicious',
    qualityLabelHi: 'सर्वोत्तम शुभ',
    purposeEn: 'Nectar period — ideal for all sacred, marriage, and vital acts.',
    purposeHi: 'अमृततुल्य समय — समस्त मांगलिक व महत्वपूर्ण कार्यों हेतु श्रेष्ठतम।',
  },
  {
    nameEn: 'Kaal',
    nameHi: 'काल',
    rulerEn: 'Saturn',
    rulerHi: 'शनि',
    quality: 'avoid',
    qualityLabelEn: 'Inauspicious',
    qualityLabelHi: 'त्याज्य / अशुभ',
    purposeEn: 'Avoid new ventures; only suitable for discipline/wealth protection.',
    purposeHi: 'शुभ प्रारंभ वर्जित; केवल नियमित श्रम या संरक्षण कार्य करें।',
  },
  {
    nameEn: 'Shubh',
    nameHi: 'शुभ',
    rulerEn: 'Jupiter',
    rulerHi: 'गुरु',
    quality: 'good',
    qualityLabelEn: 'Auspicious',
    qualityLabelHi: 'शुभ एवं धर्मप्रद',
    purposeEn: 'Highly supportive for ceremonies, vows, signing agreements.',
    purposeHi: 'संस्कार, अनुबंध, पूजा-पाठ व शुभ संकल्पों के लिए श्रेष्ठ।',
  },
  {
    nameEn: 'Rog',
    nameHi: 'रोग',
    rulerEn: 'Mars',
    rulerHi: 'मंगल',
    quality: 'avoid',
    qualityLabelEn: 'Inauspicious',
    qualityLabelHi: 'अशुभ',
    purposeEn: 'Avoid auspicious rituals; only for competition/medical war.',
    purposeHi: 'शुभ मांगलिक कार्य टालें; विवाद/प्रतिस्पर्धा शमन हेतु उपयुक्त।',
  },
];

// Weekday starting Choghadiya index (Sun..Sat)
const DAY_START_IDX = [0, 3, 6, 2, 5, 1, 4];

const GOWRI_CYCLE: Array<{ nameEn: string; nameHi: string; quality: 'good' | 'neutral' | 'avoid' }> = [
  { nameEn: 'Uthi (Average)', nameHi: 'उथी (सामान्य)', quality: 'neutral' },
  { nameEn: 'Amirtham (Best)', nameHi: 'अमृतम (श्रेष्ठतम)', quality: 'good' },
  { nameEn: 'Rogam', nameHi: 'रोगम (अशुभ)', quality: 'avoid' },
  { nameEn: 'Laabham (Benefic)', nameHi: 'लाभम (शुभ)', quality: 'good' },
  { nameEn: 'Dhanam (Wealth)', nameHi: 'धनम (शुभ)', quality: 'good' },
  { nameEn: 'Sugam (Happiness)', nameHi: 'सुखम (शुभ)', quality: 'good' },
  { nameEn: 'Soram', nameHi: 'शोरम (अशुभ)', quality: 'avoid' },
  { nameEn: 'Visham', nameHi: 'विषम (अशुभ)', quality: 'avoid' },
];

export function computeDailyChoghadiyaAndGowri(
  dateStr: string,
  latitude: number,
  longitude: number,
  offsetMinutes: number
): DailyMuhurtaSuite {
  const [yr, mo, dy] = dateStr.split('-').map((x) => parseInt(x, 10));
  const noonUtcMs = Date.UTC(yr, mo - 1, dy, 12, 0, 0) - offsetMinutes * 60_000;
  const sunTimes = computeSunriseSunsetForLocalDay(noonUtcMs, offsetMinutes, latitude, longitude);

  const localMidnightMs = Date.UTC(yr, mo - 1, dy, 0, 0, 0) - offsetMinutes * 60_000;
  const srMs = sunTimes.vedicSunriseMs ?? sunTimes.sunriseMs ?? localMidnightMs + 6 * 3600_000;
  const ssMs = sunTimes.vedicSunsetMs ?? sunTimes.sunsetMs ?? srMs + 12 * 3600_000;
  const nSrMs = sunTimes.nextSunriseMs ?? srMs + 24 * 3600_000;

  const weekday = new Date(srMs + offsetMinutes * 60_000).getUTCDay();
  const dayStart = DAY_START_IDX[weekday] ?? 0;
  const nightStart = (dayStart + 5) % 7;

  const daySlotMs = (ssMs - srMs) / 8;
  const nightSlotMs = (nSrMs - ssMs) / 8;

  const dayChoghadiya: ChoghadiyaSlot[] = Array.from({ length: 8 }, (_, i) => {
    const def = CHOGHADIYA_DEFS[(dayStart + i) % 7];
    const t0 = srMs + i * daySlotMs;
    const t1 = t0 + daySlotMs;
    return {
      index: i + 1,
      period: 'day',
      ...def,
      startTime: formatLocalTimeFromUtc(t0, offsetMinutes, false),
      endTime: formatLocalTimeFromUtc(t1, offsetMinutes, false),
    };
  });

  const nightChoghadiya: ChoghadiyaSlot[] = Array.from({ length: 8 }, (_, i) => {
    const def = CHOGHADIYA_DEFS[(nightStart + i * 5) % 7];
    const t0 = ssMs + i * nightSlotMs;
    const t1 = t0 + nightSlotMs;
    return {
      index: i + 1,
      period: 'night',
      ...def,
      startTime: formatLocalTimeFromUtc(t0, offsetMinutes, false),
      endTime: formatLocalTimeFromUtc(t1, offsetMinutes, false),
    };
  });

  const dayGowri: GowriSlot[] = Array.from({ length: 8 }, (_, i) => {
    const g = GOWRI_CYCLE[(weekday + i) % 8];
    const t0 = srMs + i * daySlotMs;
    const t1 = t0 + daySlotMs;
    return {
      index: i + 1,
      period: 'day',
      ...g,
      startTime: formatLocalTimeFromUtc(t0, offsetMinutes, false),
      endTime: formatLocalTimeFromUtc(t1, offsetMinutes, false),
    };
  });

  const nightGowri: GowriSlot[] = Array.from({ length: 8 }, (_, i) => {
    const g = GOWRI_CYCLE[(weekday + 4 + i) % 8];
    const t0 = ssMs + i * nightSlotMs;
    const t1 = t0 + nightSlotMs;
    return {
      index: i + 1,
      period: 'night',
      ...g,
      startTime: formatLocalTimeFromUtc(t0, offsetMinutes, false),
      endTime: formatLocalTimeFromUtc(t1, offsetMinutes, false),
    };
  });

  return {
    date: dateStr,
    sunrise: formatLocalTimeFromUtc(srMs, offsetMinutes, false),
    sunset: formatLocalTimeFromUtc(ssMs, offsetMinutes, false),
    dayChoghadiya,
    nightChoghadiya,
    dayGowri,
    nightGowri,
  };
}

const SANKRANTI_NAMES: Array<{ signIdx: number; en: string; hi: string }> = [
  { signIdx: 9, en: 'Makar Sankranti (Pongal / Uttarayana)', hi: 'मकर संक्रांति (पोंगल / उत्तरायण)' },
  { signIdx: 10, en: 'Kumbha Sankranti', hi: 'कुंभ संक्रांति' },
  { signIdx: 11, en: 'Meena Sankranti', hi: 'मीन संक्रांति' },
  { signIdx: 0, en: 'Mesha Sankranti (Baisakhi / Vishu)', hi: 'मेष संक्रांति (बैसाखी / हिंदू सौर नववर्ष)' },
  { signIdx: 1, en: 'Vrishabha Sankranti', hi: 'वृषभ संक्रांति' },
  { signIdx: 2, en: 'Mithuna Sankranti (Raja Parba)', hi: 'मिथुन संक्रांति' },
  { signIdx: 3, en: 'Karka Sankranti (Dakshinayana)', hi: 'कर्क संक्रांति (दक्षिणायन आरंभ)' },
  { signIdx: 4, en: 'Simha Sankranti', hi: 'सिंह संक्रांति' },
  { signIdx: 5, en: 'Kanya Sankranti (Vishwakarma Puja)', hi: 'कन्या संक्रांति (विश्वकर्मा पूजा)' },
  { signIdx: 6, en: 'Tula Sankranti', hi: 'तुला संक्रांति' },
  { signIdx: 7, en: 'Vrishchika Sankranti', hi: 'वृश्चिक संक्रांति' },
  { signIdx: 8, en: 'Dhanu Sankranti (Dhanurmas)', hi: 'धनु संक्रांति' },
];

const SIGN_NAMES_HI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन',
];

const AMANTA_MONTH_NAMES = [
  { en: 'Chaitra', hi: 'चैत्र' },
  { en: 'Vaishakha', hi: 'वैशाख' },
  { en: 'Jyeshtha', hi: 'ज्येष्ठ' },
  { en: 'Ashadha', hi: 'आषाढ़' },
  { en: 'Shravana', hi: 'श्रावण' },
  { en: 'Bhadrapada', hi: 'भाद्रपद' },
  { en: 'Ashwin', hi: 'आश्विन' },
  { en: 'Kartika', hi: 'कार्तिक' },
  { en: 'Margashirsha', hi: 'मार्गशीर्ष' },
  { en: 'Pausha', hi: 'पौष' },
  { en: 'Magha', hi: 'माघ' },
  { en: 'Phalguna', hi: 'फाल्गुन' },
];

const EKADASHI_NAMES: Record<number, { shuklaEn: string; shuklaHi: string; krishnaEn: string; krishnaHi: string }> = {
  0: { shuklaEn: 'Kamada Ekadashi', shuklaHi: 'कामदा एकादशी', krishnaEn: 'Varuthini / Papmochani Ekadashi', krishnaHi: 'वरूथिनी एकादशी' },
  1: { shuklaEn: 'Mohini Ekadashi', shuklaHi: 'मोहिनी एकादशी', krishnaEn: 'Apara Ekadashi', krishnaHi: 'अपरा एकादशी' },
  2: { shuklaEn: 'Nirjala Ekadashi', shuklaHi: 'निर्जला एकादशी', krishnaEn: 'Yogini Ekadashi', krishnaHi: 'योगिनी एकादशी' },
  3: { shuklaEn: 'Devshayani Ekadashi', shuklaHi: 'देवशयनी एकादशी', krishnaEn: 'Kamika Ekadashi', krishnaHi: 'कामिका एकादशी' },
  4: { shuklaEn: 'Shravana Putrada Ekadashi', shuklaHi: 'श्रावण पुत्रदा एकादशी', krishnaEn: 'Aja Ekadashi', krishnaHi: 'अजा एकादशी' },
  5: { shuklaEn: 'Parsva / Parivartini Ekadashi', shuklaHi: 'परिवर्तिनी एकादशी', krishnaEn: 'Indira Ekadashi', krishnaHi: 'इंदिरा एकादशी' },
  6: { shuklaEn: 'Papankusha Ekadashi', shuklaHi: 'पापांकुशा एकादशी', krishnaEn: 'Rama Ekadashi', krishnaHi: 'रमा एकादशी' },
  7: { shuklaEn: 'Devutthana Ekadashi (Prabodhini)', shuklaHi: 'देवउठनी / प्रबोधिनी एकादशी', krishnaEn: 'Utpanna Ekadashi', krishnaHi: 'उत्पन्ना एकादशी' },
  8: { shuklaEn: 'Mokshada Ekadashi (Gita Jayanti)', shuklaHi: 'मोक्षदा एकादशी (गीता जयंती)', krishnaEn: 'Saphala Ekadashi', krishnaHi: 'सफला एकादशी' },
  9: { shuklaEn: 'Pausha Putrada Ekadashi', shuklaHi: 'पौष पुत्रदा एकादशी', krishnaEn: 'Shattila Ekadashi', krishnaHi: 'षटतिला एकादशी' },
  10: { shuklaEn: 'Jaya Ekadashi', shuklaHi: 'जया एकादशी', krishnaEn: 'Vijaya Ekadashi', krishnaHi: 'विजया एकादशी' },
  11: { shuklaEn: 'Amalaki Ekadashi', shuklaHi: 'आमलकी एकादशी', krishnaEn: 'Papmochani Ekadashi', krishnaHi: 'पापमोचनी एकादशी' },
};

type FestivalKaal = 'udaya' | 'madhyahna' | 'aparahna' | 'rakhi' | 'pradosh' | 'nishita' | 'moonrise';

function formatLocalYmd(ms: number, offsetMinutes: number): string {
  const d = new Date(ms + offsetMinutes * 60_000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function addDaysYmd(ymd: string, delta: number): string {
  const ms = Date.parse(`${ymd}T12:00:00Z`) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

function siderealSunDeg(ms: number, ayanamsa: AyanamsaId): number {
  const t = new Astronomy.AstroTime(new Date(ms));
  return normalizeDeg(Astronomy.SunPosition(t).elon - computeAyanamsaDeg(t, ayanamsa));
}

function elongDegAt(ms: number, ayanamsa: AyanamsaId): number {
  const t = new Astronomy.AstroTime(new Date(ms));
  const ay = computeAyanamsaDeg(t, ayanamsa);
  return normalizeDeg(
    normalizeDeg(Astronomy.EclipticGeoMoon(t).lon - ay) - normalizeDeg(Astronomy.SunPosition(t).elon - ay)
  );
}

function overlapMs(a0: number, a1: number, b0: number, b1: number): number {
  return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
}

function bisectCrossing(
  lo: number,
  hi: number,
  fn: (ms: number) => number,
  targetFn: (ms: number) => boolean
): number {
  let a = lo;
  let b = hi;
  for (let i = 0; i < 18; i++) {
    const mid = (a + b) / 2;
    void fn(mid);
    if (targetFn(mid)) b = mid;
    else a = mid;
  }
  return b;
}

/**
 * Astronomically computes all 12 Sankrantis (Sunset-aware Drik rule),
 * Ekadashis, Purnimas, Amavasyas, and 30+ major Hindu Festivals (with Adhika Masa detection
 * and exact Dharma-Shastra Kaal resolution: Udaya, Madhyahna, Aparahna, Pradosh, Nishita, Moonrise).
 */
export function computeAnnualHinduCalendar(
  year: number,
  ayanamsa: AyanamsaId,
  offsetMinutes = 330,
  latitude = 28.6139,
  longitude = 77.209
): HinduCalendarEvent[] {
  const events: HinduCalendarEvent[] = [];
  const marginStart = Date.UTC(year - 1, 10, 15, 0, 0, 0);
  const marginEnd = Date.UTC(year + 1, 1, 15, 0, 0, 0);
  const yearStartStr = `${year}-01-01`;
  const yearEndStr = `${year}-12-31`;

  const dayCache = new Map<
    string,
    {
      sr: number;
      ss: number;
      nextSr: number;
      mr: number;
      mrMs: number | null;
      madhyahnaStart: number;
      madhyahnaEnd: number;
      aparahnaStart: number;
      aparahnaEnd: number;
      pradoshStart: number;
      pradoshEnd: number;
      nishitaStart: number;
      nishitaEnd: number;
    }
  >();

  const getDayWin = (ymd: string) => {
    const cached = dayCache.get(ymd);
    if (cached) return cached;
    const [yr, mo, dy] = ymd.split('-').map((n) => parseInt(n, 10));
    const noonUtc = Date.UTC(yr, mo - 1, dy, 12, 0, 0) - offsetMinutes * 60_000;
    const midUtc = Date.UTC(yr, mo - 1, dy, 0, 0, 0) - offsetMinutes * 60_000;
    const st = computeSunriseSunsetForLocalDay(noonUtc, offsetMinutes, latitude, longitude);
    const sr = st.sunriseMs ?? midUtc + 6 * 3600_000;
    const ss = st.sunsetMs ?? sr + 12 * 3600_000;
    const nextSr = st.nextSunriseMs ?? sr + 24 * 3600_000;
    const daySpan = ss - sr;
    const nightSpan = nextSr - ss;
    const nishitaMid = ss + nightSpan * 0.5;
    const win = {
      sr,
      ss,
      nextSr,
      mr: st.moonriseMs ?? ss + 2.5 * 3600_000,
      mrMs: st.moonriseMs,
      madhyahnaStart: sr + daySpan * 0.4,
      madhyahnaEnd: sr + daySpan * 0.6,
      aparahnaStart: sr + daySpan * 0.6,
      aparahnaEnd: ss,
      pradoshStart: ss,
      pradoshEnd: ss + 144 * 60_000,
      nishitaStart: nishitaMid - 28 * 60_000,
      nishitaEnd: nishitaMid + 28 * 60_000,
    };
    dayCache.set(ymd, win);
    return win;
  };

  // 1. Exact Solar Sankrantis (ingress instants bisecting sign transitions)
  const sankrantis: Array<{ ms: number; signIdx: number }> = [];
  let prevSign = Math.floor(siderealSunDeg(marginStart, ayanamsa) / 30) % 12;
  for (let ms = marginStart + 86_400_000; ms <= marginEnd; ms += 86_400_000) {
    const curSign = Math.floor(siderealSunDeg(ms, ayanamsa) / 30) % 12;
    if (curSign !== prevSign) {
      const exactMs = bisectCrossing(
        ms - 86_400_000,
        ms,
        (x) => Math.floor(siderealSunDeg(x, ayanamsa) / 30) % 12,
        (x) => (Math.floor(siderealSunDeg(x, ayanamsa) / 30) % 12) !== prevSign
      );
      sankrantis.push({ ms: exactMs, signIdx: curSign });
    }
    prevSign = curSign;
  }

  for (const sk of sankrantis) {
    const rawYmd = formatLocalYmd(sk.ms, offsetMinutes);
    const w = getDayWin(rawYmd);
    // Drik rule: if Sankranti occurs after local Sunset, Punya Kaal observation moves to next Sunrise day
    const obsYmd = sk.ms <= w.ss ? rawYmd : addDaysYmd(rawYmd, 1);
    if (obsYmd >= yearStartStr && obsYmd <= yearEndStr) {
      const meta = SANKRANTI_NAMES.find((x) => x.signIdx === sk.signIdx);
      const timeStr = formatLocalTimeFromUtc(sk.ms, offsetMinutes, false);
      events.push({
        date: obsYmd,
        category: 'sankranti',
        nameEn: meta ? meta.en : `${SIGNS[sk.signIdx].name} Sankranti`,
        nameHi: meta ? meta.hi : `${SIGN_NAMES_HI[sk.signIdx]} संक्रांति`,
        tithiNoteEn: `Sun enters ${SIGNS[sk.signIdx].name} (${timeStr})`,
        tithiNoteHi: `सूर्य ${SIGN_NAMES_HI[sk.signIdx]} प्रवेश (${timeStr})`,
      });
      if (sk.signIdx === 9) {
        const lohriYmd = `${year}-01-13`;
        events.push({
          date: lohriYmd,
          category: 'festival',
          nameEn: 'Lohri (Winter Harvest Eve)',
          nameHi: 'लोहड़ी पर्व',
          tithiNoteEn: 'Eve before Uttarayana / Makar',
          tithiNoteHi: 'मकर संक्रांति पूर्व संध्या',
        });
      }
    }
  }

  // 2. Exact Synodic Lunar Months via Astronomy.SearchMoonPhase(0)
  const newMoons: number[] = [];
  let cursor = marginStart;
  while (cursor < marginEnd) {
    const nm = Astronomy.SearchMoonPhase(0, new Date(cursor), 35);
    if (!nm) break;
    const ms = nm.date.getTime();
    if (ms > marginEnd) break;
    newMoons.push(ms);
    cursor = ms + 2 * 86_400_000;
  }

  // Resolve Tithi window date according to Dharma-Shastra Kaal
  const pickFestivalDay = (tStart: number, tEnd: number, kaal: FestivalKaal): string => {
    const y0 = formatLocalYmd(tStart, offsetMinutes);
    const y1 = formatLocalYmd(tEnd, offsetMinutes);
    const days: string[] = [];
    let cur = y0;
    for (let i = 0; i < 4; i++) {
      days.push(cur);
      if (cur >= y1) break;
      cur = addDaysYmd(cur, 1);
    }

    if (kaal === 'udaya') {
      for (const d of days) {
        const w = getDayWin(d);
        if (w.sr >= tStart && w.sr < tEnd) return d;
      }
      // Kshaya Tithi (skipped Sunrise — starts after d0 SR and ends before d1 SR): observe on d0
      return days[0];
    }

    if (kaal === 'rakhi') {
      const bhadraEnd = (tStart + tEnd) / 2;
      const w0 = getDayWin(days[0]);
      if ((w0.aparahnaStart + w0.aparahnaEnd) / 2 > bhadraEnd && tEnd >= w0.aparahnaStart) {
        return days[0];
      }
      if (days.length > 1) {
        const w1 = getDayWin(days[1]);
        // Aparahna on day0 had Bhadra -> if Day1 sunrise still has >= 3 Muhurtas (144m) of Purnima, observe on Day1
        if (w1.sr >= tStart && tEnd - w1.sr >= 144 * 60_000) return days[1];
      }
      return days[0];
    }

    let bestDay = days[0];
    let bestScore = -1;
    for (const d of days) {
      const w = getDayWin(d);
      let s = 0;
      if (kaal === 'madhyahna') s = overlapMs(w.madhyahnaStart, w.madhyahnaEnd, tStart, tEnd);
      else if (kaal === 'aparahna') s = overlapMs(w.aparahnaStart, w.aparahnaEnd, tStart, tEnd);
      else if (kaal === 'pradosh') s = overlapMs(w.pradoshStart, w.pradoshEnd, tStart, tEnd);
      else if (kaal === 'nishita') s = overlapMs(w.nishitaStart, w.nishitaEnd, tStart, tEnd);
      else if (kaal === 'moonrise') s = w.mrMs !== null && w.mrMs >= tStart && w.mrMs < tEnd ? 1 : 0;

      if (s > bestScore) {
        bestScore = s;
        bestDay = d;
      }
    }
    if (bestScore <= 0 && kaal === 'moonrise') {
      for (const d of days) {
        const w = getDayWin(d);
        if (overlapMs(w.ss, w.ss + 5 * 3600_000, tStart, tEnd) > 0) return d;
      }
    }
    return bestDay;
  };

  const pushIfInYear = (ev: HinduCalendarEvent) => {
    if (ev.date >= yearStartStr && ev.date <= yearEndStr) events.push(ev);
  };

  const seenFestKeys = new Set<string>();

  for (let mIdx = 0; mIdx < newMoons.length - 1; mIdx++) {
    const nm0 = newMoons[mIdx];
    const nm1 = newMoons[mIdx + 1];
    // Quick prune months totally outside the target year (+/- 5 days)
    if (nm1 < Date.UTC(year, 0, 1) - 10 * 86_400_000 || nm0 > Date.UTC(year, 11, 31) + 10 * 86_400_000) {
      continue;
    }

    const sankInMonth = sankrantis.filter((s) => s.ms > nm0 && s.ms <= nm1);
    const isAdhika = sankInMonth.length === 0;
    const amantaIdx = isAdhika
      ? (Math.floor(siderealSunDeg(nm0, ayanamsa) / 30) + 1) % 12
      : sankInMonth[0].signIdx;
    const monthMeta = AMANTA_MONTH_NAMES[amantaIdx];

    // Step across [nm0 .. nm1] in 3h steps & bisect exact Tithi 1..30 windows
    const tithiWindows: Array<{ tithi: number; start: number; end: number }> = [];
    const stepMs = 3 * 3600_000;
    let curT = 1;
    let curStart = nm0;
    let scanMs = nm0 + stepMs;

    while (scanMs <= nm1 - 600_000) {
      const el = elongDegAt(scanMs, ayanamsa);
      const tNow = (Math.floor(el / 12) % 30) + 1;
      if (tNow !== curT && !(curT === 30 && tNow === 1)) {
        // Compute exact crossover instant
        const targetEl = curT * 12;
        const endExact = bisectCrossing(
          scanMs - stepMs,
          scanMs,
          (x) => elongDegAt(x, ayanamsa),
          (x) => {
            const e = elongDegAt(x, ayanamsa);
            return e >= targetEl || (curT === 30 && e < 30);
          }
        );
        tithiWindows.push({ tithi: curT, start: curStart, end: endExact });
        curT = tNow;
        curStart = endExact;
      }
      scanMs += stepMs;
    }
    tithiWindows.push({ tithi: curT, start: curStart, end: nm1 });

    // Emit Ekadashi, Purnima, Amavasya, and Major Festivals from exact Tithi windows
    for (const tw of tithiWindows) {
      const t = tw.tithi; // 1..30
      const endTimeNote = `${formatLocalTimeFromUtc(tw.end, offsetMinutes, false)} (${formatLocalYmd(tw.end, offsetMinutes).slice(8, 10)}/${formatLocalYmd(tw.end, offsetMinutes).slice(5, 7)})`;

      if (t === 11 || t === 26) {
        const d = pickFestivalDay(tw.start, tw.end, 'udaya');
        const ekMeta = EKADASHI_NAMES[amantaIdx];
        const prefixEn = isAdhika ? (t === 11 ? 'Padmini Adhika' : 'Parama Adhika') : t === 11 ? ekMeta.shuklaEn : ekMeta.krishnaEn;
        const prefixHi = isAdhika ? (t === 11 ? 'पद्मिनी (अधिक) एकादशी' : 'परमा (अधिक) एकादशी') : t === 11 ? ekMeta.shuklaHi : ekMeta.krishnaHi;
        pushIfInYear({
          date: d,
          category: 'ekadashi',
          nameEn: `${prefixEn} Ekadashi`.replace('Ekadashi Ekadashi', 'Ekadashi'),
          nameHi: prefixHi,
          tithiNoteEn: `${monthMeta.en}${isAdhika ? ' (Adhika)' : ''} ${t === 11 ? 'Shukla' : 'Krishna'} 11 · ends ${endTimeNote}`,
          tithiNoteHi: `${isAdhika ? 'अधिक ' : ''}${monthMeta.hi} ${t === 11 ? 'शुक्ल' : 'कृष्ण'} एकादशी`,
        });
      }

      if (t === 13 || t === 28) {
        const d = pickFestivalDay(tw.start, tw.end, 'pradosh');
        const pakshaEn = t === 13 ? 'Shukla' : 'Krishna';
        const pakshaHi = t === 13 ? 'शुक्ल' : 'कृष्ण';
        pushIfInYear({
          date: d,
          category: 'pradosham',
          nameEn: `${monthMeta.en}${isAdhika ? ' (Adhika)' : ''} ${pakshaEn} Pradosham`,
          nameHi: `${isAdhika ? 'अधिक ' : ''}${monthMeta.hi} ${pakshaHi} प्रदोष व्रत`,
          tithiNoteEn: `${pakshaEn} Trayodashi (Pradosh Kaal) · ends ${endTimeNote}`,
          tithiNoteHi: `${pakshaHi} त्रयोदशी (प्रदोष काल) · समाप्त ${endTimeNote}`,
        });
      }

      if (t === 19) {
        const d = pickFestivalDay(tw.start, tw.end, 'moonrise');
        const dedupeKey = `sankashti-${d}`;
        if (!seenFestKeys.has(dedupeKey)) {
          seenFestKeys.add(dedupeKey);
          const dw = getDayWin(d);
          const hasExactMoonriseMatch = dw.mrMs !== null && dw.mrMs >= tw.start && dw.mrMs < tw.end;
          const moonriseLabelEn = dw.mrMs !== null
            ? `Moonrise ${formatLocalTimeFromUtc(dw.mrMs, offsetMinutes, false)}${hasExactMoonriseMatch ? '' : ' (outside Tithi; evening fallback)'}`
            : 'Moonrise unavailable (evening fallback)';
          const moonriseLabelHi = dw.mrMs !== null
            ? `चंद्रोदय ${formatLocalTimeFromUtc(dw.mrMs, offsetMinutes, false)}${hasExactMoonriseMatch ? '' : ' (तिथि-बाह्य; सायं विकल्प)'}`
            : 'चंद्रोदय अनुपलब्ध (सायं विकल्प)';
          pushIfInYear({
            date: d,
            category: 'sankashti',
            nameEn: `${monthMeta.en}${isAdhika ? ' (Adhika)' : ''} Sankashti Chaturthi`,
            nameHi: `${isAdhika ? 'अधिक ' : ''}${monthMeta.hi} संकष्टी चतुर्थी`,
            tithiNoteEn: `Krishna 4 · ${moonriseLabelEn} · ends ${endTimeNote}`,
            tithiNoteHi: `कृष्ण चतुर्थी · ${moonriseLabelHi} · समाप्त ${endTimeNote}`,
          });
        }
      }

      if (t === 15) {
        const d = pickFestivalDay(tw.start, tw.end, 'pradosh');
        pushIfInYear({
          date: d,
          category: 'purnima_amavasya',
          nameEn: `${isAdhika ? 'Adhika ' : ''}${monthMeta.en} Purnima`,
          nameHi: `${isAdhika ? 'अधिक ' : ''}${monthMeta.hi} पूर्णिमा`,
          tithiNoteEn: `Shukla 15 (Full Moon) · ends ${endTimeNote}`,
          tithiNoteHi: `शुक्ल पक्ष पूर्णिमा · समाप्त ${endTimeNote}`,
        });
      } else if (t === 30) {
        const d = pickFestivalDay(tw.start, tw.end, 'udaya');
        pushIfInYear({
          date: d,
          category: 'purnima_amavasya',
          nameEn: `${isAdhika ? 'Adhika ' : ''}${monthMeta.en} Amavasya`,
          nameHi: `${isAdhika ? 'अधिक ' : ''}${monthMeta.hi} अमावस्या`,
          tithiNoteEn: `Krishna 30 (New Moon) · ends ${endTimeNote}`,
          tithiNoteHi: `कृष्ण पक्ष अमावस्या · समाप्त ${endTimeNote}`,
        });
      }

      if (isAdhika) continue; // Regular annual festivals are observed strictly in Nija Masa

      const emitFest = (key: string, kaal: FestivalKaal, nameEn: string, nameHi: string, tEn: string, tHi: string, dayOffset = 0) => {
        if (seenFestKeys.has(key)) return;
        const baseDate = pickFestivalDay(tw.start, tw.end, kaal);
        const date = dayOffset === 0 ? baseDate : addDaysYmd(baseDate, dayOffset);
        if (date >= yearStartStr && date <= yearEndStr) {
          seenFestKeys.add(key);
          events.push({ date, category: 'festival', nameEn, nameHi, tithiNoteEn: tEn, tithiNoteHi: tHi });
        }
      };

      // Magha (amantaIdx = 10)
      if (amantaIdx === 10 && t === 5) emitFest('vasant', 'udaya', 'Vasant Panchami (Saraswati Puja)', 'वसंत पंचमी (सरस्वती पूजा)', 'Magha Shukla 5', 'माघ शुक्ल पंचमी');
      if (amantaIdx === 10 && t === 29) emitFest('shivratri', 'nishita', 'Maha Shivratri', 'महाशिवरात्रि', 'Magha/Phalguna Krishna 14 (Nishita)', 'फाल्गुन कृष्ण चतुर्दशी (निशीथ काल)');

      // Phalguna (amantaIdx = 11): Holika Dahan on Purnima Pradosh (t=15); Rangwali Holi on Krishna 1 Udaya Sunrise (t=16)
      if (amantaIdx === 11 && t === 15) {
        emitFest('holika', 'pradosh', 'Holika Dahan', 'होलिका दहन (छोटी होली)', 'Phalguna Purnima (Pradosh)', 'फाल्गुन पूर्णिमा (प्रदोष काल)');
      }
      if (amantaIdx === 11 && t === 16) {
        emitFest('holi', 'udaya', 'Holi (Rangwali / Dhulandi)', 'होली / धुलंडी (रंगोत्सव)', 'Chaitra Krishna 1 (Udaya)', 'चैत्र कृष्ण प्रतिपदा (उदया)');
      }

      // Chaitra (amantaIdx = 0)
      if (amantaIdx === 0 && t === 1) emitFest('ugadi', 'udaya', 'Chaitra Navratri / Gudi Padwa / Ugadi', 'चैत्र नवरात्रि प्रारंभ / हिंदू नववर्ष / गुड़ी पड़वा', 'Chaitra Shukla 1', 'चैत्र शुक्ल प्रतिपदा');
      if (amantaIdx === 0 && t === 9) emitFest('ramnavami', 'madhyahna', 'Rama Navami', 'श्री राम नवमी', 'Chaitra Shukla 9 (Madhyahna)', 'चैत्र शुक्ल नवमी (मध्याह्न)');
      if (amantaIdx === 0 && t === 13) emitFest('mahavir', 'udaya', 'Mahavir Jayanti', 'महावीर जयंती', 'Chaitra Shukla 13', 'चैत्र शुक्ल त्रयोदशी');
      if (amantaIdx === 0 && t === 15) emitFest('hanuman', 'udaya', 'Hanuman Jayanti', 'हनुमान जयंती', 'Chaitra Purnima', 'चैत्र पूर्णिमा');

      // Vaishakha (amantaIdx = 1)
      if (amantaIdx === 1 && t === 3) emitFest('akshaya', 'udaya', 'Akshaya Tritiya', 'अक्षय तृतीया', 'Vaishakha Shukla 3', 'वैशाख शुक्ल तृतीया');
      if (amantaIdx === 1 && t === 15) emitFest('buddha', 'udaya', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Vaishakha Purnima', 'वैशाख पूर्णिमा');

      // Ashadha (amantaIdx = 3)
      if (amantaIdx === 3 && t === 15) emitFest('gurupurnima', 'udaya', 'Guru Purnima (Vyasa Purnima)', 'गुरु पूर्णिमा (व्यास पूर्णिमा)', 'Ashadha Purnima', 'आषाढ़ पूर्णिमा');

      // Shravana (amantaIdx = 4)
      if (amantaIdx === 4 && t === 5) emitFest('nagpanchami', 'udaya', 'Nag Panchami', 'नाग पंचमी', 'Shravana Shukla 5', 'श्रावण शुक्ल पंचमी');
      if (amantaIdx === 4 && t === 15) emitFest('rakhi', 'rakhi', 'Raksha Bandhan', 'रक्षाबंधन (राखी)', 'Shravana Purnima (Bhadra-Free)', 'श्रावण पूर्णिमा (भद्रा-रहित)');
      if (amantaIdx === 4 && t === 23) emitFest('janmashtami', 'nishita', 'Krishna Janmashtami', 'श्री कृष्ण जन्माष्टमी', 'Bhadrapada/Shravana Krishna 8 (Nishita)', 'भाद्रपद कृष्ण अष्टमी (निशीथ)');

      // Bhadrapada (amantaIdx = 5)
      if (amantaIdx === 5 && t === 3) emitFest('teej', 'pradosh', 'Hartalika Teej', 'हरतालिका तीज', 'Bhadrapada Shukla 3', 'भाद्रपद शुक्ल तृतीया');
      if (amantaIdx === 5 && t === 4) emitFest('ganesh', 'madhyahna', 'Ganesh Chaturthi', 'गणेश चतुर्थी', 'Bhadrapada Shukla 4 (Madhyahna)', 'भाद्रपद शुक्ल चतुर्थी');

      // Ashwin (amantaIdx = 6)
      if (amantaIdx === 6 && t === 1) emitFest('sharadnavratri', 'udaya', 'Sharad Navratri Begins', 'शारदीय नवरात्रि प्रारंभ', 'Ashwin Shukla 1', 'आश्विन शुक्ल प्रतिपदा');
      if (amantaIdx === 6 && t === 8) emitFest('ashtami', 'udaya', 'Durga Ashtami (Maha Ashtami)', 'महा अष्टमी (दुर्गा अष्टमी)', 'Ashwin Shukla 8', 'आश्विन शुक्ल अष्टमी');
      if (amantaIdx === 6 && t === 9) emitFest('mahanavami', 'udaya', 'Maha Navami', 'महा नवमी', 'Ashwin Shukla 9', 'आश्विन शुक्ल नवमी');
      if (amantaIdx === 6 && t === 10) emitFest('dussehra', 'aparahna', 'Dussehra (Vijayadashami)', 'दशहरा (विजयादशमी)', 'Ashwin Shukla 10 (Aparahna)', 'आश्विन शुक्ल दशमी');
      if (amantaIdx === 6 && t === 15) emitFest('sharadpurnima', 'nishita', 'Sharad Purnima (Kojagari)', 'शरद पूर्णिमा (कोजागरी)', 'Ashwin Purnima', 'आश्विन पूर्णिमा');
      // Krishna Paksha of Amanta Ashwin = Purnimanta Kartika Krishna!
      if (amantaIdx === 6 && t === 19) emitFest('karwa', 'moonrise', 'Karwa Chauth', 'करवा चौथ', 'Kartika Krishna 4 (Chandrodaya)', 'कार्तिक कृष्ण चतुर्थी');
      if (amantaIdx === 6 && t === 28) emitFest('dhanteras', 'pradosh', 'Dhanteras (Dhanvantari Trayodashi)', 'धनतेरस (धन्वंतरि त्रयोदशी)', 'Kartika Krishna 13 (Pradosh)', 'कार्तिक कृष्ण त्रयोदशी');
      if (amantaIdx === 6 && t === 29) emitFest('chhotidiwali', 'udaya', 'Naraka Chaturdashi (Chhoti Diwali)', 'नरक चतुर्दशी (छोटी दिवाली)', 'Kartika Krishna 14', 'कार्तिक कृष्ण चतुर्दशी');
      if (amantaIdx === 6 && t === 30) emitFest('diwali', 'pradosh', 'Diwali / Deepavali (Lakshmi Puja)', 'दीपावली (लक्ष्मी पूजन)', 'Kartika Amavasya (Pradosh)', 'कार्तिक अमावस्या (प्रदोष)');

      // Kartika (amantaIdx = 7)
      if (amantaIdx === 7 && t === 1) emitFest('govardhan', 'udaya', 'Govardhan Puja / Annakut', 'गोवर्धन पूजा / अन्नकूट', 'Kartika Shukla 1', 'कार्तिक शुक्ल प्रतिपदा');
      if (amantaIdx === 7 && t === 2) emitFest('bhaidooj', 'udaya', 'Bhai Dooj (Yamadwitiya)', 'भाई दूज (यम द्वितीया)', 'Kartika Shukla 2 (Aparahna/Udaya)', 'कार्तिक शुक्ल द्वितीया');
      if (amantaIdx === 7 && t === 6) emitFest('chhath', 'udaya', 'Chhath Puja (Surya Shashthi)', 'छठ पूजा (सूर्य षष्ठी)', 'Kartika Shukla 6', 'कार्तिक शुक्ल षष्ठी');
      if (amantaIdx === 7 && t === 12) emitFest('tulsivivah', 'pradosh', 'Tulsi Vivah', 'तुलसी विवाह', 'Kartika Shukla 12', 'कार्तिक शुक्ल द्वादशी');
      if (amantaIdx === 7 && t === 15) emitFest('kartikpurnima', 'pradosh', 'Dev Deepawali / Guru Nanak Jayanti', 'देव दीपावली / कार्तिक पूर्णिमा / गुरु नानक जयंती', 'Kartika Purnima', 'कार्तिक पूर्णिमा');
    }
  }

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

export function getChoghadiyaForChart(chart: ChartData): DailyMuhurtaSuite {
  return computeDailyChoghadiyaAndGowri(
    chart.input.date,
    chart.input.latitude,
    chart.input.longitude,
    chart.offsetMinutesUsed
  );
}

// Classical 27-Nakshatra Amrita Kalam start in Ghatis (out of 60 ghatis; duration = 4 ghatis)
const AMRITA_GHATI_START = [
  42, 48, 54, 40, 38, 35, 54, 44, 56,
  54, 44, 42, 45, 44, 38, 38, 34, 38,
  44, 48, 44, 34, 34, 42, 40, 48, 54,
];

function siderealMoonDeg(ms: number, ayanamsa: AyanamsaId): number {
  const t = new Astronomy.AstroTime(new Date(ms));
  return normalizeDeg(Astronomy.EclipticGeoMoon(t).lon - computeAyanamsaDeg(t, ayanamsa));
}

function sunPlusMoonDeg(ms: number, ayanamsa: AyanamsaId): number {
  const t = new Astronomy.AstroTime(new Date(ms));
  const ay = computeAyanamsaDeg(t, ayanamsa);
  return normalizeDeg(
    normalizeDeg(Astronomy.SunPosition(t).elon - ay) + normalizeDeg(Astronomy.EclipticGeoMoon(t).lon - ay)
  );
}

function formatEndTimeLabel(endMs: number, baseYmd: string, offsetMinutes: number): string {
  const endYmd = formatLocalYmd(endMs, offsetMinutes);
  const tStr = formatLocalTimeFromUtc(endMs, offsetMinutes, false);
  return endYmd === baseYmd ? tStr : `${tStr} (+1d)`;
}

export interface DailyPanchangExtras {
  sunriseTimeHms: string;
  brahmaMuhurta: string;
  amritaKalam: string;
  tithiEnd: string;
  nakshatraEnd: string;
  yogaEnd: string;
  karanaEnd: string;
}

/**
 * Computes exact sunrise-anchored Panchang limb end times, Brahma Muhurta, and Amrita Kalam.
 */
export function computeDailyPanchangExtras(
  dateStr: string,
  latitude: number,
  longitude: number,
  offsetMinutes: number,
  ayanamsa: AyanamsaId = 'lahiri'
): DailyPanchangExtras {
  const [yr, mo, dy] = dateStr.split('-').map((x) => parseInt(x, 10));
  const noonUtcMs = Date.UTC(yr, mo - 1, dy, 12, 0, 0) - offsetMinutes * 60_000;
  const localMidMs = Date.UTC(yr, mo - 1, dy, 0, 0, 0) - offsetMinutes * 60_000;
  const sunTimes = computeSunriseSunsetForLocalDay(noonUtcMs, offsetMinutes, latitude, longitude);
  const srMs = sunTimes.sunriseMs ?? localMidMs + 6 * 3600_000;

  const sunriseTimeHms = formatLocalTimeFromUtc(srMs + 1000, offsetMinutes, true);
  const brahmaMuhurta = `${formatLocalTimeFromUtc(srMs - 96 * 60_000, offsetMinutes, false)} – ${formatLocalTimeFromUtc(srMs - 48 * 60_000, offsetMinutes, false)}`;

  const findNextTransition = (startMs: number, idxFn: (ms: number) => number, maxHours = 36): number => {
    const startIdx = idxFn(startMs);
    const step = 3600_000;
    for (let h = 1; h <= maxHours; h++) {
      const t = startMs + h * step;
      if (idxFn(t) !== startIdx) {
        return bisectCrossing(t - step, t, idxFn, (x) => idxFn(x) !== startIdx);
      }
    }
    return startMs + maxHours * step;
  };

  const findPrevTransition = (startMs: number, idxFn: (ms: number) => number, maxHours = 36): number => {
    const startIdx = idxFn(startMs);
    const step = 3600_000;
    for (let h = 1; h <= maxHours; h++) {
      const t = startMs - h * step;
      if (idxFn(t) !== startIdx) {
        return bisectCrossing(t, t + step, idxFn, (x) => idxFn(x) === startIdx);
      }
    }
    return startMs - maxHours * step;
  };

  const tithiIdxAt = (ms: number) => Math.floor(elongDegAt(ms, ayanamsa) / 12) % 30;
  const karanaIdxAt = (ms: number) => Math.floor(elongDegAt(ms, ayanamsa) / 6) % 60;
  const nakIdxAt = (ms: number) => Math.floor(siderealMoonDeg(ms, ayanamsa) / (360 / 27)) % 27;
  const yogaIdxAt = (ms: number) => Math.floor(sunPlusMoonDeg(ms, ayanamsa) / (360 / 27)) % 27;

  const tithiEndMs = findNextTransition(srMs, tithiIdxAt, 36);
  const karanaEndMs = findNextTransition(srMs, karanaIdxAt, 24);
  const nakIdx = nakIdxAt(srMs);
  const nakStartMs = findPrevTransition(srMs, nakIdxAt, 36);
  const nakEndMs = findNextTransition(srMs, nakIdxAt, 36);
  const yogaEndMs = findNextTransition(srMs, yogaIdxAt, 36);

  const nakDur = Math.max(3600_000, nakEndMs - nakStartMs);
  const amritaStartGhati = AMRITA_GHATI_START[nakIdx] ?? 42;
  const amritaStartMs = nakStartMs + (amritaStartGhati / 60) * nakDur;
  const amritaEndMs = nakStartMs + ((amritaStartGhati + 4) / 60) * nakDur;
  const amritaKalam = `${formatLocalTimeFromUtc(amritaStartMs, offsetMinutes, false)} – ${formatLocalTimeFromUtc(amritaEndMs, offsetMinutes, false)}`;

  return {
    sunriseTimeHms,
    brahmaMuhurta,
    amritaKalam,
    tithiEnd: formatEndTimeLabel(tithiEndMs, dateStr, offsetMinutes),
    nakshatraEnd: formatEndTimeLabel(nakEndMs, dateStr, offsetMinutes),
    yogaEnd: formatEndTimeLabel(yogaEndMs, dateStr, offsetMinutes),
    karanaEnd: formatEndTimeLabel(karanaEndMs, dateStr, offsetMinutes),
  };
}

export interface ShraddhaCalcInput {
  deathDate: string; // YYYY-MM-DD
  deathTime?: string; // HH:MM
  targetYear: number;
  latitude: number;
  longitude: number;
  offsetMinutes: number;
  ayanamsa?: AyanamsaId;
  unnaturalDeath?: boolean;
}

export interface PitruPakshaDayEntry {
  tithiNum: number; // 15 (Purnima) or 16..30
  tithiNameEn: string;
  tithiNameHi: string;
  specialNameEn?: string;
  specialNameHi?: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string;
  kutapMuhurta: string;
  rohinaMuhurta: string;
  aparahnaKala: string;
  tithiWindow: string;
}

export interface ShraddhaAndVarshikiReport {
  targetYear: number;
  deathDate: string;
  deathTime: string;
  deathAmantaMonthEn: string;
  deathAmantaMonthHi: string;
  deathPurnimantaMonthEn: string;
  deathPurnimantaMonthHi: string;
  deathPaksha: 'Shukla' | 'Krishna';
  deathTithiNum: number; // 1..30
  deathTithiOfPaksha: number; // 1..15
  deathTithiNameEn: string;
  deathTithiNameHi: string;
  deathIsAdhikaMasa: boolean;
  varshikiDate: string;
  varshikiDayOfWeek: string;
  varshikiKutapMuhurta: string;
  varshikiRohinaMuhurta: string;
  varshikiAparahnaKala: string;
  varshikiTithiWindow: string;
  pitruPakshaShraddhaDate: string;
  pitruPakshaDayOfWeek: string;
  pitruPakshaTithiNameEn: string;
  pitruPakshaTithiNameHi: string;
  pitruPakshaKutapMuhurta: string;
  pitruPakshaRohinaMuhurta: string;
  pitruPakshaAparahnaKala: string;
  pitruPakshaTithiWindow: string;
  shastraNoteEn: string;
  shastraNoteHi: string;
  pitruPakshaCalendar: PitruPakshaDayEntry[];
}

const TITHI_NAMES_15_EN = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
];
const TITHI_NAMES_15_HI = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getShraddhaDaySlots(dateStr: string, offsetMinutes: number, lat: number, lon: number) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const localNoonMs = Date.UTC(y, m - 1, d, 12, 0, 0) - offsetMinutes * 60_000;
  const sun = computeSunriseSunsetForLocalDay(localNoonMs, offsetMinutes, lat, lon);
  const sr = sun.sunriseMs ?? localNoonMs - 6 * 3600_000;
  const ss = sun.sunsetMs ?? localNoonMs + 6 * 3600_000;
  const dayDur = Math.max(6 * 3600_000, ss - sr);
  const kutapStart = sr + (7 / 15) * dayDur;
  const kutapEnd = sr + (8 / 15) * dayDur;
  const rohinaStart = sr + (8 / 15) * dayDur;
  const rohinaEnd = sr + (9 / 15) * dayDur;
  const aparahnaStart = sr + 0.6 * dayDur;
  const aparahnaEnd = sr + 0.8 * dayDur;
  const fmt = (ms: number) => formatLocalTimeFromUtc(ms, offsetMinutes, false).slice(0, 5);
  return {
    sr,
    ss,
    aparahnaStart,
    aparahnaEnd,
    kutapMuhurta: `${fmt(kutapStart)} – ${fmt(kutapEnd)}`,
    rohinaMuhurta: `${fmt(rohinaStart)} – ${fmt(rohinaEnd)}`,
    aparahnaKala: `${fmt(aparahnaStart)} – ${fmt(aparahnaEnd)}`,
  };
}

function getMonthTithiWindows(
  nm0: number,
  nm1: number,
  ayanamsa: AyanamsaId,
): Array<{ tithi: number; start: number; end: number }> {
  const tithiWindows: Array<{ tithi: number; start: number; end: number }> = [];
  const stepMs = 3 * 3600_000;
  let curT = 1;
  let curStart = nm0;
  let scanMs = nm0 + stepMs;
  while (scanMs <= nm1 - 600_000) {
    const el = elongDegAt(scanMs, ayanamsa);
    const tNow = (Math.floor(el / 12) % 30) + 1;
    if (tNow !== curT && !(curT === 30 && tNow === 1)) {
      const targetEl = curT * 12;
      const endExact = bisectCrossing(
        scanMs - stepMs,
        scanMs,
        (x) => elongDegAt(x, ayanamsa),
        (x) => {
          const e = elongDegAt(x, ayanamsa);
          return e >= targetEl || (curT === 30 && e < 30);
        },
      );
      tithiWindows.push({ tithi: curT, start: curStart, end: endExact });
      curT = tNow;
      curStart = endExact;
    }
    scanMs += stepMs;
  }
  tithiWindows.push({ tithi: curT, start: curStart, end: nm1 });
  return tithiWindows;
}

function findSankrantisBetween(startMs: number, endMs: number, ayanamsa: AyanamsaId): Array<{ signIdx: number; ms: number }> {
  const sankrantis: Array<{ signIdx: number; ms: number }> = [];
  let prevSign = Math.floor(siderealSunDeg(startMs, ayanamsa) / 30);
  for (let ms = startMs + 12 * 3600_000; ms <= endMs; ms += 12 * 3600_000) {
    const curSign = Math.floor(siderealSunDeg(ms, ayanamsa) / 30);
    if (curSign !== prevSign) {
      const exactMs = bisectCrossing(
        ms - 12 * 3600_000,
        ms,
        (x) => siderealSunDeg(x, ayanamsa),
        (x) => Math.floor(siderealSunDeg(x, ayanamsa) / 30) === curSign,
      );
      sankrantis.push({ signIdx: curSign, ms: exactMs });
      prevSign = curSign;
    }
  }
  return sankrantis;
}

function findNewMoonsBetween(startMs: number, endMs: number): number[] {
  const newMoons: number[] = [];
  let cursor = startMs;
  while (cursor < endMs) {
    const nm = Astronomy.SearchMoonPhase(0, new Date(cursor), 35);
    if (!nm) break;
    const ms = nm.date.getTime();
    if (ms > endMs) break;
    newMoons.push(ms);
    cursor = ms + 2 * 86_400_000;
  }
  return newMoons;
}

function pickAparahnaDay(
  tStart: number,
  tEnd: number,
  offsetMinutes: number,
  lat: number,
  lon: number,
) {
  const y0 = formatLocalYmd(tStart, offsetMinutes);
  const y1 = formatLocalYmd(tEnd, offsetMinutes);
  const days: string[] = [];
  let cur = y0;
  for (let i = 0; i < 4; i++) {
    days.push(cur);
    if (cur >= y1) break;
    cur = addDaysYmd(cur, 1);
  }
  let bestDay = days[0];
  let bestSlots = getShraddhaDaySlots(days[0], offsetMinutes, lat, lon);
  let bestScore = -1;
  for (const d of days) {
    const slots = getShraddhaDaySlots(d, offsetMinutes, lat, lon);
    const s = overlapMs(slots.aparahnaStart, slots.aparahnaEnd, tStart, tEnd);
    if (s > bestScore) {
      bestScore = s;
      bestDay = d;
      bestSlots = slots;
    }
  }
  const dow = WEEKDAYS_EN[new Date(`${bestDay}T12:00:00Z`).getUTCDay()];
  const fmtDt = (ms: number) => `${formatLocalYmd(ms, offsetMinutes).split('-').reverse().join('-')} ${formatLocalTimeFromUtc(ms, offsetMinutes, false).slice(0, 5)}`;
  return {
    date: bestDay,
    dayOfWeek: dow,
    ...bestSlots,
    tithiWindow: `${fmtDt(tStart)} – ${fmtDt(tEnd)}`,
  };
}

/**
 * Computes Hindu Shraddha Tithi, Varshiki (Annual Death Anniversary),
 * and Pitru Paksha (Mahalaya) Shraddha Dates using Aparahna Vyapini rules
 * (Dharma Sindhu / Nirnaya Sindhu / Drik Panchang parity).
 */
export function computeShraddhaAndVarshiki(input: ShraddhaCalcInput): ShraddhaAndVarshikiReport {
  const ayanamsa = input.ayanamsa ?? 'lahiri';
  const deathTimeStr = input.deathTime && /^\d{2}:\d{2}/.test(input.deathTime) ? input.deathTime.slice(0, 5) : '12:00';
  const [dy, dm, dd] = input.deathDate.split('-').map(Number);
  const [hh, mm] = deathTimeStr.split(':').map(Number);
  const deathUtcMs = Date.UTC(dy, dm - 1, dd, hh || 12, mm || 0, 0) - input.offsetMinutes * 60_000;

  // 1. Determine lunar month & Tithi at death
  const deathNms = findNewMoonsBetween(deathUtcMs - 40 * 86_400_000, deathUtcMs + 40 * 86_400_000);
  let deathNm0 = deathNms[0] ?? deathUtcMs - 15 * 86_400_000;
  let deathNm1 = deathNms[1] ?? deathUtcMs + 15 * 86_400_000;
  for (let i = 0; i < deathNms.length - 1; i++) {
    if (deathUtcMs >= deathNms[i] && deathUtcMs < deathNms[i + 1]) {
      deathNm0 = deathNms[i];
      deathNm1 = deathNms[i + 1];
      break;
    }
  }
  const deathSanks = findSankrantisBetween(deathNm0, deathNm1, ayanamsa);
  const deathIsAdhikaMasa = deathSanks.length === 0;
  const deathAmantaIdx = deathIsAdhikaMasa
    ? (Math.floor(siderealSunDeg(deathNm0, ayanamsa) / 30) + 1) % 12
    : deathSanks[0].signIdx;
  const deathTithiNum = (Math.floor(elongDegAt(deathUtcMs, ayanamsa) / 12) % 30) + 1;
  const deathPaksha: 'Shukla' | 'Krishna' = deathTithiNum <= 15 ? 'Shukla' : 'Krishna';
  const deathTithiOfPaksha = ((deathTithiNum - 1) % 15) + 1;
  const deathTithiNameEn = deathTithiNum === 30 ? 'Amavasya' : TITHI_NAMES_15_EN[deathTithiOfPaksha - 1];
  const deathTithiNameHi = deathTithiNum === 30 ? 'अमावस्या' : TITHI_NAMES_15_HI[deathTithiOfPaksha - 1];
  const amantaMonth = AMANTA_MONTH_NAMES[deathAmantaIdx];
  const purnimantaIdx = deathPaksha === 'Shukla' ? deathAmantaIdx : (deathAmantaIdx + 1) % 12;
  const purnimantaMonth = AMANTA_MONTH_NAMES[purnimantaIdx];

  // 2. Scan target year for Varshiki & Pitru Paksha
  const yStart = Date.UTC(input.targetYear, 0, 1) - 45 * 86_400_000;
  const yEnd = Date.UTC(input.targetYear, 11, 31) + 45 * 86_400_000;
  const yearNms = findNewMoonsBetween(yStart, yEnd);
  const yearSanks = findSankrantisBetween(yStart, yEnd, ayanamsa);

  let varshikiPick: ReturnType<typeof pickAparahnaDay> | null = null;
  const pitruPakshaCalendar: PitruPakshaDayEntry[] = [];

  for (let i = 0; i < yearNms.length - 1; i++) {
    const nm0 = yearNms[i];
    const nm1 = yearNms[i + 1];
    const sanksInMonth = yearSanks.filter((s) => s.ms > nm0 && s.ms <= nm1);
    const isAdhika = sanksInMonth.length === 0;
    const amantaIdx = isAdhika
      ? (Math.floor(siderealSunDeg(nm0, ayanamsa) / 30) + 1) % 12
      : sanksInMonth[0].signIdx;

    if (isAdhika) continue;

    // Varshiki match (same Amanta month & Tithi in targetYear)
    if (amantaIdx === deathAmantaIdx) {
      const tws = getMonthTithiWindows(nm0, nm1, ayanamsa);
      const match = tws.find((w) => w.tithi === deathTithiNum);
      if (match) {
        const picked = pickAparahnaDay(match.start, match.end, input.offsetMinutes, input.latitude, input.longitude);
        if (picked.date.startsWith(String(input.targetYear)) || !varshikiPick) {
          varshikiPick = picked;
        }
      }
    }

    // Pitru Paksha match: Bhadrapada (amantaIdx === 5) Purnima (15) & Krishna Paksha (16..30 = Ashwin Krishna in Purnimanta)
    if (amantaIdx === 5 && pitruPakshaCalendar.length === 0) {
      const tws = getMonthTithiWindows(nm0, nm1, ayanamsa);
      const targetYearCheck = formatLocalYmd(nm1, input.offsetMinutes).startsWith(String(input.targetYear));
      if (targetYearCheck) {
        for (const w of tws) {
          if (w.tithi < 15) continue;
          const picked = pickAparahnaDay(w.start, w.end, input.offsetMinutes, input.latitude, input.longitude);
          const ofPaksha = w.tithi === 15 ? 15 : w.tithi - 15;
          const tNameEn = w.tithi === 15 ? 'Purnima Shraddha' : w.tithi === 30 ? 'Sarva Pitru Amavasya' : `${TITHI_NAMES_15_EN[ofPaksha - 1]} Shraddha`;
          const tNameHi = w.tithi === 15 ? 'पूर्णिमा श्राद्ध' : w.tithi === 30 ? 'सर्व पितृ अमावस्या' : `${TITHI_NAMES_15_HI[ofPaksha - 1]} श्राद्ध`;
          const specialNameEn = w.tithi === 24 ? 'Matri Navami' : w.tithi === 27 ? 'Maha Bharani / Trayodashi' : undefined;
          const specialNameHi = w.tithi === 24 ? 'मातृ नवमी' : w.tithi === 27 ? 'त्रयोदशी श्राद्ध' : undefined;
          pitruPakshaCalendar.push({
            tithiNum: w.tithi,
            tithiNameEn: tNameEn,
            tithiNameHi: tNameHi,
            specialNameEn,
            specialNameHi,
            date: picked.date,
            dayOfWeek: picked.dayOfWeek,
            kutapMuhurta: picked.kutapMuhurta,
            rohinaMuhurta: picked.rohinaMuhurta,
            aparahnaKala: picked.aparahnaKala,
            tithiWindow: picked.tithiWindow,
          });
        }
      }
    }
  }

  const targetPitruTithi = deathTithiNum === 15 ? 15 : deathTithiNum === 30 ? 30 : 15 + deathTithiOfPaksha;
  const pitruMatch = pitruPakshaCalendar.find((e) => e.tithiNum === targetPitruTithi)
    ?? pitruPakshaCalendar[pitruPakshaCalendar.length - 1];

  const fallbackSlots = getShraddhaDaySlots(`${input.targetYear}-09-15`, input.offsetMinutes, input.latitude, input.longitude);

  let shastraNoteEn = 'Shraddha date is determined by Aparahna Kala (4th of 5 daytime divisions) Tithi prevalence per Dharma Sindhu & Nirnaya Sindhu.';
  let shastraNoteHi = 'धर्मसिंधु व निर्णयसिंधु के अनुसार श्राद्ध तिथि का निर्धारण अपराह्न काल (दिन के चौथे भाग) में तिथि व्याप्ति से किया जाता है।';
  if (deathTithiOfPaksha === 14 && deathTithiNum !== 30) {
    shastraNoteEn += input.unnaturalDeath
      ? ' Chaturdashi Shraddha applies for unnatural/accident deaths (Shastrahata).'
      : ' Note: For natural Chaturdashi deaths, tradition often observes Pitru Paksha Shraddha on Sarva Pitru Amavasya instead of Chaturdashi.';
    shastraNoteHi += input.unnaturalDeath
      ? ' शस्त्र/दुर्घटना से मृत्यु होने पर चतुर्दशी श्राद्ध किया जाता है।'
      : ' विशेष: स्वाभाविक मृत्यु (चतुर्दशी) होने पर पारिवारिक श्राद्ध सर्व पितृ अमावस्या को करने का विधान है।';
  } else if (deathTithiOfPaksha === 9) {
    shastraNoteEn += ' Ashwin Krishna Navami is also observed as Matri Navami for departed mothers and married women.';
    shastraNoteHi += ' आश्विन कृष्ण नवमी को मातृ नवमी (माता व सौभाग्यवती स्त्रियों का श्राद्ध) कहा जाता है।';
  }

  return {
    targetYear: input.targetYear,
    deathDate: input.deathDate,
    deathTime: deathTimeStr,
    deathAmantaMonthEn: amantaMonth.en,
    deathAmantaMonthHi: amantaMonth.hi,
    deathPurnimantaMonthEn: purnimantaMonth.en,
    deathPurnimantaMonthHi: purnimantaMonth.hi,
    deathPaksha,
    deathTithiNum,
    deathTithiOfPaksha,
    deathTithiNameEn,
    deathTithiNameHi,
    deathIsAdhikaMasa,
    varshikiDate: varshikiPick?.date ?? input.deathDate,
    varshikiDayOfWeek: varshikiPick?.dayOfWeek ?? '',
    varshikiKutapMuhurta: varshikiPick?.kutapMuhurta ?? fallbackSlots.kutapMuhurta,
    varshikiRohinaMuhurta: varshikiPick?.rohinaMuhurta ?? fallbackSlots.rohinaMuhurta,
    varshikiAparahnaKala: varshikiPick?.aparahnaKala ?? fallbackSlots.aparahnaKala,
    varshikiTithiWindow: varshikiPick?.tithiWindow ?? '',
    pitruPakshaShraddhaDate: pitruMatch?.date ?? `${input.targetYear}-09-15`,
    pitruPakshaDayOfWeek: pitruMatch?.dayOfWeek ?? '',
    pitruPakshaTithiNameEn: pitruMatch?.tithiNameEn ?? 'Sarva Pitru Amavasya',
    pitruPakshaTithiNameHi: pitruMatch?.tithiNameHi ?? 'सर्व पितृ अमावस्या',
    pitruPakshaKutapMuhurta: pitruMatch?.kutapMuhurta ?? fallbackSlots.kutapMuhurta,
    pitruPakshaRohinaMuhurta: pitruMatch?.rohinaMuhurta ?? fallbackSlots.rohinaMuhurta,
    pitruPakshaAparahnaKala: pitruMatch?.aparahnaKala ?? fallbackSlots.aparahnaKala,
    pitruPakshaTithiWindow: pitruMatch?.tithiWindow ?? '',
    shastraNoteEn,
    shastraNoteHi,
    pitruPakshaCalendar,
  };
}
