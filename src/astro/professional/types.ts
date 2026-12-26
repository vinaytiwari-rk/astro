/**
 * Professional Multi-Method Astrology System — Core Types & Contracts
 *
 * Strictly separates:
 * - Lifecycle status: catalogued | implemented | evaluated | source_verified | independently_validated
 * - Traditional evidence strength (NOT empirical probability!)
 * - Vedic sidereal analysis vs. Western tropical analysis
 * - Direct house indicators vs. derived-house (Bhavat-Bhavam) interpretations
 */

import type { DivisionalChartId, NineGrahaId, SevenPlanetId } from '../types';

export type ProfessionalDomainId =
  | 'self-personality'
  | 'parents'
  | 'siblings'
  | 'children'
  | 'spouse-marriage'
  | 'friends-social'
  | 'sexuality-intimacy'
  | 'home-property'
  | 'vehicles-luxury'
  | 'hobbies-interests'
  | 'marital-affairs'
  | 'education-intelligence'
  | 'profession-career'
  | 'financial-wealth'
  | 'health-vitality'
  | 'travel-migration'
  | 'life-events-timing'
  | 'sanyasa-renunciation';

export type SourceVerificationStatus =
  | 'source_verified'
  | 'source_verification_pending'
  | 'derived_heuristic'
  | 'unavailable';

export type RuleLifecycleStatus =
  | 'catalogued'
  | 'implemented'
  | 'evaluated'
  | 'source_verified'
  | 'independently_validated';

export type EvidenceStrengthLabel =
  | 'Strong Traditional Indicators'
  | 'Moderate Traditional Indicators'
  | 'Limited Traditional Indicators'
  | 'Conflicting Indicators'
  | 'Insufficient Evidence';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface ClassicalSourceRef {
  id: string;
  text: string;
  author?: string;
  tradition: 'Parashari' | 'Jaimini' | 'Tajika' | 'Hellenistic' | 'Western Modern' | 'Derived Method';
  chapter?: string;
  verseOrSutra?: string;
  sanskrit?: string;
  translation?: string;
  interpretation: string;
  formula: string;
  requiredInputs: string[];
  conditionsAndExceptions?: string;
  status: SourceVerificationStatus;
  lifecycle: RuleLifecycleStatus;
  notes?: string;
}

export interface PlanetaryEvidenceRow {
  body: string;
  roleEn: string;
  roleHi: string;
  system: 'Vedic (Sidereal)' | 'Western (Tropical)';
  sign: string;
  signHi: string;
  degreeStr: string;
  house: number;
  dignity: string;
  shadbalaRatio: number | null;
  vimshopaka: number | null;
  isRetrograde: boolean;
  isCombust: boolean;
  karakaRole: string | null;
  dispositor: string | null;
}

export interface DivisionalEvidenceRow {
  varga: DivisionalChartId;
  nameEn: string;
  nameHi: string;
  focusHouse: number;
  houseSignEn: string;
  houseSignHi: string;
  houseLord: SevenPlanetId | null;
  lordHouseInVarga: number | null;
  lordDignityInVarga: string;
  occupants: string[];
  relevanceEn: string;
  relevanceHi: string;
}

export interface TimingWindowEntry {
  system: 'Vimshottari' | 'Chara Dasha' | 'Annual Profection' | 'Zodiacal Releasing' | 'Firdaria' | 'Transit' | 'Canonical Marriage';
  labelEn: string;
  labelHi: string;
  periodStr: string;
  status: 'active_now' | 'upcoming' | 'past' | 'calculated' | 'unavailable';
  detailEn: string;
  detailHi: string;
}

export interface DomainFinding {
  id: string;
  titleEn: string;
  titleHi: string;
  findingEn: string;
  findingHi: string;
  whyEn: string;
  whyHi: string;
  method: 'Parashari' | 'Jaimini' | 'Divisional' | 'Western Tropical' | 'Hellenistic' | 'Cross-Method';
  indicatorType: 'direct' | 'derived_house' | 'timing' | 'speculative_traditional';
  polarity: 'supportive' | 'challenging' | 'mixed' | 'neutral';
  sourceIds: string[];
}

export interface DerivedHouseNote {
  labelEn: string;
  labelHi: string;
  baseHouse: number;
  offsetCount: number;
  resultingHouse: number;
  formulaStr: string;
  caveatEn: string;
  caveatHi: string;
}

