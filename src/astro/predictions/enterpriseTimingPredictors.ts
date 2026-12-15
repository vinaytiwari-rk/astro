import * as Astronomy from 'astronomy-engine';
import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAyanamsaDeg } from '../ephemeris';
import { computeCharaDasha } from '../jaimini';
import { angularDiffDeg, normalizeDeg } from '../time';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';
import { computeAdvancedDashas } from '../advancedDashas';

export interface TripleLockDomainResult {
  domain: 'Career' | 'Wealth' | 'Marriage' | 'Health';
  domainHi: string;
  agreeingSystems: string[];
  totalSystems: number;
  confidencePct: number;
  verdictEn: string;
  verdictHi: string;
}

export interface MicroTimingWindow {
  dateIso: string;
  sookshmaLord: string;
  pranaLord: string;
  moonNakshatra: string;
  kakshyaLord: string;
  tier: 'Breakthrough' | 'Steady' | 'Caution';
  noteEn: string;
  noteHi: string;
}

export interface NadiTransitHit {
  dateIso: string;
  transitPlanet: 'Jupiter' | 'Saturn' | 'Rahu' | 'Ketu';
  natalPoint: string;
  orbDeg: number;
  eventEn: string;
  eventHi: string;
}

export interface EclipseImpactHit {
  dateIso: string;
  eclipseType: 'Solar Eclipse' | 'Lunar Eclipse';
  eclipseSign: string;
  natalTarget: string;
  orbDeg: number;
  houseImpacted: number;
  impactEn: string;
  impactHi: string;
}

export interface DashaYieldRow {
  lord: NineGrahaId;
  shadbalaRatio: number;
  ishtaPhala: number;
  kashtaPhala: number;
  manifestationYieldPct: number;
  verdictEn: string;
  verdictHi: string;
}

function getLordHouses(chart: ChartData, lord: string): number[] {
  const out: number[] = [];
  for (let h = 1; h <= 12; h += 1) {
    const s = (chart.ascendant.signIndex + h - 1) % 12;
    if (SIGNS[s].lord === lord) out.push(h);
  }
  return out;
}

export function computeTripleLockDashaPredictor(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): TripleLockDomainResult[] {
  const tMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const vimPath = findActiveDashaPath(chart.vimshottari, tMs);
  const vimLords = vimPath.slice(0, 2).map((p) => p.lord);

  const yogPath = findActiveDashaPath(chart.yogini, tMs);
  const yogLords = yogPath.slice(0, 2).map((p) => p.lord);

  const advDashas = computeAdvancedDashas(chart);
  const ashtMd = advDashas.ashtottari.find((a) => tMs >= a.startMs && tMs < a.endMs);

  const chara = computeCharaDasha(chart);
  const charaMd = chara.find((c) => tMs >= c.startMs && tMs < c.endMs);

  const narMd = advDashas.narayana.find((n) => tMs >= n.startMs && tMs < n.endMs);

  const domains: Array<{ domain: TripleLockDomainResult['domain']; domainHi: string; houses: number[] }> = [
    { domain: 'Career', domainHi: 'करियर', houses: [10, 6, 11] },
    { domain: 'Wealth', domainHi: 'धन-संपत्ति', houses: [2, 11, 5, 9] },
    { domain: 'Marriage', domainHi: 'विवाह/संबंध', houses: [7, 2, 11] },
    { domain: 'Health', domainHi: 'स्वास्थ्य', houses: [1, 6, 8] },
  ];

  const ascIdx = chart.ascendant.signIndex;

  return domains.map((d) => {
    const agreeing: string[] = [];
    const checkPlanet = (pl: string | undefined, sysName: string) => {
      if (!pl) return;
      const hs = getLordHouses(chart, pl);
      const body = chart.planets.find((p) => p.id === pl);
      if (hs.some((h) => d.houses.includes(h)) || (body && d.houses.includes(body.rasiHouseNumber))) {
        agreeing.push(sysName);
      }
    };

    if (vimLords.some((l) => getLordHouses(chart, l).some((h) => d.houses.includes(h)))) agreeing.push('Vimshottari');
    if (yogLords.some((l) => getLordHouses(chart, l).some((h) => d.houses.includes(h)))) agreeing.push('Yogini');
    checkPlanet(ashtMd?.lord, 'Ashtottari');
    if (charaMd) {
      const chH = ((charaMd.signIndex - ascIdx + 12) % 12) + 1;
      if (d.houses.includes(chH)) agreeing.push('Jaimini Chara');
    }
    if (narMd) {
      const nH = ((narMd.signIndex - ascIdx + 12) % 12) + 1;
      if (d.houses.includes(nH)) agreeing.push('Narayana');
    }

    const totalSystems = 5;
    const confidencePct = Math.min(96, Math.max(20, Math.round((agreeing.length / totalSystems) * 100)));
    return {
      domain: d.domain,
      domainHi: d.domainHi,
      agreeingSystems: agreeing,
      totalSystems,
      confidencePct,
      verdictEn: `${agreeing.length}/${totalSystems} Dasha systems (${agreeing.join(', ') || 'None'}) converge on ${d.domain}.`,
      verdictHi: `${agreeing.length}/${totalSystems} दशा प्रणालियाँ (${agreeing.join(', ') || 'कोई नहीं'}) ${d.domainHi} को सक्रिय कर रही हैं।`,
    };
  });
}

