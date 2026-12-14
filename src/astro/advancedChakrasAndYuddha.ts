import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SIGNS } from './constants';
import { computeTripatakiFromChart, type TripatakiVedhaItem } from './tithiPravesha';
import { angularDiffDeg, normalizeDeg } from './time';
import type { ChartData, SevenPlanetId } from './types';

export interface KalanalaProng {
  prong: 'Left (Vama)' | 'Center (Madhya)' | 'Right (Dakshina)';
  nakshatras: string[];
  planetsPresent: string[];
  status: 'Clear' | 'Benefic' | 'Afflicted';
}

export interface SphutaPoint {
  nameEn: string;
  nameHi: string;
  longitude: number;
  signName: string;
  degreeInSign: number;
  nakshatraName: string;
  formulaEn: string;
}

export interface GrahaYuddhaItem {
  planetA: SevenPlanetId;
  planetB: SevenPlanetId;
  separationDeg: number;
  latADeg: number;
  latBDeg: number;
  winner: SevenPlanetId;
  loser: SevenPlanetId;
  balaTransferNoteEn: string;
  balaTransferNoteHi: string;
}

export interface AdvancedChakrasAndYuddhaReport {
  tripataki: TripatakiVedhaItem[];
  chandraKalanala: KalanalaProng[];
  suryaKalanala: KalanalaProng[];
  sphutas: SphutaPoint[];
  grahaYuddha: GrahaYuddhaItem[];
}

const TARA_GRAHAS: Array<{ id: SevenPlanetId; body: Astronomy.Body }> = [
  { id: 'Mars', body: Astronomy.Body.Mars },
  { id: 'Mercury', body: Astronomy.Body.Mercury },
  { id: 'Jupiter', body: Astronomy.Body.Jupiter },
  { id: 'Venus', body: Astronomy.Body.Venus },
  { id: 'Saturn', body: Astronomy.Body.Saturn },
];

function buildSphuta(nameEn: string, nameHi: string, lon: number, formulaEn: string): SphutaPoint {
  const norm = normalizeDeg(lon);
  const signIdx = Math.floor(norm / 30) % 12;
  const nakIdx = Math.floor(norm / (360 / 27)) % 27;
  return {
    nameEn,
    nameHi,
    longitude: Number(norm.toFixed(2)),
    signName: SIGNS[signIdx].name,
    degreeInSign: Number((norm % 30).toFixed(2)),
    nakshatraName: NAKSHATRAS[nakIdx].name,
    formulaEn,
  };
}

function buildKalanalaProngs(chart: ChartData, baseNakIdx: number): KalanalaProng[] {
  const prongs: Array<{ prong: KalanalaProng['prong']; offsets: number[] }> = [
    { prong: 'Left (Vama)', offsets: [1, 4, 7, 10, 13, 16, 19, 22, 25] },
    { prong: 'Center (Madhya)', offsets: [0, 3, 6, 9, 12, 15, 18, 21, 24] },
    { prong: 'Right (Dakshina)', offsets: [2, 5, 8, 11, 14, 17, 20, 23, 26] },
  ];
  const benefics = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);
  const malefics = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

  return prongs.map((pr) => {
    const nakIdxs = pr.offsets.map((off) => (baseNakIdx + off) % 27);
    const planets = chart.planets.filter((p) => nakIdxs.includes(p.nakshatraIndex));
    const ben = planets.filter((p) => benefics.has(p.id)).length;
    const mal = planets.filter((p) => malefics.has(p.id)).length;
    const status: KalanalaProng['status'] = mal > ben ? 'Afflicted' : ben > 0 ? 'Benefic' : 'Clear';
    return {
      prong: pr.prong,
      nakshatras: nakIdxs.slice(0, 4).map((idx) => NAKSHATRAS[idx].name),
      planetsPresent: planets.map((p) => `${p.id} (${NAKSHATRAS[p.nakshatraIndex].name})`),
      status,
    };
  });
}

export function computeAdvancedChakrasAndYuddha(chart: ChartData): AdvancedChakrasAndYuddhaReport {
  const tripataki = computeTripatakiFromChart(chart);

  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const sun = chart.planets.find((p) => p.id === 'Sun')!;
  const rahu = chart.planets.find((p) => p.id === 'Rahu')!;
  const mandi = chart.specialPoints.find((s) => s.id === 'Mandi');
  const gulikaLon = mandi?.longitude ?? normalizeDeg(chart.ascendant.longitude + 180);

  const chandraKalanala = buildKalanalaProngs(chart, moon.nakshatraIndex);
  const suryaKalanala = buildKalanalaProngs(chart, sun.nakshatraIndex);

  const trisphutaLon = normalizeDeg(chart.ascendant.longitude + moon.longitude + gulikaLon);
  const chatussphutaLon = normalizeDeg(trisphutaLon + sun.longitude);
  const panchasphutaLon = normalizeDeg(chatussphutaLon + rahu.longitude);

  const sphutas: SphutaPoint[] = [
    buildSphuta('Trisphuta', 'त्रिस्फुट', trisphutaLon, 'Ascendant + Moon + Gulika/Mandi'),
    buildSphuta('Chatussphuta', 'चतुःस्फुट', chatussphutaLon, 'Trisphuta + Sun'),
    buildSphuta('Panchasphuta', 'पञ्चस्फुट', panchasphutaLon, 'Chatussphuta + Rahu'),
  ];

  // Exact astronomical Graha Yuddha (planetary war within 1.0 deg longitude)
  const time = Astronomy.MakeTime(new Date(chart.utcIso));
  const latMap = new Map<SevenPlanetId, number>();
  for (const tg of TARA_GRAHAS) {
    const vec = Astronomy.GeoVector(tg.body, time, true);
    const ecl = Astronomy.Ecliptic(vec);
    latMap.set(tg.id, ecl.elat);
  }

  const grahaYuddha: GrahaYuddhaItem[] = [];
  for (let i = 0; i < TARA_GRAHAS.length; i += 1) {
    for (let j = i + 1; j < TARA_GRAHAS.length; j += 1) {
      const a = TARA_GRAHAS[i].id;
      const b = TARA_GRAHAS[j].id;
      const pA = chart.planets.find((p) => p.id === a);
      const pB = chart.planets.find((p) => p.id === b);
      if (!pA || !pB) continue;
      const sep = angularDiffDeg(pA.longitude, pB.longitude);
      if (sep <= 1.0) {
        const latA = latMap.get(a) ?? pA.latitude;
        const latB = latMap.get(b) ?? pB.latitude;
        // Classical Suryasiddhanta / BPHS rule: higher northern ecliptic latitude wins (Venus exception if brighter)
        const winner = latA >= latB ? a : b;
        const loser = winner === a ? b : a;
        grahaYuddha.push({
          planetA: a,
          planetB: b,
          separationDeg: Number(sep.toFixed(3)),
          latADeg: Number(latA.toFixed(3)),
          latBDeg: Number(latB.toFixed(3)),
          winner,
          loser,
          balaTransferNoteEn: `${winner} wins Graha Yuddha over ${loser} (sep ${sep.toFixed(2)}°, lat ${latA.toFixed(2)}° vs ${latB.toFixed(2)}°); ${winner} gains Shadbala.`,
          balaTransferNoteHi: `ग्रह युद्ध में ${winner} ने ${loser} को पराजित किया (अंतर ${sep.toFixed(2)}°); ${winner} का बल बढ़ता है और ${loser} का बल क्षीण होता है।`,
        });
      }
    }
  }

  return {
    tripataki,
    chandraKalanala,
    suryaKalanala,
    sphutas,
    grahaYuddha,
  };
}
