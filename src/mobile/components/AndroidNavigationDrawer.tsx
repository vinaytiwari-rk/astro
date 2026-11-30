import React, { useState } from 'react';
import { Activity, BookOpen, CalendarDays, Calculator, ChevronDown, ChevronRight, Clock3, Compass, FileText, Gem, Home, Layers, MoonStar, Orbit, Plus, Search, Settings, Sparkles, Sun, Users, Wrench, X } from 'lucide-react';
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
type DrawerGroup = { id: string; titleHi: string; titleEn: string; icon: LucideIcon; items: DrawerItem[] };

const groups: DrawerGroup[] = [
  { id: 'daily', titleHi: 'होम एवं पंचांग', titleEn: 'Home & Panchang', icon: Home, items: [
    { view: 'home', labelHi: 'होम डैशबोर्ड', labelEn: 'Home Dashboard', icon: Home },
    { view: 'daily-panchanga', labelHi: 'आज का पंचांग', labelEn: 'Today’s Panchang', icon: CalendarDays },
    { view: 'festivals', labelHi: 'पर्व एवं त्योहार', labelEn: 'Festivals Calendar', icon: Sun },
  ]},
  { id: 'charts', titleHi: 'कुंडली एवं ग्रह', titleEn: 'Kundali & Planets', icon: Compass, items: [
    { view: 'vedic-horoscope', labelHi: 'जन्म कुंडली', labelEn: 'Birth Chart', icon: Compass },
    { view: 'planetary-details', labelHi: 'ग्रह स्थिति', labelEn: 'Planetary Positions', icon: Orbit },
    { view: 'calculations', labelHi: 'गणना एवं बल', labelEn: 'Calculations & Strength', icon: Calculator },
    { view: 'tools', sub: 'ashtakavarga', labelHi: 'अष्टकवर्ग', labelEn: 'Ashtakavarga', icon: Layers },
    { view: 'tools', sub: 'shadbala', labelHi: 'षड्बल', labelEn: 'Shadbala', icon: Activity },
  ]},
  { id: 'timing', titleHi: 'दशा एवं गोचर', titleEn: 'Dasha & Transits', icon: Clock3, items: [
    { view: 'multi-dasha', labelHi: 'दशा विश्लेषण', labelEn: 'Dasha Analysis', icon: Clock3 },
    { view: 'dual-transit', labelHi: 'गोचर चक्र', labelEn: 'Transit Wheel', icon: Orbit },
    { view: 'transit-calendar', labelHi: 'गोचर कैलेंडर', labelEn: 'Transit Calendar', icon: CalendarDays },
    { view: 'tools', sub: 'transit-today', labelHi: 'आज का गोचर', labelEn: 'Transits Today', icon: Sun },
    { view: 'tools', sub: 'choghadiya', labelHi: 'चौघड़िया', labelEn: 'Choghadiya', icon: Clock3 },
  ]},
  { id: 'predictions', titleHi: 'फलादेश', titleEn: 'Predictions', icon: Sparkles, items: [
    { view: 'predictions', sub: 'deep_life', labelHi: 'सामान्य फलादेश', labelEn: 'General', icon: Sparkles },
    { view: 'predictions', sub: 'houseWise', labelHi: 'भाववार फलादेश', labelEn: 'House-wise', icon: Home },
    { view: 'predictions', sub: 'twelve_planets', labelHi: 'ग्रहवार फलादेश', labelEn: 'Planet-wise', icon: Orbit },
    { view: 'predictions', sub: 'dashaWise', labelHi: 'दशा फलादेश', labelEn: 'Dasha', icon: MoonStar },
    { view: 'predictions', sub: 'gocharWise', labelHi: 'गोचर फलादेश', labelEn: 'Transit', icon: Sun },
    { view: 'predictions', sub: 'planetInNakshatra', labelHi: 'नक्षत्रवार फलादेश', labelEn: 'Nakshatra-wise', icon: Sparkles },
    { view: 'predictions', sub: 'planetInSign', labelHi: 'राशिवार फलादेश', labelEn: 'Sign-wise', icon: Compass },
    { view: 'predictions', sub: 'yutiWise', labelHi: 'युति फलादेश', labelEn: 'Conjunctions', icon: Orbit },
    { view: 'predictions', sub: 'drishtiWise', labelHi: 'दृष्टि फलादेश', labelEn: 'Aspects', icon: Compass },
    { view: 'predictions', sub: 'yogaWise', labelHi: 'योगवार फलादेश', labelEn: 'Yoga-wise', icon: Sparkles },
  ]},
  { id: 'tools', titleHi: 'ज्योतिषीय टूल्स', titleEn: 'Astrology Tools', icon: Wrench, items: [
    { view: 'android-tools', labelHi: 'सभी टूल्स देखें', labelEn: 'Explore All Tools', icon: Wrench },
    { view: 'tools', sub: 'baby-names', labelHi: 'शिशु नामकरण', labelEn: 'Baby Names', icon: Users },
    { view: 'tools', sub: 'gemstones', labelHi: 'रत्न एवं रुद्राक्ष', labelEn: 'Gemstones', icon: Gem },
    { view: 'sade-sati', labelHi: 'साढ़ेसाती', labelEn: 'Sade Sati', icon: MoonStar },
    { view: 'jaimini', labelHi: 'जैमिनी ज्योतिष', labelEn: 'Jaimini Astrology', icon: Sparkles },
    { view: 'sarvatobhadra', labelHi: 'सर्वतोभद्र चक्र', labelEn: 'Sarvatobhadra Chakra', icon: Layers },
    { view: 'lal-kitab', labelHi: 'लाल किताब', labelEn: 'Lal Kitab', icon: BookOpen },
    { view: 'holistic-remedies', labelHi: 'उपाय एवं परामर्श', labelEn: 'Remedies', icon: Sparkles },
    { view: 'prasna-marga', labelHi: 'प्रश्न मार्ग', labelEn: 'Prashna Marga', icon: Compass },
    { view: 'beeja-kshetra', labelHi: 'बीज-क्षेत्र स्फुट', labelEn: 'Beeja-Kshetra', icon: Calculator },
  ]},
  { id: 'matching', titleHi: 'मिलान एवं रिपोर्ट', titleEn: 'Matching & Reports', icon: Users, items: [
    { view: 'marriage-matching', sub: 'ashtakoota', labelHi: 'कुंडली मिलान', labelEn: 'Kundali Matching', icon: Users },
    { view: 'fortune-calculators', labelHi: 'विशेष कैलकुलेटर', labelEn: 'Special Calculators', icon: Calculator },
    { view: 'booklet', labelHi: 'जन्म कुंडली रिपोर्ट', labelEn: 'Birth Chart Report', icon: FileText },
  ]},
];

