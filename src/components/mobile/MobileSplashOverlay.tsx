import React, { useEffect, useState } from 'react';
import { CartoonAstroIcon } from '../icons/CartoonAstroIcons';

interface MobileSplashOverlayProps {
  enabled: boolean;
}

const SPLASH_SESSION_KEY = 'av_astro_splash_shown_v2';

export const MobileSplashOverlay: React.FC<MobileSplashOverlayProps> = ({ enabled }) => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (!enabled || typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    const fadeTimer = window.setTimeout(() => setFading(true), 1250);
    const hideTimer = window.setTimeout(() => setVisible(false), 1600);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible || !enabled) return null;

  return (
    <div
      className={`av-brand-splash-overlay ${fading ? 'is-fading' : ''}`}
      onClick={() => setVisible(false)}
      role="status"
      aria-label="Loading AV Astro Vibe"
    >
      <div className="av-splash-sun-aura" />
      <div className="av-splash-card">
        <div className="av-splash-emblem-wrap">
          <div className="av-splash-orbit-ring" />
          <img src="/logo.png" alt="AV Astro Vibe" className="av-splash-logo" />
        </div>

        <div className="av-splash-cartoon-strip">
          <CartoonAstroIcon name="panchang" size={30} />
          <CartoonAstroIcon name="kundli" size={30} />
          <CartoonAstroIcon name="deepak" size={32} />
          <CartoonAstroIcon name="vastu" size={30} />
          <CartoonAstroIcon name="medini" size={30} />
        </div>

        <h1 className="av-splash-brand">AV ASTRO VIBE</h1>
        <p className="av-splash-tagline">
          Vedic Kundli · Drik Muhurat · Vastu Shastra · AV Medini
        </p>

        <div className="av-splash-loader-track">
          <div className="av-splash-loader-bar" />
        </div>
        <span className="av-splash-hint">Preparing Live Ephemeris &amp; Drik Panchang…</span>
      </div>
    </div>
  );
};
