import * as Astronomy from 'astronomy-engine';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';

export interface ActiveMundaneTrigger {
  titleEn: string;
  titleHi: string;
  points: number;
  detailEn: string;
  detailHi: string;
}

export interface LiveSkyRadarReport {
  computedAtIso: string;
  strainScore: number; // 0..100
  strainLevel: 'LOW STRAIN' | 'MODERATE STRAIN' | 'HIGH STRAIN';
  strainLevelHi: string;
  marsSaturnSeparationDeg: number;
  marsSaturnAspectEn: string;
  marsSaturnAspectHi: string;
  marsSign: string;
  marsElement: string;
  saturnSign: string;
  saturnElement: string;
  syzygyPhaseEn: string;
  syzygyPhaseHi: string;
  sunMoonElongationDeg: number;
  volatilityPct: number; // 0..100
  volatilityLabelEn: string;
  volatilityLabelHi: string;
  marsDistanceAu: number;
  marsPerigeeAlert: boolean;
  jupiterSunCombustionDeg: number;
  jupiterCombustAlert: boolean;
  jupiterKetuDeg: number;
  triggers: ActiveMundaneTrigger[];
}

const SIGN_ELEMENTS = [
  'FIRE', 'EARTH', 'AIR', 'WATER',
  'FIRE', 'EARTH', 'AIR', 'WATER',
  'FIRE', 'EARTH', 'AIR', 'WATER',
];

function wrap180Abs(a: number, b: number): number {
  const diff = (((a - b) % 360) + 540) % 360 - 180;
  return Math.abs(diff);
}

