import React, { useMemo, useState } from 'react';
import { Calendar, Heart, Layers, Users } from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { buildMatchingResearchReport } from '../../astro/research/matchingResearchEngine';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { ResearchNavTabs } from './ResearchNavTabs';

interface MatchingResearchLabViewProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onNavigate: (view: string, sub?: string) => void;
}

export const MatchingResearchLabView: React.FC<MatchingResearchLabViewProps> = ({
  chart,
  activeInput,
  profiles,
  settings,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const fallbackPartner = profiles.find((p) => p.id !== activeInput.id) ?? profiles[0] ?? activeInput;
  const [partnerId, setPartnerId] = useState<string>(fallbackPartner.id);

  const partnerInput = useMemo(
    () => profiles.find((p) => p.id === partnerId) ?? fallbackPartner,
    [profiles, partnerId, fallbackPartner]
  );

  const partnerChart = useMemo(
    () =>
      partnerInput.id === activeInput.id
        ? chart
        : calculateChart(partnerInput, settings),
    [partnerInput, activeInput.id, chart, settings]
  );

  const report = useMemo(
    () => buildMatchingResearchReport(chart, partnerChart),
    [chart, partnerChart]
  );

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 3 · कुंडली तुलना एवं विवाह मिलान शोध केंद्र (Module 7)'
            : 'Phase 3 · Kundali Comparison & Matching Research (Module 7)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'अष्टकूट + मांगलिक + नवांश (D9) एवं युगल दशा-सिंक शोध'
            : 'Deep Kundali Comparison, D9 Harmony & Dasha Sync Lab'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'केवल 36 गुण मिलान तक सीमित न रहकर सप्तमेश, शुक्र-गुरु बल, नवांश तुलना, संभावित विवाह अवधि और दोनों की भविष्य दशाओं का 6-वर्षीय समकालिक अध्ययन।'
            : 'Extends beyond 36-Guna Ashtakoota with Manglik verification, 7th house/Venus/Jupiter strength, D9 Navamsha comparison, 6-year dual Dasha synchronization, and progeny/family outlook.'}
        </p>

        <ResearchNavTabs
          activeView="matching-research-lab"
          onNavigate={onNavigate}
          printTitle="AV Astro Vibe - Kundali Matching Research"
        />
      </div>

      {/* Partner Selection Strip */}
      <div
        className="oj-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Users size={16} style={{ color: 'var(--accent)' }} />
          <strong>{activeInput.name}</strong>
          <span className="muted">vs</span>
          <select
            className="text-input"
            style={{ width: 'auto', minWidth: '220px' }}
            value={partnerInput.id}
            onChange={(e) => setPartnerId(e.target.value)}
            aria-label="Select Partner Chart"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.date} · {p.city})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => onNavigate('marriage-matching', 'ashtakoota')}
        >
          <Heart size={13} />
          <span style={{ marginLeft: '5px' }}>
            {isHi ? 'विस्तृत 36-गुण मिलान खोलें' : 'Open Full Marriage Suite'}
          </span>
        </button>
      </div>

      {/* KPI Cards */}
      <div
        className="oj-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '12px',
          borderLeft: '4px solid var(--accent)',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Ashtakoota Milan
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--accent)' }}>
            {report.ashtakoota.totalObtained} / 36
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{report.ashtakoota.verdict}</div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Kuja / Manglik Parity
          </div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: report.ashtakoota.manglikCompatible ? '#15803d' : '#dc2626' }}>
            {report.ashtakoota.manglikCompatible ? 'Compatible' : 'Attention Required'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {report.ashtakoota.brideManglik.note}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            D1 & D9 Lagnas
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: 700 }}>
            {report.primaryLagna} / {report.partnerLagna}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
            D9: {report.primaryD9Lagna} · {report.partnerD9Lagna}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Peak Marriage Windows
          </div>
          <div style={{ fontSize: '14px', fontWeight: 800, color: '#15803d' }}>
            {report.probableMarriageWindows.length > 0 ? report.probableMarriageWindows.join(', ') : 'Gradual Alignment'}
          </div>
        </div>
      </div>

      {/* 7th House, Venus, Jupiter & D9 Cross-Comparison Table */}
      <div className="oj-card">
        <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={16} style={{ color: 'var(--accent)' }} />
          <span>{isHi ? 'सप्तम भाव, शुक्र-गुरु व नवांश (D9) तुलनात्मक विश्लेषण' : '7th House, Venus, Jupiter & D9 Cross-Comparison'}</span>
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="oj-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>{isHi ? 'तत्व' : 'Astrological Factor'}</th>
                <th>{activeInput.name}</th>
                <th>{partnerInput.name}</th>
                <th>{isHi ? 'समन्वय स्थिति' : 'Synergy'}</th>
              </tr>
            </thead>
            <tbody>
              {report.crossComparisonRows.map((row) => (
                <tr key={row.factorEn}>
                  <td><strong>{isHi ? row.factorHi : row.factorEn}</strong></td>
                  <td>{row.primaryValue}</td>
                  <td>{row.partnerValue}</td>
                  <td>
                    <span className={`signal-pill ${row.synergyVerdict === 'Strong Match' ? 'favorable' : row.synergyVerdict === 'Balanced' ? 'balanced' : 'caution'}`}>
                      {row.synergyVerdict}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6-Year Joint Dasha Synchronization */}
      <div className="oj-card">
        <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={16} style={{ color: '#2563eb' }} />
          <span>{isHi ? 'दोनों की दशाओं का 6-वर्षीय समकालिक अध्ययन' : '6-Year Dual Partner Dasha Synchronization'}</span>
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="oj-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Year</th>
                <th>{activeInput.name} Dasha</th>
                <th>{partnerInput.name} Dasha</th>
                <th>Harmony Score</th>
                <th>Outlook</th>
              </tr>
            </thead>
            <tbody>
              {report.dashaSyncYears.map((yr) => (
                <tr key={yr.year}>
                  <td className="mono"><strong>{yr.year}</strong></td>
                  <td>{yr.primaryDasha}</td>
                  <td>{yr.partnerDasha}</td>
                  <td>
                    <span className={`signal-pill ${yr.jointHarmonyScore >= 75 ? 'favorable' : yr.jointHarmonyScore >= 62 ? 'balanced' : 'caution'}`}>
                      {yr.jointHarmonyScore}%
                    </span>
                  </td>
                  <td style={{ fontSize: '12px' }}>{isHi ? yr.windowLabelHi : yr.windowLabelEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '12.5px' }}>
          <strong>{isHi ? 'संतान एवं पारिवारिक जीवन संकेत:' : 'Progeny & Family Harmony Summary:'}</strong>{' '}
          {isHi ? report.progenyHarmonyNoteHi : report.progenyHarmonyNoteEn}
        </div>
      </div>
    </div>
  );
};
