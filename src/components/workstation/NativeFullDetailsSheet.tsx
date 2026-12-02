import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  Copy,
  Download,
  FileText,
  Globe,
  Info,
  MapPin,
  Maximize2,
  Printer,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { computeAvakahadaChakra } from '../../astro/avakahadaChalit';
import { computeAvasthasAndUpagrahas } from '../../astro/avasthasUpagrahas';
import { computeComprehensiveSensitivePoints } from '../../astro/specialSensitivities';
import { NAKSHATRAS, SIGNS } from '../../astro/constants';
import type { BirthInput, ChartData, BodyPosition } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';

interface NativeFullDetailsSheetProps {
  chart: ChartData;
  activeInput?: BirthInput;
  isOpen?: boolean;
  onClose?: () => void;
  isInline?: boolean;
}

export const NativeFullDetailsSheet: React.FC<NativeFullDetailsSheetProps> = ({
  chart,
  activeInput,
  isOpen = true,
  onClose,
  isInline = false,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [copied, setCopied] = useState(false);

  const effectiveInput = activeInput || chart.input;

  // Computations
  const avakahada = useMemo(() => computeAvakahadaChakra(chart), [chart]);
  const sensitivePoints = useMemo(() => computeComprehensiveSensitivePoints(chart), [chart]);
  const avasthas = useMemo(() => computeAvasthasAndUpagrahas(chart), [chart]);

  const moon = chart.planets.find((p) => p.id === 'Moon');
  const sun = chart.planets.find((p) => p.id === 'Sun');

  // Convert decimal degrees to Deg Min Sec string
  const toDms = (deg: number) => {
    const d = Math.floor(deg);
    const m = Math.floor((deg - d) * 60);
    const s = Math.round(((deg - d) * 60 - m) * 60);
    return `${d}° ${m}' ${s}"`;
  };

  // Dinamana (Length of Day)
  const dinamana = useMemo(() => {
    const sr = chart.panchang?.sunriseLocal || '06:00:00';
    const ss = chart.panchang?.sunsetLocal || '18:00:00';
    const [srH, srM] = sr.split(':').map(Number);
    const [ssH, ssM] = ss.split(':').map(Number);
    let diffM = (ssH * 60 + (ssM || 0)) - (srH * 60 + (srM || 0));
    if (diffM < 0) diffM += 1440;
    const h = Math.floor(diffM / 60);
    const m = diffM % 60;
    const ghatis = Math.floor(diffM / 24);
    const vighatis = Math.round(((diffM % 24) / 24) * 60);
    return {
      hoursStr: `${h}h ${m}m`,
      ghatisStr: `${ghatis} Gh ${vighatis} Vig`,
      ratrimanaHoursStr: `${24 - h - (m ? 1 : 0)}h ${60 - (m || 60)}m`,
      ratrimanaGhatisStr: `${60 - ghatis} Gh ${60 - vighatis} Vig`,
    };
  }, [chart.panchang]);

  // Format all details for plain-text copy
  const fullTextSummary = useMemo(() => {
    const lines: string[] = [];
    lines.push('========================================================================');
    lines.push(`       AV ASTRO VIBE — COMPLETE NATIVE ASTROLOGICAL DATA SHEET         `);
    lines.push('========================================================================');
    lines.push(`Native Name     : ${effectiveInput.name || 'New Native'}`);
    lines.push(`Gender          : ${effectiveInput.gender || 'Not specified'}`);
    lines.push(`Date of Birth   : ${effectiveInput.date}`);
    lines.push(`Time of Birth   : ${effectiveInput.time} (Local Clock Time)`);
    lines.push(`Place of Birth  : ${effectiveInput.city}, ${effectiveInput.country || ''}`);
    lines.push(`Latitude        : ${effectiveInput.latitude}° (${effectiveInput.latitude >= 0 ? 'N' : 'S'})`);
    lines.push(`Longitude       : ${effectiveInput.longitude}° (${effectiveInput.longitude >= 0 ? 'E' : 'W'})`);
    lines.push(`Time Zone / UTC : ${effectiveInput.timezone} (${chart.offsetMinutesUsed ? (chart.offsetMinutesUsed >= 0 ? '+' : '-') + Math.floor(Math.abs(chart.offsetMinutesUsed) / 60) + ':' + (Math.abs(chart.offsetMinutesUsed) % 60) : '+05:30'})`);
    lines.push(`Ayanamsa        : ${chart.ayanamsaDms || '23° 42\' 52"'} (Lahiri Chitrapaksha)`);
    lines.push(`Sunrise / Sunset: ${chart.panchang?.sunriseLocal || '06:00:00'} / ${chart.panchang?.sunsetLocal || '18:00:00'}`);
    lines.push(`Dinamana (Day)  : ${dinamana.hoursStr} (${dinamana.ghatisStr})`);
    lines.push(`Ratrimana(Night): ${dinamana.ratrimanaHoursStr} (${dinamana.ratrimanaGhatisStr})`);
    lines.push('------------------------------------------------------------------------');
    lines.push('JANMA PANCHANGA:');
    lines.push(`Tithi           : ${chart.panchang?.tithi?.name || 'Shukla Navami'} (${chart.panchang?.tithi?.paksha || 'Shukla'})`);
    lines.push(`Vaara (Weekday) : ${chart.panchang?.vara?.name || 'Somavara'}`);
    lines.push(`Nakshatra       : ${moon ? `${moon.nakshatraName} Pada ${moon.pada}` : 'Ashwini-1'}`);
    lines.push(`Yoga            : ${chart.panchang?.yoga?.name || 'Vishkambha'}`);
    lines.push(`Karana          : ${chart.panchang?.karana?.name || 'Bava'}`);
    lines.push(`Avakahada       : Varna: ${avakahada.varna}, Vashya: ${avakahada.vashya}, Yoni: ${avakahada.yoni}, Gana: ${avakahada.gana}, Nadi: ${avakahada.nadi}, Paya: ${avakahada.payaEn}`);
    lines.push('------------------------------------------------------------------------');
    lines.push('PLANETARY POSITIONS (GRAHA SPASHTA):');
    lines.push('Body       R/C  Sign           Longitude     Nakshatra - Pada   Dignity     Karaka');
    lines.push('------------------------------------------------------------------------');

    // Ascendant
    lines.push(
      `Lagna (Asc)      ${trSign(chart.ascendant.signIndex, 'en').padEnd(14)} ${chart.ascendant.shortDms.padEnd(13)} ${chart.ascendant.nakshatraName || 'Ashwini'} - ${chart.ascendant.pada || 1}`
    );

    // Planets
    for (const p of chart.planets) {
      const status = `${p.isRetrograde ? 'R ' : '  '}${p.isCombust ? 'C ' : '  '}`.trim() || '-';
      const sign = trSign(p.signIndex, 'en').padEnd(14);
      const dms = p.shortDms.padEnd(13);
      const nak = `${p.nakshatraName} - ${p.pada}`.padEnd(18);
      const dignity = (p.dignity || 'Neutral').padEnd(11);
      const karaka = p.charaKaraka || '-';
      lines.push(`${p.id.padEnd(10)} ${status.padEnd(4)} ${sign} ${dms} ${nak} ${dignity} ${karaka}`);
    }

    lines.push('========================================================================');
    return lines.join('\n');
  }, [effectiveInput, chart, dinamana, avakahada, moon]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(fullTextSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([fullTextSummary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(effectiveInput.name || 'native').replace(/[^a-z0-9]+/gi, '_')}_astro_data.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen && !isInline) return null;

  const content = (
    <div className="av-native-sheet-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 1. Header Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          borderBottom: '1px solid var(--border, #e2e8f0)',
          paddingBottom: '12px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge" style={{ background: 'var(--accent, #b45309)', color: '#fff', fontSize: '11px' }}>
              Full Astro Profile
            </span>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text, #1e293b)' }}>
              {isHi ? 'जातक सम्पूर्ण ज्योतिषीय विवरण पत्रिका' : 'Complete Native Astrological Data Sheet'}
            </h2>
          </div>
          <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-muted, #64748b)' }}>
            <strong>{effectiveInput.name || 'New Native'}</strong> · {effectiveInput.date} · {effectiveInput.time} · {effectiveInput.city}, {effectiveInput.country || ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={handleCopy}
            title={isHi ? 'सम्पूर्ण डेटा क्लिपबोर्ड में कॉपी करें' : 'Copy All Astro Details'}
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            <span>{copied ? (isHi ? 'कॉपी हो गया!' : 'Copied!') : (isHi ? 'कॉपी' : 'Copy Data')}</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={handleDownload}
            title={isHi ? 'टेक्स्ट फाइल डाउनलोड करें' : 'Download TXT Report'}
          >
            <Download size={14} />
            <span>{isHi ? 'डाउनलोड' : 'Download TXT'}</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => triggerAppPrint(`AV Astro Vibe - Full Details Sheet (${chart.input.name})`)}
            title={isHi ? 'प्रिंट / PDF सेव करें' : 'Print / Save PDF'}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
          </button>
          {!isInline && onClose && (
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close"
              style={{ marginLeft: '6px' }}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 2. Three-Column Executive Astro Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
        {/* Box A: Birth Coordinates & Time Constants */}
        <div
          style={{
            background: 'var(--bg-subtle, #f8fafc)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '8px',
            padding: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', marginBottom: '8px', color: 'var(--accent, #b45309)' }}>
            <MapPin size={15} />
            <span>{isHi ? 'जन्म विवरण व देशांतर/अक्षांश' : 'Birth Location & Coordinates'}</span>
          </div>
          <table className="av-table-dense" style={{ width: '100%', fontSize: '12px' }}>
            <tbody>
              <tr><td style={{ color: '#888' }}>{isHi ? 'स्थान / शहर' : 'City / Place'}</td><td><strong>{effectiveInput.city}</strong></td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'देश' : 'Country'}</td><td>{effectiveInput.country || 'India'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'अक्षांश (Latitude)' : 'Latitude'}</td><td className="mono">{effectiveInput.latitude}° ({effectiveInput.latitude >= 0 ? 'North' : 'South'})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'देशांतर (Longitude)' : 'Longitude'}</td><td className="mono">{effectiveInput.longitude}° ({effectiveInput.longitude >= 0 ? 'East' : 'West'})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'समय क्षेत्र' : 'Timezone'}</td><td className="mono">{effectiveInput.timezone} ({chart.offsetMinutesUsed ? (chart.offsetMinutesUsed >= 0 ? '+' : '-') + Math.floor(Math.abs(chart.offsetMinutesUsed) / 60) + ':' + (Math.abs(chart.offsetMinutesUsed) % 60) : '+05:30'})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'अयनांश' : 'Ayanamsa'}</td><td className="mono"><strong>{chart.ayanamsaDms || '23° 42\' 52"'}</strong> (Lahiri)</td></tr>
            </tbody>
          </table>
        </div>

        {/* Box B: Astronomical & Sun Timings */}
        <div
          style={{
            background: 'var(--bg-subtle, #f8fafc)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '8px',
            padding: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', marginBottom: '8px', color: 'var(--accent, #b45309)' }}>
            <Sun size={15} />
            <span>{isHi ? 'सौर व काल गणना (Dinamana)' : 'Astronomical & Solar Timings'}</span>
          </div>
          <table className="av-table-dense" style={{ width: '100%', fontSize: '12px' }}>
            <tbody>
              <tr><td style={{ color: '#888' }}>{isHi ? 'सूर्योदय (Sunrise)' : 'Sunrise'}</td><td className="mono">{chart.panchang?.sunriseLocal || '06:00:00'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'सूर्यास्त (Sunset)' : 'Sunset'}</td><td className="mono">{chart.panchang?.sunsetLocal || '18:00:00'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'दिनमान (Day Length)' : 'Dinamana (Day Length)'}</td><td className="mono"><strong>{dinamana.hoursStr}</strong> ({dinamana.ghatisStr})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'रात्रिमान (Night)' : 'Ratrimana (Night)'}</td><td className="mono">{dinamana.ratrimanaHoursStr} ({dinamana.ratrimanaGhatisStr})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'लग्न स्फुट' : 'Ascendant (Lagna)'}</td><td className="mono"><strong>{trSign(chart.ascendant.signIndex, lang)} {chart.ascendant.shortDms}</strong></td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'चंद्र राशि' : 'Moon Sign (Rashi)'}</td><td className="mono"><strong>{moon ? `${trSign(moon.signIndex, lang)} (${moon.shortDms})` : '-'}</strong></td></tr>
            </tbody>
          </table>
        </div>

        {/* Box C: Janma Panchanga & Avakahada */}
        <div
          style={{
            background: 'var(--bg-subtle, #f8fafc)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '8px',
            padding: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '13px', marginBottom: '8px', color: 'var(--accent, #b45309)' }}>
            <Compass size={15} />
            <span>{isHi ? 'जन्म पंचांग एवं अवकहड़ा चक्र' : 'Janma Panchanga & Avakahada'}</span>
          </div>
          <table className="av-table-dense" style={{ width: '100%', fontSize: '12px' }}>
            <tbody>
              <tr><td style={{ color: '#888' }}>{isHi ? 'तिथि (Tithi)' : 'Tithi'}</td><td><strong>{chart.panchang?.tithi?.name || 'Shukla Navami'}</strong> ({chart.panchang?.tithi?.paksha || 'Shukla'})</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'वार (Weekday)' : 'Vaara'}</td><td>{chart.panchang?.vara?.name || 'Somavara'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'नक्षत्र व चरण' : 'Nakshatra & Pada'}</td><td><strong>{moon ? `${moon.nakshatraName} - Pada ${moon.pada}` : 'Ashwini-1'}</strong></td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'योग (Yoga)' : 'Yoga'}</td><td>{chart.panchang?.yoga?.name || 'Vishkambha'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'करण (Karana)' : 'Karana'}</td><td>{chart.panchang?.karana?.name || 'Bava'}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'वर्ण / वश्य / योनि' : 'Varna / Vashya / Yoni'}</td><td>{avakahada.varna} · {avakahada.vashya} · {avakahada.yoni}</td></tr>
              <tr><td style={{ color: '#888' }}>{isHi ? 'गण / नाड़ी / पाया' : 'Gana / Nadi / Paya'}</td><td>{avakahada.gana} · {avakahada.nadi} · {avakahada.payaEn || 'Silver'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Complete Planetary Positions Table (Graha Spashta) */}
      <div
        style={{
          background: 'var(--bg-elevated, #fff)',
          border: '1px solid var(--border, #e2e8f0)',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '10px 14px',
            background: 'var(--bg-subtle, #f8fafc)',
            borderBottom: '1px solid var(--border, #e2e8f0)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--accent, #b45309)' }}>
            {isHi ? 'सम्पूर्ण ग्रह स्पष्ट, नक्षत्र, डिग्निटी व चर कारक सारणी' : 'Comprehensive Graha Spashta, Nakshatra, Dignity & Chara Karaka Table'}
          </div>
          <span className="badge" style={{ fontSize: '11px' }}>
            16 Grahas & Special Points
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="av-table-dense" style={{ width: '100%', fontSize: '12px' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)' }}>
                <th>{isHi ? 'ग्रह / बिंदु' : 'Body / Point'}</th>
                <th>{isHi ? 'स्थिति' : 'R/C'}</th>
                <th>{isHi ? 'राशि' : 'Sign'}</th>
                <th>{isHi ? 'अंश-कला-विकला' : 'Longitude (DMS)'}</th>
                <th>{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                <th>{isHi ? 'चरण' : 'Pada'}</th>
                <th>{isHi ? 'नक्षत्र स्वामी' : 'Lord'}</th>
                <th>{isHi ? 'उप-स्वामी' : 'Sub-Lord'}</th>
                <th>{isHi ? 'अवस्था / डिग्निटी' : 'Dignity'}</th>
                <th>{isHi ? 'चर कारक' : 'Chara Karaka'}</th>
                <th>{isHi ? 'षड्बल रूप' : 'Shadbala'}</th>
              </tr>
            </thead>
            <tbody>
              {/* Ascendant */}
              <tr style={{ background: 'rgba(217, 119, 6, 0.04)' }}>
                <td><strong>Lagna (Ascendant)</strong></td>
                <td>-</td>
                <td><strong>{trSign(chart.ascendant.signIndex, lang)}</strong></td>
                <td className="mono"><strong>{chart.ascendant.shortDms}</strong></td>
                <td>{chart.ascendant.nakshatraName || 'Ashwini'}</td>
                <td>{chart.ascendant.pada || 1}</td>
                <td>{chart.ascendant.nakshatraLord || 'Ketu'}</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
              </tr>

              {/* 9 Classical Planets */}
              {chart.planets.map((p) => {
                const isBenefic = p.id === 'Jupiter' || p.id === 'Venus';
                const sbRow = chart.shadbala?.find((s) => s.planet === p.id);
                return (
                  <tr key={p.id}>
                    <td>
                      <strong style={{ color: isBenefic ? 'var(--accent, #b45309)' : 'inherit' }}>
                        {trPlanet(p.id, lang)} ({p.id})
                      </strong>
                    </td>
                    <td>
                      {p.isRetrograde && <span className="av-tag-sm" style={{ background: '#fef3c7', color: '#92400e' }}>R</span>}
                      {p.isCombust && <span className="av-tag-sm" style={{ background: '#fee2e2', color: '#b91c1c', marginLeft: '2px' }}>C</span>}
                      {!p.isRetrograde && !p.isCombust && <span style={{ color: '#aaa' }}>-</span>}
                    </td>
                    <td>{trSign(p.signIndex, lang)}</td>
                    <td className="mono"><strong>{p.shortDms}</strong></td>
                    <td>{p.nakshatraName}</td>
                    <td className="mono">{p.pada}</td>
                    <td>{trPlanet(p.nakshatraLord || '', lang)}</td>
                    <td>{p.subLord || '-'}</td>
                    <td>
                      <span className="av-tag-sm">{p.dignity || 'Neutral'}</span>
                    </td>
                    <td>
                      {p.charaKaraka ? <strong>{p.charaKaraka}</strong> : '-'}
                    </td>
                    <td className="mono">
                      {sbRow ? `${sbRow.totalRupas.toFixed(2)} (${sbRow.isStrong ? 'Strong' : 'Mod'})` : '-'}
                    </td>
                  </tr>
                );
              })}

              {/* Special Lagnas & Upagrahas */}
              {sensitivePoints?.points?.slice(0, 10).map((pt: any, idx: number) => {
                const nakIdx = Math.floor(((pt.longitude % 360) + 360) % 360 / (360 / 27));
                const nakObj = NAKSHATRAS[nakIdx] || {};
                const pada = Math.floor((((pt.longitude % 360) + 360) % 360 % (360 / 27)) / (360 / 108)) + 1;
                const ptName = isHi ? (pt.nameHi || pt.nameEn || pt.id) : (pt.nameEn || pt.nameHi || pt.id);
                const sName = isHi ? (pt.signNameHi || pt.signNameEn) : (pt.signNameEn || pt.signNameHi);
                return (
                  <tr key={idx} style={{ opacity: 0.9 }}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary, #333)' }}>{ptName}</td>
                    <td>-</td>
                    <td>{sName || trSign(pt.signIndex, lang)}</td>
                    <td className="mono">{pt.dms || toDms(pt.longitude || 0)}</td>
                    <td>{nakObj.name ? `${nakObj.name}-${pada}` : '-'}</td>
                    <td>{pada || '-'}</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (isInline) {
    return content;
  }

  return (
    <div
      className="modal-backdrop"
      style={{
        zIndex: 100000,
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        className="modal-card modal-lg"
        style={{
          maxWidth: '960px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--bg-elevated, #fff)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </div>
    </div>
  );
};
