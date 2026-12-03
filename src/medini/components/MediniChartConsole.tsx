import React, { useMemo, useState } from 'react';
import { Globe, Printer } from 'lucide-react';
import { trPlanetShort, trSign } from '../../i18n/translations';
import { VedicChartSvg, type ChartBadgeItem } from '../../components/VedicChartSvg';
import { triggerAppPrint } from '../../utils/printHelper';
import {
  buildMediniChart,
  MEDINI_CHART_DEFINITIONS,
  type MediniChartArtifact,
  type MediniChartKind,
} from '../charts/mediniChartsEngine';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import { getRegionsForCountry, MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { CountryChartCandidate, MediniSettings } from '../types';

interface MediniChartConsoleProps {
  settings: MediniSettings;
  customCharts: CountryChartCandidate[];
  initialKind?: MediniChartKind;
  isHi: boolean;
}

export const MediniChartConsole: React.FC<MediniChartConsoleProps> = ({
  settings,
  customCharts,
  initialKind = 'mesha_sankranti',
  isHi,
}) => {
  const [chartKind, setChartKind] = useState<MediniChartKind>(initialKind);
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [sankrantiSign, setSankrantiSign] = useState<number>(9);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(settings.selectedRegionId || '');
  const [chartStyle, setChartStyle] = useState<'north' | 'south' | 'east'>('north');

  const country =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const regions = getRegionsForCountry(country.countryId);
  const candidates = [
    ...getCountryChartCandidates(country.countryId),
    ...customCharts.filter((c) => c.countryId === country.countryId),
  ];

  const artifact: MediniChartArtifact = useMemo(
    () =>
      buildMediniChart({
        kind: chartKind,
        settings,
        year,
        sankrantiSignIndex: sankrantiSign,
        countryChartId: selectedCandidateId || candidates[0]?.chartId,
        customCharts,
        regionId: selectedRegionId || null,
      }),
    [chartKind, settings, year, sankrantiSign, selectedCandidateId, candidates, customCharts, selectedRegionId]
  );

  const svgItems: ChartBadgeItem[] = useMemo(() => {
    const lang = isHi ? 'hi' : 'en';
    return [
      {
        id: 'Asc',
        label: `${trPlanetShort('Asc', lang)} ${Math.floor(artifact.provenance.ayanamshaDeg ? artifact.planets[0]?.degreeInSign ?? 0 : 0)}°`,
        signIndex: artifact.ascendantSignIndex,
        isLagna: true,
      },
      ...artifact.planets.map((p) => ({
        id: p.id,
        label: `${trPlanetShort(p.id, lang)} ${Math.floor(p.degreeInSign)}°`,
        signIndex: p.signIndex,
        isRetrograde: p.isRetrograde,
      })),
    ];
  }, [artifact, isHi]);

  const d9AscSignIndex = useMemo(() => {
    const m = /^(\d+)°(\d+)'(\d+)/.exec(artifact.ascendantDms || '');
    const degInSign = m ? Number(m[1]) + Number(m[2]) / 60 + Number(m[3]) / 3600 : 0;
    const totalDeg = artifact.ascendantSignIndex * 30 + degInSign;
    return Math.floor(totalDeg / (30 / 9)) % 12;
  }, [artifact.ascendantSignIndex, artifact.ascendantDms]);

  const d9SvgItems: ChartBadgeItem[] = useMemo(() => {
    const lang = isHi ? 'hi' : 'en';
    return [
      {
        id: 'Asc',
        label: trPlanetShort('Asc', lang),
        signIndex: d9AscSignIndex,
        isLagna: true,
      },
      ...artifact.planets.map((p) => ({
        id: p.id,
        label: trPlanetShort(p.id, lang),
        signIndex: Math.floor((((p.siderealLongitude % 360) + 360) % 360) / (30 / 9)) % 12,
        isRetrograde: p.isRetrograde,
      })),
    ];
  }, [artifact, d9AscSignIndex, isHi]);

  return (
    <div className="av-medini-workspace-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div className="av-medini-workspace-badge">
          <Globe size={14} />
          <span>{isHi ? 'मेदिनी कुंडली कार्यशाला' : 'MEDINI CHART WORKBENCH'}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="av-medini-pill" onClick={() => triggerAppPrint(artifact.titleEn)}>
            <Printer size={12} />
            <span>{isHi ? 'प्रिंट' : 'Print Chart'}</span>
          </button>
        </div>
      </div>

      {/* Controls Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        <select
          aria-label="Chart Type"
          className="av-medini-input"
          value={chartKind}
          onChange={(e) => {
            setChartKind(e.target.value as MediniChartKind);
          }}
        >
          {MEDINI_CHART_DEFINITIONS.map((def) => (
            <option key={def.kind} value={def.kind}>
              {isHi ? def.labelHi : def.labelEn}
            </option>
          ))}
        </select>

        {chartKind !== 'country_chart' && (
          <input
            aria-label="Reference Year"
            type="number"
            min={1900}
            max={2100}
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || 2026)}
            className="av-medini-input"
            style={{ width: '96px' }}
          />
        )}

        {chartKind === 'monthly_sankranti' && (
          <select
            aria-label="Solar Sign"
            className="av-medini-input"
            value={sankrantiSign}
            onChange={(e) => setSankrantiSign(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, idx) => (
              <option key={idx} value={idx}>
                {trSign(idx, isHi ? 'hi' : 'en')}
              </option>
            ))}
          </select>
        )}

        {chartKind === 'country_chart' && candidates.length > 0 && (
          <select
            aria-label="Country Chart Candidate"
            className="av-medini-input"
            value={selectedCandidateId || candidates[0].chartId}
            onChange={(e) => setSelectedCandidateId(e.target.value)}
          >
            {candidates.map((c) => (
              <option key={c.chartId} value={c.chartId}>
                {isHi ? c.labelHi : c.labelEn}
              </option>
            ))}
          </select>
        )}

        {regions.length > 0 && chartKind !== 'country_chart' && (
          <select
            aria-label="Sub-national Region"
            className="av-medini-input"
            value={selectedRegionId}
            onChange={(e) => setSelectedRegionId(e.target.value)}
          >
            <option value="">{`${country.capitalCity} (${country.nameEn} Default)`}</option>
            {regions.map((r) => (
              <option key={r.regionId} value={r.regionId}>
                {isHi ? r.nameHi : r.nameEn} ({r.regionType})
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="SVG Style"
          className="av-medini-input"
          value={chartStyle}
          onChange={(e) => setChartStyle(e.target.value as 'north' | 'south' | 'east')}
        >
          <option value="north">North Indian</option>
          <option value="south">South Indian</option>
          <option value="east">East Indian</option>
        </select>
      </div>

      {/* Main Split: Side-by-Side D1 & D9 Charts + Provenance & Specific Metadata */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
        <div className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <strong style={{ marginBottom: '6px' }}>{isHi ? `${artifact.titleHi} (D1 लग्न)` : `${artifact.titleEn} (D1 Rasi)`}</strong>
          <VedicChartSvg
            title={artifact.locationLabel}
            subtitle={`${artifact.provenance.eventLocalDateDmy} · ${artifact.provenance.eventLocalTimeHms} (${artifact.provenance.timezone})`}
            style={chartStyle}
            lagnaSignIndex={artifact.ascendantSignIndex}
            items={svgItems}
            centerLabel="D1 RASI"
            compact
          />
        </div>

        <div className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <strong style={{ marginBottom: '6px' }}>{isHi ? 'नवांश कुंडली (D9 Navamsha)' : 'D9 Navamsha Chart'}</strong>
          <VedicChartSvg
            title={artifact.locationLabel}
            subtitle={isHi ? 'आंतरिक बल व दांपत्य/संधि परीक्षण' : 'Navamsha Divisional Strength'}
            style={chartStyle}
            lagnaSignIndex={d9AscSignIndex}
            items={d9SvgItems}
            centerLabel="D9 NAVAMSHA"
            compact
          />
        </div>

        <div className="av-medini-stack">
          <div className="av-medini-info-box">
            <strong>{isHi ? 'गणना प्रमाण व डेटा स्रोत (Provenance)' : 'Astronomical Provenance'}</strong>
            <p>
              <strong>Local Date & Time:</strong> {artifact.provenance.eventLocalDateDmy} {artifact.provenance.eventLocalTimeHms} ({artifact.provenance.timezone})
            </p>
            <p>
              <strong>UTC Timestamp:</strong> {artifact.provenance.eventUtcIso}
            </p>
            <p>
              <strong>Coordinates:</strong> {artifact.provenance.latitude.toFixed(4)}°, {artifact.provenance.longitude.toFixed(4)}°
            </p>
            <p>
              <strong>Zodiac & Ayanamsha:</strong> {artifact.provenance.zodiacConvention} · {artifact.provenance.ayanamsha} ({artifact.provenance.ayanamshaDms})
            </p>
            <p>
              <strong>Ephemeris:</strong> {artifact.provenance.ephemerisSource} · {artifact.provenance.calculationVersion}
            </p>
            <p>
              <strong>Status:</strong> {artifact.provenance.validationStatus}
            </p>
          </div>

          <div className="av-medini-info-box">
            <strong>{isHi ? 'चार्ट-विशिष्ट विवरण' : 'Chart-Specific Facts'}</strong>
            {artifact.specificDetails.map((d, i) => (
              <p key={i}>
                <strong>{isHi ? d.labelHi : d.labelEn}:</strong> {d.value}
              </p>
            ))}
            <p style={{ marginTop: '6px', color: '#b45309', fontWeight: 600 }}>
              {isHi ? artifact.chartDisclaimerHi : artifact.chartDisclaimerEn}
            </p>
          </div>
        </div>
      </div>

      {/* Planetary Positions Astronomical Table */}
      <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '640px' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'ग्रह' : 'Body'}</th>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'निरयण राशि व अंश' : 'Sidereal Sign & DMS'}</th>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'नक्षत्र (चरण)' : 'Nakshatra (Pada)'}</th>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'भाव' : 'House'}</th>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'क्रांति विक्षेप (Lat)' : 'Ecliptic Lat'}</th>
              <th style={{ padding: '7px 9px' }}>{isHi ? 'गति (°/दिन)' : 'Speed (°/d)'}</th>
            </tr>
          </thead>
          <tbody>
            {artifact.planets.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '6px 9px' }}>
                  <strong>{p.id}</strong> {p.isRetrograde ? <span style={{ color: '#dc2626', fontWeight: 700 }}>(R)</span> : ''}
                </td>
                <td style={{ padding: '6px 9px' }}>
                  {p.signName} {p.dms} ({p.siderealLongitude.toFixed(3)}°)
                </td>
                <td style={{ padding: '6px 9px' }}>
                  {p.nakshatraName} ({p.pada})
                </td>
                <td style={{ padding: '6px 9px' }}>H{p.houseNumber}</td>
                <td style={{ padding: '6px 9px' }}>{p.eclipticLatitude.toFixed(3)}°</td>
                <td style={{ padding: '6px 9px' }}>{p.speedDegPerDay.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
