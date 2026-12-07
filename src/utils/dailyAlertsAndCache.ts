import { NAKSHATRAS, SIGNS, VARA_INFO } from '../astro/constants';
import type { AyanamsaId, ChartData, NodeMode } from '../astro/types';
import { computeMediniSnapshot } from '../medini/astronomy/mediniCalculationEngine';
import { computePanchakam } from '../medini/classical/mundaneChartDiagnostics';

export interface DailyPanchangQuickCardData {
  dateIso: string;
  varaEn: string;
  varaHi: string;
  tithiNumber: number;
  pakshaEn: 'Shukla' | 'Krishna';
  pakshaHi: 'शुक्ल' | 'कृष्ण';
  moonSign: string;
  moonNakshatra: string;
  panchakamNameEn: string;
  panchakamNameHi: string;
  isTravelCaution: boolean;
}

export function computeDailyPanchangQuickCard(params?: {
  utcMs?: number;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
  ayanamsa?: AyanamsaId;
  nodeMode?: NodeMode;
}): DailyPanchangQuickCardData {
  const utcMs = params?.utcMs ?? Date.now();
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: params?.latitude ?? 28.6139,
    longitude: params?.longitude ?? 77.209,
    timezone: params?.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: params?.offsetMinutes ?? 330,
    ayanamsha: params?.ayanamsa ?? 'lahiri',
    nodeMode: params?.nodeMode ?? 'true',
  });

  const sun = snap.planets.find((p) => p.id === 'Sun');
  const moon = snap.planets.find((p) => p.id === 'Moon');
  const diff = sun && moon ? ((moon.siderealLongitude - sun.siderealLongitude) % 360 + 360) % 360 : 0;
  const tithi30 = Math.floor(diff / 12) + 1;
  const isShukla = tithi30 <= 15;
  const tithiNumber = isShukla ? tithi30 : tithi30 - 15;
  const vara = VARA_INFO[new Date(utcMs).getUTCDay()];
  const panchakam = computePanchakam(snap, utcMs);

  return {
    dateIso: new Date(utcMs).toISOString().slice(0, 10),
    varaEn: vara.name,
    varaHi: vara.sanskrit,
    tithiNumber,
    pakshaEn: isShukla ? 'Shukla' : 'Krishna',
    pakshaHi: isShukla ? 'शुक्ल' : 'कृष्ण',
    moonSign: moon ? SIGNS[moon.signIndex].name : '—',
    moonNakshatra: moon ? NAKSHATRAS[moon.nakshatraIndex].name : '—',
    panchakamNameEn: panchakam.nameEn,
    panchakamNameHi: panchakam.nameHi,
    isTravelCaution: panchakam.isTravelRisk,
  };
}

export function saveOfflineSnapshot<T>(key: string, payload: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      `av_offline_${key}`,
      JSON.stringify({ savedAtUtc: new Date().toISOString(), payload }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineSnapshot<T>(key: string): { savedAtUtc: string; payload: T } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`av_offline_${key}`);
    return raw ? (JSON.parse(raw) as { savedAtUtc: string; payload: T }) : null;
  } catch {
    return null;
  }
}

export interface AstrologerBrandConfig {
  studioName: string;
  tagline: string;
}

const BRAND_KEY = 'av_astrologer_brand_v1';

