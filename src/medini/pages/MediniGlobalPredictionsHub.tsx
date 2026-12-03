import React, { useMemo, useState } from 'react';
import { Calendar, Globe, Sparkles, Sun } from 'lucide-react';
import {
  computeCountrySimpleOutlook,
  MAIN_PREDICTION_COUNTRIES,
  type MainCountryMeta,
} from '../forecasts/countryOutlookEngine';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import { computeMundaneAstrocartography, computeOuterPlanetCycles } from '../western/westernMundaneEngine';
import type { MediniSettings } from '../types';

export interface MediniGlobalPredictionsHubProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniGlobalPredictionsHub: React.FC<MediniGlobalPredictionsHubProps> = ({ settings, isHi }) => {
  const [horizon, setHorizon] = useState<'daily' | 'monthly' | 'annual'>('daily');
  const [selectedId, setSelectedId] = useState<string>(
    MAIN_PREDICTION_COUNTRIES.some((c) => c.countryId === settings.selectedCountryId)
      ? settings.selectedCountryId
      : 'IN'
  );

  const nowMs = useMemo(() => Date.now(), []);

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

  const allOutlooks = useMemo(() => {
    return MAIN_PREDICTION_COUNTRIES.map((country: MainCountryMeta) =>
      computeCountrySimpleOutlook({
        country,
        utcMs: nowMs,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        ...sharedContext,
      })
    );
  }, [nowMs, settings.ayanamsa, settings.nodeMode, sharedContext]);

