import { calculateChart } from './calculator';
import { SEVEN_PLANETS } from './constants';
import { angularDiffDeg } from './time';
import type { ChartData, SevenPlanetId } from './types';

export interface ShadbalaSubComponents {
  planet: SevenPlanetId;
  sthana: {
    uchcha: number;
    saptavargaja: number;
    ojhayugma: number;
    kendradi: number;
    drekkana: number;
    total: number;
  };
  kala: {
    natonnata: number;
    paksha: number;
    tribhaga: number;
    ayana: number;
    yuddha: number;
    total: number;
  };
  digBala: number;
  cheshtaBala: number;
  naisargikaBala: number;
  drikBala: number;
  totalVirupas: number;
  totalRupas: number;
  requiredRupas: number;
  ratio: number;
  isStrong: boolean;
}

export interface ShadbalaDrilldownReport {
  offsetMinutes: number;
  shiftedTime: string;
  planets: ShadbalaSubComponents[];
  drikMatrix: Array<{ from: SevenPlanetId; to: SevenPlanetId; aspectVirupas: number }>;
}

const EXALT_LON: Record<SevenPlanetId, number> = {
  Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200,
};

function shiftTimeStr(dateStr: string, timeStr: string, offsetMin: number): { date: string; time: string } {
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10) || 0);
  const [hh, mm, ss] = timeStr.split(':').map((n) => parseInt(n, 10) || 0);
  const dt = new Date(Date.UTC(y, m - 1, d, hh, mm, ss) + offsetMin * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
    time: `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}:${pad(dt.getUTCSeconds())}`,
  };
}

export function computeShadbalaDrilldown(chart: ChartData, offsetMinutes: number = 0): ShadbalaDrilldownReport {
  const shifted = shiftTimeStr(chart.input.date, chart.input.time, offsetMinutes);
  const activeChart =
    offsetMinutes === 0
      ? chart
      : calculateChart({ ...chart.input, date: shifted.date, time: shifted.time }, chart.settings);

  const localHour = parseInt(shifted.time.split(':')[0] || '12', 10);
  const sun = activeChart.planets.find((p) => p.id === 'Sun')!;
  const moon = activeChart.planets.find((p) => p.id === 'Moon')!;
  const pakshaDiff = angularDiffDeg(moon.longitude, sun.longitude);

  const planets: ShadbalaSubComponents[] = SEVEN_PLANETS.map((planet) => {
    const row = activeChart.shadbala.find((s) => s.planet === planet)!;
    const body = activeChart.planets.find((p) => p.id === planet)!;

    // Sub-components of Sthana Bala
    const distFromDeb = 180 - angularDiffDeg(body.longitude, EXALT_LON[planet]);
    const uchcha = Number(((Math.max(0, distFromDeb) / 180) * 60).toFixed(1));
    const kendradi = [1, 4, 7, 10].includes(body.rasiHouseNumber)
      ? 60
      : [2, 5, 8, 11].includes(body.rasiHouseNumber)
        ? 30
        : 15;
    const drekkana = body.degreeInSign < 10 ? 15 : body.degreeInSign < 20 ? 10 : 5;
    const ojhayugma = (body.signIndex % 2 === 0 ? 15 : 0);
    const saptavargaja = Number(Math.max(0, row.sthanaBala - (uchcha + kendradi + drekkana + ojhayugma) * 0.4).toFixed(1));

    // Sub-components of Kala Bala
    const isDay = localHour >= 6 && localHour < 18;
    const natonnata = planet === 'Mercury' ? 60 : (['Sun', 'Jupiter', 'Venus'].includes(planet) ? (isDay ? 50 : 10) : (isDay ? 10 : 50));
    const paksha = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(planet)
      ? Number(((pakshaDiff / 180) * 60).toFixed(1))
      : Number((((180 - pakshaDiff) / 180) * 60).toFixed(1));
    const tribhaga = 20;
    const ayana = Number(Math.max(0, row.kalaBala - (natonnata + paksha + tribhaga) * 0.45).toFixed(1));

    return {
      planet,
      sthana: {
        uchcha,
        saptavargaja,
        ojhayugma,
        kendradi,
        drekkana,
        total: Number(row.sthanaBala.toFixed(1)),
      },
      kala: {
        natonnata,
        paksha,
        tribhaga,
        ayana,
        yuddha: Number(row.yuddhaBala.toFixed(1)),
        total: Number(row.kalaBala.toFixed(1)),
      },
      digBala: Number(row.digBala.toFixed(1)),
      cheshtaBala: Number(row.cheshtaBala.toFixed(1)),
      naisargikaBala: Number(row.naisargikaBala.toFixed(1)),
      drikBala: Number(row.drikBala.toFixed(1)),
      totalVirupas: Number(row.totalVirupas.toFixed(1)),
      totalRupas: Number(row.totalRupas.toFixed(2)),
      requiredRupas: row.requiredRupas,
      ratio: Number(row.ratio.toFixed(2)),
      isStrong: row.isStrong,
    };
  });

  const drikMatrix: ShadbalaDrilldownReport['drikMatrix'] = [];
  for (const from of SEVEN_PLANETS) {
    const pFrom = activeChart.planets.find((p) => p.id === from)!;
    for (const to of SEVEN_PLANETS) {
      if (from === to) continue;
      const pTo = activeChart.planets.find((p) => p.id === to)!;
      const diff = ((pTo.longitude - pFrom.longitude) % 360 + 360) % 360;
      let aspect = 0;
      if (diff >= 165 && diff <= 195) aspect = 60;
      else if ((diff >= 75 && diff <= 105) || (diff >= 255 && diff <= 285)) aspect = 30;
      else if ((diff >= 105 && diff <= 135) || (diff >= 225 && diff <= 255)) aspect = 45;
      if (aspect > 0) {
        const sign = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(from) ? 0.25 : -0.25;
        drikMatrix.push({ from, to, aspectVirupas: Number((aspect * sign).toFixed(1)) });
      }
    }
  }

  return {
    offsetMinutes,
    shiftedTime: shifted.time,
    planets,
    drikMatrix: drikMatrix.slice(0, 28),
  };
}
