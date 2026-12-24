import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, Globe, Plus, Shield } from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
import { DateDmyInput } from '../../components/DateDmyInput';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { INDIA_1947_TRANSIT_CONTACTS } from '../classical/slowPlanetCyclesCatalog';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type {
  CountryChartCandidate,
  CountryChartEventType,
  TimeReliabilityLevel,
} from '../types';

interface MediniCountryChartsViewProps {
  selectedCountryId: string;
  customCharts: CountryChartCandidate[];
  onSelectCountry: (countryId: string) => void;
  onAddCustomChart: (chart: CountryChartCandidate) => void;
  forceIndiaHeader?: boolean;
  isHi: boolean;
}

const RELIABILITY_META: Record<
  TimeReliabilityLevel,
  { labelEn: string; labelHi: string; color: string }
> = {
  exact_recorded: { labelEn: 'Exact Recorded Timestamp', labelHi: 'सटीक ऐतिहासिक समय', color: '#B45309' },
  ceremonial_midnight: { labelEn: 'Ceremonial / Statutory Midnight', labelHi: 'वैधानिक मध्यरात्रि', color: '#0284c7' },
  approximate_historical: { labelEn: 'Approximate Historical', labelHi: 'अनुमानित ऐतिहासिक समय', color: '#d97706' },
  disputed: { labelEn: 'Disputed / Multiple Variants', labelHi: 'विवादास्पद / अनेक मत', color: '#dc2626' },
};

