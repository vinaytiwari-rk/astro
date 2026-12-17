import React from 'react';
import { Compass, Heart, Home, Menu, Sun } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { DecorativeGradientBadge, type GradientTone } from '../icons/DecorativeGradientBadge';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  onOpenDrawer: () => void;
}

/**
 * Native-grade luminous bottom navigation bar with glowing gradient icons for mobile viewports (< 1024px).
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  onOpenDrawer,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const tabs: Array<{ id: string; label: string; tone: GradientTone; icon: React.ReactNode; onClick: () => void }> = [
    { id: 'home', label: isHi ? 'होम' : 'Home', tone: 'saffron', icon: <Home size={16} />, onClick: () => onNavigate('home') },
    { id: 'vedic-horoscope', label: isHi ? 'कुंडली' : 'Kundli', tone: 'gold', icon: <Compass size={16} />, onClick: () => onNavigate('vedic-horoscope') },
    { id: 'marriage-matching', label: isHi ? 'मिलान' : 'Match', tone: 'rose', icon: <Heart size={16} />, onClick: () => onNavigate('marriage-matching') },
    { id: 'daily-panchanga', label: isHi ? 'पंचांग' : 'Panchang', tone: 'emerald', icon: <Sun size={16} />, onClick: () => onNavigate('daily-panchanga') },
    { id: 'drawer', label: isHi ? 'मेनू' : 'Menu', tone: 'crimson', icon: <Menu size={16} />, onClick: onOpenDrawer },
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
            <DecorativeGradientBadge tone={t.tone} size={30} radius={10} className="av-nav-orb">
              {t.icon}
            </DecorativeGradientBadge>
            <span className="av-bottom-nav-label">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
