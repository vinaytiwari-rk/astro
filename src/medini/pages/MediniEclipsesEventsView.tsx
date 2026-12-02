import React, { useMemo, useState } from 'react';
import { Compass, Sun } from 'lucide-react';
import { formatDateDmy, getLocalTodayIso, resolveUtcFromBirth } from '../../astro/time';
import {
  computeConjunctionsAndWarsForYear,
  computeMediniEclipsesForYear,
  computeMediniPlanetaryRiseSet,
} from '../astronomy/mediniCalculationEngine';
import { MediniChartConsole } from '../components/MediniChartConsole';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { CountryChartCandidate, MediniSettings } from '../types';

interface MediniEclipsesEventsViewProps {
  settings: MediniSettings;
  customCharts: CountryChartCandidate[];
  isHi: boolean;
}

export const MediniEclipsesEventsView: React.FC<MediniEclipsesEventsViewProps> = ({
  settings,
  customCharts,
  isHi,
}) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [riseDateIso, setRiseDateIso] = useState<string>(() => getLocalTodayIso());

  const country =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const offsetMinutes = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;

  const eclipses = useMemo(
    () =>
      computeMediniEclipsesForYear({
        year,
        latitude: country.latitude,
        longitude: country.longitude,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        offsetMinutes,
      }),
    [year, country, settings.ayanamsa, settings.nodeMode, offsetMinutes]
  );

  const { conjunctions, wars } = useMemo(
    () =>
      computeConjunctionsAndWarsForYear({
        year,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        offsetMinutes,
        maxThresholdDeg: 2.5,
      }),
    [year, settings.ayanamsa, settings.nodeMode, offsetMinutes]
  );

  const riseSetList = useMemo(
    () =>
      computeMediniPlanetaryRiseSet({
        dateIso: riseDateIso,
        latitude: country.latitude,
        longitude: country.longitude,
        timezone: country.primaryTimezone,
      }),
    [riseDateIso, country]
  );

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="av-medini-workspace-badge">
              <Sun size={14} />
              <span>{isHi ? 'ग्रहण, ग्रह युद्ध एवं उदय-अस्त विश्लेषण' : 'ECLIPSES, GRAHA YUDDHA & PLANETARY EVENTS'}</span>
            </div>
            <h1 className="av-medini-workspace-title" style={{ marginTop: '6px' }}>
              {isHi
                ? `${year} खगोलीय घटनाएं (${country.nameHi} निर्देशांक)`
                : `Celestial Events ${year} (${country.capitalCity}, ${country.nameEn})`}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '12px', fontWeight: 700 }}>
              {isHi ? 'वर्ष:' : 'Year:'}{' '}
              <input
                type="number"
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || 2026)}
                className="av-medini-input"
                style={{ width: '90px' }}
              />
            </label>
          </div>
        </div>

        {/* Eclipses */}
        <div>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            {isHi ? `सूर्य व चंद्र ग्रहण (${eclipses.length})` : `Solar & Lunar Eclipses (${eclipses.length})`}
          </strong>
          <div className="av-medini-status-grid">
            {eclipses.map((ec) => (
              <div key={ec.eclipseId} className="av-medini-info-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <strong>{ec.kind === 'solar_eclipse' ? (isHi ? 'सूर्य ग्रहण' : 'Solar Eclipse') : isHi ? 'चंद्र ग्रहण' : 'Lunar Eclipse'}</strong>
                  <span className="av-medini-pill is-static">{ec.eclipseClass}</span>
                </div>
                <p><strong>{ec.localDateDmy}</strong> · {ec.localTimeHms} ({country.primaryTimezone})</p>
                <p>UTC: {ec.peakUtcIso}</p>
                <p>{isHi ? 'राशि व नक्षत्र:' : 'Sign / Nakshatra:'} {ec.signName} · {ec.nakshatraName}</p>
                <p style={{ color: ec.locallyVisibleForCoords ? '#059669' : 'var(--text-muted)', fontWeight: 600 }}>
                  {ec.localVisibilityNote}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Classical Graha Yuddha & Conjunctions */}
        <div>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            {isHi
              ? `ग्रह युद्ध (<1°) एवं घनिष्ठ युति (${wars.length} युद्ध · ${conjunctions.length} युति)`
              : `Classical Graha Yuddha (<1°) & Close Conjunctions (${wars.length} Wars · ${conjunctions.length} Conjunctions)`}
          </strong>
          <div className="av-medini-status-grid">
            {wars.map((w) => (
              <div key={w.eventId} className="av-medini-info-box" style={{ borderLeft: '4px solid #dc2626' }}>
                <strong>GRAHA YUDDHA: {w.planetA} vs {w.planetB}</strong>
                <p>{w.peakLocalDateDmy} {w.peakLocalTimeHms} · Sep {w.angularSeparationDeg}°</p>
                <p>{w.signName} ({w.nakshatraName})</p>
                <p>{isHi ? w.classicalVictorNoteHi : w.classicalVictorNoteEn}</p>
              </div>
            ))}
            {conjunctions.map((c) => (
              <div key={c.conjunctionId} className="av-medini-info-box">
                <strong>Conjunction: {c.planetA} + {c.planetB}</strong>
                <p>{c.localDateDmy} {c.localTimeHms} · Min Sep {c.minSeparationDeg}°</p>
                <p>{c.signName} · {c.nakshatraName}</p>
              </div>
            ))}
            {wars.length === 0 && conjunctions.length === 0 && (
              <div className="av-medini-info-box">
                <p>{isHi ? 'इस वर्ष चयनित ग्रह युग्मों में <2.5° युति नहीं मिली।' : 'No major tracked conjunctions under 2.5° threshold in this year.'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Planetary Rise & Set Table */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <strong>
              {isHi
                ? `ग्रह उदय व अस्त समय (${formatDateDmy(riseDateIso)} · ${country.capitalCity})`
                : `Planetary Rise & Set Times (${formatDateDmy(riseDateIso)} · ${country.capitalCity})`}
            </strong>
            <input
              type="date"
              value={riseDateIso}
              onChange={(e) => setRiseDateIso(e.target.value)}
              className="av-medini-input"
            />
          </div>
          <div className="av-medini-status-grid">
            {riseSetList.map((r) => (
              <div key={r.id} className="av-medini-info-box">
                <strong>{r.id}</strong>
                <p>Rise: {r.riseLocalTime} · Set: {r.setLocalTime}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Honest Comet / SBDB Policy Note */}
        <div className="av-medini-info-box">
          <strong>
            <Compass size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
            {isHi ? 'धूमकेतु व अन्य खगोलीय रिकॉर्ड नीति' : 'Comet & Minor Body Record Integrity'}
          </strong>
          <p>
            {isHi
              ? 'धूमकेतु कक्षीय तत्व सदैव NASA/JPL Small-Body Database से सत्यापित किए जाने आवश्यक हैं। बिना लाइव सत्यापन के कोई काल्पनिक धूमकेतु तिथि नहीं दिखाई जाती।'
              : 'Comet records require external NASA/JPL Small-Body Database (SBDB) ephemerides; no synthetic comet dates are generated offline.'}
          </p>
        </div>
      </div>

      <MediniChartConsole settings={settings} customCharts={customCharts} initialKind="solar_eclipse" isHi={isHi} />
    </div>
  );
};
