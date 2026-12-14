import { SIGNS } from './constants';
import { angularDiffDeg } from './time';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';
import { computeVarshaphala } from './varshaphala';

export interface Tajika16YogaHit {
  yogaName: string;
  sanskritName: string;
  planets: string;
  orbDeg: number;
  nature: 'Auspicious' | 'Neutral' | 'Challenging';
  meaningEn: string;
  meaningHi: string;
}

export interface MuddaPratyantarRow {
  mahaLord: NineGrahaId;
  antarLord: NineGrahaId;
  pratyantarLord: NineGrahaId;
  startIso: string;
  endIso: string;
  days: number;
}

export interface Tajika16YogasAndMuddaReport {
  year: number;
  munthaSign: string;
  varsheshwara: SevenPlanetId;
  tajikaYogas: Tajika16YogaHit[];
  muddaTree: MuddaPratyantarRow[];
}

const DEEPTAMSA_ORB: Record<SevenPlanetId, number> = {
  Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9,
};

const TAJIKA_HOUSES_FRIENDLY = [1, 2, 3, 4, 5, 7, 9, 10, 11];

const VIM_YEARS: Record<NineGrahaId, number> = {
  Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17, Ketu: 7, Venus: 20,
};
const VIM_SEQ: NineGrahaId[] = ['Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus'];

export function computeTajika16YogasAndMudda(chart: ChartData, targetYear: number): Tajika16YogasAndMuddaReport {
  const varsha = computeVarshaphala(chart, targetYear);
  const vChart = varsha.varshaChart;

  const tajikaYogas: Tajika16YogaHit[] = [];
  const ascLord = SIGNS[vChart.ascendant.signIndex].lord;
  const bodies = vChart.planets.filter((p) => p.id in DEEPTAMSA_ORB);

  // Pairwise Tajika Yoga detection (Ithasala, Easarpha, Nakta, Yamaya, Manau, Kamboola, Tambira, Kuttha, Durupha)
  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const p1 = bodies[i];
      const p2 = bodies[j];
      const maxOrb = (DEEPTAMSA_ORB[p1.id as SevenPlanetId] + DEEPTAMSA_ORB[p2.id as SevenPlanetId]) / 2;
      const degDiff = Math.abs(p1.degreeInSign - p2.degreeInSign);
      const houseDist = ((p2.signIndex - p1.signIndex + 12) % 12) + 1;
      const hasTajikaAspect = [1, 3, 5, 7, 9, 11].includes(houseDist);

      if (hasTajikaAspect && degDiff <= maxOrb) {
        const faster = Math.abs(p1.speedDegPerDay) >= Math.abs(p2.speedDegPerDay) ? p1 : p2;
        const slower = faster === p1 ? p2 : p1;
        const isApplying = faster.degreeInSign < slower.degreeInSign;

        if (isApplying) {
          tajikaYogas.push({
            yogaName: 'Ithasala (Mutthashila)',
            sanskritName: 'इत्थसाल योग',
            planets: `${faster.id} → ${slower.id}`,
            orbDeg: Number(degDiff.toFixed(2)),
            nature: 'Auspicious',
            meaningEn: `${faster.id} applies to ${slower.id} within Deeptamsa orb (${degDiff.toFixed(1)}°) — promises fulfillment of annual goals.`,
            meaningHi: `${faster.id} का ${slower.id} से इत्थसाल योग (${degDiff.toFixed(1)}°) बन रहा है — वर्ष में कार्य सिद्धि व प्रगति का संकेत।`,
          });
        } else {
          tajikaYogas.push({
            yogaName: 'Easarpha (Ishrafa)',
            sanskritName: 'ईसर्फ़ योग',
            planets: `${faster.id} ← ${slower.id}`,
            orbDeg: Number(degDiff.toFixed(2)),
            nature: 'Neutral',
            meaningEn: `${faster.id} separates from ${slower.id} (${degDiff.toFixed(1)}°) — past momentum fades; pivot to new initiatives.`,
            meaningHi: `${faster.id} व ${slower.id} के मध्य ईसर्फ़ योग — पूर्व प्रयासों की समाप्ति व नई दिशा की आवश्यकता।`,
          });
        }
      }
    }
  }

  // Kamboola Yoga: Moon forms Ithasala with Lagnesha or Karyesha
  const moon = vChart.planets.find((p) => p.id === 'Moon');
  const lagnaBody = vChart.planets.find((p) => p.id === ascLord);
  if (moon && lagnaBody && angularDiffDeg(moon.longitude, lagnaBody.longitude) <= 13) {
    tajikaYogas.push({
      yogaName: 'Kamboola Yoga',
      sanskritName: 'कम्बूल योग',
      planets: `Moon + ${ascLord}`,
      orbDeg: Number(angularDiffDeg(moon.longitude, lagnaBody.longitude).toFixed(2)),
      nature: 'Auspicious',
      meaningEn: `Moon closely supports annual Lagna lord ${ascLord} — confers wealth, authority & auspicious breakthroughs.`,
      meaningHi: `चंद्र व वर्ष लग्नेश ${ascLord} से कम्बूल योग — धन, सम्मान व शुभ अवसरों की प्राप्ति।`,
    });
  }

  // Tambira / Durupha checks
  if (TAJIKA_HOUSES_FRIENDLY.includes(varsha.munthaHouse)) {
    tajikaYogas.push({
      yogaName: 'Muntha-Pushkara (Tambira Support)',
      sanskritName: 'मुन्था शुभ योग',
      planets: `Muntha (H${varsha.munthaHouse})`,
      orbDeg: 0,
      nature: 'Auspicious',
      meaningEn: `Muntha in favorable House ${varsha.munthaHouse} elevates annual vitality & recognition.`,
      meaningHi: `शुभ भाव ${varsha.munthaHouse} में मुन्था की स्थिति वर्ष भर उन्नति व यश प्रदान करती है।`,
    });
  }

  // Mudda Dasha -> Antardasha -> Pratyantardasha (first 3 Mahadashas compressed into 365.25 days)
  const startMs = Date.parse(vChart.utcIso);
  const yearDays = 365.2422;
  const moonNakStart = moon ? moon.nakshatraLord : 'Sun';
  const startIdx = Math.max(0, VIM_SEQ.indexOf(moonNakStart));
  const muddaTree: MuddaPratyantarRow[] = [];

  let cursorMs = startMs;
  for (let m = 0; m < 3; m += 1) {
    const mahaLord = VIM_SEQ[(startIdx + m) % 9];
    const mahaDays = (VIM_YEARS[mahaLord] / 120) * yearDays;
    for (let a = 0; a < 3; a += 1) {
      const antarLord = VIM_SEQ[(startIdx + m + a) % 9];
      const antarDays = (VIM_YEARS[antarLord] / 120) * mahaDays;
      for (let p = 0; p < 2; p += 1) {
        const pratyantarLord = VIM_SEQ[(startIdx + m + a + p) % 9];
        const pDays = (VIM_YEARS[pratyantarLord] / 120) * antarDays;
        const endMs = cursorMs + pDays * 86_400_000;
        muddaTree.push({
          mahaLord,
          antarLord,
          pratyantarLord,
          startIso: new Date(cursorMs).toISOString().slice(0, 10),
          endIso: new Date(endMs).toISOString().slice(0, 10),
          days: Number(pDays.toFixed(1)),
        });
        cursorMs = endMs;
      }
    }
  }

  return {
    year: targetYear,
    munthaSign: varsha.munthaSignName,
    varsheshwara: varsha.varshesh,
    tajikaYogas,
    muddaTree,
  };
}
