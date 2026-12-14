import { calculateChart } from '../calculator';
import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { getLocalTodayIso } from '../time';
import type { ChartData, DivisionalChartId, NineGrahaId, SevenPlanetId } from '../types';

export interface UnifiedDomainScore {
  score: number; // 20..96
  verdictEn: 'Highly Auspicious' | 'Favorable' | 'Balanced / Mixed' | 'Requires Effort';
  verdictHi: string;
  primaryLord: SevenPlanetId;
  savBindusAvg: number;
}

export interface DashaTransitOverlayReport {
  dateIso: string;
  mahadasha: string;
  antardasha: string;
  pratyantardasha: string;
  activatedHouses: number[];
  activatedDomainsEn: string[];
  activatedDomainsHi: string[];
  jupiterFromMoon: { sign: string; house: number; favorable: boolean };
  saturnFromMoon: { sign: string; house: number; phaseEn: string; phaseHi: string };
  summaryEn: string;
  summaryHi: string;
}

const DIGNITY_WEIGHT: Record<string, number> = {
  Exalted: 16,
  Moolatrikona: 13,
  'Own Sign': 11,
  'Great Friend': 8,
  Friend: 4,
  Neutral: 0,
  Enemy: -6,
  'Great Enemy': -10,
  Debilitated: -14,
};

const HOUSE_DOMAIN_LABEL: Record<number, { en: string; hi: string }> = {
  1: { en: 'Self & Vitality (1st)', hi: 'व्यक्तित्व व स्वास्थ्य (1ला)' },
  2: { en: 'Wealth & Family (2nd)', hi: 'धन व कुटुंब (2रा)' },
  3: { en: 'Courage & Skills (3rd)', hi: 'पराक्रम व प्रयास (3रा)' },
  4: { en: 'Home & Property (4th)', hi: 'गृह, वाहन व सुख (4था)' },
  5: { en: 'Education & Progeny (5th)', hi: 'शिक्षा व संतान (5वाँ)' },
  6: { en: 'Service & Disputes (6th)', hi: 'सेवा, ऋण व प्रतिस्पर्धा (6ठा)' },
  7: { en: 'Marriage & Partners (7th)', hi: 'विवाह व साझेदारी (7वाँ)' },
  8: { en: 'Transformation & Longevity (8th)', hi: 'परिवर्तन व शोध (8वाँ)' },
  9: { en: 'Fortune & Dharma (9th)', hi: 'भाग्य व धर्म (9वाँ)' },
  10: { en: 'Career & Status (10th)', hi: 'करियर व प्रतिष्ठा (10वाँ)' },
  11: { en: 'Income & Gains (11th)', hi: 'आय व लाभ (11वाँ)' },
  12: { en: 'Foreign & Moksha (12th)', hi: 'विदेश, व्यय व साधना (12वाँ)' },
};

/**
 * Canonical Domain-Scoring Core shared across prediction views so scores remain consistent.
 */
export function computeUnifiedDomainScore(
  chart: ChartData,
  houses: number[],
  karakas: NineGrahaId[],
  varga: DivisionalChartId = 'D9',
): UnifiedDomainScore {
  const ascIdx = chart.ascendant.signIndex;
  const primaryH = houses[0] ?? 1;
  const primarySign = SIGNS[(ascIdx + primaryH - 1) % 12];
  const primaryLord = primarySign.lord as SevenPlanetId;
  const lordBody = chart.planets.find((p) => p.id === primaryLord);
  const shadbala = chart.shadbala?.find((s) => s.planet === primaryLord)?.ratio ?? 1;

  let score = 58;
  if (lordBody) {
    score += DIGNITY_WEIGHT[lordBody.dignity] ?? 0;
    score += (shadbala - 1) * 14;
    if ([1, 4, 5, 7, 9, 10, 11].includes(lordBody.rasiHouseNumber)) score += 6;
    else if ([6, 8, 12].includes(lordBody.rasiHouseNumber)) score -= 6;
  }

  const savList = houses.map((h) => chart.ashtakavarga.sarva[(ascIdx + h - 1) % 12] ?? 28);
  const savBindusAvg = savList.reduce((a, b) => a + b, 0) / Math.max(1, savList.length);
  score += (savBindusAvg - 28) * 1.1;

  for (const k of karakas) {
    const kb = chart.planets.find((p) => p.id === k);
    if (kb) score += (DIGNITY_WEIGHT[kb.dignity] ?? 0) * 0.35;
  }

  const vargaChart = chart.divisionalCharts?.[varga];
  if (vargaChart && lordBody) {
    const vPlacement = vargaChart.placements?.find((vp) => vp.id === primaryLord);
    if (vPlacement && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(vPlacement.dignity)) score += 3;
  }

  const finalScore = Math.max(20, Math.min(96, Math.round(score)));
  const verdictEn: UnifiedDomainScore['verdictEn'] =
    finalScore >= 76 ? 'Highly Auspicious' : finalScore >= 60 ? 'Favorable' : finalScore >= 46 ? 'Balanced / Mixed' : 'Requires Effort';
  const verdictHi =
    finalScore >= 76 ? 'अत्यंत शुभ' : finalScore >= 60 ? 'अनुकूल' : finalScore >= 46 ? 'संतुलित / मिश्रित' : 'प्रयास साध्य';

  return { score: finalScore, verdictEn, verdictHi, primaryLord, savBindusAvg: Math.round(savBindusAvg) };
}

