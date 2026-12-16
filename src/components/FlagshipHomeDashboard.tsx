import React from 'react';
import {
  Baby,
  Clock,
  Compass,
  Edit3,
  Heart,
  LayoutDashboard,
  Plus,
  Printer,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatDateDmy } from '../astro/time';
import type { BirthInput, CalcSettings, ChartData } from '../astro/types';
import { useLanguage } from '../i18n/LanguageContext';
import { VedicChartSvg } from './VedicChartSvg';

interface FlagshipHomeDashboardProps {
  chart: ChartData;
  activeInput: BirthInput;
  settings: CalcSettings;
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
  onNewKundli: () => void;
  onOpenBooklet: () => void;
  onOpenCommandPalette?: () => void;
}

/**
 * Luxury Bento Command Center for the Web Home screen:
 * Live SVG Kundli, Active Dasha Progress Bar, Today's Panchang & Quick Workflow Launchers.
 */
export const FlagshipHomeDashboard: React.FC<FlagshipHomeDashboardProps> = ({
  chart,
  activeInput,
  settings,
  onNavigate,
  onOpenEditor,
  onNewKundli,
  onOpenBooklet,
  onOpenCommandPalette,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const nowMs = Date.now();
  const activeMd = chart.vimshottari.find((m) => nowMs >= m.startMs && nowMs < m.endMs) ?? chart.vimshottari[0];
  const activeAd = activeMd?.children?.find((a) => nowMs >= a.startMs && nowMs < a.endMs);
  const activePd = activeAd?.children?.find((p) => nowMs >= p.startMs && nowMs < p.endMs);

  const mdPct = activeMd
    ? Math.max(0, Math.min(100, Math.round(((nowMs - activeMd.startMs) / Math.max(1, activeMd.endMs - activeMd.startMs)) * 100)))
    : 0;

  const moon = chart.planets.find((p) => p.id === 'Moon');

  const workflows = [
    { id: 'vedic-horoscope', title: isHi ? 'जन्म कुंडली व षोडशवर्ग' : 'Janam Kundli & Vargas', sub: isHi ? 'D1–D60, ग्रह बल व भाव' : 'D1–D60, Bala & Bhava', icon: <Compass size={18} />, onClick: () => onNavigate('vedic-horoscope') },
    { id: 'predictions', title: isHi ? 'संपूर्ण जीवन फलादेश' : 'Life Predictions (360°)', sub: isHi ? 'करियर, धन, स्वास्थ्य, योग' : 'Career, Wealth, Health & Yogas', icon: <TrendingUp size={18} />, onClick: () => onNavigate('predictions') },
    { id: 'pro-studio', title: isHi ? 'प्रो ज्योतिषी स्टूडियो' : 'Pro Astrologer Studio', sub: isHi ? 'भृगु, प्रस्तर, पाश्चात्य, .JHD/PDF' : 'Bhrigu, Ephemeris, Western, .JHD/PDF', icon: <Sparkles size={18} />, onClick: () => onNavigate('pro-studio') },
    { id: 'marriage-matching', title: isHi ? 'विवाह मिलान व दोष' : 'Marriage & Synastry', sub: isHi ? 'अष्टकूट, नाड़ी व मंगल भंग' : 'Ashtakoota, Nadi & Manglik', icon: <Heart size={18} />, onClick: () => onNavigate('marriage-matching') },
    { id: 'progeny-muhurta', title: isHi ? 'गर्भाधान व प्रसव मुहूर्त' : 'Conception & Muhurta', sub: isHi ? 'संतान व शुभ समय खोजक' : 'Garbhadhana, Delivery & 45d Scan', icon: <Baby size={18} />, onClick: () => onNavigate('progeny-muhurta') },
    { id: 'workstation', title: isHi ? 'डेस्कटॉप कार्यशाला (F1–F9)' : 'Workstation Desk (F1–F9)', sub: isHi ? 'विभाजित फलक व त्वरित टूल' : 'Multi-pane Research Workstation', icon: <LayoutDashboard size={18} />, onClick: () => onNavigate('workstation') },
  ];

  return (
    <section className="av-flagship-bento" aria-label="Flagship Command Center">
      {/* Top Action Header */}
      <div className="av-bento-header">
        <div>
          <span className="badge badge-accent">
            {isHi ? 'एवी एस्ट्रो वाइब · प्रीमियम कार्यशाला' : 'AV ASTRO VIBE · FLAGSHIP WORKSTATION'}
          </span>
          <h1 className="av-bento-title">
            {activeInput.name} <span className="av-bento-date mono">· {formatDateDmy(activeInput.date)} · {activeInput.time}</span>
          </h1>
          <div className="muted" style={{ fontSize: '13px' }}>
            {activeInput.city} · {chart.ascendant.signName} Lagna · {moon?.signName ?? '—'} Rashi · {chart.panchang.nakshatra.name}
          </div>
        </div>

        <div className="av-bento-actions">
          {onOpenCommandPalette && (
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenCommandPalette}>
              <Search size={14} /> {isHi ? 'खोजें (Ctrl+K)' : 'Search (Ctrl+K)'}
            </button>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={onOpenEditor}>
            <Edit3 size={14} /> {isHi ? 'संपादित करें' : 'Edit Birth'}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onNewKundli}>
            <Plus size={14} /> {isHi ? 'नई कुंडली' : 'New Chart'}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenBooklet}>
            <Printer size={14} /> {isHi ? 'PDF रिपोर्ट' : 'PDF Report'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Bento Grid: Live Chart + Timing/Workflows */}
      <div className="av-bento-grid">
        {/* Left: Live SVG Kundli */}
        <div className="av-bento-chart-card">
          <div className="av-bento-card-head">
            <strong>{isHi ? 'लग्न कुंडली (D-1)' : 'Live Janam Kundli (D-1)'}</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('vedic-horoscope')}>
              {isHi ? 'पूर्ण विस्तार →' : 'Full Chart →'}
            </button>
          </div>
          <div className="av-bento-svg-wrap">
            <VedicChartSvg
              title={isHi ? 'लग्न (D-1)' : 'Lagna (D-1)'}
              style={settings.chartStyle}
              lagnaSignIndex={chart.ascendant.signIndex}
              compact
              items={chart.planets.map((p) => ({
                id: p.id,
                label: p.shortLabel,
                signIndex: p.signIndex,
                houseNumber: p.houseNumber,
                isRetrograde: p.isRetrograde,
                isCombust: p.isCombust,
                isVargottama: p.isVargottama,
                dignity: p.dignity,
              }))}
            />
          </div>
        </div>

        {/* Right: Active Dasha Stack + Panchang + 6 Workflows */}
        <div className="av-bento-right">
          {/* Active Dasha Progress Card */}
          <div className="av-bento-dasha-card">
            <div className="av-bento-card-head">
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={15} color="var(--accent)" />
                {isHi ? 'सक्रिय विंशोत्तरी दशा' : 'Active Vimshottari Dasha'}
              </strong>
              <span className="mono badge">{mdPct}% {isHi ? 'पूर्ण' : 'elapsed'}</span>
            </div>
            <div className="av-bento-dasha-chain">
              <span><strong>MD:</strong> {activeMd?.lord ?? '—'} ({formatDateDmy(activeMd?.endMs)})</span>
              <span><strong>AD:</strong> {activeAd?.lord ?? '—'} ({formatDateDmy(activeAd?.endMs)})</span>
              {activePd && <span><strong>PD:</strong> {activePd.lord} ({formatDateDmy(activePd.endMs)})</span>}
            </div>
            <div className="av-dasha-progress-track">
              <div className="av-dasha-progress-fill" style={{ width: `${mdPct}%` }} />
            </div>
          </div>

          {/* 4-Stat Panchang Strip */}
          <div className="av-home-hero-pills">
            <div className="av-home-hero-stat">
              <div className="av-home-hero-stat-label">{isHi ? 'तिथि' : 'Birth Tithi'}</div>
              <div className="av-home-hero-stat-val">{chart.panchang.tithi.paksha} {chart.panchang.tithi.name}</div>
            </div>
            <div className="av-home-hero-stat">
              <div className="av-home-hero-stat-label">{isHi ? 'नक्षत्र' : 'Nakshatra'}</div>
              <div className="av-home-hero-stat-val">{chart.panchang.nakshatra.name} P{chart.panchang.nakshatra.pada}</div>
            </div>
            <div className="av-home-hero-stat">
              <div className="av-home-hero-stat-label">{isHi ? 'योग' : 'Yoga'}</div>
              <div className="av-home-hero-stat-val">{chart.panchang.yoga.name}</div>
            </div>
            <div className="av-home-hero-stat">
              <div className="av-home-hero-stat-label">{isHi ? 'वार' : 'Vara'}</div>
              <div className="av-home-hero-stat-val">{chart.panchang.vara.name}</div>
            </div>
          </div>

          {/* 6 Luxury Workflow Launchers */}
          <div className="av-bento-workflow-grid">
            {workflows.map((wf) => (
              <button key={wf.id} type="button" className="av-workflow-tile" onClick={wf.onClick}>
                <span className="av-workflow-icon">{wf.icon}</span>
                <span className="av-workflow-text">
                  <strong>{wf.title}</strong>
                  <span>{wf.sub}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
