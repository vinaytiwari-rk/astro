import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Calendar,
  Clock,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  LIFE_EVENT_CATEGORIES,
  summarizeLifeEventsResearch,
  type LifeEventCategory,
  type LoggedLifeEvent,
} from '../../astro/research/lifeEventsResearchLab';
import type { BirthInput, ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';
import { DateDmyInput } from '../DateDmyInput';

interface LifeEventsResearchLabViewProps {
  chart: ChartData;
  activeInput: BirthInput;
  onNavigate: (view: string, sub?: string) => void;
}

const STORAGE_PREFIX = 'av_life_events_research_v1_';

export const LifeEventsResearchLabView: React.FC<
  LifeEventsResearchLabViewProps
> = ({ chart, activeInput, onNavigate }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const storageKey = `${STORAGE_PREFIX}${activeInput.id}`;

  const [events, setEvents] = useState<LoggedLifeEvent[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as LoggedLifeEvent[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return [];
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as LoggedLifeEvent[];
        if (Array.isArray(parsed)) {
          setEvents(parsed);
          return;
        }
      }
      setEvents([]);
    } catch {
      setEvents([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(events));
    } catch {
      // ignore quota errors
    }
  }, [events, storageKey]);

  const [category, setCategory] = useState<LifeEventCategory>('job_switch');
  const [title, setTitle] = useState<string>('');
  const [dateIso, setDateIso] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState<string>('');

  const summary = useMemo(
    () => summarizeLifeEventsResearch(chart, events),
    [chart, events]
  );

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const catMeta = LIFE_EVENT_CATEGORIES.find((c) => c.id === category) ?? LIFE_EVENT_CATEGORIES[0];
    const cleanTitle = title.trim() || (isHi ? catMeta.labelHi : catMeta.labelEn);
    const nextItem: LoggedLifeEvent = {
      id: `lev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      title: cleanTitle,
      dateIso,
      notes: notes.trim() || undefined,
    };
    setEvents((prev) => [nextItem, ...prev]);
    setTitle('');
    setNotes('');
  };

  const handleLoadResearchSample = () => {
    const birthYear = Number(activeInput.date.slice(0, 4)) || 1995;
    const sample: LoggedLifeEvent[] = [
      {
        id: `sample_1_${Date.now()}`,
        category: 'job_switch',
        title: isHi ? 'प्रथम करियर अवसर / नौकरी' : 'First Major Career Opportunity',
        dateIso: `${Math.min(2026, birthYear + 23)}-06-15`,
        notes: isHi ? 'शोध उदाहरण' : 'Research benchmark milestone',
      },
      {
        id: `sample_2_${Date.now()}`,
        category: 'marriage',
        title: isHi ? 'विवाह / संबंध निर्णय' : 'Marriage / Partnership Milestone',
        dateIso: `${Math.min(2026, birthYear + 26)}-11-24`,
      },
      {
        id: `sample_3_${Date.now()}`,
        category: 'property_vehicle',
        title: isHi ? 'वाहन / संपत्ति क्रय' : 'Vehicle or Property Purchase',
        dateIso: `${Math.min(2026, birthYear + 28)}-04-10`,
      },
    ];
    setEvents((prev) => [...sample, ...prev]);
  };

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Header Banner */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 1 · जीवन घटना एवं काल-निर्णय शोध प्रयोगशाला (Module 3)'
            : 'Phase 1 · Life Events & Timing Research Lab (Module 3)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'वास्तविक जीवन घटनाएँ बनाम दशा-गोचर शोध प्रयोगशाला'
            : 'Life Events & Historical Timing Correlation Lab'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'विवाह, नौकरी, पदोन्नति, संतान, मकान/वाहन, दुर्घटना, बीमारी या विदेश यात्रा की वास्तविक तारीखें दर्ज करें — सॉफ्टवेयर स्वतः जांच करेगा कि उन तारीखों पर कौन-सी दशा और गोचर सक्रिय थे।'
            : 'Record real dated life milestones (marriage, job change, promotion, childbirth, property, health, foreign travel). The engine automatically reconstructs active Dasha, Gochar, and Double Transit triggers on every date.'}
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
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('event-intelligence')}
            >
              {isHi ? '2. संयुक्त घटना फलादेश' : '2. Combined Event Engine'}
            </button>
            <button type="button" className="oj-varga-btn is-active">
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
            onClick={() => triggerAppPrint('AV Astro Vibe - Life Events Research Lab')}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Add Event Form */}
      <form className="oj-card" onSubmit={handleAddEvent}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} style={{ color: 'var(--accent)' }} />
            <span>{isHi ? 'नई जीवन घटना दर्ज करें' : 'Log a Dated Life Event for Astrological Verification'}</span>
          </h3>
          {events.length === 0 && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleLoadResearchSample}
            >
              {isHi ? 'उदाहरण घटनाएँ लोड करें' : 'Load Example Research Milestones'}
            </button>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '10px',
            alignItems: 'end',
          }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
            <span style={{ fontWeight: 600 }}>{isHi ? 'घटना श्रेणी' : 'Event Category'}</span>
            <select
              className="text-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as LifeEventCategory)}
            >
              {LIFE_EVENT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {isHi ? c.labelHi : c.labelEn}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
            <span style={{ fontWeight: 600 }}>{isHi ? 'घटना विवरण / शीर्षक' : 'Event Title'}</span>
            <input
              type="text"
              className="text-input"
              placeholder={isHi ? 'उदा. नई कंपनी में पदभार' : 'e.g. Joined Senior Role / Marriage'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
            <span style={{ fontWeight: 600 }}>{isHi ? 'घटना दिनांक' : 'Event Date'}</span>
            <DateDmyInput
              className="text-input mono"
              value={dateIso}
              ariaLabel={isHi ? 'घटना दिनांक' : 'Event Date'}
              onChange={setDateIso}
            />
          </label>

          <button type="submit" className="oj-action-btn primary" style={{ justifyContent: 'center' }}>
            <Plus size={15} />
            <span>{isHi ? 'शोध में जोड़ें' : 'Add & Analyze'}</span>
          </button>
        </div>

        <input
          type="text"
          className="text-input"
          style={{ marginTop: '10px', width: '100%' }}
          placeholder={isHi ? 'वैकल्पिक टिप्पणी (शहर, परिस्थिति, अनुभव)...' : 'Optional context note (city, background circumstances)...'}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </form>

      {/* Empirical Correlation Summary */}
      {summary.analyzedEvents.length > 0 && (
        <div
          className="oj-card"
          style={{
            borderLeft: '4px solid #16a34a',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              {isHi ? 'औसत ज्योतिषीय संयोग' : 'Avg Chart Alignment'}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#15803d', marginTop: '2px' }}>
              {summary.averageAlignment}%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              {isHi ? 'द्वि-गोचर सक्रियता दर' : 'Double Transit Hit Rate'}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent)', marginTop: '2px' }}>
              {summary.doubleTransitHitRatePct}%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              {isHi ? 'प्रमुख सक्रिय दशा स्वामी' : 'Top Repeated Dasha Lords'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '4px' }}>
              {summary.topDashaLords.map((d) => `${trPlanet(d.lord, lang)} (${d.count})`).join(', ')}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              {isHi ? 'सर्वाधिक सक्रिय भाव' : 'Top Activated Houses'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '4px' }}>
              {summary.topTargetHousesHit.slice(0, 3).map((h) => `H${h.house} (${h.count}×)`).join(', ')}
            </div>
          </div>
        </div>
      )}

      {/* Analyzed Historical Events List */}
      {summary.analyzedEvents.length === 0 ? (
        <div className="oj-card" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <BarChart3 size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
          <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-muted)' }}>
            {isHi
              ? 'अभी कोई घटना दर्ज नहीं है। ऊपर फॉर्म से कम से कम 1–3 जीवन घटनाएँ जोड़कर ऐतिहासिक दशा व गोचर पैटर्न देखें।'
              : 'No life events logged yet for this chart. Add 1 to 3 historical milestones above to inspect exact active Dasha and Gochar patterns.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {summary.analyzedEvents.map((item) => {
            const md = item.dashaPath.mahadasha?.lord;
            const ad = item.dashaPath.antardasha?.lord;
            const pd = item.dashaPath.pratyantardasha?.lord;
            const sd = item.dashaPath.sookshma?.lord;
            return (
              <article
                key={item.event.id}
                className="oj-card"
                style={{ borderLeft: '4px solid var(--accent)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="badge badge-neutral mono">
                        <Calendar size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        {item.dateFormatted}
                      </span>
                      <span className="badge badge-accent">
                        {isHi ? item.categoryMeta.labelHi : item.categoryMeta.labelEn}
                      </span>
                      {item.doubleTransitOnTargetHouse && (
                        <span className="signal-pill favorable">
                          {isHi ? 'द्वि-गोचर सक्रिय' : 'Double Transit Matched'}
                        </span>
                      )}
                    </div>
                    <h3 style={{ margin: '8px 0 4px', fontSize: '16px', fontWeight: 800 }}>
                      {item.event.title}
                    </h3>
                    {item.event.notes && (
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                        {item.event.notes}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {isHi ? 'सटीकता स्कोर' : 'Alignment'}
                      </div>
                      <strong style={{ fontSize: '17px', color: '#15803d' }}>{item.alignmentScore}%</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      aria-label="Delete event"
                      onClick={() => setEvents((prev) => prev.filter((ev) => ev.id !== item.event.id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Reconstructed Timing Snapshots */}
                <div
                  style={{
                    marginTop: '12px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)',
                    fontSize: '12px',
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Clock size={12} />
                      <span>{isHi ? 'उस तिथि की विंशोत्तरी दशा:' : 'Active Vimshottari Dasha:'}</span>
                    </div>
                    <strong style={{ display: 'block', marginTop: '3px', color: 'var(--text)' }}>
                      {md ? trPlanet(md, lang) : '-'} → {ad ? trPlanet(ad, lang) : '-'} → {pd ? trPlanet(pd, lang) : '-'}
                      {sd ? ` → ${trPlanet(sd, lang)}` : ''}
                    </strong>
                  </div>

                  <div>
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Activity size={12} />
                      <span>{isHi ? 'गोचर स्थिति (लग्न व चंद्र से):' : 'Reconstructed Gochar (Lagna / Moon):'}</span>
                    </div>
                    <div style={{ marginTop: '3px', fontWeight: 600 }}>
                      {trPlanet('Jupiter', lang)}: H{item.jupiterHouseFromLagna}/M{item.jupiterHouseFromMoon} ·{' '}
                      {trPlanet('Saturn', lang)}: H{item.saturnHouseFromLagna}/M{item.saturnHouseFromMoon} ·{' '}
                      {trPlanet('Rahu', lang)}: H{item.rahuHouseFromLagna}
                    </div>
                  </div>
                </div>

                {/* Active Astrological Proofs */}
                <div style={{ marginTop: '10px', fontSize: '12.5px' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                    <Sparkles size={13} style={{ color: 'var(--accent)' }} />
                    <span>{isHi ? 'उस समय सक्रिय हुए मुख्य ज्योतिषीय संकेत:' : 'Astrological Triggers Active on This Date:'}</span>
                  </strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.55, color: 'var(--text-muted)' }}>
                    {(isHi ? item.activatedSignalsHi : item.activatedSignalsEn).map((sig, idx) => (
                      <li key={idx}>{sig}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
