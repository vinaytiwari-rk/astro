import React, { useMemo, useState } from 'react';
import { Compass, Dices, Flame, Grid3x3, Sparkles, Star } from 'lucide-react';
import {
  computeAshtamangalaPrashna,
  computeBaZiChart,
  computeFengShuiFlyingStar,
  computeIChingHexagram,
  computeZiWeiDouShu,
} from '../../astro/easternAndPrashnaEngine';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';

export type EasternTabId = 'bazi' | 'ziwei' | 'prashna' | 'iching' | 'flying_star';

interface EasternAndPrashnaViewProps {
  chart: ChartData;
  initialTab?: EasternTabId;
}

export const EasternAndPrashnaView: React.FC<EasternAndPrashnaViewProps> = ({
  chart,
  initialTab = 'bazi',
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<EasternTabId>(initialTab);
  const [shells, setShells] = useState<[number, number, number]>([5, 8, 3]);
  const [prashnaNonce, setPrashnaNonce] = useState<number>(0);
  const [ichingLines, setIchingLines] = useState<number[]>([7, 8, 7, 9, 8, 7]);
  const [ichingNonce, setIchingNonce] = useState<number>(0);
  const [facing, setFacing] = useState<string>('N');
  const [period, setPeriod] = useState<number>(9);

  const bazi = useMemo(() => computeBaZiChart(chart), [chart]);
  const ziwei = useMemo(() => computeZiWeiDouShu(chart), [chart]);
  const prashna = useMemo(() => computeAshtamangalaPrashna(shells), [shells]);
  const iching = useMemo(() => computeIChingHexagram(ichingLines), [ichingLines]);
  const flyingStar = useMemo(() => computeFengShuiFlyingStar(facing, period), [facing, period]);

  const tabs: Array<{ id: EasternTabId; en: string; hi: string; icon: React.ReactNode }> = [
    { id: 'bazi', en: 'BaZi (Four Pillars)', hi: 'बाज़ी (चार स्तंभ)', icon: <Flame size={14} /> },
    { id: 'ziwei', en: 'Zi Wei Dou Shu', hi: 'ज़ि वेई दोउ शू', icon: <Star size={14} /> },
    { id: 'prashna', en: 'Ashtamangala Prashna', hi: 'अष्टमंगल प्रश्न', icon: <Sparkles size={14} /> },
    { id: 'iching', en: 'I Ching (64 Hexagrams)', hi: 'आई चिंग (64 हेक्साग्राम)', icon: <Dices size={14} /> },
    { id: 'flying_star', en: 'Feng Shui Flying Star', hi: 'फेंग शुई फ्लाइंग स्टार', icon: <Grid3x3 size={14} /> },
  ];

  const castCowries = () => {
    const r = () => Math.floor(Math.random() * 12) + 1;
    setShells([r(), r(), r()]);
    setPrashnaNonce((n) => n + 1);
  };

  const castIChingCoins = () => {
    const toss = () => {
      const sum =
        (Math.random() < 0.5 ? 2 : 3) +
        (Math.random() < 0.5 ? 2 : 3) +
        (Math.random() < 0.5 ? 2 : 3);
      return sum; // 6,7,8,9
    };
    setIchingLines([toss(), toss(), toss(), toss(), toss(), toss()]);
    setIchingNonce((n) => n + 1);
  };

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={18} color="#c59b27" />
              <span>{isHi ? 'पूर्वी ज्योतिष, अष्टमंगल प्रश्न एवं फेंग शुई' : 'Eastern Astrology, Ashtamangala Prashna & Flying Star'}</span>
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
              {isHi
                ? '100% ऑफ़लाइन BaZi, Zi Wei Dou Shu, केरल अष्टमंगल कौड़ी प्रश्न, I Ching तथा Period-9 फ्लाइंग स्टार।'
                : '100% offline BaZi Four Pillars, Zi Wei Dou Shu, Kerala Ashtamangala Cowrie Prashna, I Ching & Period-9 Flying Star.'}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTab(t.id)}
              >
                {t.icon}
                <span>{isHi ? t.hi : t.en}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'bazi' && (
        <div className="card" style={{ padding: '16px' }}>
          <h3 style={{ marginTop: 0 }}>{isHi ? 'बाज़ी चार स्तंभ (Four Pillars of Destiny)' : 'BaZi Four Pillars of Destiny'}</h3>
          <p style={{ fontSize: '13px', marginBottom: '12px' }}>
            <strong>{isHi ? 'डे मास्टर (Day Master):' : 'Day Master:'}</strong> {bazi.dayMaster}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
            {bazi.pillars.map((p) => (
              <div
                key={p.pillarName}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border, #e2e8f0)',
                  background: 'var(--bg-subtle, #f8fafc)',
                }}
              >
                <div className="muted" style={{ fontSize: '11px', fontWeight: 700 }}>{p.pillarName} Pillar</div>
                <div style={{ fontSize: '18px', fontWeight: 800, margin: '4px 0' }}>
                  {p.stemZh}{p.branchZh} · {p.stemEn}-{p.branchEn}
                </div>
                <div style={{ fontSize: '12px' }}>
                  {p.polarity} {p.stemElement} / {p.zodiacAnimal} ({p.branchElement})
                </div>
                <div className="muted" style={{ fontSize: '11px', marginTop: '4px' }}>
                  {p.tenGodToDayMaster}
                </div>
                <div className="muted" style={{ fontSize: '11px', marginTop: '2px' }}>
                  Hidden: {p.hiddenStems.join(', ')}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '12px', fontSize: '12.5px' }}>
            <strong>{isHi ? '10-वर्षीय महादशा (Luck Pillars / DaYun):' : '10-Year Luck Pillars (DaYun):'}</strong>{' '}
            <span className="mono">
              {bazi.luckPillars.map((lp) => `${lp.ageStart}y:${lp.stemZh}${lp.branchZh}`).join(' · ')}
            </span>
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px' }}>
            <strong>{isHi ? 'पंच तत्व संतुलन:' : 'Five Elements:'}</strong>{' '}
            {Object.entries(bazi.elementCounts)
              .map(([el, count]) => `${el}: ${count}`)
              .join(' · ')}
          </div>
          <p className="muted" style={{ marginTop: '8px', fontSize: '12.5px' }}>
            {isHi ? bazi.summaryHi : bazi.summaryEn}
          </p>
        </div>
      )}

      {tab === 'ziwei' && (
        <div className="card" style={{ padding: '16px' }}>
          <h3 style={{ marginTop: 0 }}>{isHi ? 'ज़ि वेई दोउ शू (Purple Star 12 Palaces)' : 'Zi Wei Dou Shu (12 Palaces)'}</h3>
          <p style={{ fontSize: '13px' }}>{isHi ? ziwei.summaryHi : ziwei.summaryEn}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px', marginTop: '10px' }}>
            {ziwei.palaces.map((pal) => (
              <div
                key={pal.index}
                style={{
                  padding: '10px',
                  borderRadius: '8px',
                  border: pal.hasZiWei ? '1.5px solid #c59b27' : '1px solid var(--border, #e2e8f0)',
                  background: pal.isLife ? 'rgba(197, 155, 39, 0.1)' : 'var(--bg-subtle, #f8fafc)',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700 }} className="muted">{pal.branch}</div>
                <div style={{ fontSize: '13px', fontWeight: 700 }}>{isHi ? pal.palaceHi : pal.palaceEn}</div>
                <div style={{ fontSize: '11px', color: '#b45309', marginTop: '2px' }}>
                  {[pal.isLife ? 'Ming (Life)' : '', pal.isBody ? 'Shen (Body)' : '', pal.hasZiWei ? 'Zi Wei ★' : '']
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </div>
                {pal.majorStars.length > 0 && (
                  <div style={{ fontSize: '11px', marginTop: '4px', fontWeight: 600 }}>
                    {pal.majorStars.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'prashna' && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'अष्टमंगल कौड़ी प्रश्न (Ashtamangala Prashna)' : 'Kerala Ashtamangala Cowrie Prashna'}</h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={castCowries}>
              <Dices size={14} />
              <span>{isHi ? 'कौड़ी डालें (Cast Cowries)' : 'Cast 3 Cowrie Triads'}</span>
            </button>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
            {shells.map((val, idx) => (
              <label key={idx} style={{ fontSize: '12px' }}>
                {isHi ? `कौड़ी समूह ${idx + 1}` : `Triad ${idx + 1} (1–12)`}
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={val}
                  onChange={(e) => {
                    const next: [number, number, number] = [...shells] as [number, number, number];
                    next[idx] = Number(e.target.value) || 1;
                    setShells(next);
                  }}
                  className="text-input"
                  style={{ width: '80px', marginLeft: '6px' }}
                />
              </label>
            ))}
          </div>
          <div
            key={`prashna-res-${prashnaNonce}`}
            className="av-oracle-settle"
            style={{ marginTop: '14px', padding: '12px', borderRadius: '10px', background: 'var(--bg-subtle, #f8fafc)', border: '1px solid var(--border, #e2e8f0)' }}
          >
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#b45309' }}>
              {isHi ? prashna.verdictHi : prashna.verdict} · Arudha: {prashna.arudhaSignName}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '13px' }}>{isHi ? prashna.guidanceHi : prashna.guidanceEn}</p>
          </div>
        </div>
      )}

      {tab === 'iching' && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'आई चिंग (64 हेक्साग्राम)' : 'I Ching · Book of Changes'}</h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={castIChingCoins}>
              <Dices size={14} />
              <span>{isHi ? '3 सिक्के उछालें (Cast Hexagram)' : 'Cast 3-Coin Hexagram'}</span>
            </button>
          </div>
          <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'minmax(160px, 220px) 1fr', gap: '16px', alignItems: 'center' }}>
            <div key={`iching-lines-${ichingNonce}`} style={{ display: 'flex', flexDirection: 'column-reverse', gap: '6px', padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle, #f8fafc)' }}>
              {iching.lines.map((line, idx) => {
                const isYang = line === 7 || line === 9;
                const isChanging = line === 6 || line === 9;
                return (
                  <div
                    key={idx}
                    className={`av-hex-line ${isChanging ? 'is-changing' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', animationDelay: `${idx * 65}ms` }}
                  >
                    <span className="mono" style={{ width: '16px' }}>{idx + 1}</span>
                    {isYang ? (
                      <div style={{ flex: 1, height: '8px', background: isChanging ? '#c59b27' : '#334155', borderRadius: '2px' }} />
                    ) : (
                      <div style={{ flex: 1, display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1, height: '8px', background: isChanging ? '#c59b27' : '#334155', borderRadius: '2px' }} />
                        <div style={{ flex: 1, height: '8px', background: isChanging ? '#c59b27' : '#334155', borderRadius: '2px' }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 800 }}>
                #{iching.hexagramNumber} · {isHi ? iching.hexagramNameHi : iching.hexagramNameEn}
              </div>
              <div className="muted" style={{ fontSize: '12px', margin: '4px 0' }}>
                Upper: {iching.upperTrigram} · Lower: {iching.lowerTrigram}
                {iching.changingLines.length > 0 ? ` · Changing lines: ${iching.changingLines.join(', ')}` : ''}
              </div>
              <p style={{ fontSize: '13px', marginTop: '6px' }}>{isHi ? iching.judgmentHi : iching.judgmentEn}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'flying_star' && (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>{isHi ? 'फेंग शुई ज़ुआन कोंग फ्लाइंग स्टार (9 महल)' : 'Feng Shui Xuan Kong Flying Star Grid'}</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <select className="select-compact" value={facing} onChange={(e) => setFacing(e.target.value)} aria-label="Facing Direction">
                {['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map((d) => (
                  <option key={d} value={d}>Facing {d}</option>
                ))}
              </select>
              <select className="select-compact" value={period} onChange={(e) => setPeriod(Number(e.target.value))} aria-label="Period">
                <option value={9}>Period 9 (2024–2043)</option>
                <option value={8}>Period 8 (2004–2023)</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginTop: '12px' }}>
            {flyingStar.grid.map((cell) => (
              <div
                key={cell.sector}
                style={{
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid var(--border, #e2e8f0)',
                  background:
                    cell.auspiciousness === 'Prosperous'
                      ? 'rgba(22, 163, 74, 0.08)'
                      : cell.auspiciousness === 'Caution'
                        ? 'rgba(220, 38, 38, 0.08)'
                        : 'var(--bg-subtle, #f8fafc)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700 }}>
                  <span>{cell.sector}</span>
                  <span>{cell.element}</span>
                </div>
                <div className="mono" style={{ fontSize: '13px', fontWeight: 800, margin: '4px 0' }}>
                  M:{cell.mountainStar} · F:{cell.facingStar} · B:{cell.baseStar} · Y:{cell.annualStar}
                </div>
                <div className="muted" style={{ fontSize: '11px' }}>{cell.remedyEn}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
