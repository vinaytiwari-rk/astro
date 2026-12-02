import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, FileText, GitBranch, Lock, ShieldCheck } from 'lucide-react';
import { loadHistoricalEvents } from '../events/historicalEventStore';
import { generateStructuredForecastDraft } from '../forecasts/mediniForecastEngine';
import {
  createForecastRevision,
  loadPublishedForecasts,
  loadVerificationRecords,
  publishImmutableForecast,
  recordForecastVerification,
  summarizeVerificationLedger,
  verifyForecastSnapshotIntegrity,
} from '../forecasts/mediniForecastStore';
import type {
  MediniForecastReportType,
  MediniPublishedForecast,
  MediniVerificationOutcome,
  MediniVerificationRecord,
} from '../forecasts/mediniForecastTypes';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { ClassicalSamhitaRule, MediniSettings } from '../types';

interface MediniForecastsViewProps {
  settings: MediniSettings;
  experimentalRules?: ClassicalSamhitaRule[];
  isHi: boolean;
}

const REPORT_TYPES: ReadonlyArray<{ id: MediniForecastReportType; labelEn: string; labelHi: string }> = [
  { id: 'annual_samvatsara', labelEn: 'Annual Samvatsara & Mesha Outlook', labelHi: 'वार्षिक संवत्सर एवं मेष संक्रांति पूर्वानुमान' },
  { id: 'monthly_sankranti', labelEn: 'Monthly Sankranti Outlook', labelHi: 'मासिक संक्रांति पूर्वानुमान' },
  { id: 'ardra_monsoon', labelEn: 'Monsoon Exploratory Brief (Ardra)', labelHi: 'मानसून अन्वेषणात्मक विवरण (आर्द्रा)' },
  { id: 'eclipse_window', labelEn: 'Eclipse Window Monitor', labelHi: 'ग्रहण-अवधि तुलनात्मक निगरानी' },
  { id: 'national_cycle', labelEn: 'National Chart & Slow Transits', labelHi: 'राष्ट्रीय कुंडली व दीर्घकालिक गोचर' },
];

