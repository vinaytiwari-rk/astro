import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Globe, Printer, RefreshCw } from 'lucide-react';
import { trPlanetShort, trSign } from '../../i18n/translations';
import { VedicChartSvg, type ChartBadgeItem } from '../../components/VedicChartSvg';
import { triggerAppPrint } from '../../utils/printHelper';
import {
  verifyPlanetWithNasaHorizons,
  type HorizonsVerificationResult,
} from '../astronomy/mediniHorizonsVerifier';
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
  const [horizonsResult, setHorizonsResult] = useState<HorizonsVerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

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

  const handleHorizonsVerify = async () => {
    const sun = artifact.planets.find((p) => p.id === 'Sun') || artifact.planets[0];
    if (!sun) return;
    setVerifying(true);
    const res = await verifyPlanetWithNasaHorizons({
      planet: sun,
      utcIso: artifact.provenance.eventUtcIso,
    });
    setHorizonsResult(res);
    setVerifying(false);
  };

  const handleExportJson = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const blob = new Blob([JSON.stringify(artifact, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.chartId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="av-medini-workspace-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div className="av-medini-workspace-badge">
          <Globe size={14} />
          <span>{isHi ? '9-चक्र मेदिनी कुंडली कार्यशाला' : '9-CHART MEDINI COMPUTATION CONSOLE'}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="av-medini-pill" onClick={handleHorizonsVerify} disabled={verifying}>
            <RefreshCw size={12} className={verifying ? 'spin' : ''} />
            <span>{isHi ? 'NASA/JPL सत्यापन' : 'Verify via NASA/JPL Horizons'}</span>
          </button>
          <button type="button" className="av-medini-pill" onClick={handleExportJson}>
            <Download size={12} />
            <span>{isHi ? 'JSON निर्यात' : 'Export JSON'}</span>
          </button>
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
            setHorizonsResult(null);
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

      {/* Horizons Cross-Check Result */}
      {horizonsResult && (
        <div className="av-medini-info-box" style={{ borderLeft: `4px solid ${horizonsResult.status === 'verified' ? '#059669' : '#d97706'}` }}>
          <strong>
            <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
            {horizonsResult.provider} ({horizonsResult.status.toUpperCase()})
          </strong>
          <p>{horizonsResult.message}</p>
        </div>
      )}

      {/* Main Split: Chart SVG + Provenance & Specific Metadata */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <div className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <strong style={{ marginBottom: '6px' }}>{isHi ? artifact.titleHi : artifact.titleEn}</strong>
          <VedicChartSvg
            title={artifact.locationLabel}
            subtitle={`${artifact.provenance.eventLocalDateDmy} · ${artifact.provenance.eventLocalTimeHms} (${artifact.provenance.timezone})`}
            style={chartStyle}
            lagnaSignIndex={artifact.ascendantSignIndex}
            items={svgItems}
            centerLabel={artifact.kind.toUpperCase()}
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
