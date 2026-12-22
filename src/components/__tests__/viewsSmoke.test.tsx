import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { calculateChart } from '../../astro/calculator';

const memStorage = new Map<string, string>();
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: (k: string) => memStorage.get(k) ?? null,
    setItem: (k: string, v: string) => memStorage.set(k, String(v)),
    removeItem: (k: string) => memStorage.delete(k),
    clear: () => memStorage.clear(),
  };
}
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    location: { hash: '', protocol: 'https:', hostname: 'astrovibeav.vercel.app' },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    addEventListener: () => {},
    removeEventListener: () => {},
    scrollTo: () => {},
    print: () => {},
  };
}
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { ParasharaThemeProvider } from '../../theme/ParasharaThemeContext';

import { OnlineJyotishHomePortal } from '../OnlineJyotishHomePortal';
import { OnlineJyotishVedicHoroscopeView } from '../onlinejyotish/OnlineJyotishVedicHoroscopeView';
import { CalculationsDossierView } from '../CalculationsDossierView';
import { OnlineJyotishKpView } from '../onlinejyotish/OnlineJyotishKpView';
import { AdvanceMarriageMatchingView } from '../marriage/AdvanceMarriageMatchingView';
import { OnlineJyotishPanchangView } from '../onlinejyotish/OnlineJyotishPanchangView';
import { OnlineJyotishFestivalsView } from '../onlinejyotish/OnlineJyotishFestivalsView';
import { OnlineJyotishToolsView } from '../onlinejyotish/OnlineJyotishToolsView';
import SadeSatiView from '../onlinejyotish/SadeSatiView';
import { JaiminiView } from '../onlinejyotish/JaiminiView';
import { KPEnterpriseView } from '../onlinejyotish/KPEnterpriseView';
import { MedicalAstrologyView } from '../onlinejyotish/MedicalAstrologyView';
import { SynastryBTRView } from '../onlinejyotish/SynastryBTRView';
import { MuhurtaPrashnaView } from '../onlinejyotish/MuhurtaPrashnaView';
import { HolisticRemediesView } from '../onlinejyotish/HolisticRemediesView';
import { DualTransitWheelView } from '../onlinejyotish/DualTransitWheelView';
import { SarvatobhadraChakraView } from '../onlinejyotish/SarvatobhadraChakraView';
import { LalKitabView } from '../onlinejyotish/LalKitabView';
import { SplitStudioWorkstationView } from '../onlinejyotish/SplitStudioWorkstationView';
import { MultiDashaMatrixView } from '../onlinejyotish/MultiDashaMatrixView';
import { SudarshanaChakraView } from '../onlinejyotish/SudarshanaChakraView';
import { ClientConsultationDiaryView } from '../onlinejyotish/ClientConsultationDiaryView';
import { TransitCalendar365View } from '../onlinejyotish/TransitCalendar365View';
import { FinancialAstrologyView } from '../onlinejyotish/FinancialAstrologyView';
import { SamudrikaShastraView } from '../onlinejyotish/SamudrikaShastraView';
import { AstrocartographyView } from '../onlinejyotish/AstrocartographyView';
import { CelebrityTwinView } from '../onlinejyotish/CelebrityTwinView';
import { HumanDesignView } from '../onlinejyotish/HumanDesignView';
import { VarshaphalaView } from '../onlinejyotish/VarshaphalaView';
import { WesternAstrologyView } from '../WesternAstrologyView';
import { LifeDossierView } from '../LifeDossierView';
import { PredictionsView } from '../PredictionsView';
import { LifeEventTimingView } from '../predictions/LifeEventTimingView';
import { ClassicalDoshasView } from '../predictions/ClassicalDoshasView';
import { DashaMatrix81View } from '../predictions/DashaMatrix81View';
import { KotaAndAyurdayaView } from '../predictions/KotaAndAyurdayaView';
import { FortuneCalculatorsView } from '../onlinejyotish/FortuneCalculatorsView';
import { InteractivePalmistryView } from '../onlinejyotish/InteractivePalmistryView';
import { GraphologyView } from '../onlinejyotish/GraphologyView';
import { NumerologyView } from '../onlinejyotish/NumerologyView';
import { AstroSageToolsView } from '../AstroSageToolsView';
import { PrasnaMargaWorkstationPanel } from '../predictions/PrasnaMargaWorkstationPanel';
import { ParasharaKalaWorkstationPanel } from '../predictions/ParasharaKalaWorkstationPanel';
import { AvAstroVibeWorkstation } from '../workstation/AvAstroVibeWorkstation';
import { MobileAppHome } from '../mobile/MobileAppHome';
import { MobileKundliScreen } from '../mobile/MobileKundliScreen';
import { KundaliBookletModal } from '../KundaliBookletModal';
import { PlanetaryRelationshipExplorerView } from '../research/PlanetaryRelationshipExplorerView';
import { CombinedEventPredictionView } from '../research/CombinedEventPredictionView';
import { LifeEventsResearchLabView } from '../research/LifeEventsResearchLabView';
import { ClassicalTextLibraryView } from '../research/ClassicalTextLibraryView';
import { RuleTestingCentreView } from '../research/RuleTestingCentreView';
import { DashaTransitLabView } from '../research/DashaTransitLabView';
import { MuhurtaResearchCentreView } from '../research/MuhurtaResearchCentreView';
import { MatchingResearchLabView } from '../research/MatchingResearchLabView';