export const AndroidNavigationDrawer: React.FC<AndroidNavigationDrawerProps> = ({
  open, onClose, currentView, currentSubTab, onNavigate, activeInput, profiles, onSelectProfile,
  onOpenEditor, onOpenProfiles, onNewKundli, onOpenBooklet, onOpenCommandPalette,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [expanded, setExpanded] = useState<string | null>(null);
  if (!open) return null;
  const go = (view: string, sub?: string) => {
    if (view === 'booklet') onOpenBooklet();
    else onNavigate(view, sub);
    onClose();
  };
  return (
    <div className="av-android-drawer-backdrop" onClick={onClose}>
      <aside className="av-android-drawer av-android-drawer-v2" role="dialog" aria-modal="true" aria-label={isHi ? 'मुख्य मेनू' : 'Main menu'} onClick={(event) => event.stopPropagation()}>
        <header className="av-android-drawer-header">
          <div className="av-android-drawer-brand"><span className="av-android-drawer-logo"><Sparkles size={19} /></span><span><strong>AV Astro Vibe</strong><small>{isHi ? 'आपका वैदिक ज्योतिष केंद्र' : 'Your Vedic Astrology Centre'}</small></span></div>
          <button type="button" className="av-android-drawer-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </header>
        <section className="av-android-drawer-profile av-android-drawer-profile-compact">
          <div className="av-android-drawer-profile-main"><span className="av-android-avatar">{(activeInput.name || 'A').slice(0, 1).toUpperCase()}</span><div><small>{isHi ? 'सक्रिय प्रोफ़ाइल' : 'ACTIVE PROFILE'}</small><strong>{activeInput.name || (isHi ? 'जातक' : 'Native')}</strong><span>{activeInput.date} · {activeInput.time} · {activeInput.city}</span></div></div>
          <div className="av-android-profile-actions-row"><button type="button" onClick={() => { onOpenEditor(); onClose(); }}>{isHi ? 'संपादित करें' : 'Edit'}</button><button type="button" onClick={() => { onOpenProfiles(); onClose(); }}>{isHi ? 'प्रोफ़ाइल' : 'Profiles'}</button><button type="button" onClick={() => { onNewKundli(); onClose(); }}><Plus size={14} />{isHi ? 'नई कुंडली' : 'New'}</button></div>
        </section>
        {profiles.length > 1 && <section className="av-android-drawer-profiles"><label>{isHi ? 'प्रोफ़ाइल बदलें' : 'Switch profile'}</label><select value={activeInput.id} onChange={(event) => onSelectProfile(event.target.value)}>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name} · {profile.date}</option>)}</select></section>}
        {onOpenCommandPalette && <button type="button" className="av-android-drawer-search" onClick={() => { onClose(); onOpenCommandPalette(); }}><Search size={16} />{isHi ? 'कोई सुविधा खोजें' : 'Search any feature'}<span>⌕</span></button>}
        <nav className="av-android-drawer-groups av-android-drawer-groups-v2">
          {groups.map((group) => {
            const Icon = group.icon;
            const isOpen = expanded === group.id;
            const hasActive = group.items.some((item) => currentView === item.view || (item.view === 'tools' && currentView === item.sub) || (item.view === 'predictions' && currentView === 'predictions' && (!item.sub || item.sub === currentSubTab)));
            return <section key={group.id} className={`av-android-drawer-group av-android-drawer-group-v2 ${hasActive ? 'has-active' : ''}`}>
              <button type="button" className="av-android-drawer-group-title av-android-drawer-group-title-v2" aria-expanded={isOpen} onClick={() => setExpanded((prev) => prev === group.id ? null : group.id)}>
                <span className="av-android-group-icon"><Icon size={17} /></span><span className="av-android-group-label"><strong>{isHi ? group.titleHi : group.titleEn}</strong><small>{group.items.length} {isHi ? 'सुविधाएँ' : 'features'}</small></span>{isOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
              </button>
              {isOpen && <div className="av-android-drawer-items av-android-drawer-items-v2">{group.items.map((item) => {
                const ItemIcon = item.icon;
                const active = currentView === item.view || (item.view === 'tools' && currentView === item.sub) || (item.view === 'predictions' && currentView === 'predictions' && item.sub === currentSubTab);
                return <button key={item.view + (item.sub ?? '')} type="button" className={`av-android-drawer-item av-android-drawer-item-v2 ${active ? 'is-active' : ''}`} onClick={() => go(item.view, item.sub)}><ItemIcon size={16} /><span>{isHi ? item.labelHi : item.labelEn}</span><ChevronRight size={14} /></button>;
              })}</div>}
            </section>;
          })}
        </nav>
        <footer className="av-android-drawer-footer av-android-drawer-footer-v2">
          <button type="button" onClick={() => { onNavigate('android-settings'); onClose(); }}><Settings size={16} />{isHi ? 'सेटिंग्स' : 'Settings'}</button>
          <button type="button" onClick={onClose}>{isHi ? 'बंद करें' : 'Close Menu'}</button>
        </footer>
      </aside>
    </div>
  );
};
