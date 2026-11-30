import React, { useState } from 'react';
import { BookOpen, CalendarDays, ChevronDown, ChevronRight, Clock3, Compass, FileText, Home, MoonStar, Orbit, Plus, Search, Settings, Sparkles, Sun, X } from 'lucide-react';
import type { BirthInput } from '../../astro/types';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AndroidNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
  currentView: string;
  currentSubTab?: string;
  onNavigate: (view: string, sub?: string) => void;
  activeInput: BirthInput;
  profiles: BirthInput[];
  onSelectProfile: (id: string) => void;
  onOpenEditor: () => void;
  onOpenProfiles: () => void;
  onNewKundli: () => void;
    onOpenBooklet: () => void;
  onOpenCommandPalette?: () => void;
}

type DrawerItem = { view: string; sub?: string; labelHi: string; labelEn: string; icon: LucideIcon };
type DrawerGroup = { id: string; titleHi: string; titleEn: string; items: DrawerItem[] };

const groups: DrawerGroup[] = [
  { id: 'charts', titleHi: 'कुंडली एवं ग्रह स्थिति', titleEn: 'Kundali & Planets', items: [
    { view: 'home', labelHi: 'होम डैशबोर्ड', labelEn: 'Home Dashboard', icon: Home },
    { view: 'vedic-horoscope', labelHi: 'जन्म कुंडली', labelEn: 'Birth Chart', icon: Compass },
    { view: 'planetary-details', labelHi: 'ग्रह स्थिति', labelEn: 'Planetary Positions', icon: Orbit },
  ]},
  { id: 'dasha', titleHi: 'दशा एवं गोचर', titleEn: 'Dasha & Transit', items: [
    { view: 'multi-dasha', labelHi: 'दशा विश्लेषण', labelEn: 'Dasha Analysis', icon: Clock3 },
    { view: 'dual-transit', labelHi: 'गोचर चक्र', labelEn: 'Transit Wheel', icon: Sun },
    { view: 'transit-calendar', labelHi: 'गोचर कैलेंडर', labelEn: 'Transit Calendar', icon: CalendarDays },
  ]},
  { id: 'predictions', titleHi: 'फलादेश', titleEn: 'Predictions', items: [
    { view: 'predictions', sub: 'deep_life', labelHi: 'सामान्य फलादेश', labelEn: 'General Prediction', icon: Sparkles },
    { view: 'predictions', sub: 'houseWise', labelHi: 'भाववार फलादेश', labelEn: 'House-wise', icon: Home },
    { view: 'predictions', sub: 'twelve_planets', labelHi: 'ग्रहवार फलादेश', labelEn: 'Planet-wise', icon: Orbit },
    { view: 'predictions', sub: 'dashaWise', labelHi: 'दशा फलादेश', labelEn: 'Dasha Prediction', icon: MoonStar },
    { view: 'predictions', sub: 'gocharWise', labelHi: 'गोचर फलादेश', labelEn: 'Transit Prediction', icon: Sun },
    { view: 'predictions', sub: 'planetInNakshatra', labelHi: 'नक्षत्रवार फलादेश', labelEn: 'Nakshatra-wise', icon: Sparkles },
    { view: 'predictions', sub: 'planetInSign', labelHi: 'राशिवार फलादेश', labelEn: 'Sign-wise', icon: Compass },
    { view: 'predictions', sub: 'yutiWise', labelHi: 'युति फलादेश', labelEn: 'Conjunctions', icon: Orbit },
    { view: 'predictions', sub: 'drishtiWise', labelHi: 'दृष्टि फलादेश', labelEn: 'Aspects', icon: Compass },
    { view: 'predictions', sub: 'yogaWise', labelHi: 'योगवार फलादेश', labelEn: 'Yoga-wise', icon: Sparkles },
  ]},
  { id: 'other', titleHi: 'अन्य सुविधाएँ', titleEn: 'More Features', items: [
    { view: 'daily-panchanga', labelHi: 'दैनिक पंचांग', labelEn: 'Daily Panchang', icon: CalendarDays },
    { view: 'marriage-matching', sub: 'ashtakoota', labelHi: 'कुंडली मिलान', labelEn: 'Kundali Matching', icon: Sparkles },
    { view: 'festivals', labelHi: 'पर्व एवं त्योहार', labelEn: 'Festivals', icon: Sun },
  ]},
];

