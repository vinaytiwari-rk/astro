import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSnapshot, type MediniMomentCalculation } from '../astronomy/mediniCalculationEngine';

export type CardinalIngressType = 'aries' | 'cancer' | 'libra' | 'capricorn';

export interface TropicalIngressReport {
  year: number;
  ingressType: CardinalIngressType;
  ingressUtcIso: string;
  ascendantSign: string;
  ascendantModality: 'Cardinal' | 'Fixed' | 'Mutable';
  modalityMeaningEn: string;
  modalityMeaningHi: string;
  angularPlanets: Array<{ id: string; house: number; sign: string }>;
  summaryEn: string;
  summaryHi: string;
  snapshot: MediniMomentCalculation;
}

export interface MonthlyLunationReport {
  monthLabel: string;
  newMoonUtcIso: string;
  fullMoonUtcIso: string;
  newMoonSign: string;
  fullMoonSign: string;
  newMoonHouseInIngress: number;
  summaryEn: string;
  summaryHi: string;
}

export interface OuterPlanetCycleStatus {
  pair: string;
  pairHi: string;
  angleDeg: number;
  aspectName: string;
  cycleEraEn: string;
  cycleEraHi: string;
}

export interface AstrocartographyLineHit {
  countryId: string;
  capital: string;
  planetId: string;
  lineType: 'MC' | 'IC' | 'ASC' | 'DSC';
  orbDeg: number;
  meaningEn: string;
  meaningHi: string;
}

const SIGN_NAMES = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const INGRESS_TARGET_DEG: Record<CardinalIngressType, { deg: number; startMonth: number; startDay: number }> = {
  aries: { deg: 0, startMonth: 2, startDay: 18 },
  cancer: { deg: 90, startMonth: 5, startDay: 19 },
  libra: { deg: 180, startMonth: 8, startDay: 20 },
  capricorn: { deg: 270, startMonth: 11, startDay: 19 },
};