const noop = () => {};
const activeInput = SAMPLE_CHARTS[0];
const chart = calculateChart(activeInput, DEFAULT_SETTINGS);

function renderWrapped(node: React.ReactElement): string {
  return renderToString(
    <LanguageProvider lang="en" setLang={noop}>
      <ParasharaThemeProvider theme="light">{node}</ParasharaThemeProvider>
    </LanguageProvider>
  );
}

describe('All App View Components Smoke Render', () => {
  const cases: Array<[string, () => React.ReactElement]> = [
    ['OnlineJyotishHomePortal', () => <OnlineJyotishHomePortal chart={chart} activeInput={activeInput} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} onSelectProfile={noop} onNavigate={noop} onOpenEditor={noop} onOpenBooklet={noop} onApplyBirthInput={noop} />],
    ['MobileAppHome', () => <MobileAppHome chart={chart} activeInput={activeInput} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} onSelectProfile={noop} onNavigate={noop} onOpenEditor={noop} onOpenBooklet={noop} onApplyBirthInput={noop} onCreateNewProfile={noop} />],
    ['MobileKundliScreen', () => <MobileKundliScreen chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onChangeChartStyle={noop} onOpenEditor={noop} onOpenBooklet={noop} onNavigate={noop} />],
    ['OnlineJyotishVedicHoroscopeView', () => <OnlineJyotishVedicHoroscopeView chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onChangeChartStyle={noop} onApplyBirthInput={noop} onOpenBooklet={noop} onNavigate={noop} />],
    ['CalculationsDossierView', () => <CalculationsDossierView chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['OnlineJyotishKpView', () => <OnlineJyotishKpView chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['AdvanceMarriageMatchingView', () => <AdvanceMarriageMatchingView settings={DEFAULT_SETTINGS} profiles={SAMPLE_CHARTS} activeProfileId={activeInput.id || ''} initialSubTab="ashtakoota" onChangeChartStyle={noop} onNavigate={noop} onSaveProfile={noop} />],
    ['OnlineJyotishPanchangView', () => <OnlineJyotishPanchangView activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['OnlineJyotishFestivalsView', () => <OnlineJyotishFestivalsView onNavigate={noop} />],
    ['OnlineJyotishToolsView(ashtakavarga)', () => <OnlineJyotishToolsView tool="ashtakavarga" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['OnlineJyotishToolsView(shadbala)', () => <OnlineJyotishToolsView tool="shadbala" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['OnlineJyotishToolsView(transit-today)', () => <OnlineJyotishToolsView tool="transit-today" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['OnlineJyotishToolsView(gemstones)', () => <OnlineJyotishToolsView tool="gemstones" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['OnlineJyotishToolsView(baby-names)', () => <OnlineJyotishToolsView tool="baby-names" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['OnlineJyotishToolsView(choghadiya)', () => <OnlineJyotishToolsView tool="choghadiya" chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['SadeSatiView', () => <SadeSatiView chart={chart} />],
    ['JaiminiView', () => <JaiminiView chart={chart} activeInput={activeInput} settings={DEFAULT_SETTINGS} onNavigate={noop} onOpenBooklet={noop} />],
    ['KPEnterpriseView', () => <KPEnterpriseView chart={chart} initialTab="fourfold" />],
    ['MedicalAstrologyView', () => <MedicalAstrologyView chart={chart} />],
    ['PrasnaMargaWorkstationPanel', () => <PrasnaMargaWorkstationPanel chart={chart} initialSubTab="badhaka" />],
    ['SynastryBTRView', () => <SynastryBTRView chart={chart} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} initialTab="synastry" onOpenEditor={noop} onNewKundli={noop} />],
    ['MuhurtaPrashnaView', () => <MuhurtaPrashnaView chart={chart} initialTab="muhurta" />],
    ['HolisticRemediesView', () => <HolisticRemediesView chart={chart} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['DualTransitWheelView', () => <DualTransitWheelView chart={chart} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['SarvatobhadraChakraView', () => <SarvatobhadraChakraView chart={chart} onNavigate={noop} />],
    ['LalKitabView', () => <LalKitabView chart={chart} onNavigate={noop} />],
    ['SplitStudioWorkstationView', () => <SplitStudioWorkstationView chart={chart} settings={DEFAULT_SETTINGS} onChangeChartStyle={noop} onNavigate={noop} onOpenBooklet={noop} />],
    ['MultiDashaMatrixView', () => <MultiDashaMatrixView chart={chart} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['SudarshanaChakraView', () => <SudarshanaChakraView chart={chart} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['ClientConsultationDiaryView', () => <ClientConsultationDiaryView chart={chart} activeInput={activeInput} onNavigate={noop} />],
    ['TransitCalendar365View', () => <TransitCalendar365View chart={chart} onNavigate={noop} />],
    ['FinancialAstrologyView', () => <FinancialAstrologyView chart={chart} onNavigate={noop} />],
    ['SamudrikaShastraView', () => <SamudrikaShastraView chart={chart} onNavigate={noop} />],
    ['AstrocartographyView', () => <AstrocartographyView chart={chart} onNavigate={noop} />],
    ['CelebrityTwinView', () => <CelebrityTwinView chart={chart} onNavigate={noop} />],
    ['HumanDesignView', () => <HumanDesignView chart={chart} onNavigate={noop} />],
    ['VarshaphalaView', () => <VarshaphalaView chart={chart} onNavigate={noop} />],
    ['WesternAstrologyView', () => <WesternAstrologyView chart={chart} />],
    ['LifeDossierView', () => <LifeDossierView chart={chart} chartStyle="north" onChangeChartStyle={noop} onOpenMatchMaking={noop} onOpenBooklet={noop} onOpenEditor={noop} />],
    ['PredictionsView', () => <PredictionsView chart={chart} chartStyle="north" activeSubTab="deep_life" onSelectSubTab={noop} />],
    ['LifeEventTimingView', () => <LifeEventTimingView chart={chart} onNavigate={noop} />],
    ['ClassicalDoshasView', () => <ClassicalDoshasView chart={chart} onNavigate={noop} />],
    ['DashaMatrix81View', () => <DashaMatrix81View chart={chart} onNavigate={noop} />],
    ['KotaAndAyurdayaView', () => <KotaAndAyurdayaView chart={chart} onNavigate={noop} />],
    ['FortuneCalculatorsView', () => <FortuneCalculatorsView chart={chart} profiles={SAMPLE_CHARTS} onSaveProfile={noop} onNavigate={noop} initialTab="love_calculator" />],
    ['InteractivePalmistryView', () => <InteractivePalmistryView chart={chart} onNavigate={noop} />],
    ['GraphologyView', () => <GraphologyView chart={chart} />],
    ['NumerologyView', () => <NumerologyView chart={chart} onNavigate={noop} />],
    ['AstroSageToolsView', () => <AstroSageToolsView chart={chart} requestedMode={{ id: 'rashifal', nonce: 1 }} />],
    ['ParasharaKalaWorkstationPanel', () => <ParasharaKalaWorkstationPanel natalChart={chart} onLoadBenchmarkChart={noop} />],
    ['AvAstroVibeWorkstation(main)', () => <AvAstroVibeWorkstation chart={chart} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} lang="en" activeWorksheet="main" onSelectWorksheet={noop} onAddAndLoadProfile={noop} />],
    ['AvAstroVibeWorkstation(dashas)', () => <AvAstroVibeWorkstation chart={chart} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} lang="en" activeWorksheet="dashas" onSelectWorksheet={noop} onAddAndLoadProfile={noop} />],
    ['AvAstroVibeWorkstation(oracle)', () => <AvAstroVibeWorkstation chart={chart} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} lang="en" activeWorksheet="oracle" onSelectWorksheet={noop} onAddAndLoadProfile={noop} />],
    ['PlanetaryRelationshipExplorerView', () => <PlanetaryRelationshipExplorerView chart={chart} onNavigate={noop} />],
    ['CombinedEventPredictionView', () => <CombinedEventPredictionView chart={chart} onNavigate={noop} />],
    ['LifeEventsResearchLabView', () => <LifeEventsResearchLabView chart={chart} activeInput={activeInput} onNavigate={noop} />],
    ['ClassicalTextLibraryView', () => <ClassicalTextLibraryView chart={chart} onNavigate={noop} />],
    ['RuleTestingCentreView', () => <RuleTestingCentreView chart={chart} onNavigate={noop} />],
    ['DashaTransitLabView', () => <DashaTransitLabView chart={chart} onNavigate={noop} />],
    ['MuhurtaResearchCentreView', () => <MuhurtaResearchCentreView chart={chart} onNavigate={noop} />],
    ['MatchingResearchLabView', () => <MatchingResearchLabView chart={chart} activeInput={activeInput} profiles={SAMPLE_CHARTS} settings={DEFAULT_SETTINGS} onNavigate={noop} />],
    ['KundaliBookletModal', () => <KundaliBookletModal open={true} onClose={noop} chart={chart} chartStyle="north" language="en" />],
  ];

  it('keeps Muhurta Finder idle until the user requests a scan', () => {
    const html = renderWrapped(<MuhurtaPrashnaView chart={chart} initialTab="muhurta" />);
    expect(html).toContain('Find Auspicious Muhurtas');
    expect(html).toContain('Choose a start date and scan window');
    expect(html).not.toContain('Auspicious Dates (');
  });

  for (const [name, factory] of cases) {
    it(`renders ${name} without throwing`, () => {
      const html = renderWrapped(factory());
      expect(html.length).toBeGreaterThan(20);
    });
  }
});
