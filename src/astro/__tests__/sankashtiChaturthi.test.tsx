import * as Astronomy from 'astronomy-engine';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OnlineJyotishFestivalsView } from '../../components/onlinejyotish/OnlineJyotishFestivalsView';
import { LanguageProvider } from '../../i18n/LanguageContext';
import * as ephemeris from '../ephemeris';
import { computeSunriseSunsetForLocalDay } from '../ephemeris';
import { computeAnnualHinduCalendar } from '../panchangExtra';
import { formatLocalTimeFromUtc, normalizeDeg } from '../time';

function tithiAtUtcMs(utcMs: number): number {
  const t = new Date(utcMs);
  const sunLon = Astronomy.SunPosition(t).elon;
  const moonLon = Astronomy.EclipticGeoMoon(t).lon;
  const diff = normalizeDeg(moonLon - sunLon);
  return Math.floor(diff / 12) + 1; // 1..30 (19 = Krishna Chaturthi)
}

describe('P3-02: Monthly Sankashti Chaturthi Festival Events', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const events2026In = computeAnnualHinduCalendar(2026, 'lahiri', 330, 28.6139, 77.209);
  const sankashti2026In = events2026In.filter((e) => e.category === 'sankashti');

  it('1. generates monthly Sankashti Chaturthi events for the full year (12-13 in an Adhik Maas year)', () => {
    expect(sankashti2026In.length).toBeGreaterThanOrEqual(12);
    expect(sankashti2026In.length).toBeLessThanOrEqual(13);
    for (const ev of sankashti2026In) {
      expect(ev.date).toMatch(/^2026-\d{2}-\d{2}$/);
    }
  });

  it('2 & 3 & 4 & 5. selects the exact local calendar date where Krishna Chaturthi (Tithi 19) prevails at moonrise', () => {
    let checkedBeforeOrAfterTransitions = 0;
    for (const ev of sankashti2026In) {
      const [yr, mo, dy] = ev.date.split('-').map((n) => parseInt(n, 10));
      const noonUtc = Date.UTC(yr, mo - 1, dy, 12, 0, 0) - 330 * 60_000;
      const st = computeSunriseSunsetForLocalDay(noonUtc, 330, 28.6139, 77.209);
      expect(st.moonriseMs).not.toBeNull();
      const mrMs = st.moonriseMs!;
      const expectedMrStr = formatLocalTimeFromUtc(mrMs, 330, false);
      expect(ev.tithiNoteEn).toContain(`Moonrise ${expectedMrStr}`);

      const tithiAtMr = tithiAtUtcMs(mrMs);
      expect(tithiAtMr).toBe(19);

      // Verify transition behavior: either previous day's moonrise was before Chaturthi (< 19)
      // or next day's moonrise is after Chaturthi (> 19)
      const prevSt = computeSunriseSunsetForLocalDay(noonUtc - 86_400_000, 330, 28.6139, 77.209);
      const nextSt = computeSunriseSunsetForLocalDay(noonUtc + 86_400_000, 330, 28.6139, 77.209);
      if (prevSt.moonriseMs && nextSt.moonriseMs) {
        const prevTithi = tithiAtUtcMs(prevSt.moonriseMs);
        const nextTithi = tithiAtUtcMs(nextSt.moonriseMs);
        expect(prevTithi !== 19 || nextTithi !== 19).toBe(true);
        checkedBeforeOrAfterTransitions++;
      }
    }
    expect(checkedBeforeOrAfterTransitions).toBeGreaterThanOrEqual(10);
  });

  it('6. adjusts Sankashti Chaturthi dates and moonrise timings for timezone and location differences (IN vs US vs AU)', () => {
    const eventsUs = computeAnnualHinduCalendar(2026, 'lahiri', -300, 40.7128, -74.006);
    const eventsAu = computeAnnualHinduCalendar(2026, 'lahiri', 600, -33.8688, 151.2093);
    const sankashtiUs = eventsUs.filter((e) => e.category === 'sankashti');
    const sankashtiAu = eventsAu.filter((e) => e.category === 'sankashti');

    expect(sankashtiUs.length).toBeGreaterThanOrEqual(12);
    expect(sankashtiAu.length).toBeGreaterThanOrEqual(12);

    // At least one date or moonrise time must differ between New Delhi (IST +05:30) and New York (EST -05:00)
    const pairsDiffer = sankashti2026In.some((inEv, idx) => {
      const usEv = sankashtiUs[idx];
      return !usEv || inEv.date !== usEv.date || inEv.tithiNoteEn !== usEv.tithiNoteEn;
    });
    expect(pairsDiffer).toBe(true);
  });

  it('7. prevents duplicate Sankashti Chaturthi dates within the year', () => {
    const dates = sankashti2026In.map((e) => e.date);
    expect(new Set(dates).size).toBe(dates.length);
  });

  it('8. handles Adhik Maas (2026 Adhika Jyeshtha) cleanly', () => {
    const adhikSankashti = sankashti2026In.filter((e) => e.nameEn.includes('Adhika'));
    expect(adhikSankashti.length).toBe(1);
    expect(adhikSankashti[0].nameHi).toContain('अधिक');
    expect(adhikSankashti[0].nameHi).toContain('संकष्टी चतुर्थी');
  });

  it('9 & 10. renders bilingual English/Hindi names, moonrise, tithi end time, and Sankashti filter in OnlineJyotishFestivalsView', () => {
    for (const ev of sankashti2026In) {
      expect(ev.nameEn).toContain('Sankashti Chaturthi');
      expect(ev.nameHi).toContain('संकष्टी चतुर्थी');
      expect(ev.tithiNoteEn).toMatch(/Krishna 4 · Moonrise \d{2}:\d{2} · ends/);
      expect(ev.tithiNoteHi).toMatch(/कृष्ण चतुर्थी · चंद्रोदय \d{2}:\d{2} · समाप्त/);
    }

    const html = renderToString(
      <LanguageProvider>
        <OnlineJyotishFestivalsView onNavigate={() => {}} />
      </LanguageProvider>
    );
    expect(html).toContain('Sankashti');
    expect(html).toContain('Sankashti Chaturthi');
    expect(html).toContain('SANKASHTI');
    expect(html).toContain('representative city');
    expect(html).toContain('not DST-adjusted');
  });

  it('11. handles null / missing moonrise data without crashing or fabricating a moonrise time', () => {
    vi.spyOn(ephemeris, 'computeSunriseSunsetForLocalDay').mockImplementation((utcMs, offsetMin) => {
      const localDate = new Date(utcMs + offsetMin * 60_000);
      const midUtc =
        Date.UTC(localDate.getUTCFullYear(), localDate.getUTCMonth(), localDate.getUTCDate()) -
        offsetMin * 60_000;
      return {
        sunriseMs: midUtc + 6 * 3600_000,
        sunsetMs: midUtc + 18 * 3600_000,
        vedicSunriseMs: midUtc + 6 * 3600_000,
        vedicSunsetMs: midUtc + 18 * 3600_000,
        nextSunriseMs: midUtc + 30 * 3600_000,
        moonriseMs: null,
        moonsetMs: null,
      };
    });

    const events = computeAnnualHinduCalendar(2026, 'lahiri', 330, 28.6139, 77.209);
    const sankashti = events.filter((e) => e.category === 'sankashti');
    expect(sankashti.length).toBeGreaterThanOrEqual(12);
    for (const ev of sankashti) {
      expect(ev.date).toMatch(/^2026-\d{2}-\d{2}$/);
      expect(ev.tithiNoteEn).toContain('Moonrise unavailable (evening fallback)');
      expect(ev.tithiNoteHi).toContain('चंद्रोदय अनुपलब्ध (सायं विकल्प)');
    }
  });

  it('12. handles high-latitude edge cases (Svalbard 78.22°N) cleanly', () => {
    const polarEvents = computeAnnualHinduCalendar(2026, 'lahiri', 60, 78.2232, 15.6267);
    const polarSankashti = polarEvents.filter((e) => e.category === 'sankashti');
    expect(polarSankashti.length).toBeGreaterThanOrEqual(12);
    for (const ev of polarSankashti) {
      expect(ev.date).toMatch(/^2026-\d{2}-\d{2}$/);
      expect(ev.tithiNoteEn.length).toBeGreaterThan(10);
    }
  });

  it('13. reflects DST offset boundary differences (EST UTC-5 vs EDT UTC-4) and preserves Pradosham/Ekadashi', () => {
    const nyEst = computeAnnualHinduCalendar(2026, 'lahiri', -300, 40.7128, -74.006);
    const nyEdt = computeAnnualHinduCalendar(2026, 'lahiri', -240, 40.7128, -74.006);

    const estSankashti = nyEst.filter((e) => e.category === 'sankashti');
    const edtSankashti = nyEdt.filter((e) => e.category === 'sankashti');
    expect(estSankashti.length).toBeGreaterThanOrEqual(12);
    expect(edtSankashti.length).toBeGreaterThanOrEqual(12);
    expect(
      estSankashti.some((ev, i) => ev.date !== edtSankashti[i]?.date || ev.tithiNoteEn !== edtSankashti[i]?.tithiNoteEn)
    ).toBe(true);

    // Existing Pradosham and Ekadashi counts remain preserved
    expect(events2026In.filter((e) => e.category === 'ekadashi').length).toBeGreaterThanOrEqual(24);
    expect(events2026In.filter((e) => e.category === 'pradosham').length).toBeGreaterThanOrEqual(24);
  });
});
