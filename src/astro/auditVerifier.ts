import { calculateChart } from './calculator';
import { NAKSHATRAS, SEVEN_PLANETS } from './constants';
import { getDaysPerYear } from './dasha';
import { normalizeDeg } from './time';
import type { ChartData, DivisionalChartId, SevenPlanetId } from './types';

export type AuditCheckStatus = 'PASS' | 'WARN' | 'FAIL';

export interface AuditInvariantRow {
  id: string;
  labelEn: string;
  labelHi: string;
  observed: string;
  expected: string;
  status: AuditCheckStatus;
}

export interface PlanetaryAuditRow {
  id: string;
  tropicalDeg: number;
  ayanamsaDeg: number;
  expectedSiderealDeg: number;
  actualSiderealDeg: number;
  deltaDeg: number;
  signIndex: number;
  degreeInSign: number;
  nakshatraName: string;
  pada: number;
  houseNumber: number;
  rasiHouseNumber: number;
  retrograde: boolean;
  combust: boolean;
  vargottama: boolean;
  status: AuditCheckStatus;
}

export interface CalculationAuditReport {
  generatedForDate: string;
  invariants: AuditInvariantRow[];
  planetRows: PlanetaryAuditRow[];
  bavTotals: Array<{ planet: SevenPlanetId; total: number; expected: number; status: AuditCheckStatus }>;
  transitBodies: Array<{ id: string; signName: string; degreeInSign: number; dms: string; retrograde: boolean }>;
  overallStatus: AuditCheckStatus;
}

const CANONICAL_BAV_TOTALS: Record<SevenPlanetId, number> = {
  Sun: 48,
  Moon: 49,
  Mars: 39,
  Mercury: 54,
  Jupiter: 56,
  Venus: 52,
  Saturn: 39,
};

const CORE_VARGAS: DivisionalChartId[] = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D24', 'D30', 'D60'];

function angularDistanceDeg(a: number, b: number): number {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return Math.min(diff, 360 - diff);
}

