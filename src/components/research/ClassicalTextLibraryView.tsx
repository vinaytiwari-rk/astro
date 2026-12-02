import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Library,
  Printer,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CLASSICAL_TREATISES,
  evaluateClassicalTextRules,
  type ClassicalRuleStatus,
  type ClassicalTreatiseId,
} from '../../astro/research/classicalTextRulesLibrary';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerAppPrint } from '../../utils/printHelper';

interface ClassicalTextLibraryViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

export const ClassicalTextLibraryView: React.FC<ClassicalTextLibraryViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const evaluated = useMemo(() => evaluateClassicalTextRules(chart), [chart]);

  const [selectedTreatise, setSelectedTreatise] = useState<'all' | ClassicalTreatiseId>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | ClassicalRuleStatus>('all');
  const [query, setQuery] = useState('');

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluated.filter((r) => {
      if (selectedTreatise !== 'all' && r.treatise !== selectedTreatise) return false;
      if (selectedStatus !== 'all' && r.evaluation.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        r.ruleId.toLowerCase().includes(q) ||
        r.treatise.toLowerCase().includes(q) ||
        r.titleEn.toLowerCase().includes(q) ||
        r.titleHi.toLowerCase().includes(q) ||
        r.simpleMeaningEn.toLowerCase().includes(q) ||
        r.conditionsEn.toLowerCase().includes(q)
      );
    });
  }, [evaluated, selectedTreatise, selectedStatus, query]);

  const activeCount = evaluated.filter((r) => r.evaluation.status === 'Active').length;
  const bhangaCount = evaluated.filter((r) => r.evaluation.status === 'Partial / Bhanga').length;

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 2 · शास्त्रीय ग्रंथ एवं नियम अनुसंधान पुस्तकालय (Module 4)'
            : 'Phase 2 · Astro Research & Classical Text Library (Module 4)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'सप्त-शास्त्रीय ग्रंथ एवं प्रमाणिक नियम पुस्तकालय (7 Classical Treatises)'
            : '7-Treatise Classical Text & Rule Research Library'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'बृहत् पाराशर होरा शास्त्र, फलदीपिका, बृहत् जातक, जातक पारिजात, सर्वार्थ चिंतामणि, उत्तर कालामृत और जैमिनी सूत्र के नियमों का सरल अर्थ, शर्तें, अपवाद, उदाहरण कुंडली व आपकी कुंडली में लाइव स्थिति।'
            : 'Every prediction rule anchored to BPHS, Phaladeepika, Brihat Jataka, Jataka Parijata, Sarvartha Chintamani, Uttara Kalamrita & Jaimini Sutras — showing conditions, Bhanga exceptions, benchmark examples & live chart status.'}
        </p>

        <div className="oj-page-actions-bar">
          <div className="oj-btn-group">
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('relationship-explorer')}
            >
              {isHi ? '1. ग्रह संबंध' : '1. Relationship'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('event-intelligence')}
            >
              {isHi ? '2. संयुक्त घटना' : '2. Event Engine'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('timing-research-lab')}
            >
              {isHi ? '3. घटना शोध' : '3. Timing Lab'}
            </button>
            <button type="button" className="oj-varga-btn is-active">
              {isHi ? '4. शास्त्रीय पुस्तकालय' : '4. Classical Library'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('rule-testing-centre')}
            >
              {isHi ? '5. नियम परीक्षण केंद्र' : '5. Rule Testing'}
            </button>
          </div>
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() => triggerAppPrint('AV Astro Vibe - Classical Text Library')}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Filters & Stats Bar */}
      <div className="oj-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ position: 'relative', flex: '1 1 250px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              className="text-input"
              style={{ width: '100%', paddingLeft: '36px' }}
              placeholder={isHi ? 'नियम, ग्रंथ या ID खोजें (उदा. Gajakesari, BPHS, Neechabhanga)...' : 'Search rule ID, treatise, condition, yoga...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="signal-pill favorable">
              <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
              {activeCount} {isHi ? 'सक्रिय' : 'Active'}
            </span>
            <span className="signal-pill balanced">
              {bhangaCount} {isHi ? 'आंशिक / भंग' : 'Partial / Bhanga'}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onNavigate('workstation', 'classical_texts')}
            >
              <BookOpen size={13} />
              <span style={{ marginLeft: '5px' }}>
                {isHi ? 'मूल संस्कृत ग्रंथ वाचक खोलें' : 'Open Full Scripture Reader'}
              </span>
            </button>
          </div>
        </div>

        {/* Treatise Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            className={`btn btn-sm ${selectedTreatise === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedTreatise('all')}
          >
            {isHi ? 'सभी 7 ग्रंथ' : 'All 7 Treatises'}
          </button>
          {CLASSICAL_TREATISES.map((tr) => (
            <button
              key={tr.id}
              type="button"
              className={`btn btn-sm ${selectedTreatise === tr.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedTreatise(tr.id)}
            >
              {isHi ? tr.labelHi : tr.id}
            </button>
          ))}
        </div>

        {/* Status Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {(
            [
              { id: 'all', labelEn: 'All Statuses', labelHi: 'सभी स्थितियाँ' },
              { id: 'Active', labelEn: 'Active in Current Chart', labelHi: 'वर्तमान कुंडली में सक्रिय' },
              { id: 'Partial / Bhanga', labelEn: 'Partial / Cancelled (Bhanga)', labelHi: 'आंशिक / भंग' },
              { id: 'Inactive', labelEn: 'Inactive', labelHi: 'निष्क्रिय' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              className={`btn btn-sm ${selectedStatus === st.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedStatus(st.id)}
              style={{ fontSize: '11.5px' }}
            >
              {isHi ? st.labelHi : st.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Rules List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredRules.map((rule) => {
          const st = rule.evaluation.status;
          const toneClass =
            st === 'Active' ? 'favorable' : st === 'Partial / Bhanga' ? 'balanced' : 'caution';

          return (
            <article
              key={rule.ruleId}
              className="oj-card"
              style={{ borderLeft: `4px solid ${st === 'Active' ? '#16a34a' : st === 'Partial / Bhanga' ? '#2563eb' : 'var(--border)'}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="badge badge-neutral mono">{rule.ruleId}</span>
                    <span className="badge badge-accent">{rule.treatise}</span>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{rule.citation}</span>
                  </div>
                  <h3 style={{ margin: '8px 0 4px', fontSize: '16px', fontWeight: 800 }}>
                    {isHi ? rule.titleHi : rule.titleEn}
                  </h3>
                </div>
                <span className={`signal-pill ${toneClass}`}>
                  {st}
                </span>
              </div>

              <p style={{ margin: '6px 0 10px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text)' }}>
                {isHi ? rule.simpleMeaningHi : rule.simpleMeaningEn}
              </p>

              {/* Conditions, Exceptions, Example Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                  gap: '10px',
                  fontSize: '12px',
                }}
              >
                <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)' }}>
                  <strong style={{ display: 'block', marginBottom: '4px', color: 'var(--text)' }}>
                    {isHi ? 'लागू होने की शर्तें (Conditions):' : 'Required Conditions:'}
                  </strong>
                  <span style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {isHi ? rule.conditionsHi : rule.conditionsEn}
                  </span>
                </div>

                <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px', color: '#be123c' }}>
                    <ShieldAlert size={13} />
                    <span>{isHi ? 'अपवाद व दोष-भंग (Exceptions):' : 'Exceptions & Bhanga:'}</span>
                  </strong>
                  <span style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {isHi ? rule.exceptionsBhangaHi : rule.exceptionsBhangaEn}
                  </span>
                </div>

                <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px', color: 'var(--accent)' }}>
                    <Library size={13} />
                    <span>{isHi ? 'उदाहरण कुंडली संदर्भ:' : 'Benchmark / Sample Note:'}</span>
                  </strong>
                  <span style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {isHi ? rule.sampleChartNoteHi : rule.sampleChartNoteEn}
                  </span>
                </div>
              </div>

              {/* Live Chart Evaluation & Software Engine Link */}
              <div
                style={{
                  marginTop: '10px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: st === 'Active' ? 'rgba(22, 163, 74, 0.08)' : 'var(--bg-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <div>
                  <strong>{isHi ? 'आपकी कुंडली में लाइव स्थिति:' : 'Live Status in Active Kundli:'}</strong>{' '}
                  {isHi ? rule.evaluation.statusReasonHi : rule.evaluation.statusReasonEn}
                </div>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Engine: {rule.engineModuleRef}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
