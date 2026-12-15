import React, { useMemo, useState } from 'react';
import { Baby, Calendar, Heart, Sparkles } from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import {
  computeConceptionMuhurta,
  computeDeliveryMuhurta,
  type ConceptionGenderPreference,
} from '../../astro/progenyAndDeliveryMuhurta';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatDateDmy } from '../../astro/time';
import { DateDmyInput } from '../DateDmyInput';

interface ProgenyMuhurtaViewProps {
  chart: ChartData;
  profiles?: BirthInput[];
  settings?: CalcSettings;
}

export const ProgenyMuhurtaView: React.FC<ProgenyMuhurtaViewProps> = ({
  chart,
  profiles = [],
  settings,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<'conception' | 'delivery'>('conception');

  const allProfiles = useMemo(
    () => (profiles && profiles.length > 0 ? profiles : [chart.input]),
    [profiles, chart.input],
  );

  // Allow selecting Mother/Wife only, Father/Husband only, or Both!
  const [motherId, setMotherId] = useState<string>(() => (chart.input.gender === 'female' ? chart.input.id : 'none'));
  const [fatherId, setFatherId] = useState<string>(() => (chart.input.gender !== 'female' ? chart.input.id : 'none'));

  const motherChart = useMemo(() => {
    if (motherId === 'none') return null;
    if (motherId === chart.input.id) return chart;
    const inp = allProfiles.find((p) => p.id === motherId);
    return inp ? calculateChart(inp, settings || DEFAULT_SETTINGS) : null;
  }, [motherId, chart, allProfiles, settings]);

  const fatherChart = useMemo(() => {
    if (fatherId === 'none') return null;
    if (fatherId === chart.input.id) return chart;
    const inp = allProfiles.find((p) => p.id === fatherId);
    return inp ? calculateChart(inp, settings || DEFAULT_SETTINGS) : null;
  }, [fatherId, chart, allProfiles, settings]);

  // Conception options
  const [preference, setPreference] = useState<ConceptionGenderPreference>('any');
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [scanDays, setScanDays] = useState<number>(45);

  const conceptionReport = useMemo(
    () => computeConceptionMuhurta(fatherChart, motherChart, preference, startDate, scanDays),
    [fatherChart, motherChart, preference, startDate, scanDays],
  );

  // Delivery options
  const [pregnancyMonth, setPregnancyMonth] = useState<7 | 8 | 9>(9);
  const deliveryReport = useMemo(
    () => computeDeliveryMuhurta(fatherChart, motherChart, pregnancyMonth, startDate),
    [fatherChart, motherChart, pregnancyMonth, startDate],
  );

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Baby size={22} color="var(--accent)" />
              {isHi ? 'संतान गर्भाधान एवं प्रसव मुहूर्त केंद्र' : 'Conception (Garbhadhana) & Baby Delivery Muhurta'}
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
              {isHi
                ? 'माता, पिता या दोनों की कुंडली से प्रथम संतान, पुत्र/कन्या गर्भाधान मुहूर्त तथा गर्भावस्था के माह अनुसार सुरक्षित प्रसव मुहूर्त।'
                : 'Uses Husband, Wife, or Both charts to find auspicious Conception dates/times (Healthy First Baby, Putra-Prada, Kanya-Prada) and Baby Delivery Muhurat by running pregnancy month.'}
            </p>
          </div>
        </div>

        {/* Parent Chart Selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginTop: '12px', fontSize: '12.5px' }}>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'माता / पत्नी की कुंडली (Mother / Wife)' : 'Mother / Wife Chart'}</span>
            <select className="input" value={motherId} onChange={(e) => setMotherId(e.target.value)}>
              <option value="none">{isHi ? '— शामिल न करें (Optional) —' : '— Not Selected —'}</option>
              {allProfiles.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({formatDateDmy(p.date)})</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'पिता / पति की कुंडली (Father / Husband)' : 'Father / Husband Chart'}</span>
            <select className="input" value={fatherId} onChange={(e) => setFatherId(e.target.value)}>
              <option value="none">{isHi ? '— शामिल न करें (Optional) —' : '— Not Selected —'}</option>
              {allProfiles.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({formatDateDmy(p.date)})</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'प्रारंभ तिथि (Start Date)' : 'Scan From Date'}</span>
            <DateDmyInput className="input mono" value={startDate} onChange={setStartDate} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          <button type="button" className={`btn btn-sm ${tab === 'conception' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('conception')}>
            <Heart size={13} /> {isHi ? 'गर्भाधान मुहूर्त (Conception)' : 'Conception Muhurta'}
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'delivery' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('delivery')}>
            <Calendar size={13} /> {isHi ? 'प्रसव मुहूर्त (Delivery)' : 'Baby Delivery Muhurta'}
          </button>
        </div>
      </section>

      {tab === 'conception' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {([
                ['any', isHi ? 'प्रथम/स्वस्थ संतान (कोई भी)' : 'First / Healthy Baby (Any Gender)'],
                ['boy', isHi ? 'पुत्र-प्रद योग (Baby Boy)' : 'Baby Boy (Putra-Prada)'],
                ['girl', isHi ? 'कन्या-प्रद योग (Baby Girl)' : 'Baby Girl (Kanya-Prada)'],
              ] as const).map(([id, label]) => (
                <button key={id} type="button" className={`btn btn-sm ${preference === id ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPreference(id)}>
                  <Sparkles size={13} /> {label}
                </button>
              ))}
            </div>
            <select className="input" style={{ width: 'auto' }} value={scanDays} onChange={(e) => setScanDays(Number(e.target.value))}>
              <option value={30}>Next 30 Days</option>
              <option value={45}>Next 45 Days</option>
              <option value={60}>Next 60 Days</option>
            </select>
          </div>

          {(conceptionReport.beejaSphutaSign || conceptionReport.kshetraSphutaSign) && (
            <div className="muted" style={{ fontSize: '12.5px', padding: '8px 10px', background: 'var(--bg-subtle)', borderRadius: '8px' }}>
              {conceptionReport.beejaSphutaSign && <span><strong>Husband Beeja Sphuta:</strong> {conceptionReport.beejaSphutaSign} · </span>}
              {conceptionReport.kshetraSphutaSign && <span><strong>Wife Kshetra Sphuta:</strong> {conceptionReport.kshetraSphutaSign}</span>}
            </div>
          )}

          <div className="muted" style={{ fontSize: '12px' }}>
            {isHi ? conceptionReport.disclaimerHi : conceptionReport.disclaimerEn}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Window</th>
                  <th>Nakshatra / Tithi</th>
                  <th>Lagna / D-9</th>
                  <th>Score</th>
                  <th>Matched Rules</th>
                </tr>
              </thead>
              <tbody>
                {conceptionReport.windows.map((w, idx) => (
                  <tr key={`${w.dateIso}-${w.startTimeLocal}-${idx}`}>
                    <td className="mono"><strong>{formatDateDmy(w.dateIso)}</strong> ({w.weekday.slice(0, 3)})</td>
                    <td className="mono">{w.startTimeLocal}–{w.endTimeLocal}</td>
                    <td>{w.nakshatra} · {w.tithiPaksha} T{w.tithiNumber}</td>
                    <td>{w.lagnaSign} / {w.d9Sign}</td>
                    <td><span className="badge badge-accent mono">{w.score}/100</span></td>
                    <td style={{ fontSize: '12px' }}>{(isHi ? w.matchedRulesHi : w.matchedRulesEn).join(' · ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'delivery' && (
        <section className="card" style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'गर्भावस्था माह के अनुसार प्रसव मुहूर्त' : 'Baby Delivery Muhurat by Running Pregnancy Month'}</h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {([7, 8, 9] as const).map((m) => (
                <button key={m} type="button" className={`btn btn-sm ${pregnancyMonth === m ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPregnancyMonth(m)}>
                  {isHi ? `${m}वाँ माह (Month ${m})` : `Month ${m} Running`}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--accent-soft)', fontSize: '12.5px', fontWeight: 700 }}>
            {isHi ? deliveryReport.scanWindowLabelHi : deliveryReport.scanWindowLabelEn}
          </div>

          <div className="muted" style={{ fontSize: '12px' }}>
            {isHi ? deliveryReport.disclaimerHi : deliveryReport.disclaimerEn}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Window</th>
                  <th>Infant Lagna</th>
                  <th>Infant Moon / Nakshatra</th>
                  <th>Score</th>
                  <th>Shuddhi & Parent Checks</th>
                </tr>
              </thead>
              <tbody>
                {deliveryReport.windows.map((w, idx) => (
                  <tr key={`${w.dateIso}-${w.startTimeLocal}-${idx}`}>
                    <td className="mono"><strong>{formatDateDmy(w.dateIso)}</strong> ({w.weekday.slice(0, 3)})</td>
                    <td className="mono">{w.startTimeLocal}–{w.endTimeLocal}</td>
                    <td><strong>{w.infantLagna}</strong></td>
                    <td>{w.infantMoonSign} · {w.infantNakshatra}</td>
                    <td><span className="badge badge-accent mono">{w.score}/100</span></td>
                    <td style={{ fontSize: '12px' }}>{(isHi ? w.matchedRulesHi : w.matchedRulesEn).join(' · ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
