import { computeAdvancedDashas, type AshtottariPeriod, type NarayanaDashaPeriod } from '../advancedDashas';
import { calculateChart } from '../calculator';
import { SEVEN_PLANETS, SIGNS } from '../constants';
import { expandSookshmaDasha, findActiveDashaPath } from '../dasha';
import { computeDeepGochar, type DeepGocharReport } from '../predictions/gocharDeep';
import { formatDateDmy, resolveUtcFromBirth } from '../time';
import type { ChartData, DashaPeriod, NineGrahaId, SevenPlanetId } from '../types';
import { resolveIsoTargetMs } from './combinedEventPredictionEngine';

export interface SynchronizedDashaSystemRow {
  systemNameEn: string;
  systemNameHi: string;
  activeSummaryEn: string;
  activeSummaryHi: string;
  periodWindow: string;
  keyNoteEn: string;
  keyNoteHi: string;
}

export interface DashaTransitionEvent {
  tier: 'Mahadasha' | 'Antardasha' | 'Pratyantardasha';
  transitionDate: string;
  daysFromTarget: number;
  fromLord: string;
  toLord: string;
}

export interface PlanetaryMotionTransition {
  dateIso: string;
  dateFormatted: string;
  planet: SevenPlanetId;
  eventType: 'Sign Ingress' | 'Turns Retrograde (Vakri)' | 'Turns Direct (Margi)';
  eventTypeHi: string;
  detailEn: string;
  detailHi: string;
}

export interface DashaTransitLabReport {
  targetDateIso: string;
  targetTimeStr: string;
  vimshottariChain: {
    mahadasha: DashaPeriod | null;
    antardasha: DashaPeriod | null;
    pratyantardasha: DashaPeriod | null;
    sookshma: DashaPeriod | null;
  };
  yoginiChain: DashaPeriod[];
  ashtottariPeriod: AshtottariPeriod | null;
  narayanaPeriod: NarayanaDashaPeriod | null;
  synchronizedSystems: SynchronizedDashaSystemRow[];
  upcomingDashaTransitions: DashaTransitionEvent[];
  planetaryTransitions12M: PlanetaryMotionTransition[];
  gocharReport: DeepGocharReport;
  rebuiltSnapshotChart: ChartData;
  combinedSynthesisEn: string;
  combinedSynthesisHi: string;
}