export const MediniForecastsView: React.FC<MediniForecastsViewProps> = ({
  settings,
  experimentalRules,
  isHi,
}) => {
  const [reportType, setReportType] = useState<MediniForecastReportType>('annual_samvatsara');
  const [countryId, setCountryId] = useState<string>(settings.selectedCountryId || 'IN');
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [month, setMonth] = useState<number>(4);

  const [publishedForecasts, setPublishedForecasts] = useState<MediniPublishedForecast[]>(() =>
    loadPublishedForecasts(),
  );
  const [verifications, setVerifications] = useState<MediniVerificationRecord[]>(() =>
    loadVerificationRecords(),
  );
  const [historicalEvents] = useState(() => loadHistoricalEvents());

  const [revisionParentId, setRevisionParentId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Verification form state
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verOutcome, setVerOutcome] = useState<MediniVerificationOutcome>('inconclusive');
  const [verEventId, setVerEventId] = useState<string>('');
  const [verReviewer, setVerReviewer] = useState<string>('AV Medini Research Audit');
  const [verNotes, setVerNotes] = useState<string>('');

  const draft = useMemo(
    () =>
      generateStructuredForecastDraft({
        reportType,
        year,
        month,
        countryId,
        settings: { ...settings, selectedCountryId: countryId },
        customRules: experimentalRules,
      }),
    [reportType, year, month, countryId, settings, experimentalRules],
  );

  const verSummary = useMemo(() => summarizeVerificationLedger(verifications), [verifications]);

  function handlePublishImmutable() {
    if (revisionParentId) {
      const rev = createForecastRevision(revisionParentId, draft);
      setPublishedForecasts(loadPublishedForecasts());
      setRevisionParentId(null);
      setStatusBanner(
        `Published immutable revision v${rev.forecastVersion} (${rev.forecastId}) linked to parent ${rev.parentForecastId}. Original v1 remains unchanged.`,
      );
      return;
    }
    const pub = publishImmutableForecast(draft);
    setPublishedForecasts(loadPublishedForecasts());
    setStatusBanner(`Locked & published immutable v1 snapshot (${pub.forecastId}) [${pub.contentIntegrityHash}].`);
  }

  function handleSaveVerification(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyingId) return;
    const matchedEvt = verEventId ? historicalEvents.find((ev) => ev.id === verEventId) : undefined;
    recordForecastVerification({
      forecastId: verifyingId,
      outcome: verOutcome,
      matchedEventId: matchedEvt?.id ?? null,
      matchedEventTitle: matchedEvt?.title ?? null,
      reviewer: verReviewer,
      reviewNotes: verNotes,
    });
    setVerifications(loadVerificationRecords());
    setVerifyingId(null);
    setVerNotes('');
    setVerEventId('');
  }

  return (
    <div className="av-medini-stack">
      {/* Studio Card */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <Calendar size={14} />
          <span>{isHi ? 'वार्षिक एवं मासिक पूर्वानुमान तथा अपरिवर्तनीय स्नैपशॉट (Phase 8)' : 'ANNUAL & MONTHLY FORECASTS + IMMUTABLE VERSIONED SNAPSHOTS (PHASE 8)'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi
            ? 'संरचित खगोलीय पूर्वानुमान एवं सत्यापन लॉग'
            : 'Structured Mundane Forecast Generator & Immutable Publication Ledger'}
        </h1>
        <p className="av-medini-workspace-desc">
          {isHi
            ? 'प्रकाशित स्नैपशॉट अपरिवर्तनीय (Immutable) रहते हैं और उनमें परीक्षण योग्य मानदंड, शास्त्रीय विरोधाभास, चार्ट अनिश्चितता व बिना किसी काल्पनिक सटीकता प्रतिशत के निष्पक्ष सीमाएं शामिल होती हैं।'
            : 'Published snapshots are permanently locked with integrity hashes, falsifiable verification criteria, contradictory rule factors, and explicit chart-time uncertainties—never fake accuracy percentages. Amendments create linked v+1 revisions.'}
        </p>

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end' }}>
          <label style={{ fontSize: '12px', fontWeight: 600 }}>
            {isHi ? 'रिपोर्ट प्रकार:' : 'Report Type:'}
            <select
              className="av-medini-input"
              style={{ display: 'block', marginTop: '4px' }}
              value={reportType}
              onChange={(e) => setReportType(e.target.value as MediniForecastReportType)}
            >
              {REPORT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {isHi ? t.labelHi : t.labelEn}
                </option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: '12px', fontWeight: 600 }}>
            {isHi ? 'देश:' : 'Country:'}
            <select
              className="av-medini-input"
              style={{ display: 'block', marginTop: '4px' }}
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
            >
              {MEDINI_COUNTRIES.map((c) => (
                <option key={c.countryId} value={c.countryId}>
                  {c.nameEn} ({c.countryId})
                </option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: '12px', fontWeight: 600 }}>
            {isHi ? 'वर्ष:' : 'Year:'}
            <input
              type="number"
              className="av-medini-input"
              style={{ display: 'block', marginTop: '4px', width: '92px' }}
              min={1950}
              max={2050}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2026)}
            />
          </label>

          {reportType === 'monthly_sankranti' && (
            <label style={{ fontSize: '12px', fontWeight: 600 }}>
              {isHi ? 'माह:' : 'Month (1–12):'}
              <input
                type="number"
                className="av-medini-input"
                style={{ display: 'block', marginTop: '4px', width: '80px' }}
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(Math.min(Math.max(Number(e.target.value) || 1, 1), 12))}
              />
            </label>
          )}

          <button type="button" className="av-medini-pill" onClick={handlePublishImmutable}>
            <Lock size={12} />{' '}
            {revisionParentId
              ? isHi
                ? 'संशोधित संस्करण प्रकाशित करें'
                : 'Publish Versioned Revision (v+1)'
              : isHi
                ? 'स्नैपशॉट लॉक व प्रकाशित करें'
                : 'Lock & Publish Immutable Snapshot'}
          </button>

          {revisionParentId && (
            <button type="button" className="av-medini-pill" onClick={() => setRevisionParentId(null)}>
              Cancel Revision
            </button>
          )}
        </div>

        {statusBanner && (
          <div className="av-medini-info-box" style={{ borderColor: 'rgba(16, 185, 129, 0.45)', background: 'rgba(16, 185, 129, 0.08)' }}>
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            <span>{statusBanner}</span>
          </div>
        )}

        {/* Live Structured Draft Preview */}
        <div className="av-medini-status-grid">
          <div className="av-medini-info-box">
            <strong>
              <FileText size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              {draft.title}
            </strong>
            <div style={{ fontSize: '11.5px', marginTop: '6px', lineHeight: 1.55 }}>
              <div><strong>Period Window:</strong> {draft.periodStart} → {draft.periodEnd}</div>
              <div><strong>Astronomical Reference:</strong> {draft.snapshotSummary}</div>
              <div><strong>Uncertainties:</strong> {draft.uncertainties}</div>
              <div><strong>Limitations:</strong> {draft.limitations}</div>
            </div>
          </div>

          <div className="av-medini-info-box">
            <strong>{isHi ? 'परीक्षण योग्य मानदंड (Falsifiable Criteria)' : 'Falsifiable Expected Verification Criteria'}</strong>
            <ul style={{ margin: '6px 0 0 16px', fontSize: '11.5px', lineHeight: 1.5 }}>
              {draft.expectedCriteria.map((c) => (
                <li key={c.criterionId}>
                  <strong>[{c.category}]</strong> {c.geographicScope} ({c.timeWindowStart}..{c.timeWindowEnd}):{' '}
                  {c.measurableCondition}
                </li>
              ))}
            </ul>
            <div style={{ fontSize: '11px', marginTop: '8px', opacity: 0.85 }}>
              <strong>Rules Audited:</strong> {draft.ruleProvenance.length} ({draft.ruleProvenance.filter((r) => r.evaluationState === 'matched').length} matched,{' '}
              {draft.ruleProvenance.filter((r) => r.evaluationState === 'contradictory').length} contradictory)
            </div>
          </div>
        </div>
      </div>

      {/* Immutable Publication Ledger */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <ShieldCheck size={14} />
          <span>{isHi ? `अपरिवर्तनीय पूर्वानुमान बही (${publishedForecasts.length})` : `IMMUTABLE SNAPSHOT LEDGER (${publishedForecasts.length})`}</span>
        </div>

        <div className="av-medini-info-box" style={{ fontSize: '12px' }}>
          <strong>Outcome Ledger Summary:</strong> {verSummary.smallSampleDisclosure}
        </div>

        {publishedForecasts.length === 0 ? (
          <div className="av-medini-info-box">
            {isHi
              ? 'अभी कोई अपरिवर्तनीय स्नैपशॉट प्रकाशित नहीं हुआ है। ऊपर "स्नैपशॉट लॉक व प्रकाशित करें" पर क्लिक करें।'
              : 'No immutable forecast snapshots published yet. Lock & publish the live structured draft above to record an immutable v1 entry.'}
          </div>
        ) : (
          <div className="av-medini-status-grid">
            {publishedForecasts.map((fc) => {
              const intact = verifyForecastSnapshotIntegrity(fc);
              const fcVers = verifications.filter((v) => v.forecastId === fc.forecastId);
              return (
                <div key={fc.forecastId} className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <strong>{fc.title}</strong>
                    <span className="av-medini-pill" style={{ fontSize: '10px', flexShrink: 0 }}>
                      v{fc.forecastVersion} · {intact ? 'Integrity OK' : 'Tamper Alert'}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', opacity: 0.8 }}>
                    <div><strong>ID:</strong> <code>{fc.forecastId}</code> {fc.parentForecastId ? `← parent: ${fc.parentForecastId}` : ''}</div>
                    <div><strong>Published UTC:</strong> {fc.publishedAtUtc} | <strong>Hash:</strong> <code>{fc.contentIntegrityHash}</code></div>
                    <div><strong>Window:</strong> {fc.periodStart} → {fc.periodEnd} | Engine: {fc.engineVersion}</div>
                  </div>
                  <pre style={{ whiteSpace: 'pre-wrap', fontSize: '11px', background: 'rgba(15,23,42,0.05)', padding: '8px', borderRadius: '6px', margin: 0, maxHeight: '140px', overflowY: 'auto' }}>
                    {fc.originalText}
                  </pre>

                  {fcVers.length > 0 && (
                    <div style={{ fontSize: '11px', borderTop: '1px solid rgba(148,163,184,0.25)', paddingTop: '6px' }}>
                      <strong>Recorded Verifications ({fcVers.length}):</strong>
                      {fcVers.map((v) => (
                        <div key={v.verificationId}>
                          • <strong>[{v.outcome}]</strong> {v.reviewNotes} ({v.reviewer}, {v.verifiedAtUtc.slice(0, 10)})
                          {v.matchedEventTitle ? ` — Event: ${v.matchedEventTitle}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                    <button
                      type="button"
                      className="av-medini-pill"
                      onClick={() => {
                        setRevisionParentId(fc.forecastId);
                        setCountryId(fc.countryId);
                        setYear(fc.year);
                        setReportType(fc.reportType);
                        if (fc.month) setMonth(fc.month);
                      }}
                    >
                      <GitBranch size={12} /> {isHi ? 'संशोधित संस्करण (v+1) बनाएँ' : 'Create Revision (v+1)'}
                    </button>
                    <button
                      type="button"
                      className="av-medini-pill"
                      onClick={() => setVerifyingId(fc.forecastId)}
                    >
                      {isHi ? 'परिणाम सत्यापन दर्ज करें' : 'Record Verification Outcome'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {verifyingId && (
          <form className="av-medini-info-box" onSubmit={handleSaveVerification} style={{ marginTop: '10px', borderColor: 'rgba(14,165,233,0.45)' }}>
            <strong>Record Objective Outcome for <code>{verifyingId}</code></strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', marginTop: '8px' }}>
              <label style={{ fontSize: '12px' }}>
                Outcome Classification
                <select className="av-medini-input" style={{ width: '100%' }} value={verOutcome} onChange={(e) => setVerOutcome(e.target.value as MediniVerificationOutcome)}>
                  <option value="match">match</option>
                  <option value="partial_match">partial_match</option>
                  <option value="miss">miss</option>
                  <option value="false_positive">false_positive</option>
                  <option value="inconclusive">inconclusive</option>
                </select>
              </label>
              <label style={{ fontSize: '12px' }}>
                Link Verified Historical Event (Optional)
                <select className="av-medini-input" style={{ width: '100%' }} value={verEventId} onChange={(e) => setVerEventId(e.target.value)}>
                  <option value="">None / External Indicator</option>
                  {historicalEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventStartUtc.slice(0, 10)} — {ev.title}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: '12px' }}>
                Reviewer *
                <input className="av-medini-input" style={{ width: '100%' }} required value={verReviewer} onChange={(e) => setVerReviewer(e.target.value)} />
              </label>
            </div>
            <label style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
              Objective Verification Notes (Compare against Expected Criteria) *
              <textarea className="av-medini-input" style={{ width: '100%', minHeight: '60px' }} required value={verNotes} onChange={(e) => setVerNotes(e.target.value)} />
            </label>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button type="submit" className="av-medini-pill">Save Immutable Verification</button>
              <button type="button" className="av-medini-pill" onClick={() => setVerifyingId(null)}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