/**
 * Active Vimshottari Dasha + Live Gochar (Jupiter & Saturn from Natal Moon) Overlay.
 */
export function computeActiveDashaTransitOverlay(chart: ChartData, targetDate?: string): DashaTransitOverlayReport {
  const dateIso = targetDate || getLocalTodayIso(chart.input.timezone);
  const targetMs = Date.parse(`${dateIso}T12:00:00Z`) || Date.now();
  const path = findActiveDashaPath(chart.vimshottari, targetMs);
  const md = path[0] ?? chart.vimshottari[0];
  const ad = path[1] ?? md?.children?.[0] ?? md;
  const pd = path[2] ?? ad?.children?.[0] ?? ad;

  const ascIdx = chart.ascendant.signIndex;
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const activeLords = Array.from(new Set([md?.lord, ad?.lord].filter(Boolean) as string[]));

  const houseSet = new Set<number>();
  for (const lord of activeLords) {
    const p = chart.planets.find((x) => x.id === lord);
    if (p) houseSet.add(p.rasiHouseNumber);
    for (let h = 1; h <= 12; h++) {
      if (SIGNS[(ascIdx + h - 1) % 12].lord === lord) houseSet.add(h);
    }
  }
  const activatedHouses = Array.from(houseSet).sort((a, b) => a - b);
  const activatedDomainsEn = activatedHouses.map((h) => HOUSE_DOMAIN_LABEL[h]?.en ?? `House ${h}`);
  const activatedDomainsHi = activatedHouses.map((h) => HOUSE_DOMAIN_LABEL[h]?.hi ?? `भाव ${h}`);

  const tChart = calculateChart(
    { ...chart.input, id: 'overlay-transit', name: 'Transit', date: dateIso, time: '12:00:00' },
    chart.settings,
  );
  const tJup = tChart.planets.find((p) => p.id === 'Jupiter')!;
  const tSat = tChart.planets.find((p) => p.id === 'Saturn')!;

  const jupH = ((tJup.signIndex - moon.signIndex + 12) % 12) + 1;
  const satH = ((tSat.signIndex - moon.signIndex + 12) % 12) + 1;
  const jupFav = [2, 5, 7, 9, 11].includes(jupH);

  const satPhaseEn =
    satH === 12 || satH === 1 || satH === 2
      ? `Sade Sati (${satH}H)`
      : satH === 8
        ? 'Ashtama Shani (8H)'
        : satH === 4
          ? 'Kantaka Shani (4H)'
          : [3, 6, 11].includes(satH)
            ? `Favorable (${satH}H)`
            : `${satH}H from Moon`;

  const satPhaseHi =
    satH === 12 || satH === 1 || satH === 2
      ? `साढ़ेसाती (${satH}वाँ)`
      : satH === 8
        ? 'अष्टम शनि (8वाँ)'
        : satH === 4
          ? 'कंटक शनि (4था)'
          : [3, 6, 11].includes(satH)
            ? `शुभ गोचर (${satH}वाँ)`
            : `चंद्र से ${satH}वाँ`;

  const summaryEn = `Dasha: ${md?.lord ?? '—'} → ${ad?.lord ?? '—'} → ${pd?.lord ?? '—'} activates ${activatedDomainsEn.slice(0, 3).join(', ')}. Gochar: Jupiter in ${jupH}H (${tJup.signName}${jupFav ? ' ✓' : ''}), Saturn in ${satH}H (${tSat.signName} · ${satPhaseEn}).`;
  const summaryHi = `सक्रिय दशा: ${md?.lord ?? '—'} → ${ad?.lord ?? '—'} → ${pd?.lord ?? '—'} (${activatedDomainsHi.slice(0, 3).join(', ')} सक्रिय)। गोचर: गुरु चंद्र से ${jupH}वें (${tJup.signName}${jupFav ? ' ✓' : ''}), शनि ${satH}वें (${tSat.signName} · ${satPhaseHi})।`;

  return {
    dateIso,
    mahadasha: md?.lord ?? '—',
    antardasha: ad?.lord ?? '—',
    pratyantardasha: pd?.lord ?? '—',
    activatedHouses,
    activatedDomainsEn,
    activatedDomainsHi,
    jupiterFromMoon: { sign: tJup.signName, house: jupH, favorable: jupFav },
    saturnFromMoon: { sign: tSat.signName, house: satH, phaseEn: satPhaseEn, phaseHi: satPhaseHi },
    summaryEn,
    summaryHi,
  };
}
