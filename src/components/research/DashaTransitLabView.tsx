import React, { useMemo, useState } from 'react';
import { Activity, Bell, Calendar, Clock, Compass, Sparkles } from 'lucide-react';
import { buildDashaTransitLabReport } from '../../astro/research/dashaTransitLabEngine';
import { getLocalTodayIso } from '../../astro/time';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';
import { DateDmyInput } from '../DateDmyInput';
import { ResearchNavTabs } from './ResearchNavTabs';

interface DashaTransitLabViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

export const DashaTransitLabView: React.FC<DashaTransitLabViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [targetDate, setTargetDate] = useState<string>(() => getLocalTodayIso(chart.input.timezone));
  const [targetTime, setTargetTime] = useState<string>('12:00:00');
  const [activeSubTab, setActiveSubTab] = useState<'systems' | 'transitions' | 'snapshot'>('systems');

  const lab = useMemo(
    () => buildDashaTransitLabReport(chart, targetDate, targetTime),
    [chart, targetDate, targetTime]
  );

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 3 · उन्नत दशा एवं गोचर शोध प्रयोगशाला (Module 5)'
            : 'Phase 3 · Advanced Dasha & Transit Laboratory (Module 5)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'समकालिक बहु-दशा तुलना, दशा-संधि कैलेंडर एवं दिनांक स्नैपशॉट'
            : 'Advanced Dasha & Transit Laboratory'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'विंशोत्तरी, योगिनी, अष्टोत्तरी और नारायण दशा की एक साथ तुलना, 24 माह का दशा-परिवर्तन कैलेंडर, वक्री/राशि परिवर्तन अलर्ट और किसी भी तारीख की ग्रहीय स्थिति का पुनर्निर्माण।'
            : 'Synchronizes Vimshottari (MD→Sookshma), Yogini, Ashtottari & Jaimini Narayana side-by-side, tracks Dasha Sandhi shifts, planetary Vakri/ingress alerts, and rebuilds exact planetary snapshots for any date.'}
        </p>

        <ResearchNavTabs
          activeView="dasha-transit-lab"
          onNavigate={onNavigate}
          printTitle="AV Astro Vibe - Dasha & Transit Lab"
        />
      </div>

      {/* Date & Time Snapshot Selector */}
      <div
        className="oj-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '14px 16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Calendar size={15} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '12.5px', fontWeight: 700 }}>
            {isHi ? 'तारीख व समय चुनें:' : 'Snapshot Date & Time:'}
          </span>
          <DateDmyInput
            compact
            className="select-compact mono"
            value={targetDate}
            ariaLabel="Snapshot Date"
            onChange={setTargetDate}
          />
          <input
            type="time"
            step={1}
            className="text-input mono"
            style={{ width: '130px', padding: '5px 8px' }}
            value={targetTime}
            onChange={(e) => setTargetTime(e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'systems', labelEn: 'Multi-Dasha Sync', labelHi: 'बहु-दशा तुलना' },
              { id: 'transitions', labelEn: 'Dasha & Ingress Calendar', labelHi: 'दशा व वक्री/राशि अलर्ट' },
              { id: 'snapshot', labelEn: 'Date Ephemeris Snapshot', labelHi: 'तिथि ग्रह स्नैपशॉट' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`btn btn-sm ${activeSubTab === t.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab(t.id)}
            >
              {isHi ? t.labelHi : t.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Combined Synthesis Banner */}
      <div className="oj-card" style={{ borderLeft: '4px solid var(--accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px', fontWeight: 700, fontSize: '13.5px' }}>
          <Sparkles size={15} style={{ color: 'var(--accent)' }} />
          <span>{isHi ? 'दशा + गोचर संयुक्त प्रभाव सार:' : 'Combined Dasha & Gochar Synthesis:'}</span>
        </div>
        <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.6, color: 'var(--text)' }}>
          {isHi ? lab.combinedSynthesisHi : lab.combinedSynthesisEn}
        </p>
      </div>

      {activeSubTab === 'systems' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '12px',
          }}
        >
          {lab.synchronizedSystems.map((sys) => (
            <article key={sys.systemNameEn} className="oj-card" style={{ borderTop: '3px solid var(--accent)' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {isHi ? sys.systemNameHi : sys.systemNameEn}
              </div>
              <h3 style={{ margin: '6px 0 4px', fontSize: '15.5px', fontWeight: 800 }}>
                {isHi ? sys.activeSummaryHi : sys.activeSummaryEn}
              </h3>
              <div className="mono" style={{ fontSize: '11.5px', color: 'var(--accent)', marginBottom: '8px' }}>
                {sys.periodWindow}
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {isHi ? sys.keyNoteHi : sys.keyNoteEn}
              </p>
            </article>
          ))}
        </div>
      )}

      {activeSubTab === 'transitions' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '14px' }}>
          {/* Upcoming Dasha Change Calendar */}
          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} style={{ color: 'var(--accent)' }} />
              <span>{isHi ? 'दशा परिवर्तन कैलेंडर (24 माह)' : 'Upcoming Dasha Change Calendar'}</span>
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="oj-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>{isHi ? 'स्तंभ' : 'Tier'}</th>
                    <th>{isHi ? 'तिथि' : 'Date'}</th>
                    <th>{isHi ? 'परिवर्तन' : 'Shift'}</th>
                  </tr>
                </thead>
                <tbody>
                  {lab.upcomingDashaTransitions.map((tr, i) => (
                    <tr key={`${tr.transitionDate}-${i}`}>
                      <td><span className="badge badge-neutral">{tr.tier}</span></td>
                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>{tr.transitionDate}</td>
                      <td style={{ fontSize: '12px' }}>
                        {tr.fromLord} → <strong>{tr.toLord}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 12-Month Retrogression & Sign Ingress Alerts */}
          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={16} style={{ color: '#2563eb' }} />
              <span>{isHi ? 'वक्री व राशि परिवर्तन अलर्ट (12 माह)' : '12-Month Sign Ingress & Vakri Alerts'}</span>
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="oj-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>{isHi ? 'दिनांक' : 'Date'}</th>
                    <th>{isHi ? 'ग्रह व घटना' : 'Planet & Event'}</th>
                    <th>{isHi ? 'विवरण' : 'Transition'}</th>
                  </tr>
                </thead>
                <tbody>
                  {lab.planetaryTransitions12M.map((pt, i) => (
                    <tr key={`${pt.dateIso}-${pt.planet}-${i}`}>
                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>{pt.dateFormatted}</td>
                      <td>
                        <strong>{trPlanet(pt.planet, lang)}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {isHi ? pt.eventTypeHi : pt.eventType}
                        </div>
                      </td>
                      <td style={{ fontSize: '12px' }}>{isHi ? pt.detailHi : pt.detailEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'snapshot' && (
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={16} style={{ color: 'var(--accent)' }} />
            <span>
              {isHi
                ? `पुनर्निर्मित ग्रहीय स्नैपशॉट (${lab.targetDateIso} · ${lab.targetTimeStr})`
                : `Rebuilt Ephemeris Snapshot (${lab.targetDateIso} · ${lab.targetTimeStr})`}
            </span>
          </h3>
          <div style={{ marginBottom: '10px', fontSize: '12.5px', color: 'var(--text-muted)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span><strong>Ascendant:</strong> {trSign(lab.rebuiltSnapshotChart.ascendant.signIndex, lang)} {lab.rebuiltSnapshotChart.ascendant.shortDms}</span>
            <span><strong>Tithi:</strong> {lab.rebuiltSnapshotChart.panchang.tithi.name}</span>
            <span><strong>Nakshatra:</strong> {lab.rebuiltSnapshotChart.panchang.nakshatra.name}</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="oj-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th>{isHi ? 'गोचर राशि व अंश' : 'Sign & Degree'}</th>
                  <th>{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                  <th>{isHi ? 'गति / अवस्था' : 'Motion'}</th>
                  <th>{isHi ? 'जन्म लग्न / चंद्र से भाव' : 'Natal House (Lagna/Moon)'}</th>
                </tr>
              </thead>
              <tbody>
                {lab.rebuiltSnapshotChart.planets.slice(0, 9).map((pl) => {
                  const go = lab.gocharReport.items.find((g) => g.planet === pl.id);
                  return (
                    <tr key={pl.id}>
                      <td><strong>{trPlanet(pl.id, lang)}</strong></td>
                      <td className="mono">{trSign(pl.signIndex, lang)} · {pl.shortDms}</td>
                      <td>{pl.nakshatraName} P{pl.pada}</td>
                      <td>
                        <span className={`signal-pill ${pl.isRetrograde ? 'caution' : 'favorable'}`}>
                          {pl.isRetrograde ? (isHi ? 'वक्री (R)' : 'Retrograde (R)') : (isHi ? 'मार्गी' : 'Direct')}
                        </span>
                      </td>
                      <td>
                        {go ? `Lagna H${go.houseFromLagna} · Moon H${go.houseFromMoon}` : `H${pl.rasiHouseNumber}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
