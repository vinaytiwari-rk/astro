import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Crown,
  Download,
  Filter,
  Flame,
  Gem,
  Heart,
  Home,
  Layers,
  Moon,
  Printer,
  Search,
  Sparkles,
  Star,
  Sun,
  User,
  Zap,
} from 'lucide-react';
import { evaluateParasharaUserInterpretations, type EvaluatedParasharaReport } from '../../astro/predictions/parasharaUserYogasEngine';
import { evaluate1001ParasharaYogas, getAll1001ParasharaYogas, search1001ParasharaYogas } from '../../astro/predictions/parashara1001YogasEngine';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';

interface ParasharaClassicalInterpretationsPanelProps {
  chart: ChartData;
  initialSubTab?: string;
}

export const ParasharaClassicalInterpretationsPanel: React.FC<ParasharaClassicalInterpretationsPanelProps> = ({
  chart,
  initialSubTab = 'ascendant',
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<string>(initialSubTab);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [yogaCategory, setYogaCategory] = useState<string>('All');

  // 1. Evaluate 5,794 Parashara User Yoga rules
  const userYogasReport = useMemo(() => evaluateParasharaUserInterpretations(chart), [chart]);

  // 2. Evaluate 1,001 Classical Yogas
  const yogas1001 = useMemo(() => evaluate1001ParasharaYogas(chart), [chart]);

  // Filter 1001 yogas for directory search
  const filtered1001Yogas = useMemo(() => {
    return search1001ParasharaYogas(searchQuery, yogaCategory).slice(0, 100);
  }, [searchQuery, yogaCategory]);

  const tabs = [
    { id: 'ascendant', labelEn: 'Ascendant & Life Path', labelHi: 'लग्न व जीवन दिशा', icon: <User size={15} /> },
    { id: 'bhavesha', labelEn: '144 House Lords (Bhavesha)', labelHi: '144 भावेश फल', icon: <Crown size={15} /> },
    { id: 'planets', labelEn: 'Planets in Signs & Houses', labelHi: 'ग्रह राशि व भाव स्थिति', icon: <Sun size={15} /> },
    { id: 'yogas1001', labelEn: `1001 Classical Yogas (${yogas1001.totalActive})`, labelHi: `1001 शास्त्रीय योग (${yogas1001.totalActive})`, icon: <Sparkles size={15} /> },
    { id: 'panchanga', labelEn: 'Panchang & Avakahada', labelHi: 'पंचांग व अवकहड़ा', icon: <Compass size={15} /> },
    { id: 'dasha', labelEn: 'Dasha Forecast', labelHi: 'दशा फलित', icon: <Calendar size={15} /> },
    { id: 'remedies', labelEn: 'Lucky Factors & Gems', labelHi: 'शुभ अंक, रंग व रत्न', icon: <Gem size={15} /> },
    { id: 'nakshatra', labelEn: 'Nakshatra Padas', labelHi: 'नक्षत्र चरण फल', icon: <Star size={15} /> },
  ];

  const handlePrintSection = () => {
    void triggerAppPrint(`AV Astro Vibe - Parashara Readings (${chart.input.name})`);
  };

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Top Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(180, 83, 9, 0.08) 0%, rgba(217, 119, 6, 0.03) 100%)',
          borderColor: 'rgba(217, 119, 6, 0.25)',
          padding: '16px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge" style={{ background: 'var(--accent, #b45309)', color: '#fff', fontSize: '11px', padding: '3px 8px' }}>
                Vedic Classical Engine
              </span>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text, #1e293b)' }}>
                {isHi ? 'शास्त्रीय फलित एवं 1001 शास्त्रीय योग' : 'Authentic Classical Interpretations & 1,001 Yogas'}
              </h2>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'var(--text-muted, #64748b)' }}>
              {isHi
                ? `बृहत् पराशर होरा शास्त्र एवं 5,794 शास्त्रीय नियमों पर आधारित विस्तृत फलित। ${yogas1001.totalActive} सक्रिय योग पाए गए।`
                : `Comprehensive interpretations evaluated from 5,794 classical rules & 1,001 Classical Yogas. Found ${yogas1001.totalActive} active classical yogas.`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handlePrintSection}
              title={isHi ? 'प्रिंट करें' : 'Print Section'}
            >
              <Printer size={14} />
              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Quick Nav Tabs */}
        <div
          role="tablist"
          style={{
            display: 'flex',
            gap: '6px',
            marginTop: '14px',
            overflowX: 'auto',
            paddingBottom: '2px',
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.icon}
                <span>{isHi ? tab.labelHi : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="card" style={{ padding: '20px', minHeight: '400px' }}>
        {/* 1. Ascendant & Life Path */}
        {activeTab === 'ascendant' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {userYogasReport.ascendantProfile.title}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {userYogasReport.ascendantProfile.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  {item.title && (
                    <div style={{ fontWeight: 600, fontSize: '13.5px', marginBottom: '4px', color: 'var(--text, #1e293b)' }}>
                      {item.title}
                    </div>
                  )}
                  <div style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                  <details style={{ marginTop: '6px', fontSize: '11.5px', color: 'var(--text-muted, #64748b)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                      {isHi ? 'यह फलित क्यों? (Why this prediction?)' : 'Why this prediction? (Rule & Chart Trace)'}
                    </summary>
                    <div style={{ marginTop: '4px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                      <strong>{isHi ? 'आधार:' : 'Basis:'}</strong> Classical (Brihat Parashara Hora Shastra) ·{' '}
                      <strong>{isHi ? 'चार्ट कारक:' : 'Chart Factor:'}</strong> {trSign(chart.ascendant.signIndex, lang)} Lagna ({chart.ascendant.shortDms})
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. 144 House Lords (Bhavesha) */}
        {activeTab === 'bhavesha' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--accent, #b45309)' }}>
                {userYogasReport.bhaveshaLords.title}
              </h3>
              <span className="badge" style={{ fontSize: '11px' }}>
                {userYogasReport.bhaveshaLords.items.length} House Lords Evaluated
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px' }}>
              {userYogasReport.bhaveshaLords.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: item.highlight ? 'rgba(217, 119, 6, 0.04)' : 'var(--bg-subtle, #f8fafc)',
                    border: item.highlight ? '1px solid rgba(217, 119, 6, 0.3)' : '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.55', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                  <details style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted, #64748b)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                      {isHi ? 'नियम व स्रोत देखें' : 'Why? (Classical Rule Trace)'}
                    </summary>
                    <div style={{ marginTop: '4px', padding: '5px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                      {isHi ? 'स्रोत: बृहत् पाराशर होरा शास्त्र (भावेश फल) · ' : 'Source: BPHS Bhavesha Phala · '}
                      {item.title}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Planets in Signs & Houses */}
        {activeTab === 'planets' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {isHi ? 'ग्रह राशि एवं भाव स्थिति फलित' : 'Planets in Signs & Houses (Graha Phala)'}
            </h3>

            <h4 style={{ fontSize: '14px', fontWeight: 600, margin: '12px 0 8px', color: 'var(--text, #1e293b)' }}>
              {userYogasReport.planetsInSigns.title}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '10px', marginBottom: '18px' }}>
              {userYogasReport.planetsInSigns.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '2px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: '1.5', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                </div>
              ))}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: 600, margin: '16px 0 8px', color: 'var(--text, #1e293b)' }}>
              {userYogasReport.planetsInHouses.title}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '10px' }}>
              {userYogasReport.planetsInHouses.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '2px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: '1.5', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. 1001 Classical Yogas */}
        {activeTab === 'yogas1001' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--accent, #b45309)' }}>
                  {isHi ? `1,001 शास्त्रीय योग — सक्रिय योग (${yogas1001.totalActive})` : `1,001 Classical Yogas — Active in Chart (${yogas1001.totalActive})`}
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--text-muted, #64748b)' }}>
                  {isHi ? 'बृहत् पराशर होरा शास्त्र के समस्त 1001 शास्त्रीय योगों का स्वचालित विश्लेषण' : 'Dynamic evaluation across all 1,001 Classical Yogas from Brihat Parashara Hora Shastra.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="text-input"
                  style={{ width: '220px', padding: '4px 10px', fontSize: '12px' }}
                  placeholder="Filter Yogas (e.g. Raja, Nabhasa, Gaja)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="text-input"
                  style={{ padding: '4px 8px', fontSize: '12px' }}
                  value={yogaCategory}
                  onChange={(e) => setYogaCategory(e.target.value)}
                  aria-label="Yoga Category"
                >
                  <option value="All">All Categories (1001 Yogas)</option>
                  <option value="Raja Yogas">Raja Yogas</option>
                  <option value="Dhana Yogas">Dhana Yogas</option>
                  <option value="Pancha Mahapurusha">Pancha Mahapurusha</option>
                  <option value="Nabhasa Yogas">Nabhasa Yogas</option>
                  <option value="Ashraya Yogas">Ashraya Yogas</option>
                  <option value="Chandra Yogas">Chandra Yogas</option>
                  <option value="Surya Yogas">Surya Yogas</option>
                  <option value="Daridra Yogas">Daridra Yogas</option>
                </select>
              </div>
            </div>

            {/* Active Yogas Table */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '8px', color: 'var(--text, #1e293b)' }}>
                {isHi ? 'कुंडली में सक्रिय योग:' : 'Active Yogas Detected in Native\'s Chart:'}
              </div>
              <div style={{ maxHeight: '360px', overflowY: 'auto', border: '1px solid var(--border, #e2e8f0)', borderRadius: '8px' }}>
                <table className="av-table-dense" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '25%' }}>Classical Yoga</th>
                      <th style={{ width: '18%' }}>Category</th>
                      <th>Condition & Classical Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {yogas1001.activeYogas.map((y) => (
                      <tr key={y.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--accent, #b45309)' }}>{y.name}</div>
                          <div style={{ fontSize: '10.5px', color: '#888' }}>#{y.id} · {y.source}</div>
                        </td>
                        <td>
                          <span className="av-tag-sm">{y.category}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '12px', marginBottom: '2px' }}>
                            {y.matchReason || y.condition}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary, #334155)', lineHeight: '1.5' }}>
                            {y.result}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Complete 1001 Corpus Browser */}
            <div>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '8px', color: 'var(--text, #1e293b)' }}>
                {isHi ? 'सम्पूर्ण 1001 योग कोष (ब्राउज़ व खोज):' : 'Complete 1,001 Classical Yogas Directory:'}
              </div>
              <div style={{ maxHeight: '360px', overflowY: 'auto', border: '1px solid var(--border, #e2e8f0)', borderRadius: '8px' }}>
                <table className="av-table-dense" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '25%' }}>Yoga Name</th>
                      <th style={{ width: '18%' }}>Category</th>
                      <th>Classical Rule & Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered1001Yogas.map((y) => (
                      <tr key={y.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{y.name}</div>
                          <div style={{ fontSize: '10px', color: '#888' }}>#{y.id} · {y.source}</div>
                        </td>
                        <td>
                          <span className="av-tag-sm">{y.category}</span>
                        </td>
                        <td>
                          <div style={{ fontSize: '11.5px', fontWeight: 500, marginBottom: '2px' }}>
                            <strong>Rule:</strong> {y.condition}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary, #334155)', lineHeight: '1.45' }}>
                            {y.result}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. Panchanga & Avakahada */}
        {activeTab === 'panchanga' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {userYogasReport.panchangaNature.title}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {userYogasReport.panchangaNature.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '3px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.55', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                  <details style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted, #64748b)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                      {isHi ? 'नियम व स्रोत देखें' : 'Why? (Classical Rule Trace)'}
                    </summary>
                    <div style={{ marginTop: '4px', padding: '5px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                      {isHi ? 'स्रोत: बृहत् पाराशर होरा शास्त्र (भावेश फल) · ' : 'Source: BPHS Bhavesha Phala · '}
                      {item.title}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Dasha Forecast */}
        {activeTab === 'dasha' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {userYogasReport.dashaPredictions.title}
            </h3>
            {userYogasReport.dashaPredictions.items.length === 0 ? (
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: '8px',
                  background: 'var(--bg-subtle, #f8fafc)',
                  border: '1px solid var(--border, #e2e8f0)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px', color: 'var(--accent, #b45309)' }}>
                  {isHi ? 'दशा फलित उपलब्ध नहीं है (Dasha Phala Unavailable)' : 'Dasha Phala Unavailable'}
                </div>
                <div style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-secondary, #334155)' }}>
                  {isHi
                    ? 'इस कुंडली के लिए विंशोत्तरी दशा समय-सारिणी या ग्रह स्थिति डेटा अपूर्ण होने के कारण दशा फलित तैयार नहीं किया जा सका। कृपया जन्म दिनांक, समय और स्थान सत्यापित करें।'
                    : 'Chart-specific Vimshottari Dasha Phala cannot be generated because the Dasha timeline or required planetary placement data is missing for this chart. Please verify birth date, time, and location.'}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {userYogasReport.dashaPredictions.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '8px',
                      background: item.highlight ? 'rgba(217, 119, 6, 0.05)' : 'var(--bg-subtle, #f8fafc)',
                      border: item.highlight ? '1px solid rgba(217, 119, 6, 0.3)' : '1px solid var(--border, #e2e8f0)',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px', color: 'var(--accent, #b45309)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text, #1e293b)' }}>
                      {item.text}
                    </div>
                    {item.ruleTrace && (
                      <details style={{ marginTop: '8px', fontSize: '11.5px', color: 'var(--text-muted, #64748b)' }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                          {isHi ? 'यह फलित क्यों? (Rule & Chart Trace)' : 'Why this prediction? (Rule & Chart Trace)'}
                        </summary>
                        <div style={{ marginTop: '4px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                          <div>
                            <strong>{isHi ? 'आधार:' : 'Basis:'}</strong> {item.ruleTrace.basis}
                          </div>
                          <div>
                            <strong>{isHi ? 'चार्ट कारक:' : 'Chart Factor:'}</strong> {item.ruleTrace.chartFactor}
                          </div>
                        </div>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 7. Remedies & Lucky Factors */}
        {activeTab === 'remedies' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {userYogasReport.luckyFactorsAndRemedies.title}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
              {userYogasReport.luckyFactorsAndRemedies.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '3px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.55', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                  <details style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted, #64748b)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                      {isHi ? 'नियम व स्रोत देखें' : 'Why? (Classical Rule Trace)'}
                    </summary>
                    <div style={{ marginTop: '4px', padding: '5px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                      {isHi ? 'स्रोत: बृहत् पाराशर होरा शास्त्र (भावेश फल) · ' : 'Source: BPHS Bhavesha Phala · '}
                      {item.title}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. Nakshatra Padas */}
        {activeTab === 'nakshatra' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px', color: 'var(--accent, #b45309)' }}>
              {userYogasReport.nakshatraPadas.title}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px' }}>
              {userYogasReport.nakshatraPadas.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle, #f8fafc)',
                    border: '1px solid var(--border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '3px', color: 'var(--accent, #b45309)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.55', color: 'var(--text-secondary, #334155)' }}>
                    {item.text}
                  </div>
                  <details style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted, #64748b)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#b45309' }}>
                      {isHi ? 'नियम व स्रोत देखें' : 'Why? (Classical Rule Trace)'}
                    </summary>
                    <div style={{ marginTop: '4px', padding: '5px 8px', borderRadius: '6px', background: 'rgba(180, 83, 9, 0.06)' }}>
                      {isHi ? 'स्रोत: बृहत् पाराशर होरा शास्त्र (भावेश फल) · ' : 'Source: BPHS Bhavesha Phala · '}
                      {item.title}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
