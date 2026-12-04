import React, { useMemo, useState } from 'react';
import { Compass, Play, Sparkles } from 'lucide-react';
import { VedicChartSvg, type ChartBadgeItem } from '../../components/VedicChartSvg';
import { trPlanetShort } from '../../i18n/translations';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import {
  analyzeCustomMediniEvent,
  detectEventTypeFromDescription,
  type EventAnalyzerType,
} from '../forecasts/mediniEventAnalyzerEngine';
import type { MediniSettings } from '../types';

export interface MediniEventAnalyzerViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

type ResultTab = 'chart' | 'horizons' | 'sectors' | 'houses' | 'signs' | 'planets' | 'rules';

const EVENT_TYPE_LABELS: Record<EventAnalyzerType, { en: string; hi: string }> = {
  auto: { en: 'Auto-Detect from Description', hi: 'विवरण से स्वतः पहचानें (Auto)' },
  politics_governance: { en: 'Politics, Election & Governance', hi: 'राजनीति, चुनाव व शासन' },
  war_conflict: { en: 'War, Border & Geopolitical Conflict', hi: 'युद्ध, सीमा व भू-राजनीतिक संघर्ष' },
  disaster_earthquake: { en: 'Earthquake, Flood & Natural Disaster', hi: 'भूकंप, बाढ़ व प्राकृतिक आपदा' },
  economy_market: { en: 'Economy, Markets & Commodities', hi: 'अर्थव्यवस्था, बाज़ार व कमोडिटी' },
  weather_agriculture: { en: 'Weather, Monsoon & Agriculture', hi: 'मौसम, मानसून व कृषि' },
  transport_accident: { en: 'Aviation, Rail & Transport Accident', hi: 'विमान, रेल व परिवहन दुर्घटना' },
  public_health: { en: 'Public Health & Epidemic', hi: 'जन-स्वास्थ्य व महामारी' },
};

