import * as Astronomy from 'astronomy-engine';
import { SIGNS } from './constants';
import { computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { ChartData, SevenPlanetId } from './types';

export interface KakshyaTransitCell {
  dateIso: string;
  planet: 'Saturn' | 'Jupiter' | 'Mars' | 'Sun';
  signName: string;
  bavBindus: number; // 0..8
  kakshyaLord: SevenPlanetId | 'Asc';
  hasKakshyaBindu: boolean;
  tier: 'Golden Window (5+ Bindus & Kakshya)' | 'Caution (0–2 Bindus / Void)' | 'Steady';
}

export interface AshtakavargaHeatmapReport {
  startDateIso: string;
  daysScanned: number;
  cells: KakshyaTransitCell[];
  goldenWindowsCount: number;
  cautionWindowsCount: number;
  shodhyaPindaSummary: Array<{ planet: SevenPlanetId; shodhyaPinda: number }>;
}

const KAKSHYA_LORDS: Array<SevenPlanetId | 'Asc'> = [
  'Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Asc',
];

const TRACKED_BODIES: Array<{ id: 'Saturn' | 'Jupiter' | 'Mars' | 'Sun'; body: Astronomy.Body }> = [
  { id: 'Saturn', body: Astronomy.Body.Saturn },
  { id: 'Jupiter', body: Astronomy.Body.Jupiter },
  { id: 'Mars', body: Astronomy.Body.Mars },
  { id: 'Sun', body: Astronomy.Body.Sun },
];

export function computeAshtakavargaTransitHeatmap(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  days: number = 365,
  stepDays: number = 15,
): AshtakavargaHeatmapReport {
  const startMs = Date.parse(`${startDateIso}T12:00:00.000Z`);
  const cells: KakshyaTransitCell[] = [];
  let goldenWindowsCount = 0;
  let cautionWindowsCount = 0;

  for (let d = 0; d <= days; d += stepDays) {
    const tMs = startMs + d * 86_400_000;
    const dateIso = new Date(tMs).toISOString().slice(0, 10);
    const astroTime = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(astroTime, chart.settings.ayanamsa);

    for (const tb of TRACKED_BODIES) {
      const vec = Astronomy.GeoVector(tb.body, astroTime, true);
      const trop = Astronomy.Ecliptic(vec).elon;
      const sid = normalizeDeg(trop - ayan);
      const signIdx = Math.floor(sid / 30) % 12;
      const degInSign = sid % 30;
      const kakshyaIdx = Math.min(7, Math.floor(degInSign / 3.75));
      const kakshyaLord = KAKSHYA_LORDS[kakshyaIdx];

      const bavBindus = chart.ashtakavarga.bhinna[tb.id]?.[signIdx] ?? 4;
      const hasKakshyaBindu = (chart.ashtakavarga.prastara[tb.id]?.[kakshyaLord]?.[signIdx] ?? 0) === 1;

      let tier: KakshyaTransitCell['tier'] = 'Steady';
      if (bavBindus >= 5 && hasKakshyaBindu) {
        tier = 'Golden Window (5+ Bindus & Kakshya)';
        goldenWindowsCount += 1;
      } else if (bavBindus <= 2 || !hasKakshyaBindu) {
        tier = 'Caution (0–2 Bindus / Void)';
        cautionWindowsCount += 1;
      }

      cells.push({
        dateIso,
        planet: tb.id,
        signName: SIGNS[signIdx].name,
        bavBindus,
        kakshyaLord,
        hasKakshyaBindu,
        tier,
      });
    }
  }

  const shodhyaPindaSummary: Array<{ planet: SevenPlanetId; shodhyaPinda: number }> = (
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as SevenPlanetId[]
  ).map((p) => ({
    planet: p,
    shodhyaPinda: chart.ashtakavarga.shodhyaPinda?.[p]?.shodhyaPinda ?? 0,
  }));

  return {
    startDateIso,
    daysScanned: days,
    cells,
    goldenWindowsCount,
    cautionWindowsCount,
    shodhyaPindaSummary,
  };
}
