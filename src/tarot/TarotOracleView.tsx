import React, { useMemo, useState } from 'react';
import { Eye, Layers, RefreshCw, Sparkles, Star } from 'lucide-react';
import type { ChartData } from '../astro/types';
import { TAROT_DECK_78, type TarotCardSpec, type TarotSuit } from './tarotDeckCatalog';
import {
  analyzeTarotSpread,
  drawTarotSpread,
  TAROT_SPREADS,
  type DrawnTarotCard,
  type TarotSpreadId,
} from './tarotReadingEngine';

export interface TarotOracleViewProps {
  chart?: ChartData | null;
  lang: string;
}

const SUIT_COLORS: Record<TarotSuit, string> = {
  major: '#7c3aed',
  wands: '#ea580c',
  cups: '#0284c7',
  swords: '#475569',
  pentacles: '#16a34a',
};

export const TarotOracleView: React.FC<TarotOracleViewProps> = ({ chart, lang }) => {
  const isHi = lang === 'hi';
  const [spreadId, setSpreadId] = useState<TarotSpreadId>('three_card');
  const [question, setQuestion] = useState<string>('');
  const [allowReversed, setAllowReversed] = useState<boolean>(true);
  const [drawnCards, setDrawnCards] = useState<DrawnTarotCard[]>(() =>
    drawTarotSpread('three_card', true),
  );
  const [viewMode, setViewMode] = useState<'reading' | 'deck'>('reading');
  const [suitFilter, setSuitFilter] = useState<'all' | TarotSuit>('all');
  const [deckSearch, setDeckSearch] = useState<string>('');

  const handleDraw = (nextSpreadId: TarotSpreadId = spreadId) => {
    setDrawnCards(drawTarotSpread(nextSpreadId, allowReversed));
    setViewMode('reading');
  };

  const analysis = useMemo(
    () => analyzeTarotSpread(drawnCards, chart),
    [drawnCards, chart],
  );

  const filteredDeck = useMemo(() => {
    const q = deckSearch.trim().toLowerCase();
    return TAROT_DECK_78.filter(
      (c) =>
        (suitFilter === 'all' || c.suit === suitFilter) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.nameHi.toLowerCase().includes(q) ||
          c.astrology.toLowerCase().includes(q) ||
          c.keywords.some((k) => k.toLowerCase().includes(q))),
    );
  }, [suitFilter, deckSearch]);

  const handleInspectSingleCard = (card: TarotCardSpec) => {
    setSpreadId('daily_one');
    setDrawnCards([
      {
        positionIndex: 0,
        positionEn: 'Selected Card Reading',
        positionHi: 'चयनित कार्ड फल',
        card,
        reversed: false,
      },
    ]);
    setViewMode('reading');
  };

  return (
    <div className="av-medini-stack" style={{ padding: '12px 16px', maxWidth: 1240, margin: '0 auto' }}>
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} />
              <span>{isHi ? 'एस्ट्रो-टैरो कार्ड ऑरेकल (78 कार्ड्स व कुंडली समन्वय)' : 'Astro-Tarot Oracle (78-Card Deck & Kundli Resonance)'}</span>
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? 'मेजर व माइनर आर्काना, उल्टे/सीधे फल, तत्व संतुलन, हाँ/नहीं निर्णय और जन्म कुंडली ग्रह समन्वय सहित।'
                : 'Complete 78-card Tarot reading engine with Major & Minor Arcana, Upright/Reversed interpretations, Yes/No synthesis & Birth Chart resonance.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={viewMode === 'reading' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setViewMode('reading')}
            >
              <Star size={13} /> {isHi ? 'टैरो रीडिंग' : 'Live Reading'}
            </button>
            <button
              type="button"
              className={viewMode === 'deck' ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setViewMode('deck')}
            >
              <Layers size={13} /> {isHi ? 'सभी 78 कार्ड देखें' : 'Browse 78-Card Deck'}
            </button>
          </div>
        </div>

        {/* Spread Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12, alignItems: 'center' }}>
          <select
            aria-label={isHi ? 'स्प्रेड चुनें' : 'Select Spread'}
            className="av-medini-input"
            value={spreadId}
            onChange={(e) => {
              const next = e.target.value as TarotSpreadId;
              setSpreadId(next);
              handleDraw(next);
            }}
          >
            {TAROT_SPREADS.map((s) => (
              <option key={s.id} value={s.id}>
                {isHi ? s.nameHi : s.nameEn}
              </option>
            ))}
          </select>

          <input
            type="text"
            className="av-medini-input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder={isHi ? 'अपना प्रश्न या विषय लिखें (वैकल्पिक)...' : 'Focus question (career, love, decision, timing)...'}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <input
              type="checkbox"
              checked={allowReversed}
              onChange={(e) => setAllowReversed(e.target.checked)}
            />
            <span>{isHi ? 'उल्टे कार्ड (Reversed) शामिल करें' : 'Allow Reversed Cards'}</span>
          </label>

          <button type="button" className="av-medini-btn-primary" onClick={() => handleDraw()}>
            <RefreshCw size={14} /> {isHi ? 'कार्ड फेंटें व निकालें' : 'Shuffle & Draw'}
          </button>
        </div>
      </section>

      {viewMode === 'reading' ? (
        <>
          {/* Drawn Cards Grid */}
          <div className="av-medini-status-grid">
            {drawnCards.map((d) => {
              const color = SUIT_COLORS[d.card.suit];
              return (
                <article
                  key={`${d.positionIndex}-${d.card.id}`}
                  className="av-medini-card av-tarot-card-flip"
                  style={{
                    margin: 0,
                    borderTop: `4px solid ${color}`,
                    display: 'grid',
                    gap: 6,
                    animationDelay: `${d.positionIndex * 75}ms`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color }}>
                      {isHi ? d.positionHi : d.positionEn}
                    </span>
                    <span
                      className="av-medini-pill"
                      style={{
                        fontSize: 10.5,
                        background: d.reversed ? 'rgba(220, 38, 38, 0.14)' : 'rgba(22, 163, 74, 0.14)',
                        color: d.reversed ? '#dc2626' : '#15803d',
                      }}
                    >
                      {d.reversed ? (isHi ? 'उल्टा (Reversed)' : 'Reversed') : (isHi ? 'सीधा (Upright)' : 'Upright')}
                    </span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: 16 }}>
                    {isHi ? d.card.nameHi : d.card.name}
                  </h3>
                  <div className="av-medini-muted" style={{ fontSize: 11.5 }}>
                    {d.card.element} · {d.card.astrology} · Yes/No: <strong>{d.card.yesNo}</strong> · {d.card.timing}
                  </div>
                  <p style={{ margin: '4px 0', fontSize: 12.5 }}>
                    {d.reversed
                      ? isHi ? d.card.reversedHi : d.card.reversedEn
                      : isHi ? d.card.uprightHi : d.card.uprightEn}
                  </p>
                  <div style={{ fontSize: 11.5, padding: '6px 8px', borderRadius: 6, background: 'rgba(59, 130, 246, 0.08)' }}>
                    <strong>{isHi ? 'उपाय:' : 'Remedy:'}</strong> {isHi ? d.card.remedyHi : d.card.remedyEn}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Spread Synthesis & Kundli Resonance */}
          <section className="av-medini-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ margin: 0 }}>
                {isHi ? 'टैरो निष्कर्ष व कुंडली समन्वय' : 'Spread Synthesis & Astro-Tarot Kundli Resonance'}
              </h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="av-medini-pill">
                  {isHi ? `प्रमुख तत्व: ${analysis.dominantElement}` : `Dominant Element: ${analysis.dominantElement}`}
                </span>
                <span
                  className="av-medini-pill"
                  style={{
                    background: analysis.yesNoVerdict === 'Yes' ? '#16a34a' : analysis.yesNoVerdict === 'No' ? '#dc2626' : '#d97706',
                    color: '#fff',
                  }}
                >
                  Yes/No: {analysis.yesNoVerdict}
                </span>
              </div>
            </div>

            {question.trim() && (
              <p style={{ margin: '8px 0 4px', fontSize: 12.5 }}>
                <strong>{isHi ? 'प्रश्न:' : 'Question:'}</strong> {question}
              </p>
            )}
            <p style={{ margin: '6px 0', fontSize: 12.5 }}>{isHi ? analysis.karmicWeightHi : analysis.karmicWeightEn}</p>
            <p style={{ margin: '6px 0', fontSize: 12.5 }}>{isHi ? analysis.overallAdviceHi : analysis.overallAdviceEn}</p>

            {analysis.astroResonanceEn.length > 0 && (
              <div className="av-medini-info-box" style={{ marginTop: 8 }}>
                <strong>
                  {isHi
                    ? `जन्म कुंडली ग्रह संरेखण (${chart?.input?.name || 'Native'})`
                    : `Birth Chart Planetary Resonance (${chart?.input?.name || 'Native'})`}
                </strong>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12 }}>
                  {(isHi ? analysis.astroResonanceHi : analysis.astroResonanceEn).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="av-medini-card">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {(['all', 'major', 'wands', 'cups', 'swords', 'pentacles'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={suitFilter === s ? 'av-medini-btn-primary' : 'av-medini-pill'}
                onClick={() => setSuitFilter(s)}
              >
                {s === 'all' ? 'All (78)' : s === 'major' ? 'Major Arcana (22)' : `${s.toUpperCase()} (14)`}
              </button>
            ))}
            <input
              type="text"
              className="av-medini-input"
              placeholder={isHi ? 'कार्ड या ग्रह खोजें...' : 'Search card, sign, planet...'}
              value={deckSearch}
              onChange={(e) => setDeckSearch(e.target.value)}
            />
          </div>

          <div className="av-medini-status-grid">
            {filteredDeck.map((c) => (
              <div key={c.id} className="av-medini-info-box" style={{ borderLeft: `3px solid ${SUIT_COLORS[c.suit]}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong>{isHi ? c.nameHi : c.name}</strong>
                  <button type="button" className="av-medini-pill" style={{ fontSize: 11 }} onClick={() => handleInspectSingleCard(c)}>
                    <Eye size={11} /> {isHi ? 'चुनें' : 'Draw'}
                  </button>
                </div>
                <div className="av-medini-muted" style={{ fontSize: 11 }}>{c.element} · {c.astrology} · Yes/No: {c.yesNo}</div>
                <p style={{ margin: '4px 0 0', fontSize: 12 }}>{isHi ? c.uprightHi : c.uprightEn}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
