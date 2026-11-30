import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock3, ChevronRight, Hourglass, Layers3, Sparkles } from 'lucide-react';
import type { ChartData, DashaPeriod } from '../../astro/types';
import { computeAdvancedDashas, computeKalachakraDasha, computeMandookDasha } from '../../astro/advancedDashas';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';

interface MobileDashaScreenProps { chart: ChartData; }
type DashaSystem = 'vimshottari' | 'yogini' | 'ashtottari' | 'narayana' | 'kalachakra' | 'mandook';
interface FlatPeriod { label: string; startMs: number; endMs: number; durationDays: number; note: string; }

const dateLabel = (timestamp: number, locale: string) =>
  new Date(timestamp).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' });
const durationLabel = (days: number, isHi: boolean) => {
  const years = Math.floor(days / 365.2425);
  const months = Math.floor((days - years * 365.2425) / 30.436875);
  if (years > 0) return isHi ? `${years} वर्ष ${months} माह` : `${years}y ${months}m`;
  if (months > 0) return isHi ? `${months} माह` : `${months} months`;
  return isHi ? `${Math.max(1, Math.round(days))} दिन` : `${Math.max(1, Math.round(days))} days`;
};
const findActivePath = (periods: DashaPeriod[], now: number): number[] => {
  const index = periods.findIndex((period) => now >= period.startMs && now <= period.endMs);
  if (index < 0) return [];
  const childPath = periods[index].children?.length ? findActivePath(periods[index].children!, now) : [];
  return [index, ...childPath];
};

