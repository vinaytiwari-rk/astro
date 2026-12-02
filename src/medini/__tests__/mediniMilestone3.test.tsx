import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { computeNavVarshCabinet } from '../classical/navVarshCabinetEngine';
import {
  computeMediniMeteorologyReport,
  computeRohiniVasa,
  lookupWinterToMonsoonMirrorDate,
  NINE_MEGHAS,
  ROHINI_AVARODHAKA_DAYS,
  TWELVE_NAGAS,
} from '../classical/mediniMeteorologyEngine';
import {
  classifySankrantiMuhurti,
  evaluateArghaAndTejiMandi,
  NAKSHATRA_28_COMMODITIES,
  PLANET_COMMODITY_BASKETS,
} from '../classical/mediniArghaTejiMandiEngine';
import {
  buildComparativeResearchSummary,
  parseIcaoAviationCsv,
  parseIcaoAviationInputAuto,
  parseImdInputAuto,
  parseImdRainfallCsv,
  parseRbiMospiCsv,
  parseRbiMospiInputAuto,
  SAMPLE_ICAO_AVIATION_CSV,
  SAMPLE_IMD_CYCLONE_JSON,
  SAMPLE_IMD_RAINFALL_CSV,
  SAMPLE_RBI_MOSPI_CSV,
} from '../intelligence/indiaOfficialConnectors';
import { MediniGlobalMonitorView } from '../pages/MediniGlobalMonitorView';
import { MediniWeatherAgriComparisonView } from '../pages/MediniWeatherAgriComparisonView';
import { MediniEconomyComparisonView } from '../pages/MediniEconomyComparisonView';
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

