import React, { useMemo, useState } from 'react';
import { Calendar, Compass, Search } from 'lucide-react';
import { computeDailyPanchangQuickCard } from '../../utils/dailyAlertsAndCache';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniSettings } from '../types';

export interface UniversalCommandBarProps {
  settings: MediniSettings;
  isHi: boolean;
  onNavigateMenu: (menuId: string) => void;
  onSelectCountry: (countryId: string) => void;
}

interface QuickMatch {
  label: string;
  hint: string;
  action: () => void;
}

export const UniversalCommandBar: React.FC<UniversalCommandBarProps> = ({
  settings,
  isHi,
  onNavigateMenu,
  onSelectCountry,
}) => {
  const [query, setQuery] = useState<string>('');
  const panchang = useMemo(
    () =>
      computeDailyPanchangQuickCard({
        ayanamsa: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [settings.ayanamsa, settings.nodeMode],
  );

  const matches: QuickMatch[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: QuickMatch[] = [];

    for (const c of MEDINI_COUNTRIES) {
      if (
        c.nameEn.toLowerCase().includes(q) ||
        c.nameHi.toLowerCase().includes(q) ||
        c.capitalCity.toLowerCase().includes(q)
      ) {
        out.push({
          label: `${c.nameEn} (${c.capitalCity})`,
          hint: isHi ? 'देश भविष्यफल खोलें' : 'Open Country Predictions',
          action: () => {
            onSelectCountry(c.countryId);
            onNavigateMenu('country-predictions');
            setQuery('');
          },
        });
      }
      if (out.length >= 4) break;
    }

    const topicRoutes: Array<{ keys: RegExp; menu: string; labelEn: string; labelHi: string }> = [
      { keys: /(oath|shapath|cabinet|parliament|modi|yogi|rss|dasha)/, menu: 'oath-inaugurations', labelEn: 'Oath, Institutional & National Dasha Engine', labelHi: 'शपथ व राष्ट्रीय दशा इंजन' },
      { keys: /(election|party|bjp|congress|dmk|leader|state|up|bihar|kerala)/, menu: 'politics-hub', labelEn: 'Politics, Parties, Leaders & State Desk', labelHi: 'राजनीति, दल व राज्य डेस्क' },
      { keys: /(event|crash|war|quake|analyze|custom)/, menu: 'event-analyzer', labelEn: 'Event Chart & Medini Analyzer', labelHi: 'घटना कुंडली व मेदिनी विश्लेषक' },
      { keys: /(rss|news|live|monitor|feed)/, menu: 'event-monitor', labelEn: 'Live Global Event Monitor (RSS)', labelHi: 'लाइव वैश्विक समाचार (RSS)' },
      { keys: /(hindu|new year|chaitra|nav varsh|diwali|samvatsara)/, menu: 'nav-varsh-cabinet', labelEn: 'Hindu Nav Varsh & Leadership Audit', labelHi: 'हिन्दू नववर्ष व नेतृत्व ऑडिट' },
      { keys: /(history|delimitation|backtest|research|library|aviation)/, menu: 'historical-events', labelEn: 'Research Library & Backtest Scoreboard', labelHi: 'अनुसंधान पुस्तकालय व बैकटेस्ट' },
    ];

    for (const tr of topicRoutes) {
      if (tr.keys.test(q)) {
        out.push({
          label: isHi ? tr.labelHi : tr.labelEn,
          hint: isHi ? 'मॉड्यूल खोलें' : 'Jump to module',
          action: () => {
            onNavigateMenu(tr.menu);
            setQuery('');
          },
        });
      }
    }

    return out.slice(0, 6);
  }, [query, isHi, onNavigateMenu, onSelectCountry]);

  return (
    <div
      className="av-medini-card"
      style={{
        padding: '10px 14px',
        marginBottom: 10,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Daily Panchang & Muhurta Quick Card + Active Country Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
          <span>{isHi ? 'देश:' : 'Country:'}</span>
          <select
            aria-label={isHi ? 'सक्रिय देश' : 'Active Country'}
            value={settings.selectedCountryId}
            onChange={(e) => onSelectCountry(e.target.value)}
            className="av-medini-input"
            style={{ padding: '2px 6px', fontSize: 12, fontWeight: 700 }}
          >
            {MEDINI_COUNTRIES.map((c) => (
              <option key={c.countryId} value={c.countryId}>
                {isHi ? c.nameHi : c.nameEn}
              </option>
            ))}
          </select>
        </label>
        <span>·</span>
        <Calendar size={14} />
        <strong>{isHi ? panchang.varaHi : panchang.varaEn}</strong>
        <span>·</span>
        <span>
          {isHi ? `${panchang.pakshaHi} तिथि ${panchang.tithiNumber}` : `${panchang.pakshaEn} Tithi ${panchang.tithiNumber}`}
        </span>
        <span>·</span>
        <span>
          {isHi ? 'चंद्र:' : 'Moon:'} {panchang.moonSign} ({panchang.moonNakshatra})
        </span>
        <span
          className="av-medini-pill"
          style={{
            fontSize: 11,
            background: panchang.isTravelCaution ? 'rgba(217, 119, 6, 0.14)' : undefined,
          }}
        >
          {isHi ? panchang.panchakamNameHi : panchang.panchakamNameEn}
        </span>
      </div>

      {/* Universal Command / Search Bar */}
      <div style={{ position: 'relative', minWidth: 260, flex: '1 1 280px', maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Search size={14} style={{ opacity: 0.65 }} />
          <input
            type="text"
            className="av-medini-input"
            style={{ width: '100%', padding: '5px 8px', fontSize: 12.5 }}
            placeholder={
              isHi
                ? 'खोजें: देश, दल, नेता, शपथ, परिसीमन, RSS...'
                : 'Jump to: Country, Party, Leader, Oath, Delimitation, RSS...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {matches.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '105%',
              left: 0,
              right: 0,
              zIndex: 40,
              background: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border, #cbd5e1)',
              borderRadius: 8,
              boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
              overflow: 'hidden',
            }}
          >
            {matches.map((m, idx) => (
              <button
                key={idx}
                type="button"
                onClick={m.action}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 10px',
                  border: 'none',
                  borderBottom: '1px solid var(--border, #e2e8f0)',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12.5,
                }}
              >
                <span>
                  <Compass size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  <strong>{m.label}</strong>
                </span>
                <span style={{ fontSize: 11, opacity: 0.7 }}>{m.hint}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
