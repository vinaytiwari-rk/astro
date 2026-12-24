import React, { useMemo, useState } from 'react';
import { PADA_32_DATA } from './astroVastuEngine';

export interface Pada81Cell {
  row: number; // 0..8 (0 = North edge, 8 = South edge)
  col: number; // 0..8 (0 = West edge, 8 = East edge)
  padaNumber: number; // 1..81
  ring: 'Brahmasthan' | 'Inner Devata' | 'Outer 32 Pada';
  code: string;
  deity: string;
  direction: string;
  verdict: 'auspicious' | 'neutral' | 'caution';
  descriptionEn: string;
  descriptionHi: string;
}

const INNER_DEVATAS: Record<string, { deity: string; descEn: string; descHi: string }> = {
  '2,3': { deity: 'Bhudhara', descEn: 'North inner stability & earth support.', descHi: 'उत्तर आंतरिक स्थिरता व भूमि बल।' },
  '2,4': { deity: 'Bhudhara', descEn: 'North inner stability & growth.', descHi: 'उत्तर आंतरिक स्थिरता व वृद्धि।' },
  '2,5': { deity: 'Apavatsa / Apa', descEn: 'NE inner purity & flow.', descHi: 'ईशान आंतरिक पवित्रता व प्रवाह।' },
  '3,6': { deity: 'Aryama', descEn: 'East inner social harmony & alliances.', descHi: 'पूर्व आंतरिक सामाजिक सामंजस्य।' },
  '4,6': { deity: 'Aryama', descEn: 'East inner vitality & noble conduct.', descHi: 'पूर्व आंतरिक तेज व सदाचार।' },
  '5,6': { deity: 'Savita', descEn: 'SE inner creative spark.', descHi: 'आग्नेय आंतरिक रचनात्मक ऊर्जा।' },
  '6,5': { deity: 'Vivasvan', descEn: 'South inner vigor & digestion.', descHi: 'दक्षिण आंतरिक ऊर्जा।' },
  '6,4': { deity: 'Vivasvan', descEn: 'South inner discipline.', descHi: 'दक्षिण आंतरिक अनुशासन।' },
  '6,3': { deity: 'Indra / Jaya', descEn: 'SW inner structural strength.', descHi: 'नैऋत्य आंतरिक बल।' },
  '5,2': { deity: 'Mitra', descEn: 'West inner friendships & gains.', descHi: 'पश्चिम आंतरिक सहयोग व लाभ।' },
  '4,2': { deity: 'Mitra', descEn: 'West inner steady effort.', descHi: 'पश्चिम आंतरिक निरंतरता।' },
  '3,2': { deity: 'Rudra / Rajayakshma', descEn: 'NW inner movement & cleansing.', descHi: 'वायव्य आंतरिक गतिशीलता।' },
};

function outerPadaForCell(row: number, col: number): { wall: 'North' | 'East' | 'South' | 'West'; idx: number } | null {
  // 9x9 perimeter mapped clockwise from NW/North:
  // North edge (row === 0, cols 1..8 -> N1..N8)
  if (row === 0 && col >= 1 && col <= 8) return { wall: 'North', idx: col };
  // East edge (col === 8, rows 1..8 -> E1..E8)
  if (col === 8 && row >= 1 && row <= 8) return { wall: 'East', idx: row };
  // South edge (row === 8, cols 7..0 -> S1..S8)
  if (row === 8 && col >= 0 && col <= 7) return { wall: 'South', idx: 8 - col };
  // West edge (col === 0, rows 7..0 -> W1..W8)
  if (col === 0 && row >= 0 && row <= 7) return { wall: 'West', idx: 8 - row };
  return null;
}

