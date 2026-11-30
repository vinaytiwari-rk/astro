import React from 'react';
import { ArrowRight, BookOpen, CalendarDays, ChartNoAxesCombined, Clock3, Compass, PencilLine, Sparkles, Sun } from 'lucide-react';
import type { BirthInput, ChartData } from '../../astro/types';

interface MobileHomeScreenProps {
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  onNavigate: (view: string, sub?: string) => void;
  onOpenEditor: () => void;
}

const quickLinks = [
  { title: 'जन्म कुंडली', subtitle: 'D1 एवं वर्ग कुंडलियाँ', view: 'vedic-horoscope', icon: Compass },
  { title: 'ग्रह स्थिति', subtitle: 'ग्रह, भाव, नक्षत्र एवं दृष्टि', view: 'planetary-details', icon: Sparkles },
  { title: 'फलादेश', subtitle: 'जीवन एवं ग्रह आधारित विश्लेषण', view: 'predictions', sub: 'deep_life', icon: Sparkles },
  { title: 'दशा', subtitle: 'विंशोत्तरी एवं अन्य दशाएँ', view: 'multi-dasha', icon: Clock3 },
  { title: 'गोचर', subtitle: 'ग्रहों का वर्तमान गोचर', view: 'dual-transit', icon: ChartNoAxesCombined },
];

export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  chart,
  activeInput,
  profiles,
  onNavigate,
  onOpenEditor,
}) => {
  const moon = chart.planets.find((planet) => planet.id === 'Moon');
  const birthDate = new Date(`${activeInput.date}T00:00:00`).toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const panchang = chart.panchang;

  return (
    <section className="av-mobile-home" aria-label="Astrology dashboard">
      <div className="av-mobile-home-welcome">
        <div>
          <span className="av-mobile-eyebrow"><Sun size={13} /> आपका ज्योतिष डैशबोर्ड</span>
          <h1>नमस्ते, {activeInput.name || 'जातक'}</h1>
          <p>आपकी जन्म-कुंडली और ज्योतिषीय विवरण एक जगह</p>
        </div>
        <button className="av-mobile-edit-profile" type="button" onClick={onOpenEditor} aria-label="जन्म विवरण संपादित करें">
          <PencilLine size={17} />
        </button>
      </div>

      <article className="av-mobile-birth-card">
        <div className="av-mobile-birth-card-head">
          <span>सक्रिय जन्म विवरण</span>
          <span className="av-mobile-profile-count">{profiles.length} प्रोफ़ाइल</span>
        </div>
        <strong>{activeInput.name}</strong>
        <div className="av-mobile-birth-meta">
          <span><CalendarDays size={13} /> {birthDate}</span>
          <span><Clock3 size={13} /> {activeInput.time}</span>
        </div>
        <div className="av-mobile-birth-place">{activeInput.city}{activeInput.country ? `, ${activeInput.country}` : ''}</div>
        <div className="av-mobile-chart-facts">
          <div><span>लग्न</span><strong>{chart.ascendant.signName}</strong></div>
          <div><span>चंद्र राशि</span><strong>{moon?.signName ?? '—'}</strong></div>
          <div><span>नक्षत्र</span><strong>{moon?.nakshatraName ?? '—'}</strong></div>
        </div>
      </article>

      <div className="av-mobile-section-heading">
        <div><span className="av-mobile-eyebrow">मुख्य सुविधाएँ</span><h2>क्या देखना चाहेंगे?</h2></div>
        <BookOpen size={20} />
      </div>

      <div className="av-mobile-quick-grid">
        {quickLinks.map(({ title, subtitle, view, sub, icon: Icon }) => (
          <button key={view} type="button" className="av-mobile-quick-card" onClick={() => onNavigate(view, sub)}>
            <span className="av-mobile-quick-icon"><Icon size={20} /></span>
            <span className="av-mobile-quick-title">{title}</span>
            <span className="av-mobile-quick-subtitle">{subtitle}</span>
            <ArrowRight className="av-mobile-quick-arrow" size={16} />
          </button>
        ))}
      </div>

      <article className="av-mobile-panchang-card">
        <div className="av-mobile-section-heading compact">
          <div><span className="av-mobile-eyebrow">जन्म के समय का पंचांग</span><h2>पंचांग सार</h2></div>
          <CalendarDays size={19} />
        </div>
        <div className="av-mobile-panchang-grid">
          <div><span>तिथि</span><strong>{panchang.tithi.name}</strong></div>
          <div><span>वार</span><strong>{panchang.vara.name}</strong></div>
          <div><span>नक्षत्र</span><strong>{panchang.nakshatra.name}</strong></div>
          <div><span>योग</span><strong>{panchang.yoga.name}</strong></div>
        </div>
      </article>

      <p className="av-mobile-home-note">गणनाएँ आपकी चुनी हुई जन्म-कुंडली और वर्तमान Calculation Settings पर आधारित हैं।</p>
    </section>
  );
};
