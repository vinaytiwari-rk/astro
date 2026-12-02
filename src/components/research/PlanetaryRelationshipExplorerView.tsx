import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  GitBranch,
  Layers,
  Printer,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { analyzeAllGrahaRelationships } from '../../astro/research/planetaryRelationshipEngine';
import type { ChartData, NineGrahaId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';
import { triggerAppPrint } from '../../utils/printHelper';

interface PlanetaryRelationshipExplorerViewProps {
  chart: ChartData;
  onNavigate: (view: string, sub?: string) => void;
}

export const PlanetaryRelationshipExplorerView: React.FC<
  PlanetaryRelationshipExplorerViewProps
> = ({ chart, onNavigate }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const profiles = useMemo(() => analyzeAllGrahaRelationships(chart), [chart]);
  const [selectedPlanet, setSelectedPlanet] = useState<NineGrahaId>('Jupiter');

  const active = useMemo(
    () => profiles.find((p) => p.planet === selectedPlanet) ?? profiles[0],
    [profiles, selectedPlanet]
  );

  if (!active) return null;

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Research Lab Top Header */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi
            ? 'फेज़ 1 · कोर ज्योतिष अनुसंधान केंद्र (Module 1)'
            : 'Phase 1 · Core Kundali Research Centre (Module 1)'}
        </div>
        <h1 className="oj-page-title">
          {isHi
            ? 'ग्रह संबंध एवं वर्ग तुलना अन्वेषक (Planetary Relationship Explorer)'
            : 'Planetary Relationship & Cross-Varga Explorer'}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'किसी भी ग्रह पर क्लिक करके उसकी डिस्पॉजिटर श्रृंखला (Dispositor Chain), युति-दृष्टि प्रभाव, फल बदलने की शर्तें तथा D1–D9–D10–D7–D12–D60 तुलनात्मक शक्ति देखें।'
            : 'Click any Graha to trace its Dispositor Chain, incoming aspects & conjunctions, outgoing house reach, conditional result modifiers, and cross-Varga dignity across D1, D9, D10, D7, D12, and D60.'}
        </p>

        <div className="oj-page-actions-bar">
          <div className="oj-btn-group">
            <button type="button" className="oj-varga-btn is-active">
              {isHi ? '1. ग्रह संबंध अन्वेषक' : '1. Relationship Explorer'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('event-intelligence')}
            >
              {isHi ? '2. संयुक्त घटना फलादेश' : '2. Combined Event Engine'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('timing-research-lab')}
            >
              {isHi ? '3. जीवन घटना शोध प्रयोगशाला' : '3. Life Events Lab'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('classical-library')}
            >
              {isHi ? '4. शास्त्रीय पुस्तकालय' : '4. Classical Library'}
            </button>
            <button
              type="button"
              className="oj-varga-btn"
              onClick={() => onNavigate('rule-testing-centre')}
            >
              {isHi ? '5. नियम परीक्षण केंद्र' : '5. Rule Testing'}
            </button>
          </div>
          <button
            type="button"
            className="oj-action-btn secondary"
            onClick={() => triggerAppPrint('AV Astro Vibe - Planetary Relationship Explorer')}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Interactive 9-Graha Selector */}
      <div className="oj-card" style={{ padding: '14px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase' }}>
          {isHi ? 'विश्लेषण के लिए किसी ग्रह का चयन करें:' : 'Select a Graha to inspect:'}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))',
            gap: '8px',
          }}
        >
          {profiles.map((prof) => {
            const isSel = prof.planet === active.planet;
            return (
              <button
                key={prof.planet}
                type="button"
                onClick={() => setSelectedPlanet(prof.planet)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: isSel ? '2px solid var(--accent)' : '1px solid var(--border)',
                  background: isSel ? 'rgba(217, 119, 6, 0.12)' : 'var(--bg-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                  <strong style={{ fontSize: '13.5px', color: 'var(--text)' }}>
                    {trPlanet(prof.planet, lang)}
                  </strong>
                  <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>
                    H{prof.body.rasiHouseNumber}
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  {trSign(prof.body.signIndex, lang)} · {prof.body.shortDms}
                </div>
                <div style={{ fontSize: '10.5px', marginTop: '3px', fontWeight: 600, color: prof.body.dignity === 'Debilitated' ? '#dc2626' : '#15803d' }}>
                  {prof.body.dignity}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Planet Hero Summary + Dispositor Chain */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '14px',
        }}
      >
        <div className="oj-card" style={{ borderLeft: '4px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px' }}>
                {trPlanet(active.planet, lang)} — {trSign(active.body.signIndex, lang)} ({active.body.shortDms})
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                {isHi ? 'नक्षत्र:' : 'Nakshatra:'} <strong>{active.body.nakshatraName}</strong> ({isHi ? 'पाद' : 'Pada'} {active.body.pada}) · {isHi ? 'भाव:' : 'House'} <strong>{active.body.houseNumber}</strong>
              </p>
            </div>
            <span className="signal-pill balanced">{active.functionalRole}</span>
          </div>

          <p style={{ margin: '10px 0', fontSize: '13px', lineHeight: 1.55, color: 'var(--text)' }}>
            {isHi ? active.functionalNoteHi : active.functionalNoteEn}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: '8px',
              padding: '10px',
              borderRadius: '8px',
              background: 'var(--bg-subtle)',
              fontSize: '12px',
            }}
          >
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px' }}>
                {isHi ? 'स्वामित्व भाव' : 'Rules Houses'}
              </span>
              <strong>{active.ruledHouses.length > 0 ? active.ruledHouses.map((h) => `H${h}`).join(', ') : (isHi ? 'छाया ग्रह' : 'Shadow Node')}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px' }}>
                {isHi ? 'षड्बल (Shadbala)' : 'Shadbala'}
              </span>
              <strong>
                {active.shadbalaRupas !== null ? `${active.shadbalaRupas.toFixed(2)} Rupas` : 'N/A'}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px' }}>
                {isHi ? 'विंशोपक (20)' : 'Vimshopaka (/20)'}
              </span>
              <strong>{active.vimshopakaScore.toFixed(1)}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '11px' }}>
                {isHi ? 'अवस्था' : 'Avastha'}
              </span>
              <strong>{active.body.avasta || active.body.dignity}</strong>
            </div>
          </div>
        </div>

        {/* Dispositor Chain Card */}
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitBranch size={16} style={{ color: 'var(--accent)' }} />
            <span>{isHi ? 'डिस्पॉजिटर श्रृंखला एवं निर्भरता (Dispositor Chain)' : 'Dispositor Chain & Dependency Anchor'}</span>
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
            <span className="badge badge-accent">{trPlanet(active.planet, lang)}</span>
            {active.dispositorChain.map((lord, idx) => (
              <React.Fragment key={`${lord}-${idx}`}>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                <button
                  type="button"
                  onClick={() => setSelectedPlanet(lord)}
                  className="btn btn-sm btn-secondary"
                  style={{ padding: '3px 9px', fontSize: '12px', fontWeight: 700 }}
                >
                  {trPlanet(lord, lang)}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
            <div>
              <strong style={{ color: 'var(--text)' }}>{isHi ? 'राशि स्वामी (Sign Dispositor):' : 'Sign Dispositor:'}</strong>{' '}
              {trPlanet(active.signDispositor, lang)}
            </div>
            <div>
              <strong style={{ color: 'var(--text)' }}>{isHi ? 'नक्षत्र स्वामी (Nakshatra Lord):' : 'Nakshatra Dispositor:'}</strong>{' '}
              {trPlanet(active.nakshatraDispositor, lang)}
            </div>
            <div>
              <strong style={{ color: 'var(--text)' }}>{isHi ? 'नवांश स्वामी (D9 Dispositor):' : 'D9 Navamsha Dispositor:'}</strong>{' '}
              {trPlanet(active.navamshaDispositor, lang)}
            </div>
            <div>
              <strong style={{ color: 'var(--text)' }}>{isHi ? 'अंतिम आधार (Final Anchor):' : 'Final Chain Anchor:'}</strong>{' '}
              {active.finalDispositor
                ? `${trPlanet(active.finalDispositor, lang)} (Self-Ruling Anchor)`
                : active.mutualReceptions.length > 0
                  ? `Parivartana Loop with ${active.mutualReceptions.map((g) => trPlanet(g, lang)).join(', ')}`
                  : isHi ? 'चक्रीय निर्भरता (Mutual Chain)' : 'Closed Cyclic Chain'}
            </div>
          </div>
        </div>
      </div>

      {/* Incoming Influences vs Outgoing Projection */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '14px',
        }}
      >
        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={16} style={{ color: '#2563eb' }} />
            <span>{isHi ? 'इस ग्रह को प्रभावित करने वाले ग्रह (Incoming)' : 'Influencing This Graha (Conjunction & Aspects)'}</span>
          </h3>
          <div style={{ fontSize: '12.5px', marginBottom: '8px' }}>
            <strong>{isHi ? 'युति (Same Sign / House):' : 'Conjunct (Yuti):'}</strong>{' '}
            {active.conjunctWith.length > 0
              ? active.conjunctWith.map((g) => trPlanet(g, lang)).join(', ')
              : isHi ? 'कोई ग्रह युति में नहीं' : 'No planetary conjunction'}
          </div>
          <div style={{ fontSize: '12.5px' }}>
            <strong>{isHi ? 'ग्रह दृष्टियां (Aspected By):' : 'Aspected By:'}</strong>
            {active.aspectedBy.length === 0 ? (
              <p className="muted" style={{ margin: '6px 0 0' }}>
                {isHi ? 'किसी अन्य ग्रह की दृष्टि नहीं' : 'No external Graha aspecting it directly'}
              </p>
            ) : (
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', lineHeight: 1.65 }}>
                {active.aspectedBy.map((asp, i) => (
                  <li key={`${asp.from}-${i}`}>
                    <strong>{trPlanet(asp.from, lang)}</strong> — {asp.type} (orb {asp.orbDeg.toFixed(1)}°)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="oj-card">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--accent)' }} />
            <span>{isHi ? 'यह ग्रह किन भावों और ग्रहों को प्रभावित करता है (Outgoing)' : 'Outgoing Impact (Houses & Planets Influenced)'}</span>
          </h3>
          <div style={{ fontSize: '12.5px', marginBottom: '8px' }}>
            <strong>{isHi ? 'दृष्ट भाव (Houses Aspected):' : 'Houses Aspected:'}</strong>{' '}
            {active.housesAspected.map((h) => `House ${h}`).join(' · ')}
          </div>
          <div style={{ fontSize: '12.5px' }}>
            <strong>{isHi ? 'इसकी दृष्टि किन ग्रहों/लग्न पर है:' : 'Aspects Cast On:'}</strong>
            {active.aspectsToPlanets.length === 0 ? (
              <p className="muted" style={{ margin: '6px 0 0' }}>
                {isHi ? 'दृष्ट भावों में कोई ग्रह स्थित नहीं (भाव फल प्रभावी)' : 'Casts clean aspect into empty target bhavas'}
              </p>
            ) : (
              <ul style={{ margin: '6px 0 0', paddingLeft: '18px', lineHeight: 1.65 }}>
                {active.aspectsToPlanets.map((asp, i) => (
                  <li key={`${asp.to}-${i}`}>
                    <strong>{asp.to === 'Asc' ? (isHi ? 'लग्न' : 'Ascendant') : trPlanet(asp.to, lang)}</strong> — {asp.type} ({asp.orbDeg.toFixed(1)}°)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* When Its Results Change (Conditional Fruit Modifiers) */}
      <div className="oj-card">
        <h3 style={{ margin: '0 0 10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={16} style={{ color: '#16a34a' }} />
          <span>{isHi ? 'इस ग्रह का फल किन परिस्थितियों में बदलता है?' : 'When Does This Planet’s Result Change?'}</span>
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '10px',
          }}
        >
          {active.resultModifiers.map((mod, idx) => (
            <div
              key={idx}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                borderLeft: `3px solid ${
                  mod.polarity === 'boost'
                    ? '#16a34a'
                    : mod.polarity === 'caution'
                      ? '#dc2626'
                      : '#d97706'
                }`,
              }}
            >
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {mod.polarity === 'caution' && <ShieldAlert size={13} style={{ color: '#dc2626' }} />}
                <span>{isHi ? mod.conditionHi : mod.conditionEn}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {isHi ? mod.effectHi : mod.effectEn}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Varga Comparison Table: D1, D9, D10, D7, D12, D60 */}
      <div className="oj-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={16} style={{ color: 'var(--accent)' }} />
            <span>{isHi ? 'प्रमुख वर्ग कुंडलियों में तुलनात्मक स्थिति (D1, D9, D10, D7, D12, D60)' : 'Cross-Varga Strength & Placement Comparison'}</span>
          </h3>
          <span className="badge badge-accent mono">
            {isHi ? `समग्र वर्ग स्थिरता: ${active.vargaConsistencyScore}/100` : `Cross-Varga Consistency: ${active.vargaConsistencyScore}/100`}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="oj-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>{isHi ? 'वर्ग कुंडली' : 'Varga Chart'}</th>
                <th>{isHi ? 'राशि' : 'Sign'}</th>
                <th>{isHi ? 'वर्ग भाव' : 'House from Varga Lagna'}</th>
                <th>{isHi ? 'बल / अवस्था' : 'Dignity'}</th>
                <th>{isHi ? 'वर्गोत्तम तुलना' : 'D1 Match'}</th>
              </tr>
            </thead>
            <tbody>
              {active.vargaSnapshots.map((snap) => (
                <tr key={snap.vargaId}>
                  <td><strong>{isHi ? snap.vargaLabelHi : snap.vargaLabelEn}</strong></td>
                  <td>{trSign(snap.signIndex, lang)}</td>
                  <td>{isHi ? `${snap.houseFromVargaLagna}वां भाव` : `House ${snap.houseFromVargaLagna}`}</td>
                  <td>{snap.dignity}</td>
                  <td>
                    {snap.vargaId === 'D1'
                      ? '—'
                      : snap.matchesD1Sign
                        ? isHi ? 'समान राशि (स्थिर बल)' : 'Same Sign as D1 (Amplified)'
                        : isHi ? 'परिवर्तित राशि' : 'Shifted'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
