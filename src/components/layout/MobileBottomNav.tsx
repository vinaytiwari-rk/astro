import React from 'react';
import { Compass, Heart, Home, Menu, Sun } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  onOpenDrawer: () => void;
}

/**
 * Native-grade frosted bottom navigation bar for mobile viewports (< 1024px).
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  onOpenDrawer,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const tabs = [
    { id: 'home', label: isHi ? 'होम' : 'Home', icon: <Home size={19} />, onClick: () => onNavigate('home') },
    { id: 'vedic-horoscope', label: isHi ? 'कुंडली' : 'Kundli', icon: <Compass size={19} />, onClick: () => onNavigate('vedic-horoscope') },
    { id: 'marriage-matching', label: isHi ? 'मिलान' : 'Match', icon: <Heart size={19} />, onClick: () => onNavigate('marriage-matching') },
    { id: 'daily-panchanga', label: isHi ? 'पंचांग' : 'Panchang', icon: <Sun size={19} />, onClick: () => onNavigate('daily-panchanga') },
    { id: 'drawer', label: isHi ? 'मेनू' : 'Menu', icon: <Menu size={19} />, onClick: onOpenDrawer },
  ];

  return (
    <nav className="av-mobile-bottom-nav" aria-label="Mobile Primary Navigation">
      {tabs.map((t) => {
        const isActive = currentView === t.id;
        return (
          <button
            key={t.id}
            type="button"
            className={`av-bottom-nav-btn ${isActive ? 'is-active' : ''}`}
            onClick={t.onClick}
          >
            <span className="av-bottom-nav-icon">{t.icon}</span>
            <span className="av-bottom-nav-label">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
