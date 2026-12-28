import { describe, expect, it } from 'vitest';
import {
  buildAiChartExportText,
  buildTransitIcal,
  computeCompositeMidpoints,
  computeDavisonMidpointDetails,
  computeDispositorTree,
  computeFixedStarsAndLilith,
  computeUpcomingEclipses,
  computeVoidOfCourseMoon,
  findNextPlanetaryReturn,
} from '../astroSeekSuite';
import { calculateChart } from '../calculator';
import type { BirthInput } from '../types';

const CHART_A: BirthInput = {
  id: 'a',
  name: 'Aashish',
  city: 'Bhopal',
  date: '1989-08-23',
  time: '00:15',
  latitude: 23.2599,
  longitude: 77.4126,
  timezone: 'Asia/Kolkata',
};

const CHART_B: BirthInput = {
  id: 'b',
  name: 'Partner',
  city: 'Delhi',
  date: '1992-05-14',
  time: '14:30',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('Astro-Seek Pro Utility Suite', () => {
  const cA = calculateChart(CHART_A);
  const cB = calculateChart(CHART_B);

  it('builds AI text export and valid RFC 5545 iCal (.ics)', () => {
    const txt = buildAiChartExportText(cA);
    expect(txt).toContain('AV Astro Vibe');
    expect(txt).toContain('D1 Planetary Positions');
    expect(txt).toContain('D9 (Navamsha) Positions');

    const ics = buildTransitIcal(cA, 2027);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('computes Dispositor Tree for all 7 planets', () => {
    const tree = computeDispositorTree(cA);
    expect(tree.nodes).toHaveLength(7);
    for (const n of tree.nodes) {
      expect(n.chain.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('computes Composite midpoints, Davison details & planetary returns', () => {
    const comp = computeCompositeMidpoints(cA, cB);
    expect(comp).toHaveLength(10);
    const dav = computeDavisonMidpointDetails(cA, cB);
    expect(Number.isFinite(dav.latitude)).toBe(true);

    const lr = findNextPlanetaryReturn(cA, 'Moon', Date.parse('2027-01-01T00:00:00Z'));
    expect(lr).not.toBeNull();
    expect(lr!.planet).toBe('Moon');
  });

  it('computes Void-of-Course Moon, Upcoming Eclipses & Lilith/16 Fixed Stars', () => {
    const voc = computeVoidOfCourseMoon(cA, Date.parse('2027-01-01T00:00:00Z'));
    expect(typeof voc.isVoidOfCourse).toBe('boolean');
    expect(voc.moonSignName.length).toBeGreaterThan(0);

    const eclipses = computeUpcomingEclipses(cA, Date.parse('2027-01-01T00:00:00Z'), 4);
    expect(eclipses.length).toBeGreaterThanOrEqual(4);
    expect(eclipses.some((e) => e.type === 'Solar')).toBe(true);
    expect(eclipses.some((e) => e.type === 'Lunar')).toBe(true);

    const stars = computeFixedStarsAndLilith(cA);
    expect(stars.stars).toHaveLength(16);
    expect(stars.lilithHouse).toBeGreaterThanOrEqual(1);
    expect(stars.lilithHouse).toBeLessThanOrEqual(12);
  });
});