  const activeOutlook = useMemo(
    () => allOutlooks.find((o) => o.country.countryId === selectedId) || allOutlooks[0],
    [allOutlooks, selectedId]
  );

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Sparkles size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'सरल भाषा में प्रमुख देशों का दैनिक, मासिक व वार्षिक भविष्यफल'
                : 'Simple-Language Daily, Monthly & Annual Predictions (10 Main Countries)'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'वैदिक (गोचर, सर्वतोभद्र चक्र, नववर्ष, दीपावली कुंडली) और वेस्टर्न (Aries Ingress, Lunations, Outer Cycles, ACG) का सरल संश्लेषण।'
                : 'Plain-language synthesis combining Vedic (Gochar, Sarvatobhadra, Nav-Varsh, Diwali New Moon) and Western (Aries Ingress, Lunations, Outer Cycles, Astrocartography).'}
            </p>
          </div>

          <div className="av-medini-actions-row">
            <button
              type="button"
              className={horizon === 'daily' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('daily')}
            >
              <Sun size={14} />
              <span>{isHi ? 'दैनिक (Daily)' : 'Daily'}</span>
            </button>
            <button
              type="button"
              className={horizon === 'monthly' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('monthly')}
            >
              <Calendar size={14} />
              <span>{isHi ? 'मासिक (Monthly)' : 'Monthly'}</span>
            </button>
            <button
              type="button"
              className={horizon === 'annual' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setHorizon('annual')}
            >
              <Globe size={14} />
              <span>{isHi ? 'वार्षिक (Annual)' : 'Annual'}</span>
            </button>
          </div>
        </div>

        {/* 10 Main Country Quick Selector Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
          {allOutlooks.map((o) => {
            const active = o.country.countryId === activeOutlook.country.countryId;
            return (
              <button
                key={o.country.countryId}
                type="button"
                className={active ? 'av-medini-btn-primary' : 'av-medini-pill'}
                onClick={() => setSelectedId(o.country.countryId)}
                style={{ fontSize: 12 }}
              >
                {isHi ? o.country.nameHi : o.country.nameEn}
              </button>
            );
          })}
        </div>
      </section>

      {/* Focused Country Simple-Language Card */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <h3>
            {isHi ? activeOutlook.country.nameHi : activeOutlook.country.nameEn} ({activeOutlook.country.capital})
          </h3>
          <span className="av-medini-pill">
            {horizon === 'daily'
              ? (isHi ? activeOutlook.daily.moodBadgeHi : activeOutlook.daily.moodBadgeEn)
              : horizon === 'monthly'
                ? activeOutlook.monthly.lunationWindow
                : activeOutlook.annual.ingressSign}
          </span>
        </div>

        {horizon === 'daily' && (
          <div className="av-medini-two-col" style={{ marginTop: 10 }}>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'राजनीति व शासन (Politics):' : 'Politics & Governance:'}</strong>
              <p style={{ margin: '6px 0 0' }}>{isHi ? activeOutlook.daily.politicsHi : activeOutlook.daily.politicsEn}</p>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'अर्थव्यवस्था व बाज़ार (Economy & Commodities):' : 'Economy & Commodities:'}</strong>
              <p style={{ margin: '6px 0 0' }}>{isHi ? activeOutlook.daily.economyHi : activeOutlook.daily.economyEn}</p>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'मौसम व जन-सुरक्षा (Weather & Safety):' : 'Weather & Public Safety:'}</strong>
              <p style={{ margin: '6px 0 4px' }}>{isHi ? activeOutlook.daily.weatherSafetyHi : activeOutlook.daily.weatherSafetyEn}</p>
              <small className="av-medini-muted">Rules: {activeOutlook.daily.rulesApplied.join(', ')}</small>
            </div>
          </div>
        )}

        {horizon === 'monthly' && (
          <div className="av-medini-two-col" style={{ marginTop: 10 }}>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'मासिक सारांश (Monthly Outlook):' : 'Monthly Lunation Outlook:'}</strong>
              <p style={{ margin: '6px 0 0' }}>{isHi ? activeOutlook.monthly.summaryHi : activeOutlook.monthly.summaryEn}</p>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'बाज़ार तेजी-मंदी व फोकस:' : 'Commodities & Focus Areas:'}</strong>
              <p style={{ margin: '6px 0 4px' }}>{isHi ? activeOutlook.monthly.commoditySignalsHi : activeOutlook.monthly.commoditySignalsEn}</p>
              <p style={{ margin: '4px 0 4px' }}>{isHi ? activeOutlook.monthly.focusAreasHi : activeOutlook.monthly.focusAreasEn}</p>
              <small className="av-medini-muted">Rules: {activeOutlook.monthly.rulesApplied.join(', ')}</small>
            </div>
          </div>
        )}

        {horizon === 'annual' && (
          <div className="av-medini-two-col" style={{ marginTop: 10 }}>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'वार्षिक दिशा (Annual Forecast):' : 'Annual Outlook:'}</strong>
              <p style={{ margin: '6px 0 4px' }}>{isHi ? activeOutlook.annual.summaryHi : activeOutlook.annual.summaryEn}</p>
              <p style={{ margin: '4px 0 0' }}>{isHi ? activeOutlook.annual.weatherCropHi : activeOutlook.annual.weatherCropEn}</p>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'अर्थव्यवस्था, दीपावली कुंडली व वैश्विक चक्र:' : 'Economy, Diwali Chart & Global Backdrop:'}</strong>
              <p style={{ margin: '6px 0 4px' }}>{isHi ? activeOutlook.annual.watchPointsHi : activeOutlook.annual.watchPointsEn}</p>
              <small className="av-medini-muted">Rules: {activeOutlook.annual.rulesApplied.join(', ')}</small>
            </div>
          </div>
        )}
      </section>

      {/* All 10 Main Countries Quick Overview Table */}
      <section className="av-medini-card">
        <h3>
          {isHi
            ? `सभी 10 प्रमुख देशों का ${horizon === 'daily' ? 'दैनिक' : horizon === 'monthly' ? 'मासिक' : 'वार्षिक'} सारांश`
            : `All 10 Main Countries — ${horizon.toUpperCase()} Snapshot`}
        </h3>
        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'देश' : 'Country'}</th>
                <th>{isHi ? 'मुख्य स्थिति' : 'Key Signal'}</th>
                <th>{isHi ? 'सरल भविष्यफल' : 'Plain-Language Summary'}</th>
              </tr>
            </thead>
            <tbody>
              {allOutlooks.map((o) => (
                <tr
                  key={o.country.countryId}
                  onClick={() => setSelectedId(o.country.countryId)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <strong>{isHi ? o.country.nameHi : o.country.nameEn}</strong>
                    <div className="av-medini-muted" style={{ fontSize: 11 }}>{o.country.capital}</div>
                  </td>
                  <td>
                    <span className="av-medini-pill" style={{ fontSize: 11 }}>
                      {horizon === 'daily'
                        ? (isHi ? o.daily.moodBadgeHi : o.daily.moodBadgeEn)
                        : horizon === 'monthly'
                          ? o.monthly.lunationWindow
                          : o.annual.ingressSign}
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    {horizon === 'daily'
                      ? (isHi ? `${o.daily.politicsHi} ${o.daily.economyHi}` : `${o.daily.politicsEn} ${o.daily.economyEn}`)
                      : horizon === 'monthly'
                        ? (isHi ? o.monthly.summaryHi : o.monthly.summaryEn)
                        : (isHi ? o.annual.summaryHi : o.annual.summaryEn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
