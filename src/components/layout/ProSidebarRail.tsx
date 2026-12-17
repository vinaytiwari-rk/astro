import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CartoonAstroIcon } from '../icons/CartoonAstroIcons';
import { useLanguage } from '../../i18n/LanguageContext';

interface ProSidebarRailProps {
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  onOpenBooklet: () => void;
  onOpenCommandPalette: () => void;
  onSwitchMode?: (target: 'world' | 'vastu' | 'selector') => void;
}

export const ProSidebarRail: React.FC<ProSidebarRailProps> = ({
  currentView,
  onNavigate,
  onOpenBooklet,
  onOpenCommandPalette,
  onSwitchMode,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('av_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('av_sidebar_collapsed', next ? '1' : '0'); } catch { /* ignore */ }
  };

  const navGroups: Array<{
    groupEn: string;
    groupHi: string;
    items: Array<{
      id: string;
      labelEn: string;
      labelHi: string;
      icon: React.ReactNode;
      onClick: () => void;
      badge?: string;
    }>;
  }> = [
    {
      groupEn: 'Workspace',
      groupHi: 'कार्यक्षेत्र',
      items: [
        { id: 'home', labelEn: 'Command Center', labelHi: 'होम डैशबोर्ड', icon: <CartoonAstroIcon name="home" size={18} />, onClick: () => onNavigate('home') },
        { id: 'vedic-horoscope', labelEn: 'Janam Kundli (D-1)', labelHi: 'जन्म कुंडली (D-1)', icon: <CartoonAstroIcon name="kundli" size={18} />, onClick: () => onNavigate('vedic-horoscope') },
        { id: 'workstation', labelEn: 'Pro Workstation', labelHi: 'प्रो कार्यशाला', icon: <CartoonAstroIcon name="workstation" size={18} />, onClick: () => onNavigate('workstation'), badge: 'F1–F8' },
      ],
    },
    {
      groupEn: 'Analysis & Timing',
      groupHi: 'फलादेश व समय',
      items: [
        { id: 'predictions', labelEn: 'Life Predictions', labelHi: 'संपूर्ण फलादेश', icon: <CartoonAstroIcon name="predictions" size={18} />, onClick: () => onNavigate('predictions') },
        { id: 'dasha-transit-lab', labelEn: 'Dashas & Transits', labelHi: 'दशा व गोचर लैब', icon: <CartoonAstroIcon name="sade_sati" size={18} />, onClick: () => onNavigate('dasha-transit-lab') },
        { id: 'pro-studio', labelEn: 'Pro Studio', labelHi: 'प्रो स्टूडियो', icon: <CartoonAstroIcon name="pro_rocket" size={18} />, onClick: () => onNavigate('pro-studio'), badge: 'VIP' },
      ],
    },
    {
      groupEn: 'Consult & Tools',
      groupHi: 'परामर्श व उपकरण',
      items: [
        { id: 'marriage-matching', labelEn: 'Marriage Matching', labelHi: 'विवाह मिलान', icon: <CartoonAstroIcon name="matching" size={18} />, onClick: () => onNavigate('marriage-matching') },
        { id: 'progeny-muhurta', labelEn: 'Conception & Muhurta', labelHi: 'गर्भाधान व मुहूर्त', icon: <CartoonAstroIcon name="baby_muhurta" size={18} />, onClick: () => onNavigate('progeny-muhurta') },
        { id: 'btr', labelEn: 'Birth Rectification', labelHi: 'समय संशोधन (BTR)', icon: <CartoonAstroIcon name="btr" size={18} />, onClick: () => onNavigate('btr') },
        { id: 'pdf', labelEn: 'Print / PDF Dossier', labelHi: 'PDF जन्म पत्रिका', icon: <CartoonAstroIcon name="printer" size={18} />, onClick: onOpenBooklet },
      ],
    },
  ];

  return (
    <aside
      className={`av-sidebar-rail ${collapsed ? 'is-collapsed' : ''}`}
      aria-label="Primary Workstation Sidebar"
    >
      <div className="av-sidebar-top">
        {!collapsed && (
          <button
            type="button"
            className="av-sidebar-search-btn"
            onClick={onOpenCommandPalette}
          >
            <CartoonAstroIcon name="search" size={16} />
            <span>{isHi ? 'त्वरित खोज (Ctrl+K)' : 'Quick Jump (Ctrl+K)'}</span>
          </button>
        )}
        <button
          type="button"
          className="av-sidebar-collapse-btn"
          onClick={toggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      <div className="av-sidebar-scroll">
        {navGroups.map((g) => (
          <div key={g.groupEn} className="av-sidebar-group">
            {!collapsed && (
              <div className="av-sidebar-group-title">{isHi ? g.groupHi : g.groupEn}</div>
            )}
            {g.items.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`av-sidebar-item ${active ? 'is-active' : ''}`}
                  onClick={item.onClick}
                  title={isHi ? item.labelHi : item.labelEn}
                >
                  <span className="av-sidebar-icon">{item.icon}</span>
                  {!collapsed && (
                    <>
                      <span className="av-sidebar-label">{isHi ? item.labelHi : item.labelEn}</span>
                      {item.badge && <span className="av-sidebar-badge">{item.badge}</span>}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        <div className="av-sidebar-group">
          {!collapsed && (
            <div className="av-sidebar-group-title">{isHi ? 'वास्तु व विश्व' : 'Vastu & World'}</div>
          )}
          <button
            type="button"
            className={`av-sidebar-item ${currentView === 'astro-vastu' ? 'is-active' : ''}`}
            onClick={() => onNavigate('astro-vastu')}
            title="Vastu Shastra"
          >
            <span className="av-sidebar-icon"><CartoonAstroIcon name="vastu" size={18} /></span>
            {!collapsed && <span className="av-sidebar-label">{isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra'}</span>}
          </button>
          <button
            type="button"
            className={`av-sidebar-item ${currentView === 'medini' ? 'is-active' : ''}`}
            onClick={() => onNavigate('medini')}
            title="AV Medini (World)"
          >
            <span className="av-sidebar-icon"><CartoonAstroIcon name="earth_brown" size={18} /></span>
            {!collapsed && <span className="av-sidebar-label">{isHi ? 'एवी मेदिनी (विश्व)' : 'AV Medini (World)'}</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};
