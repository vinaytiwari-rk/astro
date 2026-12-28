import React, { useMemo, useState } from 'react';
import { computeBnnFullProgression } from '../../astro/pdfGapEngines';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';

interface BnnProgressionSectionProps {
  chart: ChartData;
}

export const BnnProgressionSection: React.FC<BnnProgressionSectionProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [cycleFilter, setCycleFilter] = useState<number>(0); // 0 = all (0-84)
  const [activeSub, setActiveSub] = useState<'age' | 'sequence' | 'nakshatra'>('age');

  const [currentYear] = useState<number>(() => new Date().getUTCFullYear());
  const data = useMemo(() => computeBnnFullProgression(chart), [chart]);
  const birthYear = data.birthYear;
  const currentAge = Math.max(0, Math.min(84, currentYear - birthYear));

  const filteredAgeRows = useMemo(
    () =>
      cycleFilter === 0
        ? data.ageRows
        : data.ageRows.filter((r) => r.cycleNumber === cycleFilter),
    [data.ageRows, cycleFilter],
  );

  return (
    <section className="panel" style={{ marginTop: 14 }}>
      <div className="panel-header" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h3>
            {isHi
              ? 'भृगु-नंदी नाड़ी: आयु प्रगति (0–84), ग्रह अनुक्रम एवं नक्षत्र प्रगति'
              : 'Bhrigu-Nandi Nadi: Age Progression (0–84), Sequence & Nakshatra (+1/+3/+9)'}
          </h3>
          <p className="muted small-text">
            {isHi
              ? 'गुरु 1 राशि प्रति वर्ष के अनुसार 0–84 वर्ष की प्रगति, राश्यंशानुसार ग्रह अनुक्रम और +1/+3/+9 त्रिकोण नक्षत्र संपर्क।'
              : 'Jupiter 1 sign/year progression across ages 0–84, sidereal planetary sequence, and +1/+3/+9 trinal nakshatra links.'}
          </p>
        </div>
        <div className="subtab-bar">
          <button
            type="button"
            className={`subtab-btn ${activeSub === 'age' ? 'is-active' : ''}`}
            onClick={() => setActiveSub('age')}
          >
            {isHi ? 'आयु तालिका (0–84)' : 'Ages 0–84 Table'}
          </button>
          <button
            type="button"
            className={`subtab-btn ${activeSub === 'sequence' ? 'is-active' : ''}`}
            onClick={() => setActiveSub('sequence')}
          >
            {isHi ? 'ग्रह अनुक्रम' : 'Planetary Sequence'}
          </button>
          <button
            type="button"
            className={`subtab-btn ${activeSub === 'nakshatra' ? 'is-active' : ''}`}
            onClick={() => setActiveSub('nakshatra')}
          >
            {isHi ? 'नक्षत्र (+1/+3/+9)' : 'Nakshatra (+1/+3/+9)'}
          </button>
        </div>
      </div>

      {activeSub === 'age' && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            <button
              type="button"
              className={`chip-btn ${cycleFilter === 0 ? 'is-active' : ''}`}
              onClick={() => setCycleFilter(0)}
            >
              {isHi ? 'सभी (0–84)' : 'All (0–84)'}
            </button>
            {[1, 2, 3, 4, 5, 6, 7].map((c) => {
              const startA = (c - 1) * 12;
              const endA = Math.min(84, c * 12 - (c < 7 ? 1 : 0));
              return (
                <button
                  key={c}
                  type="button"
                  className={`chip-btn ${cycleFilter === c ? 'is-active' : ''}`}
                  onClick={() => setCycleFilter(c)}
                >
                  {isHi ? `चक्र ${c} (${startA}–${endA})` : `C${c} (${startA}–${endA})`}
                </button>
              );
            })}
          </div>
          <div className="table-scroll" style={{ maxHeight: 420, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isHi ? 'आयु' : 'Age'}</th>
                  <th>{isHi ? 'वर्ष' : 'Year'}</th>
                  <th>{isHi ? 'प्रगत गुरु राशि' : 'Prog. Jupiter Sign'}</th>
                  <th>{isHi ? 'लग्न से भाव' : 'H from Lagna'}</th>
                  <th>{isHi ? 'युति / त्रिकोण' : 'Conjunct / Trine'}</th>
                  <th>{isHi ? 'मुख्य विषय' : 'Activation Theme'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAgeRows.map((row) => {
                  const isNow = row.age === currentAge;
                  return (
                    <tr
                      key={row.age}
                      style={isNow ? { background: 'rgba(217, 119, 6, 0.14)', fontWeight: 600 } : undefined}
                    >
                      <td className="mono">{row.age}{isNow ? (isHi ? ' •' : ' ★') : ''}</td>
                      <td className="mono">{row.year}</td>
                      <td>{isHi ? row.jupiterSignHi : row.jupiterSignEn}</td>
                      <td className="mono">H{row.houseFromLagna}</td>
                      <td className="small-cell">
                        {row.conjunctPlanets.length > 0 && (
                          <span className="tag tag-varg" style={{ marginRight: 4 }}>
                            {row.conjunctPlanets.map((p) => trPlanet(p, lang)).join(', ')}
                          </span>
                        )}
                        {row.trinalPlanets.length > 0 && (
                          <span className="tag">
                            5/9: {row.trinalPlanets.map((p) => trPlanet(p, lang)).join(', ')}
                          </span>
                        )}
                        {row.conjunctPlanets.length === 0 && row.trinalPlanets.length === 0 && '—'}
                      </td>
                      <td className="small-cell">{isHi ? row.themeHi : row.themeEn}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeSub === 'sequence' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {data.planetarySequence.map((item, idx) => (
              <React.Fragment key={item.planet}>
                <div
                  style={{
                    border: '1px solid var(--border, #e5d6bd)',
                    borderRadius: 10,
                    padding: '8px 10px',
                    background: 'var(--surface-2, #fffaf0)',
                    minWidth: 112,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {item.order}. {trPlanet(item.planet, lang)}
                    {item.isRetrograde ? ' (R)' : ''}
                  </div>
                  <div className="muted" style={{ fontSize: 11.5 }}>
                    {isHi ? item.signHi : item.signName} · {item.degreeInSign.toFixed(1)}°
                  </div>
                  <div style={{ fontSize: 11, color: '#9a5b13' }}>
                    {isHi ? item.directionHi : item.directionEn}
                  </div>
                </div>
                {idx < data.planetarySequence.length - 1 && (
                  <span className="mono muted" style={{ fontSize: 11 }}>
                    → {item.distanceToNextDeg.toFixed(0)}°
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {activeSub === 'nakshatra' && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                <th>{isHi ? 'जन्म नक्षत्र' : 'Natal Nakshatra'}</th>
                <th>{isHi ? '+1 नक्षत्र (संपर्क)' : '+1 Nakshatra'}</th>
                <th>{isHi ? '+3 नक्षत्र (संपर्क)' : '+3 Nakshatra'}</th>
                <th>{isHi ? '+9 त्रिकोण नक्षत्र' : '+9 Trinal Nakshatra'}</th>
              </tr>
            </thead>
            <tbody>
              {data.nakshatraProgression.map((row) => (
                <tr key={row.planet}>
                  <td><strong>{trPlanet(row.planet, lang)}</strong></td>
                  <td>{isHi ? row.natalNakshatraHi : row.natalNakshatraEn}</td>
                  <td className="small-cell">
                    {isHi ? row.plus1Hi : row.plus1En}
                    {row.plus1Planets.length > 0 && (
                      <div className="tag tag-varg" style={{ marginTop: 2, display: 'inline-block' }}>
                        {row.plus1Planets.map((p) => trPlanet(p, lang)).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="small-cell">
                    {isHi ? row.plus3Hi : row.plus3En}
                    {row.plus3Planets.length > 0 && (
                      <div className="tag tag-varg" style={{ marginTop: 2, display: 'inline-block' }}>
                        {row.plus3Planets.map((p) => trPlanet(p, lang)).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="small-cell">
                    {isHi ? row.plus9Hi : row.plus9En}
                    {row.plus9Planets.length > 0 && (
                      <div className="tag tag-varg" style={{ marginTop: 2, display: 'inline-block' }}>
                        {row.plus9Planets.map((p) => trPlanet(p, lang)).join(', ')}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
