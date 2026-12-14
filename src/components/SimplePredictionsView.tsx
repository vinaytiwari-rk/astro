import React, { useMemo } from 'react';
import type { ChartData } from '../astro/types';
import { computeHouseWisePredictions } from '../astro/predictions/houseWise';
import { computeActiveDashaTransitOverlay } from '../astro/predictions/domainStrengthCore';
import { useLanguage } from '../i18n/LanguageContext';
import { GeneralPredictionPanel } from './predictions/GeneralPredictionPanel';
import { TwelvePlanetsPanel } from './predictions/TwelvePlanetsPanel';
import { HouseWisePanel } from './predictions/HouseAndDegreePanels';
import { ClassicalVerificationBanner } from './predictions/ClassicalVerificationBanner';

export type SimplePredictionMode = 'general' | 'planets' | 'houses';

interface SimplePredictionsViewProps {
  chart: ChartData;
  mode: SimplePredictionMode;
}

export const SimplePredictionsView: React.FC<SimplePredictionsViewProps> = ({ chart, mode }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const isGeneral = mode === 'general';
  const isPlanets = mode === 'planets';
  const housePredictions = useMemo(() => computeHouseWisePredictions(chart), [chart]);
  const dashaTransitOverlay = useMemo(() => computeActiveDashaTransitOverlay(chart), [chart]);

  const title = isGeneral
    ? (isHi ? 'सामान्य फलादेश' : 'General Prediction')
    : isPlanets
    ? (isHi ? 'ग्रह-वार फलादेश' : 'Planets-wise Prediction')
    : (isHi ? 'भाव-वार फलादेश' : 'House-wise Prediction');

  const description = isGeneral
    ? (isHi
      ? 'केवल जन्मकुंडली के भावेश, भावस्थित ग्रह, नैसर्गिक कारक, ग्रह-गरिमा, उपलब्ध षड्बल और संबंधित वर्ग-कुंडली का प्रमाण-आधारित विश्लेषण। दशा और गोचर अलग अनुभागों में हैं।'
      : 'A natal-only evidence review of house lords, occupants, natural significators, dignity, available Shadbala and relevant divisional charts. Dasha and transits remain separate.')
    : isPlanets
    ? (isHi
      ? 'प्रत्येक ग्रह की राशि, भाव, नक्षत्र, गरिमा, वक्री/अस्त स्थिति और संबंधित संकेतों का अलग-अलग विश्लेषण।'
      : 'Separate analysis of each planet using its sign, house, nakshatra, dignity, retrograde/combust state and related indications.')
    : (isHi
      ? 'प्रथम से द्वादश भाव तक राशि, भावेश, स्थित ग्रह, दृष्टि और सर्वाष्टकवर्ग का जन्मकुंडली-आधारित विश्लेषण। दशा-आधारित समय-निर्धारण शामिल नहीं है; वर्तमान गोचर केवल सहायक संदर्भ के रूप में दिखाया जाता है।'
      : 'A natal-chart reading of all twelve houses using sign, house lord, lord placement, occupants, aspects and Sarvashtakavarga. Dasha timing is not included; current transits are shown only as supporting context, not as event predictions.');

  return (
    <div className="view-stack">
      <header className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
        <h1 style={{ margin: 0, fontSize: '20px' }}>{title}</h1>
        <p className="muted" style={{ margin: '6px 0 0', fontSize: '13px', lineHeight: 1.5 }}>{description}</p>
        <div
          style={{
            marginTop: '10px',
            padding: '8px 10px',
            borderRadius: '8px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            fontSize: '12.5px',
            lineHeight: 1.5,
          }}
        >
          <strong>{isHi ? 'लाइव दशा + गोचर सक्रियता:' : 'Active Dasha + Transit Overlay:'}</strong>{' '}
          {isHi ? dashaTransitOverlay.summaryHi : dashaTransitOverlay.summaryEn}
        </div>
      </header>
      <ClassicalVerificationBanner chart={chart} />
      {isGeneral && <GeneralPredictionPanel chart={chart} />}
      {isPlanets && <TwelvePlanetsPanel chart={chart} />}
      {!isGeneral && !isPlanets && (
        <HouseWisePanel houses={housePredictions} simple />
      )}
    </div>
  );
};
