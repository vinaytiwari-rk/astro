import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, CalendarDays, ChartNoAxesCombined, Clock3, Compass, PencilLine, Sparkles, Sun, Wrench, MoonStar, Users, Orbit } from 'lucide-react';
import { calculateChart } from '../../astro/calculator';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';

interface MobileHomeScreenProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  settings: CalcSettings;
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
}

const quickLinks = [
  { title: 'जन्म कुंडली', subtitle: 'D1 एवं वर्ग कुंडलियाँ', view: 'vedic-horoscope', icon: Compass, tone: 'saffron' },
  { title: 'ग्रह स्थिति', subtitle: 'ग्रह, भाव, नक्षत्र एवं दृष्टि', view: 'planetary-details', icon: Orbit, tone: 'teal' },
  { title: 'दशा विश्लेषण', subtitle: 'विभिन्न दशा प्रणालियाँ', view: 'multi-dasha', icon: Clock3, tone: 'violet' },
  { title: 'फलादेश', subtitle: 'जीवन एवं ग्रह आधारित विश्लेषण', view: 'predictions', sub: 'deep_life', icon: Sparkles, tone: 'coral' },
  { title: 'कुंडली मिलान', subtitle: 'अष्टकूट एवं अन्य मिलान', view: 'marriage-matching', sub: 'ashtakoota', icon: Users, tone: 'gold' },
  { title: 'सभी ज्योतिषीय टूल्स', subtitle: 'पंचांग, गोचर, गणना और अन्य', view: 'android-tools', icon: Wrench, tone: 'green' },
];

const localDateIso = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  chart, activeInput, profiles, settings, onNavigate, onOpenEditor,
}) => {
  const moon = chart.planets.find((planet) => planet.id === 'Moon');
  const birthDate = new Date(`${activeInput.date}T00:00:00`).toLocaleDateString('hi-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
  const todayChart = useMemo(() => calculateChart({
    ...activeInput,
    id: 'android-daily-panchang',
    name: 'Daily Panchang',
    date: localDateIso(),
    time: '12:00',
  }, settings), [activeInput, settings]);
  const todayPanchang = todayChart.panchang;
  const todayLabel = new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <main className="av-mobile-home av-mobile-home-v2" aria-label="Astrology dashboard">
      <section className="av-mobile-home-hero">
        <div className="av-mobile-home-welcome">
          <div>
            <span className="av-mobile-eyebrow"><Sun size={13} /> AV ASTRO VIBE</span>
            <h1>नमस्ते, {activeInput.name || 'जातक'}</h1>
            <p>{todayLabel} · आपका वैदिक ज्योतिष केंद्र</p>
          </div>
          <button className="av-mobile-edit-profile" type="button" onClick={onOpenEditor} aria-label="जन्म विवरण संपादित करें"><PencilLine size={17} /></button>
        </div>
        <article className="av-mobile-birth-card av-mobile-birth-card-v2">
          <div className="av-mobile-birth-card-head"><span>सक्रिय जन्म विवरण</span><span className="av-mobile-profile-count">{profiles.length} प्रोफ़ाइल</span></div>
          <strong>{activeInput.name || 'जातक'}</strong>
          <div className="av-mobile-birth-meta"><span><CalendarDays size={13} /> {birthDate}</span><span><Clock3 size={13} /> {activeInput.time}</span></div>
          <div className="av-mobile-birth-place">{activeInput.city}{activeInput.country ? `, ${activeInput.country}` : ''}</div>
          <div className="av-mobile-chart-facts">
            <div><span>लग्न</span><strong>{chart.ascendant.signName}</strong></div>
            <div><span>चंद्र राशि</span><strong>{moon?.signName ?? '—'}</strong></div>
            <div><span>नक्षत्र</span><strong>{moon?.nakshatraName ?? '—'}</strong></div>
          </div>
        </article>
      </section>

      <button type="button" className="av-mobile-today-panchang" onClick={() => onNavigate('daily-panchanga')}>
        <div className="av-mobile-today-panchang-top"><span><CalendarDays size={15} /> आज का पंचांग</span><span className="av-mobile-panchang-open">विस्तार से देखें <ArrowRight size={14} /></span></div>
        <div className="av-mobile-today-panchang-grid">
          <div><small>तिथि</small><strong>{todayPanchang.tithi.name}</strong></div>
          <div><small>वार</small><strong>{todayPanchang.vara.name}</strong></div>
          <div><small>नक्षत्र</small><strong>{todayPanchang.nakshatra.name}</strong></div>
          <div><small>योग</small><strong>{todayPanchang.yoga.name}</strong></div>
        </div>
        <div className="av-mobile-today-panchang-footer"><span><Sun size={13} /> सूर्योदय {todayPanchang.sunriseLocal || '—'}</span><span><MoonStar size={13} /> सूर्यास्त {todayPanchang.sunsetLocal || '—'}</span></div>
      </button>

      <div className="av-mobile-section-heading av-mobile-section-heading-v2">
        <div><span className="av-mobile-eyebrow">QUICK ACCESS</span><h2>मुख्य सुविधाएँ</h2></div>
        <BookOpen size={20} />
      </div>
      <div className="av-mobile-quick-grid av-mobile-quick-grid-v2">
        {quickLinks.map(({ title, subtitle, view, sub, icon: Icon, tone }) => (
          <button key={view} type="button" className={`av-mobile-quick-card av-mobile-quick-card-v2 tone-${tone}`} onClick={() => onNavigate(view, sub)}>
            <span className="av-mobile-quick-icon"><Icon size={20} /></span>
            <span className="av-mobile-quick-title">{title}</span>
            <span className="av-mobile-quick-subtitle">{subtitle}</span>
            <ArrowRight className="av-mobile-quick-arrow" size={16} />
          </button>
        ))}
      </div>
      <p className="av-mobile-home-note">गणनाएँ सक्रिय जन्म विवरण, चुने हुए स्थान और Calculation Settings पर आधारित हैं।</p>
    </main>
  );
};
