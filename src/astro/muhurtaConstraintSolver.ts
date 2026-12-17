import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS } from './constants';
import { computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { ChartData } from './types';

export interface MuhurtaConstraintWindow {
  dateIso: string;
  startTimeLocal: string;
  endTimeLocal: string;
  score: number;
  nakshatra: string;
  tithiNumber: number;
  tarabalaGood: boolean;
  chandrabalaGood: boolean;
  bhadraFree: boolean;
  panchakaFree: boolean;
  siddhiYoga: string | null;
  reasons: string[];
}

const GOOD_TARA_OFFSETS = new Set([1, 3, 5, 7, 8]); // Sampat, Kshema, Sadhana, Mitra, Parama Mitra; Janma is not treated as an unconditional benefic
const GOOD_CHANDRA_HOUSES = new Set([1, 3, 6, 7, 10, 11]);

export function solveMultiConstraintMuhurta(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  scanDays: number = 90,
): MuhurtaConstraintWindow[] {
  const natalMoon = chart.planets.find((p) => p.id === 'Moon')!;
  const startMs = Date.parse(`${startDateIso}T06:00:00.000Z`) - chart.offsetMinutesUsed * 60_000;
  const results: MuhurtaConstraintWindow[] = [];

  // Scan daytime + evening slots in 3-hour blocks across up to 90 days (fast & covers morning/noon/evening)
  const slotsPerDay = [7.5, 10.5, 12.0, 16.5, 19.5]; // local hours
  const totalDays = Math.min(90, Math.max(7, scanDays));

  for (let d = 0; d < totalDays; d += 1) {
    for (const hr of slotsPerDay) {
      const tMs = startMs + d * 86_400_000 + (hr - 6) * 3600_000;
      const astroTime = Astronomy.MakeTime(new Date(tMs));
      const ayan = computeAyanamsaDeg(astroTime, chart.settings.ayanamsa);

      const sunTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, astroTime, true)).elon;
      const moonTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, astroTime, true)).elon;
      const sunSid = normalizeDeg(sunTrop - ayan);
      const moonSid = normalizeDeg(moonTrop - ayan);

      const nakIdx = Math.floor(moonSid / (360 / 27)) % 27;
      const moonSignIdx = Math.floor(moonSid / 30) % 12;
      const elong = normalizeDeg(moonSid - sunSid);
      const tithiNum = Math.floor(elong / 12) + 1;

      const taraOffset = ((nakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
      const tarabalaGood = GOOD_TARA_OFFSETS.has(taraOffset);
      const chandraHouse = ((moonSignIdx - natalMoon.signIndex + 12) % 12) + 1;
      const chandrabalaGood = GOOD_CHANDRA_HOUSES.has(chandraHouse);

      // Vishti (Bhadra) is a Karana, not a fixed list of Tithi numbers.
      // Each Tithi has two half-tithis; movable Karanas repeat in a 7-step cycle.
      const halfTithiIndex = Math.floor(elong / 6);
      const bhadraFree = !(
        halfTithiIndex >= 1 &&
        halfTithiIndex <= 56 &&
        halfTithiIndex % 7 === 0
      );

      // Panchaka begins in the final two padas of Dhanishtha, then spans
      // Shatabhisha through Revati. Exclude only that Dhanishtha half.
      const nakshatraSpan = 360 / 27;
      const nakshatraProgress = (moonSid % nakshatraSpan) / nakshatraSpan;
      const inDhanishthaPanchaka = nakIdx === 21 && nakshatraProgress >= 0.5;
      const panchakaFree = !inDhanishthaPanchaka && ![22, 23, 24, 25].includes(nakIdx);

      const loc = new Date(tMs + chart.offsetMinutesUsed * 60_000);
      const weekday = loc.getUTCDay(); // 0=Sun..6=Sat
      let siddhiYoga: string | null = null;
      if (weekday === 4 && nakIdx === 7) siddhiYoga = 'Guru Pushya Yoga';
      else if (weekday === 0 && nakIdx === 7) siddhiYoga = 'Ravi Pushya Yoga';
      else if (weekday === 0 && nakIdx === 12) siddhiYoga = 'Sarvartha Siddhi (Sun+Hasta)';
      else if (weekday === 3 && nakIdx === 3) siddhiYoga = 'Sarvartha Siddhi (Wed+Rohini)';
      else if (hr >= 11.75 && hr <= 12.5 && weekday !== 3) siddhiYoga = 'Abhijit Muhurta';

      let score = 40;
      const reasons: string[] = [];
      if (tarabalaGood) { score += 18; reasons.push('Tarabala ✓'); }
      if (chandrabalaGood) { score += 18; reasons.push(`Chandrabala H${chandraHouse} ✓`); }
      if (bhadraFree) { score += 8; reasons.push('Bhadra-Free ✓'); }
      if (panchakaFree) { score += 8; reasons.push('Panchaka-Free ✓'); }
      if (siddhiYoga) { score += 12; reasons.push(siddhiYoga); }

      if (score >= 80) {
        const pad = (n: number) => String(n).padStart(2, '0');
        const dateIso = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())}`;
        const hStart = Math.floor(hr);
        const mStart = Math.round((hr - hStart) * 60);
        const hEnd = Math.floor(hr + 0.5);
        const mEnd = Math.round(((hr + 0.5) - hEnd) * 60);

        results.push({
          dateIso,
          startTimeLocal: `${pad(hStart)}:${pad(mStart)}`,
          endTimeLocal: `${pad(hEnd)}:${pad(mEnd)}`,
          score: Math.min(100, score),
          nakshatra: NAKSHATRAS[nakIdx].name,
          tithiNumber: tithiNum,
          tarabalaGood,
          chandrabalaGood,
          bhadraFree,
          panchakaFree,
          siddhiYoga,
          reasons,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score || a.dateIso.localeCompare(b.dateIso));
  return results.slice(0, 15);
}