export function runChartCalculationAudit(chart: ChartData, transitDateIso: string): CalculationAuditReport {
  const invariants: AuditInvariantRow[] = [];

  // 1. Sidereal coordinate consistency across Ascendant & Planets
  const planetRows: PlanetaryAuditRow[] = [chart.ascendant, ...chart.planets].map((b) => {
    const expectedSid = normalizeDeg(b.tropicalLongitude - chart.ayanamsaDeg);
    const delta = angularDistanceDeg(expectedSid, b.longitude);
    const nakIdx = Math.floor(normalizeDeg(b.longitude) / (360 / 27)) % 27;
    const nakName = NAKSHATRAS[nakIdx]?.name ?? b.nakshatraName;
    const padaCheck = b.pada >= 1 && b.pada <= 4;
    const signCheck = b.signIndex === Math.floor(normalizeDeg(b.longitude) / 30) % 12;
    const houseCheck = b.houseNumber >= 1 && b.houseNumber <= 12 && b.rasiHouseNumber >= 1 && b.rasiHouseNumber <= 12;
    const status: AuditCheckStatus =
      delta < 0.01 && padaCheck && signCheck && houseCheck && nakName === b.nakshatraName ? 'PASS' : 'FAIL';

    return {
      id: b.id,
      tropicalDeg: b.tropicalLongitude,
      ayanamsaDeg: chart.ayanamsaDeg,
      expectedSiderealDeg: expectedSid,
      actualSiderealDeg: b.longitude,
      deltaDeg: delta,
      signIndex: b.signIndex,
      degreeInSign: b.degreeInSign,
      nakshatraName: b.nakshatraName,
      pada: b.pada,
      houseNumber: b.houseNumber,
      rasiHouseNumber: b.rasiHouseNumber,
      retrograde: b.isRetrograde,
      combust: b.isCombust,
      vargottama: b.isVargottama,
      status,
    };
  });

  const maxCoordDelta = Math.max(...planetRows.map((r) => r.deltaDeg));
  invariants.push({
    id: 'tropical_sidereal_identity',
    labelEn: 'Tropical − Ayanamsa = Sidereal Identity',
    labelHi: 'सायन − अयनांश = निरयण स्पष्ट सत्यापन',
    observed: `Max Δ = ${maxCoordDelta.toFixed(6)}°`,
    expected: '< 0.01°',
    status: planetRows.every((r) => r.status === 'PASS') ? 'PASS' : 'FAIL',
  });

  // 2. SAV 337 Checksum
  const savSum = chart.ashtakavarga.sarva.reduce((s, n) => s + n, 0);
  invariants.push({
    id: 'ashtakavarga_sav_337',
    labelEn: 'Sarvashtakavarga (SAV) Total Bindus',
    labelHi: 'सर्वाष्टकवर्ग (SAV) कुल बिंदु योग',
    observed: String(savSum),
    expected: '337',
    status: savSum === 337 ? 'PASS' : 'FAIL',
  });

  // 3. BAV Per-Planet Bindu Totals
  const bavTotals = SEVEN_PLANETS.map((planet) => {
    const total = (chart.ashtakavarga.bhinna[planet] ?? []).reduce((s, n) => s + n, 0);
    const expected = CANONICAL_BAV_TOTALS[planet];
    return {
      planet,
      total,
      expected,
      status: (total === expected ? 'PASS' : 'FAIL') as AuditCheckStatus,
    };
  });
  invariants.push({
    id: 'ashtakavarga_bav_totals',
    labelEn: 'Bhinnashtakavarga 7-Graha Sum Check',
    labelHi: 'भिन्नाष्टकवर्ग सप्तग्रह बिंदु जाँच',
    observed: `${bavTotals.filter((b) => b.status === 'PASS').length}/7 exact`,
    expected: '7/7 canonical',
    status: bavTotals.every((b) => b.status === 'PASS') ? 'PASS' : 'FAIL',
  });

  // 4. Vimshottari 120Y cycle + continuity
  let dashaContinuityOk = chart.vimshottari.length >= 9;
  for (let i = 1; i < chart.vimshottari.length; i += 1) {
    if (Math.abs(chart.vimshottari[i].startMs - chart.vimshottari[i - 1].endMs) > 5) {
      dashaContinuityOk = false;
    }
  }
  const cycleMs =
    chart.vimshottari.length >= 9 ? chart.vimshottari[8].endMs - chart.vimshottari[0].startMs : 0;
  const expected120Ms = 120 * getDaysPerYear(chart.settings.dashaYearType) * 86_400_000;
  const dashaDiffSec = Math.abs(cycleMs - expected120Ms) / 1000;
  invariants.push({
    id: 'vimshottari_120y',
    labelEn: 'Vimshottari 120-Year Span & Continuity',
    labelHi: 'विंशोत्तरी 120-वर्ष चक्र एवं निरंतरता',
    observed: `Δ = ${dashaDiffSec.toFixed(3)}s`,
    expected: '< 1.0s & contiguous',
    status: dashaContinuityOk && dashaDiffSec < 1 ? 'PASS' : 'FAIL',
  });

  // 5. Shodashvarga completeness
  const presentVargas = CORE_VARGAS.filter(
    (v) => chart.divisionalCharts[v] && chart.divisionalCharts[v].placements.length >= 9
  );
  invariants.push({
    id: 'varga_completeness',
    labelEn: 'Core Shodashvarga Charts (D1–D60)',
    labelHi: 'षोडशवर्ग कुंडली पूर्णता (D1–D60)',
    observed: `${presentVargas.length}/${CORE_VARGAS.length} populated`,
    expected: `${CORE_VARGAS.length}/${CORE_VARGAS.length}`,
    status: presentVargas.length === CORE_VARGAS.length ? 'PASS' : 'WARN',
  });

  // 6. House cusps count
  invariants.push({
    id: 'bhava_cusps',
    labelEn: `Twelve Bhava Cusps (${chart.settings.houseSystem})`,
    labelHi: 'द्वादश भाव स्पष्ट व संधि',
    observed: `${chart.houses.length} cusps`,
    expected: '12 cusps',
    status: chart.houses.length === 12 ? 'PASS' : 'FAIL',
  });

  // 7. Transit calculation for targetDate
  const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(transitDateIso) ? transitDateIso : chart.input.date;
  const transitChart = calculateChart(
    {
      ...chart.input,
      id: 'audit-transit-probe',
      name: 'Audit Transit',
      date: cleanDate,
      time: '12:00:00',
    },
    chart.settings
  );
  const transitBodies = transitChart.planets.map((p) => ({
    id: p.id,
    signName: p.signName,
    degreeInSign: p.degreeInSign,
    dms: p.dms,
    retrograde: p.isRetrograde,
  }));

  const overallStatus: AuditCheckStatus = invariants.some((i) => i.status === 'FAIL')
    ? 'FAIL'
    : invariants.some((i) => i.status === 'WARN')
      ? 'WARN'
      : 'PASS';

  return {
    generatedForDate: cleanDate,
    invariants,
    planetRows,
    bavTotals,
    transitBodies,
    overallStatus,
  };
}
