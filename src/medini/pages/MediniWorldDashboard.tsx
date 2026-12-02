import React, { useMemo } from 'react';
import {
  Activity,
  BookOpen,
  CloudRain,
  Compass,
  Database,
  Globe,
  Landmark,
  MapPin,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
} from '../astronomy/mediniCalculationEngine';
import { computeKoormaFullReport } from '../classical/koormaAndSudarshanaEngine';
import { computeGuruShaniSynodicStatus } from '../classical/liveTopicalMundaneEngine';
import { computeNationalVimshottariTimeline } from '../classical/oathAndInaugurationEngine';
import {
  CLASSICAL_SAMHITA_RULES,
  CLASSICAL_SAMHITA_SOURCES,
} from '../classical/classicalSamhitaRegistry';
import { MediniWorldMap } from '../components/MediniWorldMap';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import {
  getRegionsForCountry,
  MEDINI_COUNTRIES,
  MEDINI_REGIONS,
} from '../geography/globalGeographyCatalog';
import type {
  ClassicalSamhitaRule,
  ContinentId,
  CountryChartCandidate,
  MediniBackendHealth,
  MediniSettings,
} from '../types';

interface MediniWorldDashboardProps {
  settings: MediniSettings;
  backendHealth: MediniBackendHealth;
  customCharts: CountryChartCandidate[];
  experimentalRules: ClassicalSamhitaRule[];
  selectedContinent: ContinentId | 'all';
  onSelectContinent: (c: ContinentId | 'all') => void;
  onSelectCountry: (countryId: string) => void;
  onNavigateMenu: (menuId: string) => void;
  isHi: boolean;
}

