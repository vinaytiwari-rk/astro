import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Moon, Sparkles, Sun } from 'lucide-react';
import type { MuhurtaPurpose } from '../../astro/muhurtaCalendar';
import { buildMuhurtaResearchReport } from '../../astro/research/muhurtaResearchEngine';
import { getLocalTodayIso } from '../../astro/time';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { DateDmyInput } from '../DateDmyInput';
import { ResearchNavTabs } from './ResearchNavTabs';

interface MuhurtaResearchCentreViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

const PURPOSES: Array<{ id: MuhurtaPurpose; labelEn: string; labelHi: string }> = [
  { id: 'marriage', labelEn: 'Vivaha (Marriage)', labelHi: 'विवाह मुहूर्त' },
  { id: 'griha_pravesh', labelEn: 'Griha Pravesh (Home)', labelHi: 'गृह प्रवेश मुहूर्त' },
  { id: 'business', labelEn: 'Property / Business Start', labelHi: 'संपत्ति व व्यापार प्रारंभ' },
  { id: 'travel', labelEn: 'Vehicle / Journey', labelHi: 'वाहन एवं यात्रा मुहूर्त' },
  { id: 'education', labelEn: 'Education & Vidya', labelHi: 'विद्यारंभ मुहूर्त' },
];

export const MuhurtaResearchCentreView: React.FC<MuhurtaResearchCentreViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [targetDate, setTargetDate] = useState<string>(() => getLocalTodayIso(chart.input.timezone));
  const [purpose, setPurpose] = useState<MuhurtaPurpose>('marriage');
  const [activeTab, setActiveTab] = useState<'finder' | 'daily' | 'monthly' | 'annual'>('finder');

  const report = useMemo(
    () => buildMuhurtaResearchReport(chart, targetDate, purpose),
    [chart, targetDate, purpose]
  );

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 3 · उन्नत पंचांग एवं मुहूर्त शोध केंद्र (Module 6)'
            : 'Phase 3 · Advanced Panchang & Muhurta Centre (Module 6)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'दैनिक-मासिक-वार्षिक पंचांग, ताराबल एवं व्यक्तिगत मुहूर्त खोजक'
            : 'Advanced Panchang, Tarabala & Personal Muhurta Research Centre'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'तिथि-वार-नक्षत्र-योग-करण, राहुकाल-गुलिक-यमगण्ड, चौघड़िया, अभिजित मुहूर्त, ताराबल व चंद्रबल तथा विवाह-गृहप्रवेश-वाहन-संपत्ति मुहूर्त स्कैनर एवं ग्रहण कैलेंडर।'
            : 'Combines Daily/Monthly/Annual Panchanga, Rahu-Gulika-Yamaganda, Choghadiya, Abhijit, personal Tarabala/Chandrabala checks, 45-day Muhurta scanner, and Eclipses & Festivals.'}
        </p>

        <ResearchNavTabs
          activeView="muhurta-research-centre"
          onNavigate={onNavigate}
          printTitle="AV Astro Vibe - Muhurta & Panchang Research"
        />
      </div>

      {/* Controls Bar */}
      <div
        className="oj-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Calendar size={15} style={{ color: 'var(--accent)' }} />
          <DateDmyInput
            compact
            className="select-compact mono"
            value={targetDate}
            ariaLabel="Target Panchang Date"
            onChange={setTargetDate}
          />
          <select
            className="text-input"
            style={{ width: 'auto' }}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as MuhurtaPurpose)}
          >
            {PURPOSES.map((p) => (
              <option key={p.id} value={p.id}>
                {isHi ? p.labelHi : p.labelEn}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'finder', en: 'Muhurta Finder (45d)', hi: 'मुहूर्त खोजक (45 दिन)' },
              { id: 'daily', en: 'Daily Panchang & Choghadiya', hi: 'दैनिक पंचांग व चौघड़िया' },
              { id: 'monthly', en: 'Monthly Calendar', hi: 'मासिक पंचांग' },
              { id: 'annual', en: 'Festivals & Eclipses', hi: 'त्योहार एवं ग्रहण' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {isHi ? tab.hi : tab.en}
            </button>
          ))}
        </div>
      </div>

      {/* Personal Tarabala / Chandrabala Banner */}
      <div
        className="oj-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '10px',
          borderLeft: '4px solid var(--accent)',
        }}
      >
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Tarabala ({targetDate})</span>
          <div style={{ fontWeight: 700, marginTop: '2px', color: report.tarabalaGood ? '#15803d' : '#d97706' }}>
            {report.tarabalaName}
          </div>
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Chandrabala</span>
          <div style={{ fontWeight: 700, marginTop: '2px', color: report.chandrabalaGood ? '#15803d' : '#d97706' }}>
            Moon House {report.chandrabalaHouse} ({report.chandrabalaGood ? 'Favorable' : 'Caution'})
          </div>
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Abhijit Muhurta</span>
          <div className="mono" style={{ fontWeight: 700, marginTop: '2px', color: '#15803d' }}>
            {report.panchang.abhijitMuhurta}
          </div>
        </div>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>Rahu / Gulika / Yamaganda</span>
          <div className="mono" style={{ fontSize: '11.5px', marginTop: '2px' }}>
            {report.panchang.rahuKalam} | {report.panchang.gulikaKalam}
          </div>
        </div>
      </div>

      {activeTab === 'finder' && (
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--accent)' }} />
            <span>{isHi ? 'व्यक्तिगत शुभ मुहूर्त तालिका (आगामी 45 दिन)' : 'Top Personalized Muhurtas (Next 45 Days)'}</span>
          </h3>
          {report.purposeCandidates.length === 0 ? (
            <p className="muted" style={{ fontSize: '13px' }}>
              {isHi
                ? 'अगले 45 दिनों में उच्च श्रेणी का मुहूर्त नहीं मिला — कृपया दूसरी तिथि या श्रेणी चुनें।'
                : 'No strict high-tier date matched in this 45-day scan. Try advancing the start date or switching purpose.'}
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="oj-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>{isHi ? 'तिथि' : 'Date'}</th>
                    <th>{isHi ? 'वार व तिथि' : 'Weekday & Tithi'}</th>
                    <th>{isHi ? 'नक्षत्र / योग' : 'Nakshatra & Yoga'}</th>
                    <th>{isHi ? 'ताराबल / चंद्रबल' : 'Tarabala / Chandrabala'}</th>
                    <th>{isHi ? 'अभिजित / राहुकाल' : 'Abhijit / Rahu'}</th>
                    <th>{isHi ? 'स्कोर' : 'Score'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.purposeCandidates.map((cand) => (
                    <tr key={cand.date}>
                      <td className="mono"><strong>{cand.date}</strong></td>
                      <td>{cand.weekday} · {cand.tithi}</td>
                      <td>{cand.nakshatra} · {cand.yoga}</td>
                      <td>{cand.taraStatus} · {cand.chandraBala}</td>
                      <td className="mono" style={{ fontSize: '11px' }}>{cand.abhijitWindow} (Rahu: {cand.rahuKalam})</td>
                      <td>
                        <span className="signal-pill favorable">{cand.score}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'daily' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '14px' }}>
          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sun size={16} style={{ color: '#d97706' }} />
              <span>{isHi ? 'दिन का चौघड़िया (Day Choghadiya)' : 'Day Choghadiya Timings'}</span>
            </h3>
            <table className="oj-table" style={{ width: '100%' }}>
              <tbody>
                {report.dayChoghadiya.map((slot) => (
                  <tr key={slot.index}>
                    <td><strong>{isHi ? slot.nameHi : slot.nameEn}</strong></td>
                    <td className="mono">{slot.startTime} – {slot.endTime}</td>
                    <td>
                      <span className={`signal-pill ${slot.quality === 'best' || slot.quality === 'good' ? 'favorable' : slot.quality === 'avoid' ? 'caution' : 'balanced'}`}>
                        {isHi ? slot.qualityLabelHi : slot.qualityLabelEn}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Moon size={16} style={{ color: '#2563eb' }} />
              <span>{isHi ? 'रात्रि चौघड़िया (Night Choghadiya)' : 'Night Choghadiya Timings'}</span>
            </h3>
            <table className="oj-table" style={{ width: '100%' }}>
              <tbody>
                {report.nightChoghadiya.map((slot) => (
                  <tr key={slot.index}>
                    <td><strong>{isHi ? slot.nameHi : slot.nameEn}</strong></td>
                    <td className="mono">{slot.startTime} – {slot.endTime}</td>
                    <td>
                      <span className={`signal-pill ${slot.quality === 'best' || slot.quality === 'good' ? 'favorable' : slot.quality === 'avoid' ? 'caution' : 'balanced'}`}>
                        {isHi ? slot.qualityLabelHi : slot.qualityLabelEn}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'monthly' && (
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px' }}>
            {isHi ? 'मासिक पंचांग सारणी' : 'Monthly Panchang Calendar'}
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="oj-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Tithi</th>
                  <th>Nakshatra</th>
                  <th>Yoga</th>
                  <th>Rahu Kaal</th>
                  <th>Special / Festival</th>
                </tr>
              </thead>
              <tbody>
                {report.monthlyDays.map((d) => (
                  <tr key={d.isoDate}>
                    <td className="mono">{d.dmyDate}</td>
                    <td>{d.weekday}</td>
                    <td>{d.tithi} ({d.paksha})</td>
                    <td>{d.nakshatra}</td>
                    <td>{d.yoga}</td>
                    <td className="mono" style={{ fontSize: '11px' }}>{d.rahuKalam}</td>
                    <td style={{ fontSize: '11.5px', color: 'var(--accent)', fontWeight: 600 }}>
                      {(isHi ? d.highlightTagHi : d.highlightTagEn) || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'annual' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '14px' }}>
          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} style={{ color: '#dc2626' }} />
              <span>{isHi ? 'आगामी ग्रहण अलर्ट (Eclipses)' : 'Upcoming Solar & Lunar Eclipses (2 Years)'}</span>
            </h3>
            {report.upcomingEclipses.length === 0 ? (
              <p className="muted" style={{ fontSize: '12.5px' }}>No major eclipse alerts found inside window.</p>
            ) : (
              <table className="oj-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Eclipse</th>
                    <th>Sign & House</th>
                  </tr>
                </thead>
                <tbody>
                  {report.upcomingEclipses.map((ec, i) => (
                    <tr key={`${ec.dateLocal}-${i}`}>
                      <td className="mono">{ec.dateLocal}</td>
                      <td><strong>{ec.type}</strong> ({ec.kind})</td>
                      <td>{ec.signName} · H{ec.houseFromLagna} (Moon H{ec.houseFromMoon})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="oj-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '15px' }}>
              {isHi ? 'प्रमुख पर्व, एकादशी एवं संक्रांति' : 'Annual Festivals, Ekadashi & Sankranti'}
            </h3>
            <table className="oj-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Festival / Event</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {report.annualFestivals.slice(0, 20).map((f, i) => (
                  <tr key={`${f.date}-${i}`}>
                    <td className="mono">{f.date}</td>
                    <td><strong>{isHi ? f.nameHi : f.nameEn}</strong></td>
                    <td style={{ fontSize: '11.5px' }}>{isHi ? f.tithiNoteHi : f.tithiNoteEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
