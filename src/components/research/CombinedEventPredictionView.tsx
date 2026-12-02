import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Printer,
  Sparkles,
} from 'lucide-react';
import { computeCombinedEventPredictions } from '../../astro/research/combinedEventPredictionEngine';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';
import { DateDmyInput } from '../DateDmyInput';

interface CombinedEventPredictionViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

export const CombinedEventPredictionView: React.FC<
  CombinedEventPredictionViewProps
> = ({ chart, onNavigate }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [targetDate, setTargetDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [expandedExplanationId, setExpandedExplanationId] = useState<string>('career_change');

  const report = useMemo(
    () => computeCombinedEventPredictions(chart, targetDate),
    [chart, targetDate]
  );

  const mdLord = report.activeDasha.mahadasha?.lord;
  const adLord = report.activeDasha.antardasha?.lord;
  const pdLord = report.activeDasha.pratyantardasha?.lord;
  const sdLord = report.activeDasha.sookshma?.lord;

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header Banner */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 1 · संयुक्त भविष्यवाणी व स्पष्टीकरण इंजन (Module 2)'
            : 'Phase 1 · Prediction Intelligence & Explanation Engine (Module 2)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'संयुक्त जीवन घटना फलादेश एवं कारण विश्लेषण'
            : 'Combined Event Prediction Engine & Transparent Explanation'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'केवल एक ग्रह देखने के बजाय जन्म कुंडली (Natal) + सक्रिय दशा (Dasha) + गोचर (Transit) + वर्ग कुंडली (D9/D10/D7) चारों को मिलाकर सटीक संभावना और उसके पीछे का पूरा कारण जानें।'
            : 'Synthesizes Natal Promise, Vimshottari Dasha, Jupiter/Saturn/Rahu Transits, and Divisional Confirmation together for major life events — with a full inspectable explanation of why and any opposing signals.'}
        </p>

        <div className="oj-page-actions-bar">
          <div className="oj-btn-group">
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('relationship-explorer')}
            >
              {isHi ? '1. ग्रह संबंध अन्वेषक' : '1. Relationship Explorer'}
            </button>
            <button type="button" className="oj-varga-btn is-active">
              {isHi ? '2. संयुक्त घटना फलादेश' : '2. Combined Event Engine'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('timing-research-lab')}
            >
              {isHi ? '3. जीवन घटना शोध प्रयोगशाला' : '3. Life Events Lab'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('classical-library')}
            >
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
            onClick={() => triggerAppPrint('AV Astro Vibe - Combined Event Intelligence')}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Target Date & Active 4-Tier Dasha Strip */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Sparkles size={16} style={{ color: 'var(--accent)' }} />
          <strong style={{ fontSize: '13px' }}>
            {isHi ? 'सक्रिय दशा श्रृंखला:' : 'Active Vimshottari Chain:'}
          </strong>
          <span className="badge badge-neutral">
            {mdLord ? trPlanet(mdLord, lang) : '-'} MD → {adLord ? trPlanet(adLord, lang) : '-'} AD →{' '}
            {pdLord ? trPlanet(pdLord, lang) : '-'} PD
            {sdLord ? ` → ${trPlanet(sdLord, lang)} SD` : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={14} className="muted" />
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            {isHi ? 'लक्ष्य तिथि चुनें:' : 'Evaluate Date:'}
          </span>
          <DateDmyInput
            compact
            className="select-compact mono"
            value={targetDate}
            ariaLabel={isHi ? 'लक्ष्य तिथि' : 'Evaluation Date'}
            onChange={setTargetDate}
          />
        </div>
      </div>

      {/* Event Prediction Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: '14px',
        }}
      >
        {report.predictions.map((pred) => {
          const isOpen = expandedExplanationId === pred.id;
          const bandTone =
            pred.combinedScore >= 75
              ? 'favorable'
              : pred.combinedScore >= 60
                ? 'balanced'
                : 'caution';

          return (
            <article
              key={pred.id}
              className="oj-card"
              style={{
                borderLeft: '4px solid var(--accent)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {/* Title & Combined Conviction Score */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800 }}>
                    {isHi ? pred.titleHi : pred.titleEn}
                  </h3>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {isHi ? pred.windowSummaryHi : pred.windowSummaryEn}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent)' }}>
                    {pred.combinedScore}%
                  </div>
                  <span className={`signal-pill ${bandTone}`}>
                    {isHi ? pred.convictionBandHi : pred.convictionBand}
                  </span>
                </div>
              </div>

              {/* 4-Layer Breakdown Bars */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: '6px',
                  fontSize: '11px',
                }}
              >
                {[
                  { label: isHi ? 'जन्म' : 'Natal', val: pred.natalScore },
                  { label: isHi ? 'दशा' : 'Dasha', val: pred.dashaScore },
                  { label: isHi ? 'गोचर' : 'Transit', val: pred.transitScore },
                  { label: pred.primaryVarga, val: pred.vargaScore },
                ].map((b) => (
                  <div
                    key={b.label}
                    style={{
                      padding: '6px',
                      borderRadius: '8px',
                      background: 'var(--bg-subtle)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{b.label}</div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>{b.val}%</strong>
                  </div>
                ))}
              </div>

              {/* Quick Why Toggle Button */}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setExpandedExplanationId(isOpen ? '' : pred.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  fontWeight: 700,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <HelpCircle size={14} />
                  <span>
                    {isHi
                      ? 'यह निष्कर्ष क्यों निकला? (Explanation देखें)'
                      : 'Why This Prediction? (Inspect Explanation)'}
                  </span>
                </span>
                {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {/* Transparent Explanation Drawer Content */}
              {isOpen && (
                <div
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    fontSize: '12px',
                  }}
                >
                  <div style={{ lineHeight: 1.55, color: 'var(--text)' }}>
                    <strong>{isHi ? 'तार्किक सार:' : 'Reasoning Synthesis:'}</strong>{' '}
                    {isHi ? pred.explanation.whySummaryHi : pred.explanation.whySummaryEn}
                  </div>

                  {/* Active Houses & Responsible Grahas */}
                  <div>
                    <strong style={{ display: 'block', marginBottom: '4px' }}>
                      {isHi ? 'सक्रिय भाव व जिम्मेदार ग्रह:' : 'Active Houses & Responsible Grahas:'}
                    </strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {pred.explanation.activeHouses.map((ah) => (
                        <span key={ah.house} className="badge badge-neutral" style={{ fontSize: '11px' }}>
                          H{ah.house}: {isHi ? ah.reasonHi : ah.reasonEn}
                        </span>
                      ))}
                      {pred.explanation.responsiblePlanets.map((rp) => (
                        <span key={rp.planet} className="badge badge-accent" style={{ fontSize: '11px' }}>
                          {trPlanet(rp.planet, lang)}: {isHi ? rp.reasonHi : rp.reasonEn}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Confirming vs Opposing Signals */}
                  {pred.explanation.confirmingSignals.length > 0 && (
                    <div>
                      <strong style={{ color: '#15803d', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                        <CheckCircle2 size={13} />
                        <span>{isHi ? 'पुष्टि करने वाले संकेत (Confirming):' : 'Confirming Signals:'}</span>
                      </strong>
                      <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.55 }}>
                        {pred.explanation.confirmingSignals.map((sig, i) => (
                          <li key={i}>{isHi ? sig.hi : sig.en}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <strong style={{ color: '#be123c', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                      <AlertTriangle size={13} />
                      <span>{isHi ? 'विरोधी संकेत एवं सावधानियां (Counter-Signals):' : 'Opposing Signals & Uncertainty:'}</span>
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.55 }}>
                      {pred.explanation.opposingSignals.map((sig, i) => (
                        <li key={i}>{isHi ? sig.hi : sig.en}</li>
                      ))}
                    </ul>
                    <div style={{ marginTop: '6px', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      <strong>{isHi ? 'अनिश्चितता सीमा:' : 'Uncertainty Note:'}</strong>{' '}
                      {isHi ? pred.explanation.uncertaintyHi : pred.explanation.uncertaintyEn}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