export const MediniEventAnalyzerView: React.FC<MediniEventAnalyzerViewProps> = ({ settings, isHi }) => {
  const defaultCountry =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];

  const [eventType, setEventType] = useState<EventAnalyzerType>('auto');
  const [dateIso, setDateIso] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [timeHms, setTimeHms] = useState<string>('12:00:00');
  const [selectedCountryId, setSelectedCountryId] = useState<string>(defaultCountry.countryId);
  const [placeName, setPlaceName] = useState<string>(`${defaultCountry.capitalCity}, ${defaultCountry.nameEn}`);
  const [latitude, setLatitude] = useState<string>(String(defaultCountry.latitude));
  const [longitude, setLongitude] = useState<string>(String(defaultCountry.longitude));
  const [timezone, setTimezone] = useState<string>(defaultCountry.primaryTimezone);
  const [utcOffsetMinutes, setUtcOffsetMinutes] = useState<string>(defaultCountry.countryId === 'IN' ? '330' : '0');
  const [description, setDescription] = useState<string>(
    'Major parliamentary cabinet policy decision and budget announcement in New Delhi'
  );
  const [chartStyle, setChartStyle] = useState<'north' | 'south' | 'east'>('north');
  const [resultTab, setResultTab] = useState<ResultTab>('chart');
  const [executedParams, setExecutedParams] = useState(() => ({
    eventType: 'auto' as EventAnalyzerType,
    dateIso: new Date().toISOString().slice(0, 10),
    timeHms: '12:00:00',
    placeName: `${defaultCountry.capitalCity}, ${defaultCountry.nameEn}`,
    latitude: defaultCountry.latitude,
    longitude: defaultCountry.longitude,
    timezone: defaultCountry.primaryTimezone,
    utcOffsetMinutes: defaultCountry.countryId === 'IN' ? 330 : 0,
    description: 'Major parliamentary cabinet policy decision and budget announcement in New Delhi',
  }));

  const liveDetected = useMemo(
    () => (eventType === 'auto' ? detectEventTypeFromDescription(description) : eventType),
    [eventType, description]
  );

  const report = useMemo(
    () =>
      analyzeCustomMediniEvent({
        ...executedParams,
        ayanamsa: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [executedParams, settings.ayanamsa, settings.nodeMode]
  );

  const chartItems: ChartBadgeItem[] = useMemo(() => {
    const lang = isHi ? 'hi' : 'en';
    return [
      {
        id: 'Asc',
        label: trPlanetShort('Asc', lang),
        signIndex: report.snapshot.ascendantSignIndex,
        isLagna: true,
      },
      ...report.snapshot.planets.map((p) => ({
        id: p.id,
        label: trPlanetShort(p.id, lang),
        signIndex: p.signIndex,
        isRetro: p.isRetrograde,
      })),
    ];
  }, [report.snapshot, isHi]);

  const handleSelectCountryPreset = (countryId: string) => {
    setSelectedCountryId(countryId);
    const c = MEDINI_COUNTRIES.find((x) => x.countryId === countryId);
    if (c) {
      setPlaceName(`${c.capitalCity}, ${c.nameEn}`);
      setLatitude(String(c.latitude));
      setLongitude(String(c.longitude));
      setTimezone(c.primaryTimezone);
      setUtcOffsetMinutes(c.countryId === 'IN' ? '330' : '0');
    }
  };

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    setExecutedParams({
      eventType,
      dateIso,
      timeHms,
      placeName: placeName.trim() || 'New Delhi',
      latitude: parseFloat(latitude) || 28.6139,
      longitude: parseFloat(longitude) || 77.209,
      timezone: timezone.trim() || 'Asia/Kolkata',
      utcOffsetMinutes: parseInt(utcOffsetMinutes, 10) || 0,
      description,
    });
  };

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Sparkles size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'घटना कुंडली एवं संपूर्ण मेदिनी ज्योतिष विश्लेषक (Personal-Style Tool)'
                : 'Event Chart & Full Medini Jyotish Analyzer'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'किसी भी घटना का प्रकार, समय, स्थान व विवरण दर्ज करें और Execute दबाएँ — कुंडली, भाव-वार, राशि-वार, ग्रह-वार और मेदिनी नियम तुरंत देखें।'
                : 'Enter any event type, time, place, and description and click Execute — view the Event Kundali, House-wise, Sign-wise, Planet-wise, and Medini rule analysis.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleExecute} style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
            <label style={{ fontSize: 12 }}>
              {isHi ? 'घटना प्रकार:' : 'Event Type:'}
              <select
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventAnalyzerType)}
              >
                {(Object.keys(EVENT_TYPE_LABELS) as EventAnalyzerType[]).map((k) => (
                  <option key={k} value={k}>
                    {isHi ? EVENT_TYPE_LABELS[k].hi : EVENT_TYPE_LABELS[k].en}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12 }}>
              {isHi ? 'देश / स्थान प्रीसेट:' : 'Country / Capital Preset:'}
              <select
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={selectedCountryId}
                onChange={(e) => handleSelectCountryPreset(e.target.value)}
              >
                {MEDINI_COUNTRIES.map((c) => (
                  <option key={c.countryId} value={c.countryId}>
                    {isHi ? c.nameHi : c.nameEn} ({c.capitalCity})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ fontSize: 12 }}>
              {isHi ? 'तिथि:' : 'Event Date:'}
              <input
                type="date"
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                required
              />
            </label>

            <label style={{ fontSize: 12 }}>
              {isHi ? 'समय:' : 'Event Time:'}
              <input
                type="time"
                step="1"
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={timeHms}
                onChange={(e) => setTimeHms(e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value)}
                required
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
            <label style={{ fontSize: 12 }}>
              {isHi ? 'स्थान का नाम:' : 'Place Name:'}
              <input
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
              />
            </label>
            <label style={{ fontSize: 12 }}>
              {isHi ? 'अक्षांश (Lat):' : 'Latitude:'}
              <input
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </label>
            <label style={{ fontSize: 12 }}>
              {isHi ? 'देशांतर (Lon):' : 'Longitude:'}
              <input
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </label>
            <label style={{ fontSize: 12 }}>
              {isHi ? 'UTC ऑफसेट (मिनट):' : 'UTC Offset (min):'}
              <input
                className="av-medini-input"
                style={{ width: '100%', marginTop: 4 }}
                value={utcOffsetMinutes}
                onChange={(e) => setUtcOffsetMinutes(e.target.value)}
              />
            </label>
          </div>

          <label style={{ fontSize: 12 }}>
            {isHi ? 'घटना विवरण (Auto-Detect यहाँ से श्रेणी पहचानता है):' : 'Event Description (Auto-Detect classifies category from here):'}
            <textarea
              className="av-medini-input"
              rows={2}
              style={{ width: '100%', marginTop: 4 }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isHi ? 'जैसे: भारत में भूकंप या संसद में नया विधेयक पारित...' : 'e.g. Earthquake in Gujarat, Cabinet policy bill, Border tension, RBI rate cut...'}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="av-medini-pill" style={{ fontSize: 11.5 }}>
              <Compass size={12} />{' '}
              {isHi ? 'पहचानी गई श्रेणी:' : 'Detected Category:'}{' '}
              <strong>{isHi ? EVENT_TYPE_LABELS[liveDetected].hi : EVENT_TYPE_LABELS[liveDetected].en}</strong>
            </span>
            <button type="submit" className="av-medini-btn-primary">
              <Play size={14} /> {isHi ? 'मेदिनी विश्लेषण चलाएँ (Execute)' : 'Execute Medini Analysis'}
            </button>
          </div>
        </form>
      </section>

      {/* Synthesis Banner & Result Tabs */}
      <section className="av-medini-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong>{isHi ? report.synthesisHi : report.synthesisEn}</strong>
            <div className="av-medini-muted" style={{ fontSize: 12, marginTop: 2 }}>
              {report.snapshot.provenance.eventLocalDateDmy} {report.snapshot.provenance.eventLocalTimeHms} ·{' '}
              {isHi ? report.samvatsaraNameHi : report.samvatsaraNameEn} (Raja: {report.rajaLord}, Mantri: {report.mantriLord})
            </div>
          </div>
          <span
            className="av-medini-pill"
            style={{
              fontWeight: 700,
              background:
                report.overallTone === 'Positive'
                  ? 'rgba(34,197,94,0.18)'
                  : report.overallTone === 'Caution'
                    ? 'rgba(239,68,68,0.18)'
                    : 'rgba(234,179,8,0.18)',
            }}
          >
            {report.overallTone}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          {(
            [
              { id: 'chart', en: '1. Event Chart', hi: '1. घटना कुंडली' },
              { id: 'horizons', en: '2. Daily / Weekly / Monthly / Yearly', hi: '2. दैनिक / साप्ताहिक / मासिक / वार्षिक' },
              { id: 'sectors', en: '3. States, Cities & Departments', hi: '3. राज्य, नगर व विभाग' },
              { id: 'houses', en: '4. House-wise (12)', hi: '4. भाव-वार (12)' },
              { id: 'signs', en: '5. Sign-wise (12)', hi: '5. राशि-वार (12)' },
              { id: 'planets', en: '6. Planet-wise (9)', hi: '6. ग्रह-वार (9)' },
              { id: 'rules', en: '7. Medini Techniques & Rules', hi: '7. मेदिनी तकनीक व नियम' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`av-medini-tab ${resultTab === t.id ? 'active' : ''}`}
              onClick={() => setResultTab(t.id)}
            >
              {isHi ? t.hi : t.en}
            </button>
          ))}
        </div>

        {/* Tab 1: Event Chart */}
        {resultTab === 'chart' && (
          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <div className="av-medini-info-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <strong>{isHi ? 'घटना लग्न कुंडली (D1)' : 'Event Lagna Chart (D1)'}</strong>
                <select
                  className="av-medini-input"
                  value={chartStyle}
                  onChange={(e) => setChartStyle(e.target.value as 'north' | 'south' | 'east')}
                >
                  <option value="north">North</option>
                  <option value="south">South</option>
                  <option value="east">East</option>
                </select>
              </div>
              <VedicChartSvg
                title={executedParams.placeName}
                subtitle={`${report.snapshot.provenance.eventLocalDateDmy} · ${report.snapshot.provenance.eventLocalTimeHms}`}
                style={chartStyle}
                lagnaSignIndex={report.snapshot.ascendantSignIndex}
                items={chartItems}
                centerLabel="EVENT D1"
                compact
              />
            </div>

            <div className="av-medini-info-box">
              <strong>{isHi ? 'त्वरित मेदिनी सारांश' : 'Quick Event Astrology Summary'}</strong>
              <ul style={{ margin: '8px 0 0 18px', fontSize: 12.5, lineHeight: 1.6 }}>
                {(isHi ? report.techniquesAppliedHi : report.techniquesAppliedEn).map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Daily / Weekly / Monthly / Yearly Horizons */}
        {resultTab === 'horizons' && (
          <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              <div className="av-medini-info-box">
                <strong>{isHi ? 'दैनिक फलित (Daily)' : 'Daily Forecast'}</strong>
                <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.55 }}>
                  {isHi ? report.horizons.dailyHi : report.horizons.dailyEn}
                </p>
              </div>
              <div className="av-medini-info-box">
                <strong>{isHi ? 'साप्ताहिक फलित (Weekly)' : 'Weekly Forecast'}</strong>
                <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.55 }}>
                  {isHi ? report.horizons.weeklyHi : report.horizons.weeklyEn}
                </p>
              </div>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'मासिक फलित (Monthly — सूर्य संक्रांति एवं ग्रहण चक्र)' : 'Monthly Forecast (Surya Sankranti & Lunation Cycle)'}</strong>
              <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.6 }}>
                {isHi ? report.horizons.monthlyHi : report.horizons.monthlyEn}
              </p>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'वार्षिक विस्तृत फलित (Yearly — संवत्सर, चैत्र प्रतिपदा व जैमिनी)' : 'Yearly Descriptive Forecast (Samvatsara, Annual & Jaimini Cycles)'}</strong>
              <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.65 }}>
                {isHi ? report.horizons.yearlyHi : report.horizons.yearlyEn}
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: States, Cities & Departments */}
        {resultTab === 'sectors' && (
          <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'प्रभावित राज्य, नगर व दिशाएँ (कूर्म एवं सर्वतोभद्र चक्र)' : 'Impacted States, Cities & Regions (Koorma & Sarvatobhadra)'}</strong>
              <div className="av-medini-status-grid" style={{ marginTop: 8 }}>
                {report.geoImpacts.map((g, i) => (
                  <div
                    key={i}
                    className="av-medini-info-box"
                    style={{
                      borderLeft: `3px solid ${g.severity === 'alert' ? '#dc2626' : g.severity === 'watch' ? '#d97706' : '#0f766e'}`,
                    }}
                  >
                    <strong>{isHi ? g.directionHi : g.directionEn}</strong>
                    <div style={{ fontSize: 12, fontWeight: 600, marginTop: 3 }}>
                      {isHi ? g.statesAndCitiesHi : g.statesAndCitiesEn}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 11.5, opacity: 0.85 }}>
                      {isHi ? g.triggerReasonHi : g.triggerReasonEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="av-medini-info-box">
              <strong>{isHi ? 'प्रभावित मंत्रालय, विभाग व कार्यक्षेत्र (Departments & Divisions)' : 'Impacted Ministries, Departments & Divisions'}</strong>
              <div className="av-medini-status-grid" style={{ marginTop: 8 }}>
                {report.departments.map((d, i) => (
                  <div key={i} className="av-medini-info-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                      <strong>{isHi ? d.departmentHi : d.departmentEn}</strong>
                      <span className="av-medini-pill" style={{ fontSize: 10.5 }}>{d.stance}</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginTop: 3 }}>
                      {isHi ? d.divisionHi : d.divisionEn}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 11.5, opacity: 0.85 }}>
                      {isHi ? d.rationaleHi : d.rationaleEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: House-wise */}
        {resultTab === 'houses' && (
          <div className="av-medini-status-grid" style={{ marginTop: 12 }}>
            {report.houseAnalyses.map((h) => (
              <div key={h.houseNumber} className="av-medini-info-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong>{isHi ? h.domainHi : h.domainEn}</strong>
                  <span className="av-medini-pill" style={{ fontSize: 10.5 }}>
                    {h.signName} ({h.lord})
                  </span>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 12 }}>
                  {isHi ? h.interpretationHi : h.interpretationEn}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Sign-wise */}
        {resultTab === 'signs' && (
          <div className="av-medini-status-grid" style={{ marginTop: 12 }}>
            {report.signAnalyses.map((s) => (
              <div key={s.signIndex} className="av-medini-info-box">
                <strong>
                  {s.signIndex + 1}. {s.signName}
                </strong>{' '}
                <span style={{ fontSize: 11, opacity: 0.78 }}>
                  ({s.elementEn} · {s.modalityEn})
                </span>
                <p style={{ margin: '4px 0 0', fontSize: 12 }}>
                  {isHi ? s.mundaneFocusHi : s.mundaneFocusEn}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Planet-wise */}
        {resultTab === 'planets' && (
          <div className="av-medini-table-wrap" style={{ marginTop: 12 }}>
            <table className="av-medini-table">
              <thead>
                <tr>
                  <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th>{isHi ? 'राशि व अंश' : 'Sign & Degree'}</th>
                  <th>{isHi ? 'नक्षत्र (पद)' : 'Nakshatra (Pada)'}</th>
                  <th>{isHi ? 'भाव' : 'House'}</th>
                  <th>{isHi ? 'मेदिनी भूमिका' : 'Mundane Significance'}</th>
                </tr>
              </thead>
              <tbody>
                {report.planetAnalyses.map((p) => (
                  <tr key={p.planetId}>
                    <td>
                      <strong>
                        {p.planetId}
                        {p.isRetrograde ? ' (R)' : ''}
                      </strong>
                    </td>
                    <td>
                      {p.signName} {p.dms}
                    </td>
                    <td>
                      {p.nakshatraName} ({p.pada})
                    </td>
                    <td>H{p.houseNumber}</td>
                    <td style={{ fontSize: 12 }}>{isHi ? p.mundaneRoleHi : p.mundaneRoleEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Medini Techniques & Rules */}
        {resultTab === 'rules' && (
          <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'लागू मेदिनी तकनीकें व खगोलीय संकेत' : 'Applied Medini Techniques & Astronomical Triggers'}</strong>
              <ul style={{ margin: '6px 0 0 18px', fontSize: 12.5, lineHeight: 1.6 }}>
                {(isHi ? report.techniquesAppliedHi : report.techniquesAppliedEn).map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="av-medini-info-box">
              <strong>{isHi ? 'प्रयुक्त मेदिनी नियम मूल्यांकन' : 'Evaluated Classical Medini Rules'}</strong>
              <ul style={{ margin: '6px 0 0 18px', fontSize: 12.5, lineHeight: 1.6 }}>
                {[
                  ...report.bookRulebook.angaAfflictions,
                  ...report.bookRulebook.planetaryRainfallYogas,
                  ...report.bookRulebook.eclipseMonthRules,
                ].map((r) => (
                  <li key={r.ruleId}>
                    <strong>{isHi ? r.titleHi : r.titleEn}:</strong> {isHi ? r.indicationHi : r.indicationEn}
                  </li>
                ))}
                {report.bookRulebook.grahaCharMonthly.map((g) => (
                  <li key={g.planetId}>
                    <strong>{g.planetId} ({g.signName}, {g.nakshatraName}):</strong> {isHi ? g.indicationHi : g.indicationEn}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
