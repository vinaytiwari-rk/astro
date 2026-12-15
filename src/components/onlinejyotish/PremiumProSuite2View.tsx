import React, { useMemo, useState } from 'react';
import { Calendar, Compass, Download, FileText, Flame, HeartPulse, Layers, Sparkles, Upload } from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import { SEVEN_PLANETS, SIGNS } from '../../astro/constants';
import { computeAyanamsaHouseComparison } from '../../astro/ayanamsaHouseComparator';
import { computeAyurvedicPrakriti } from '../../astro/ayurvedicPrakritiEngine';
import { computeBhriguChakraReport } from '../../astro/bhriguChakraEngine';
import {
  buildBrandedCommercialReportHtml,
  exportDashasToIcs,
  exportToJhd,
  parseFromJhd,
} from '../../astro/commercialExportEngine';
import { computeGraphicEphemeris, type EphemerisModulus } from '../../astro/graphicEphemerisEngine';
import { formatDateDmy, getLocalTodayIso } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData, SevenPlanetId } from '../../astro/types';
import { computeWesternHellenisticPro } from '../../astro/westernHellenisticPro';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { DateDmyInput } from '../DateDmyInput';

interface Props {
  chart: ChartData;
  profiles?: BirthInput[];
  settings?: CalcSettings;
  onImportProfile?: (input: BirthInput) => void;
}

type SuiteTab =
  | 'bhrigu'
  | 'prastara'
  | 'ephemeris'
  | 'western'
  | 'ayanamsa'
  | 'prakriti'
  | 'commercial';

