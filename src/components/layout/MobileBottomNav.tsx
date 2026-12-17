import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CartoonAstroIcon, type CartoonIconName } from '../icons/CartoonAstroIcons';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  onOpenDrawer: () => void;
}

/**
 * Native-grade luminous bottom navigation bar with glowing cartoonish icons for mobile viewports (< 1024px).
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  onOpenDrawer,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const tabs: Array<{ id: string; label: string; icon: CartoonIconName; onClick: () => void }> = [
    { id: 'home', label: isHi ? 'होम' : 'Home', icon: 'home', onClick: () => onNavigate('home') },
    { id: 'vedic-horoscope', label: isHi ? 'कुंडली' : 'Kundli', icon: 'kundli', onClick: () => onNavigate('vedic-horoscope') },
    { id: 'marriage-matching', label: isHi ? 'मिलान' : 'Match', icon: 'matching', onClick: () => onNavigate('marriage-matching') },
    { id: 'daily-panchanga', label: isHi ? 'पंचांग' : 'Panchang', icon: 'panchang', onClick: () => onNavigate('daily-panchanga') },
    { id: 'drawer', label: isHi ? 'मेनू' : 'Menu', icon: 'menu', onClick: onOpenDrawer },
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
            <span className="av-nav-orb">
              <CartoonAstroIcon name={t.icon} size={28} />
            </span>
            <span className="av-bottom-nav-label">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