const CAPITAL_POINTS = [
  { countryId: 'IN', capital: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { countryId: 'US', capital: 'Washington DC', lat: 38.9072, lon: -77.0369 },
  { countryId: 'CN', capital: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { countryId: 'RU', capital: 'Moscow', lat: 55.7558, lon: 37.6173 },
  { countryId: 'GB', capital: 'London', lat: 51.5074, lon: -0.1278 },
  { countryId: 'PK', capital: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { countryId: 'JP', capital: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { countryId: 'DE', capital: 'Berlin', lat: 52.52, lon: 13.405 },
  { countryId: 'IL', capital: 'Jerusalem', lat: 31.7683, lon: 35.2137 },
  { countryId: 'UA', capital: 'Kyiv', lat: 50.4501, lon: 30.5234 },
];

function wrap180(diff: number): number {
  return ((diff + 180) % 360 + 360) % 360 - 180;
}

function getTropicalSunLon(utcMs: number): number {
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    ayanamsha: 'lahiri',
    nodeMode: 'mean',
  });
  return snap.planets.find((p) => p.id === 'Sun')?.tropicalLongitude ?? 0;
}

export function findTropicalIngressUtc(year: number, ingressType: CardinalIngressType): string {
  const cfg = INGRESS_TARGET_DEG[ingressType];
  let lo = Date.UTC(year, cfg.startMonth, cfg.startDay, 0, 0, 0);
  let hi = lo + 6 * 86400 * 1000;

  for (let i = 0; i < 20; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    const diff = wrap180(getTropicalSunLon(mid) - cfg.deg);
    if (diff < 0) lo = mid;
    else hi = mid;
  }
  return new Date(Math.floor((lo + hi) / 2)).toISOString();
}

export function computeTropicalIngressChart(params: {
  year: number;
  ingressType?: CardinalIngressType;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
}): TropicalIngressReport {
  const ingressType = params.ingressType || 'aries';
  const ingressUtcIso = findTropicalIngressUtc(params.year, ingressType);
  const snapshot = computeMediniSnapshot({
    utcMs: Date.parse(ingressUtcIso),
    latitude: params.latitude ?? 28.6139,
    longitude: params.longitude ?? 77.209,
    timezone: params.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: params.offsetMinutes ?? 330,
    ayanamsha: params.ayanamsha || 'lahiri',
    nodeMode: params.nodeMode || 'mean',
    includeOuterPlanets: true,
  });

  const sun = snapshot.planets.find((p) => p.id === 'Sun');
  const tropAscLon = ((snapshot.ascendantSidereal + ((sun?.tropicalLongitude ?? 0) - (sun?.siderealLongitude ?? 0))) % 360 + 360) % 360;
  const tropAscIdx = Math.floor(tropAscLon / 30);
  const ascendantSign = SIGN_NAMES[tropAscIdx];
  const modIdx = tropAscIdx % 3;
  const ascendantModality: TropicalIngressReport['ascendantModality'] =
    modIdx === 0 ? 'Cardinal' : modIdx === 1 ? 'Fixed' : 'Mutable';

  const modalityMeaningEn =
    ascendantModality === 'Cardinal'
      ? 'Cardinal Ascendant: fast-moving policy shifts, rapid diplomatic/geopolitical developments across the cycle.'
      : ascendantModality === 'Fixed'
        ? 'Fixed Ascendant: durable governance, stubborn standoffs, and steady structural trends.'
        : 'Mutable Ascendant: adaptability, coalition negotiations, and transitional adjustments.';
  const modalityMeaningHi =
    ascendantModality === 'Cardinal'
      ? 'चर (Cardinal) लग्न: तेज़ी से बदलती नीतियाँ, सक्रिय कूटनीति व त्वरित राजनीतिक घटनाक्रम।'
      : ascendantModality === 'Fixed'
        ? 'स्थिर (Fixed) लग्न: नीतिगत निरंतरता, अडिग रुख व दीर्घकालिक ढाँचागत स्थिरता।'
        : 'द्विस्वभाव (Mutable) लग्न: लचीलापन, गठबंधन संवाद व संक्रमणकालीन बदलाव।';

  const angularPlanets = snapshot.planets
    .map((p) => {
      const pTropIdx = Math.floor((((p.tropicalLongitude % 360) + 360) % 360) / 30);
      const house = ((pTropIdx - tropAscIdx + 12) % 12) + 1;
      return { id: p.id, house, sign: SIGN_NAMES[pTropIdx] };
    })
    .filter((p) => p.house === 1 || p.house === 4 || p.house === 7 || p.house === 10);

  const summaryEn = `${ingressType.toUpperCase()} Ingress (${ingressUtcIso.slice(0, 10)}) rises in ${ascendantSign} (${ascendantModality}) with ${angularPlanets.map((a) => `${a.id} in H${a.house}`).join(', ') || 'balanced angles'}.`;
  const summaryHi = `${ingressType.toUpperCase()} प्रवेश कुंडली (${ingressUtcIso.slice(0, 10)}) ${ascendantSign} (${ascendantModality}) लग्न में बनी है; केंद्र भाव में ${angularPlanets.map((a) => `${a.id} (भाव ${a.house})`).join(', ') || 'संतुलित ग्रह स्थिति'} है।`;

  return {
    year: params.year,
    ingressType,
    ingressUtcIso,
    ascendantSign,
    ascendantModality,
    modalityMeaningEn,
    modalityMeaningHi,
    angularPlanets,
    summaryEn,
    summaryHi,
    snapshot,
  };
}

export function computeMonthlyLunationTrigger(params: {
  year: number;
  monthZeroIndexed: number; // 0..11
  ingressAscSignIdx?: number;
}): MonthlyLunationReport {
  const startMs = Date.UTC(params.year, params.monthZeroIndexed, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, params.monthZeroIndexed + 1, 1, 0, 0, 0);
  const stepMs = 12 * 3600 * 1000;

  let newMoonMs = startMs + 14 * 86400 * 1000;
  let fullMoonMs = startMs + 2 * 86400 * 1000;
  let minNewAbs = 999;
  let minFullAbs = 999;

  for (let ms = startMs; ms < endMs; ms += stepMs) {
    const snap = computeMediniSnapshot({
      utcMs: ms,
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const sun = snap.planets.find((p) => p.id === 'Sun')?.tropicalLongitude ?? 0;
    const moon = snap.planets.find((p) => p.id === 'Moon')?.tropicalLongitude ?? 0;
    const dNew = Math.abs(wrap180(moon - sun));
    const dFull = Math.abs(Math.abs(wrap180(moon - sun)) - 180);
    if (dNew < minNewAbs) {
      minNewAbs = dNew;
      newMoonMs = ms;
    }
    if (dFull < minFullAbs) {
      minFullAbs = dFull;
      fullMoonMs = ms;
    }
  }

  const nmSnap = computeMediniSnapshot({
    utcMs: newMoonMs,
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    ayanamsha: 'lahiri',
    nodeMode: 'mean',
  });
  const fmSnap = computeMediniSnapshot({
    utcMs: fullMoonMs,
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    ayanamsha: 'lahiri',
    nodeMode: 'mean',
  });
  const nmMoon = nmSnap.planets.find((p) => p.id === 'Moon')?.tropicalLongitude ?? 0;
  const fmMoon = fmSnap.planets.find((p) => p.id === 'Moon')?.tropicalLongitude ?? 0;
  const nmIdx = Math.floor((((nmMoon % 360) + 360) % 360) / 30);
  const fmIdx = Math.floor((((fmMoon % 360) + 360) % 360) / 30);
  const houseInIngress = ((nmIdx - (params.ingressAscSignIdx ?? 0) + 12) % 12) + 1;

  const monthLabel = new Date(startMs).toISOString().slice(0, 7);
  return {
    monthLabel,
    newMoonUtcIso: new Date(newMoonMs).toISOString(),
    fullMoonUtcIso: new Date(fullMoonMs).toISOString(),
    newMoonSign: SIGN_NAMES[nmIdx],
    fullMoonSign: SIGN_NAMES[fmIdx],
    newMoonHouseInIngress: houseInIngress,
    summaryEn: `New Moon (${new Date(newMoonMs).toISOString().slice(0, 10)}) in ${SIGN_NAMES[nmIdx]} activates House ${houseInIngress} of the annual chart; Full Moon (${new Date(fullMoonMs).toISOString().slice(0, 10)}) in ${SIGN_NAMES[fmIdx]} brings public culmination.`,
    summaryHi: `अमावस्या (${new Date(newMoonMs).toISOString().slice(0, 10)}, ${SIGN_NAMES[nmIdx]}) वार्षिक कुंडली के ${houseInIngress}वें भाव को सक्रिय करती है; पूर्णिमा (${new Date(fullMoonMs).toISOString().slice(0, 10)}, ${SIGN_NAMES[fmIdx]}) जन-मन व घटनाओं के चरम का संकेत देती है।`,
  };
}

export function computeOuterPlanetCycles(utcMs: number = Date.now()): OuterPlanetCycleStatus[] {
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    ayanamsha: 'lahiri',
    nodeMode: 'mean',
    includeOuterPlanets: true,
  });

  const byId = new Map<string, number>(snap.planets.map((p) => [p.id, p.tropicalLongitude]));
  const pairs: Array<{ a: string; b: string; pairHi: string; eraEn: string; eraHi: string }> = [
    {
      a: 'Jupiter',
      b: 'Saturn',
      pairHi: 'गुरु–शनि (महायुति 20-वर्षीय चक्र)',
      eraEn: '2020–2219 Air Element Mutation Era (Technology, AI, Decentralization)',
      eraHi: '2020–2219 वायु तत्व युग (तकनीक, संचार व वैश्विक व्यवस्था में बदलाव)',
    },
    {
      a: 'Saturn',
      b: 'Pluto',
      pairHi: 'शनि–प्लूटो (संरचना व सत्ता चक्र)',
      eraEn: 'Geopolitical power restructuring, debt discipline & state authority tests',
      eraHi: 'वैश्विक सत्ता संतुलन, आर्थिक अनुशासन व संस्थागत पुनर्गठन',
    },
    {
      a: 'Saturn',
      b: 'Neptune',
      pairHi: 'शनि–नेपच्यून (सीमा, समुद्र व विचारधारा चक्र)',
      eraEn: 'Maritime/border boundaries, energy transition & public-trust realignment',
      eraHi: 'समुद्री/सीमा सुरक्षा, ऊर्जा परिवर्तन व जन-विश्वास का पुनर्संतुलन',
    },
    {
      a: 'Jupiter',
      b: 'Uranus',
      pairHi: 'गुरु–यूरेनस (नवाचार व बाज़ार चक्र)',
      eraEn: 'Scientific breakthroughs, sudden market shifts & aviation/tech momentum',
      eraHi: 'वैज्ञानिक नवाचार, अचानक बाज़ार बदलाव व तकनीकी उछाल',
    },
  ];

  return pairs.map((pr) => {
    const lonA = byId.get(pr.a) ?? 0;
    const lonB = byId.get(pr.b) ?? 0;
    const angle = Number(Math.abs(wrap180(lonA - lonB)).toFixed(1));
    const aspectName =
      angle <= 12 ? 'Conjunction (0°)' :
      Math.abs(angle - 60) <= 8 ? 'Sextile (60°)' :
      Math.abs(angle - 90) <= 10 ? 'Square (90°)' :
      Math.abs(angle - 120) <= 8 ? 'Trine (120°)' :
      angle >= 168 ? 'Opposition (180°)' :
      `${angle}° Separation`;

    return {
      pair: `${pr.a}–${pr.b}`,
      pairHi: pr.pairHi,
      angleDeg: angle,
      aspectName,
      cycleEraEn: pr.eraEn,
      cycleEraHi: pr.eraHi,
    };
  });
}

export function computeMundaneAstrocartography(utcMs: number = Date.now()): AstrocartographyLineHit[] {
  const hits: AstrocartographyLineHit[] = [];
  const focusPlanets = ['Mars', 'Pluto', 'Saturn', 'Jupiter', 'Venus', 'Sun'];

  for (const cap of CAPITAL_POINTS) {
    const snap = computeMediniSnapshot({
      utcMs,
      latitude: cap.lat,
      longitude: cap.lon,
      timezone: 'UTC',
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      includeOuterPlanets: true,
    });
    const asc = snap.ascendantSidereal;
    const mc = snap.mcSidereal;
    const dsc = (asc + 180) % 360;
    const ic = (mc + 180) % 360;

    for (const p of snap.planets) {
      if (!focusPlanets.includes(p.id)) continue;
      const lines: Array<{ type: 'MC' | 'IC' | 'ASC' | 'DSC'; deg: number }> = [
        { type: 'MC', deg: mc },
        { type: 'IC', deg: ic },
        { type: 'ASC', deg: asc },
        { type: 'DSC', deg: dsc },
      ];
      for (const ln of lines) {
        const orb = Math.abs(wrap180(p.siderealLongitude - ln.deg));
        if (orb <= 7.5) {
          const isHard = p.id === 'Mars' || p.id === 'Pluto' || p.id === 'Saturn';
          hits.push({
            countryId: cap.countryId,
            capital: cap.capital,
            planetId: p.id,
            lineType: ln.type,
            orbDeg: Number(orb.toFixed(1)),
            meaningEn: isHard
              ? `${p.id} ${ln.type} line near ${cap.capital}: heightened tension, defense/structural focus.`
              : `${p.id} ${ln.type} line near ${cap.capital}: diplomatic visibility, growth or leadership spotlight.`,
            meaningHi: isHard
              ? `${cap.capital} के निकट ${p.id} (${ln.type}) रेखा: सुरक्षा, प्रशासनिक दबाव या तीव्र सक्रियता का संकेत।`
              : `${cap.capital} के निकट ${p.id} (${ln.type}) रेखा: कूटनीतिक सहयोग, आर्थिक गति या नेतृत्व प्रतिष्ठा।`,
          });
        }
      }
    }
  }

  return hits.sort((a, b) => a.orbDeg - b.orbDeg).slice(0, 12);
}
