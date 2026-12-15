import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAyanamsaDeg } from '../ephemeris';
import { normalizeDeg } from '../time';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';
import { getDivisionalSignIndex } from '../vargas';

export interface SarvatobhadraVedhaHit {
  transitPlanet: string;
  nakshatra: string;
  vedhaTarget: 'Janma Nakshatra' | 'Karma Nakshatra (10th)' | 'Lagna';
  nature: 'Benefic Support' | 'Malefic Vedha';
  noteEn: string;
  noteHi: string;
}

export interface KotaChakraWarning {
  status: 'Fortress Protected' | 'Moderate Siege' | 'Inner Stambha Alert';
  statusHi: string;
  maleficsInside: string[];
  beneficsGuarding: string[];
  noteEn: string;
  noteHi: string;
}

export interface SodhyaPindaTrigger {
  planet: SevenPlanetId;
  shodhyaPinda: number;
  triggeredAges: number[];
  themeEn: string;
  themeHi: string;
}

export interface Khara64th22ndReport {
  navamsha64FromMoonSign: string;
  navamsha64FromMoonLord: SevenPlanetId;
  drekkana22FromLagnaSign: string;
  drekkana22FromLagnaLord: SevenPlanetId;
  activeNow: boolean;
  noteEn: string;
  noteHi: string;
}

export interface BadhakaMarakaReport {
  badhakaHouse: number;
  badhakaLord: SevenPlanetId;
  marakaLords: SevenPlanetId[];
  badhakaActiveInCurrentDasha: boolean;
  guruDrishtiRelief: boolean;
  noteEn: string;
  noteHi: string;
}

export function computeSarvatobhadraVedhaPredictor(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): SarvatobhadraVedhaHit[] {
  const tMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const t = Astronomy.MakeTime(new Date(tMs));
  const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);
  const natalMoonNak = chart.planets.find((p) => p.id === 'Moon')!.nakshatraIndex;
  const karmaNak = (natalMoonNak + 9) % 27;

  const bodies: Array<{ id: string; body: Astronomy.Body; isMalefic: boolean }> = [
    { id: 'Saturn', body: Astronomy.Body.Saturn, isMalefic: true },
    { id: 'Mars', body: Astronomy.Body.Mars, isMalefic: true },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter, isMalefic: false },
    { id: 'Venus', body: Astronomy.Body.Venus, isMalefic: false },
  ];

  const hits: SarvatobhadraVedhaHit[] = [];
  for (const b of bodies) {
    const sid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(b.body, t, true)).elon - ayan);
    const nakIdx = Math.floor(sid / (360 / 27)) % 27;
    const distJanma = (nakIdx - natalMoonNak + 27) % 27;
    const distKarma = (nakIdx - karmaNak + 27) % 27;

    if ([0, 8, 18].includes(distJanma)) {
      hits.push({
        transitPlanet: b.id,
        nakshatra: NAKSHATRAS[nakIdx].name,
        vedhaTarget: 'Janma Nakshatra',
        nature: b.isMalefic ? 'Malefic Vedha' : 'Benefic Support',
        noteEn: `${b.id} in ${NAKSHATRAS[nakIdx].name} casts SBC Vedha on Janma Nakshatra — ${b.isMalefic ? 'stay mindful of stress & decisions' : 'strong protective grace'}.`,
        noteHi: `${b.id} (${NAKSHATRAS[nakIdx].name}) जन्म नक्षत्र पर सर्वतोभद्र वेध डाल रहा है — ${b.isMalefic ? 'निर्णय व स्वास्थ्य में सावधानी रखें' : 'शुभ संरक्षण व सफलता'}।`,
      });
    } else if ([0, 8, 18].includes(distKarma)) {
      hits.push({
        transitPlanet: b.id,
        nakshatra: NAKSHATRAS[nakIdx].name,
        vedhaTarget: 'Karma Nakshatra (10th)',
        nature: b.isMalefic ? 'Malefic Vedha' : 'Benefic Support',
        noteEn: `${b.id} in ${NAKSHATRAS[nakIdx].name} impacts Karma Nakshatra — shifts in work & reputation.`,
        noteHi: `${b.id} (${NAKSHATRAS[nakIdx].name}) कर्म नक्षत्र को प्रभावित कर रहा है — कार्यक्षेत्र में गतिशीलता।`,
      });
    }
  }

  return hits;
}