export function loadAstrologerBrand(): AstrologerBrandConfig {
  try {
    if (typeof localStorage === 'undefined') return { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
    const raw = localStorage.getItem(BRAND_KEY);
    return raw ? (JSON.parse(raw) as AstrologerBrandConfig) : { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
  } catch {
    return { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
  }
}

export function saveAstrologerBrand(brand: AstrologerBrandConfig): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(BRAND_KEY, JSON.stringify(brand));
  } catch {
    // Ignore
  }
}

export interface PersonalTransitAlertSummary {
  panchangLineEn: string;
  panchangLineHi: string;
  alertsEn: string[];
  alertsHi: string[];
  overallTone: 'Supportive' | 'Watch' | 'Caution';
}

export function computePersonalTransitAlertBanner(
  chart: ChartData,
  utcMs: number = Date.now(),
): PersonalTransitAlertSummary {
  const quick = computeDailyPanchangQuickCard({
    utcMs,
    latitude: chart.input?.latitude ?? 28.6139,
    longitude: chart.input?.longitude ?? 77.209,
    timezone: chart.input?.timezone ?? 'Asia/Kolkata',
    offsetMinutes: chart.offsetMinutesUsed ?? 330,
  });

  const transitSnap = computeMediniSnapshot({
    utcMs,
    latitude: chart.input?.latitude ?? 28.6139,
    longitude: chart.input?.longitude ?? 77.209,
    timezone: chart.input?.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: chart.offsetMinutesUsed ?? 330,
    ayanamsha: 'lahiri',
    nodeMode: 'true',
  });

  const natalMoon = chart.planets.find((p) => p.id === 'Moon');
  const transitMoon = transitSnap.planets.find((p) => p.id === 'Moon');
  const transitSaturn = transitSnap.planets.find((p) => p.id === 'Saturn');

  const alertsEn: string[] = [];
  const alertsHi: string[] = [];
  let cautionCount = 0;

  if (natalMoon && transitMoon) {
    const chandraHouse = ((transitMoon.signIndex - natalMoon.signIndex) % 12 + 12) % 12 + 1;
    if ([4, 8, 12].includes(chandraHouse)) {
      cautionCount += 1;
      alertsEn.push(`Chandra Gochar in ${chandraHouse}H from Natal Moon (${chandraHouse === 8 ? 'Ashtama Chandra — avoid major risk' : 'keep calm & steady'})`);
      alertsHi.push(`जन्म चंद्र से ${chandraHouse}वें भाव में चंद्र गोचर (${chandraHouse === 8 ? 'अष्टम चंद्र — बड़े जोखिम से बचें' : 'संयम रखें'})`);
    } else {
      alertsEn.push(`Chandra Gochar in ${chandraHouse}H from Natal Moon (Favorable)`);
      alertsHi.push(`जन्म चंद्र से ${chandraHouse}वें भाव में शुभ चंद्र गोचर`);
    }
  }

  if (natalMoon && transitSaturn) {
    const satHouse = ((transitSaturn.signIndex - natalMoon.signIndex) % 12 + 12) % 12 + 1;
    if ([12, 1, 2].includes(satHouse)) {
      cautionCount += 1;
      alertsEn.push(`Sade Sati Phase (${satHouse}H from Natal Moon)`);
      alertsHi.push(`साढ़ेसाती चरण (जन्म चंद्र से ${satHouse}वां भाव)`);
    } else if (satHouse === 4 || satHouse === 8) {
      cautionCount += 1;
      alertsEn.push(`Saturn ${satHouse === 8 ? 'Ashtama' : 'Kantaka'} Shani (${satHouse}H from Moon)`);
      alertsHi.push(`${satHouse === 8 ? 'अष्टम' : 'कंटक'} शनि गोचर`);
    }
  }

  if (quick.isTravelCaution) {
    cautionCount += 1;
    alertsEn.push(`${quick.panchakamNameEn} active`);
    alertsHi.push(`${quick.panchakamNameHi} सक्रिय`);
  }

  const overallTone: PersonalTransitAlertSummary['overallTone'] =
    cautionCount >= 2 ? 'Caution' : cautionCount === 1 ? 'Watch' : 'Supportive';

  return {
    panchangLineEn: `${quick.varaEn} · ${quick.pakshaEn} Tithi ${quick.tithiNumber} · Moon ${quick.moonSign} (${quick.moonNakshatra})`,
    panchangLineHi: `${quick.varaHi} · ${quick.pakshaHi} तिथि ${quick.tithiNumber} · चंद्र ${quick.moonSign} (${quick.moonNakshatra})`,
    alertsEn,
    alertsHi,
    overallTone,
  };
}

export interface TejiMandiDayRow {
  dateIso: string;
  weekdayName: string;
  moonNakshatra: string;
  mercuryRetro: boolean;
  grahaYuddha: boolean;
  bias: 'TEJI (Bullish)' | 'MANDI (Bearish)' | 'MIXED';
  sectorsNoteEn: string;
}

export function compute7DayTejiMandiCalendar(params: {
  startUtcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
}): TejiMandiDayRow[] {
  const rows: TejiMandiDayRow[] = [];
  for (let i = 0; i < 7; i++) {
    const ms = params.startUtcMs + i * 86_400_000;
    const snap = computeMediniSnapshot({
      utcMs: ms,
      latitude: params.latitude,
      longitude: params.longitude,
      timezone: params.timezone,
      utcOffsetMinutes: params.offsetMinutes,
      ayanamsha: params.ayanamsa,
      nodeMode: params.nodeMode,
    });
    const moon = snap.planets.find((p) => p.id === 'Moon');
    const merc = snap.planets.find((p) => p.id === 'Mercury');
    const mars = snap.planets.find((p) => p.id === 'Mars');
    const weekday = VARA_INFO[new Date(ms).getUTCDay()].name;
    const hasWar = snap.grahaYuddhaActive.length > 0;
    const mercRetro = Boolean(merc?.isRetrograde);

    const bias: TejiMandiDayRow['bias'] =
      hasWar || (mars && [1, 4, 7, 10].includes(mars.houseNumber))
        ? 'TEJI (Bullish)'
        : mercRetro
          ? 'MANDI (Bearish)'
          : 'MIXED';

    rows.push({
      dateIso: new Date(ms).toISOString().slice(0, 10),
      weekdayName: weekday,
      moonNakshatra: moon?.nakshatraName || '—',
      mercuryRetro: mercRetro,
      grahaYuddha: hasWar,
      bias,
      sectorsNoteEn:
        bias === 'TEJI (Bullish)'
          ? 'Bullion, Energy, Defence & Metals firm'
          : bias === 'MANDI (Bearish)'
            ? 'IT, Banking & Grains range-bound / soft'
            : 'Balanced two-way liquidity across commodities',
    });
  }
  return rows;
}

const TARA_NAMES = [
  { en: 'Janma (1)', hi: 'जन्म (1)', good: true },
  { en: 'Sampat (2 · Wealth)', hi: 'संपत् (2 · धन)', good: true },
  { en: 'Vipat (3 · Obstacle)', hi: 'विपत् (3 · बाधा)', good: false },
  { en: 'Kshema (4 · Wellbeing)', hi: 'क्षेम (4 · कल्याण)', good: true },
  { en: 'Pratyak (5 · Friction)', hi: 'प्रत्यक् (5 · अवरोध)', good: false },
  { en: 'Sadhana (6 · Achievement)', hi: 'साधन (6 · सिद्धि)', good: true },
  { en: 'Naidhana (7 · Caution)', hi: 'नैधन (7 · सतर्कता)', good: false },
  { en: 'Mitra (8 · Friendly)', hi: 'मित्र (8 · अनुकूल)', good: true },
  { en: 'Parama Mitra (9 · Best)', hi: 'परम मित्र (9 · श्रेष्ठ)', good: true },
] as const;

const RAHU_KALAM_WINDOWS = [
  '16:30 – 18:00', // Sun
  '07:30 – 09:00', // Mon
  '15:00 – 16:30', // Tue
  '12:00 – 13:30', // Wed
  '13:30 – 15:00', // Thu
  '10:30 – 12:00', // Fri
  '09:00 – 10:30', // Sat
] as const;

export interface TodayForYouSummary {
  dateIso: string;
  dailyScore: number;
  chandraHouse: number;
  chandraFavorable: boolean;
  taraNameEn: string;
  taraNameHi: string;
  taraFavorable: boolean;
  activeMahadasha: string;
  activeAntardasha: string;
  rahuKalamApprox: string;
  panchangLineEn: string;
  panchangLineHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export function computeTodayForYouSummary(
  chart: ChartData,
  utcMs: number = Date.now(),
): TodayForYouSummary {
  const lat = chart.input?.latitude ?? 28.6139;
  const lng = chart.input?.longitude ?? 77.209;
  const tz = chart.input?.timezone ?? 'Asia/Kolkata';
  const offset = chart.offsetMinutesUsed ?? 330;

  const quick = computeDailyPanchangQuickCard({
    utcMs,
    latitude: lat,
    longitude: lng,
    timezone: tz,
    offsetMinutes: offset,
    ayanamsa: chart.settings?.ayanamsa ?? 'lahiri',
    nodeMode: chart.settings?.nodeMode ?? 'true',
  });

  const transitSnap = computeMediniSnapshot({
    utcMs,
    latitude: lat,
    longitude: lng,
    timezone: tz,
    utcOffsetMinutes: offset,
    ayanamsha: chart.settings?.ayanamsa ?? 'lahiri',
    nodeMode: chart.settings?.nodeMode ?? 'true',
  });

  const natalMoon = chart.planets.find((p) => p.id === 'Moon');
  const transitMoon = transitSnap.planets.find((p) => p.id === 'Moon');

  const chandraHouse =
    natalMoon && transitMoon
      ? ((transitMoon.signIndex - natalMoon.signIndex) % 12 + 12) % 12 + 1
      : 1;
  const chandraFavorable = ![4, 8, 12].includes(chandraHouse);

  const natalNak = natalMoon?.nakshatraIndex ?? 0;
  const transitNak = transitMoon?.nakshatraIndex ?? 0;
  const taraIdx = ((transitNak - natalNak) % 9 + 9) % 9;
  const tara = TARA_NAMES[taraIdx];

  const maha = chart.vimshottari.find((d) => utcMs >= d.startMs && utcMs <= d.endMs) ?? chart.vimshottari[0];
  const antar = maha?.children?.find((d) => utcMs >= d.startMs && utcMs <= d.endMs) ?? maha?.children?.[0];

  const localDay = new Date(utcMs + offset * 60_000).getUTCDay();
  const rahuKalamApprox = RAHU_KALAM_WINDOWS[localDay] ?? '12:00 – 13:30';

  let score = 55;
  if (chandraFavorable) score += 20;
  else if (chandraHouse === 8) score -= 18;
  else score -= 8;
  if (tara.good) score += 18;
  else score -= 12;
  if (!quick.isTravelCaution) score += 7;
  const dailyScore = Math.max(15, Math.min(98, score));

  const activeMahadasha = String(maha?.lord ?? '—');
  const activeAntardasha = String(antar?.lord ?? '—');

  const guidanceEn =
    dailyScore >= 75
      ? `Strong cosmic alignment under ${activeMahadasha}-${activeAntardasha} Dasha. Favor key decisions outside Rahu Kalam (${rahuKalamApprox}).`
      : dailyScore >= 50
        ? `Balanced day (${tara.en}). Routine progress works best; avoid impulsive risk during ${rahuKalamApprox}.`
        : `Go slow & steady (${tara.en}, Chandra ${chandraHouse}H). Prioritize reflection, mantra, and patience today.`;

  const guidanceHi =
    dailyScore >= 75
      ? `${activeMahadasha}-${activeAntardasha} दशा में आज शुभ संयोग है। राहु काल (${rahuKalamApprox}) छोड़कर प्रमुख कार्य करें।`
      : dailyScore >= 50
        ? `संतुलित दिन (${tara.hi})। नियमित कार्य उत्तम रहेंगे; ${rahuKalamApprox} के दौरान जल्दबाज़ी से बचें।`
        : `आज धैर्य व संयम रखें (${tara.hi}, चंद्र ${chandraHouse}वां भाव)। ध्यान, जप व नियमित दिनचर्या को प्राथमिकता दें।`;

  return {
    dateIso: quick.dateIso,
    dailyScore,
    chandraHouse,
    chandraFavorable,
    taraNameEn: tara.en,
    taraNameHi: tara.hi,
    taraFavorable: tara.good,
    activeMahadasha,
    activeAntardasha,
    rahuKalamApprox,
    panchangLineEn: `${quick.varaEn} · ${quick.pakshaEn} Tithi ${quick.tithiNumber} · ${quick.moonSign} (${quick.moonNakshatra})`,
    panchangLineHi: `${quick.varaHi} · ${quick.pakshaHi} तिथि ${quick.tithiNumber} · ${quick.moonSign} (${quick.moonNakshatra})`,
    guidanceEn,
    guidanceHi,
  };
}

function formatIcsDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

export function generateAstroCalendarIcs(chart: ChartData, daysAhead: number = 14): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AV Astro Vibe//Jyotish Hora//EN',
    'CALSCALE:GREGORIAN',
  ];

  const nowMs = Date.now();
  const safeDays = Math.max(1, Math.min(60, daysAhead));
  const lat = chart.input?.latitude ?? 28.6139;
  const lng = chart.input?.longitude ?? 77.209;
  const tz = chart.input?.timezone ?? 'Asia/Kolkata';
  const offset = chart.offsetMinutesUsed ?? 330;

  for (let i = 0; i < safeDays; i++) {
    const dayMs = nowMs + i * 86_400_000;
    const quick = computeDailyPanchangQuickCard({
      utcMs: dayMs,
      latitude: lat,
      longitude: lng,
      timezone: tz,
      offsetMinutes: offset,
    });
    const localDay = new Date(dayMs + offset * 60_000).getUTCDay();
    const rahu = RAHU_KALAM_WINDOWS[localDay] ?? '12:00 – 13:30';
    const [startHour, startMin] = rahu.split('–')[0].trim().split(':').map(Number);
    const startDate = new Date(dayMs);
    startDate.setUTCHours((startHour || 12) - Math.floor(offset / 60), (startMin || 0) - (offset % 60), 0, 0);
    const endDate = new Date(startDate.getTime() + 90 * 60_000);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:av-rahu-${quick.dateIso}@astrovibeav`);
    lines.push(`DTSTAMP:${formatIcsDate(new Date())}`);
    lines.push(`DTSTART:${formatIcsDate(startDate)}`);
    lines.push(`DTEND:${formatIcsDate(endDate)}`);
    lines.push(`SUMMARY:Rahu Kalam (${quick.varaEn}) · ${quick.pakshaEn} Tithi ${quick.tithiNumber}`);
    lines.push(`DESCRIPTION:Moon in ${quick.moonSign} (${quick.moonNakshatra}). Avoid starting major ventures during Rahu Kalam.`);
    lines.push('END:VEVENT');

    if (quick.tithiNumber === 11 || quick.tithiNumber === 15) {
      const label = quick.tithiNumber === 11 ? 'Ekadashi Vrat' : quick.pakshaEn === 'Shukla' ? 'Purnima' : 'Amavasya';
      const ymd = quick.dateIso.replace(/-/g, '');
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:av-tithi-${quick.dateIso}@astrovibeav`);
      lines.push(`DTSTAMP:${formatIcsDate(new Date())}`);
      lines.push(`DTSTART;VALUE=DATE:${ymd}`);
      lines.push(`SUMMARY:${label} (${quick.pakshaEn} Paksha)`);
      lines.push(`DESCRIPTION:Moon ${quick.moonSign} · ${quick.moonNakshatra}`);
      lines.push('END:VEVENT');
    }
  }

  // Upcoming Antardasha transitions within 1 year
  const oneYearLater = nowMs + 365 * 86_400_000;
  for (const md of chart.vimshottari) {
    for (const ad of md.children ?? []) {
      if (ad.startMs > nowMs && ad.startMs <= oneYearLater) {
        const d = new Date(ad.startMs);
        const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:av-dasha-${md.lord}-${ad.lord}-${ymd}@astrovibeav`);
        lines.push(`DTSTAMP:${formatIcsDate(new Date())}`);
        lines.push(`DTSTART;VALUE=DATE:${ymd}`);
        lines.push(`SUMMARY:Dasha Shift: ${md.lord}-${ad.lord} Antardasha Begins`);
        lines.push(`DESCRIPTION:Vimshottari Antardasha transition for ${chart.input.name}.`);
        lines.push('END:VEVENT');
      }
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcsFile(filename: string, content: string): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function scheduleDailyAstroNotifications(
  chart: ChartData,
  isHi: boolean = false,
): Promise<{ status: 'scheduled' | 'notified' | 'denied' | 'unsupported'; message: string }> {
  const summary = computeTodayForYouSummary(chart);
  const title = isHi ? `AV Astro Vibe · आज का ज्योतिष (${summary.dailyScore}/100)` : `AV Astro Vibe · Today (${summary.dailyScore}/100)`;
  const body = isHi ? summary.guidanceHi : summary.guidanceEn;

  try {
    const capPlugins = (window as unknown as {
      Capacitor?: {
        Plugins?: {
          LocalNotifications?: {
            requestPermissions: () => Promise<{ display: string }>;
            schedule: (opts: { notifications: Array<Record<string, unknown>> }) => Promise<void>;
          };
        };
      };
    }).Capacitor?.Plugins;

    if (capPlugins?.LocalNotifications) {
      const perm = await capPlugins.LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') {
        return {
          status: 'denied',
          message: isHi ? 'नोटिफिकेशन अनुमति अस्वीकृत हुई।' : 'Notification permission denied on device.',
        };
      }
      const tomorrowMorning = new Date();
      tomorrowMorning.setHours(7, 30, 0, 0);
      if (tomorrowMorning.getTime() <= Date.now()) {
        tomorrowMorning.setDate(tomorrowMorning.getDate() + 1);
      }
      await capPlugins.LocalNotifications.schedule({
        notifications: [
          {
            id: 1081,
            title,
            body,
            schedule: { at: tomorrowMorning, repeats: true, every: 'day' },
          },
        ],
      });
      return {
        status: 'scheduled',
        message: isHi ? 'दैनिक ऑफ़लाइन पंचांग व गोचर अलर्ट 07:30 पर सेट हो गया।' : 'Offline daily Panchang & transit alert scheduled for 07:30.',
      };
    }

    if (typeof Notification !== 'undefined') {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm === 'granted') {
        new Notification(title, { body });
        return {
          status: 'notified',
          message: isHi ? 'ब्राउज़र अलर्ट सक्रिय — आज का सारांश भेजा गया।' : 'Browser notification enabled — Today summary sent.',
        };
      }
      return {
        status: 'denied',
        message: isHi ? 'ब्राउज़र नोटिफिकेशन अनुमति बंद है।' : 'Browser notification permission was denied.',
      };
    }
  } catch {
    // Fallback below
  }

  return {
    status: 'unsupported',
    message: isHi ? 'इस डिवाइस पर .ics कैलेंडर एक्सपोर्ट का उपयोग करें।' : 'Use .ics Calendar Export to add daily alerts on this device.',
  };
}