export const PremiumProSuite2View: React.FC<Props> = ({
  chart,
  profiles = [],
  settings = DEFAULT_SETTINGS,
  onImportProfile,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<SuiteTab>('bhrigu');

  // Graphic Ephemeris controls
  const [ephemStart, setEphemStart] = useState(() => getLocalTodayIso(chart.input.timezone));
  const [ephemYears, setEphemYears] = useState(2);
  const [ephemMod, setEphemMod] = useState<EphemerisModulus>(90);

  // Prastara planet selector
  const [prastaraPlanet, setPrastaraPlanet] = useState<SevenPlanetId>('Sun');

  // Western composite partner selector
  const [partnerId, setPartnerId] = useState<string>('none');
  const partnerChart = useMemo(() => {
    if (partnerId === 'none') return null;
    const inp = profiles.find((p) => p.id === partnerId);
    return inp ? calculateChart(inp, settings) : null;
  }, [partnerId, profiles, settings]);

  // Commercial PDF & JHD state
  const [clinicName, setClinicName] = useState('AV Astro Vibe Jyotish Kendra');
  const [astrologerName, setAstrologerName] = useState('Jyotish Acharya');
  const [contactInfo, setContactInfo] = useState('');
  const [incBhrigu, setIncBhrigu] = useState(true);
  const [incPrakriti, setIncPrakriti] = useState(true);
  const [incWestern, setIncWestern] = useState(true);
  const [incPinda, setIncPinda] = useState(true);
  const [jhdStatus, setJhdStatus] = useState('');

  const bhrigu = useMemo(() => computeBhriguChakraReport(chart), [chart]);
  const ephem = useMemo(
    () => (tab === 'ephemeris' ? computeGraphicEphemeris(chart, ephemStart, ephemYears, ephemMod) : null),
    [tab, chart, ephemStart, ephemYears, ephemMod],
  );
  const western = useMemo(
    () => (tab === 'western' ? computeWesternHellenisticPro(chart, partnerChart) : null),
    [tab, chart, partnerChart],
  );
  const ayanCompare = useMemo(
    () => (tab === 'ayanamsa' ? computeAyanamsaHouseComparison(chart.input, settings) : null),
    [tab, chart.input, settings],
  );
  const prakriti = useMemo(
    () => (tab === 'prakriti' ? computeAyurvedicPrakriti(chart) : null),
    [tab, chart],
  );

  const downloadTextFile = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJhdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseFromJhd(String(reader.result || ''), file.name.replace(/\.jhd$/i, ''));
      if (parsed && onImportProfile) {
        onImportProfile(parsed);
        setJhdStatus(`Imported ${parsed.name} (${formatDateDmy(parsed.date)} ${parsed.time})`);
      } else if (parsed) {
        setJhdStatus(`Parsed ${parsed.name} (${formatDateDmy(parsed.date)})`);
      } else {
        setJhdStatus('Invalid .jhd file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleOpenBrandedPdf = () => {
    const html = buildBrandedCommercialReportHtml(chart, {
      clinicName,
      astrologerName,
      contactInfo,
      includeBhrigu: incBhrigu,
      includePrakriti: incPrakriti,
      includeWesternHellenistic: incWestern,
      includePinda: incPinda,
    });
    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    }
  };

  return (
    <div className="view-stack av-mobile-safe" style={{ gap: '14px' }}>
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '14px 16px' }}>
        <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={20} color="var(--accent)" />
          {isHi
            ? 'प्रीमियम प्रो सूट: भृगु, प्रस्तर, ग्राफिक इफेमेरिस, पाश्चात्य व आयुर्वेद'
            : 'Premium Pro Suite: Bhrigu, Prastara, Graphic Ephemeris, Western & Commercial Tools'}
        </h2>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
          {chart.input.name} · {formatDateDmy(chart.input.date)} · {chart.ascendant.signName} Lagna
        </p>

        <div className="av-mobile-tab-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
          <button type="button" className={`btn btn-sm ${tab === 'bhrigu' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('bhrigu')}>
            <Compass size={13} /> Bhrigu (BCP/BSP)
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'prastara' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('prastara')}>
            <Layers size={13} /> Prastara & Pinda
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'ephemeris' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('ephemeris')}>
            <Calendar size={13} /> Graphic Ephemeris
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'western' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('western')}>
            <Flame size={13} /> Western & Hellenistic
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'ayanamsa' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('ayanamsa')}>
            Ayanamsa & House Lab
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'prakriti' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('prakriti')}>
            <HeartPulse size={13} /> Ayurvedic Prakriti
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'commercial' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('commercial')}>
            <FileText size={13} /> .JHD / .ICS & PDF Studio
          </button>
        </div>
      </section>

      {tab === 'bhrigu' && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>Bhrigu Chakra Paddhati (BCP) — Age {bhrigu.currentAge}</h3>
            <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', marginBottom: '10px' }}>
              <strong>Active House H{bhrigu.currentBcp.house} ({bhrigu.currentBcp.signName})</strong> · {isHi ? bhrigu.currentBcp.themeHi : bhrigu.currentBcp.themeEn}
              <div className="muted" style={{ marginTop: '4px', fontSize: '12.5px' }}>
                {isHi ? bhrigu.currentBcp.verdictHi : bhrigu.currentBcp.verdictEn}
              </div>
            </div>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Age</th><th>Year</th><th>House</th><th>Sign / Lord</th><th>Theme</th></tr></thead>
                <tbody>
                  {bhrigu.upcomingBcp.map((u) => (
                    <tr key={u.age}>
                      <td className="mono">{u.age}</td>
                      <td className="mono">{u.calendarYear}</td>
                      <td>H{u.house}</td>
                      <td>{u.signName} ({u.lord})</td>
                      <td>{isHi ? u.themeHi : u.themeEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>Bhrigu Saral Paddhati (BSP) — Planetary Implementation Ages</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Planet</th><th>Age (Year)</th><th>House</th><th>Status</th><th>Classical Rule</th></tr></thead>
                <tbody>
                  {bhrigu.bspTriggers.map((t) => (
                    <tr key={t.id}>
                      <td><strong>{t.planet}</strong></td>
                      <td className="mono">{t.triggerAge} ({t.calendarYear})</td>
                      <td>H{t.targetHouse}</td>
                      <td><span className={`badge ${t.status === 'Active Now' ? 'badge-accent' : ''}`}>{t.status}</span></td>
                      <td style={{ fontSize: '12px' }}>{isHi ? t.ruleHi : t.ruleEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'prastara' && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <h3 style={{ margin: 0 }}>Prastara Ashtakavarga (8×12 Kakshya Matrix)</h3>
              <select className="input" style={{ width: 'auto' }} value={prastaraPlanet} onChange={(e) => setPrastaraPlanet(e.target.value as SevenPlanetId)}>
                {SEVEN_PLANETS.map((p) => <option key={p} value={p}>{p} BAV</option>)}
              </select>
            </div>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Contributor</th>
                    {SIGNS.map((s) => <th key={s.index}>{s.short}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(chart.ashtakavarga.prastara[prastaraPlanet] || {}).map(([contrib, row]) => (
                    <tr key={contrib}>
                      <td><strong>{contrib}</strong></td>
                      {row.map((val, idx) => (
                        <td key={idx} className="mono" style={{ fontWeight: val ? 700 : 400, color: val ? 'var(--accent)' : 'var(--text-muted)' }}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>Trikona / Ekadhipatya Shodhana & Shodhya Pinda</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Planet</th><th>Rashi Pinda</th><th>Graha Pinda</th><th>Shodhya Pinda</th></tr></thead>
                <tbody>
                  {Object.values(chart.ashtakavarga.shodhyaPinda ?? {}).map((r) => (
                    <tr key={r.planet}>
                      <td><strong>{r.planet}</strong></td>
                      <td className="mono">{r.rasiPinda}</td>
                      <td className="mono">{r.grahaPinda}</td>
                      <td className="mono"><strong>{r.shodhyaPinda}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'ephemeris' && ephem && (
        <section className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, marginRight: 'auto' }}>Graphic Ephemeris ({ephem.modulus}° Dial)</h3>
            <DateDmyInput value={ephemStart} onChange={setEphemStart} compact />
            <select className="input" style={{ width: 'auto' }} value={ephemYears} onChange={(e) => setEphemYears(Number(e.target.value))}>
              <option value={1}>1 Year</option>
              <option value={2}>2 Years</option>
              <option value={3}>3 Years</option>
              <option value={5}>5 Years</option>
            </select>
            <select className="input" style={{ width: 'auto' }} value={ephemMod} onChange={(e) => setEphemMod(Number(e.target.value) as EphemerisModulus)}>
              <option value={90}>90° (Hard/Square)</option>
              <option value={45}>45° (8th Harmonic)</option>
              <option value={30}>30° (Sign Ingress)</option>
            </select>
          </div>

          <div style={{ width: '100%', overflowX: 'auto', marginBottom: '12px' }}>
            <svg viewBox="0 0 640 220" style={{ width: '100%', minWidth: '460px', height: 'auto', background: 'var(--bg-subtle)', borderRadius: '8px' }}>
              {ephem.natalLines.slice(0, 8).map((nl) => {
                const y = 200 - (nl.modDeg / ephem.modulus) * 180;
                return (
                  <g key={nl.label}>
                    <line x1={32} y1={y} x2={628} y2={y} stroke="rgba(148,163,184,0.35)" strokeDasharray="3 3" />
                    <text x={4} y={y + 3} fontSize="9" fill="currentColor">{nl.label}</text>
                  </g>
                );
              })}
              {ephem.series.map((s) => {
                const len = Math.max(1, s.points.length - 1);
                const d = s.points.map((pt, i) => {
                  const x = 32 + (i / len) * 596;
                  const y = 200 - (pt.modDeg / ephem.modulus) * 180;
                  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ');
                return <path key={s.planet} d={d} fill="none" stroke={s.color} strokeWidth={1.8} />;
              })}
            </svg>
          </div>

          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Transit</th><th>Natal Point</th><th>Orb</th><th>Aspect Note</th></tr></thead>
              <tbody>
                {ephem.hits.slice(0, 20).map((h, i) => (
                  <tr key={i}>
                    <td className="mono">{formatDateDmy(h.dateIso)}</td>
                    <td><strong>{h.transitPlanet}</strong></td>
                    <td>{h.natalTarget}</td>
                    <td className="mono">{h.orbDeg}°</td>
                    <td style={{ fontSize: '12px' }}>{isHi ? h.aspectNoteHi : h.aspectNoteEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'western' && western && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <h3 style={{ margin: 0 }}>Hellenistic Annual Profection & Secondary Progressions (Age {western.ageYears})</h3>
              <select className="input" style={{ width: 'auto' }} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
                <option value="none">— Composite Partner (Optional) —</option>
                {profiles.filter((p) => p.id !== chart.input.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({formatDateDmy(p.date)})</option>
                ))}
              </select>
            </div>
            <p style={{ margin: '0 0 8px' }}>
              <strong>Profection:</strong> {isHi ? western.profection.summaryHi : western.profection.summaryEn} ·{' '}
              <strong>Solar Arc:</strong> {western.solarArcDeg}°
            </p>
            {western.composite && (
              <div style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--bg-subtle)', marginBottom: '10px', fontSize: '12.5px' }}>
                <strong>Composite with {western.composite.partnerName}:</strong> {isHi ? western.composite.verdictHi : western.composite.verdictEn}
              </div>
            )}
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Body</th><th>Progressed Sign</th><th>Solar Arc Sign</th></tr></thead>
                <tbody>
                  {western.progressedBodies.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.id}</strong></td>
                      <td>{b.progressedSign}</td>
                      <td>{b.solarArcSign}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>Zodiacal Releasing (Fortune & Spirit) + 90° Midpoints</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '10px' }}>
              <div className="table-scroll-wrap">
                <table className="data-table">
                  <thead><tr><th>Fortune Sign (L1)</th><th>Ages</th><th>Peak</th></tr></thead>
                  <tbody>
                    {western.zrFortune.slice(0, 8).map((z, i) => (
                      <tr key={i}>
                        <td>{z.signName} ({z.lord})</td>
                        <td className="mono">{z.startAge}–{z.endAge}</td>
                        <td>{z.isPeakFromFortune ? 'Peak ★' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-scroll-wrap">
                <table className="data-table">
                  <thead><tr><th>Target</th><th>90° Midpoint</th><th>Orb</th></tr></thead>
                  <tbody>
                    {western.midpoints90.map((m, i) => (
                      <tr key={i}>
                        <td><strong>{m.target}</strong></td>
                        <td>{m.midpointPair}</td>
                        <td className="mono">{m.orbDeg}°</td>
                      </tr>
                    ))}
                    {western.midpoints90.length === 0 && (
                      <tr><td colSpan={3} className="muted">No tight 90° midpoint hits within 1.5°.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'ayanamsa' && ayanCompare && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card">
            <h3 style={{ margin: '0 0 6px' }}>Multi-Ayanamsa & House-System Sensitivity</h3>
            <p className="muted" style={{ margin: '0 0 10px', fontSize: '12.5px' }}>
              {isHi ? ayanCompare.summaryHi : ayanCompare.summaryEn}
            </p>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Ayanamsa</th><th>Value</th><th>D-1</th><th>D-9</th><th>D-10</th><th>Moon Sub</th><th>Shifts vs Lahiri</th></tr></thead>
                <tbody>
                  {ayanCompare.ayanamsaRows.map((r) => (
                    <tr key={r.ayanamsa}>
                      <td><strong>{r.label}</strong></td>
                      <td className="mono">{r.ayanamsaDeg}</td>
                      <td>{r.lagnaSign}</td>
                      <td>{r.d9Lagna}</td>
                      <td>{r.d10Lagna}</td>
                      <td>{r.moonSubLord}</td>
                      <td>{r.diffsFromLahiri.length ? r.diffsFromLahiri.join(', ') : 'Aligned'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h3 style={{ margin: '0 0 8px' }}>House System Bhava Comparison</h3>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead><tr><th>Planet</th><th>Whole Sign</th><th>Equal</th><th>Sripati</th><th>Status</th></tr></thead>
                <tbody>
                  {ayanCompare.houseShifts.map((h) => (
                    <tr key={h.planet}>
                      <td><strong>{h.planet}</strong></td>
                      <td className="mono">H{h.wholeSignHouse}</td>
                      <td className="mono">H{h.equalHouse}</td>
                      <td className="mono">H{h.sripatiHouse}</td>
                      <td>{h.shifted ? 'Shifted' : 'Stable'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'prakriti' && prakriti && (
        <section className="card" style={{ display: 'grid', gap: '10px' }}>
          <h3 style={{ margin: 0 }}>
            Ayurvedic Prakriti: {isHi ? prakriti.dominantPrakritiHi : prakriti.dominantPrakriti}
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge">Vata: {prakriti.vataPct}%</span>
            <span className="badge">Pitta: {prakriti.pittaPct}%</span>
            <span className="badge">Kapha: {prakriti.kaphaPct}%</span>
          </div>
          <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', fontSize: '13px' }}>
            {isHi ? prakriti.dashaTriggerNoteHi : prakriti.dashaTriggerNoteEn}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px', fontSize: '12.5px' }}>
            <div>
              <strong>{isHi ? 'दिनचर्या (Dinacharya)' : 'Daily Routine (Dinacharya)'}</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
                {(isHi ? prakriti.dinacharyaHi : prakriti.dinacharyaEn).map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </div>
            <div>
              <strong>{isHi ? 'आहार मार्गदर्शन (Ahara)' : 'Dietary Guidance (Ahara)'}</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
                {(isHi ? prakriti.dietHi : prakriti.dietEn).map((x, i) => <li key={i}>{x}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      {tab === 'commercial' && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card" style={{ display: 'grid', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>Jagannatha Hora (.jhd) & Calendar (.ics) Interop</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => downloadTextFile(`${chart.input.name.replace(/\s+/g, '_')}.jhd`, exportToJhd(chart.input))}
              >
                <Download size={13} /> Export Current Chart (.jhd)
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => downloadTextFile(`${chart.input.name.replace(/\s+/g, '_')}_dashas.ics`, exportDashasToIcs(chart), 'text/calendar;charset=utf-8')}
              >
                <Calendar size={13} /> Export 3-Year Dasha Alerts (.ics)
              </button>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={13} /> Import .JHD File
                <input type="file" accept=".jhd,.txt" hidden onChange={handleJhdUpload} />
              </label>
            </div>
            {jhdStatus && <div className="muted" style={{ fontSize: '12px' }}>{jhdStatus}</div>}
          </section>

          <section className="card" style={{ display: 'grid', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>Branded Commercial PDF Report Builder</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '8px' }}>
              <input className="input" placeholder="Clinic / Brand Name" value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
              <input className="input" placeholder="Astrologer Name" value={astrologerName} onChange={(e) => setAstrologerName(e.target.value)} />
              <input className="input" placeholder="Phone / Website" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12.5px' }}>
              <label><input type="checkbox" checked={incBhrigu} onChange={(e) => setIncBhrigu(e.target.checked)} /> Bhrigu BCP/BSP</label>
              <label><input type="checkbox" checked={incPinda} onChange={(e) => setIncPinda(e.target.checked)} /> Shodhya Pinda</label>
              <label><input type="checkbox" checked={incWestern} onChange={(e) => setIncWestern(e.target.checked)} /> Western & Hellenistic</label>
              <label><input type="checkbox" checked={incPrakriti} onChange={(e) => setIncPrakriti(e.target.checked)} /> Ayurvedic Prakriti</label>
            </div>
            <div>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenBrandedPdf}>
                <FileText size={13} /> Generate & Print Branded PDF Report
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
