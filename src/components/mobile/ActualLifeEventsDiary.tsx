import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, Search, Pencil, Trash2, X, BookOpen, BriefcaseBusiness, Heart, GraduationCap, Wallet, House, Plane, Stethoscope, Users, Sparkles, CircleHelp } from 'lucide-react';
import type { BirthInput } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { useIsMobile } from '../../hooks/useIsMobile';
import { DateDmyInput } from '../DateDmyInput';

type EventCategory = 'career' | 'marriage' | 'family' | 'education' | 'finance' | 'property' | 'health' | 'travel' | 'spiritual' | 'other';
type EventOutcome = 'positive' | 'neutral' | 'challenging';
interface LifeEvent {
  id: string;
  date: string;
  category: EventCategory;
  title: string;
  details: string;
  outcome: EventOutcome;
  createdAt: string;
}
type EventDraft = Omit<LifeEvent, 'id' | 'createdAt'>;

interface Props { activeInput: BirthInput; }

const STORAGE_PREFIX = 'av_actual_life_events_v1_';
const categories: EventCategory[] = ['career', 'marriage', 'family', 'education', 'finance', 'property', 'health', 'travel', 'spiritual', 'other'];
const labels: Record<EventCategory, { hi: string; en: string }> = {
  career: { hi: 'नौकरी / करियर', en: 'Career / Job' },
  marriage: { hi: 'विवाह / संबंध', en: 'Marriage / Relationships' },
  family: { hi: 'परिवार', en: 'Family' },
  education: { hi: 'शिक्षा', en: 'Education' },
  finance: { hi: 'धन / आर्थिक स्थिति', en: 'Finance / Money' },
  property: { hi: 'मकान / संपत्ति', en: 'Home / Property' },
  health: { hi: 'स्वास्थ्य', en: 'Health' },
  travel: { hi: 'यात्रा / विदेश', en: 'Travel / Foreign' },
  spiritual: { hi: 'आध्यात्मिक', en: 'Spiritual' },
  other: { hi: 'अन्य', en: 'Other' },
};
const categoryIcons: Record<EventCategory, React.ReactNode> = {
  career: <BriefcaseBusiness size={17} />, marriage: <Heart size={17} />, family: <Users size={17} />,
  education: <GraduationCap size={17} />, finance: <Wallet size={17} />, property: <House size={17} />,
  health: <Stethoscope size={17} />, travel: <Plane size={17} />, spiritual: <Sparkles size={17} />,
  other: <CircleHelp size={17} />,
};
const localToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const emptyDraft = (): EventDraft => ({
  date: localToday(), category: 'career', title: '', details: '', outcome: 'neutral',
});
const formatDate = (value: string) => {
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day}-${month}-${year}` : value;
};

function loadEvents(key: string): LifeEvent[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is LifeEvent =>
      !!item && typeof item.id === 'string' && typeof item.date === 'string' &&
      categories.includes(item.category) && typeof item.title === 'string' &&
      typeof item.details === 'string' &&
      ['positive', 'neutral', 'challenging'].includes(item.outcome)
    ).sort((a, b) => b.date.localeCompare(a.date));
  } catch { return []; }
}

export const ActualLifeEventsDiary: React.FC<Props> = ({ activeInput }) => {
  const isMobile = useIsMobile();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const storageKey = `${STORAGE_PREFIX}${activeInput.id}`;
  const [events, setEvents] = useState<LifeEvent[]>(() => loadEvents(storageKey));
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'all'>('all');

  useEffect(() => { setEvents(loadEvents(storageKey)); setEditingId(null); setFormOpen(false); setDraft(emptyDraft()); }, [storageKey]);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(events)); } catch { /* storage may be unavailable */ }
  }, [events, storageKey]);

  const visibleEvents = useMemo(() => events.filter((event) => {
    const matchesCategory = categoryFilter === 'all' || event.category === categoryFilter;
    const needle = query.trim().toLocaleLowerCase();
    const matchesText = !needle || `${event.title} ${event.details} ${labels[event.category].en} ${labels[event.category].hi}`.toLocaleLowerCase().includes(needle);
    return matchesCategory && matchesText;
  }), [events, categoryFilter, query]);

  if (!isMobile) return null;

  const openNewForm = () => { setDraft(emptyDraft()); setEditingId(null); setFormOpen(true); };
  const startEdit = (event: LifeEvent) => {
    setDraft({ date: event.date, category: event.category, title: event.title, details: event.details, outcome: event.outcome });
    setEditingId(event.id);
    setFormOpen(true);
  };
  const saveEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanTitle = draft.title.trim();
    if (!cleanTitle) return;
    if (editingId) {
      setEvents((current) => current.map((item) => item.id === editingId ? { ...item, ...draft, title: cleanTitle } : item).sort((a, b) => b.date.localeCompare(a.date)));
    } else {
      const id = `life-event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setEvents((current) => [{ ...draft, title: cleanTitle, id, createdAt: new Date().toISOString() }, ...current].sort((a, b) => b.date.localeCompare(a.date)));
    }
    setFormOpen(false); setEditingId(null); setDraft(emptyDraft());
  };
  const removeEvent = (id: string) => {
    if (window.confirm(isHi ? 'क्या इस जीवन घटना को हटाना चाहते हैं?' : 'Delete this life event?')) {
      setEvents((current) => current.filter((item) => item.id !== id));
    }
  };
  const outcomeLabel = (outcome: EventOutcome) => isHi
    ? ({ positive: 'सकारात्मक', neutral: 'सामान्य', challenging: 'चुनौतीपूर्ण' }[outcome])
    : ({ positive: 'Positive', neutral: 'Neutral', challenging: 'Challenging' }[outcome]);

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '16px 14px 92px', color: 'var(--text)' }}>
      <section style={{ borderRadius: 18, padding: 18, background: 'var(--card-bg, var(--surface))', border: '1px solid var(--border)', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ width: 42, height: 42, borderRadius: 13, display: 'grid', placeItems: 'center', background: 'rgba(16,185,129,.12)', color: '#059669' }}><BookOpen size={22} /></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 19, fontWeight: 800 }}>{isHi ? 'वास्तविक जीवन घटनाक्रम' : 'Actual Life Events Diary'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{activeInput.name} · {activeInput.city}</div>
          </div>
        </div>
        <p style={{ margin: '10px 0 14px', fontSize: 13, lineHeight: 1.55, color: 'var(--text-muted)' }}>
          {isHi ? 'जातक के जीवन में वास्तव में हुई घटनाओं का तारीख सहित रिकॉर्ड रखें। यह डायरी भविष्यवाणी नहीं करती; केवल आपके दर्ज किए हुए तथ्यों को सुरक्षित रखती है।' : 'Record events that actually happened in the native’s life. This diary does not predict events; it stores only the facts you enter.'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div><strong style={{ fontSize: 24 }}>{events.length}</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{isHi ? 'दर्ज घटनाएँ' : 'Recorded events'}</div></div>
          <button type="button" onClick={openNewForm} style={{ border: 0, borderRadius: 12, padding: '11px 14px', background: 'var(--accent, #0d9488)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700 }}><Plus size={17} />{isHi ? 'घटना जोड़ें' : 'Add Event'}</button>
        </div>
      </section>

      {formOpen && <form onSubmit={saveEvent} style={{ border: '1px solid var(--border)', borderRadius: 16, padding: 15, marginBottom: 16, background: 'var(--card-bg, var(--surface))', display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{editingId ? (isHi ? 'घटना संशोधित करें' : 'Edit Event') : (isHi ? 'नई वास्तविक घटना' : 'New Actual Event')}</strong>
          <button type="button" onClick={() => { setFormOpen(false); setEditingId(null); }} aria-label="Close" style={{ border: 0, background: 'transparent', color: 'var(--text-muted)' }}><X size={19} /></button>
        </div>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, fontWeight: 650 }}>{isHi ? 'घटना की तारीख' : 'Event date'}
          <DateDmyInput value={draft.date} onChange={(iso) => setDraft({ ...draft, date: iso })} ariaLabel={isHi ? 'घटना की तारीख (DD-MM-YYYY)' : 'Event date (DD-MM-YYYY)'} />
        </label>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, fontWeight: 650 }}>{isHi ? 'घटना की श्रेणी' : 'Event category'}
          <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as EventCategory })} style={fieldStyle}>
            {categories.map((category) => <option key={category} value={category}>{isHi ? labels[category].hi : labels[category].en}</option>)}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, fontWeight: 650 }}>{isHi ? 'घटना का शीर्षक' : 'Event title'}
          <input required maxLength={100} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={isHi ? 'जैसे: पहली नौकरी शुरू हुई' : 'e.g. Started first job'} style={fieldStyle} />
        </label>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, fontWeight: 650 }}>{isHi ? 'घटना का विवरण / परिणाम' : 'Event details / outcome'}
          <textarea rows={3} maxLength={1200} value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} placeholder={isHi ? 'क्या हुआ था? आवश्यक तथ्य और परिणाम लिखें…' : 'What happened? Add relevant facts and outcome…'} style={{ ...fieldStyle, resize: 'vertical' }} />
        </label>
        <label style={{ display: 'grid', gap: 5, fontSize: 12, fontWeight: 650 }}>{isHi ? 'घटना का प्रभाव' : 'Event impact'}
          <select value={draft.outcome} onChange={(e) => setDraft({ ...draft, outcome: e.target.value as EventOutcome })} style={fieldStyle}>
            <option value="positive">{isHi ? 'सकारात्मक' : 'Positive'}</option><option value="neutral">{isHi ? 'सामान्य / मिश्रित' : 'Neutral / Mixed'}</option><option value="challenging">{isHi ? 'चुनौतीपूर्ण' : 'Challenging'}</option>
          </select>
        </label>
        <button type="submit" style={{ ...primaryButton, justifyContent: 'center' }}>{isHi ? 'घटना सुरक्षित करें' : 'Save Event'}</button>
      </form>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginBottom: 12 }}>
        <div style={{ position: 'relative' }}><Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={isHi ? 'घटना खोजें' : 'Search events'} style={{ ...fieldStyle, paddingLeft: 32 }} /></div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as EventCategory | 'all')} style={fieldStyle}>
          <option value="all">{isHi ? 'सभी श्रेणियाँ' : 'All categories'}</option>
          {categories.map((category) => <option key={category} value={category}>{isHi ? labels[category].hi : labels[category].en}</option>)}
        </select>
      </div>

      {visibleEvents.length === 0 ? <div style={{ textAlign: 'center', padding: '34px 18px', border: '1px dashed var(--border)', borderRadius: 16, color: 'var(--text-muted)' }}>
        <CalendarDays size={28} style={{ margin: '0 auto 10px', opacity: .65 }} />
        <strong style={{ display: 'block', color: 'var(--text)' }}>{events.length === 0 ? (isHi ? 'अभी कोई घटना दर्ज नहीं है' : 'No events recorded yet') : (isHi ? 'कोई मेल खाती घटना नहीं मिली' : 'No matching events')}</strong>
        <span style={{ fontSize: 12 }}>{isHi ? 'पहली घटना जोड़ने के लिए “घटना जोड़ें” दबाएँ।' : 'Tap “Add Event” to record the first event.'}</span>
      </div> : <div style={{ display: 'grid', gap: 10 }}>
        {visibleEvents.map((event) => <article key={event.id} style={{ border: '1px solid var(--border)', borderRadius: 15, padding: 14, background: 'var(--card-bg, var(--surface))' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, display: 'grid', placeItems: 'center', flexShrink: 0, background: 'var(--bg-subtle, rgba(148,163,184,.12))', color: 'var(--accent, #0d9488)' }}>{categoryIcons[event.category]}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 }}>
                <strong style={{ fontSize: 14 }}>{event.title}</strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDate(event.date)}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{isHi ? labels[event.category].hi : labels[event.category].en} · {outcomeLabel(event.outcome)}</div>
            </div>
          </div>
          {event.details && <p style={{ margin: '10px 0 4px 44px', fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{event.details}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
            <button type="button" onClick={() => startEdit(event)} style={smallButton}><Pencil size={14} />{isHi ? 'बदलें' : 'Edit'}</button>
            <button type="button" onClick={() => removeEvent(event.id)} style={{ ...smallButton, color: '#dc2626' }}><Trash2 size={14} />{isHi ? 'हटाएँ' : 'Delete'}</button>
          </div>
        </article>)}
      </div>}
      <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 18 }}>{isHi ? 'रिकॉर्ड इसी डिवाइस के ऐप स्टोरेज में, चुने गए जातक प्रोफाइल के अनुसार सुरक्षित है।' : 'Records are stored locally on this device and kept separate for each selected native profile.'}</p>
    </div>
  );
};

const fieldStyle: React.CSSProperties = { width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '11px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--input-bg, var(--surface))', color: 'var(--text)', fontSize: 13 };
const primaryButton: React.CSSProperties = { border: 0, borderRadius: 11, padding: '12px 14px', background: 'var(--accent, #0d9488)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13 };
const smallButton: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 8, padding: '6px 9px', background: 'transparent', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 650 };
