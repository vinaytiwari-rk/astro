import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import {
  evaluate1001ParasharaYogas,
  getAll1001ParasharaYogas,
  search1001ParasharaYogas,
} from '../predictions/parashara1001YogasEngine';

describe('Parashara 1001 Yogas Engine', () => {
  it('loads all 1001 classical yogas from PL7 dataset', () => {
    const all = getAll1001ParasharaYogas();
    expect(all.length).toBe(1001);
    expect(all[0].name).toBe('Ashraya Rajju Yoga');
    expect(all[1000].name).toBe('Jatakacinha Yoga');
  });

  it('searches yogas by name and keyword', () => {
    const rajaMatches = search1001ParasharaYogas('Rajju');
    expect(rajaMatches.length).toBeGreaterThan(0);
    expect(rajaMatches[0].name).toContain('Rajju');

    const gajakesari = search1001ParasharaYogas('Gajakesari');
    expect(gajakesari.length).toBeGreaterThanOrEqual(1);
  });

  it('evaluates active yogas for a test birth chart', () => {
    const chart = calculateChart({
      id: 'test_1',
      name: 'Test Chart',
      gender: 'male',
      date: '30-07-1989',
      time: '01:47:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const res = evaluate1001ParasharaYogas(chart);
    expect(res.allYogas.length).toBe(1001);
    expect(res.totalActive).toBeGreaterThan(0);
    expect(res.activeYogas.length).toBe(res.totalActive);
  });
});