export const MediniCountryChartsView: React.FC<MediniCountryChartsViewProps> = ({
  selectedCountryId,
  customCharts,
  onSelectCountry,
  onAddCustomChart,
  forceIndiaHeader = false,
  isHi,
}) => {
  const effectiveCountryId = forceIndiaHeader ? 'IN' : selectedCountryId;
  const activeCountry =
    MEDINI_COUNTRIES.find((c) => c.countryId === effectiveCountryId) || MEDINI_COUNTRIES[0];
  const candidates = [
    ...getCountryChartCandidates(activeCountry.countryId),
    ...customCharts.filter((c) => c.countryId === activeCountry.countryId),
  ];

  const [showAddForm, setShowAddForm] = useState(false);
  const [labelEn, setLabelEn] = useState('');
  const [eventType, setEventType] = useState<CountryChartEventType>('constitution');
  const [eventDateIso, setEventDateIso] = useState('1950-01-26');
  const [localTimeHms, setLocalTimeHms] = useState('12:00:00');
  const [reliability, setReliability] = useState<TimeReliabilityLevel>('approximate_historical');
  const [historicalSource, setHistoricalSource] = useState('');

  // Live sidereal slow-planet positions relative to India's 1947 Independence chart (computed dynamically from 1947-08-15 00:00 IST)
  const indiaLiveTransits = useMemo(() => {
    if (activeCountry.countryId !== 'IN') return null;
    const nat1947 = computeMediniSnapshot({
      utcMs: Date.UTC(1947, 7, 14, 18, 30, 0),
      latitude: activeCountry.latitude,
      longitude: activeCountry.longitude,
      timezone: activeCountry.primaryTimezone,
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const snap = computeMediniSnapshot({
      utcMs: Date.now(),
      latitude: activeCountry.latitude,
      longitude: activeCountry.longitude,
      timezone: activeCountry.primaryTimezone,
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const lagnaIdx = nat1947.ascendantSignIndex;
    const moonIdx = nat1947.planets.find((p) => p.id === 'Moon')?.signIndex ?? 3;
    return ['Saturn', 'Jupiter', 'Rahu', 'Ketu']
      .map((id) => snap.planets.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({
        id: p.id,
        signName: p.signName,
        nakshatraName: p.nakshatraName,
        houseFromLagna: ((p.signIndex - lagnaIdx + 12) % 12) + 1,
        houseFromMoon: ((p.signIndex - moonIdx + 12) % 12) + 1,
      }));
  }, [activeCountry.countryId]);

  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!labelEn.trim() || !historicalSource.trim()) return;
    onAddCustomChart({
      chartId: `custom_${activeCountry.countryId.toLowerCase()}_${Date.now()}`,
      countryId: activeCountry.countryId,
      eventType,
      labelEn: labelEn.trim(),
      labelHi: labelEn.trim(),
      eventDateIso,
      localTimeHms: localTimeHms.trim() || null,
      timezone: activeCountry.primaryTimezone,
      locationName: `${activeCountry.capitalCity}, ${activeCountry.nameEn}`,
      latitude: activeCountry.latitude,
      longitude: activeCountry.longitude,
      timeReliability: reliability,
      isPrimaryReference: false,
      historicalSource: historicalSource.trim(),
      uncertaintyNotesEn: 'Researcher-supplied candidate chart; verify primary archival record before comparative publication.',
      uncertaintyNotesHi: 'शोधकर्ता द्वारा जोड़ी गई वैकल्पिक कुंडली; प्रकाशन से पूर्व मूल ऐतिहासिक स्रोत सत्यापित करें।',
    });
    setLabelEn('');
    setHistoricalSource('');
    setShowAddForm(false);
  };

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="av-medini-workspace-badge">
              <Globe size={14} />
              <span>
                {forceIndiaHeader
                  ? isHi
                    ? 'भारत विश्लेषण · बहु-कुंडली तुलना'
                    : 'INDIA ANALYSIS · CANDIDATE CHART REGISTRY'
                  : isHi
                    ? 'देश-वार विश्लेषण व बहु-चार्ट तुलना'
                    : 'COUNTRY-WISE MULTI-CANDIDATE CHART REGISTRY'}
              </span>
            </div>
            <h1 className="av-medini-workspace-title" style={{ marginTop: '6px' }}>
              {isHi
                ? `${activeCountry.nameHi} (${activeCountry.isoAlpha3})`
                : `${activeCountry.nameEn} (${activeCountry.isoAlpha3})`}
            </h1>
            <p className="av-medini-workspace-desc">
              {isHi
                ? `राजधानी: ${activeCountry.capitalCity} · निर्देशांक: ${activeCountry.latitude.toFixed(2)}°, ${activeCountry.longitude.toFixed(2)}° · समय क्षेत्र: ${activeCountry.primaryTimezone}`
                : `Capital: ${activeCountry.capitalCity} · Coordinates: ${activeCountry.latitude.toFixed(2)}°, ${activeCountry.longitude.toFixed(2)}° · Timezone: ${activeCountry.primaryTimezone}`}
            </p>
          </div>

          {!forceIndiaHeader && (
            <select
              aria-label="Select Country"
              className="av-medini-input-select"
              value={activeCountry.countryId}
              onChange={(e) => onSelectCountry(e.target.value)}
            >
              {MEDINI_COUNTRIES.map((c) => (
                <option key={c.countryId} value={c.countryId}>
                  {isHi ? `${c.nameHi} (${c.nameEn})` : `${c.nameEn} (${c.isoAlpha2})`}
                </option>
              ))}
            </select>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: '8px',
            background: 'rgba(217, 119, 6, 0.1)',
            border: '1px solid rgba(217, 119, 6, 0.3)',
            fontSize: '12.2px',
          }}
        >
          <AlertTriangle size={16} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
          <span>
            {isHi
              ? 'राष्ट्रीय स्थापना कुंडलियां प्रायः ऐतिहासिक व समय संबंधी विवादों से युक्त होती हैं। AV Medini सभी वैकल्पिक चार्ट, ऐतिहासिक स्रोत और समय-विश्वसनीयता स्पष्ट रखता है और किसी अनिश्चित चार्ट को सर्वमान्य घोषित नहीं करता।'
              : 'National foundation charts often carry historical time uncertainty. AV Medini preserves multiple candidate charts with reliability grades and never declares a disputed time as universally settled.'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong>
            {isHi ? `पंजीकृत उम्मीदवार चार्ट (${candidates.length})` : `Registered Candidate Charts (${candidates.length})`}
          </strong>
          <button
            type="button"
            className="av-medini-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus size={14} />
            <span>{isHi ? 'वैकल्पिक चार्ट जोड़ें' : 'Add Candidate Chart'}</span>
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleSaveCandidate} className="av-medini-info-box" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
            <input
              type="text"
              placeholder={isHi ? 'चार्ट नाम (जैसे: Constitution Adoption)' : 'Candidate chart title'}
              value={labelEn}
              onChange={(e) => setLabelEn(e.target.value)}
              className="av-medini-input"
              required
            />
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as CountryChartEventType)}
              className="av-medini-input"
            >
              <option value="independence">Independence</option>
              <option value="constitution">Constitution</option>
              <option value="republic">Republic</option>
              <option value="foundation">Foundation</option>
              <option value="federation">Federation</option>
              <option value="reunification">Reunification</option>
            </select>
            <DateDmyInput
              value={eventDateIso}
              onChange={setEventDateIso}
              className="av-medini-input mono"
              compact
            />
            <input
              type="text"
              placeholder="HH:MM:SS"
              value={localTimeHms}
              onChange={(e) => setLocalTimeHms(e.target.value)}
              className="av-medini-input"
            />
            <select
              value={reliability}
              onChange={(e) => setReliability(e.target.value as TimeReliabilityLevel)}
              className="av-medini-input"
            >
              <option value="exact_recorded">Exact Recorded</option>
              <option value="ceremonial_midnight">Ceremonial Midnight</option>
              <option value="approximate_historical">Approximate Historical</option>
              <option value="disputed">Disputed</option>
            </select>
            <input
              type="text"
              placeholder={isHi ? 'ऐतिहासिक स्रोत (आवश्यक)' : 'Historical archival source (required)'}
              value={historicalSource}
              onChange={(e) => setHistoricalSource(e.target.value)}
              className="av-medini-input"
              required
            />
            <button type="submit" className="av-medini-btn-primary">
              {isHi ? 'उम्मीदवार सहेजें' : 'Save Candidate'}
            </button>
          </form>
        )}

        <div className="av-medini-status-grid">
          {candidates.map((cand) => {
            const rel = RELIABILITY_META[cand.timeReliability];
            return (
              <div key={cand.chartId} className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <strong>{isHi ? cand.labelHi : cand.labelEn}</strong>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: `${rel.color}1f`,
                      color: rel.color,
                      border: `1px solid ${rel.color}55`,
                    }}
                  >
                    {isHi ? rel.labelHi : rel.labelEn}
                  </span>
                </div>

                <div style={{ fontSize: '12px', fontWeight: 700 }}>
                  {formatDateDmy(cand.eventDateIso)} · {cand.localTimeHms || 'Unknown Time'} ({cand.timezone})
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  <Shield size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  <strong>{isHi ? 'स्रोत:' : 'Historical Source:'}</strong> {cand.historicalSource}
                </div>
                <div style={{ fontSize: '11.8px', color: 'var(--text-muted)' }}>
                  {isHi ? cand.uncertaintyNotesHi : cand.uncertaintyNotesEn}
                </div>
                {cand.isPrimaryReference && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, color: '#B45309' }}>
                    <CheckCircle2 size={12} />
                    <span>{isHi ? 'तुलनात्मक प्राथमिक संदर्भ' : 'Primary Comparison Reference (Subject to Audit)'}</span>
                  </div>
                )}
              </div>
            );
          })}
          {candidates.length === 0 && (
            <div className="av-medini-info-box">
              <strong>{isHi ? 'कोई उम्मीदवार चार्ट उपलब्ध नहीं' : 'No Preloaded Foundation Chart'}</strong>
              <p>
                {isHi
                  ? 'इस देश के लिए एक ऐतिहासिक स्रोत सहित उम्मीदवार चार्ट जोड़ें (Phase 4 में संक्रांति व वार्षिक चार्ट सीधे गणना योग्य होंगे)।'
                  : 'Add a sourced historical candidate chart above. Country-agnostic Mesha Sankranti & Ingress charts are computed automatically in Phase 4.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {activeCountry.countryId === 'IN' && (
        <div className="av-medini-card">
          <div className="av-medini-card-head">
            <div>
              <div className="av-medini-workspace-badge" style={{ marginBottom: '6px' }}>
                <Compass size={13} />
                <span>{isHi ? 'भारत 1947 स्वतंत्रता कुंडली गोचर' : 'INDIA 1947 CHART TRANSIT CONTACTS'}</span>
              </div>
              <h2 style={{ margin: 0, fontSize: '16px' }}>
                {isHi
                  ? 'भारत (15 अगस्त 1947 · वृषभ लग्न 7°43′ · कर्क चंद्र 3°59′) — मंद-ग्रह व राहु-केतु गोचर'
                  : 'India 1947 Chart (Vrishabha Lagna 7°43′ · Karka Moon 3°59′) — Slow-Planet & Nodal Transits'}
              </h2>
            </div>
          </div>

          {indiaLiveTransits && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '10px 0' }}>
              {indiaLiveTransits.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    fontSize: '12px',
                  }}
                >
                  <strong>{t.id}:</strong> {t.signName} ({t.nakshatraName}) ·{' '}
                  <span style={{ color: 'var(--text-muted)' }}>
                    {isHi ? `लग्न से H${t.houseFromLagna} · चंद्र से H${t.houseFromMoon}` : `H${t.houseFromLagna} Lagna · H${t.houseFromMoon} Moon`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="av-medini-status-grid">
            {INDIA_1947_TRANSIT_CONTACTS.map((c, idx) => {
              const badgeColor = c.tone === 'Positive' ? '#78350F' : c.tone === 'Caution' ? 'var(--bad, #b91c1c)' : 'var(--warn, #b45309)';
              const badgeBg = c.tone === 'Positive' ? '#FEF3C7' : c.tone === 'Caution' ? 'var(--bad-soft, rgba(185,28,28,0.11))' : 'var(--warn-soft, rgba(180,83,9,0.12))';
              return (
                <div key={idx} className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <strong>{isHi ? c.titleHi : c.titleEn}</strong>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: badgeBg, color: badgeColor, border: `1px solid ${badgeColor}` }}>
                      {c.tone}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {isHi ? c.windowHi : c.windowEn}
                  </div>
                  <div style={{ fontSize: '11.5px' }}>
                    <strong>{isHi ? 'भाव:' : 'Houses:'}</strong> {c.houseFromLagna} · {c.houseFromMoon}
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5 }}>{isHi ? c.detailHi : c.detailEn}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
