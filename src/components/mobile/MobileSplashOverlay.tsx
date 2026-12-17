import React, { useEffect, useState } from 'react';
import { CartoonAstroIcon } from '../icons/CartoonAstroIcons';
import { useLanguage } from '../../i18n/LanguageContext';

interface MobileSplashOverlayProps {
  enabled: boolean;
}

const SPLASH_SESSION_KEY = 'av_astro_splash_shown_v3';

export const MobileSplashOverlay: React.FC<MobileSplashOverlayProps> = ({ enabled }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [visible, setVisible] = useState<boolean>(() => {
    if (!enabled || typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [fading, setFading] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const phases = isHi
    ? [
        'सिद्धांत व पंचांग सक्रिय हो रहा है…',
        'कुंडली, गोचर व षोडश संस्कार तैयार…',
        'एवी एस्ट्रो वाइब में स्वागत है…',
      ]
    : [
        'Aligning Live Sidereal Ephemeris…',
        'Loading Kundli, Drik Muhurat & Vastu…',
        'Opening AV Astro Vibe Workstation…',
      ];

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    const p1 = window.setTimeout(() => setPhaseIdx(1), 480);
    const p2 = window.setTimeout(() => setPhaseIdx(2), 960);
    const fadeTimer = window.setTimeout(() => setFading(true), 1400);
    const hideTimer = window.setTimeout(() => setVisible(false), 1780);
    return () => {
      window.clearTimeout(p1);
      window.clearTimeout(p2);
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

      {/* Rotating 12-Spoke Sacred Jyotish Mandala SVG Backdrop */}
      <svg className="av-splash-mandala-svg" viewBox="0 0 240 240" aria-hidden="true">
        <defs>
          <linearGradient id="avMandalaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#ea580c" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <circle cx="120" cy="120" r="108" fill="none" stroke="url(#avMandalaGrad)" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="120" cy="120" r="90" fill="none" stroke="url(#avMandalaGrad)" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="72" fill="none" stroke="url(#avMandalaGrad)" strokeWidth="1" strokeDasharray="3 5" />
        {Array.from({ length: 12 }).map((_, i) => {
          const deg = i * 30;
          return (
            <line
              key={deg}
              x1="120"
              y1="14"
              x2="120"
              y2="46"
              stroke="url(#avMandalaGrad)"
              strokeWidth="1.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 120 120)`}
            />
          );
        })}
      </svg>

      <div className="av-splash-card">
        <div className="av-splash-emblem-wrap">
          <div className="av-splash-orbit-ring" />
          <div className="av-splash-logo-halo">
            <img src="/logo.png" alt="AV Astro Vibe" className="av-splash-logo" />
          </div>
        </div>

        <div className="av-splash-cartoon-strip">
          <span className="av-splash-glow-pill is-saffron"><CartoonAstroIcon name="panchang" size={28} /></span>
          <span className="av-splash-glow-pill is-gold"><CartoonAstroIcon name="kundli" size={28} /></span>
          <span className="av-splash-glow-pill is-crimson"><CartoonAstroIcon name="deepak" size={30} /></span>
          <span className="av-splash-glow-pill is-emerald"><CartoonAstroIcon name="vastu" size={28} /></span>
          <span className="av-splash-glow-pill is-teal"><CartoonAstroIcon name="medini" size={28} /></span>
        </div>

        <h1 className="av-splash-brand">AV ASTRO VIBE</h1>
        <p className="av-splash-tagline">
          {isHi
            ? 'जन्म कुंडली · दृक् मुहूर्त · वास्तु शास्त्र · मेदिनी'
            : 'Vedic Kundli · Drik Muhurat · Vastu Shastra · AV Medini'}
        </p>

        <div className="av-splash-loader-track">
          <div className="av-splash-loader-bar" />
        </div>
        <span className="av-splash-hint">{phases[phaseIdx]}</span>
      </div>
    </div>
  );
};
