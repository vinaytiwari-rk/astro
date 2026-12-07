import React from 'react';
import type { ChartData, NineGrahaId } from '../../astro/types';
import { NINE_GRAHAS, SIGNS } from '../../astro/constants';
import { trPlanetShort, type AppLanguage } from '../../i18n/translations';

const PLANET_COLORS: Record<NineGrahaId, string> = {
  Sun: '#f59e0b',
  Moon: '#94a3b8',
  Mars: '#dc2626',
  Mercury: '#16a34a',
  Jupiter: '#ca8a04',
  Venus: '#ec4899',
  Saturn: '#475569',
  Rahu: '#7c3aed',
  Ketu: '#9a3412',
};

const SIZE = 360;
const C = SIZE / 2;
const R_OUTER = 170;
const R_SIGN_IN = 140;
const R_TRANSIT = 118;
const R_NATAL = 80;

/** Zodiac wheel: Aries starts at the left (9 o'clock), signs run anticlockwise (classical chart wheel). */
function polar(longitude: number, radius: number, ascLongitude: number) {
  const angle = ((180 - (longitude - ascLongitude)) * Math.PI) / 180;
  return { x: C + radius * Math.cos(angle), y: C - radius * Math.sin(angle) };
}

/** Spread planets that sit within a few degrees of each other so labels don't overlap. */
function spread(items: Array<{ id: NineGrahaId; longitude: number }>) {
  const sorted = [...items].sort((a, b) => a.longitude - b.longitude);
  const out = new Map<NineGrahaId, number>();
  let lastLon = -999;
  let stack = 0;
  for (const it of sorted) {
    stack = it.longitude - lastLon < 7 ? stack + 1 : 0;
    out.set(it.id, stack);
    lastLon = it.longitude;
  }
  return out;
}

interface Props {
  natalChart: ChartData;
  transitChart: ChartData;
  lang: AppLanguage;
  dateLabel: string;
}

export const AnimatedTransitWheel: React.FC<Props> = ({ natalChart, transitChart, lang, dateLabel }) => {
  // Fixed-lagna wheel: natal Lagna sits at the left, so transits visibly sweep around natal houses.
  const asc = natalChart.ascendant.longitude;

  const transit = NINE_GRAHAS.map((id) => {
    const p = transitChart.planets.find((x) => x.id === id);
    return p ? { id, longitude: p.longitude, retro: p.isRetrograde } : null;
  }).filter((x): x is { id: NineGrahaId; longitude: number; retro: boolean } => x !== null);

  const natal = NINE_GRAHAS.map((id) => {
    const p = natalChart.planets.find((x) => x.id === id);
    return p ? { id, longitude: p.longitude } : null;
  }).filter((x): x is { id: NineGrahaId; longitude: number } => x !== null);

  const tStack = spread(transit);
  const nStack = spread(natal);

  return (
    <div className="av-transit-wheel-wrap">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="av-transit-wheel" role="img" aria-label={`Transit wheel ${dateLabel}`}>
        <circle cx={C} cy={C} r={R_OUTER} className="atw-ring" />
        <circle cx={C} cy={C} r={R_SIGN_IN} className="atw-ring" />
        <circle cx={C} cy={C} r={R_NATAL - 22} className="atw-ring atw-ring-faint" />

        {SIGNS.map((s) => {
          const a = polar(s.index * 30, R_OUTER, asc);
          const b = polar(s.index * 30, R_SIGN_IN, asc);
          const mid = polar(s.index * 30 + 15, (R_OUTER + R_SIGN_IN) / 2, asc);
          const isLagna = s.index === natalChart.ascendant.signIndex;
          return (
            <g key={s.index}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="atw-ring" />
              <text x={mid.x} y={mid.y} className={`atw-sign ${isLagna ? 'is-lagna' : ''}`} textAnchor="middle" dominantBaseline="central">
                {s.short}
              </text>
            </g>
          );
        })}

        {/* Natal planets (static inner ring) */}
        {natal.map((p) => {
          const pt = polar(p.longitude, R_NATAL - (nStack.get(p.id) ?? 0) * 11, asc);
          return (
            <g key={`n-${p.id}`}>
              <circle cx={pt.x} cy={pt.y} r={8} fill="none" stroke={PLANET_COLORS[p.id]} strokeWidth={1.2} strokeDasharray="2 2" />
              <text x={pt.x} y={pt.y} className="atw-label atw-label-natal" textAnchor="middle" dominantBaseline="central">
                {trPlanetShort(p.id, lang).slice(0, 2)}
              </text>
            </g>
          );
        })}

        {/* Transit planets — CSS-transitioned so they glide as the date advances */}
        {transit.map((p) => {
          const pt = polar(p.longitude, R_TRANSIT - (tStack.get(p.id) ?? 0) * 12, asc);
          return (
            <g key={`t-${p.id}`} className="atw-planet" style={{ transform: `translate(${pt.x}px, ${pt.y}px)` }}>
              <circle r={10} fill={PLANET_COLORS[p.id]} fillOpacity={0.92} />
              <text className="atw-label" textAnchor="middle" dominantBaseline="central">
                {trPlanetShort(p.id, lang).slice(0, 2)}
                {p.retro && p.id !== 'Rahu' && p.id !== 'Ketu' ? 'ʀ' : ''}
              </text>
            </g>
          );
        })}

        <text x={C} y={C - 6} className="atw-center-title" textAnchor="middle">{lang === 'hi' ? 'गोचर' : 'Gochar'}</text>
        <text x={C} y={C + 10} className="atw-center-date" textAnchor="middle">{dateLabel}</text>
      </svg>
      <div className="av-transit-wheel-legend">
        <span><i className="atw-dot" /> {lang === 'hi' ? 'गोचर (बाहरी)' : 'Transit (outer, moving)'}</span>
        <span><i className="atw-dot atw-dot-natal" /> {lang === 'hi' ? 'जन्म (आंतरिक)' : 'Natal (inner, fixed)'}</span>
      </div>
    </div>
  );
};