export function computeSookshmaPranaMicroTiming(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  days: number = 14,
): MicroTimingWindow[] {
  const startMs = Date.parse(`${startDateIso}T12:00:00.000Z`);
  const natalMoon = chart.planets.find((p) => p.id === 'Moon')!;
  const out: MicroTimingWindow[] = [];
  const kakshyaLords: Array<SevenPlanetId | 'Asc'> = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Asc'];

  for (let d = 0; d < Math.min(30, days); d += 2) {
    const tMs = startMs + d * 86_400_000;
    const dateIso = new Date(tMs).toISOString().slice(0, 10);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const sookshmaLord = path[3]?.lord ?? path[2]?.lord ?? path[1]?.lord ?? 'Sun';
    const pranaLord = path[4]?.lord ?? sookshmaLord;

    const t = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);
    const moonSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, t, true)).elon - ayan);
    const nakIdx = Math.floor(moonSid / (360 / 27)) % 27;
    const kakIdx = Math.min(7, Math.floor((moonSid % 30) / 3.75));
    const kakshyaLord = kakshyaLords[kakIdx];

    const taraOff = ((nakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
    const goodTara = [1, 3, 5, 7, 8].includes(taraOff);
    const beneficPrana = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(pranaLord);

    const tier: MicroTimingWindow['tier'] = goodTara && beneficPrana ? 'Breakthrough' : !goodTara && !beneficPrana ? 'Caution' : 'Steady';
    out.push({
      dateIso,
      sookshmaLord,
      pranaLord,
      moonNakshatra: `Nak #${nakIdx + 1}`,
      kakshyaLord,
      tier,
      noteEn: `Sookshma ${sookshmaLord} / Prana ${pranaLord} · Kakshya ${kakshyaLord} (${tier}).`,
      noteHi: `सूक्ष्म ${sookshmaLord} / प्राण ${pranaLord} · कक्ष्या ${kakshyaLord} (${tier === 'Breakthrough' ? 'शुभ' : tier === 'Caution' ? 'सावधानी' : 'संतुलित'})।`,
    });
  }

  return out;
}

export function computeNadiTransitOverNatalTimeline(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  years: number = 3,
): NadiTransitHit[] {
  const startMs = Date.parse(`${startDateIso}T12:00:00.000Z`);
  const ak = chart.planets.find((p) => p.charaKaraka === 'AK') ?? chart.planets[0];
  const l7 = SIGNS[(chart.ascendant.signIndex + 6) % 12].lord;
  const l10 = SIGNS[(chart.ascendant.signIndex + 9) % 12].lord;
  const l7Body = chart.planets.find((p) => p.id === l7)!;
  const l10Body = chart.planets.find((p) => p.id === l10)!;
  const sunLon = chart.planets.find((p) => p.id === 'Sun')!.longitude;
  const moonLon = chart.planets.find((p) => p.id === 'Moon')!.longitude;
  const rahuLon = chart.planets.find((p) => p.id === 'Rahu')!.longitude;
  const bhriguBindu = normalizeDeg((moonLon + rahuLon) / 2);

  const natalPoints = [
    { name: 'Bhrigu Bindu', lon: bhriguBindu, themeEn: 'Destiny & karmic breakthrough', themeHi: 'भृगु बिंदु पर महत्वपूर्ण कर्मिक मोड़' },
    { name: `Atmakaraka (${ak.id})`, lon: ak.longitude, themeEn: 'Soul purpose & leadership shift', themeHi: 'आत्मकारक पर जीवन-दिशा परिवर्तन' },
    { name: `7th Lord (${l7})`, lon: l7Body.longitude, themeEn: 'Partnership / marriage milestone', themeHi: 'सप्तमेश पर विवाह/साझेदारी योग' },
    { name: `10th Lord (${l10})`, lon: l10Body.longitude, themeEn: 'Career / status elevation', themeHi: 'दशमेश पर करियर/पद उन्नति' },
    { name: 'Natal Sun', lon: sunLon, themeEn: 'Authority, vitality & recognition', themeHi: 'जन्म सूर्य पर सम्मान व ऊर्जा वृद्धि' },
  ];

  const transits: Array<{ id: 'Jupiter' | 'Saturn' | 'Rahu' | 'Ketu'; body?: Astronomy.Body }> = [
    { id: 'Jupiter', body: Astronomy.Body.Jupiter },
    { id: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const hits: NadiTransitHit[] = [];
  const totalDays = Math.min(1825, years * 365);

  for (let d = 0; d <= totalDays; d += 20) {
    const tMs = startMs + d * 86_400_000;
    const dateIso = new Date(tMs).toISOString().slice(0, 10);
    const t = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);

    for (const tr of transits) {
      if (!tr.body) continue;
      const sid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(tr.body, t, true)).elon - ayan);
      for (const np of natalPoints) {
        const orb = angularDiffDeg(sid, np.lon);
        if (orb <= 2.0) {
          const prev = hits[hits.length - 1];
          if (!prev || prev.natalPoint !== np.name || prev.transitPlanet !== tr.id) {
            hits.push({
              dateIso,
              transitPlanet: tr.id,
              natalPoint: np.name,
              orbDeg: Number(orb.toFixed(2)),
              eventEn: `${tr.id} transits ${np.name} (${orb.toFixed(1)}°) — ${np.themeEn}.`,
              eventHi: `गोचर ${tr.id} का ${np.name} से संयोग (${orb.toFixed(1)}°) — ${np.themeHi}।`,
            });
          }
        }
      }
    }
  }

  return hits.slice(0, 20);
}

