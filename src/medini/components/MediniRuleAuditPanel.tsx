import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { MEDINI_RULE_STATUS_META } from '../classical/classicalSamhitaRegistry';
import type { MediniRuleAuditReport, RuleMatchState } from '../classical/mediniRuleEngine';
import type { ClassicalRuleStatus } from '../types';

interface MediniRuleAuditPanelProps {
  report: MediniRuleAuditReport;
  isHi: boolean;
}

const MATCH_STATE_META: Record<
  RuleMatchState,
  { labelEn: string; labelHi: string; color: string }
> = {
  matched: { labelEn: 'Matched', labelHi: 'सक्रिय / मिलान', color: '#059669' },
  partial: { labelEn: 'Partial', labelHi: 'आंशिक संकेत', color: '#0284c7' },
  contradictory: { labelEn: 'Contradictory / Tension', labelHi: 'मिश्रित / विरोधाभास', color: '#d97706' },
  not_matched: { labelEn: 'Not Matched', labelHi: 'असक्रिय', color: '#64748b' },
};

export const MediniRuleAuditPanel: React.FC<MediniRuleAuditPanelProps> = ({
  report,
  isHi,
}) => {
  const [matchFilter, setMatchFilter] = useState<RuleMatchState | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ClassicalRuleStatus | 'all'>('all');

  const filtered = useMemo(() => {
    return report.evaluations.filter((ev) => {
      if (matchFilter !== 'all' && ev.matchState !== matchFilter) return false;
      if (statusFilter !== 'all' && ev.ruleStatus !== statusFilter) return false;
      return true;
    });
  }, [report.evaluations, matchFilter, statusFilter]);

  return (
    <div className="av-medini-stack">
      {/* Objective Totals Strip (No Synthetic Weights or Percentages) */}
      <div className="av-medini-status-grid">
        <div className="av-medini-info-box">
          <strong>{isHi ? 'कुल परीक्षित नियम' : 'Rules Evaluated'}</strong>
          <div className="av-medini-stat-num">{report.totals.totalRulesEvaluated}</div>
          <p>{isHi ? 'सभी उपलब्ध नियम बिना छिपाए परीक्षित' : 'All active rules audited uniformly (no cherry-picking)'}</p>
        </div>
        <div className="av-medini-info-box">
          <strong>{isHi ? 'पूर्ण सक्रिय (Matched)' : 'Matched Rules'}</strong>
          <div className="av-medini-stat-num">{report.totals.matchedCount}</div>
          <p>
            Verified: {report.totals.verifiedSourceMatchedCount} · Interp: {report.totals.interpretationMatchedCount} · Exp: {report.totals.experimentalMatchedCount}
          </p>
        </div>
        <div className="av-medini-info-box">
          <strong>{isHi ? 'आंशिक व विरोधाभासी' : 'Partial / Contradictory'}</strong>
          <div className="av-medini-stat-num">
            {report.totals.partialCount} / {report.totals.contradictoryCount}
          </div>
          <p>{isHi ? 'असक्रिय नियम:' : 'Not Matched:'} {report.totals.notMatchedCount}</p>
        </div>
      </div>

      {/* Cross-Rule Contradictions */}
      {report.contradictions.length > 0 && (
        <div
          className="av-medini-info-box"
          style={{
            background: 'rgba(217, 119, 6, 0.08)',
            borderColor: 'rgba(217, 119, 6, 0.35)',
          }}
        >
          <strong style={{ color: '#b45309', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertTriangle size={15} />
            <span>{isHi ? 'परस्पर विरोधी शास्त्रीय संकेतों का विवरण' : 'Contradictory Indications Recorded for Audit'}</span>
          </strong>
          {report.contradictions.map((c, idx) => (
            <div key={idx} style={{ marginTop: '6px', fontSize: '12.5px' }}>
              <strong>{isHi ? c.topicHi : c.topicEn}:</strong>{' '}
              <span>{isHi ? c.auditNoteHi : c.auditNoteEn}</span>{' '}
              <span style={{ color: 'var(--text-muted)' }}>
                [{c.supportingRuleIds.join(', ')} vs {c.opposingRuleIds.join(', ')}]
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          aria-label="Match State Filter"
          className="av-medini-input"
          value={matchFilter}
          onChange={(e) => setMatchFilter(e.target.value as RuleMatchState | 'all')}
        >
          <option value="all">{isHi ? 'सभी मिलान स्थितियां' : 'All Match States'}</option>
          {Object.entries(MATCH_STATE_META).map(([k, meta]) => (
            <option key={k} value={k}>
              {isHi ? meta.labelHi : meta.labelEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Rule Provenance Status Filter"
          className="av-medini-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ClassicalRuleStatus | 'all')}
        >
          <option value="all">{isHi ? 'सभी नियम प्रामाणिकता वर्ग' : 'All Provenance Statuses'}</option>
          {Object.entries(MEDINI_RULE_STATUS_META).map(([k, meta]) => (
            <option key={k} value={k}>
              {isHi ? meta.labelHi : meta.labelEn}
            </option>
          ))}
        </select>
      </div>

      {/* Evaluated Rule Cards */}
      <div className="av-medini-stack">
        {filtered.map((ev) => {
          const matchMeta = MATCH_STATE_META[ev.matchState];
          const statusMeta = MEDINI_RULE_STATUS_META[ev.ruleStatus];
          return (
            <div
              key={ev.ruleId}
              className="av-medini-info-box"
              style={{ borderLeft: `4px solid ${matchMeta.color}`, display: 'flex', flexDirection: 'column', gap: '7px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                <strong>
                  <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                  <code>{ev.ruleId}</code> · {ev.chapterRef}
                </strong>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: `${matchMeta.color}1f`,
                      color: matchMeta.color,
                      border: `1px solid ${matchMeta.color}55`,
                    }}
                  >
                    {isHi ? matchMeta.labelHi : matchMeta.labelEn}
                  </span>
                  <span className={`av-medini-rule-badge ${statusMeta.badgeClass}`}>
                    {isHi ? statusMeta.labelHi : statusMeta.labelEn}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                <strong>{ev.sourceBookTitle}</strong> · {ev.verseRef} ·{' '}
                <strong>{isHi ? 'स्रोत:' : 'Citation:'}</strong> {ev.sourceReference}
              </div>

              {ev.activeTimeWindows.length > 0 && (
                <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <Clock size={12} />
                  <strong>{isHi ? 'समय अवधि:' : 'Time Windows:'}</strong>
                  <span>{ev.activeTimeWindows.join(' | ')}</span>
                </div>
              )}

              {/* Matched vs Unmatched vs Contradictory */}
              {ev.matchedConditions.length > 0 && (
                <div style={{ fontSize: '12px', color: '#065f46' }}>
                  {ev.matchedConditions.map((m, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '5px', alignItems: 'flex-start' }}>
                      <CheckCircle2 size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              )}

              {ev.unmatchedConditions.length > 0 && (
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  {ev.unmatchedConditions.map((u, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '5px', alignItems: 'flex-start' }}>
                      <XCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{u}</span>
                    </div>
                  ))}
                </div>
              )}

              {ev.contradictorySignals.length > 0 && (
                <div style={{ fontSize: '12px', color: '#b45309' }}>
                  {ev.contradictorySignals.map((cs, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '5px', alignItems: 'flex-start' }}>
                      <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{cs}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ fontSize: '12.2px' }}>
                <strong>{isHi ? 'शास्त्रीय व्याख्या:' : 'Classical Context:'}</strong>{' '}
                {isHi ? ev.explanationHi : ev.explanationEn}{' '}
                <span style={{ color: 'var(--text-muted)' }}>({ev.indicatedOutcome})</span>
              </div>

              <div style={{ fontSize: '11px', color: '#0f766e', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={12} />
                <span>
                  {isHi ? 'ग्रह:' : 'Bodies:'} {ev.applicablePlanets.join(', ') || '-'} ·{' '}
                  {isHi ? 'क्षेत्र:' : 'Regions:'} {ev.applicableRegions.join(', ')} ·{' '}
                  {isHi ? 'समीक्षक:' : 'Reviewer:'} {ev.reviewer}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
