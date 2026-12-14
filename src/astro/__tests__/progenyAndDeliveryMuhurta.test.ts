import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { calculateChart } from '../calculator';
import {
  computeConceptionMuhurta,
  computeDeliveryMuhurta,
} from '../progenyAndDeliveryMuhurta';

const husbandChart = calculateChart(
  {
    id: 'husb-1',
    name: 'Husband',
    gender: 'male',
    date: '1990-05-15',
    time: '09:30:00',
    timezone: 'Asia/Kolkata',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
  },
  DEFAULT_SETTINGS,
);

const wifeChart = calculateChart(
  {
    id: 'wife-1',
    name: 'Wife',
    gender: 'female',
    date: '1992-11-22',
    time: '16:45:00',
    timezone: 'Asia/Kolkata',
    city: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
  },
  DEFAULT_SETTINGS,
);

describe('Conception (Garbhadhana) & Baby Delivery Muhurta Engine', () => {
  it('computes Conception Muhurta windows for any, boy, and girl preferences using both or single parent chart', () => {
    const anyRes = computeConceptionMuhurta(husbandChart, wifeChart, 'any', '2026-12-14', 45);
    expect(anyRes.beejaSphutaSign).toBeTruthy();
    expect(anyRes.kshetraSphutaSign).toBeTruthy();
    expect(anyRes.windows.length).toBeGreaterThan(0);

    const boyRes = computeConceptionMuhurta(husbandChart, null, 'boy', '2026-12-14', 45);
    expect(boyRes.beejaSphutaSign).toBeTruthy();
    expect(boyRes.kshetraSphutaSign).toBeNull();
    expect(boyRes.windows.length).toBeGreaterThan(0);

    const girlRes = computeConceptionMuhurta(null, wifeChart, 'girl', '2026-12-14', 45);
    expect(girlRes.beejaSphutaSign).toBeNull();
    expect(girlRes.kshetraSphutaSign).toBeTruthy();
    expect(girlRes.windows.length).toBeGreaterThan(0);
  });

  it('computes Baby Delivery Muhurta for Month 7, 8, and 9 using father, mother, or both charts', () => {
    const m9 = computeDeliveryMuhurta(husbandChart, wifeChart, 9, '2026-12-14');
    expect(m9.pregnancyMonth).toBe(9);
    expect(m9.windows.length).toBeGreaterThan(0);
    expect(m9.windows[0].infantLagna).toBeTruthy();
    expect(m9.windows[0].infantMoonSign).toBeTruthy();

    const m8MotherOnly = computeDeliveryMuhurta(null, wifeChart, 8, '2026-12-14');
    expect(m8MotherOnly.pregnancyMonth).toBe(8);
    expect(m8MotherOnly.windows.length).toBeGreaterThan(0);

    const m7FatherOnly = computeDeliveryMuhurta(husbandChart, null, 7, '2026-12-14');
    expect(m7FatherOnly.pregnancyMonth).toBe(7);
    expect(m7FatherOnly.windows.length).toBeGreaterThan(0);
  });
});