export function computeEclipseImpactForecaster(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  years: number = 5,
): EclipseImpactHit[] {
  const startMs = Date.parse(`${startDateIso}T12:00:00.000Z`);
  const endMs = startMs + years * 365.25 * 86_400_000;
  const hits: EclipseImpactHit[] = [];

  const targets = [
    { name: 'Natal Lagna', lon: chart.ascendant.longitude },
    ...chart.planets.slice(0, 9).map((p) => ({ name: `Natal ${p.id}`, lon: p.longitude })),
  ];

  let cursor = Astronomy.MakeTime(new Date(startMs));
  for (let i = 0; i < 14; i += 1) {
    const se = Astronomy.SearchGlobalSolarEclipse(cursor);
    const le = Astronomy.SearchLunarEclipse(cursor);

    for (const ec of [
      { type: 'Solar Eclipse' as const, peak: se.peak, body: Astronomy.Body.Sun },
      { type: 'Lunar Eclipse' as const, peak: le.peak, body: Astronomy.Body.Moon },
    ]) {
      const ms = ec.peak.date.getTime();
      if (ms > endMs) continue;
      const ayan = computeAyanamsaDeg(ec.peak, chart.settings.ayanamsa);
      const ecSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(ec.body, ec.peak, true)).elon - ayan);
      const ecSignIdx = Math.floor(ecSid / 30) % 12;
      const houseImpacted = ((ecSignIdx - chart.ascendant.signIndex + 12) % 12) + 1;

      for (const tg of targets) {
        const orb = angularDiffDeg(ecSid, tg.lon);
        if (orb <= 6.0) {
          hits.push({
            dateIso: ec.peak.date.toISOString().slice(0, 10),
            eclipseType: ec.type,
            eclipseSign: SIGNS[ecSignIdx].name,
            natalTarget: tg.name,
            orbDeg: Number(orb.toFixed(2)),
            houseImpacted,
            impactEn: `${ec.type} in ${SIGNS[ecSignIdx].name} (H${houseImpacted}) hits ${tg.name} within ${orb.toFixed(1)}° — sudden pivot in H${houseImpacted} matters.`,
            impactHi: `${SIGNS[ecSignIdx].name} (भाव ${houseImpacted}) में ${ec.type === 'Solar Eclipse' ? 'सूर्य ग्रहण' : 'चंद्र ग्रहण'} आपके ${tg.name} पर (${orb.toFixed(1)}°) — भाव ${houseImpacted} में अचानक बदलाव।`,
          });
        }
      }
    }
    cursor = Astronomy.MakeTime(new Date(se.peak.date.getTime() + 40 * 86_400_000));
  }

  hits.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  return hits.slice(0, 15);
}

export function computeShadbalaWeightedDashaYield(chart: ChartData): DashaYieldRow[] {
  const lords: NineGrahaId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  return lords.map((lord) => {
    const sh = chart.shadbala.find((s) => s.planet === lord);
    const ratio = sh?.ratio ?? 1.0;
    const ishta = sh?.ishtaPhala ?? 30;
    const kashta = sh?.kashtaPhala ?? 30;
    const body = chart.planets.find((p) => p.id === lord);
    const digBonus = body && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(body.dignity) ? 14 : body?.dignity === 'Debilitated' ? -12 : 0;

    const yieldPct = Math.min(98, Math.max(25, Math.round(52 + (ratio - 1) * 28 + (ishta - kashta) * 0.4 + digBonus)));
    return {
      lord,
      shadbalaRatio: Number(ratio.toFixed(2)),
      ishtaPhala: Number(ishta.toFixed(1)),
      kashtaPhala: Number(kashta.toFixed(1)),
      manifestationYieldPct: yieldPct,
      verdictEn: yieldPct >= 75 ? 'High delivery & smooth fructification' : yieldPct >= 55 ? 'Moderate delivery with effort' : 'Partial yield — remedies & patience advised',
      verdictHi: yieldPct >= 75 ? 'उच्च फल प्राप्ति व सहज सिद्धि' : yieldPct >= 55 ? 'परिश्रम के अनुरूप मध्यम फल' : 'न्यून फल — धैर्य व उपाय आवश्यक',
    };
  });
}
