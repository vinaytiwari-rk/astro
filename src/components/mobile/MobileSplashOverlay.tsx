import React, { useEffect, useState } from 'react';

interface MobileSplashOverlayProps {
  enabled: boolean;
}

const SPLASH_SESSION_KEY = 'av_astro_splash_shown_v1';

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
    const fadeTimer = window.setTimeout(() => setFading(true), 1050);
    const hideTimer = window.setTimeout(() => setVisible(false), 1400);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible || !enabled) return null;

  return (
    <div
      className={`av-mobile-splash ${fading ? 'is-fading' : ''}`}
      onClick={() => setVisible(false)}
      role="status"
      aria-label="Loading AV Astro Vibe"
    >
      <div className="av-splash-glow" />
      <div className="av-splash-emblem-wrap">
        <div className="av-splash-orbit-ring" />
        <img src="/logo.png" alt="AV Astro Vibe" className="av-splash-logo" />
      </div>
      <h1 className="av-splash-title">AV ASTRO VIBE</h1>
      <p className="av-splash-subtitle">VEDIC ASTROLOGY · LIVE IN PRESENT</p>
      <div className="av-splash-loader-track">
        <div className="av-splash-loader-bar" />
      </div>
    </div>
  );
};