export const MobileDashaScreen: React.FC<MobileDashaScreenProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const locale = isHi ? 'hi-IN' : 'en-IN';
  const now = Date.now();
  const [system, setSystem] = useState<DashaSystem>('vimshottari');
  const [selectedMahaIndex, setSelectedMahaIndex] = useState<number | null>(null);

  const advanced = useMemo(() => computeAdvancedDashas(chart), [chart]);
  const kalachakra = useMemo(() => computeKalachakraDasha(chart), [chart]);
  const mandook = useMemo(() => computeMandookDasha(chart), [chart]);
  const vimshottari = chart.vimshottari ?? [];
  const yogini = chart.yogini ?? [];
  const isTreeSystem = system === 'vimshottari' || system === 'yogini';
  const treePeriods = system === 'yogini' ? yogini : vimshottari;

  const flatPeriods: FlatPeriod[] = useMemo(() => {
    switch (system) {
      case 'ashtottari':
        return advanced.ashtottari.map((p) => ({ label: trPlanet(p.lord, lang), startMs: p.startMs, endMs: p.endMs, durationDays: (p.endMs - p.startMs) / 86400000, note: p.note }));
      case 'narayana':
        return advanced.narayana.map((p) => ({ label: trSign(p.signIndex, lang), startMs: p.startMs, endMs: p.endMs, durationDays: p.years * 365.2425, note: (isHi ? 'भाव ' : 'House ') + p.houseFromLagna + ' · ' + (isHi ? 'पाक ' : 'Paka ') + p.pakaSign + ' · ' + (isHi ? 'भोग ' : 'Bhoga ') + p.bhogaSign }));
      case 'kalachakra':
        return kalachakra.periods.map((p) => ({ label: trSign(p.signIndex, lang), startMs: p.startMs, endMs: p.endMs, durationDays: (p.endMs - p.startMs) / 86400000, note: isHi ? p.note + ' · ' + p.gatiHi : p.note + ' · ' + p.gati }));
      case 'mandook':
        return mandook.map((p) => ({ label: trSign(p.signIndex, lang), startMs: p.startMs, endMs: p.endMs, durationDays: (p.endMs - p.startMs) / 86400000, note: p.note }));
      default: return [];
    }
  }, [system, advanced, kalachakra, mandook, lang, isHi]);

  const activePath = useMemo(() => findActivePath(treePeriods, now), [treePeriods, now]);
  const activeTreeMaha = activePath.length ? treePeriods[activePath[0]] : undefined;
  const activeTreeAntar = activePath.length > 1 ? activeTreeMaha?.children?.[activePath[1]] : undefined;
  const activeTreePraty = activePath.length > 2 ? activeTreeAntar?.children?.[activePath[2]] : undefined;
  const activeFlat = flatPeriods.find((p) => now >= p.startMs && now <= p.endMs);
  const rows = isTreeSystem
    ? treePeriods.map((p) => ({ label: p.lord, startMs: p.startMs, endMs: p.endMs, durationDays: p.durationDays, note: '' }))
    : flatPeriods;
  const activeIndex = rows.findIndex((p) => now >= p.startMs && now <= p.endMs);
  const selectedIndex = selectedMahaIndex ?? (activeIndex >= 0 ? activeIndex : 0);
  const selectedTree = isTreeSystem ? treePeriods[selectedIndex] : undefined;
  const selectedFlat = !isTreeSystem ? flatPeriods[selectedIndex] : undefined;
  const progress = (period: { startMs: number; endMs: number }) => Math.min(100, Math.max(0, ((now - period.startMs) / Math.max(1, period.endMs - period.startMs)) * 100));
  const displayLord = (lord: string) => {
    const clean = lord.match(/\(([^)]+)\)/)?.[1] ?? lord;
    const yogini = lord.match(/^([^()]+)/)?.[1]?.trim();
    return system === 'yogini' ? (isHi ? yogini || lord : yogini || lord) + ' · ' + trPlanet(clean, lang) : trPlanet(clean, lang);
  };
  const renderChildren = (items: DashaPeriod[], depth: number): React.ReactNode => (
    <div className={`av-mobile-dasha-children depth-${depth}`}>
      {items.map((period, index) => {
        const active = now >= period.startMs && now <= period.endMs;
        return (
          <details className={`av-mobile-dasha-period ${active ? 'is-active' : ''}`} key={`${period.lord}-${period.startMs}-${depth}-${index}`}>
            <summary>
              <span className="av-mobile-dasha-period-name"><strong>{displayLord(period.lord)}</strong>{active && <em>{isHi ? 'वर्तमान' : 'Current'}</em>}</span>
              <span className="av-mobile-dasha-period-dates">{dateLabel(period.startMs, locale)} – {dateLabel(period.endMs, locale)}</span>
              <span className="av-mobile-dasha-period-duration">{durationLabel(period.durationDays, isHi)}</span>
            </summary>
            {period.children?.length ? renderChildren(period.children, depth + 1) : null}
          </details>
        );
      })}
    </div>
  );

  const systems: Array<{ id: DashaSystem; hi: string; en: string }> = [
    { id: 'vimshottari', hi: 'विंशोत्तरी', en: 'Vimshottari' },
    { id: 'yogini', hi: 'योगिनी', en: 'Yogini' },
    { id: 'ashtottari', hi: 'अष्टोत्तरी', en: 'Ashtottari' },
    { id: 'narayana', hi: 'नारायण', en: 'Narayana' },
    { id: 'kalachakra', hi: 'कालचक्र', en: 'Kalachakra' },
    { id: 'mandook', hi: 'मंडूक', en: 'Mandook' },
  ];

  return (
    <main className="av-mobile-dasha" aria-label={isHi ? 'दशा प्रणाली' : 'Dasha Systems'}>
      <header className="av-mobile-dasha-heading">
        <span className="av-mobile-eyebrow"><Hourglass size={13} /> {isHi ? 'दशा एवं समय चक्र' : 'Dasha & Timing'}</span>
        <h1>{isHi ? 'दशा विश्लेषण' : 'Dasha Analysis'}</h1>
        <p>{chart.input.name} · {isHi ? 'जन्म-कुंडली आधारित दशा क्रम' : 'Birth-chart based planetary periods'}</p>
      </header>

      <div className="av-mobile-dasha-system-tabs" role="tablist" aria-label={isHi ? 'दशा चुनें' : 'Select dasha system'}>
        {systems.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={system === item.id} className={system === item.id ? 'is-active' : ''} onClick={() => { setSystem(item.id); setSelectedMahaIndex(null); }}>
            {isHi ? item.hi : item.en}
          </button>
        ))}
      </div>

      {system === 'ashtottari' && (
        <section className="av-mobile-dasha-info"><Sparkles size={15} /><span>{advanced.ashtottariEligible ? (isHi ? 'परंपरागत पात्रता की मुख्य शर्त पूरी होती है।' : 'The primary traditional eligibility condition is met.') : (isHi ? 'मुख्य पारंपरिक पात्रता शर्त पूरी नहीं होती; तुलनात्मक अध्ययन हेतु क्रम दिखाया गया है।' : 'The primary traditional eligibility condition is not met; shown for comparative study.')}</span></section>
      )}
      {system === 'kalachakra' && (
        <section className="av-mobile-dasha-info"><Sparkles size={15} /><span>{isHi ? kalachakra.movementTypeHi + ' · देह राशि: ' + kalachakra.dehaRasiNameHi + ' · जीव राशि: ' + kalachakra.jeevaRasiNameHi : kalachakra.movementType + ' · Deha: ' + kalachakra.dehaRasiName + ' · Jeeva: ' + kalachakra.jeevaRasiName}</span></section>
      )}

      {(activeTreeMaha || activeFlat) ? (
        <section className="av-mobile-dasha-current">
          <div className="av-mobile-dasha-current-top">
            <div><span>{isHi ? 'वर्तमान अवधि' : 'Current Period'}</span><h2>{activeTreeMaha ? displayLord(activeTreeMaha.lord) : activeFlat?.label}</h2></div>
            <span className="av-mobile-dasha-live">{isHi ? 'अभी सक्रिय' : 'ACTIVE'}</span>
          </div>
          <div className="av-mobile-dasha-progress"><span style={{ width: `${progress(activeTreeMaha ?? activeFlat!)}%` }} /></div>
          <div className="av-mobile-dasha-progress-meta">
            <span>{dateLabel((activeTreeMaha ?? activeFlat!).startMs, locale)}</span><strong>{progress(activeTreeMaha ?? activeFlat!).toFixed(1)}%</strong><span>{dateLabel((activeTreeMaha ?? activeFlat!).endMs, locale)}</span>
          </div>
          {activeTreeMaha && <div className="av-mobile-dasha-current-levels">
            <div><span>{isHi ? 'अंतर्दशा' : 'Antardasha'}</span><strong>{activeTreeAntar ? displayLord(activeTreeAntar.lord) : '—'}</strong></div>
            <div><span>{isHi ? 'प्रत्यंतर' : 'Pratyantardasha'}</span><strong>{activeTreePraty ? displayLord(activeTreePraty.lord) : '—'}</strong></div>
          </div>}
          {activeFlat && <p className="av-mobile-dasha-current-note">{activeFlat.note}</p>}
        </section>
      ) : (
        <section className="av-mobile-dasha-empty"><Clock3 size={20} /><p>{isHi ? 'वर्तमान तिथि उपलब्ध दशा अवधियों के बाहर है। नीचे पूरा क्रम देखें।' : 'The current date is outside the available periods. Review the full sequence below.'}</p></section>
      )}

      <section className="av-mobile-dasha-list-card">
        <div className="av-mobile-dasha-list-heading"><div><span className="av-mobile-eyebrow">{isHi ? 'दशा क्रम' : 'Period Sequence'}</span><h2>{isHi ? 'अवधियों की सूची' : 'Period Timeline'}</h2></div><Layers3 size={19} /></div>
        <div className="av-mobile-dasha-maha-list">
          {rows.map((period, index) => {
            const active = now >= period.startMs && now <= period.endMs;
            return <button key={`${period.label}-${period.startMs}`} type="button" className={`av-mobile-dasha-maha ${active ? 'is-current' : ''} ${selectedIndex === index ? 'is-selected' : ''}`} onClick={() => setSelectedMahaIndex(index)}>
              <span className="av-mobile-dasha-maha-marker">{index + 1}</span>
              <span className="av-mobile-dasha-maha-main"><strong>{isTreeSystem ? displayLord(period.label) : period.label}</strong><small>{dateLabel(period.startMs, locale)} – {dateLabel(period.endMs, locale)}</small></span>
              <span className="av-mobile-dasha-maha-duration">{durationLabel(period.durationDays, isHi)}</span>
              {active && <em>{isHi ? 'वर्तमान' : 'Now'}</em>}<ChevronRight size={15} />
            </button>;
          })}
        </div>
      </section>

      {(selectedTree || selectedFlat) && <section className="av-mobile-dasha-detail-card">
        <div className="av-mobile-dasha-list-heading"><div><span className="av-mobile-eyebrow">{isHi ? 'चयनित अवधि' : 'Selected Period'}</span><h2>{selectedTree ? displayLord(selectedTree.lord) : selectedFlat?.label}</h2></div><CalendarDays size={19} /></div>
        <div className="av-mobile-dasha-detail-meta">
          <span>{dateLabel((selectedTree ?? selectedFlat!).startMs, locale)}</span><span>{dateLabel((selectedTree ?? selectedFlat!).endMs, locale)}</span><strong>{durationLabel((selectedTree ?? selectedFlat!).durationDays, isHi)}</strong>
        </div>
        {selectedTree?.children?.length ? renderChildren(selectedTree.children, 1) : selectedFlat ? <p className="av-mobile-dasha-no-children">{selectedFlat.note || (isHi ? 'इस अवधि का उप-विभाजन उपलब्ध नहीं है।' : 'Sub-period details are not available.')}</p> : null}
      </section>}

      <p className="av-mobile-dasha-note">{isHi ? 'सभी दशा क्रम मौजूदा ज्योतिष इंजन के परिणामों से लिए गए हैं। अलग-अलग प्रणालियों की परंपरागत शर्तें और गणना-पद्धति अलग हो सकती हैं; इन्हें एक-दूसरे का विकल्प न मानें।' : 'All periods are read from existing astrology engine outputs. Traditional eligibility and methods differ between systems; these systems should not be treated as interchangeable.'}</p>
    </main>
  );
};
