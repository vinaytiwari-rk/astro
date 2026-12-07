import React from 'react';
import {
  ArrowRight,
  Compass,
  Globe,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import type { AstrologyMode } from './ModePreferenceService';

interface AstrologyModeSelectorProps {
  currentSavedMode: AstrologyMode | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectMode: (mode: AstrologyMode, targetHash?: string) => void;
}

export const AstrologyModeSelector: React.FC<AstrologyModeSelectorProps> = ({
  currentSavedMode,
  theme,
  onToggleTheme,
  onSelectMode,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <div className="av-mode-selector-shell" role="main" aria-label="AV Astro Vibe Astrology Mode Selection">
      {/* Top Bar: Language & Theme Controls */}
      <header className="av-mode-selector-topbar">
        <div className="av-mode-selector-brand-mini">
          <Sparkles size={16} />
          <span>AV ASTRO VIBE</span>
        </div>

        <div className="av-mode-selector-controls">
          <select
            aria-label="Language"
            className="av-mode-selector-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as AppLanguage)}
          >
            {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="av-mode-selector-iconbtn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Main Hero & Dual Option Grid */}
      <div className="av-mode-selector-content">
        <div className="av-mode-hero">
          <div className="av-mode-hero-badge">
            <Compass size={14} />
            <span>{isHi ? 'एकीकृत ज्योतिष मंच' : 'UNIFIED VEDIC ASTROLOGY PLATFORM'}</span>
          </div>
          <h1 className="av-mode-hero-title">AV ASTRO VIBE</h1>
          <p className="av-mode-hero-tagline">TWO WORLDS OF ASTROLOGY</p>
          <p className="av-mode-hero-sub">
            {isHi
              ? 'अपना कार्यक्षेत्र चुनें — दोनों प्रणालियाँ एक ही ऐप व डोमेन पर स्वतंत्र रूप से कार्य करती हैं और डेटा सुरक्षित रहता है।'
              : 'Choose your workspace — switch permanently anytime between individual birth-chart predictions and AV Medini global analysis without losing saved data.'}
          </p>
        </div>

        <div className="av-mode-cards-grid">
          {/* OPTION 1: PERSONAL ASTROLOGY */}
          <section className="av-mode-card av-mode-card-personal" aria-labelledby="mode-personal-heading">
            <div className="av-mode-card-top">
              <div className="av-mode-card-icon is-personal">
                <User size={24} />
              </div>
              <div className="av-mode-card-meta">
                <span className="av-mode-card-pill">OPTION 1</span>
                {currentSavedMode === 'personal' && (
                  <span className="av-mode-saved-pill">{isHi ? 'अंतिम चयनित' : 'Last Active'}</span>
                )}
              </div>
            </div>

            <h2 id="mode-personal-heading" className="av-mode-card-title">
              PERSONAL ASTROLOGY
            </h2>
            <div className="av-mode-card-subtitle">
              {isHi
                ? 'व्यक्तिगत जन्म कुंडली व जीवन विश्लेषण — Understanding Individual Life'
                : 'Personal Astrology — Understanding Individual Life'}
            </div>

            <p className="av-mode-card-desc">
              Explore your personal birth chart, planetary positions, Dashas, transits, life predictions,
              career, marriage, wealth, health, and spiritual development.
            </p>
            {isHi && (
              <p className="av-mode-card-desc-hi">
                अपनी जन्म कुंडली, ग्रह स्थिति, वर्ग चक्र, दशा, गोचर, करियर, विवाह, धन, स्वास्थ्य एवं आध्यात्मिक उन्नति का संपूर्ण व्यक्तिगत विश्लेषण देखें।
              </p>
            )}

            <button
              type="button"
              className="av-mode-enter-btn is-personal"
              onClick={() => onSelectMode('personal')}
            >
              <span>ENTER PERSONAL ASTROLOGY</span>
              <ArrowRight size={17} />
            </button>
          </section>

          {/* OPTION 2: WORLD ASTROLOGY — AV MEDINI */}
          <section className="av-mode-card av-mode-card-world" aria-labelledby="mode-world-heading">
            <div className="av-mode-card-top">
              <div className="av-mode-card-icon is-world">
                <Globe size={24} />
              </div>
              <div className="av-mode-card-meta">
                <span className="av-mode-card-pill is-world">OPTION 2</span>
                {currentSavedMode === 'world' && (
                  <span className="av-mode-saved-pill">{isHi ? 'अंतिम चयनित' : 'Last Active'}</span>
                )}
              </div>
            </div>

            <h2 id="mode-world-heading" className="av-mode-card-title">
              AV MEDINI
            </h2>
            <div className="av-mode-card-subtitle">
              {isHi
                ? 'विश्व व मेदिनी ज्योतिष — World Astrology · Understanding the World'
                : 'World Astrology — Understanding the World'}
            </div>

            <p className="av-mode-card-desc">
              Explore India and the world through Mundane Astrology, planetary cycles, geopolitical
              developments, economic trends, agriculture, weather-related classical indications,
              historical events, and scientific comparisons.
            </p>
            {isHi && (
              <p className="av-mode-card-desc-hi">
                भारत व विश्व के मेदिनी ज्योतिष, ग्रह चक्र, भू-राजनीतिक घटनाक्रम, आर्थिक प्रवृत्तियाँ, कृषि-मानसून संकेत, ऐतिहासिक घटनाएँ व वैज्ञानिक तुलना का स्वतंत्र अध्ययन।
              </p>
            )}

            <button
              type="button"
              className="av-mode-enter-btn is-world"
              onClick={() => onSelectMode('world')}
            >
              <span>ENTER WORLD ASTROLOGY</span>
              <ArrowRight size={17} />
            </button>
          </section>

          {/* OPTION 3: ASTRO VASTU SHASTRA */}
          <section className="av-mode-card" aria-labelledby="mode-vastu-heading">
            <div className="av-mode-card-top">
              <div className="av-mode-card-icon is-world">
                <Compass size={24} />
              </div>
              <div className="av-mode-card-meta">
                {currentSavedMode === 'vastu' && (
                  <span className="av-mode-last-badge">
                    {isHi ? 'पिछली बार चयनित' : 'LAST USED'}
                  </span>
                )}
              </div>
            </div>

            <h2 id="mode-vastu-heading" className="av-mode-card-title">
              ASTRO VASTU SHASTRA
            </h2>
            <div className="av-mode-card-subtitle">
              {isHi
                ? 'वास्तु चक्र व एस्ट्रो-वास्तु — Residential · Commercial · Daily Life'
                : '16-Zone Vastu Chakra & Kundli Alignment'}
            </div>

            <p className="av-mode-card-desc">
              Interactive 16-Zone Vastu Chakra, Property &amp; Vedha Dosha Auditor linked to your Birth
              Chart, plus 34 complete guides across Residential, Commercial, and Daily Life Vastu.
            </p>
            {isHi && (
              <p className="av-mode-card-desc-hi">
                16-क्षेत्रीय वास्तु चक्र, जन्म कुंडली आधारित एस्ट्रो-वास्तु ऑडिट व आवासीय, व्यावसायिक तथा दैनिक जीवन के 34 संपूर्ण वास्तु मार्गदर्शक।
              </p>
            )}

            <button
              type="button"
              className="av-mode-enter-btn is-personal"
              onClick={() => onSelectMode('vastu')}
            >
              <span>ENTER ASTRO VASTU SHASTRA</span>
              <ArrowRight size={17} />
            </button>
          </section>
        </div>

        {/* QUICK SYSTEM LAUNCHER GRID (OPTION A UNIFIED ENTRY) */}
        <section
          aria-label={isHi ? 'त्वरित प्रणाली लॉन्चर' : 'Quick System Launcher'}
          style={{
            marginTop: '20px',
            padding: '16px',
            borderRadius: '14px',
            border: '1px solid rgba(197, 155, 39, 0.25)',
            background: 'rgba(197, 155, 39, 0.04)',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.06em', marginBottom: '10px', color: '#c59b27' }}>
            {isHi ? 'त्वरित प्रणाली लॉन्चर (DIRECT SYSTEM LAUNCHER)' : 'DIRECT SYSTEM LAUNCHER'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
            {[
              { labelEn: 'Personal Vedic & Kundli', labelHi: 'वैदिक कुंडली व वर्कस्टेशन', mode: 'personal' as const, hash: 'workstation' },
              { labelEn: 'KP & Nadi System', labelHi: 'के.पी. व नाड़ी प्रणाली', mode: 'personal' as const, hash: 'kp-enterprise' },
              { labelEn: 'Lal Kitab & Remedies', labelHi: 'लाल किताब व उपाय', mode: 'personal' as const, hash: 'lal-kitab' },
              { labelEn: 'Medical Astrology', labelHi: 'चिकित्सा ज्योतिष', mode: 'personal' as const, hash: 'medical-astrology' },
              { labelEn: 'Numerology & Palmistry', labelHi: 'अंक ज्योतिष व हस्तरेखा', mode: 'personal' as const, hash: 'numerology' },
              { labelEn: 'BaZi · Zi Wei · I Ching · Prashna', labelHi: 'बाज़ी · आई चिंग · अष्टमंगल प्रश्न', mode: 'personal' as const, hash: 'eastern-prashna' },
              { labelEn: 'Astro Vastu & 78 Tarot', labelHi: 'एस्ट्रो-वास्तु व 78 टैरो', mode: 'vastu' as const, hash: 'vastu' },
              { labelEn: 'AV Medini (Mundane)', labelHi: 'एवी मेदिनी (विश्व)', mode: 'world' as const, hash: 'medini/world-dashboard' },
            ].map((tile) => (
              <button
                key={tile.hash}
                type="button"
                onClick={() => onSelectMode(tile.mode, tile.hash)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border, rgba(148,163,184,0.3))',
                  background: 'var(--bg-card, rgba(255,255,255,0.04))',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  textAlign: 'left',
                }}
              >
                <span>{isHi ? tile.labelHi : tile.labelEn}</span>
                <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </section>

        <footer className="av-mode-selector-footer">
          <ShieldCheck size={15} />
          <span>
            {isHi
              ? 'आपका चयन सहेजा जाएगा। आप किसी भी समय बिना लॉग-इन या डेटा खोए दोनों प्रणालियों के बीच स्विच कर सकते हैं।'
              : 'Your selected workspace persists across refreshes and restarts. Switching modes preserves active context and stored data.'}
          </span>
        </footer>
      </div>
    </div>
  );
};
