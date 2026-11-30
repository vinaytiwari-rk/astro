import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock3, ChevronDown, ChevronRight, Hourglass, Layers3 } from 'lucide-react';
import type { ChartData, DashaPeriod } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';

interface MobileDashaScreenProps {
  chart: ChartData;
}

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
  const active = periods[index];
  const childPath = active.children?.length ? findActivePath(active.children, now) : [];
  return [index, ...childPath];
};

export const MobileDashaScreen: React.FC<MobileDashaScreenProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const locale = isHi ? 'hi-IN' : 'en-IN';
  const periods = chart.vimshottari ?? [];
  const now = Date.now();
  const activePath = useMemo(() => findActivePath(periods, now), [periods, now]);
  const [selectedMahaIndex, setSelectedMahaIndex] = useState<number | null>(null);
  const selectedIndex = selectedMahaIndex ?? activePath[0] ?? 0;
  const selectedMaha = periods[selectedIndex];
  const activeMaha = activePath.length ? periods[activePath[0]] : undefined;
  const activeAntar = activePath.length > 1 ? activeMaha?.children?.[activePath[1]] : undefined;
  const activePraty = activePath.length > 2 ? activeAntar?.children?.[activePath[2]] : undefined;

  const progress = (period: DashaPeriod) => Math.min(100, Math.max(0, ((now - period.startMs) / Math.max(1, period.endMs - period.startMs)) * 100));
  const levelName = (level: number) => {
    if (!isHi) return ['Period', 'Mahadasha', 'Antardasha', 'Pratyantardasha', 'Sookshma', 'Prana'][level] ?? 'Period';
    return ['दशा', 'महादशा', 'अंतर्दशा', 'प्रत्यंतर दशा', 'सूक्ष्म दशा', 'प्राण दशा'][level] ?? 'दशा';
  };
  const periodName = (period: DashaPeriod) => trPlanet(period.lord, lang);

  const renderChildren = (items: DashaPeriod[], depth: number): React.ReactNode => (
    <div className={`av-mobile-dasha-children depth-${depth}`}>
      {items.map((period, index) => {
        const active = now >= period.startMs && now <= period.endMs;
        return (
          <details className={`av-mobile-dasha-period ${active ? 'is-active' : ''}`} key={`${period.lord}-${period.startMs}-${depth}-${index}`}>
            <summary>
              <span className="av-mobile-dasha-period-name">
                <strong>{periodName(period)}</strong>
                {active && <em>{isHi ? 'वर्तमान' : 'Current'}</em>}
              </span>
              <span className="av-mobile-dasha-period-dates">{dateLabel(period.startMs, locale)} – {dateLabel(period.endMs, locale)}</span>
              <span className="av-mobile-dasha-period-duration">{durationLabel(period.durationDays, isHi)}</span>
              {period.children?.length ? <ChevronDown size={15} /> : <span />}
            </summary>
            {period.children?.length ? renderChildren(period.children, depth + 1) : null}
          </details>
        );
      })}
    </div>
  );

  return (
    <main className="av-mobile-dasha" aria-label={isHi ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha'}>
      <header className="av-mobile-dasha-heading">
        <span className="av-mobile-eyebrow"><Hourglass size={13} /> {isHi ? 'दशा एवं समय चक्र' : 'Dasha & Timing'}</span>
        <h1>{isHi ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha'}</h1>
        <p>{chart.input.name} · {isHi ? 'जन्म नक्षत्र आधारित दशा क्रम' : 'Birth nakshatra based planetary periods'}</p>
      </header>

      {activeMaha ? (
        <section className="av-mobile-dasha-current">
          <div className="av-mobile-dasha-current-top">
            <div>
              <span>{isHi ? 'वर्तमान महादशा' : 'Current Mahadasha'}</span>
              <h2>{periodName(activeMaha)}</h2>
            </div>
            <span className="av-mobile-dasha-live">{isHi ? 'अभी सक्रिय' : 'ACTIVE'}</span>
          </div>
          <div className="av-mobile-dasha-progress"><span style={{ width: `${progress(activeMaha)}%` }} /></div>
          <div className="av-mobile-dasha-progress-meta">
            <span>{dateLabel(activeMaha.startMs, locale)}</span><strong>{progress(activeMaha).toFixed(1)}%</strong><span>{dateLabel(activeMaha.endMs, locale)}</span>
          </div>
          <div className="av-mobile-dasha-current-levels">
            <div><span>{isHi ? 'अंतर्दशा' : 'Antardasha'}</span><strong>{activeAntar ? periodName(activeAntar) : '—'}</strong></div>
            <div><span>{isHi ? 'प्रत्यंतर' : 'Pratyantardasha'}</span><strong>{activePraty ? periodName(activePraty) : '—'}</strong></div>
          </div>
        </section>
      ) : (
        <section className="av-mobile-dasha-empty">
          <Clock3 size={20} />
          <p>{isHi ? 'वर्तमान तिथि उपलब्ध दशा अवधियों के बाहर है। नीचे जन्म-कुंडली में गणित दशा क्रम देखें।' : 'The current date is outside the available periods. Review the calculated birth-chart periods below.'}</p>
        </section>
      )}

      <section className="av-mobile-dasha-list-card">
        <div className="av-mobile-dasha-list-heading">
          <div><span className="av-mobile-eyebrow">{isHi ? 'दशा क्रम' : 'Period Sequence'}</span><h2>{isHi ? 'महादशा सूची' : 'Mahadasha Timeline'}</h2></div>
          <Layers3 size={19} />
        </div>
        <div className="av-mobile-dasha-maha-list">
          {periods.map((period, index) => {
            const active = now >= period.startMs && now <= period.endMs;
            const selected = selectedIndex === index;
            return (
              <button key={`${period.lord}-${period.startMs}`} type="button" className={`av-mobile-dasha-maha ${active ? 'is-current' : ''} ${selected ? 'is-selected' : ''}`} onClick={() => setSelectedMahaIndex(index)}>
                <span className="av-mobile-dasha-maha-marker">{index + 1}</span>
                <span className="av-mobile-dasha-maha-main"><strong>{periodName(period)}</strong><small>{dateLabel(period.startMs, locale)} – {dateLabel(period.endMs, locale)}</small></span>
                <span className="av-mobile-dasha-maha-duration">{durationLabel(period.durationDays, isHi)}</span>
                {active && <em>{isHi ? 'वर्तमान' : 'Now'}</em>}
                <ChevronRight size={15} />
              </button>
            );
          })}
        </div>
      </section>

      {selectedMaha && (
        <section className="av-mobile-dasha-detail-card">
          <div className="av-mobile-dasha-list-heading">
            <div><span className="av-mobile-eyebrow">{isHi ? 'चयनित महादशा' : 'Selected Mahadasha'}</span><h2>{periodName(selectedMaha)}</h2></div>
            <CalendarDays size={19} />
          </div>
          <div className="av-mobile-dasha-detail-meta">
            <span>{dateLabel(selectedMaha.startMs, locale)}</span><span>{dateLabel(selectedMaha.endMs, locale)}</span>
            <strong>{durationLabel(selectedMaha.durationDays, isHi)}</strong>
          </div>
          {selectedMaha.children?.length ? renderChildren(selectedMaha.children, 1) : <p className="av-mobile-dasha-no-children">{isHi ? 'इस अवधि का उप-विभाजन उपलब्ध नहीं है।' : 'Sub-period details are not available.'}</p>}
        </section>
      )}

      <p className="av-mobile-dasha-note">{isHi ? 'यह स्क्रीन मौजूदा ज्योतिष गणना इंजन द्वारा दिए गए विंशोत्तरी दशा काल और उप-काल दिखाती है। तारीखें डिवाइस की स्थानीय भाषा/समय क्षेत्र में प्रदर्शित हैं।' : 'Periods and sub-periods are read directly from the existing Vimshottari calculation. Dates are displayed in the device locale and timezone.'}</p>
    </main>
  );
};