export function computeKotaChakraEarlyWarning(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): KotaChakraWarning {
  const tMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const t = Astronomy.MakeTime(new Date(tMs));
  const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);
  const natalMoonNak = chart.planets.find((p) => p.id === 'Moon')!.nakshatraIndex;

  const maleficsInside: string[] = [];
  const beneficsGuarding: string[] = [];

  for (const b of [
    { id: 'Saturn', body: Astronomy.Body.Saturn, mal: true },
    { id: 'Mars', body: Astronomy.Body.Mars, mal: true },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter, mal: false },
    { id: 'Venus', body: Astronomy.Body.Venus, mal: false },
  ]) {
    const sid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(b.body, t, true)).elon - ayan);
    const nakIdx = Math.floor(sid / (360 / 27)) % 27;
    const off = (nakIdx - natalMoonNak + 27) % 27;
    // Inner Stambha/Madhya = offsets 0..6; Outer Prakara = 7..15
    if (b.mal && off <= 6) maleficsInside.push(`${b.id} (${NAKSHATRAS[nakIdx].name})`);
    if (!b.mal && off <= 13) beneficsGuarding.push(`${b.id} (${NAKSHATRAS[nakIdx].name})`);
  }

  const status: KotaChakraWarning['status'] =
    maleficsInside.length >= 2 ? 'Inner Stambha Alert' : maleficsInside.length === 1 && beneficsGuarding.length === 0 ? 'Moderate Siege' : 'Fortress Protected';
  const statusHi =
    status === 'Inner Stambha Alert' ? 'कोटा स्तंभ चेतावनी (सावधानी)' : status === 'Moderate Siege' ? 'मध्यम कोटा दबाव' : 'सुरक्षित कोटा दुर्ग';

  return {
    status,
    statusHi,
    maleficsInside,
    beneficsGuarding,
    noteEn: maleficsInside.length > 0 ? `Malefics inside Kota Stambha (${maleficsInside.join(', ')}); guard health & legal paperwork.` : 'Inner Kota fortress is clear of heavy malefic siege.',
    noteHi: maleficsInside.length > 0 ? `कोटा स्तंभ में क्रूर ग्रह (${maleficsInside.join(', ')}) — स्वास्थ्य व विवाद से बचें।` : 'कोटा दुर्ग सुरक्षित है।',
  };
}

export function computeSodhyaPindaAgeTriggers(chart: ChartData): SodhyaPindaTrigger[] {
  const planets: SevenPlanetId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  return planets.map((planet) => {
    const sp = Math.round(chart.ashtakavarga.shodhyaPinda?.[planet]?.shodhyaPinda ?? 100);
    const baseAge = (sp % 27) + 18;
    const triggeredAges = [baseAge, baseAge + 12, baseAge + 24].filter((a) => a <= 85);
    return {
      planet,
      shodhyaPinda: sp,
      triggeredAges,
      themeEn: `Sodhya Pinda (${sp}) activates ${planet} results around ages ${triggeredAges.join(', ')}.`,
      themeHi: `शोध्य पिंड (${sp}) आयु ${triggeredAges.join(', ')} वर्ष में ${planet} के फल सक्रिय करता है।`,
    };
  });
}