export const MediniWorldDashboard: React.FC<MediniWorldDashboardProps> = ({
  settings,
  backendHealth,
  customCharts,
  experimentalRules,
  selectedContinent,
  onSelectContinent,
  onSelectCountry,
  onNavigateMenu,
  isHi,
}) => {
  const selectedCountry =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const countryRegions = getRegionsForCountry(selectedCountry.countryId);
  const candidates = [
    ...getCountryChartCandidates(selectedCountry.countryId),
    ...customCharts.filter((c) => c.countryId === selectedCountry.countryId),
  ];

  const allRules = [...CLASSICAL_SAMHITA_RULES, ...experimentalRules];
  const verifiedRulesCount = allRules.filter((r) => r.ruleStatus === 'verified_source').length;

  const liveOutlook = useMemo(() => {
    const year = settings.referenceEpochYear || new Date().getUTCFullYear();
    const offsetMinutes = selectedCountry.countryId === 'IN' ? 330 : 0;
    const samvatsara = computeMediniSamvatsara({
      year,
      ayanamsha: settings.ayanamsa,
      offsetMinutes,
    });
    const nowSnap = computeMediniSnapshot({
      utcMs: Date.now(),
      latitude: selectedCountry.latitude,
      longitude: selectedCountry.longitude,
      timezone: selectedCountry.primaryTimezone,
      utcOffsetMinutes: offsetMinutes,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    const guruShani = computeGuruShaniSynodicStatus(nowSnap);
    const koorma = computeKoormaFullReport({
      mode: 'dynamic_pvnr_lunar_ny',
      year,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      latitude: selectedCountry.latitude,
      longitude: selectedCountry.longitude,
      timezone: selectedCountry.primaryTimezone,
      offsetMinutes,
      anchorLabelEn: selectedCountry.nameEn,
      customUtcMs: Date.parse(samvatsara.pratipadaUtcIso) || Date.now(),
    });
    const primaryChart = candidates.find((c) => c.isPrimaryReference) || candidates[0];
    const baseIso = primaryChart
      ? `${primaryChart.eventDateIso}T${primaryChart.localTimeHms || '00:00:00'}Z`
      : '1947-08-14T18:30:00Z';
    const vimshottari = computeNationalVimshottariTimeline({
      foundationUtcIso: baseIso,
      latitude: selectedCountry.latitude,
      longitude: selectedCountry.longitude,
      timezone: selectedCountry.primaryTimezone,
      offsetMinutes,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      referenceYear: year,
    });

    const sat = nowSnap.planets.find((p) => p.id === 'Saturn');
    const jup = nowSnap.planets.find((p) => p.id === 'Jupiter');
    const topRisks = koorma.highestRiskDirections
      .slice(0, 2)
      .map((z) => (isHi ? `${z.labelHi} (${z.nakshatraNames[0]})` : `${z.labelEn} (${z.nakshatraNames[0]})`))
      .join(' · ');

    return {
      year,
      samvatsara,
      guruShani,
      topRisks,
      activeDasha: vimshottari.activeMahadasha?.lord || '—',
      satSign: sat?.signName || '—',
      jupSign: jup?.signName || '—',
      lagnaSign: nowSnap.ascendantSignName,
    };
  }, [settings, selectedCountry, candidates, isHi]);

  return (
    <div className="av-medini-stack">
      {/* Header Banner */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <Globe size={14} />
          <span>{isHi ? 'विश्व व भारत मेदिनी डैशबोर्ड' : 'GLOBAL & INDIA MUNDANE DASHBOARD'}</span>
        </div>
        <div className="av-medini-dashboard-head">
          <div>
            <h1 className="av-medini-workspace-title">
              {isHi
                ? `${selectedCountry.nameHi} एवं वैश्विक मेदिनी अवलोकन`
                : `World Dashboard — Active Focus: ${selectedCountry.nameEn} (${selectedCountry.isoAlpha3})`}
            </h1>
            <p className="av-medini-workspace-desc">
              {isHi
                ? `सक्रिय अयनांश: ${settings.ayanamsa.toUpperCase()} · नोड: ${settings.nodeMode} · राजधानी: ${selectedCountry.capitalCity} (${selectedCountry.primaryTimezone})`
                : `Active Ayanamsha: ${settings.ayanamsa.toUpperCase()} · Node Mode: ${settings.nodeMode} · Reference Capital: ${selectedCountry.capitalCity} (${selectedCountry.primaryTimezone})`}
            </p>
          </div>
          <div className="av-medini-quick-country-bar">
            <button
              type="button"
              className={`av-medini-pill ${selectedCountry.countryId === 'IN' ? 'is-active' : ''}`}
              onClick={() => onSelectCountry('IN')}
            >
              🇮🇳 {isHi ? 'भारत' : 'India'}
            </button>
            <button
              type="button"
              className={`av-medini-pill ${selectedCountry.countryId === 'US' ? 'is-active' : ''}`}
              onClick={() => onSelectCountry('US')}
            >
              🇺🇸 {isHi ? 'अमेरिका' : 'USA'}
            </button>
            <button
              type="button"
              className={`av-medini-pill ${selectedCountry.countryId === 'GB' ? 'is-active' : ''}`}
              onClick={() => onSelectCountry('GB')}
            >
              🇬🇧 {isHi ? 'यूके' : 'UK'}
            </button>
            <button
              type="button"
              className={`av-medini-pill ${selectedCountry.countryId === 'CN' ? 'is-active' : ''}`}
              onClick={() => onSelectCountry('CN')}
            >
              🇨🇳 {isHi ? 'चीन' : 'China'}
            </button>
          </div>
        </div>

        {/* Interactive World Map */}
        <MediniWorldMap
          selectedContinent={selectedContinent}
          selectedCountryId={selectedCountry.countryId}
          regionsForCountry={countryRegions}
          onSelectContinent={onSelectContinent}
          onSelectCountry={onSelectCountry}
          isHi={isHi}
        />
      </div>

      {/* Plain-Language Live Predictions Outlook (Hindi & English) */}
      <div className="av-medini-workspace-card">
        <div className="av-medini-card-head">
          <div>
            <div className="av-medini-workspace-badge">
              <Sparkles size={14} />
              <span>
                {isHi
                  ? `${selectedCountry.nameHi} — ${liveOutlook.year} मेदिनी भविष्यफल सारांश`
                  : `${selectedCountry.nameEn} — ${liveOutlook.year} LIVE MUNDANE PREDICTIONS`}
              </span>
            </div>
            <h2 style={{ margin: '8px 0 4px', fontSize: 17 }}>
              {isHi
                ? `संवत्सर: ${liveOutlook.samvatsara.samvatsaraNameHi} | राजा: ${liveOutlook.samvatsara.rajaLord} · मंत्री: ${liveOutlook.samvatsara.mantriLord}`
                : `Samvatsara: ${liveOutlook.samvatsara.samvatsaraNameEn} | Raja: ${liveOutlook.samvatsara.rajaLord} · Mantri: ${liveOutlook.samvatsara.mantriLord}`}
            </h2>
          </div>
          <button
            type="button"
            className="av-medini-btn-primary"
            onClick={() => onNavigateMenu('event-monitor')}
          >
            <Activity size={14} />
            <span>{isHi ? 'लाइव RSS व वैश्विक घटनाएँ देखें' : 'Live RSS & Global Events'}</span>
          </button>
        </div>

        <div className="av-medini-prediction-grid">
          <div className="av-medini-prediction-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#0f766e' }}>
              <Landmark size={15} />
              <span>{isHi ? '1. शासन व राजनीति भविष्यफल' : '1. Governance & Political Outlook'}</span>
            </div>
            <p style={{ fontSize: 12.5, margin: 0, lineHeight: 1.55 }}>
              {isHi
                ? `${selectedCountry.nameHi} की सक्रिय ${liveOutlook.activeDasha} महादशा तथा वर्ष के राजा (${liveOutlook.samvatsara.rajaLord}) व मंत्री (${liveOutlook.samvatsara.mantriLord}) का संयोग नीतिगत निर्णयों में सख्ती व प्रशासनिक फेरबदल का संकेत देता है। वर्तमान लग्न ${liveOutlook.lagnaSign} है।`
                : `Active ${liveOutlook.activeDasha} Mahadasha combined with Raja (${liveOutlook.samvatsara.rajaLord}) & Mantri (${liveOutlook.samvatsara.mantriLord}) indicates assertive executive policy, institutional restructuring, and coalition balancing.`}
            </p>
            <button type="button" className="av-medini-action-link" onClick={() => onNavigateMenu('nav-varsh-cabinet')}>
              {isHi ? '11-अधिकारी मंत्रिमंडल देखें →' : 'Open 11-Adhikari Cabinet →'}
            </button>
          </div>

          <div className="av-medini-prediction-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#0369a1' }}>
              <TrendingUp size={15} />
              <span>{isHi ? '2. अर्थव्यवस्था, बाज़ार व कमोडिटी' : '2. Economy, Markets & Commodities'}</span>
            </div>
            <p style={{ fontSize: 12.5, margin: 0, lineHeight: 1.55 }}>
              {isHi
                ? `गुरु (${liveOutlook.jupSign}) व शनि (${liveOutlook.satSign}) का संयोग ${liveOutlook.guruShani.phaseLabelHi} (${liveOutlook.guruShani.cycleProgressPct}%) दर्शाता है। सोना, अनाज और धातुओं में चक्रीय उतार-चढ़ाव व अर्घ-कांड तेजी-मंदी संभावित है।`
                : `Jupiter (${liveOutlook.jupSign}) & Saturn (${liveOutlook.satSign}) sit in ${liveOutlook.guruShani.phaseLabelEn} (${liveOutlook.guruShani.cycleProgressPct}% cycle). Expect rotational volatility in bullion, grains & industrial metals.`}
            </p>
            <button type="button" className="av-medini-action-link" onClick={() => onNavigateMenu('economy-financial')}>
              {isHi ? 'तेजी-मंदी व बाज़ार देखें →' : 'Open Argha Teji-Mandi →'}
            </button>
          </div>

          <div className="av-medini-prediction-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#15803d' }}>
              <CloudRain size={15} />
              <span>{isHi ? '3. मानसून, मौसम व कृषि संकेत' : '3. Monsoon, Weather & Crops'}</span>
            </div>
            <p style={{ fontSize: 12.5, margin: 0, lineHeight: 1.55 }}>
              {isHi
                ? `संहिता मौसम गणना (नव-मेघ, रोहिणी वास, 4 स्तम्भ व सप्तनाड़ी) के अनुसार मानसून वितरण क्षेत्रीय विविधता दिखाएगा। खरीफ व रबी फसलों की पुष्टि आधिकारिक IMD आंकड़ों से साथ में जाँचें।`
                : `Samhita Meteorology (9 Megha, Rohini Vasa, 4 Stambhas & Sapta Nadi) shows regionally varied rainfall distribution; pair seasonal Kharif/Rabi signals with official IMD bulletins.`}
            </p>
            <button type="button" className="av-medini-action-link" onClick={() => onNavigateMenu('weather-agriculture')}>
              {isHi ? 'मौसम व मेघ रिपोर्ट देखें →' : 'Open Meteorology Report →'}
            </button>
          </div>

          <div className="av-medini-prediction-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#b45309' }}>
              <Compass size={15} />
              <span>{isHi ? '4. कूर्म चक्र संवेदनशील दिशाएँ व जोखिम' : '4. Koorma Sensitive Regions & Alerts'}</span>
            </div>
            <p style={{ fontSize: 12.5, margin: 0, lineHeight: 1.55 }}>
              {isHi
                ? `डायनामिक कूर्म चक्र व सर्वतोभद्र वेध में मुख्य संवेदनशील दिशाएँ: ${liveOutlook.topRisks || 'संतुलित'}। इन क्षेत्रों में भूकंप/मौसम/परिवहन अलर्ट पर लाइव नज़र रखें।`
                : `Dynamic Koorma Chakra + Sarvatobhadra Vedha highlights higher sensitivity in: ${liveOutlook.topRisks || 'Balanced'}. Track live USGS/GDACS/RSS feeds for real-time telemetry.`}
            </p>
            <button type="button" className="av-medini-action-link" onClick={() => onNavigateMenu('koorma-sudarshana')}>
              {isHi ? 'कूर्म चक्र व सुदर्शन दशा →' : 'Open Koorma & SC Dasha →'}
            </button>
          </div>
        </div>

        <div className="av-medini-alert-banner">
          <ShieldAlert size={14} />
          <span>
            {isHi
              ? 'स्पष्टीकरण: उपरोक्त संकेत शास्त्रीय मेदिनी ज्योतिष पर आधारित अनुसंधान सारांश हैं। वास्तविक आपदा/मौसम/वित्तीय निर्णय केवल आधिकारिक सरकारी एजेंसियों (IMD, USGS, RBI, WHO) के आधार पर लें।'
              : 'Transparency Note: These are classical Medini Jyotish research outlooks — never deterministic guarantees and never a substitute for official IMD, USGS, RBI, or WHO warnings.'}
          </span>
        </div>
      </div>

      {/* Live Infrastructure & Foundation Summary Cards */}
      <div className="av-medini-status-grid">
        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
            <Landmark size={16} />
            <span>{isHi ? 'चयनित देश व चार्ट उम्मीदवार' : 'Selected Country & Candidate Charts'}</span>
          </div>
          <div className="av-medini-stat-num">{candidates.length}</div>
          <p className="av-medini-workspace-desc">
            {candidates[0]
              ? `${isHi ? candidates[0].labelHi : candidates[0].labelEn} (${formatDateDmy(candidates[0].eventDateIso)}) · ${candidates[0].timeReliability}`
              : isHi
                ? 'उम्मीदवार चार्ट जोड़ें'
                : 'Add candidate chart in Country Analysis'}
          </p>
          <button
            type="button"
            className="av-medini-action-link"
            onClick={() => onNavigateMenu('country-analysis')}
          >
            {isHi ? 'देश-वार चार्ट खोलें →' : 'Open Country Charts →'}
          </button>
        </div>

        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
            <MapPin size={16} />
            <span>{isHi ? 'वैश्विक भूगोल व क्षेत्रीय स्तर' : 'Global Geography & Regions'}</span>
          </div>
          <div className="av-medini-stat-num">
            {MEDINI_COUNTRIES.length} / {MEDINI_REGIONS.length}
          </div>
          <p className="av-medini-workspace-desc">
            {isHi
              ? `${selectedCountry.nameHi} के लिए ${countryRegions.length} राज्य/कृषि/तटीय क्षेत्र उपलब्ध`
              : `${countryRegions.length} mapped sub-national / agro / coastal zones for ${selectedCountry.nameEn}`}
          </p>
          <button
            type="button"
            className="av-medini-action-link"
            onClick={() => onNavigateMenu('regional-analysis')}
          >
            {isHi ? 'क्षेत्रीय एक्सप्लोरर खोलें →' : 'Open Regional Explorer →'}
          </button>
        </div>

        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
            <BookOpen size={16} />
            <span>{isHi ? 'शास्त्रीय संहिता नियम संग्रह' : 'Classical Research Registry'}</span>
          </div>
          <div className="av-medini-stat-num">
            {verifiedRulesCount} / {allRules.length}
          </div>
          <p className="av-medini-workspace-desc">
            {isHi
              ? `${CLASSICAL_SAMHITA_SOURCES.length} मूल स्रोत · प्रत्येक नियम पर प्रामाणिकता टैग`
              : `${CLASSICAL_SAMHITA_SOURCES.length} primary sources · Explicit status classification enforced`}
          </p>
          <button
            type="button"
            className="av-medini-action-link"
            onClick={() => onNavigateMenu('classical-library')}
          >
            {isHi ? 'शास्त्रीय पुस्तकालय खोलें →' : 'Open Classical Library →'}
          </button>
        </div>

        <div className="av-medini-workspace-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
            <Database size={16} />
            <span>{isHi ? 'डेटाबेस व सिंक स्थिति' : 'Storage & Schema Status'}</span>
          </div>
          <div className="av-medini-stat-num" style={{ fontSize: '18px' }}>
            {backendHealth.storageMode === 'postgres' ? 'PostgreSQL Active' : 'Offline + Schema Ready'}
          </div>
          <p className="av-medini-workspace-desc">{backendHealth.note}</p>
          <button
            type="button"
            className="av-medini-action-link"
            onClick={() => onNavigateMenu('data-sources-settings')}
          >
            {isHi ? 'डेटा स्रोत व सेटिंग्स देखें →' : 'Configure Settings & Sources →'}
          </button>
        </div>
      </div>

    </div>
  );
};
