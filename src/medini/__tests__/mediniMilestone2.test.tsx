import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { MEDINI_MENUS, MediniApp } from '../MediniApp';
import {
  computeNavVarshCabinet,
  findSunSiderealDegreeUtcMs,
  PANCHANGA_TRADITIONS,
} from '../classical/navVarshCabinetEngine';
import {
  computeKoormaFullReport,
  computeSudarshanaDashaReport,
  KOORMA_GEO_ANCHORS,
} from '../classical/koormaAndSudarshanaEngine';
import {
  computeNationalVimshottariTimeline,
  evaluateOathOrInaugurationChart,
  OATH_INAUGURATION_PRESETS,
} from '../classical/oathAndInaugurationEngine';
import { analyzeVerifiedEventAstrology } from '../intelligence/adaptiveMonitoringScheduler';
import { normalizeGdeltPayloadToGlobalEvents } from '../intelligence/globalEventConnectors';
import { MediniKoormaSudarshanaView } from '../pages/MediniKoormaSudarshanaView';
import { MediniNavVarshView } from '../pages/MediniNavVarshView';
import { MediniOathInaugurationView } from '../pages/MediniOathInaugurationView';
import type { MediniSettings } from '../types';

function installInMemoryStorage(): void {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.has(k) ? store.get(k)! : null;
    },
    key(i: number) {
      return Array.from(store.keys())[i] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage, location: { hash: '' } },
    configurable: true,
    writable: true,
  });
}

const SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('AV Medini Milestone 2 — Hindu Nav Varsh 11-Adhikari, Koorma Chakra, SC Dasha & Oath Charts', () => {
  beforeEach(() => {
    installInMemoryStorage();
  });

  it('computes all 11 Hindu Nav Varsh Adhikaris and exact Ardra Pravesha across Panchanga traditions', () => {
    expect(PANCHANGA_TRADITIONS).toHaveLength(5);
    const ardraMs = findSunSiderealDegreeUtcMs(2026, 66 + 40 / 60, 'lahiri');
    const ardraDate = new Date(ardraMs).toISOString();
    expect(ardraDate.startsWith('2026-06-2')).toBe(true); // Sun reaches Ardra (~66.67° Lahiri) around June 21–22

    const report = computeNavVarshCabinet({
      year: 2026,
      tradition: 'drik_siddhanta',
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });

    expect(report.cabinet).toHaveLength(11);
    const roleIds = report.cabinet.map((c) => c.roleId);
    expect(roleIds).toEqual([
      'raja',
      'mantri',
      'senadhipati',
      'sasyesh',
      'dhanyesh',
      'meghesh',
      'rasesh',
      'nirasesh',
      'phalesh',
      'dhanesh',
      'samvatsara_devata',
    ]);
    expect(report.beneficCount + report.maleficCount).toBe(10);
    expect(report.domainSummaries).toHaveLength(3);
  });

  it('computes Brihat Samhita Static Koorma (Krittika Center), Rudrayamala Static, Dynamic PVNR Koorma, D30/D40/D60, and Sudarshana Dasha', () => {
    const indiaAnchor = KOORMA_GEO_ANCHORS.find((a) => a.id === 'india_center')!;
    expect(indiaAnchor.latitude).toBeCloseTo(23.525, 2);

    const staticKoorma = computeKoormaFullReport({
      mode: 'varahamihira_static',
      year: 2026,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: indiaAnchor.latitude,
      longitude: indiaAnchor.longitude,
      timezone: indiaAnchor.timezone,
      offsetMinutes: indiaAnchor.offsetMinutes,
      anchorLabelEn: indiaAnchor.labelEn,
    });

    expect(staticKoorma.zones).toHaveLength(9);
    const centerZone = staticKoorma.zones.find((z) => z.direction === 'center')!;
    expect(centerZone.nakshatraNames).toEqual(['Krittika', 'Rohini', 'Mrigashira']);
    const eastZone = staticKoorma.zones.find((z) => z.direction === 'east')!;
    expect(eastZone.nakshatraNames).toEqual(['Ardra', 'Punarvasu', 'Pushya']);
    expect(staticKoorma.vargas.map((v) => v.varga)).toEqual(['D1', 'D9', 'D30', 'D40', 'D60']);

    const dynamicKoorma = computeKoormaFullReport({
      mode: 'dynamic_pvnr_lunar_ny',
      year: 2026,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: 0.1508,
      longitude: 37.3084,
      timezone: 'Africa/Nairobi',
      offsetMinutes: 180,
      anchorLabelEn: 'World Geo Centre — Mt. Meru, Kenya',
    });
    const dynEast = dynamicKoorma.zones.find((z) => z.direction === 'east')!;
    expect(dynEast.nakshatraNames[0]).toBe(dynamicKoorma.lagnaNakshatraName);

    const scDasha = computeSudarshanaDashaReport({
      foundationUtcIso: '1947-08-14T18:30:00Z',
      targetYear: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    expect(scDasha.houseSignals).toHaveLength(12);
    expect(scDasha.runningAgeYear).toBe(80);
    expect(scDasha.activeAnnualHouse).toBe(((80 - 1) % 12) + 1);
  });

  it('evaluates Oath Ceremonies, National Vimshottari Timeline & Accident Panchanga/Tatva Audits cleanly', () => {
    expect(OATH_INAUGURATION_PRESETS.length).toBeGreaterThanOrEqual(5);
    const oath = evaluateOathOrInaugurationChart({
      eventDateIso: '2024-06-09',
      localTimeHms: '19:15:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      nationalFoundationUtcIso: '1947-08-14T18:30:00Z',
    });

    expect(oath.houseEvaluations).toHaveLength(6);
    expect(oath.nationalOverlaySummaryEn).toContain('National Chart Lagna');
    expect(oath.disclaimerEn).toContain('constitutional processes');

    const vim = computeNationalVimshottariTimeline({
      foundationUtcIso: '1947-08-14T18:30:00Z',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      referenceYear: 2026,
    });
    expect(vim.periods).toHaveLength(9);
    expect(vim.activeMahadasha).not.toBeNull();

    // Sendai 2011-03-11 earthquake / tsunami Panchanga indicator check (Saturn in Hasta!)
    const sendaiEv = normalizeGdeltPayloadToGlobalEvents(
      {
        articles: [
          {
            title: 'Sendai aircraft emergency landing after coastal tremor',
            seendate: '20110311T054600Z',
            domain: 'wire.example',
            sourcecountry: 'Japan',
          },
        ],
      },
      '2011-03-11T05:50:00Z'
    )[0];
    const audited = analyzeVerifiedEventAstrology(sendaiEv, {
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      allowDevelopingExperimental: true,
    });
    const combinedNotes = audited.astrologySummary?.ruleNotes.join(' | ') || '';
    expect(combinedNotes).toContain('Hasta');
    expect(combinedNotes).toContain('Vayu-Tatva');
  });

  it('renders NavVarsh, KoormaSudarshana, OathInauguration views and wired MediniApp cleanly', () => {
    const navHtml = renderToStaticMarkup(<MediniNavVarshView settings={SETTINGS} isHi={false} />);
    expect(navHtml).toContain('11-Adhikari');
    expect(navHtml).toContain('Ardra Pravesha');

    const koormaHtml = renderToStaticMarkup(<MediniKoormaSudarshanaView settings={SETTINGS} isHi={false} />);
    expect(koormaHtml).toContain('Koorma Chakra');
    expect(koormaHtml).toContain('Parashara Sudarshana Chakra Dasha');
    expect(koormaHtml).toContain('D60 Shashtiamsa');

    const oathHtml = renderToStaticMarkup(<MediniOathInaugurationView settings={SETTINGS} isHi={false} />);
    expect(oathHtml).toContain('Oath Ceremony');
    expect(oathHtml).toContain('Vimshottari Mahadasha Cycle');

    expect(MEDINI_MENUS.some((m) => m.id === 'koorma-sudarshana')).toBe(true);
    const appHtml = renderToStaticMarkup(
      <LanguageProvider>
        <MediniApp theme="light" onToggleTheme={() => {}} onSwitchMode={() => {}} />
      </LanguageProvider>
    );
    expect(appHtml).toContain('Koorma Chakra &amp; SC Dasha');
  });
});