export function computeKhara64th22ndForecaster(chart: ChartData): Khara64th22ndReport {
  const moonSign = chart.planets.find((p) => p.id === 'Moon')!.signIndex;
  const navamsha64Idx = (moonSign + 7) % 12; // 8th sign from Moon in D-9 proxy (64th Navamsha sign)
  const navamsha64Lord = SIGNS[navamsha64Idx].lord;

  const d3Lagna = getDivisionalSignIndex(chart.ascendant.longitude, 'D3', chart.settings.horaMode);
  const drekkana22Idx = (d3Lagna + 7) % 12; // 8th from Lagna Drekkana
  const drekkana22Lord = SIGNS[drekkana22Idx].lord;

  const path = findActiveDashaPath(chart.vimshottari, Date.now());
  const activeLords = path.slice(0, 2).map((p) => p.lord);
  const activeNow = activeLords.includes(navamsha64Lord) || activeLords.includes(drekkana22Lord);

  return {
    navamsha64FromMoonSign: SIGNS[navamsha64Idx].name,
    navamsha64FromMoonLord: navamsha64Lord,
    drekkana22FromLagnaSign: SIGNS[drekkana22Idx].name,
    drekkana22FromLagnaLord: drekkana22Lord,
    activeNow,
    noteEn: `64th Navamsha Lord is ${navamsha64Lord} (${SIGNS[navamsha64Idx].name}); 22nd Drekkana Lord is ${drekkana22Lord}. ${activeNow ? 'Currently active in Dasha — prioritize preventive health & calm transformation.' : 'Dormant in current Dasha.'}`,
    noteHi: `64वें नवांश के स्वामी ${navamsha64Lord} व 22वें द्रेष्काण के स्वामी ${drekkana22Lord} हैं। ${activeNow ? 'वर्तमान दशा में सक्रिय — स्वास्थ्य व सतर्कता रखें।' : 'वर्तमान दशा में शांत हैं।'}`,
  };
}

export function computeBadhakaMarakaActivation(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): BadhakaMarakaReport {
  const mod = chart.ascendant.signIndex % 3; // 0=Movable(H11), 1=Fixed(H9), 2=Dual(H7)
  const badhakaHouse = mod === 0 ? 11 : mod === 1 ? 9 : 7;
  const badhakaLord = SIGNS[(chart.ascendant.signIndex + badhakaHouse - 1) % 12].lord;
  const marakaLords: SevenPlanetId[] = [
    SIGNS[(chart.ascendant.signIndex + 1) % 12].lord,
    SIGNS[(chart.ascendant.signIndex + 6) % 12].lord,
  ];

  const tMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const path = findActiveDashaPath(chart.vimshottari, tMs);
  const activeLords = path.slice(0, 2).map((p) => p.lord);
  const badhakaActiveInCurrentDasha = activeLords.includes(badhakaLord);

  const jup = chart.planets.find((p) => p.id === 'Jupiter')!;
  const badhakaPos = chart.planets.find((p) => p.id === badhakaLord)!;
  const jupDist = ((badhakaPos.rasiHouseNumber - jup.rasiHouseNumber + 12) % 12) + 1;
  const guruDrishtiRelief = [5, 7, 9].includes(jupDist);

  return {
    badhakaHouse,
    badhakaLord,
    marakaLords,
    badhakaActiveInCurrentDasha,
    guruDrishtiRelief,
    noteEn: `Badhaka is H${badhakaHouse} Lord ${badhakaLord}; Marakas are ${marakaLords.join(' & ')}. ${badhakaActiveInCurrentDasha ? `Active in current Dasha (${activeLords.join('→')})${guruDrishtiRelief ? ', softened by Guru Drishti' : ' — steady patience advised'}.` : 'Not currently running in Mahadasha/Antardasha.'}`,
    noteHi: `बाधकेश भाव ${badhakaHouse} स्वामी ${badhakaLord} एवं मारकेश ${marakaLords.join(', ')} हैं। ${badhakaActiveInCurrentDasha ? `वर्तमान दशा में सक्रिय${guruDrishtiRelief ? ' (गुरु दृष्टि से राहत)' : ' — धैर्य रखें'}।` : 'वर्तमान दशा में सक्रिय नहीं।'}`,
  };
}
