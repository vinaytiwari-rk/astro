export type MediniEventCategory =
  | 'politics'
  | 'elections'
  | 'government_changes'
  | 'wars'
  | 'international_conflicts'
  | 'diplomatic_agreements'
  | 'economic_crises'
  | 'inflation'
  | 'currency_changes'
  | 'natural_disasters'
  | 'earthquakes'
  | 'volcanic_activity'
  | 'floods'
  | 'droughts'
  | 'cyclones'
  | 'weather_events'
  | 'agriculture'
  | 'food_security'
  | 'public_health'
  | 'scientific_space_events'
  | 'major_social_developments';

export const MEDINI_EVENT_CATEGORIES: ReadonlyArray<{
  id: MediniEventCategory;
  labelEn: string;
  labelHi: string;
  domain: 'geopolitics' | 'economy' | 'disasters' | 'weather_agri' | 'society_science';
}> = [
  { id: 'politics', labelEn: 'Politics & Governance', labelHi: 'राजनीति व शासन', domain: 'geopolitics' },
  { id: 'elections', labelEn: 'Elections & Mandates', labelHi: 'चुनाव व जनादेश', domain: 'geopolitics' },
  { id: 'government_changes', labelEn: 'Government Changes', labelHi: 'सत्ता परिवर्तन', domain: 'geopolitics' },
  { id: 'wars', labelEn: 'Wars & Armed Conflicts', labelHi: 'युद्ध व सशस्त्र संघर्ष', domain: 'geopolitics' },
  { id: 'international_conflicts', labelEn: 'International Conflicts', labelHi: 'अंतरराष्ट्रीय तनाव', domain: 'geopolitics' },
  { id: 'diplomatic_agreements', labelEn: 'Diplomatic Agreements & Treaties', labelHi: 'राजनयिक संधियाँ', domain: 'geopolitics' },
  { id: 'economic_crises', labelEn: 'Economic Crises & Shocks', labelHi: 'आर्थिक संकट', domain: 'economy' },
  { id: 'inflation', labelEn: 'Inflation & Price Surges', labelHi: 'मुद्रास्फीति', domain: 'economy' },
  { id: 'currency_changes', labelEn: 'Currency & Monetary Shifts', labelHi: 'मुद्रा व मौद्रिक परिवर्तन', domain: 'economy' },
  { id: 'natural_disasters', labelEn: 'Natural Disasters (General)', labelHi: 'प्राकृतिक आपदाएँ', domain: 'disasters' },
  { id: 'earthquakes', labelEn: 'Earthquakes (Seismic)', labelHi: 'भूकंप', domain: 'disasters' },
  { id: 'volcanic_activity', labelEn: 'Volcanic Activity', labelHi: 'ज्वालामुखी गतिविधि', domain: 'disasters' },
  { id: 'floods', labelEn: 'Floods & Inundation', labelHi: 'बाढ़', domain: 'disasters' },
  { id: 'droughts', labelEn: 'Droughts & Water Scarcity', labelHi: 'सूखा व जल संकट', domain: 'weather_agri' },
  { id: 'cyclones', labelEn: 'Cyclones, Hurricanes & Typhoons', labelHi: 'चक्रवात व तूफ़ान', domain: 'disasters' },
  { id: 'weather_events', labelEn: 'Extreme Weather Events', labelHi: 'चरम मौसमी घटनाएँ', domain: 'weather_agri' },
  { id: 'agriculture', labelEn: 'Agriculture & Crop Output', labelHi: 'कृषि व फसल उत्पादन', domain: 'weather_agri' },
  { id: 'food_security', labelEn: 'Food Security & Supply', labelHi: 'खाद्य सुरक्षा व आपूर्ति', domain: 'weather_agri' },
  { id: 'public_health', labelEn: 'Public Health & Epidemics', labelHi: 'जन-स्वास्थ्य व महामारी', domain: 'society_science' },
  { id: 'scientific_space_events', labelEn: 'Scientific & Space Milestones', labelHi: 'वैज्ञानिक व अंतरिक्ष घटनाएँ', domain: 'society_science' },
  { id: 'major_social_developments', labelEn: 'Major Social Developments', labelHi: 'प्रमुख सामाजिक परिवर्तन', domain: 'society_science' },
];

export type MediniEventVerificationStatus = 'verified' | 'unverified' | 'disputed';
export type MediniEventSeverity = 'low' | 'moderate' | 'high' | 'critical';

export interface MediniEventSourceRecord {
  providerId: string;
  providerName: string;
  externalRecordId?: string;
  sourceUrl?: string;
  /** Timestamp when the source published/recorded the report (kept distinct from event start time). */
  publishedAtUtc: string;
  retrievedAtUtc: string;
  notes?: string;
}

export interface MediniHistoricalEvent {
  id: string;
  dedupeFingerprint: string;
  title: string;
  summary: string;
  category: MediniEventCategory;
  countryId: string;
  regionId?: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  /** Physical / historical occurrence start timestamp in UTC ISO-8601. */
  eventStartUtc: string;
  /** Physical / historical occurrence end timestamp in UTC ISO-8601 (if range). */
  eventEndUtc?: string;
  /** Local occurrence timestamp (e.g. YYYY-MM-DDTHH:mm:ss+05:30). */
  localTimeIso?: string;
  timezoneId: string;
  severity: MediniEventSeverity;
  numericValue?: number;
  numericUnit?: string;
  verificationStatus: MediniEventVerificationStatus;
  /** Earliest source publication timestamp associated with this record. */
  publishedAtUtc: string;
  sources: MediniEventSourceRecord[];
  tags?: string[];
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface MediniEventInput {
  id?: string;
  title: string;
  summary: string;
  category: MediniEventCategory;
  countryId: string;
  regionId?: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  eventStartUtc: string;
  eventEndUtc?: string;
  localTimeIso?: string;
  timezoneId?: string;
  severity?: MediniEventSeverity;
  numericValue?: number;
  numericUnit?: string;
  verificationStatus?: MediniEventVerificationStatus;
  tags?: string[];
  source: MediniEventSourceRecord;
}

export interface MediniEventFilter {
  category?: MediniEventCategory | 'all';
  countryId?: string | 'all';
  regionId?: string | 'all';
  verificationStatus?: MediniEventVerificationStatus | 'all';
  fromUtc?: string;
  toUtc?: string;
  searchQuery?: string;
}

export interface MediniEventIngestResult {
  insertedCount: number;
  mergedDuplicateCount: number;
  rejectedCount: number;
  errors: string[];
  events: MediniHistoricalEvent[];
}

export type MediniProviderAvailability =
  | 'active_public_api'
  | 'key_required'
  | 'manual_import_only'
  | 'unavailable';

export interface MediniExternalProviderDescriptor {
  id: string;
  name: string;
  organization: string;
  categoryCoverage: string[];
  availability: MediniProviderAvailability;
  endpointUrl?: string;
  authRequirement: 'none' | 'api_key_or_registration' | 'official_portal_download';
  rateLimitNote: string;
  termsNote: string;
  lastCheckedUtc?: string;
  lastError?: string;
}

export interface MediniScientificIndicatorRecord {
  id: string;
  providerId: string;
  providerName: string;
  indicatorCode: string;
  indicatorName: string;
  countryId: string;
  countryName: string;
  year: number;
  periodLabel: string;
  value: number;
  unit: string;
  sourceUrl?: string;
  retrievedAtUtc: string;
}
