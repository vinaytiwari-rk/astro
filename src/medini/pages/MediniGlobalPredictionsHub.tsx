import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Globe, MinusCircle, Sparkles, Sun } from 'lucide-react';
import {
  computeCountrySimpleOutlook,
  MAIN_PREDICTION_COUNTRIES,
  type DetailedDomainPrediction,
  type PredictionPolarity,
} from '../forecasts/countryOutlookEngine';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import { computeMundaneAstrocartography, computeOuterPlanetCycles } from '../western/westernMundaneEngine';
import { MediniYearControl } from '../components/MediniYearControl';
import type { MediniSettings } from '../types';

export interface MediniGlobalPredictionsHubProps {
  settings: MediniSettings;
  isHi: boolean;
}

function getPolarityStyle(p: PredictionPolarity): { bg: string; fg: string; border: string; icon: React.ReactNode } {
  if (p === 'positive') {
    return {
      bg: 'rgba(212, 160, 23, 0.16)',
      fg: '#78350F',
      border: 'rgba(212, 160, 23, 0.55)',
      icon: <CheckCircle2 size={14} />,
    };
  }
  if (p === 'negative') {
    return {
      bg: 'rgba(220, 38, 38, 0.11)',
      fg: '#b91c1c',
      border: 'rgba(220, 38, 38, 0.35)',
      icon: <AlertTriangle size={14} />,
    };
  }
  return {
    bg: 'rgba(217, 119, 6, 0.12)',
    fg: '#b45309',
    border: 'rgba(217, 119, 6, 0.35)',
    icon: <MinusCircle size={14} />,
  };
}