export const AndroidNavigationDrawer: React.FC<AndroidNavigationDrawerProps> = ({
  open, onClose, currentView, currentSubTab, onNavigate, activeInput, profiles, onSelectProfile,
  onOpenEditor, onOpenProfiles, onNewKundli, onOpenBooklet, onOpenCommandPalette,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ charts: true, dasha: true, predictions: true, other: false });
  if (!open) return null;
  const go = (view: string, sub?: string) => { onNavigate(view, sub); onClose(); };
  return (
    <div className="av-android-drawer-backdrop" onClick={onClose}>
      <aside className="av-android-drawer" role="dialog" aria-modal="true" aria-label={isHi ? 'मुख्य मेनू' : 'Main menu'} onClick={(event) => event.stopPropagation()}>
        <header className="av-android-drawer-header">
          <div className="av-android-drawer-brand"><span className="av-android-drawer-logo"><Sparkles size={19} /></span><span><strong>AV Astro Vibe</strong><small>{isHi ? 'ज्योतिष डैशबोर्ड' : 'Astrology Dashboard'}</small></span></div>
          <button type="button" className="av-android-drawer-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </header>
        <section className="av-android-drawer-profile">
          <div className="av-android-drawer-profile-top"><span>{isHi ? 'सक्रिय जन्म विवरण' : 'Active Birth Profile'}</span><button type="button" onClick={() => { onNewKundli(); onClose(); }} aria-label="New profile"><Plus size={16} /></button></div>
          <strong>{activeInput.name || (isHi ? 'जातक' : 'Native')}</strong>
          <small>{activeInput.date} · {activeInput.time}</small>
          <small>{activeInput.city}{activeInput.country ? ', ' + activeInput.country : ''}</small>
          <button type="button" className="av-android-drawer-edit" onClick={() => { onOpenEditor(); onClose(); }}>{isHi ? 'जन्म विवरण संपादित करें' : 'Edit birth details'}</button>
          <button type="button" className="av-android-drawer-edit" onClick={() => { onOpenProfiles(); onClose(); }}>{isHi ? 'सभी प्रोफ़ाइल देखें' : 'Manage all profiles'}</button>
        </section>
        {profiles.length > 1 && <section className="av-android-drawer-profiles"><label>{isHi ? 'प्रोफ़ाइल बदलें' : 'Switch profile'}</label><select value={activeInput.id} onChange={(event) => onSelectProfile(event.target.value)}>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} · {profile.date}</option>)}</select></section>}
        {onOpenCommandPalette && <button type="button" className="av-android-drawer-search" onClick={() => { onClose(); onOpenCommandPalette(); }}><Search size={16} />{isHi ? 'सुविधा खोजें' : 'Search features'}<span>⌕</span></button>}
        <nav className="av-android-drawer-groups">
          {groups.map((group) => {
            const isOpen = expanded[group.id];
            return <section key={group.id} className="av-android-drawer-group">
              <button type="button" className="av-android-drawer-group-title" aria-expanded={!!isOpen} onClick={() => setExpanded((prev) => ({ ...prev, [group.id]: !prev[group.id] }))}>
                <strong>{isHi ? group.titleHi : group.titleEn}</strong>{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
              {isOpen && <div className="av-android-drawer-items">{group.items.map((item) => {
                const Icon = item.icon;
                const active = currentView === item.view && (!item.sub || item.sub === currentSubTab);
                return <button key={item.view + (item.sub ?? '')} type="button" className={`av-android-drawer-item ${active ? 'is-active' : ''}`} onClick={() => go(item.view, item.sub)}><Icon size={16} /><span>{isHi ? item.labelHi : item.labelEn}</span><ChevronRight size={14} /></button>;
              })}</div>}
            </section>;
          })}
        </nav>
        <footer className="av-android-drawer-footer">
          <button type="button" onClick={() => { onOpenBooklet(); onClose(); }}><FileText size={16} />{isHi ? 'जन्म कुंडली रिपोर्ट' : 'Birth Chart Report'}</button>
          <button type="button" onClick={() => { onNavigate('android-settings'); onClose(); }}><Settings size={16} />{isHi ? 'सेटिंग्स' : 'Settings'}</button>
        </footer>
      </aside>
    </div>
  );
};