export function buildDashaTransitLabReport(
  chart: ChartData,
  targetDateIso?: string,
  targetTimeStr = '12:00:00'
): DashaTransitLabReport {
  const iso =
    targetDateIso && /^\d{4}-\d{2}-\d{2}$/.test(targetDateIso)
      ? targetDateIso
      : new Date().toISOString().slice(0, 10);
  const cleanTime = /^\d{2}:\d{2}:\d{2}$/.test(targetTimeStr) ? targetTimeStr : '12:00:00';

  const rawTargetMs = resolveIsoTargetMs(iso, chart.offsetMinutesUsed);
  const firstMd = chart.vimshottari[0];
  const lastMd = chart.vimshottari[chart.vimshottari.length - 1];
  const cycleSpan = firstMd && lastMd ? lastMd.endMs - firstMd.startMs : 0;
  let targetMs = rawTargetMs;
  let shiftFromDashaCycleMs = 0;
  if (cycleSpan > 0 && lastMd && rawTargetMs >= lastMd.endMs) {
    const cycles = Math.floor((rawTargetMs - firstMd.startMs) / cycleSpan);
    shiftFromDashaCycleMs = cycles * cycleSpan;
    targetMs = rawTargetMs - shiftFromDashaCycleMs;
  }

  const vimPath = findActiveDashaPath(chart.vimshottari, targetMs);
  const mahadasha = vimPath[0] ?? chart.vimshottari[0] ?? null;
  const antardasha = vimPath[1] ?? null;
  const pratyantardasha = vimPath[2] ?? null;
  let sookshma: DashaPeriod | null = null;
  if (pratyantardasha) {
    const sook = expandSookshmaDasha(pratyantardasha);
    sookshma = sook.find((s) => targetMs >= s.startMs && targetMs < s.endMs) ?? sook[0] ?? null;
  }

  const yoginiChain = findActiveDashaPath(chart.yogini, targetMs);
  const adv = computeAdvancedDashas(chart);
  const ashtottariPeriod =
    adv.ashtottari.find((p) => targetMs >= p.startMs && targetMs < p.endMs) ?? adv.ashtottari[0] ?? null;
  const narayanaPeriod =
    adv.narayana.find((p) => targetMs >= p.startMs && targetMs < p.endMs) ?? adv.narayana[0] ?? null;

  const fmtSpan = (p?: { startMs: number; endMs: number } | null) => {
    if (!p) return '—';
    const s = new Date(p.startMs + shiftFromDashaCycleMs).toISOString().slice(0, 10);
    const e = new Date(p.endMs + shiftFromDashaCycleMs).toISOString().slice(0, 10);
    return `${formatDateDmy(s)} → ${formatDateDmy(e)}`;
  };

  const synchronizedSystems: SynchronizedDashaSystemRow[] = [
    {
      systemNameEn: 'Vimshottari (120-Yr)',
      systemNameHi: 'विंशोत्तरी (120 वर्ष)',
      activeSummaryEn: `${mahadasha?.lord || '-'} MD / ${antardasha?.lord || '-'} AD / ${pratyantardasha?.lord || '-'} PD / ${sookshma?.lord || '-'} SD`,
      activeSummaryHi: `${mahadasha?.lord || '-'} महादशा / ${antardasha?.lord || '-'} अंतर्दशा / ${pratyantardasha?.lord || '-'} प्रत्यंतर / ${sookshma?.lord || '-'} सूक्ष्म`,
      periodWindow: fmtSpan(antardasha ?? mahadasha),
      keyNoteEn: 'Primary Nakshatra-based timing clock from birth Moon.',
      keyNoteHi: 'जन्म चंद्र नक्षत्र पर आधारित प्रमुख काल-गणना।',
    },
    {
      systemNameEn: 'Yogini Dasha (36-Yr)',
      systemNameHi: 'योगिनी दशा (36 वर्ष)',
      activeSummaryEn: yoginiChain.map((y) => y.lord).join(' → ') || 'N/A',
      activeSummaryHi: yoginiChain.map((y) => y.lord).join(' → ') || 'उपलब्ध नहीं',
      periodWindow: fmtSpan(yoginiChain[1] ?? yoginiChain[0]),
      keyNoteEn: 'Fast-moving 36-year confirmation for events & sudden breakthroughs.',
      keyNoteHi: 'त्वरित जीवन घटनाओं एवं आकस्मिक अवसरों की पुष्टि हेतु।',
    },
    {
      systemNameEn: `Ashtottari (108-Yr${adv.ashtottariEligible ? '' : ' · Reference'})`,
      systemNameHi: `अष्टोत्तरी (108 वर्ष${adv.ashtottariEligible ? '' : ' · संदर्भ'})`,
      activeSummaryEn: ashtottariPeriod ? `${ashtottariPeriod.lord} (${ashtottariPeriod.years}y)` : 'N/A',
      activeSummaryHi: ashtottariPeriod ? `${ashtottariPeriod.lord} (${ashtottariPeriod.years} वर्ष)` : 'उपलब्ध नहीं',
      periodWindow: ashtottariPeriod ? `${ashtottariPeriod.startDate} → ${ashtottariPeriod.endDate}` : '—',
      keyNoteEn: adv.ashtottariReason,
      keyNoteHi: adv.ashtottariReason,
    },
    {
      systemNameEn: 'Jaimini Narayana (Rashi)',
      systemNameHi: 'जैमिनी नारायण (राशि दशा)',
      activeSummaryEn: narayanaPeriod ? `${narayanaPeriod.signName} (House ${narayanaPeriod.houseFromLagna})` : 'N/A',
      activeSummaryHi: narayanaPeriod ? `${narayanaPeriod.signName} (भाव ${narayanaPeriod.houseFromLagna})` : 'उपलब्ध नहीं',
      periodWindow: narayanaPeriod ? `${narayanaPeriod.startDate} → ${narayanaPeriod.endDate}` : '—',
      keyNoteEn: narayanaPeriod ? `Paka: ${narayanaPeriod.pakaSign} · Bhoga: ${narayanaPeriod.bhogaSign}` : 'Jaimini Rashi Progression',
      keyNoteHi: narayanaPeriod ? `पाक: ${narayanaPeriod.pakaSign} · भोग: ${narayanaPeriod.bhogaSign}` : 'जैमिनी राशि चक्र प्रगति',
    },
  ];

  // Collect Dasha Transition Calendar over next 24 months (~730 days)
  const horizonEndMs = targetMs + 730 * 86_400_000;
  const upcomingDashaTransitions: DashaTransitionEvent[] = [];

  for (let i = 0; i < chart.vimshottari.length; i++) {
    const md = chart.vimshottari[i];
    if (md.endMs >= targetMs && md.endMs <= horizonEndMs && chart.vimshottari[i + 1]) {
      upcomingDashaTransitions.push({
        tier: 'Mahadasha',
        transitionDate: formatDateDmy(new Date(md.endMs + shiftFromDashaCycleMs).toISOString().slice(0, 10)),
        daysFromTarget: Math.round((md.endMs - targetMs) / 86_400_000),
        fromLord: String(md.lord),
        toLord: String(chart.vimshottari[i + 1].lord),
      });
    }
    const ads = md.children ?? [];
    for (let j = 0; j < ads.length; j++) {
      const ad = ads[j];
      if (ad.endMs >= targetMs && ad.endMs <= horizonEndMs) {
        const nextAd = ads[j + 1] ?? chart.vimshottari[i + 1]?.children?.[0];
        if (nextAd) {
          upcomingDashaTransitions.push({
            tier: 'Antardasha',
            transitionDate: formatDateDmy(new Date(ad.endMs + shiftFromDashaCycleMs).toISOString().slice(0, 10)),
            daysFromTarget: Math.round((ad.endMs - targetMs) / 86_400_000),
            fromLord: `${md.lord}-${ad.lord}`,
            toLord: `${ads[j + 1] ? md.lord : chart.vimshottari[i + 1]?.lord}-${nextAd.lord}`,
          });
        }
      }
      const pds = ad.children ?? [];
      for (let k = 0; k < pds.length; k++) {
        const pd = pds[k];
        if (pd.endMs >= targetMs && pd.endMs <= targetMs + 180 * 86_400_000) {
          const nextPd = pds[k + 1] ?? ads[j + 1]?.children?.[0];
          if (nextPd) {
            upcomingDashaTransitions.push({
              tier: 'Pratyantardasha',
              transitionDate: formatDateDmy(new Date(pd.endMs + shiftFromDashaCycleMs).toISOString().slice(0, 10)),
              daysFromTarget: Math.round((pd.endMs - targetMs) / 86_400_000),
              fromLord: `${ad.lord}-${pd.lord}`,
              toLord: `${pds[k + 1] ? ad.lord : ads[j + 1]?.lord}-${nextPd.lord}`,
            });
          }
        }
      }
    }
  }
  upcomingDashaTransitions.sort((a, b) => a.daysFromTarget - b.daysFromTarget);

  // Rebuild Ephemeris Snapshot Chart for exact targetDateIso & targetTimeStr
  const rebuiltSnapshotChart = calculateChart(
    {
      ...chart.input,
      date: iso,
      time: cleanTime,
    },
    chart.settings
  );

  // Scan 360 days from iso at 5-day resolution for Rashi Ingresses & Vakri/Margi flips
  const planetaryTransitions12M: PlanetaryMotionTransition[] = [];
  const startUtc = resolveUtcFromBirth(iso, '12:00:00', chart.input.timezone, chart.input.utcOffsetMinutes).utcMs;

  let prevSnapshot = rebuiltSnapshotChart;
  for (let dayOffset = 5; dayOffset <= 365; dayOffset += 5) {
    const stepDateIso = new Date(startUtc + dayOffset * 86_400_000 + chart.offsetMinutesUsed * 60_000)
      .toISOString()
      .slice(0, 10);
    const currSnapshot = calculateChart(
      { ...chart.input, date: stepDateIso, time: '12:00:00' },
      chart.settings
    );

    for (const pId of SEVEN_PLANETS) {
      if (pId === 'Moon') continue; // Moon changes sign every ~2.25 days
      const prevB = prevSnapshot.planets.find((p) => p.id === pId);
      const currB = currSnapshot.planets.find((p) => p.id === pId);
      if (!prevB || !currB) continue;

      if (prevB.signIndex !== currB.signIndex) {
        planetaryTransitions12M.push({
          dateIso: stepDateIso,
          dateFormatted: formatDateDmy(stepDateIso),
          planet: pId,
          eventType: 'Sign Ingress',
          eventTypeHi: 'राशि परिवर्तन (गोचर प्रवेश)',
          detailEn: `${pId} enters ${currB.signName} from ${prevB.signName}`,
          detailHi: `${pId} ${prevB.signName} से ${currB.signName} में प्रवेश करेंगे`,
        });
      }
      if (prevB.isRetrograde !== currB.isRetrograde && pId !== 'Sun') {
        planetaryTransitions12M.push({
          dateIso: stepDateIso,
          dateFormatted: formatDateDmy(stepDateIso),
          planet: pId,
          eventType: currB.isRetrograde ? 'Turns Retrograde (Vakri)' : 'Turns Direct (Margi)',
          eventTypeHi: currB.isRetrograde ? 'वक्री प्रारंभ (Vakri)' : 'मार्गी प्रारंभ (Direct)',
          detailEn: `${pId} turns ${currB.isRetrograde ? 'Retrograde' : 'Direct'} in ${currB.signName}`,
          detailHi: `${pId} ${currB.signName} राशि में ${currB.isRetrograde ? 'वक्री' : 'मार्गी'} होंगे`,
        });
      }
    }
    prevSnapshot = currSnapshot;
  }

  const gocharReport = computeDeepGochar(chart, iso);
  const mdLord = (mahadasha?.lord ?? 'Jupiter') as NineGrahaId;
  const adLord = (antardasha?.lord ?? mdLord) as NineGrahaId;
  const mdGochar = gocharReport.items.find((i) => i.planet === mdLord);
  const adGochar = gocharReport.items.find((i) => i.planet === adLord);

  const combinedSynthesisEn = `Active ${mdLord} Mahadasha & ${adLord} Antardasha correlate with ${mdLord} transiting ${mdGochar?.transitSign || '-'} (House ${mdGochar?.houseFromLagna || '-'} from Lagna) and ${adLord} transiting ${adGochar?.transitSign || '-'} (House ${adGochar?.houseFromLagna || '-'} from Lagna). ${
    gocharReport.doubleTransitHouses.length > 0
      ? `Jupiter & Saturn Double Transit highlights House(s) ${gocharReport.doubleTransitHouses.map((d) => d.house).join(', ')}.`
      : 'Focus shifts to gradual house activation through Antardasha transitions.'
  }`;

  const combinedSynthesisHi = `सक्रिय ${mdLord} महादशा व ${adLord} अंतर्दशा में ${mdLord} वर्तमान गोचर में लग्न से भाव ${mdGochar?.houseFromLagna || '-'} (${mdGochar?.transitSignHi || '-'}) तथा ${adLord} भाव ${adGochar?.houseFromLagna || '-'} (${adGochar?.transitSignHi || '-'}) से फल दे रहे हैं।`;

  return {
    targetDateIso: iso,
    targetTimeStr: cleanTime,
    vimshottariChain: { mahadasha, antardasha, pratyantardasha, sookshma },
    yoginiChain,
    ashtottariPeriod,
    narayanaPeriod,
    synchronizedSystems,
    upcomingDashaTransitions: upcomingDashaTransitions.slice(0, 18),
    planetaryTransitions12M: planetaryTransitions12M.slice(0, 45),
    gocharReport,
    rebuiltSnapshotChart,
    combinedSynthesisEn,
    combinedSynthesisHi,
  };
}
