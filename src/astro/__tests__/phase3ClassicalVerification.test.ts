import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { CLASSICAL_YOGAS_KB, detectClassicalYogas } from '../predictions/classicalYogasKb';
import { evaluate1001ParasharaYogas, evaluateRuleCode } from '../predictions/parashara1001YogasEngine';
import type { BodyPosition, ChartData } from '../types';

const BASE_BIRTH = {
  id: 'phase3-base',
  name: 'Phase 3 Chart',
  gender: 'male' as const,
  date: '1990-05-15',
  time: '09:30:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

function cloneChart(chart: ChartData): ChartData {
  return {
    ...chart,
    planets: chart.planets.map((p) => ({ ...p })),
    divisionalCharts: {
      ...chart.divisionalCharts,
      D9: {
        ...chart.divisionalCharts.D9,
        placements: chart.divisionalCharts.D9.placements.map((p) => ({ ...p })),
      },
    },
  };
}

function setPlanet(chart: ChartData, id: BodyPosition['id'], patch: Partial<BodyPosition> & { house?: number }) {
  const p = chart.planets.find((x) => x.id === id);
  if (!p) throw new Error(`Missing planet ${id}`);
  Object.assign(p, patch);
}

describe('Phase 3 — Classical Knowledge Verification & Parser Expansion', () => {
  it('replaces all generic Classical Vedic Shastra citations and keeps unique 1..340 KB IDs', () => {
    expect(CLASSICAL_YOGAS_KB.length).toBe(340);
    const ids = new Set(CLASSICAL_YOGAS_KB.map((y) => y.id));
    expect(ids.size).toBe(340);

    const genericSources = CLASSICAL_YOGAS_KB.filter((y) =>
      /Classical Vedic Shastra/i.test(y.source)
    );
    expect(genericSources).toHaveLength(0);
  });

  it('evaluates newly supported PL7 tokens (@W, <p>[EOdv], L<h>[EOdv], <p>IR<r>, N<p>IR<r>) and fails closed when D9 is missing', () => {
    const maleChart = calculateChart(BASE_BIRTH);
    const femaleChart = calculateChart({ ...BASE_BIRTH, gender: 'female' });

    expect(evaluateRuleCode('@W', femaleChart)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    expect(evaluateRuleCode('@W', maleChart)).toMatchObject({ evalStatus: 'evaluated', matched: false });

    const c = cloneChart(maleChart);
    c.ascendant.signIndex = 0; // Aries lagna -> L1 = Mars
    setPlanet(c, 'Mars', { signIndex: 9, house: 10, dignity: 'Exalted' }); // Mars exalted in Capricorn
    setPlanet(c, 'Sun', { signIndex: 0, house: 1, dignity: 'Exalted', isVargottama: true }); // Sun exalted in Aries & Vargottama
    setPlanet(c, 'Jupiter', { signIndex: 9, house: 10, dignity: 'Debilitated' }); // Jupiter debilitated in Capricorn

    expect(evaluateRuleCode('1E', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    expect(evaluateRuleCode('L1E', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    expect(evaluateRuleCode('5d', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    expect(evaluateRuleCode('1IR1', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });

    // Vargottama check (D1 sign === D9 sign)
    const d9Sun = c.divisionalCharts?.D9?.placements.find((p) => p.id === 'Sun');
    if (d9Sun) {
      d9Sun.signIndex = 0; // Aries in both D1 and D9
    }
    expect(evaluateRuleCode('1v', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    expect(evaluateRuleCode('N1IR1', c)).toMatchObject({ evalStatus: 'evaluated', matched: true });

    // Missing D9 must fail closed for N<p>IR<r>
    const noD9 = cloneChart(c);
    if (noD9.divisionalCharts) {
      Reflect.deleteProperty(noD9.divisionalCharts, 'D9');
    }
    const n1ir1Missing = evaluateRuleCode('N1IR1', noD9);
    expect(n1ir1Missing.evalStatus).toBe('unsupported');
    expect(n1ir1Missing.matched).toBe(false);
    expect(n1ir1Missing.unsupportedTokens).toContain('N1IR1');

    const fullEval = evaluate1001ParasharaYogas(maleChart);
    expect(fullEval.allYogas.length).toBe(1001);
    expect(fullEval.unsupportedCount).toBeLessThan(550);
  });

  it('evaluates verified Pancha Mahapurusha Bhanga sutras (Full, Partial on combust/D9-debilitated, Unavailable when D9 missing)', () => {
    const base = calculateChart(BASE_BIRTH);
    const refMs = Date.parse('2026-12-24T06:30:00.000Z');

    // Aries Lagna, Mars exalted in 10th (Capricorn) -> Ruchaka Yoga (id 22)
    const fullChart = cloneChart(base);
    fullChart.ascendant.signIndex = 0;
    setPlanet(fullChart, 'Mars', { signIndex: 9, house: 10, dignity: 'Exalted', isCombust: false });
    const d9MarsFull = fullChart.divisionalCharts?.D9?.placements.find((p) => p.id === 'Mars');
    if (d9MarsFull) d9MarsFull.signIndex = 0; // Aries (not Cancer)

    const fullRuchaka = detectClassicalYogas(fullChart, refMs).find((y) => y.id === 22);
    expect(fullRuchaka).toBeDefined();
    expect(fullRuchaka?.bhangaVerificationStatus).toBe('verified');
    expect(fullRuchaka?.bhangaStatus).toBe('Full');
    expect(fullRuchaka?.source).toContain('Brihat Parashara Hora Shastra, Ch. 75');

    // Combust Mars -> Partial Ruchaka Yoga
    const combustChart = cloneChart(fullChart);
    setPlanet(combustChart, 'Mars', { isCombust: true });
    const combustRuchaka = detectClassicalYogas(combustChart, refMs).find((y) => y.id === 22);
    expect(combustRuchaka?.bhangaVerificationStatus).toBe('verified');
    expect(combustRuchaka?.bhangaStatus).toBe('Partial');

    // D9-debilitated Mars (Cancer = signIndex 3) -> Partial Ruchaka Yoga
    const d9DebChart = cloneChart(fullChart);
    const d9MarsDeb = d9DebChart.divisionalCharts?.D9?.placements.find((p) => p.id === 'Mars');
    if (d9MarsDeb) {
      d9MarsDeb.signIndex = 3;
      d9MarsDeb.dignity = 'Debilitated';
    }
    const d9DebRuchaka = detectClassicalYogas(d9DebChart, refMs).find((y) => y.id === 22);
    expect(d9DebRuchaka?.bhangaVerificationStatus).toBe('verified');
    expect(d9DebRuchaka?.bhangaStatus).toBe('Partial');

    // Missing D9 -> unavailable, never fabricate Full/Partial
    const missingD9Chart = cloneChart(fullChart);
    if (missingD9Chart.divisionalCharts) {
      Reflect.deleteProperty(missingD9Chart.divisionalCharts, 'D9');
    }
    const missingD9Ruchaka = detectClassicalYogas(missingD9Chart, refMs).find((y) => y.id === 22);
    expect(missingD9Ruchaka?.bhangaVerificationStatus).toBe('unavailable');
    expect(missingD9Ruchaka?.bhangaStatus).toBeUndefined();
  });

  it('evaluates verified Kemadruma Yoga Bhanga vs Full while leaving unencoded Yogas unverified', () => {
    const base = calculateChart(BASE_BIRTH);
    const refMs = Date.parse('2026-12-24T06:30:00.000Z');

    // Force Kemadruma: Aries Lagna (0), Moon in Taurus (1, house 2), no planets in 0/2 (2nd/12th from Moon),
    // no planets in Kendra from Moon (1,4,7,10) or Lagna (0,3,6,9), and Jupiter not aspecting Moon
    const uncancelled = cloneChart(base);
    uncancelled.ascendant.signIndex = 0;
    setPlanet(uncancelled, 'Moon', { signIndex: 1, house: 2 });
    setPlanet(uncancelled, 'Sun', { signIndex: 8, house: 9 });
    setPlanet(uncancelled, 'Mars', { signIndex: 5, house: 6 });
    setPlanet(uncancelled, 'Mercury', { signIndex: 8, house: 9 });
    setPlanet(uncancelled, 'Jupiter', { signIndex: 11, house: 12 }); // 3rd from Moon (no aspect)
    setPlanet(uncancelled, 'Venus', { signIndex: 5, house: 6 });
    setPlanet(uncancelled, 'Saturn', { signIndex: 11, house: 12 });

    const kemFull = detectClassicalYogas(uncancelled, refMs).find((y) => y.id === 5);
    expect(kemFull).toBeDefined();
    expect(kemFull?.bhangaVerificationStatus).toBe('verified');
    expect(kemFull?.bhangaStatus).toBe('Full');
    expect(kemFull?.bhangaClassicalSource).toContain('Phaladeepika, Ch. 6, vv. 5–7');
    expect(kemFull?.bhangaClassicalSource).toContain('Brihat Jataka, Ch. 13, v. 3');

    // Place Mars in Kendra from Lagna (signIndex 6 = house 7 from Lagna, house 6 from Moon) -> Kemadruma Bhanga
    const cancelled = cloneChart(uncancelled);
    setPlanet(cancelled, 'Mars', { signIndex: 6, house: 7 });
    const kemBhanga = detectClassicalYogas(cancelled, refMs).find((y) => y.id === 5);
    expect(kemBhanga).toBeDefined();
    expect(kemBhanga?.bhangaVerificationStatus).toBe('verified');
    expect(kemBhanga?.bhangaStatus).toBe('Bhanga');
    expect(kemBhanga?.bhangaClassicalSource).toContain('Phaladeepika, Ch. 6, vv. 5–7');
    expect(kemBhanga?.bhangaClassicalSource).toContain('Brihat Jataka, Ch. 13, v. 3');

    // Unencoded yogas (even with a combust participant) must still leave bhangaStatus undefined
    const combustBudhaditya = cloneChart(base);
    setPlanet(combustBudhaditya, 'Mercury', { signIndex: combustBudhaditya.planets.find((p) => p.id === 'Sun')!.signIndex, isCombust: true });
    const otherYogas = detectClassicalYogas(combustBudhaditya, refMs).filter(
      (y) => y.id !== 5 && !(y.id >= 19 && y.id <= 23)
    );
    expect(otherYogas.length).toBeGreaterThan(0);
    for (const oy of otherYogas) {
      expect(oy.bhangaStatus).toBeUndefined();
      expect(oy.bhangaVerificationStatus).not.toBe('verified');
    }
  });
});