export function computeLiveSkyRadar(params?: {
  utcMs?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
}): LiveSkyRadarReport {
  const utcMs = params?.utcMs ?? Date.now();
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    utcOffsetMinutes: 330,
    ayanamsha: params?.ayanamsha || 'lahiri',
    nodeMode: params?.nodeMode || 'mean',
  });

  const byId = new Map(snap.planets.map((p) => [p.id, p]));
  const sun = byId.get('Sun');
  const moon = byId.get('Moon');
  const mars = byId.get('Mars');
  const jup = byId.get('Jupiter');
  const sat = byId.get('Saturn');
  const ketu = byId.get('Ketu');

  // 1. Mars-Earth distance in AU via astronomy-engine
  const marsVec = Astronomy.GeoVector(Astronomy.Body.Mars, new Date(utcMs), true);
  const marsDistanceAu = Number(Math.hypot(marsVec.x, marsVec.y, marsVec.z).toFixed(2));
  const marsPerigeeAlert = marsDistanceAu <= 0.6;

  // 2. Mars-Saturn separation
  const marsSaturnSeparationDeg = Number(
    wrap180Abs(mars?.siderealLongitude ?? 0, sat?.siderealLongitude ?? 0).toFixed(2)
  );
  let marsSaturnPoints = 0;
  let marsSaturnAspectEn = `Separation ${marsSaturnSeparationDeg}° (Harmonious / Neutral)`;
  let marsSaturnAspectHi = `अंतर ${marsSaturnSeparationDeg}° (संतुलित / सामान्य)`;

  if (marsSaturnSeparationDeg <= 10) {
    marsSaturnPoints = 32;
    marsSaturnAspectEn = `CONJUNCTION (${marsSaturnSeparationDeg}°) — High geopolitical & seismic friction`;
    marsSaturnAspectHi = `युति (${marsSaturnSeparationDeg}°) — उच्च भू-राजनीतिक व प्राकृतिक तनाव`;
  } else if (Math.abs(marsSaturnSeparationDeg - 180) <= 10) {
    marsSaturnPoints = 28;
    marsSaturnAspectEn = `OPPOSITION (${marsSaturnSeparationDeg}°) — Confrontation & border alert`;
    marsSaturnAspectHi = `प्रतियुति (${marsSaturnSeparationDeg}°) — सीमा व कूटनीतिक टकराव`;
  } else if (Math.abs(marsSaturnSeparationDeg - 90) <= 8) {
    marsSaturnPoints = 22;
    marsSaturnAspectEn = `SQUARE (${marsSaturnSeparationDeg}°) — Acute administrative & market friction`;
    marsSaturnAspectHi = `केंद्र/वर्ग (${marsSaturnSeparationDeg}°) — प्रशासनिक व बाज़ार घर्षण`;
  } else if (Math.abs(marsSaturnSeparationDeg - 60) <= 6 || Math.abs(marsSaturnSeparationDeg - 120) <= 6) {
    marsSaturnAspectEn = `TRINE / SEXTILE (${marsSaturnSeparationDeg}°) — Constructive stability`;
    marsSaturnAspectHi = `त्रिकोण/षडाष्टक-रहित (${marsSaturnSeparationDeg}°) — अपेक्षाकृत संतुलित`;
  }

  // 3. Lunisolar Syzygy (Sun-Moon elongation)
  const sunMoonElongationDeg = Number(
    ((((moon?.siderealLongitude ?? 0) - (sun?.siderealLongitude ?? 0)) % 360 + 360) % 360).toFixed(1)
  );
  let syzygyPoints = 0;
  let syzygyPhaseEn = 'WAXING / WANING CRESCENT (Low Tidal Pressure)';
  let syzygyPhaseHi = 'सामान्य चंद्र पक्ष (कम ज्वारीय दबाव)';

  if (sunMoonElongationDeg <= 15 || sunMoonElongationDeg >= 345) {
    syzygyPoints = 14;
    syzygyPhaseEn = 'NEW MOON SYZYGY (Peak Tidal & Atmospheric Pressure)';
    syzygyPhaseHi = 'अमावस्या संधि (चरम ज्वारीय व मौसमी दबाव)';
  } else if (Math.abs(sunMoonElongationDeg - 180) <= 15) {
    syzygyPoints = 14;
    syzygyPhaseEn = 'FULL MOON SYZYGY (Peak Public & Tidal Culmination)';
    syzygyPhaseHi = 'पूर्णिमा संधि (जन-मन व समुद्री ज्वार चरम पर)';
  } else if (Math.abs(sunMoonElongationDeg - 90) <= 15 || Math.abs(sunMoonElongationDeg - 270) <= 15) {
    syzygyPoints = 8;
    syzygyPhaseEn = sunMoonElongationDeg < 180 ? 'FIRST QUARTER (Moderate Tidal Pressure)' : 'LAST QUARTER (Moderate Tidal Pressure)';
    syzygyPhaseHi = sunMoonElongationDeg < 180 ? 'शुक्ल अष्टमी (मध्यम ज्वारीय दबाव)' : 'कृष्ण अष्टमी (मध्यम ज्वारीय दबाव)';
  }

  // 4. Jupiter-Sun combustion & Jupiter-Ketu proximity
  const jupiterSunCombustionDeg = Number(
    wrap180Abs(jup?.siderealLongitude ?? 0, sun?.siderealLongitude ?? 0).toFixed(1)
  );
  const jupiterCombustAlert = jupiterSunCombustionDeg <= 11;
  const jupiterKetuDeg = Number(
    wrap180Abs(jup?.siderealLongitude ?? 0, ketu?.siderealLongitude ?? 0).toFixed(1)
  );

  // 5. Triggers list
  const triggers: ActiveMundaneTrigger[] = [];
  if (marsSaturnPoints > 0) {
    triggers.push({
      titleEn: `Mars–Saturn Hard Angle (+${marsSaturnPoints} pts)`,
      titleHi: `मंगल–शनि कठोर कोण (+${marsSaturnPoints} अंक)`,
      points: marsSaturnPoints,
      detailEn: marsSaturnAspectEn,
      detailHi: marsSaturnAspectHi,
    });
  }
  if (syzygyPoints > 0) {
    triggers.push({
      titleEn: `Lunisolar Tidal Pressure (+${syzygyPoints} pts)`,
      titleHi: `सूर्य–चंद्र ज्वारीय दबाव (+${syzygyPoints} अंक)`,
      points: syzygyPoints,
      detailEn: `Sun–Moon elongation is ${sunMoonElongationDeg}° (${syzygyPhaseEn}).`,
      detailHi: `सूर्य–चंद्र कोणीय अंतर ${sunMoonElongationDeg}° है (${syzygyPhaseHi})।`,
    });
  }
  if (marsPerigeeAlert) {
    triggers.push({
      titleEn: `Mars Near Perigee (${marsDistanceAu} AU) (+16 pts)`,
      titleHi: `मंगल पृथ्वी के निकट (${marsDistanceAu} AU) (+16 अंक)`,
      points: 16,
      detailEn: 'Brihat Samhita bio-epidemic & heat/conflict sensitivity elevated.',
      detailHi: 'बृहत् संहिता के अनुसार संक्रामक रोग, ताप व संघर्ष संवेदनशीलता बढ़ी है।',
    });
  }
  if (jupiterCombustAlert) {
    triggers.push({
      titleEn: `Jupiter Combust (${jupiterSunCombustionDeg}°) (+12 pts)`,
      titleHi: `गुरु अस्त (${jupiterSunCombustionDeg}°) (+12 अंक)`,
      points: 12,
      detailEn: 'Advisory & institutional restraint; monitor banking/legal stability.',
      detailHi: 'बृहत् संहिता: नीतिगत व आर्थिक संस्थानों में सतर्कता अपेक्षित।',
    });
  }
  if (sat?.isRetrograde) {
    triggers.push({
      titleEn: 'Saturn Retrograde (+10 pts)',
      titleHi: 'शनि वक्री (+10 अंक)',
      points: 10,
      detailEn: 'Delayed policies, structural reviews & labor/commodity friction.',
      detailHi: 'नीतिगत समीक्षा, श्रम व वस्तु आपूर्ति में विलंब/अस्थिरता।',
    });
  }

  const rawScore = triggers.reduce((s, t) => s + t.points, 0);
  const strainScore = Math.min(100, rawScore);
  const strainLevel: LiveSkyRadarReport['strainLevel'] =
    strainScore >= 55 ? 'HIGH STRAIN' : strainScore >= 25 ? 'MODERATE STRAIN' : 'LOW STRAIN';
  const strainLevelHi =
    strainScore >= 55 ? 'उच्च तनाव' : strainScore >= 25 ? 'मध्यम तनाव' : 'कम तनाव (शांत)';

  const volatilityPct = Math.min(100, Math.max(5, Math.round(strainScore * 0.9 + (mars?.isRetrograde ? 10 : 0))));
  const volatilityLabelEn = volatilityPct >= 60 ? 'STORM ALERT' : volatilityPct >= 30 ? 'VOLATILE' : 'PEACE / STEADY';
  const volatilityLabelHi = volatilityPct >= 60 ? 'तीव्र उथल-पुथल' : volatilityPct >= 30 ? 'मध्यम अस्थिरता' : 'शांति / स्थिर';

  return {
    computedAtIso: new Date(utcMs).toISOString(),
    strainScore,
    strainLevel,
    strainLevelHi,
    marsSaturnSeparationDeg,
    marsSaturnAspectEn,
    marsSaturnAspectHi,
    marsSign: mars?.signName || '—',
    marsElement: SIGN_ELEMENTS[mars?.signIndex ?? 0] || '—',
    saturnSign: sat?.signName || '—',
    saturnElement: SIGN_ELEMENTS[sat?.signIndex ?? 0] || '—',
    syzygyPhaseEn,
    syzygyPhaseHi,
    sunMoonElongationDeg,
    volatilityPct,
    volatilityLabelEn,
    volatilityLabelHi,
    marsDistanceAu,
    marsPerigeeAlert,
    jupiterSunCombustionDeg,
    jupiterCombustAlert,
    jupiterKetuDeg,
    triggers,
  };
}
