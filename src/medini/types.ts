import type { AyanamsaId, NodeMode } from '../astro/types';

export type ContinentId =
  | 'asia'
  | 'europe'
  | 'north_america'
  | 'south_america'
  | 'africa'
  | 'oceania';

export type MediniRegionType =
  | 'world'
  | 'continent'
  | 'country'
  | 'state'
  | 'district'
  | 'city'
  | 'border_region'
  | 'agricultural_region'
  | 'coastal_region';

export interface MediniCountry {
  countryId: string;
  isoAlpha2: string;
  isoAlpha3: string;
  nameEn: string;
  nameHi: string;
  continent: ContinentId;
  capitalCity: string;
  latitude: number;
  longitude: number;
  primaryTimezone: string;
  sourceName: string;
  svgX: number; // Normalized equirectangular SVG overlay coordinate (0..1000)
  svgY: number; // Normalized equirectangular SVG overlay coordinate (0..500)
}

export interface MediniRegionNode {
  regionId: string;
  countryId: string | null;
  parentRegionId: string | null;
  regionType: MediniRegionType;
  nameEn: string;
  nameHi: string;
  latitude: number;
  longitude: number;
  timezone: string;
  validFrom?: string;
  validTo?: string;
  sourceName: string;
  notes?: string;
}

export type CountryChartEventType =
  | 'independence'
  | 'constitution'
  | 'republic'
  | 'foundation'
  | 'federation'
  | 'reunification';

export type TimeReliabilityLevel =
  | 'exact_recorded'
  | 'ceremonial_midnight'
  | 'approximate_historical'
  | 'disputed';

export interface CountryChartCandidate {
  chartId: string;
  countryId: string;
  eventType: CountryChartEventType;
  labelEn: string;
  labelHi: string;
  eventDateIso: string; // YYYY-MM-DD
  localTimeHms: string | null; // null if historical time unknown
  timezone: string;
  utcOffsetMinutes?: number;
  locationName: string;
  latitude: number;
  longitude: number;
  timeReliability: TimeReliabilityLevel;
  isPrimaryReference: boolean;
  historicalSource: string;
  uncertaintyNotesEn: string;
  uncertaintyNotesHi: string;
}

export type ClassicalRuleStatus =
  | 'verified_source'
  | 'interpretation'
  | 'experimental'
  | 'retired';

export type MediniRuleCategory =
  | 'planetary_movements'
  | 'planetary_conjunctions'
  | 'graha_yuddha'
  | 'nakshatra_desha'
  | 'annual_samvatsara'
  | 'rainfall_weather'
  | 'agriculture_crops'
  | 'commodities_argha'
  | 'comets_omens'
  | 'eclipses_grahana';

export interface ClassicalSamhitaSource {
  sourceId: string;
  bookTitleEn: string;
  bookTitleSa: string;
  author: string;
  edition: string;
  publicationYear?: number;
  sourceReference: string;
  verificationNotes: string;
}

export interface ClassicalRuleConditionSpec {
  key: string;
  operator: 'in' | 'equals' | 'conjunction' | 'aspect' | 'eclipse_in_sign' | 'war' | 'custom';
  valueSummary: string;
}

export interface ClassicalSamhitaRule {
  ruleId: string;
  sourceId: string;
  chapterRef: string;
  verseRef: string;
  sanskritText?: string;
  verifiedTranslation: string;
  explanationEn: string;
  explanationHi: string;
  conditions: ClassicalRuleConditionSpec[];
  applicableCategory: MediniRuleCategory;
  applicableGeography: string;
  indicatedOutcome: string;
  timePeriod?: string;
  ruleStatus: ClassicalRuleStatus;
  reviewer: string;
  sourceReference: string;
}

export interface MediniSettings {
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
  selectedCountryId: string;
  selectedRegionId: string | null;
  referenceEpochYear: number;
}

export interface MediniBackendHealth {
  storageMode: 'postgres' | 'fallback_offline';
  postgresConfigured: boolean;
  mediniSchemaReady: boolean;
  adminWritesEnabled: boolean;
  checkedAtIso: string;
  note: string;
}
