import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, ShieldCheck } from 'lucide-react';
import {
  CLASSICAL_SAMHITA_SOURCES,
  filterClassicalRules,
  MEDINI_RULE_CATEGORIES,
  MEDINI_RULE_STATUS_META,
} from '../classical/classicalSamhitaRegistry';
import type {
  ClassicalRuleStatus,
  ClassicalSamhitaRule,
  MediniRuleCategory,
} from '../types';
import { MediniBookRulebookView } from './MediniBookRulebookView';

interface MediniClassicalLibraryViewProps {
  experimentalRules: ClassicalSamhitaRule[];
  onAddExperimentalRule: (
    rule: Omit<ClassicalSamhitaRule, 'ruleStatus' | 'sourceId'> & { ruleStatus?: 'experimental' }
  ) => void;
  isHi: boolean;
}

export const MediniClassicalLibraryView: React.FC<MediniClassicalLibraryViewProps> = ({
  experimentalRules,
  onAddExperimentalRule,
  isHi,
}) => {
  const [statusFilter, setStatusFilter] = useState<ClassicalRuleStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<MediniRuleCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [chapterRef, setChapterRef] = useState('');
  const [translation, setTranslation] = useState('');
  const [outcome, setOutcome] = useState('');
  const [category, setCategory] = useState<MediniRuleCategory>('planetary_conjunctions');
  const [geography, setGeography] = useState('Global');

  const rules = useMemo(
    () =>
      filterClassicalRules({
        status: statusFilter,
        category: categoryFilter,
        query,
        customRules: experimentalRules,
      }),
    [statusFilter, categoryFilter, query, experimentalRules]
  );

  const handleCreateExperimental = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterRef.trim() || !translation.trim() || !outcome.trim()) return;
    onAddExperimentalRule({
      ruleId: `EXP-USER-${Date.now()}`,
      chapterRef: chapterRef.trim(),
      verseRef: 'User-entered research hypothesis (not classical scripture)',
      verifiedTranslation: translation.trim(),
      explanationEn: outcome.trim(),
      explanationHi: outcome.trim(),
      conditions: [{ key: 'hypothesis', operator: 'custom', valueSummary: chapterRef.trim() }],
      applicableCategory: category,
      applicableGeography: geography.trim() || 'Global',
      indicatedOutcome: outcome.trim(),
      ruleStatus: 'experimental',
      reviewer: 'Local Researcher',
      sourceReference: 'User Experimental Notebook',
    });
    setChapterRef('');
    setTranslation('');
    setOutcome('');
    setShowAddForm(false);
  };

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <BookOpen size={14} />
          <span>{isHi ? 'बृहत् संहिता व शास्त्रीय ग्रंथ पंजीकरण' : 'CLASSICAL SAMHITA RULE REGISTRY'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi ? 'मेदिनी शास्त्रीय शोध पुस्तकालय' : 'Classical Research Library (Strict Source Provenance)'}
        </h1>
        <p className="av-medini-workspace-desc">
          {isHi
            ? 'प्रत्येक नियम ग्रंथ, लेखक, संस्करण, स्थिति (प्रमाणित / व्याख्या / प्रायोगिक / निरस्त) व परीक्षक के साथ दर्ज है। कोई काल्पनिक श्लोक या अध्याय संख्या नहीं बनाई गई है।'
            : 'Every rule tracks Source Book, Author, Edition, Chapter/Verse verification scope, Conditions, Reviewer, and Status. Experimental ideas never turn silently into verified scripture.'}
        </p>

        {/* Primary Literature Sources */}
        <div className="av-medini-status-grid">
          {CLASSICAL_SAMHITA_SOURCES.map((src) => (
            <div key={src.sourceId} className="av-medini-info-box">
              <strong>{src.bookTitleEn} ({src.bookTitleSa})</strong>
              <p>{src.author} · {src.edition}</p>
              <p style={{ fontSize: '11.5px' }}>{src.verificationNotes}</p>
            </div>
          ))}
        </div>

        {/* Filter Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <select
            aria-label="Rule Status Filter"
            className="av-medini-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ClassicalRuleStatus | 'all')}
          >
            <option value="all">{isHi ? 'सभी स्थितियाँ' : 'All Statuses'}</option>
            {Object.entries(MEDINI_RULE_STATUS_META).map(([st, meta]) => (
              <option key={st} value={st}>{isHi ? meta.labelHi : meta.labelEn}</option>
            ))}
          </select>

          <select
            aria-label="Rule Category Filter"
            className="av-medini-input"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as MediniRuleCategory | 'all')}
          >
            <option value="all">{isHi ? 'सभी विषय' : 'All Categories'}</option>
            {MEDINI_RULE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>{isHi ? cat.labelHi : cat.labelEn}</option>
            ))}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '200px' }}>
            <Search size={14} />
            <input
              type="text"
              className="av-medini-input"
              style={{ flex: 1 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'नियम, अध्याय या विषय खोजें...' : 'Search rule ID, Adhyaya, topic...'}
            />
          </div>

          <button
            type="button"
            className="av-medini-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus size={14} />
            <span>{isHi ? 'प्रायोगिक शोध नियम जोड़ें' : 'Add Experimental Hypothesis'}</span>
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleCreateExperimental} className="av-medini-info-box" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            <input
              type="text"
              className="av-medini-input"
              placeholder={isHi ? 'नियम शीर्षक / संदर्भ' : 'Hypothesis Title / Reference'}
              value={chapterRef}
              onChange={(e) => setChapterRef(e.target.value)}
              required
            />
            <select
              className="av-medini-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as MediniRuleCategory)}
            >
              {MEDINI_RULE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>{isHi ? cat.labelHi : cat.labelEn}</option>
              ))}
            </select>
            <input
              type="text"
              className="av-medini-input"
              placeholder={isHi ? 'भूगोल (जैसे Global, India)' : 'Applicable Geography'}
              value={geography}
              onChange={(e) => setGeography(e.target.value)}
            />
            <input
              type="text"
              className="av-medini-input"
              placeholder={isHi ? 'परीक्षण शर्त व व्याख्या' : 'Testable Statement / Translation'}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              required
            />
            <input
              type="text"
              className="av-medini-input"
              placeholder={isHi ? 'अपेक्षित संकेत (Outcome)' : 'Indicated Outcome Hypothesis'}
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              required
            />
            <button type="submit" className="av-medini-btn-primary">
              {isHi ? 'Experimental के रूप में सहेजें' : 'Save as Experimental'}
            </button>
          </form>
        )}

        {/* Rule Registry Cards */}
        <div className="av-medini-status-grid">
          {rules.map((r) => {
            const meta = MEDINI_RULE_STATUS_META[r.ruleStatus];
            const src = CLASSICAL_SAMHITA_SOURCES.find((s) => s.sourceId === r.sourceId);
            return (
              <div key={r.ruleId} className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <strong><code>{r.ruleId}</code> · {r.chapterRef}</strong>
                  <span className={`av-medini-rule-badge ${meta.badgeClass}`}>
                    {isHi ? meta.labelHi : meta.labelEn}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  <strong>{src?.bookTitleEn}</strong> · {r.verseRef}
                </div>
                <div style={{ fontSize: '12.5px' }}>{r.verifiedTranslation}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isHi ? r.explanationHi : r.explanationEn}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  <strong>{isHi ? 'भूगोल:' : 'Geography:'}</strong> {r.applicableGeography} ·{' '}
                  <strong>{isHi ? 'संकेत:' : 'Outcome:'}</strong> {r.indicatedOutcome}
                </div>
                <div style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px', color: '#0f766e' }}>
                  <ShieldCheck size={12} />
                  <span>{r.reviewer} · {r.sourceReference}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <MediniBookRulebookView isHi={isHi} />
    </div>
  );
};
