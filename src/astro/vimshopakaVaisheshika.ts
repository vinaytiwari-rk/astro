import { SEVEN_PLANETS } from './constants';
import type { ChartData, DignityLevel, DivisionalChartId, SevenPlanetId } from './types';

export interface VimshopakaPlanetRow {
  planet: SevenPlanetId;
  shadvargaScore: number; // out of 20
  saptavargaScore: number; // out of 20
  dasavargaScore: number; // out of 20
  shodashavargaScore: number; // out of 20
  auspiciousVargaCount: number; // out of 16
  vaisheshikamsaTitle: string;
  ishtaPhala: number; // 0..60
  kashtaPhala: number; // 0..60
  netEaseVerdictEn: string;
  netEaseVerdictHi: string;
}

const SHADVARGA_WEIGHTS: Array<[DivisionalChartId, number]> = [
  ['D1', 6], ['D2', 2], ['D3', 4], ['D9', 5], ['D12', 2], ['D30', 1],
];

const SAPTAVARGA_WEIGHTS: Array<[DivisionalChartId, number]> = [
  ['D1', 5], ['D2', 2], ['D3', 3], ['D7', 2.5], ['D9', 4.5], ['D12', 2], ['D30', 1],
];

const DASAVARGA_WEIGHTS: Array<[DivisionalChartId, number]> = [
  ['D1', 3], ['D2', 1.5], ['D3', 1.5], ['D7', 1.5], ['D9', 1.5],
  ['D10', 1.5], ['D12', 1.5], ['D16', 1.5], ['D30', 1.5], ['D60', 5],
];

const SHODASHAVARGA_WEIGHTS: Array<[DivisionalChartId, number]> = [
  ['D1', 3.5], ['D2', 1], ['D3', 1], ['D4', 0.5], ['D7', 0.5], ['D9', 3],
  ['D10', 0.5], ['D12', 0.5], ['D16', 2], ['D20', 0.5], ['D24', 0.5],
  ['D27', 0.5], ['D30', 1], ['D40', 0.5], ['D45', 0.5], ['D60', 4],
];

function dignityPoints20(dignity: DignityLevel | string): number {
  switch (dignity) {
    case 'Exalted':
    case 'Moolatrikona':
    case 'Own Sign':
      return 20;
    case 'Great Friend':
      return 18;
    case 'Friend':
      return 15;
    case 'Neutral':
      return 10;
    case 'Enemy':
      return 7;
    case 'Great Enemy':
    case 'Debilitated':
      return 5;
    default:
      return 10;
  }
}

function isAuspiciousDignity(dignity: DignityLevel | string): boolean {
  return ['Exalted', 'Moolatrikona', 'Own Sign', 'Great Friend', 'Friend'].includes(dignity);
}

function getVaisheshikamsaTitle(count: number): string {
  if (count >= 16) return 'Sridhamamsa (16/16)';
  if (count >= 13) return 'Vaisheshikamsa Supreme (13+)';
  if (count >= 9) return 'Airavatamsa (9+)';
  if (count >= 8) return 'Brahmalokamsa (8)';
  if (count >= 7) return 'Devalokamsa (7)';
  if (count >= 6) return 'Paravatamsa (6)';
  if (count >= 5) return 'Simhasanamsa (5)';
  if (count >= 4) return 'Gopuramsa (4)';
  if (count >= 3) return 'Uttamamsa (3)';
  if (count >= 2) return 'Parijatamsa (2)';
  return 'Ordinary (<2)';
}

function scoreGroup(chart: ChartData, planet: SevenPlanetId, weights: Array<[DivisionalChartId, number]>): number {
  let sum = 0;
  for (const [varga, weight] of weights) {
    const dig = chart.divisionalCharts[varga]?.placements.find((p) => p.id === planet)?.dignity ?? 'Neutral';
    sum += (dignityPoints20(dig) / 20) * weight;
  }
  return Number(sum.toFixed(2));
}

export function computeVimshopakaAndVaisheshika(chart: ChartData): VimshopakaPlanetRow[] {
  return SEVEN_PLANETS.map((planet) => {
    const shadvargaScore = scoreGroup(chart, planet, SHADVARGA_WEIGHTS);
    const saptavargaScore = scoreGroup(chart, planet, SAPTAVARGA_WEIGHTS);
    const dasavargaScore = scoreGroup(chart, planet, DASAVARGA_WEIGHTS);
    const shodashavargaScore = scoreGroup(chart, planet, SHODASHAVARGA_WEIGHTS);

    let auspiciousVargaCount = 0;
    for (const [varga] of SHODASHAVARGA_WEIGHTS) {
      const dig = chart.divisionalCharts[varga]?.placements.find((p) => p.id === planet)?.dignity ?? 'Neutral';
      if (isAuspiciousDignity(dig)) auspiciousVargaCount += 1;
    }

    const shad = chart.shadbala.find((s) => s.planet === planet);
    const ishtaPhala = Number((shad?.ishtaPhala ?? 30).toFixed(1));
    const kashtaPhala = Number((shad?.kashtaPhala ?? 30).toFixed(1));

    const netEaseVerdictEn =
      ishtaPhala >= kashtaPhala + 8
        ? 'High Ishta (smooth, rewarding Dasha results)'
        : kashtaPhala >= ishtaPhala + 8
          ? 'High Kashta (results demand persistence & remedies)'
          : 'Balanced Ishta-Kashta (effort yields steady gains)';

    const netEaseVerdictHi =
      ishtaPhala >= kashtaPhala + 8
        ? 'उच्च इष्टफल (दशा में सहज व शुभ परिणाम)'
        : kashtaPhala >= ishtaPhala + 8
          ? 'उच्च कष्टफल (परिश्रम व उपाय से सफलता)'
          : 'संतुलित इष्ट-कष्ट फल (प्रयास के अनुरूप उन्नति)';

    return {
      planet,
      shadvargaScore,
      saptavargaScore,
      dasavargaScore,
      shodashavargaScore,
      auspiciousVargaCount,
      vaisheshikamsaTitle: getVaisheshikamsaTitle(auspiciousVargaCount),
      ishtaPhala,
      kashtaPhala,
      netEaseVerdictEn,
      netEaseVerdictHi,
    };
  });
}
