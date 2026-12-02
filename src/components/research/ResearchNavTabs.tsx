import React from 'react';
import { Printer } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerAppPrint } from '../../utils/printHelper';

interface ResearchNavTabsProps {
  activeView:
    | 'relationship-explorer'
    | 'event-intelligence'
    | 'timing-research-lab'
    | 'classical-library'
    | 'rule-testing-centre'
    | 'dasha-transit-lab'
    | 'muhurta-research-centre'
    | 'matching-research-lab'
    | 'kundli-comparison'
    | 'calculation-audit';
  onNavigate: (view: string, sub?: string) => void;
  printTitle: string;
}

const RESEARCH_TABS: Array<{
  view: ResearchNavTabsProps['activeView'];
  labelEn: string;
  labelHi: string;
}> = [
  { view: 'relationship-explorer', labelEn: '1. Relationship', labelHi: '1. ग्रह संबंध' },
  { view: 'event-intelligence', labelEn: '2. Combined Events', labelHi: '2. संयुक्त घटना' },
  { view: 'timing-research-lab', labelEn: '3. Timing Lab', labelHi: '3. घटना शोध' },
  { view: 'classical-library', labelEn: '4. Classical Texts', labelHi: '4. शास्त्रीय नियम' },
  { view: 'rule-testing-centre', labelEn: '5. Rule Testing', labelHi: '5. नियम परीक्षण' },
  { view: 'dasha-transit-lab', labelEn: '6. Dasha & Transit Lab', labelHi: '6. दशा-गोचर लैब' },
  { view: 'muhurta-research-centre', labelEn: '7. Muhurta Centre', labelHi: '7. पंचांग-मुहूर्त' },
  { view: 'matching-research-lab', labelEn: '8. Matching Lab', labelHi: '8. मिलान शोध' },
  { view: 'kundli-comparison', labelEn: '9. Chart Compare', labelHi: '9. कुंडली तुलना' },
  { view: 'calculation-audit', labelEn: '10. Calc Audit', labelHi: '10. गणना ऑडिट' },
];

export const ResearchNavTabs: React.FC<ResearchNavTabsProps> = ({
  activeView,
  onNavigate,
  printTitle,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  return (
    <div className="oj-page-actions-bar">
      <div className="oj-btn-group">
        {RESEARCH_TABS.map((tab) => (
          <button
            key={tab.view}
            type="button"
            className={`oj-varga-btn ${activeView === tab.view ? 'is-active' : ''}`}
            onClick={() => onNavigate(tab.view)}
          >
            {isHi ? tab.labelHi : tab.labelEn}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="oj-action-btn secondary"
        onClick={() => triggerAppPrint(printTitle)}
      >
        <Printer size={14} />
        <span>{isHi ? 'प्रिंट करें' : 'Print'}</span>
      </button>
    </div>
  );
};
