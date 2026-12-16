import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Edit3,
  FileSpreadsheet,
  FileText,
  Globe,
  Heart,
  Home,
  Layers,
  Palette,
  Plus,
  Printer,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage, trNav } from '../../i18n/translations';
import { useParasharaTheme } from '../../theme/ParasharaThemeContext';

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  activeInput: BirthInput;
  profiles: BirthInput[];
  onSelectProfile: (id: string) => void;
  onOpenEditor: () => void;
  onNewKundli: () => void;
  onOpenSettings: () => void;
  onCheckUpdates?: () => void;
  onOpenBackupRestore?: () => void;
  onOpenBugReport?: () => void;
  onOpenBooklet: () => void;
  onOpenCommandPalette?: () => void;
  onSwitchMode?: (target: 'world' | 'vastu' | 'selector') => void;
  settings: CalcSettings;
  onChangeChartStyle: (style: ChartStyle) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

interface NavDrawerItem {
  view: string;
  sub?: string;
  labelEn: string;
  labelHi: string;
  icon: React.ReactNode;
  badge?: string;
}

interface NavDrawerCategory {
  id: string;
  titleEn: string;
  titleHi: string;
  icon: React.ReactNode;
  items: NavDrawerItem[];
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  open,
  onClose,
  currentView,
  onNavigate,
  activeInput,
  profiles,
  onSelectProfile,
  onOpenEditor,
  onNewKundli,
  onOpenSettings,
  onCheckUpdates,
  onOpenBackupRestore,
  onOpenBugReport,
  onOpenBooklet,
  onOpenCommandPalette,
  onSwitchMode,
  settings,
  onChangeChartStyle,
  theme,
  onToggleTheme,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';
  const { palette, setPalette, palettes } = useParasharaTheme();
  const [uiMode, setUiMode] = useState<'simple' | 'pro'>(() => {
    try {
      return localStorage.getItem('av_ui_mode') === 'simple' ? 'simple' : 'pro';
    } catch {
      return 'pro';
    }
  });
  const toggleUiMode = () => {
    const next = uiMode === 'pro' ? 'simple' : 'pro';
    setUiMode(next);
    try { localStorage.setItem('av_ui_mode', next); } catch { /* ignore */ }
  };

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    charts: true,
    calculations: false,
    dashas: true,
    predictions: true,
    milan: false,
    classical: false,
    tools: false,
  });

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!open) return null;

  const handleItemClick = (view: string, sub?: string) => {
    onNavigate(view, sub);
    onClose();
  };

  const categories: NavDrawerCategory[] = [
    {
      id: 'charts',
      titleEn: '1. Charts & Horoscopes',
      titleHi: '१. कुंडलियां व चक्र',
      icon: <Layers size={16} />,
      items: [
        { view: 'home', labelEn: 'Home Portal', labelHi: 'मुख्य पृष्ठ (होम)', icon: <Home size={15} /> },
        { view: 'vedic-horoscope', labelEn: 'Vedic Janam Kundli (D1)', labelHi: 'वैदिक जन्म कुंडली (D1)', icon: <FileText size={15} /> },
        { view: 'workstation', sub: 'vargas', labelEn: 'Divisional Vargas (D1-D60)', labelHi: 'षोडशवर्ग कुंडलियां (D1-D60)', icon: <Layers size={15} /> },
        { view: 'split-studio', labelEn: '4-Screen Split Studio', labelHi: '४-स्क्रीन ज्योतिषी स्टूडियो', icon: <Compass size={15} /> },
        { view: 'western-astrology', labelEn: 'Western Tropical 360° Wheel', labelHi: 'पाश्चात्य राशि चक्र', icon: <Compass size={15} /> },
      ],
    },
    {
      id: 'calculations',
      titleEn: '2. Calculations & Strengths',
      titleHi: '२. गणनाएं व षड्बल',
      icon: <FileSpreadsheet size={16} />,
      items: [
        { view: 'calculations', labelEn: 'Astrological Calculations & Ephemeris', labelHi: 'ज्योतिषीय गणना व पंचांग विवरण', icon: <FileSpreadsheet size={15} /> },
        { view: 'shadbala', labelEn: 'Shadbala Strengths & Ranks', labelHi: 'षड्बल गणना व ग्रह बल', icon: <Sparkles size={15} /> },
        { view: 'ashtakavarga', labelEn: 'Ashtakavarga Matrix (SAV 337)', labelHi: 'अष्टकवर्ग सारणी (SAV 337)', icon: <Sparkles size={15} /> },
        { view: 'kp-horoscope', labelEn: 'KP Horoscope & Sub-Lords', labelHi: 'केपी पद्धति कुंडली व उप-स्वामी', icon: <Compass size={15} /> },
        { view: 'kp-enterprise', labelEn: 'KP Enterprise 4-Step Analysis', labelHi: 'केपी एंटरप्राइज़ 4-स्टेप प्रणाली', icon: <Compass size={15} /> },
        { view: 'jaimini', labelEn: 'Jaimini Charakarakas & Arudhas', labelHi: 'जैमिनी चर कारक व आरूढ़ पद', icon: <Compass size={15} /> },
      ],
    },
    {
      id: 'dashas',
      titleEn: '3. Dashas & Transits',
      titleHi: '३. दशाएं व गोचर',
      icon: <Clock size={16} />,
      items: [
        { view: 'dasha-transit-lab', labelEn: 'Advanced Dasha & Transit Analysis', labelHi: 'उन्नत दशा एवं गोचर तुलना', icon: <Clock size={15} /> },
        { view: 'multi-dasha', labelEn: 'Multi-Dasha Matrix (Vimshottari, Yogini, Chara)', labelHi: 'विंशोत्तरी, योगिनी व चर दशा', icon: <Clock size={15} /> },
        { view: 'dasha-matrix-81', labelEn: '81 Dasha Combinations Matrix', labelHi: '८१ महादशा-अंतर्दशा फलकथन', icon: <Sparkles size={15} /> },
        { view: 'sade-sati', labelEn: 'Sade Sati & Dhaiya Timeline', labelHi: 'शनि साढ़े साती व ढैय्या', icon: <Shield size={15} /> },
        { view: 'dual-transit', labelEn: 'Dual Transit Wheel & Time Machine', labelHi: 'द्वि-चक्र गोचर व टाइम मशीन', icon: <Clock size={15} /> },
        { view: 'transit-calendar', labelEn: '365-Day Transit Calendar', labelHi: '३६५-दिवसीय गोचर कैलेंडर', icon: <Calendar size={15} /> },
        { view: 'sarvatobhadra', labelEn: 'Sarvatobhadra 9x9 & Vedha', labelHi: 'सर्वतोभद्र चक्र व २८ नक्षत्र वेध', icon: <Sparkles size={15} /> },
        { view: 'sudarshana', labelEn: 'Sudarshana Chakra', labelHi: 'सुदर्शन चक्र (लग्न-चंद्र-सूर्य)', icon: <Compass size={15} /> },
      ],
    },
    {
      id: 'predictions',
      titleEn: '4. Predictions & Natal Oracle',
      titleHi: '४. फलादेश व कुंडली ओरेकल',
      icon: <Sparkles size={16} />,
      items: [
        { view: 'workstation', sub: 'oracle', labelEn: 'Natal Chart Integrated Oracle', labelHi: 'समेकित जन्म कुंडली ओरेकल', icon: <Sparkles size={15} /> },
        { view: 'relationship-explorer', labelEn: 'Planetary Relationship Explorer (D1–D60)', labelHi: 'ग्रह संबंध व क्रॉस-वर्ग अन्वेषक', icon: <Compass size={15} /> },
        { view: 'event-intelligence', labelEn: 'Combined Event Prediction (+ Why)', labelHi: 'संयुक्त घटना फलादेश (कारण सहित)', icon: <Sparkles size={15} /> },
        { view: 'timing-research-lab', labelEn: 'Life Events & Historical Timing Review', labelHi: 'जीवन घटना व काल-निर्णय तुलना', icon: <Clock size={15} /> },
        { view: 'predictions', sub: 'parashara_interpretations', labelEn: 'Classical & Yogas Predictions (BPHS)', labelHi: 'शास्त्रीय व १००१ योग फलादेश', icon: <Sparkles size={15} /> },
        { view: 'predictions', sub: 'deep_life', labelEn: '360° Life Matrix Snapshot Dossier', labelHi: '३६०° जीवन मैट्रिक्स डॉसियर', icon: <Award size={15} /> },
        { view: 'life-event-timing', labelEn: 'Life Event Timing ("When will it happen?")', labelHi: 'सटीक घटना-काल ("कब क्या होगा?")', icon: <Clock size={15} /> },
        { view: 'medical-astrology', labelEn: 'Medical Astrology & Tridosha', labelHi: 'चिकित्सा ज्योतिष व त्रिदोष', icon: <Heart size={15} /> },
        { view: 'beeja-kshetra', labelEn: 'Beeja & Kshetra Sphutas (Progeny)', labelHi: 'बीज व क्षेत्र स्फुट (संतान योग)', icon: <Sparkles size={15} /> },
        { view: 'lal-kitab', labelEn: 'Lal Kitab System & Varshphal', labelHi: 'लाल किताब एवं वर्षफल', icon: <BookOpen size={15} /> },
        { view: 'varshaphala', labelEn: 'Tajika Varshaphala (Solar Return)', labelHi: 'ताजिक वर्षफल व सौर प्रवेश', icon: <Calendar size={15} /> },
        { view: 'pro-enterprise', labelEn: 'Pro Enterprise Suite (17 Systems)', labelHi: 'प्रो एंटरप्राइज़ सूट (17 प्रणालियाँ)', icon: <Sparkles size={15} /> },
        { view: 'premium-predictive', labelEn: 'Premium Predictive Suite (8 VIP)', labelHi: 'प्रीमियम भविष्यवाणी सूट (8 VIP)', icon: <Sparkles size={15} /> },
        { view: 'progeny-muhurta', labelEn: 'Conception & Delivery Muhurta', labelHi: 'गर्भाधान व प्रसव मुहूर्त', icon: <Heart size={15} /> },
        { view: 'pro-studio', labelEn: 'Unified Pro Astrologer Studio', labelHi: 'एकीकृत प्रो ज्योतिषी स्टूडियो', icon: <Sparkles size={15} /> },
        { view: 'pro-22-predictors', labelEn: 'Enterprise 22 Predictors', labelHi: 'एंटरप्राइज़ 22 भविष्यवाणी', icon: <Sparkles size={15} /> },
        { view: 'premium-pro-suite-2', labelEn: 'Bhrigu, Ephemeris, Western & .JHD', labelHi: 'भृगु, प्रस्तर, पाश्चात्य व .JHD', icon: <Sparkles size={15} /> },
        { view: 'numerology', labelEn: 'Vedic Numerology (Mulank/Bhagyank)', labelHi: 'अंकज्योतिष (मूलांक व लो-शू चक्र)', icon: <Compass size={15} /> },
      ],
    },
    {
      id: 'milan',
      titleEn: '5. Milan & Muhurta',
      titleHi: '५. मिलान व मुहूर्त',
      icon: <Heart size={16} />,
      items: [
        { view: 'matching-research-lab', labelEn: 'Kundali Matching & Dasha Sync', labelHi: 'कुंडली तुलना व दशा-सिंक', icon: <Heart size={15} /> },
        { view: 'kundli-comparison', labelEn: 'Kundli Comparison Studio (2 Charts)', labelHi: 'द्वि-कुंडली तुलना स्टूडियो', icon: <Compass size={15} /> },
        { view: 'calculation-audit', labelEn: 'Astro Calculation Audit Center', labelHi: 'ज्योतिषीय गणना ऑडिट केंद्र', icon: <Shield size={15} /> },
        { view: 'muhurta-research-centre', labelEn: 'Advanced Panchang & Muhurta Centre', labelHi: 'उन्नत पंचांग व मुहूर्त केंद्र', icon: <Calendar size={15} /> },
        { view: 'marriage-matching', sub: 'ashtakoota', labelEn: 'Kundali Milan & Vivaha Muhurta', labelHi: 'कुण्डली मिलान व विवाह मुहूर्त (३६ गुण)', icon: <Heart size={15} /> },
        { view: 'daily-panchanga', labelEn: 'Daily Panchang & Hora Table', labelHi: 'दैनिक पंचांग व होरा', icon: <Calendar size={15} /> },
        { view: 'choghadiya', labelEn: 'Choghadiya & Shubh Muhurta', labelHi: 'चौघड़िया मुहूर्त', icon: <Clock size={15} /> },
        { view: 'muhurta', labelEn: 'Muhurta & Nadi Shastra', labelHi: 'शुभ मुहूर्त व नाड़ी शास्त्र', icon: <Clock size={15} /> },
        { view: 'rashifal', labelEn: 'Daily & Weekly Rashifal Feed', labelHi: 'दैनिक व साप्ताहिक राशिफल', icon: <Star size={15} /> },
        { view: 'festivals', labelEn: 'Hindu Festival Calendar 2026-2027', labelHi: 'हिंदू पर्व एवं व्रत कैलेंडर', icon: <Calendar size={15} /> },
        { view: 'baby-names', labelEn: 'Newborn Baby Names & Nakshatra', labelHi: 'शिशु नामकरण व नामाक्षर', icon: <Star size={15} /> },
      ],
    },
    {
      id: 'classical',
      titleEn: '6. Classical References & Remedies',
      titleHi: '६. शास्त्रीय ग्रंथ व उपचार',
      icon: <BookOpen size={16} />,
      items: [
        { view: 'classical-library', labelEn: '7-Treatise Classical Rule Library', labelHi: '७-शास्त्रीय ग्रंथ व नियम पुस्तकालय', icon: <BookOpen size={15} /> },
        { view: 'rule-testing-centre', labelEn: 'Rule Testing & 1001 Yoga Verification', labelHi: 'नियम परीक्षण व योग सत्यापन', icon: <Sparkles size={15} /> },
        { view: 'workstation', sub: 'classical_texts', labelEn: 'Original Scriptures Reader (BPHS, Saravali)', labelHi: 'मूल शास्त्रीय ग्रंथ वाचक (बृहतपाराशर)', icon: <BookOpen size={15} /> },
        { view: 'holistic-remedies', labelEn: 'Holistic Remedies & Vedic Mantras', labelHi: 'वैदिक समग्र उपचार व स्तोत्र', icon: <Heart size={15} /> },
        { view: 'gemstones', labelEn: 'Gemstones & Rudraksha Guidance', labelHi: 'वैदिक रत्न व रुद्राक्ष परामर्श', icon: <Sparkles size={15} /> },
        { view: 'classical-doshas', labelEn: '18 Classical Doshas & Remedial Age', labelHi: '१८ शास्त्रीय दोष व सक्रियता आयु', icon: <ShieldAlert size={15} /> },
        { view: 'kota-ayurdaya', labelEn: 'Kota Chakra, Longevity & Upagrahas', labelHi: 'कोटा चक्र, आयुर्दाय व उपग्रह', icon: <Shield size={15} /> },
      ],
    },
    {
      id: 'tools',
      titleEn: '7. Tools, Diaries & Utilities',
      titleHi: '७. टूल्स व डायरी',
      icon: <Settings size={16} />,
      items: [
        { view: 'parashara-workstation', labelEn: 'Advanced Predictive Workstation', labelHi: 'उन्नत फलित कार्यशाला', icon: <Sparkles size={15} /> },
        { view: 'btr', labelEn: 'Birth Time Rectification (BTR)', labelHi: 'जन्म समय संशोधन (BTR)', icon: <Clock size={15} /> },
        { view: 'synastry', labelEn: 'Synastry & Partner Composite', labelHi: 'द्वि-कुंडली व युगल संयोग', icon: <Heart size={15} /> },
        { view: 'astrocartography', labelEn: 'Astrocartography (World Power Lines)', labelHi: 'एस्ट्रोकार्टोग्राफी (विश्व शक्ति रेखाएं)', icon: <Globe size={15} /> },
        { view: 'astro-vastu', labelEn: 'Astro Vastu Shastra (16-Zone Chakra & Gallery)', labelHi: 'एस्ट्रो वास्तु शास्त्र (16-ज़ोन चक्र व गैलरी)', icon: <Compass size={15} /> },
        { view: 'human-design', labelEn: 'Human Design & 9 Energy Centers', labelHi: 'ह्यूमन डिज़ाइन व ९ चक्र', icon: <Layers size={15} /> },
        { view: 'eastern-prashna', labelEn: 'BaZi · Zi Wei · I Ching · Flying Star · Prashna', labelHi: 'बाज़ी · ज़ि वेई · आई चिंग · फ्लाइंग स्टार · अष्टमंगल प्रश्न', icon: <Compass size={15} /> },
        { view: 'samudrika-shastra', labelEn: 'Samudrika Shastra & Palmistry', labelHi: 'सामुद्रिक शास्त्र व हस्तरेखा', icon: <Sparkles size={15} /> },
        { view: 'celebrity-twins', labelEn: 'Celebrity Kundli Twin Matcher', labelHi: 'सेलिब्रिटी कुंडली ट्विन', icon: <Users size={15} /> },
        { view: 'financial-astrology', labelEn: 'Financial & Market Astrology', labelHi: 'वित्तीय व शेयर बाजार ज्योतिष', icon: <Award size={15} /> },
        { view: 'client-diary', labelEn: 'Client Consultation Diary', labelHi: 'क्लाइंट परामर्श डायरी', icon: <FileText size={15} /> },
        { view: 'actual-life-diary', labelEn: 'Actual Life Events Diary', labelHi: 'वास्तविक जीवन घटनाक्रम डायरी', icon: <Calendar size={15} /> },
      ],
    },
  ];

  return (
    <div className="pro-drawer-overlay no-print" onClick={onClose} aria-hidden="true">
      <div
        className="pro-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Navigation Menu"
      >
        {/* Drawer Header */}
        <div className="pro-drawer-header">
          <div className="pro-drawer-brand">
            <div className="pro-drawer-logo-badge">
              <img src="/logo.png" alt="AV Astro Vibe" className="app-brand-logo" />
            </div>
            <div>
              <div className="pro-drawer-title">AV Astro Vibe</div>
              <div className="pro-drawer-sub">
                {isHi ? 'वर्तमान में जिएं · LIVE IN PRESENT' : 'LIVE IN PRESENT'}
              </div>
            </div>
          </div>

          {/* Simple vs Pro Workspace Mode Toggle */}
          <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: 'var(--bg-elevated)', padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
              {isHi ? 'इंटरफ़ेस मोड:' : 'Workspace Mode:'}
            </span>
            <button
              type="button"
              className={`av-mode-pill ${uiMode === 'simple' ? 'is-simple' : ''}`}
              onClick={toggleUiMode}
            >
              {uiMode === 'simple' ? (isHi ? 'सरल (Simple)' : 'Simple Mode') : (isHi ? 'प्रो (All Tools)' : 'Pro Mode')}
            </button>
          </div>
          <button
            type="button"
            className="pro-drawer-close-btn"
            onClick={onClose}
            aria-label="Close Menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Native Profile Card */}
        <div className="pro-drawer-native-card">
          <div className="pro-drawer-native-top">
            <div className="pro-drawer-native-info">
              <span className="pro-drawer-native-name">{activeInput.name}</span>
              <span className="pro-drawer-native-meta">
                {formatDateDmy(activeInput.date)} · {activeInput.city}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className="pro-drawer-action-btn"
                onClick={() => {
                  onNewKundli();
                  onClose();
                }}
                title={isHi ? 'नवीन जातक' : 'New Kundli'}
              >
                <Plus size={15} />
              </button>
              <button
                type="button"
                className="pro-drawer-action-btn"
                onClick={() => {
                  onOpenEditor();
                  onClose();
                }}
                title={trNav('edit', lang)}
              >
                <Edit3 size={15} />
              </button>
            </div>
          </div>

          {/* Simple vs Pro Workspace Mode Toggle */}
          <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: 'var(--bg-elevated)', padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
              {isHi ? 'इंटरफ़ेस मोड:' : 'Workspace Mode:'}
            </span>
            <button
              type="button"
              className={`av-mode-pill ${uiMode === 'simple' ? 'is-simple' : ''}`}
              onClick={toggleUiMode}
            >
              {uiMode === 'simple' ? (isHi ? 'सरल (Simple)' : 'Simple Mode') : (isHi ? 'प्रो (All Tools)' : 'Pro Mode')}
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="pro-drawer-content" style={{ overflowY: 'auto', flex: 1, padding: '12px 14px' }}>
          {/* Quick Search Palette Trigger */}
          <div style={{ marginBottom: '10px' }}>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenCommandPalette) onOpenCommandPalette();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: '9px 12px',
                background: 'var(--bg-elevated)',
                border: '1.5px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Search size={15} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
                <span>{trNav('search', lang)} (Ctrl + K)</span>
              </span>
              <kbd style={{ fontSize: '10px', background: 'rgba(0,0,0,0.1)', padding: '2px 5px', borderRadius: '4px' }}>
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Regional Language Selector */}
          <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-elevated)', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <Globe size={15} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                Language:
              </span>
              <select
                aria-label="Language Selector"
                className="select-compact"
                value={lang}
                onChange={(e) => setLang(e.target.value as AppLanguage)}
                style={{ flex: 1, fontSize: '12px', fontWeight: 600, padding: '3px 6px', height: '28px' }}
              >
                {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Simple vs Pro Workspace Mode Toggle */}
          <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: 'var(--bg-elevated)', padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
              {isHi ? 'इंटरफ़ेस मोड:' : 'Workspace Mode:'}
            </span>
            <button
              type="button"
              className={`av-mode-pill ${uiMode === 'simple' ? 'is-simple' : ''}`}
              onClick={toggleUiMode}
            >
              {uiMode === 'simple' ? (isHi ? 'सरल (Simple)' : 'Simple Mode') : (isHi ? 'प्रो (All Tools)' : 'Pro Mode')}
            </button>
          </div>

          {/* Theme Palette & Calculation Settings Strip */}
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: 'var(--bg-elevated)', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Palette size={14} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
              <div style={{ display: 'flex', gap: '6px' }}>
                {palettes.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPalette(p.id)}
                    title={isHi ? p.nameHi : p.nameEn}
                    aria-label={p.nameEn}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: p.previewBg,
                      border: palette === p.id ? `2.5px solid ${p.previewAccent}` : '1.5px solid var(--border-strong, #94a3b8)',
                      boxShadow: palette === p.id ? '0 0 0 2px rgba(197,155,39,0.28)' : 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                onClose();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 9px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle, rgba(0,0,0,0.04))',
                color: 'var(--text)',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Settings size={13} />
              <span>{isHi ? 'सेटिंग्स' : 'Settings'}</span>
            </button>
          </div>

          {/* 7 Grouped Logical Categories */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(uiMode === 'simple'
              ? categories.filter((c) => ['charts', 'dashas', 'predictions', 'milan'].includes(c.id))
              : categories
            ).map((cat) => {
              const isExpanded = expandedSections[cat.id];
              return (
                <div
                  key={cat.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: 'var(--bg-elevated)',
                  }}
                >
                  {/* Category Header Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleSection(cat.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      background: isExpanded ? 'rgba(197, 155, 39, 0.08)' : 'transparent',
                      border: 'none',
                      color: 'var(--text)',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ color: 'var(--pl-accent-gold, #c59b27)' }}>{cat.icon}</span>
                      <span>{isHi ? cat.titleHi : cat.titleEn}</span>
                    </span>
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>

                  {/* Category Items */}
                  {isExpanded && (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 6px 6px' }}>
                      {cat.items.map((item) => {
                        const isActive = currentView === item.view;
                        return (
                          <button
                            key={`${item.view}-${item.sub || ''}`}
                            type="button"
                            className={`pro-drawer-item ${isActive ? 'is-active' : ''}`}
                            onClick={() => handleItemClick(item.view, item.sub)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              background: isActive ? 'var(--pl-accent-gold, #c59b27)' : 'transparent',
                              color: isActive ? '#ffffff' : 'var(--text)',
                              fontSize: '12.5px',
                              fontWeight: isActive ? 700 : 500,
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'background 0.12s ease',
                              margin: '1px 0',
                            }}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ opacity: isActive ? 1 : 0.8 }}>{item.icon}</span>
                              <span>{isHi ? item.labelHi : item.labelEn}</span>
                            </span>
                            {item.badge && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  padding: '1px 6px',
                                  borderRadius: '999px',
                                  background: isActive ? 'rgba(0,0,0,0.25)' : 'rgba(197, 155, 39, 0.2)',
                                  color: isActive ? '#ffffff' : 'var(--pl-accent-gold, #c59b27)',
                                  fontWeight: 700,
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick PDF Report, Mode Switch, Backup/Restore, Bug Report & Update CTAs */}
          <div style={{ marginTop: '16px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {onSwitchMode && (
              <>
                <button
                  type="button"
                  className="av-mode-switch-btn is-to-world"
                  style={{ width: '100%', justifyContent: 'center', padding: '10px 14px', fontSize: '12.5px' }}
                  onClick={() => {
                    onClose();
                    onSwitchMode('world');
                  }}
                >
                  <Globe size={15} />
                  <span>SWITCH TO WORLD ASTROLOGY</span>
                </button>
                <button
                  type="button"
                  className="oj-action-btn secondary"
                  style={{ width: '100%', justifyContent: 'center', padding: '8px 14px', fontSize: '12px', fontWeight: 600 }}
                  onClick={() => {
                    onClose();
                    onSwitchMode('selector');
                  }}
                >
                  <Compass size={14} />
                  <span>{isHi ? 'ज्योतिष मोड चयन स्क्रीन' : 'Astrology Mode Selector'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              className="oj-action-btn primary"
              style={{ width: '100%', justifyContent: 'center', padding: '10px 14px', fontSize: '13px', fontWeight: 700 }}
              onClick={() => {
                onOpenBooklet();
                onClose();
              }}
            >
              <FileText size={16} />
              <span>{trNav('birthReport', lang)}</span>
            </button>
            {onOpenBackupRestore && (
              <button
                type="button"
                className="oj-action-btn secondary"
                style={{ width: '100%', justifyContent: 'center', padding: '9px 14px', fontSize: '12.5px', fontWeight: 600 }}
                onClick={() => {
                  onOpenBackupRestore();
                  onClose();
                }}
              >
                <Shield size={15} />
                <span>{isHi ? 'बैकअप व रीस्टोर केंद्र' : 'Backup & Restore Center'}</span>
              </button>
            )}
            {onCheckUpdates && (
              <button
                type="button"
                className="oj-action-btn secondary"
                style={{ width: '100%', justifyContent: 'center', padding: '9px 14px', fontSize: '12.5px', fontWeight: 600 }}
                onClick={() => {
                  onCheckUpdates();
                  onClose();
                }}
              >
                <Sparkles size={15} />
                <span>{isHi ? 'ऐप अपडेट जांचें' : 'Check for App Updates'}</span>
              </button>
            )}
            {onOpenBugReport && (
              <button
                type="button"
                className="oj-action-btn secondary"
                style={{ width: '100%', justifyContent: 'center', padding: '9px 14px', fontSize: '12.5px', fontWeight: 600 }}
                onClick={() => {
                  onOpenBugReport();
                  onClose();
                }}
              >
                <ShieldAlert size={15} />
                <span>{isHi ? 'बग रिपोर्ट भेजें' : 'Report a Bug'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
