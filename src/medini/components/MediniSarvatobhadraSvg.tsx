import React from 'react';
import { SBC_28_NAKSHATRAS, siderealLonToSbc28Index, type SbcVedhaHit } from '../classical/sarvatobhadraEngine';
import type { MediniPlanetaryBody } from '../astronomy/mediniCalculationEngine';

interface MediniSarvatobhadraSvgProps {
  planets: ReadonlyArray<MediniPlanetaryBody>;
  hits: ReadonlyArray<SbcVedhaHit>;
  isHi: boolean;
}

const PLANET_SHORT: Record<string, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
};

const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

// 28 perimeter cells around a 9x9 Sarvatobhadra Chakra (corners are vowels/directions, 7 middle cells per side = 28 Nakshatras)
const PERIMETER_COORDS: ReadonlyArray<[number, number]> = [
  // Top row (left -> right, col 1..7, row 0) -> indices 0..6
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
  // Right col (top -> bottom, row 1..7, col 8) -> indices 7..13
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8], [7, 8],
  // Bottom row (right -> left, col 7..1, row 8) -> indices 14..20
  [8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],
  // Left col (bottom -> top, row 7..1, col 0) -> indices 21..27
  [7, 0], [6, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0],
];

export const MediniSarvatobhadraSvg: React.FC<MediniSarvatobhadraSvgProps> = ({ planets, hits, isHi }) => {
  const planetsByNakIdx = new Map<number, string[]>();
  for (const p of planets) {
    const short = PLANET_SHORT[p.id];
    if (!short) continue;
    const idx = siderealLonToSbc28Index(p.siderealLongitude);
    const list = planetsByNakIdx.get(idx) || [];
    list.push(p.isRetrograde ? `${short}(R)` : short);
    planetsByNakIdx.set(idx, list);
  }

  const stressedNames = new Set(hits.filter((h) => h.impact === 'stress').map((h) => h.transitNakshatra));
  const cellSize = 48;
  const size = cellSize * 9;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        style={{ width: '100%', maxWidth: 440, height: 'auto', display: 'block', margin: '0 auto', background: 'var(--bg-card, #fff)', borderRadius: 10 }}
        aria-label="Sarvatobhadra Chakra 9x9 Grid"
      >
        {/* 9x9 Grid background */}
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 9 }).map((__, c) => {
            const isCorner = (r === 0 || r === 8) && (c === 0 || c === 8);
            const isCenter = r === 4 && c === 4;
            const isInner = r >= 1 && r <= 7 && c >= 1 && c <= 7;
            const fill = isCenter
              ? 'rgba(15, 118, 110, 0.16)'
              : isCorner
                ? 'rgba(197, 155, 39, 0.12)'
                : isInner
                  ? 'rgba(148, 163, 184, 0.06)'
                  : 'transparent';
            return (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize}
                height={cellSize}
                fill={fill}
                stroke="var(--border, #cbd5e1)"
                strokeWidth={1}
              />
            );
          })
        )}

        {/* Center label */}
        <text x={4.5 * cellSize} y={4.35 * cellSize} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0f766e">
          {isHi ? 'सर्वतोभद्र' : 'SBC 9×9'}
        </text>
        <text x={4.5 * cellSize} y={4.7 * cellSize} textAnchor="middle" fontSize={8.5} fill="var(--text-muted, #64748b)">
          {isHi ? '28 नक्षत्र' : '28 Nakshatra'}
        </text>

        {/* Inner directional / Tithi / Vara markers */}
        <text x={4.5 * cellSize} y={1.55 * cellSize} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--text-muted, #64748b)">
          {isHi ? 'उत्तर / ईशान' : 'NORTH / NE'}
        </text>
        <text x={4.5 * cellSize} y={7.55 * cellSize} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--text-muted, #64748b)">
          {isHi ? 'दक्षिण / नैऋत्य' : 'SOUTH / SW'}
        </text>
        <text x={7.4 * cellSize} y={4.55 * cellSize} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--text-muted, #64748b)">
          {isHi ? 'पूर्व' : 'EAST'}
        </text>
        <text x={1.6 * cellSize} y={4.55 * cellSize} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--text-muted, #64748b)">
          {isHi ? 'पश्चिम' : 'WEST'}
        </text>

        {/* 28 Nakshatra Cells with Live Planets */}
        {PERIMETER_COORDS.map(([r, c], idx) => {
          const nak = SBC_28_NAKSHATRAS[idx];
          const occ = planetsByNakIdx.get(idx) || [];
          const hasMalefic = occ.some((tag) => {
            const code = tag.slice(0, 2);
            return ['Sa', 'Ma', 'Ra', 'Ke', 'Su'].includes(code);
          });
          const isStressed = stressedNames.has(nak.nameEn);
          const x = c * cellSize;
          const y = r * cellSize;

          return (
            <g key={nak.nameEn}>
              {(occ.length > 0 || isStressed) && (
                <rect
                  x={x + 1}
                  y={y + 1}
                  width={cellSize - 2}
                  height={cellSize - 2}
                  fill={hasMalefic ? 'rgba(220, 38, 38, 0.14)' : 'rgba(15, 118, 110, 0.14)'}
                />
              )}
              <text
                x={x + cellSize / 2}
                y={y + 15}
                textAnchor="middle"
                fontSize={7.8}
                fontWeight={700}
                fill="var(--text, #0f172a)"
              >
                {(isHi ? nak.nameHi : nak.nameEn).slice(0, 8)}
              </text>
              {occ.length > 0 && (
                <text
                  x={x + cellSize / 2}
                  y={y + 33}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={800}
                  fill={hasMalefic ? '#b91c1c' : '#0f766e'}
                >
                  {occ.join(' ')}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
