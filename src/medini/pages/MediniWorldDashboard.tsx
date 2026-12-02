import React from 'react';
import {
  BookOpen,
  Clock,
  Database,
  Globe,
  Landmark,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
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

      {/* Upcoming Phases Roadmap Honesty Card */}
      <div className="av-medini-workspace-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
          <Clock size={16} />
          <span>{isHi ? 'प्रगतिशील मॉड्यूल स्थिति (Phases 4–9)' : 'Module Rollout Status (Honest Engineering Registry)'}</span>
        </div>
        <div className="av-medini-status-grid">
          <div className="av-medini-info-box">
            <strong><ShieldCheck size={13} /> Phase 3 Active</strong>
            <p>World Geography DB, Multi-Candidate Country Charts, Samhita Rule Registry, PostgreSQL `medini` DDL & Offline Repository.</p>
          </div>
          <div className="av-medini-info-box">
            <strong>Phase 4 (Next)</strong>
            <p>Medini Calculation Engine (Sankranti, Samvatsara, Solar/Lunar Eclipses, Graha Yuddha, Planetary Cycles) & 9 Chart Workflows.</p>
          </div>
          <div className="av-medini-info-box">
            <strong>Phases 5–9</strong>
            <p>Classical Rule Engine, Deduplicated Historical Events + Scientific APIs (USGS/World Bank/NOAA), Comparison Engine, Immutable Forecast Snapshots & Backtesting.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