export interface WesternDomainAnalysis {
  houseSystemLabel: string;
  sect: 'Day Chart (Diurnal)' | 'Night Chart (Nocturnal)';
  sectHi: string;
  focusPlacements: Array<{
    body: string;
    sign: string;
    signHi: string;
    degreeStr: string;
    house: number;
    essentialDignity: string;
    isRetrograde: boolean;
  }>;
  keyAspects: Array<{
    pair: string;
    aspect: string;
    orbDeg: number;
    nature: string;
    interpretationEn: string;
  }>;
  profectionSummaryEn: string;
  profectionSummaryHi: string;
  lotSummaryEn: string;
  lotSummaryHi: string;
  progressionNoteEn: string;
  progressionNoteHi: string;
}

export interface VedicDomainAnalysis {
  housesEvaluated: Array<{
    house: number;
    labelEn: string;
    labelHi: string;
    signEn: string;
    signHi: string;
    lord: SevenPlanetId;
    lordHouse: number;
    lordDignity: string;
    lordShadbalaRatio: number | null;
    savBindus: number | null;
    occupants: string[];
    beneficAspects: string[];
    maleficAspects: string[];
    strengthTier: 'strong' | 'moderate' | 'mixed' | 'strained';
  }>;
  jaiminiNotesEn: string[];
  jaiminiNotesHi: string[];
  derivedHouses: DerivedHouseNote[];
  yogasMatched: Array<{ name: string; category: string; noteEn: string }>;
}

export interface ProfessionalDomainMeta {
  id: ProfessionalDomainId;
  code: string;
  titleEn: string;
  titleHi: string;
  shortEn: string;
  shortHi: string;
  primaryHouses: number[];
  primaryVargas: DivisionalChartId[];
  primaryKarakas: NineGrahaId[];
}

export interface ProfessionalDomainReport {
  domain: ProfessionalDomainMeta;
  generatedAtIso: string;
  birthTimeMissing: boolean;
  // 1. Executive Summary
  executiveSummary: BilingualText;
  // 2. Main Findings (traceable WHY)
  mainFindings: DomainFinding[];
  // 3. Vedic Classical Analysis
  vedicAnalysis: VedicDomainAnalysis;
  // 4. Western Analysis (independent tropical)
  westernAnalysis: WesternDomainAnalysis;
  // 5. Supporting Planetary & House Evidence
  planetaryEvidence: PlanetaryEvidenceRow[];
  // 6. Divisional Chart Evidence
  divisionalEvidence: DivisionalEvidenceRow[];
  // 7. Dasha & Timing Analysis
  timingAnalysis: TimingWindowEntry[];
  // 8. Supporting & Contradictory Indicators
  supportingFactors: BilingualText[];
  contradictoryFactors: BilingualText[];
  // 9. Classical Source References
  classicalReferences: ClassicalSourceRef[];
  // 10. Final Synthesis
  finalSynthesis: BilingualText;
  // 11. Evidence Strength (qualitative, NOT probability)
  evidenceStrength: EvidenceStrengthLabel;
  evidenceStrengthReason: BilingualText;
  // 12. Limitations & Missing Data
  limitations: BilingualText[];
  // Contextual Intelligence Report (Universal Life Circumstances Engine)
  contextReport?: import('./lifeContext').DomainContextEvaluation;
  // Traceability counts
  sourceVerificationCounts: {
    sourceVerified: number;
    pendingVerification: number;
    derivedHeuristic: number;
    unavailable: number;
  };
}

export interface IntegratedLifeAnalysisReport {
  generatedAtIso: string;
  birthTimeMissing: boolean;
  overallOverview: BilingualText;
  domainSummaries: Array<{
    domain: ProfessionalDomainMeta;
    evidenceStrength: EvidenceStrengthLabel;
    headlineEn: string;
    headlineHi: string;
    supportingCount: number;
    contradictoryCount: number;
  }>;
  crossDomainTimingHighlights: TimingWindowEntry[];
  keyConvergences: BilingualText[];
  keyDivergences: BilingualText[];
  crossDomain?: import('./crossDomainEngines').CrossDomainIntelligenceReport;
  limitations: BilingualText[];
}
