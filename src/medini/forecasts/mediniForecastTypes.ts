import type { MediniEventCategory } from '../events/historicalEventTypes';
import type { ClassicalRuleStatus } from '../types';

export type MediniForecastReportType =
  | 'annual_samvatsara'
  | 'monthly_sankranti'
  | 'ardra_monsoon'
  | 'eclipse_window'
  | 'national_cycle';

export type MediniVerificationOutcome =
  | 'match'
  | 'partial_match'
  | 'miss'
  | 'false_positive'
  | 'inconclusive';

export interface MediniExpectedCriterion {
  criterionId: string;
  category: MediniEventCategory | 'macro_indicator';
  geographicScope: string;
  timeWindowStart: string;
  timeWindowEnd: string;
  measurableCondition: string;
}

export interface MediniForecastRuleProvenance {
  ruleId: string;
  chapterRef: string;
  ruleStatus: ClassicalRuleStatus;
  ruleVersion: number;
  evaluationState: 'matched' | 'partial' | 'not_matched' | 'contradictory';
  indicatedOutcome: string;
}

export interface MediniForecastDraft {
  reportType: MediniForecastReportType;
  title: string;
  countryId: string;
  regionId?: string | null;
  periodStart: string;
  periodEnd: string;
  year: number;
  month?: number;
  snapshotSummary: string;
  originalText: string;
  expectedCriteria: MediniExpectedCriterion[];
  ruleProvenance: MediniForecastRuleProvenance[];
  uncertainties: string;
  limitations: string;
  engineVersion: string;
}

export interface MediniPublishedForecast extends MediniForecastDraft {
  readonly forecastId: string;
  readonly parentForecastId: string | null;
  readonly forecastVersion: number;
  readonly contentIntegrityHash: string;
  readonly publishedAtUtc: string;
  readonly isImmutable: true;
}

export interface MediniVerificationRecord {
  verificationId: string;
  forecastId: string;
  matchedEventId?: string | null;
  matchedEventTitle?: string | null;
  outcome: MediniVerificationOutcome;
  reviewer: string;
  reviewNotes: string;
  verifiedAtUtc: string;
}

export interface MediniVerificationSummaryStats {
  totalVerifications: number;
  matchCount: number;
  partialCount: number;
  missCount: number;
  falsePositiveCount: number;
  inconclusiveCount: number;
  decidedCount: number;
  rawHitRatio: number | null;
  smallSampleDisclosure: string;
}
