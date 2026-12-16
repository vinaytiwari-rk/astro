import React, { Suspense, useState } from 'react';
import { Briefcase, Compass, Layers, Sparkles } from 'lucide-react';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { PageShell, TabBar, type TabItem } from '../ui/PremiumPrimitives';

const PremiumPredictiveSuiteView = React.lazy(() =>
  import('../predictions/PremiumPredictiveSuiteView').then((m) => ({ default: m.PremiumPredictiveSuiteView })),
);
const Enterprise22PredictorsView = React.lazy(() =>
  import('../predictions/Enterprise22PredictorsView').then((m) => ({ default: m.Enterprise22PredictorsView })),
);
const ProJyotishEnterpriseView = React.lazy(() =>
  import('./ProJyotishEnterpriseView').then((m) => ({ default: m.ProJyotishEnterpriseView })),
);
const PremiumProSuite2View = React.lazy(() =>
  import('./PremiumProSuite2View').then((m) => ({ default: m.PremiumProSuite2View })),
);

export type ProStudioTab = 'vip-8' | 'enterprise-22' | 'pro-17' | 'bhrigu-western-pdf';

interface Props {
  chart: ChartData;
  profiles: BirthInput[];
  settings: CalcSettings;
  initialTab?: ProStudioTab;
  onImportProfile?: (input: BirthInput) => void;
}

/**
 * Unified Pro Astrologer Studio consolidating all 4 advanced predictive,
 * Bhrigu/Western, research, and commercial export workspaces into one tabbed shell.
 */
export const UnifiedProStudioView: React.FC<Props> = ({
  chart,
  profiles,
  settings,
  initialTab = 'vip-8',
  onImportProfile,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [tab, setTab] = useState<ProStudioTab>(initialTab);

  const tabs: TabItem<ProStudioTab>[] = [
    {
      id: 'vip-8',
      label: isHi ? '8 VIP भविष्यवाणी' : '8 VIP Predictors',
      icon: <Sparkles size={14} />,
    },
    {
      id: 'enterprise-22',
      label: isHi ? '22 एंटरप्राइज़ फलित' : '22 Enterprise Modules',
      icon: <Layers size={14} />,
    },
    {
      id: 'pro-17',
      label: isHi ? '17 प्रो शोध प्रणालियाँ' : '17 Pro Research Systems',
      icon: <Compass size={14} />,
    },
    {
      id: 'bhrigu-western-pdf',
      label: isHi ? 'भृगु · पाश्चात्य · .JHD/PDF' : 'Bhrigu · Western · .JHD/PDF',
      icon: <Briefcase size={14} />,
    },
  ];

  return (
    <PageShell
      title={
        <>
          <Sparkles size={20} color="var(--accent)" />
          <span>{isHi ? 'एकीकृत प्रो ज्योतिषी स्टूडियो' : 'Unified Pro Astrologer Studio'}</span>
        </>
      }
      subtitle={
        isHi
          ? 'सभी प्रीमियम भविष्यवाणी, भृगु/पाश्चात्य गणनाएँ, प्रस्तर अष्टकवर्ग व कमर्शियल .JHD/PDF टूल एक ही स्थान पर।'
          : 'All premium predictive engines, Bhrigu/Western/Hellenistic systems, Prastara & commercial .JHD/PDF tools in one workspace.'
      }
    >
      <TabBar tabs={tabs} activeId={tab} onChange={setTab} ariaLabel="Pro Astrologer Studio tabs" />

      <Suspense
        fallback={
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            {isHi ? 'मॉड्यूल लोड हो रहा है…' : 'Loading Pro Studio module…'}
          </div>
        }
      >
        {tab === 'vip-8' && <PremiumPredictiveSuiteView chart={chart} />}
        {tab === 'enterprise-22' && (
          <Enterprise22PredictorsView chart={chart} profiles={profiles} settings={settings} />
        )}
        {tab === 'pro-17' && <ProJyotishEnterpriseView chart={chart} />}
        {tab === 'bhrigu-western-pdf' && (
          <PremiumProSuite2View
            chart={chart}
            profiles={profiles}
            settings={settings}
            onImportProfile={onImportProfile}
          />
        )}
      </Suspense>
    </PageShell>
  );
};