export const MediniGlobalPredictionsHub: React.FC<MediniGlobalPredictionsHubProps> = ({ settings, isHi }) => {
  const [horizon, setHorizon] = useState<'daily' | 'weekly' | 'monthly' | 'annual'>('daily');
  const [selectedId, setSelectedId] = useState<string>(
    MAIN_PREDICTION_COUNTRIES.some((c) => c.countryId === settings.selectedCountryId)
      ? settings.selectedCountryId
      : 'IN'
  );

  useEffect(() => {
    if (MAIN_PREDICTION_COUNTRIES.some((c) => c.countryId === settings.selectedCountryId)) {
      setSelectedId(settings.selectedCountryId);
    }
  }, [settings.selectedCountryId]);

  const [targetYear, setTargetYear] = useState<number>(
    () => settings.referenceEpochYear || new Date().getUTCFullYear()
  );

  const nowMs = useMemo(() => {
    const now = new Date();
    if (targetYear === now.getUTCFullYear()) return now.getTime();
    return Date.UTC(targetYear, now.getUTCMonth(), now.getUTCDate(), 6, 0, 0);
  }, [targetYear]);

  const sharedContext = useMemo(() => {
    const sbcReport = computeSarvatobhadraReport({
      utcMs: nowMs,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    const outerCycles = computeOuterPlanetCycles(nowMs);
    const acgHits = computeMundaneAstrocartography(nowMs);
    const dt = new Date(nowMs);
    const bookRulebook = evaluateMediniBookRulebook({
      year: dt.getUTCFullYear(),
      monthZeroIndexed: dt.getUTCMonth(),
      utcMs: nowMs,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    const skyRadar = computeLiveSkyRadar({
      utcMs: nowMs,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return { sbcReport, outerCycles, acgHits, bookRulebook, skyRadar };
  }, [nowMs, settings.ayanamsa, settings.nodeMode]);

  const selectedCountry = useMemo(
    () => MAIN_PREDICTION_COUNTRIES.find((c) => c.countryId === selectedId) || MAIN_PREDICTION_COUNTRIES[0],
    [selectedId]
  );

  const activeOutlook = useMemo(
    () =>
      computeCountrySimpleOutlook({
        country: selectedCountry,
        utcMs: nowMs,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        ...sharedContext,
      }),
    [selectedCountry, nowMs, settings.ayanamsa, settings.nodeMode, sharedContext]
  );

  const activeSections: DetailedDomainPrediction[] =
    horizon === 'daily'
      ? activeOutlook.daily.sections
      : horizon === 'weekly'
        ? activeOutlook.weekly.sections
        : horizon === 'monthly'
          ? activeOutlook.monthly.sections
          : activeOutlook.annual.sections;

  const overallPolarity: PredictionPolarity =
    horizon === 'daily'
      ? activeOutlook.daily.overallPolarity
      : horizon === 'weekly'
        ? activeOutlook.weekly.overallPolarity
        : horizon === 'monthly'
          ? activeOutlook.monthly.overallPolarity
          : activeOutlook.annual.overallPolarity;

  const overallStyle = getPolarityStyle(overallPolarity);
  const overallText =
    overallPolarity === 'positive'
      ? (isHi ? 'समग्र संकेत: सकारात्मक (शुभ व अनुकूल)' : 'Overall Verdict: POSITIVE / FAVORABLE')
      : overallPolarity === 'negative'
        ? (isHi ? 'समग्र संकेत: नकारात्मक (सावधानी अपेक्षित)' : 'Overall Verdict: NEGATIVE / CAUTION ADVISED')
        : (isHi ? 'समग्र संकेत: मिश्रित (संतुलित व सतर्क)' : 'Overall Verdict: MIXED / WATCHFUL');

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Sparkles size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'देशवार विस्तृत मेदिनी भविष्यफल (दैनिक, साप्ताहिक, मासिक व वार्षिक)'
                : 'Detailed Country Predictions (Daily, Weekly, Monthly & Annual)'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'नीचे ड्रॉपडाउन से कोई भी देश और समय-अवधि चुनें — हर क्षेत्र के लिए स्पष्ट सकारात्मक/नकारात्मक स्थिति व विस्तृत विश्लेषण पढ़ें।'
                : 'Select any country and timeframe from the dropdown below to read detailed Positive / Mixed / Negative predictions.'}
            </p>
          </div>
        </div>

        {/* Clean Dropdown Selection Bar (No Table Clutter) */}
        <div className="av-medini-filter-row" style={{ marginTop: 12, gap: 12 }}>
          <label className="av-medini-field-inline">
            <span style={{ fontWeight: 700 }}>{isHi ? 'देश चुनें:' : 'Select Country:'}</span>
            <select
              aria-label={isHi ? 'देश चुनें' : 'Select Country'}
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={{ minWidth: 210, fontWeight: 600 }}
            >
              {MAIN_PREDICTION_COUNTRIES.map((c) => (
                <option key={c.countryId} value={c.countryId}>
                  {isHi ? `${c.nameHi} (${c.capital})` : `${c.nameEn} (${c.capital})`}
                </option>
              ))}
            </select>
          </label>

          <label className="av-medini-field-inline">
            <span style={{ fontWeight: 700 }}>{isHi ? 'अवधि चुनें:' : 'Timeframe:'}</span>
            <select
              aria-label={isHi ? 'अवधि चुनें' : 'Select Timeframe'}
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as 'daily' | 'weekly' | 'monthly' | 'annual')}
              style={{ minWidth: 180, fontWeight: 600 }}
            >
              <option value="daily">{isHi ? 'दैनिक भविष्यफल (Today)' : 'Daily Forecast (Today)'}</option>
              <option value="weekly">{isHi ? 'साप्ताहिक भविष्यफल (7 Days)' : 'Weekly Forecast (7 Days)'}</option>
              <option value="monthly">{isHi ? 'मासिक भविष्यफल (This Month)' : 'Monthly Forecast (This Month)'}</option>
              <option value="annual">{isHi ? 'वार्षिक भविष्यफल (Annual)' : 'Annual Forecast (Full Year)'}</option>
            </select>
          </label>

          <label className="av-medini-field-inline">
            <span style={{ fontWeight: 700 }}>{isHi ? 'वर्ष:' : 'Year:'}</span>
            <MediniYearControl year={targetYear} onChangeYear={setTargetYear} isHi={isHi} />
          </label>

          <div className="av-medini-actions-row">
            <button
              type="button"
              className={horizon === 'daily' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('daily')}
            >
              <Sun size={14} />
              <span>{isHi ? 'दैनिक' : 'Daily'}</span>
            </button>
            <button
              type="button"
              className={horizon === 'weekly' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('weekly')}
            >
              <Calendar size={14} />
              <span>{isHi ? 'साप्ताहिक' : 'Weekly'}</span>
            </button>
            <button
              type="button"
              className={horizon === 'monthly' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('monthly')}
            >
              <Calendar size={14} />
              <span>{isHi ? 'मासिक' : 'Monthly'}</span>
            </button>
            <button
              type="button"
              className={horizon === 'annual' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('annual')}
            >
              <Globe size={14} />
              <span>{isHi ? 'वार्षिक' : 'Annual'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Overall Verdict Banner + Detailed Cards */}
      <section className="av-medini-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            padding: '12px 14px',
            borderRadius: 12,
            background: overallStyle.bg,
            border: `1.5px solid ${overallStyle.border}`,
            color: overallStyle.fg,
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15 }}>
            {overallStyle.icon}
            <span>
              {isHi ? activeOutlook.country.nameHi : activeOutlook.country.nameEn} ({activeOutlook.country.capital}) — {overallText}
            </span>
          </div>
          <span style={{ fontSize: 12, fontWeight: 700 }}>
            {horizon === 'daily'
              ? new Date(nowMs).toISOString().slice(0, 10)
              : horizon === 'monthly'
                ? activeOutlook.monthly.lunationWindow
                : activeOutlook.annual.ingressSign}
          </span>
        </div>

        <div className="av-medini-stack" style={{ gap: 12 }}>
          {activeSections.map((sec, idx) => {
            const st = getPolarityStyle(sec.polarity);
            return (
              <div
                key={idx}
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: `1px solid ${st.border}`,
                  background: 'var(--bg-subtle, #f8fafc)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <strong style={{ fontSize: 14.5 }}>{isHi ? sec.titleHi : sec.titleEn}</strong>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: st.bg,
                      color: st.fg,
                      border: `1px solid ${st.border}`,
                    }}
                  >
                    {st.icon}
                    <span>{isHi ? sec.polarityLabelHi : sec.polarityLabelEn}</span>
                  </span>
                </div>
                {sec.items && sec.items.length > 0 ? (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {sec.items.map((item, iIdx) => {
                      const ist = item.polarity ? getPolarityStyle(item.polarity) : null;
                      return (
                        <div
                          key={iIdx}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 9,
                            background: 'var(--bg-card, #ffffff)',
                            border: `1px solid ${ist ? ist.border : 'var(--border, #e2e8f0)'}`,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                            <strong style={{ fontSize: 13, color: ist ? ist.fg : 'var(--text, #0f172a)' }}>
                              {isHi ? item.labelHi : item.labelEn}
                            </strong>
                          </div>
                          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                            {isHi ? item.textHi : item.textEn}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>
                    {isHi ? sec.detailHi : sec.detailEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
