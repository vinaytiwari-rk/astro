import React, { useMemo } from 'react';
import { BookOpen, ChevronRight, Compass, GraduationCap, Home, MoonStar, Orbit, Sparkles, Sun, Telescope, WandSparkles } from 'lucide-react';
import type { ChartData, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { PredictionsView, type PredSubTab } from '../../components/PredictionsView';

interface MobilePredictionsScreenProps {
  chart: ChartData;
  chartStyle: ChartStyle;
  activeSubTab: string;
  onSelectSubTab: (subTab: string) => void;
}

type PredictionCategory = {
  id: PredSubTab;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  descriptionEn: string;
  icon: React.ComponentType<{ size?: number }>;
};

const categories: PredictionCategory[] = [
  { id: 'deep_life', titleHi: 'सामान्य फलादेश', titleEn: 'General Prediction', descriptionHi: 'जीवन के प्रमुख क्षेत्रों का विश्लेषण', descriptionEn: 'Life themes and overall interpretation', icon: Sparkles },
  { id: 'houseWise', titleHi: 'भाववार फलादेश', titleEn: 'House-wise', descriptionHi: 'बारह भावों के अनुसार फल', descriptionEn: 'Interpretation of all twelve houses', icon: Home },
  { id: 'twelve_planets', titleHi: 'ग्रहवार फलादेश', titleEn: 'Planet-wise', descriptionHi: 'ग्रहों की स्थिति और उनके फल', descriptionEn: 'Planet placements and their results', icon: Orbit },
  { id: 'dashaWise', titleHi: 'दशा फलादेश', titleEn: 'Dasha Prediction', descriptionHi: 'दशा अवधि के अनुसार परिणाम', descriptionEn: 'Predictions by planetary periods', icon: MoonStar },
  { id: 'gocharWise', titleHi: 'गोचर फलादेश', titleEn: 'Transit Prediction', descriptionHi: 'गोचर के आधार पर समय का विश्लेषण', descriptionEn: 'Timing through planetary transits', icon: Telescope },
  { id: 'planetInNakshatra', titleHi: 'नक्षत्रवार फलादेश', titleEn: 'Nakshatra-wise', descriptionHi: 'नक्षत्र और चरण के अनुसार फल', descriptionEn: 'Results by nakshatra and pada', icon: StarIcon },
  { id: 'planetInSign', titleHi: 'राशिवार फलादेश', titleEn: 'Sign-wise', descriptionHi: 'राशियों में ग्रहों के फल', descriptionEn: 'Planetary results by sign', icon: Compass },
  { id: 'yutiWise', titleHi: 'युति फलादेश', titleEn: 'Conjunctions', descriptionHi: 'ग्रहों की युति के परिणाम', descriptionEn: 'Interpretation of planetary conjunctions', icon: WandSparkles },
  { id: 'drishtiWise', titleHi: 'दृष्टि फलादेश', titleEn: 'Aspects', descriptionHi: 'ग्रहों की दृष्टि के परिणाम', descriptionEn: 'Interpretation of planetary aspects', icon: Orbit },
  { id: 'yogaWise', titleHi: 'योगवार फलादेश', titleEn: 'Yoga-wise', descriptionHi: 'कुंडली में बनने वाले योग', descriptionEn: 'Yogas present in the birth chart', icon: Sparkles },
  { id: 'parashara_interpretations', titleHi: 'शास्त्रीय फलित एवं योग', titleEn: 'Classical Interpretations', descriptionHi: 'पराशरी सिद्धांत और शास्त्रीय योग', descriptionEn: 'Parashari principles and classical yogas', icon: BookOpen },
  { id: 'educationWise', titleHi: 'शिक्षा फलादेश', titleEn: 'Education', descriptionHi: 'शिक्षा और उच्च अध्ययन', descriptionEn: 'Education and higher studies', icon: GraduationCap },
];

function StarIcon({ size = 18 }: { size?: number }) {
  return <Sun size={size} />;
}

export const MobilePredictionsScreen: React.FC<MobilePredictionsScreenProps> = ({
  chart,
  chartStyle,
  activeSubTab,
  onSelectSubTab,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const active = useMemo(
    () => categories.find((item) => item.id === activeSubTab) ?? categories[0],
    [activeSubTab]
  );

  return (
    <main className="av-mobile-predictions">
      <header className="av-mobile-predictions-heading">
        <span className="av-mobile-eyebrow"><Sparkles size={13} /> {isHi ? 'ज्योतिषीय विश्लेषण' : 'Astrological Insights'}</span>
        <h1>{isHi ? 'फलादेश' : 'Predictions'}</h1>
        <p>{chart.input.name} · {isHi ? 'जन्म-कुंडली आधारित पारंपरिक फलित' : 'Traditional interpretation based on the birth chart'}</p>
      </header>

      <section className="av-mobile-prediction-menu" aria-label={isHi ? 'फलादेश के प्रकार' : 'Prediction categories'}>
        {categories.map((item) => {
          const Icon = item.icon;
          const selected = active.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`av-mobile-prediction-option ${selected ? 'is-active' : ''}`}
              aria-pressed={selected}
              onClick={() => onSelectSubTab(item.id)}
            >
              <span className="av-mobile-prediction-option-icon"><Icon size={17} /></span>
              <span className="av-mobile-prediction-option-copy">
                <strong>{isHi ? item.titleHi : item.titleEn}</strong>
                <small>{isHi ? item.descriptionHi : item.descriptionEn}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </section>

      <section className="av-mobile-prediction-active-heading">
        <div>
          <span className="av-mobile-eyebrow">{isHi ? 'चयनित विश्लेषण' : 'Selected Analysis'}</span>
          <h2>{isHi ? active.titleHi : active.titleEn}</h2>
        </div>
        <span className="av-mobile-prediction-active-icon"><active.icon size={19} /></span>
      </section>

      <div className="av-mobile-predictions-content">
        <PredictionsView
          chart={chart}
          chartStyle={chartStyle}
          activeSubTab={active.id}
          onSelectSubTab={onSelectSubTab}
        />
      </div>
    </main>
  );
};