export function build81PadaGrid(): Pada81Cell[] {
  const cells: Pada81Cell[] = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const padaNumber = row * 9 + col + 1;
      const outer = outerPadaForCell(row, col);
      if (outer) {
        const info = PADA_32_DATA[outer.wall][outer.idx - 1];
        cells.push({
          row,
          col,
          padaNumber,
          ring: 'Outer 32 Pada',
          code: `${outer.wall[0]}${outer.idx}`,
          deity: info?.deity ?? `${outer.wall} ${outer.idx}`,
          direction: outer.wall,
          verdict: info?.verdict === 'Avoid' ? 'caution' : info?.verdict === 'Auspicious' ? 'auspicious' : 'neutral',
          descriptionEn: info?.en ?? `${outer.wall} perimeter pada ${outer.idx}.`,
          descriptionHi: info?.hi ?? `${outer.wall} परिधि पद ${outer.idx}।`,
        });
      } else if (row >= 3 && row <= 5 && col >= 3 && col <= 5) {
        cells.push({
          row,
          col,
          padaNumber,
          ring: 'Brahmasthan',
          code: `B(${row - 2},${col - 2})`,
          deity: 'Brahma',
          direction: 'Centre',
          verdict: 'auspicious',
          descriptionEn: 'Brahmasthan (Central 3×3): Keep open, light, and free from pillars/toilets/heavy load.',
          descriptionHi: 'ब्रह्मस्थान (केंद्रीय 3×3): इसे खुला, हल्का व स्तंभ/शौचालय-रहित रखें।',
        });
      } else {
        const key = `${row},${col}`;
        const inner = INNER_DEVATAS[key];
        cells.push({
          row,
          col,
          padaNumber,
          ring: 'Inner Devata',
          code: `I(${row + 1},${col + 1})`,
          deity: inner?.deity ?? 'Antarika Devata',
          direction: row < 3 ? 'North-Inner' : row > 5 ? 'South-Inner' : col < 3 ? 'West-Inner' : 'East-Inner',
          verdict: 'neutral',
          descriptionEn: inner?.descEn ?? 'Inner Parama-Shayika transition zone supporting household balance.',
          descriptionHi: inner?.descHi ?? 'आंतरिक परमशायिका मंडल क्षेत्र जो गृह संतुलन में सहायक है।',
        });
      }
    }
  }
  return cells;
}

export const VastuPurushaMandala81: React.FC<{ isHi: boolean }> = ({ isHi }) => {
  const grid = useMemo(() => build81PadaGrid(), []);
  const [selected, setSelected] = useState<Pada81Cell>(() => grid.find((c) => c.padaNumber === 41) ?? grid[0]);

  const bgFor = (cell: Pada81Cell, isSel: boolean) => {
    if (isSel) return '#fef08a';
    if (cell.ring === 'Brahmasthan') return '#fef3c7';
    if (cell.verdict === 'auspicious') return '#dcfce7';
    if (cell.verdict === 'caution') return '#fee2e2';
    return '#fffbeb';
  };

  return (
    <section className="av-medini-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        <h3 style={{ margin: 0 }}>
          {isHi ? 'इंटरैक्टिव 9×9 (81-पद) वास्तु पुरुष मंडल' : 'Interactive 9×9 (81-Pada Paramashayika) Vastu Purusha Mandala'}
        </h3>
        <span className="av-medini-pill" style={{ fontSize: 11 }}>
          {isHi ? 'परमशायिका परंपरा (N ऊपर)' : 'Paramashayika Convention (North Top)'}
        </span>
      </div>

      <div
        role="grid"
        aria-label="81-Pada Vastu Purusha Mandala"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(9, minmax(0, 1fr))',
          gap: 2,
          maxWidth: 420,
          margin: '0 auto',
          border: '2px solid #b45309',
          borderRadius: 8,
          padding: 4,
          background: '#fff7ed',
        }}
      >
        {grid.map((cell) => {
          const isSel = selected.padaNumber === cell.padaNumber;
          return (
            <button
              key={cell.padaNumber}
              type="button"
              onClick={() => setSelected(cell)}
              title={`${cell.code} · ${cell.deity} (R${cell.row + 1},C${cell.col + 1})`}
              style={{
                aspectRatio: '1 / 1',
                minHeight: 30,
                padding: 1,
                border: isSel ? '2px solid #9a3412' : '1px solid #fed7aa',
                borderRadius: 4,
                background: bgFor(cell, isSel),
                color: '#78350f',
                fontSize: 9,
                fontWeight: cell.ring === 'Brahmasthan' ? 800 : 600,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1.05,
                overflow: 'hidden',
              }}
            >
              <span>{cell.code}</span>
            </button>
          );
        })}
      </div>

      <div className="av-medini-info-box" style={{ marginTop: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 12.5 }}>
          <strong>
            {selected.code} — {selected.deity} ({selected.ring})
          </strong>
          <span className="av-medini-muted">
            Row {selected.row + 1}, Col {selected.col + 1} · {selected.direction}
          </span>
        </div>
        <p style={{ margin: '5px 0 0', fontSize: 12 }}>
          {isHi ? selected.descriptionHi : selected.descriptionEn}
        </p>
      </div>
    </section>
  );
};
