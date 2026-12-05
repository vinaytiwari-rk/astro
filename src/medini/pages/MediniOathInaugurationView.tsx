import React, { useMemo, useState } from 'react';
import { Award, Clock, Edit3, Layers, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { COUNTRY_CHARTS_CATALOG } from '../geography/countryChartsCatalog';
import {
  computeNationalVimshottariTimeline,
  computeTransitOverlayReport,
  deleteOathPreset,
  evaluateOathOrInaugurationChart,
  loadAllOathPresets,
  upsertOathPreset,
  type OathPresetRecord,
} from '../classical/oathAndInaugurationEngine';
import { computeMediniAshtakavargaAndTajaka } from '../classical/mediniAshtakavargaAndElection';
import type { MediniSettings } from '../types';

export interface MediniOathInaugurationViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniOathInaugurationView: React.FC<MediniOathInaugurationViewProps> = ({
  settings,
  isHi,
}) => {
  const [presets, setPresets] = useState<OathPresetRecord[]>(() => loadAllOathPresets());
  const [selectedPresetId, setSelectedPresetId] = useState<string>(() => loadAllOathPresets()[0]?.id || 'in-pm-oath-2024');
  const activePreset = useMemo(
    () => presets.find((p) => p.id === selectedPresetId) || presets[0],
    [presets, selectedPresetId]
  );

  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formLocation, setFormLocation] = useState<string>('New Delhi');
  const [formDate, setFormDate] = useState<string>('2024-06-09');
  const [formTime, setFormTime] = useState<string>('12:00:00');
  const [formLat, setFormLat] = useState<string>('28.6139');
  const [formLon, setFormLon] = useState<string>('77.209');
  const [formOffset, setFormOffset] = useState<string>('330');
  const [formNotes, setFormNotes] = useState<string>('');

  const [dateIso, setDateIso] = useState<string>(activePreset?.eventDateIso || '2024-06-09');
  const [timeHms, setTimeHms] = useState<string>(activePreset?.localTimeHms || '19:15:00');
  const [offsetMin, setOffsetMin] = useState<number>(activePreset?.utcOffsetMinutes ?? 330);
  const [lat, setLat] = useState<number>(activePreset?.latitude ?? 28.6139);
  const [lon, setLon] = useState<number>(activePreset?.longitude ?? 77.209);
  const [transitDateIso, setTransitDateIso] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const selectedCountry = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0],
    [settings.selectedCountryId]
  );

  const primaryCountryChart = useMemo(() => {
    const matches = COUNTRY_CHARTS_CATALOG.filter((c) => c.countryId === selectedCountry.countryId);
    return matches.find((c) => c.isPrimaryReference) || matches[0] || COUNTRY_CHARTS_CATALOG[0];
  }, [selectedCountry.countryId]);

  const nationalFoundationUtcIso = `${primaryCountryChart.eventDateIso}T${primaryCountryChart.localTimeHms || '00:00:00'}Z`;

  const applyPreset = (id: string, list: OathPresetRecord[] = presets) => {
    setSelectedPresetId(id);
    const p = list.find((item) => item.id === id);
    if (p) {
      setDateIso(p.eventDateIso);
      setTimeHms(p.localTimeHms);
      setOffsetMin(p.utcOffsetMinutes);
      setLat(p.latitude);
      setLon(p.longitude);
    }
  };

  const openNewOathForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormLocation('New Delhi');
    setFormDate(dateIso);
    setFormTime(timeHms);
    setFormLat(String(lat));
    setFormLon(String(lon));
    setFormOffset(String(offsetMin));
    setFormNotes('');
    setShowForm(true);
  };

  const openEditOathForm = (p: OathPresetRecord) => {
    setEditingId(p.id);
    setFormTitle(p.roleTitleEn);
    setFormLocation(p.locationName);
    setFormDate(p.eventDateIso);
    setFormTime(p.localTimeHms);
    setFormLat(String(p.latitude));
    setFormLon(String(p.longitude));
    setFormOffset(String(p.utcOffsetMinutes));
    setFormNotes(p.notesEn);
    setShowForm(true);
  };

  const handleSaveOath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const id = editingId || `custom-oath-${Date.now()}`;
    const existing = editingId ? presets.find((x) => x.id === editingId) : undefined;
    const normalizedTime = formTime.length === 5 ? `${formTime}:00` : formTime || '12:00:00';
    const nextList = upsertOathPreset({
      id,
      countryId: existing?.countryId || settings.selectedCountryId || 'IN',
      roleTitleEn: formTitle.trim(),
      roleTitleHi: existing && existing.roleTitleEn === formTitle.trim() ? existing.roleTitleHi : formTitle.trim(),
      eventDateIso: formDate,
      localTimeHms: normalizedTime,
      utcOffsetMinutes: parseInt(formOffset, 10) || 0,
      timezone: existing?.timezone || 'Asia/Kolkata',
      latitude: parseFloat(formLat) || 28.6139,
      longitude: parseFloat(formLon) || 77.209,
      locationName: formLocation.trim() || 'New Delhi',
      sourceReliability: existing?.sourceReliability || 'official_gazette_recorded',
      notesEn: formNotes.trim() || 'User-recorded Oath / Institutional Inauguration chart.',
    });
    setPresets(nextList);
    applyPreset(id, nextList);
    setShowForm(false);
    setEditingId(null);
  };

  const handleDeleteOath = (id: string) => {
    const nextList = deleteOathPreset(id);
    setPresets(nextList);
    if (selectedPresetId === id && nextList[0]) {
      applyPreset(nextList[0].id, nextList);
    }
  };

  const oathReport = useMemo(
    () =>
      evaluateOathOrInaugurationChart({
        eventDateIso: dateIso,
        localTimeHms: timeHms,
        utcOffsetMinutes: offsetMin,
        timezone: activePreset.timezone,
        latitude: lat,
        longitude: lon,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        nationalFoundationUtcIso,
      }),
    [dateIso, timeHms, offsetMin, activePreset.timezone, lat, lon, settings.ayanamsa, settings.nodeMode, nationalFoundationUtcIso]
  );

  const vimshottari = useMemo(
    () =>
      computeNationalVimshottariTimeline({
        foundationUtcIso: nationalFoundationUtcIso,
        latitude: primaryCountryChart.latitude,
        longitude: primaryCountryChart.longitude,
        timezone: primaryCountryChart.timezone,
        offsetMinutes: primaryCountryChart.utcOffsetMinutes ?? 0,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
        referenceYear: settings.referenceEpochYear || 2026,
      }),
    [nationalFoundationUtcIso, primaryCountryChart, settings.ayanamsa, settings.nodeMode, settings.referenceEpochYear]
  );

  const transitOverlay = useMemo(
    () =>
      computeTransitOverlayReport({
        baseChart: oathReport.chart,
        transitDateIso,
        latitude: lat,
        longitude: lon,
        timezone: activePreset.timezone,
        utcOffsetMinutes: offsetMin,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [oathReport.chart, transitDateIso, lat, lon, activePreset.timezone, offsetMin, settings.ayanamsa, settings.nodeMode]
  );

  const avTajaka = useMemo(
    () =>
      computeMediniAshtakavargaAndTajaka(
        oathReport.chart,
        Number(dateIso.slice(0, 4)) || 2024,
        settings.referenceEpochYear || 2026,
      ),
    [oathReport.chart, dateIso, settings.referenceEpochYear]
  );

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Award size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'शपथ ग्रहण, संस्था स्थापना एवं राष्ट्रीय दशा विश्लेषण'
                : 'Oath Ceremony, Institutional Inauguration & National Dasha Engine'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'प्रधानमंत्री, राष्ट्रपति, संविधान व केंद्रीय बैंक स्थापना कुंडली तथा राष्ट्र-कुंडली से 10वें/4थे/7वें भाव की तुलना।'
                : 'Evaluates PM/President swearing-in Muhurta, constitutional/institutional founding moments & National Vimshottari timing.'}
            </p>
          </div>
        </div>

        <div className="av-medini-filter-row" style={{ marginTop: 12 }}>
          <label className="av-medini-field-inline">
            <span>{isHi ? 'प्रमुख उदाहरण:' : 'Preset:'}</span>
            <select value={selectedPresetId} onChange={(e) => applyPreset(e.target.value)}>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {isHi ? p.roleTitleHi : p.roleTitleEn}
                </option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="av-medini-pill" onClick={openNewOathForm}>
              <Plus size={12} /> {isHi ? 'नया जोड़ें' : 'Add Oath / Institution'}
            </button>
            {activePreset && (
              <>
                <button type="button" className="av-medini-pill" onClick={() => openEditOathForm(activePreset)}>
                  <Edit3 size={12} /> {isHi ? 'संपादित' : 'Edit'}
                </button>
                <button type="button" className="av-medini-pill" style={{ color: '#fca5a5' }} onClick={() => handleDeleteOath(activePreset.id)}>
                  <Trash2 size={12} /> {isHi ? 'हटाएँ' : 'Delete'}
                </button>
              </>
            )}
          </div>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'दिनांक:' : 'Date:'}</span>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
            />
          </label>

          <label className="av-medini-field-inline">
            <span>{isHi ? 'स्थानीय समय:' : 'Local Time:'}</span>
            <input
              type="time"
              step="1"
              value={timeHms}
              onChange={(e) => setTimeHms(e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value)}
              style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
            />
          </label>
        </div>

        {showForm && (
          <form onSubmit={handleSaveOath} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginTop: 10, padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.3)' }}>
            <input className="av-medini-input" required placeholder={isHi ? 'शीर्षक (जैसे संसद / शपथ)' : 'Title (Oath / Institution)'} value={formTitle} onChange={(e) => setFormTitle(e.target.value)} />
            <input className="av-medini-input" placeholder={isHi ? 'स्थान' : 'Location Name'} value={formLocation} onChange={(e) => setFormLocation(e.target.value)} />
            <input className="av-medini-input" type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
            <input className="av-medini-input" type="time" step="1" value={formTime} onChange={(e) => setFormTime(e.target.value)} />
            <input className="av-medini-input" placeholder="Lat (e.g. 28.61)" value={formLat} onChange={(e) => setFormLat(e.target.value)} />
            <input className="av-medini-input" placeholder="Lon (e.g. 77.21)" value={formLon} onChange={(e) => setFormLon(e.target.value)} />
            <input className="av-medini-input" placeholder="UTC Offset Min (330)" value={formOffset} onChange={(e) => setFormOffset(e.target.value)} />
            <input className="av-medini-input" placeholder={isHi ? 'टिप्पणी' : 'Notes'} value={formNotes} onChange={(e) => setFormNotes(e.target.value)} />
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="submit" className="av-medini-btn-primary">{editingId ? (isHi ? 'अपडेट' : 'Update') : (isHi ? 'सहेजें' : 'Save')}</button>
              <button type="button" className="av-medini-pill" onClick={() => setShowForm(false)}>{isHi ? 'रद्द' : 'Cancel'}</button>
            </div>
          </form>
        )}

        <div className="av-medini-kpi-grid" style={{ marginTop: 12 }}>
          <div className="av-medini-kpi">
            <span>{isHi ? 'शपथ लग्न' : 'Oath / Inauguration Lagna'}</span>
            <strong>{oathReport.chart.ascendantSignName}</strong>
            <small>{oathReport.chart.ascendantDms} · Moon: {oathReport.moonNakshatra}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'स्रोत विश्वसनीयता' : 'Timestamp Reliability'}</span>
            <strong>{activePreset.sourceReliability}</strong>
            <small>{activePreset.locationName}</small>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? 'राष्ट्र-कुंडली संबंध' : 'National Chart Overlay'}</span>
            <strong style={{ fontSize: 13 }}>{isHi ? oathReport.nationalOverlaySummaryHi : oathReport.nationalOverlaySummaryEn}</strong>
          </div>
          <div className="av-medini-kpi">
            <span>{isHi ? `${selectedCountry.nameHi} विंशोत्तरी महादशा` : `${selectedCountry.nameEn} Active Vimshottari`}</span>
            <strong>{vimshottari.activeMahadasha?.lord || '—'} Mahadasha</strong>
            <small>
              {vimshottari.activeMahadasha
                ? `${vimshottari.activeMahadasha.startYear}–${vimshottari.activeMahadasha.endYear}${vimshottari.activeAntardasha ? ` · AD: ${vimshottari.activeAntardasha.lord}` : ''}${vimshottari.activePratyantardasha ? ` · PD: ${vimshottari.activePratyantardasha.lord}` : ''}`
                : 'Base Cycle'}
            </small>
          </div>
        </div>
      </section>

      {/* Key Mundane Houses of the Oath Chart */}
      <section className="av-medini-card">
        <h3>
          <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'शपथ कुंडली भाव विश्लेषण (1, 4, 6, 7, 10, 11 भाव)' : 'Executive & Civic House Audit (Houses 1, 4, 6, 7, 10, 11)'}
        </h3>
        <div className="av-medini-table-wrap">
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'भाव व क्षेत्र' : 'House & Mandate'}</th>
                <th>{isHi ? 'राशि / स्वामी' : 'Sign / Lord'}</th>
                <th>{isHi ? 'स्थित ग्रह' : 'Occupants'}</th>
                <th>{isHi ? 'शास्त्रीय मूल्यांकन' : 'Assessment'}</th>
              </tr>
            </thead>
            <tbody>
              {oathReport.houseEvaluations.map((he) => (
                <tr key={he.houseNumber}>
                  <td><strong>{isHi ? he.labelHi : he.labelEn}</strong></td>
                  <td>{he.signName} ({he.lord})</td>
                  <td>{he.occupants.length > 0 ? he.occupants.join(', ') : '—'}</td>
                  <td style={{ fontSize: 12 }}>{isHi ? he.assessmentHi : he.assessmentEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul style={{ margin: '10px 0 0 18px', fontSize: 12.5 }}>
          {oathReport.muhurtaObservations.map((obs, idx) => (
            <li key={idx}>{obs}</li>
          ))}
        </ul>

        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
          <div className="av-medini-info-box">
            <strong>{isHi ? 'सक्रिय सूर्य संक्रांति व पंचांग/अंक सारांश' : 'Active Surya Sankranti, Panchakam & Chaldean Date'}</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12 }}>
              {isHi ? oathReport.activeSankrantiSummaryHi : oathReport.activeSankrantiSummaryEn}
              {' · '}
              {isHi ? oathReport.diagnostics.panchakam.nameHi : oathReport.diagnostics.panchakam.nameEn}
              {' · '}
              {isHi ? oathReport.diagnostics.chaldeanDate.summaryHi : oathReport.diagnostics.chaldeanDate.summaryEn}
            </p>
            {oathReport.natalHitAlerts.length > 0 && (
              <p style={{ margin: '4px 0 0', fontSize: 12, color: '#b45309' }}>
                <strong>{isHi ? '≤1° राष्ट्रीय बिंदु संपर्क:' : '≤1° National Anchor Hits:'}</strong>{' '}
                {oathReport.natalHitAlerts.join(' · ')}
              </p>
            )}
          </div>
            <div className="av-medini-info-box">
            <strong>{isHi ? 'सर्वाष्टकवर्ग एवं ताजिक मुंथा / सहम' : 'Sarva Ashtakavarga & Tajaka Muntha / Sahams'}</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12 }}>
              {isHi
                ? `अष्टकवर्ग बिंदु — लग्न: ${avTajaka.ashtakavarga.lagnaBindus}, दशम: ${avTajaka.ashtakavarga.tenthBindus}, सप्तम: ${avTajaka.ashtakavarga.seventhBindus} · सबसे बली: ${avTajaka.ashtakavarga.strongestSign}`
                : `SAV Bindus — Lagna: ${avTajaka.ashtakavarga.lagnaBindus}, 10H: ${avTajaka.ashtakavarga.tenthBindus}, 7H: ${avTajaka.ashtakavarga.seventhBindus} · Strongest: ${avTajaka.ashtakavarga.strongestSign}`}
            </p>
            <p style={{ margin: '3px 0 0', fontSize: 12 }}>
              {isHi
                ? `ताजिक मुंथा: ${avTajaka.tajaka.munthaSign} (${avTajaka.tajaka.munthaHouse}भाव, स्वामी ${avTajaka.tajaka.munthaLord} ${avTajaka.tajaka.munthaLordHouse}भाव में) · राज्य सहम: ${avTajaka.tajaka.rajyaSahamSign} · अर्थ सहम: ${avTajaka.tajaka.arthaSahamSign}`
                : `Tajaka Muntha: ${avTajaka.tajaka.munthaSign} (${avTajaka.tajaka.munthaHouse}H, lord ${avTajaka.tajaka.munthaLord} in ${avTajaka.tajaka.munthaLordHouse}H) · Rajya Saham: ${avTajaka.tajaka.rajyaSahamSign} · Artha Saham: ${avTajaka.tajaka.arthaSahamSign}`}
            </p>
          </div>
          <div className="av-medini-info-box">
            <strong>
              {isHi ? 'जैमिनी व विशेष मेदिनी योग जांच' : 'Jaimini Sign Dasha & Stability Diagnostics'}
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: 12 }}>
              {isHi
                ? `सक्रिय चर दशा: ${oathReport.diagnostics.jaimini.activeCharaSign} (${oathReport.diagnostics.jaimini.activeCharaYears}) · त्रिकोण: ${oathReport.diagnostics.jaimini.trikonaSigns.join(' / ')} · मंडूक संकेत: ${oathReport.diagnostics.jaimini.mandookaFocusSign}`
                : `Active Chara Dasha: ${oathReport.diagnostics.jaimini.activeCharaSign} (${oathReport.diagnostics.jaimini.activeCharaYears}) · Trikona: ${oathReport.diagnostics.jaimini.trikonaSigns.join(' / ')} · Mandooka Focus: ${oathReport.diagnostics.jaimini.mandookaFocusSign}`}
            </p>
          </div>
          {oathReport.diagnostics.findings.map((f) => (
            <div
              key={f.id}
              className="av-medini-info-box"
              style={{
                borderLeft: `3px solid ${f.severity === 'alert' ? '#dc2626' : f.severity === 'watch' ? '#d97706' : '#0f766e'}`,
              }}
            >
              <strong>{isHi ? f.titleHi : f.titleEn}</strong>
              <p style={{ margin: '3px 0 0', fontSize: 12 }}>{isHi ? f.detailHi : f.detailEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* National 120-Year Vimshottari Dasha Sequence */}
      <section className="av-medini-card">
        <h3>
          <Clock size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? `${selectedCountry.nameHi} — राष्ट्रीय विंशोत्तरी दशा चक्र (120 वर्ष)`
            : `${selectedCountry.nameEn} — National Vimshottari Mahadasha Cycle (${primaryCountryChart.labelEn})`}
        </h3>
        {vimshottari.activeMahadasha?.isDashaChiddra && (
          <div className="av-medini-alert-banner" style={{ marginTop: 8 }}>
            <ShieldAlert size={15} />
            <span>
              {isHi
                ? `दशा-छिद्र चेतावनी: वर्तमान ${vimshottari.activeMahadasha.lord} महादशा अपने अंतिम संधि काल में है — नेतृत्व व नीति में बड़े परिवर्तन के संकेत।`
                : `Dasha-Chiddra Window Active: Current ${vimshottari.activeMahadasha.lord} Mahadasha is in its closing transition phase — heightened policy/leadership turnover risk.`}
            </span>
          </div>
        )}
        <div className="av-medini-kpi-grid" style={{ marginTop: 8 }}>
          {vimshottari.periods.map((p) => (
            <div
              key={`${p.lord}-${p.startYear}`}
              className="av-medini-kpi"
              style={{
                border: p.isDashaChiddra
                  ? '1.5px solid #d97706'
                  : p.isActiveNow
                    ? '1.5px solid #0f766e'
                    : undefined,
                background: p.isDashaChiddra
                  ? 'rgba(217, 119, 6, 0.1)'
                  : p.isActiveNow
                    ? 'rgba(15, 118, 110, 0.08)'
                    : undefined,
              }}
            >
              <span>
                {p.isDashaChiddra
                  ? isHi
                    ? 'दशा-छिद्र (संधि)'
                    : 'DASHA-CHIDDRA'
                  : p.isActiveNow
                    ? isHi
                      ? 'वर्तमान महादशा'
                      : 'ACTIVE NOW'
                    : `${p.durationYears} yrs`}
              </span>
              <strong>{p.lord}</strong>
              <small>{p.startYear} – {p.endYear}</small>
            </div>
          ))}
        </div>

        <div className="av-medini-alert-banner" style={{ marginTop: 12 }}>
          <ShieldAlert size={15} />
          <span>{oathReport.disclaimerEn}</span>
        </div>
      </section>

      {/* Interactive Transit Scrubber & D1/D9/D10 Overlay */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h3>
              <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'इंटरैक्टिव गोचर स्क्रबर व D1 / D9 / D10 तुलना'
                : 'Interactive Transit Scrubber & D1 / D9 / D10 Overlay'}
            </h3>
            <p className="av-medini-muted">
              {isHi
                ? `किसी भी तिथि पर ग्रहों का गोचर इस शपथ/स्थापना कुंडली पर देखें (${transitOverlay.transitLagna} गोचर लग्न)`
                : `Scrub any date to inspect planetary transits & ≤1° hits over this chart (${transitOverlay.transitLagna} transit Lagna)`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="date"
              className="av-medini-input"
              value={transitDateIso}
              onChange={(e) => setTransitDateIso(e.target.value)}
            />
            <button type="button" className="av-medini-pill" onClick={() => setTransitDateIso(new Date().toISOString().slice(0, 10))}>
              {isHi ? 'आज' : 'Today'}
            </button>
            <button type="button" className="av-medini-pill" onClick={() => setTransitDateIso('2026-12-05')}>
              2026-12-05
            </button>
            <button type="button" className="av-medini-pill" onClick={() => setTransitDateIso('2026-12-11')}>
              2026-12-11
            </button>
          </div>
        </div>

        {transitOverlay.exactHits.length > 0 && (
          <div className="av-medini-alert-banner" style={{ marginTop: 8 }}>
            <ShieldAlert size={15} />
            <span>
              <strong>{isHi ? '≤1° सटीक गोचर संपर्क:' : '≤1° Exact Transit Hits:'}</strong>{' '}
              {transitOverlay.exactHits.join(' · ')}
            </span>
          </div>
        )}

        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                <th>{isHi ? 'गोचर राशि (D1)' : 'Transit Sign (D1)'}</th>
                <th>{isHi ? 'आधार कुंडली भाव' : 'House from Base'}</th>
                <th>{isHi ? 'नवांश (D9)' : 'Navamsha (D9)'}</th>
                <th>{isHi ? 'दशमांश (D10)' : 'Dashamsha (D10)'}</th>
                <th>{isHi ? '≤1° संपर्क' : '≤1° Natal Hit'}</th>
              </tr>
            </thead>
            <tbody>
              {transitOverlay.rows.map((r) => (
                <tr key={r.planetId}>
                  <td><strong>{r.planetId}{r.isRetrograde ? ' (R)' : ''}</strong></td>
                  <td>{r.transitSign}</td>
                  <td>H{r.houseFromBaseLagna}</td>
                  <td>{r.d9Sign}</td>
                  <td>{r.d10Sign}</td>
                  <td style={{ fontSize: 12, color: r.natalHitNote ? '#b45309' : undefined }}>
                    {r.natalHitNote || '—'}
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
