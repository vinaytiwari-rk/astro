import React, { useMemo, useState } from 'react';
import { Calendar, Compass, Copy, Download, Moon, Sparkles, Star, Users } from 'lucide-react';
import {
  buildAiChartExportText,
  buildTransitIcal,
  computeCompositeMidpoints,
  computeDavisonMidpointDetails,
  computeDispositorTree,
  computeFixedStarsAndLilith,
  computeUpcomingEclipses,
  computeVoidOfCourseMoon,
  findNextPlanetaryReturn,
} from '../astro/astroSeekSuite';
import { calculateChart } from '../astro/calculator';
import { formatDateDmy } from '../astro/time';
import type { BirthInput, ChartData } from '../astro/types';
import { useLanguage } from '../i18n/LanguageContext';
import { trPlanet } from '../i18n/translations';

interface AstroSeekSuiteViewProps {
  chart: ChartData;
  allProfiles?: BirthInput[];
}

type TabId = 'export' | 'dispositor' | 'relationship' | 'moon_eclipse' | 'stars';

export const AstroSeekSuiteView: React.FC<AstroSeekSuiteViewProps> = ({
  chart,
  allProfiles = [],
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<TabId>('export');
  const [copied, setCopied] = useState(false);
  const [icalError, setIcalError] = useState<string | null>(null);
  const [nowRefMs] = useState<number>(() => Date.now());
  const [icalYear, setIcalYear] = useState<number>(() => new Date().getFullYear());
  const [partnerId, setPartnerId] = useState<string>(
    () => allProfiles.find((p) => p.id !== chart.input.id)?.id ?? '',
  );

  // Lazy per-tab computation so opening the suite is instantaneous on mobile & desktop
  const aiText = useMemo(() => {
    if (tab !== 'export') return '';
    try {
      return buildAiChartExportText(chart);
    } catch {
      return `Chart: ${chart.input.name} (${chart.input.date} ${chart.input.time})`;
    }
  }, [chart, tab]);

  const dispositor = useMemo(() => {
    if (tab !== 'dispositor') return null;
    try {
      return computeDispositorTree(chart);
    } catch {
      return null;
    }
  }, [chart, tab]);

  const vocMoon = useMemo(() => {
    if (tab !== 'moon_eclipse') return null;
    try {
      return computeVoidOfCourseMoon(chart, nowRefMs);
    } catch {
      return null;
    }
  }, [chart, nowRefMs, tab]);

  const eclipses = useMemo(() => {
    if (tab !== 'moon_eclipse') return [];
    try {
      return computeUpcomingEclipses(chart, nowRefMs, 6);
    } catch {
      return [];
    }
  }, [chart, nowRefMs, tab]);

  const starsReport = useMemo(() => {
    if (tab !== 'stars') return null;
    try {
      return computeFixedStarsAndLilith(chart);
    } catch {
      return null;
    }
  }, [chart, tab]);

  const returnsData = useMemo(() => {
    if (tab !== 'relationship') return null;
    try {
      return {
        lunar: findNextPlanetaryReturn(chart, 'Moon', nowRefMs),
        solar: findNextPlanetaryReturn(chart, 'Sun', nowRefMs),
        saturn: findNextPlanetaryReturn(chart, 'Saturn', nowRefMs),
      };
    } catch {
      return null;
    }
  }, [chart, nowRefMs, tab]);

  const partnerInput =
    allProfiles.find((p) => p.id === partnerId && p.id !== chart.input.id) ??
    allProfiles.find((p) => p.id !== chart.input.id) ??
    null;

  const partnerChart = useMemo(() => {
    if (tab !== 'relationship' || !partnerInput) return null;
    try {
      return calculateChart(partnerInput, chart.settings);
    } catch {
      return null;
    }
  }, [partnerInput, chart.settings, tab]);

  const compositeRows = useMemo(() => {
    if (tab !== 'relationship' || !partnerChart) return [];
    try {
      return computeCompositeMidpoints(chart, partnerChart);
    } catch {
      return [];
    }
  }, [chart, partnerChart, tab]);

  const davisonMeta = useMemo(() => {
    if (tab !== 'relationship' || !partnerChart) return null;
    try {
      return computeDavisonMidpointDetails(chart, partnerChart);
    } catch {
      return null;
    }
  }, [chart, partnerChart, tab]);

  const handleCopyAi = async () => {
    try {
      await navigator.clipboard.writeText(aiText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = aiText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([aiText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chart.input.name.replace(/[^a-z0-9]+/gi, '_') || 'chart'}_ai_export.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadIcal = () => {
    setIcalError(null);
    try {
      const ics = buildTransitIcal(chart, icalYear);
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `av_astro_transits_${icalYear}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setIcalError(err instanceof Error ? err.message : 'Unable to generate .ics file.');
    }
  };

  return (
    <div className="oj-page-container">
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'वैश्विक एवं प्रो उपयोगिता सूट · AI एक्सपोर्ट · iCal · डिस्पॉज़िटर · ग्रहण · स्थिर तारे'
            : 'Global & Pro Utilities Suite · AI Export · iCal · Dispositor · Eclipses · Fixed Stars'}
        </div>
        <h1 className="oj-page-title">
          {isHi ? 'वैदिक + पाश्चात्य प्रो उपयोगिता सूट' : 'Global & Pro Utilities Suite'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? `${chart.input.name} के लिए 1-क्लिक ChatGPT/AI एक्सपोर्ट, Google/Apple कैलेंडर (.ics), डिस्पॉज़िटर ट्री, कम्पोज़िट/डेविसन, चंद्र/शनि रिटर्न, VOC चंद्रमा, ग्रहण और 16 प्रमुख स्थिर तारे।`
            : `1-click AI text export, Digital iCal (.ics), Dispositor Tree, Composite/Davison & Planetary Returns, Void-of-Course Moon, Eclipses, Lilith & 16 Major Fixed Stars for ${chart.input.name}.`}
        </p>
      </div>

      <div className="jm-tabs-nav" role="tablist">
        <button type="button" className={`jm-tab-btn ${tab === 'export' ? 'jm-tab-active' : ''}`} onClick={() => setTab('export')}>
          <Download size={14} /> {isHi ? 'AI एक्सपोर्ट व iCal (.ics)' : 'AI Export & iCal (.ics)'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'dispositor' ? 'jm-tab-active' : ''}`} onClick={() => setTab('dispositor')}>
          <Compass size={14} /> {isHi ? 'डिस्पॉज़िटर ट्री' : 'Dispositor Tree'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'relationship' ? 'jm-tab-active' : ''}`} onClick={() => setTab('relationship')}>
          <Users size={14} /> {isHi ? 'कम्पोज़िट / डेविसन व रिटर्न' : 'Composite / Davison & Returns'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'moon_eclipse' ? 'jm-tab-active' : ''}`} onClick={() => setTab('moon_eclipse')}>
          <Moon size={14} /> {isHi ? 'VOC चंद्रमा व ग्रहण' : 'VOC Moon & Eclipses'}
        </button>
        <button type="button" className={`jm-tab-btn ${tab === 'stars' ? 'jm-tab-active' : ''}`} onClick={() => setTab('stars')}>
          <Star size={14} /> {isHi ? 'लिलिथ व स्थिर तारे' : 'Lilith & Fixed Stars'}
        </button>
      </div>

      <div className="jm-tab-content">
        {tab === 'export' && (
          <div className="jm-section">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="jm-section-title">{isHi ? '1-क्लिक ChatGPT / Claude डेटा एक्सपोर्ट' : '1-Click ChatGPT / Claude Chart Data Export'}</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="oj-action-btn primary" onClick={handleCopyAi}>
                  <Copy size={14} /> {copied ? (isHi ? 'कॉपी हो गया!' : 'Copied!') : (isHi ? 'टेक्स्ट कॉपी करें' : 'Copy for AI')}
                </button>
                <button type="button" className="oj-action-btn secondary" onClick={handleDownloadTxt}>
                  <Download size={14} /> {isHi ? '.TXT डाउनलोड' : 'Download .TXT'}
                </button>
              </div>
            </div>
            <pre
              style={{
                background: 'var(--bg-subtle, #f7efe2)',
                border: '1px solid var(--border, #e5d6bd)',
                borderRadius: 10,
                padding: 12,
                fontSize: 12,
                maxHeight: 280,
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}
            >
              {aiText}
            </pre>

            <div style={{ borderTop: '1px solid var(--border, #e5d6bd)', paddingTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 className="jm-section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={16} /> {isHi ? 'डिजिटल iCal (.ics) गोचर कैलेंडर' : 'Digital iCal (.ics) Transit Calendar'}
                </h3>
                <p className="jm-section-desc">
                  {isHi
                    ? 'Google Calendar, Apple Calendar या Outlook में सभी ग्रह राशि प्रवेश व वक्री/मार्गी तिथियाँ जोड़ें।'
                    : 'Import all sidereal planetary ingresses & retrograde/direct stations into Google/Apple/Outlook Calendar.'}
                </p>
                {icalError && <p style={{ color: '#b91c1c', fontSize: 12, margin: '4px 0 0' }}>{icalError}</p>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select className="select-compact" value={icalYear} onChange={(e) => setIcalYear(Number(e.target.value))}>
                  {[icalYear - 1, icalYear, icalYear + 1, icalYear + 2].filter((v, i, arr) => arr.indexOf(v) === i).map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
                <button type="button" className="oj-action-btn primary" onClick={handleDownloadIcal}>
                  <Download size={14} /> {isHi ? `${icalYear} .ICS डाउनलोड` : `Download ${icalYear} .ICS`}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'dispositor' && dispositor && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'डिस्पॉज़िटर ट्री एवं अंतिम स्वामी (Final Dispositor)' : 'Dispositor Tree & Final Dispositor'}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="jm-badge jm-badge-pos">
                {isHi ? 'अंतिम डिस्पॉज़िटर:' : 'Final Dispositor:'}{' '}
                {dispositor.finalDispositors.length > 0
                  ? dispositor.finalDispositors.map((p) => trPlanet(p, lang)).join(', ')
                  : (isHi ? 'कोई नहीं' : 'None')}
              </span>
              {dispositor.mutualReceptions.map((pair, idx) => (
                <span key={idx} className="jm-badge jm-badge-neu">
                  {isHi ? 'परिवर्तन / म्यूचुअल रिसेप्शन:' : 'Mutual Reception:'} {trPlanet(pair[0], lang)} ⇄ {trPlanet(pair[1], lang)}
                </span>
              ))}
            </div>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                    <th>{isHi ? 'राशि' : 'Sign'}</th>
                    <th>{isHi ? 'डिस्पॉज़िटर (राशि स्वामी)' : 'Dispositor'}</th>
                    <th>{isHi ? 'श्रृंखला (Chain)' : 'Chain of Command'}</th>
                    <th>{isHi ? 'अंतिम स्थिति' : 'Terminal Type'}</th>
                  </tr>
                </thead>
                <tbody>
                  {dispositor.nodes.map((n) => (
                    <tr key={n.planet} className={n.terminalType === 'final_dispositor' ? 'jm-row-ak' : ''}>
                      <td className="jm-planet-name">{trPlanet(n.planet, lang)}</td>
                      <td>{n.signName}</td>
                      <td>{trPlanet(n.dispositor, lang)}</td>
                      <td className="small-cell">{n.chain.map((c) => trPlanet(c, lang)).join(' → ')}</td>
                      <td>
                        <span className={`jm-badge ${n.terminalType === 'final_dispositor' ? 'jm-badge-pos' : n.terminalType === 'mutual_reception' ? 'jm-badge-neu' : 'jm-badge-neg'}`}>
                          {n.terminalType === 'final_dispositor'
                            ? isHi ? 'अंतिम स्वामी' : 'Final Dispositor'
                            : n.terminalType === 'mutual_reception'
                              ? isHi ? 'परिवर्तन योग' : 'Mutual Reception'
                              : isHi ? 'चक्र (Loop)' : 'Cycle'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'relationship' && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'आगामी ग्रह वापसी (Lunar / Solar / Saturn Return)' : 'Next Planetary Returns (Lunar · Solar · Saturn)'}</h2>
            {returnsData && (
              <div className="jm-table-wrap" style={{ marginBottom: 14 }}>
                <table className="jm-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'ग्रह वापसी' : 'Return'}</th>
                      <th>{isHi ? 'जन्म अंश' : 'Natal Longitude'}</th>
                      <th>{isHi ? 'अगली सटीक तिथि' : 'Next Exact Date'}</th>
                      <th>{isHi ? 'स्थानीय समय' : 'Local Time'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[returnsData.lunar, returnsData.solar, returnsData.saturn].map((ret, i) => (
                      ret && (
                        <tr key={i}>
                          <td className="jm-planet-name">{trPlanet(ret.planet, lang)} Return</td>
                          <td className="mono">{ret.natalLongitude.toFixed(2)}°</td>
                          <td className="mono"><strong>{formatDateDmy(ret.returnDateIso)}</strong></td>
                          <td className="mono">{ret.returnTimeLocal}</td>
                        </tr>
                      )
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="jm-section-title">{isHi ? 'कम्पोज़िट (Midpoint) एवं डेविसन संबंध चार्ट' : 'Composite (Midpoint) & Davison Relationship Chart'}</h2>
              {allProfiles.length > 1 && (
                <select
                  className="select-compact"
                  value={partnerInput?.id ?? ''}
                  onChange={(e) => setPartnerId(e.target.value)}
                >
                  {allProfiles.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.id === chart.input.id}>
                      {p.name} ({p.date})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!partnerChart ? (
              <p className="jm-section-desc">
                {isHi
                  ? 'कम्पोज़िट एवं डेविसन चार्ट देखने के लिए कम से कम 2 सहेजी गई कुंडलियाँ (Profiles) होनी चाहिए।'
                  : 'Save at least 2 profiles in the app to compute a Composite Midpoint & Davison relationship chart.'}
              </p>
            ) : (
              <>
                {davisonMeta && (
                  <div className="jm-rd-rule">
                    <Sparkles size={15} />
                    <span>
                      <strong>{isHi ? 'डेविसन मिडपॉइंट (Time & Space):' : 'Davison Midpoint (Time & Space):'}</strong>{' '}
                      {davisonMeta.utcIso.replace('T', ' ').slice(0, 16)} UTC · {davisonMeta.latitude.toFixed(3)}°, {davisonMeta.longitude.toFixed(3)}°
                    </span>
                  </div>
                )}
                <div className="jm-table-wrap">
                  <table className="jm-table">
                    <thead>
                      <tr>
                        <th>{isHi ? 'ग्रह / लग्न' : 'Body'}</th>
                        <th>{chart.input.name}</th>
                        <th>{partnerInput?.name}</th>
                        <th>{isHi ? 'कम्पोज़िट राशि व अंश' : 'Composite Midpoint'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compositeRows.map((r) => (
                        <tr key={r.body}>
                          <td className="jm-planet-name">{r.body === 'Ascendant' ? (isHi ? 'लग्न' : 'Ascendant') : trPlanet(r.body, lang)}</td>
                          <td className="mono">{r.lonA.toFixed(1)}°</td>
                          <td className="mono">{r.lonB.toFixed(1)}°</td>
                          <td><strong>{r.signName}</strong> <span className="mono">{r.degreeInSign.toFixed(2)}°</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'moon_eclipse' && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'वर्तमान वॉयड-ऑफ-कोर्स (VOC) चंद्रमा' : 'Current Void-of-Course (VOC) Moon'}</h2>
            {vocMoon && (
              <div className="jm-rd-rule">
                <Moon size={16} />
                <span>
                  <span className={`jm-badge ${vocMoon.isVoidOfCourse ? 'jm-badge-neg' : 'jm-badge-pos'}`} style={{ marginRight: 8 }}>
                    {vocMoon.isVoidOfCourse ? (isHi ? 'VOC सक्रिय' : 'VOID OF COURSE') : (isHi ? 'सक्रिय (VOC नहीं)' : 'ACTIVE (Not VOC)')}
                  </span>
                  {vocMoon.moonSignName} ({vocMoon.moonDegree.toFixed(2)}°) · {isHi ? 'राशि परिवर्तन:' : 'Next ingress:'} {formatDateDmy(vocMoon.ingressDateIso)} {vocMoon.ingressTimeLocal}
                  {vocMoon.nextExactAspect ? ` · ${isHi ? 'अगला पक्ष:' : 'Next exact aspect:'} ${vocMoon.nextExactAspect}` : ''}
                </span>
              </div>
            )}

            <h3 className="jm-section-title">{isHi ? 'आगामी सूर्य एवं चंद्र ग्रहण (जन्म भाव प्रभाव)' : 'Upcoming Solar & Lunar Eclipses (Natal House Impact)'}</h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'दिनांक' : 'Date'}</th>
                    <th>{isHi ? 'समय' : 'Time'}</th>
                    <th>{isHi ? 'प्रकार' : 'Type'}</th>
                    <th>{isHi ? 'स्थिति' : 'Kind'}</th>
                    <th>{isHi ? 'राशि' : 'Sign'}</th>
                    <th>{isHi ? 'लग्न / चंद्र से भाव' : 'H (Lagna / Moon)'}</th>
                  </tr>
                </thead>
                <tbody>
                  {eclipses.map((ec, idx) => (
                    <tr key={idx}>
                      <td className="mono">{formatDateDmy(ec.dateIso)}</td>
                      <td className="mono">{ec.timeLocal}</td>
                      <td>
                        <span className={`jm-badge ${ec.type === 'Solar' ? 'jm-badge-neg' : 'jm-badge-neu'}`}>
                          {ec.type === 'Solar' ? (isHi ? 'सूर्य ग्रहण' : 'Solar Eclipse') : (isHi ? 'चंद्र ग्रहण' : 'Lunar Eclipse')}
                        </span>
                      </td>
                      <td className="small-cell">{ec.kind}</td>
                      <td>{ec.signName} ({ec.degreeInSign.toFixed(1)}°)</td>
                      <td className="mono">H{ec.houseFromLagna} / H{ec.houseFromMoon}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'stars' && starsReport && (
          <div className="jm-section">
            <h2 className="jm-section-title">{isHi ? 'मीन ब्लैक मून लिलिथ (Mean Black Moon Lilith)' : 'Mean Black Moon Lilith'}</h2>
            <div className="jm-rd-rule">
              <Sparkles size={15} />
              <span>
                <strong>Lilith:</strong> {starsReport.lilithSignName} {starsReport.lilithDegree.toFixed(2)}° (H{starsReport.lilithHouse} · {starsReport.lilithSiderealLon.toFixed(2)}°)
              </span>
            </div>
            <p className="jm-section-desc">
              {isHi
                ? 'नोट: Chiron, Ceres, Pallas, Juno और Vesta जैसे क्षुद्रग्रहों के लिए Swiss Ephemeris / JPL asteroid tables आवश्यक होते हैं — इसलिए उन्हें अनुमान से नहीं दिखाया गया है।'
                : 'Note: Minor planets and centaurs (Chiron, Ceres, Pallas, Juno, Vesta) require Swiss Ephemeris / JPL asteroid tables and are intentionally not fabricated here.'}
            </p>

            <h3 className="jm-section-title">{isHi ? '16 प्रमुख स्थिर तारे एवं जन्म ग्रह युति (≤1.5° ऑर्ब)' : '16 Major Fixed Stars & Natal Conjunctions (≤1.5° orb)'}</h3>
            <div className="jm-table-wrap">
              <table className="jm-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'तारा' : 'Fixed Star'}</th>
                    <th>{isHi ? 'राशि व अंश' : 'Sign & Degree'}</th>
                    <th>Mag</th>
                    <th>{isHi ? 'जन्म ग्रह युति' : 'Natal Conjunction'}</th>
                    <th>{isHi ? 'परंपरागत महत्व' : 'Tradition'}</th>
                  </tr>
                </thead>
                <tbody>
                  {starsReport.stars.map((s) => (
                    <tr key={s.name} className={s.conjunctNatal.length > 0 ? 'jm-row-ak' : ''}>
                      <td className="jm-planet-name">{s.name}</td>
                      <td className="mono">{s.signName} {s.degreeInSign.toFixed(2)}°</td>
                      <td className="mono">{s.magnitude}</td>
                      <td>
                        {s.conjunctNatal.length > 0 ? (
                          s.conjunctNatal.map((c, i) => (
                            <span key={i} className="jm-badge jm-badge-pos" style={{ marginRight: 4 }}>
                              {c.planet} ({c.orb}°)
                            </span>
                          ))
                        ) : '—'}
                      </td>
                      <td className="small-cell">{s.tradition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