describe('AV Medini Milestone 3 — Future Point Mediniya Jyotish & Official India Data Importers', () => {
  beforeEach(() => {
    installInMemoryStorage();
  });

  it('computes Saka 1924 (2002 CE) Samvarta Megha & Takshaka Naga and full Meteorology (Stambhas, Rohini Vasa, Sapta Nadi)', () => {
    expect(NINE_MEGHAS).toHaveLength(9);
    expect(TWELVE_NAGAS).toHaveLength(12);
    expect(ROHINI_AVARODHAKA_DAYS).toHaveLength(13);

    // Verify Ch. 2 Textbook formula benchmark: Year 2002 (Saka 1924) -> Megha = Samvarta (2), Naga = Takshaka (6)
    const met2002 = computeMediniMeteorologyReport({
      year: 2002,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(met2002.sakaYear).toBe(1924);
    expect(met2002.megha.nameEn).toBe('Samvarta');
    expect(met2002.naga.nameEn).toBe('Takshaka');
    expect(met2002.stambhas).toHaveLength(4);
    expect(met2002.saptaNadiAtArdra).toHaveLength(7);

    // Rohini Vasa textbook example: Mesha in Ashwini -> Krittika(2)/Rohini(3) land on Tata (Coast)
    expect(computeRohiniVasa('Ashwini').vasaLocation).toBe('Tata (Coast)');

    // Ch. 6 Winter-to-Monsoon 6-month mirror lookup
    const mirror = lookupWinterToMonsoonMirrorDate('2025-12-12');
    expect(mirror.validWindow).toBe(true);
    expect(mirror.monsoonEchoDateIso.startsWith('2026-06-')).toBe(true);
  });

  it('computes Argha-Kanda Sasya Jataka, 15/30/45 Muhurti Sankranti & Velocity-Aware Sarvatobhadra Teji-Mandi', () => {
    expect(Object.keys(NAKSHATRA_28_COMMODITIES)).toHaveLength(28);
    expect(PLANET_COMMODITY_BASKETS.Saturn.en).toContain('Iron');

    expect(classifySankrantiMuhurti('Mesha', '14-04-2026', 'Ardra').muhurtiClass).toBe('15_muhurti_teji');
    expect(classifySankrantiMuhurti('Mesha', '14-04-2026', 'Rohini').muhurtiClass).toBe('45_muhurti_mandi_rain');

    const argha = evaluateArghaAndTejiMandi({
      year: 2026,
      targetUtcMs: Date.UTC(2026, 3, 14, 12, 0, 0),
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(argha.sharadSasya.sunSignName).toBe('Taurus');
    expect(argha.grishmaSasya.sunSignName).toBe('Scorpio');
    expect(argha.sbcCommoditySignals.length).toBeGreaterThan(0);

    // Future Point Akashiya Council alignment check
    const akashiya = computeNavVarshCabinet({
      year: 2026,
      tradition: 'future_point_akashiya',
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(akashiya.cabinet.find((c) => c.roleId === 'dhanesh')?.determiningAnchorEn).toContain('Kanya');
    expect(akashiya.cabinet.find((c) => c.roleId === 'nirasesh')?.determiningAnchorEn).toContain('Makara');
  });

  it('parses official IMD Rainfall, Cyclone JSON, RBI/MOSPI Macro & ICAO Aviation CSV/JSON bulletins cleanly', () => {
    const imd = parseImdRainfallCsv(SAMPLE_IMD_RAINFALL_CSV);
    expect(imd.indicators).toHaveLength(3);
    expect(imd.indicators[0].providerId).toBe('imd_india');
    expect(imd.events.length).toBe(1); // Marathwada +23.8% triggers flood/excess rain event
    expect(imd.events[0].verificationLevel).toBe('level_3_officially_confirmed');

    const imdJson = parseImdInputAuto(SAMPLE_IMD_CYCLONE_JSON);
    expect(imdJson.events).toHaveLength(1);
    expect(imdJson.events[0].title).toContain('Cyclone Dana');
    expect(imdJson.indicators).toHaveLength(1);
    expect(imdJson.indicators[0].indicatorName).toContain('Saurashtra');

    const rbi = parseRbiMospiCsv(SAMPLE_RBI_MOSPI_CSV);
    expect(rbi.indicators).toHaveLength(3);
    expect(rbi.indicators[0].indicatorCode).toBe('RBI_CPI_COMBINED');

    const rbiJson = parseRbiMospiInputAuto(JSON.stringify([{ series_code: 'MOSPI_CPI_RURAL', value: 5.1, year: 2025 }]));
    expect(rbiJson.indicators).toHaveLength(1);

    const icao = parseIcaoAviationCsv(SAMPLE_ICAO_AVIATION_CSV);
    expect(icao.events).toHaveLength(2);
    expect(icao.events[0].domain).toBe('air_accidents');
    expect(icao.events[0].verificationLevel).toBe('level_3_officially_confirmed');

    const icaoJson = parseIcaoAviationInputAuto(JSON.stringify([{ date_utc: '2025-06-01T10:00:00Z', title: 'DGCA Runway Event', country_id: 'IN' }]));
    expect(icaoJson.events).toHaveLength(1);
    expect(icaoJson.events[0].countryId).toBe('IN');

    const summary = buildComparativeResearchSummary([...imd.events, ...icao.events], [...imd.indicators, ...rbi.indicators]);
    expect(summary.totalStoredEvents).toBe(3);
    expect(summary.officialLevel3Events).toBe(3);
    expect(summary.indiaEventsCount).toBe(2);
    expect(summary.indiaOfficialIndicatorsCount).toBe(6);
  });

  it('renders enhanced Weather view cleanly with Meteorology & IMD CSV/JSON Importer', () => {
    const weatherHtml = renderToStaticMarkup(<MediniWeatherAgriComparisonView settings={SETTINGS} isHi={false} />);
    expect(weatherHtml).toContain('9 Megha, 12 Naga, 4 Samvat Stambha');
    expect(weatherHtml).toContain('Official IMD Subdivision Rainfall CSV Importer');
    expect(weatherHtml).toContain('Import Official IMD CSV / JSON');

    const monitorHtml = renderToStaticMarkup(<MediniGlobalMonitorView settings={SETTINGS} isHi={false} />);
    expect(monitorHtml).toContain('Live / Offline Comparative Research Summary');
  }, 15000);

  it('renders enhanced Economy view cleanly with Sasya Jataka, Teji-Mandi & RBI Importer', () => {
    const econHtml = renderToStaticMarkup(<MediniEconomyComparisonView settings={SETTINGS} isHi={false} />);
    expect(econHtml).toContain('Sharad &amp; Grishma Sasya Jataka');
    expect(econHtml).toContain('Official RBI DBIE &amp; MOSPI Macro CSV Importer');
  }, 15000);
});
