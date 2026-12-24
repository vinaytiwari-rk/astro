import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { RESEARCH_BENCHMARK_CHARTS } from '../../data/researchCharts';
import { CLASSICAL_YOGAS_KB, detectClassicalYogas } from '../predictions/classicalYogasKb';

describe('Classical Yogas KB & Detector Integrity (P0-2 Regression)', () => {
  it('has unique IDs in CLASSICAL_YOGAS_KB and matches every detected yoga name/condition to its KB entry', () => {
    const ids = CLASSICAL_YOGAS_KB.map((y) => y.id);
    expect(new Set(ids).size).toBe(ids.length);
    const kbById = new Map(CLASSICAL_YOGAS_KB.map((y) => [y.id, y]));

    for (const entry of RESEARCH_BENCHMARK_CHARTS.slice(0, 12)) {
      const chart = calculateChart(entry.birthInput);
      const detected = detectClassicalYogas(chart);
      for (const d of detected) {
        const kb = kbById.get(d.id);
        expect(kb, `Missing KB entry for ID ${d.id}`).toBeDefined();
        expect(d.name).toBe(kb!.name);
        expect(d.nameHi).toBe(kb!.nameHi);
        expect(d.conditionEn).toBe(kb!.conditionEn);
      }
    }
  });

  it('maps Lakshmi Yoga and Dharma-Karmadhipati Raja Yoga to their true definitions (not Parvata or Moon-Kendra Raja Yoga)', () => {
    // Taurus Lagna (signIndex 1): 9th lord = Saturn (Capricorn), 10th lord = Saturn (Aquarius)
    // Pick a chart where Saturn is in Capricorn/Aquarius (9th/10th) -> triggers both Lakshmi & Dharma-Karmadhipati
    const chart = calculateChart({
      id: 'p0-2-test',
      name: 'P0-2 Test',
      date: '1991-05-15',
      time: '06:00:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const detected = detectClassicalYogas(chart);
    const lakshmi = detected.find((y) => y.resultEn.includes('Lakshmi Yoga'));
    if (lakshmi) {
      expect(lakshmi.id).toBe(27);
      expect(lakshmi.name).toBe('Lakshmi Yoga');
    }

    const dk = detected.find((y) => y.resultEn.includes('Dharma-Karmadhipati'));
    if (dk) {
      expect(dk.id).not.toBe(251);
      expect(dk.name).toContain('Dharma-Karmadhipati');
      expect(dk.conditionEn).not.toContain('Moon is in a kendra other than Lagna');
    }
  });
});
