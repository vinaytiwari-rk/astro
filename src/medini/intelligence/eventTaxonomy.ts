import type {
  MediniEventCategory,
  MediniEventInput,
  MediniEventSeverity,
  MediniEventVerificationStatus,
} from '../events/historicalEventTypes';
import type { AyanamsaId } from '../../astro/types';

/**
 * Complete 20-Department Event Domain Taxonomy for AV Medini Global Events Intelligence.
 * Maps granular real-world incidents cleanly without bloating Personal Astrology.
 */
export type GlobalEventDomainId =
  | 'politics'
  | 'geopolitics'
  | 'war_military'
  | 'earth_geology'
  | 'water_flood'
  | 'weather_climate'
  | 'air_accidents'
  | 'land_accidents'
  | 'water_accidents'
  | 'industrial_disasters'
  | 'economy'
  | 'financial_markets'
  | 'agriculture'
  | 'public_health'
  | 'society'
  | 'science_space'
  | 'infrastructure'
  | 'institutions'
  | 'maritime_trade'
  | 'environment';

export type VerificationTier =
  | 'level_1_detected'
  | 'level_2_corroborated'
  | 'level_3_officially_confirmed';

export type EventLifecycleStatus =
  | 'developing'
  | 'updated'
  | 'corrected'
  | 'disputed'
  | 'retracted'
  | 'inconclusive';

export type SourceTrustTier =
  | 'official_agency'
  | 'wire_aggregator'
  | 'scientific_telemetry'
  | 'manual_archive';

export type AstrologyAnalysisStatus =
  | 'pending'
  | 'computed'
  | 'skipped_unconfirmed';

export interface EventDomainDefinition {
  id: GlobalEventDomainId;
  labelEn: string;
  labelHi: string;
  departmentGroup: 'C_GOV_GEO' | 'D_NATURAL' | 'E_ACCIDENTS_HUMAN' | 'F_ECONOMY_RESOURCES';
  subcategories: ReadonlyArray<{
    id: string;
    labelEn: string;
    labelHi: string;
  }>;
  legacyCategory: MediniEventCategory;
  classicalSamhitaFocusEn: string;
  classicalSamhitaFocusHi: string;
}

export const GLOBAL_EVENT_DOMAINS: ReadonlyArray<EventDomainDefinition> = [
  {
    id: 'politics',
    labelEn: 'Politics & Governance',
    labelHi: 'राजनीति व शासन',
    departmentGroup: 'C_GOV_GEO',
    legacyCategory: 'elections',
    classicalSamhitaFocusEn: '10th house / Lagna, Sun, Saturn, Oath & Election charts',
    classicalSamhitaFocusHi: 'दशम भाव / लग्न, सूर्य, शनि, शपथ व चुनाव कुंडली',
    subcategories: [
      { id: 'national_election', labelEn: 'National / State Election', labelHi: 'राष्ट्रीय / राज्य चुनाव' },
      { id: 'oath_swearing_in', labelEn: 'Oath & Swearing-in Ceremony', labelHi: 'शपथ ग्रहण समारोह' },
      { id: 'cabinet_reshuffle', labelEn: 'Government / Cabinet Change', labelHi: 'सरकार / मंत्रिमंडल परिवर्तन' },
      { id: 'constitutional_bill', labelEn: 'Parliament & Constitutional Act', labelHi: 'संसद व संवैधानिक निर्णय' },
    ],
  },
  {
    id: 'geopolitics',
    labelEn: 'Geopolitics & Diplomacy',
    labelHi: 'भू-राजनीति व कूटनीति',
    departmentGroup: 'C_GOV_GEO',
    legacyCategory: 'diplomatic_agreements',
    classicalSamhitaFocusEn: '7th/9th houses, Mercury-Jupiter diplomacy & alliances',
    classicalSamhitaFocusHi: 'सप्तम/नवम भाव, बुध-गुरु कूटनीति व अंतरराष्ट्रीय समझौते',
    subcategories: [
      { id: 'treaty_summit', labelEn: 'Treaty & Diplomatic Summit', labelHi: 'संधि व कूटनीतिक शिखर सम्मेलन' },
      { id: 'sanctions_tariff', labelEn: 'Sanctions & Diplomatic Freeze', labelHi: 'प्रतिबंध व कूटनीतिक तनाव' },
      { id: 'border_dispute', labelEn: 'Border Negotiation / Dispute', labelHi: 'सीमा वार्ता / विवाद' },
    ],
  },
  {
    id: 'war_military',
    labelEn: 'War & Military Conflict',
    labelHi: 'युद्ध व सैन्य संघर्ष',
    departmentGroup: 'C_GOV_GEO',
    legacyCategory: 'wars',
    classicalSamhitaFocusEn: 'Mars, Rahu, 6th/7th/8th houses, Senadhipati & Graha Yuddha',
    classicalSamhitaFocusHi: 'मंगल, राहु, षष्ठ/सप्तम/अष्टम भाव, सेनाधिपति व ग्रह युद्ध',
    subcategories: [
      { id: 'armed_escalation', labelEn: 'Armed Strike / Escalation', labelHi: 'सैन्य हमला / संघर्ष वृद्धि' },
      { id: 'ceasefire_truce', labelEn: 'Ceasefire / Peace Accord', labelHi: 'युद्धविराम / शांति समझौता' },
      { id: 'coup_security', labelEn: 'Coup Attempt / Defense Alert', labelHi: 'तख्तापलट प्रयास / सुरक्षा अलर्ट' },
      { id: 'missile_drone_event', labelEn: 'Missile / Airspace Incident', labelHi: 'मिसाइल / हवाई क्षेत्र घटना' },
    ],
  },
  {
    id: 'earth_geology',
    labelEn: 'Earth & Geology (Quakes)',
    labelHi: 'भूकंप व भूगर्भीय घटनाएँ',
    departmentGroup: 'D_NATURAL',
    legacyCategory: 'earthquakes',
    classicalSamhitaFocusEn: 'Prithvi Tatva (Mercury/Taurus/Virgo/Capricorn), Bhoomi-Kampa Yoga',
    classicalSamhitaFocusHi: 'पृथ्वी तत्व (बुध/वृष/कन्या/मकर), भूकंप व ज्वालामुखी योग',
    subcategories: [
      { id: 'earthquake', labelEn: 'Earthquake / Aftershock Sequence', labelHi: 'भूकंप व अनुवर्ती झटके' },
      { id: 'volcanic_eruption', labelEn: 'Volcanic Eruption & Ash Plume', labelHi: 'ज्वालामुखी विस्फोट' },
      { id: 'landslide', labelEn: 'Landslide / Ground Subsidence', labelHi: 'भूस्खलन / भूमि धँसाव' },
    ],
  },
  {
    id: 'water_flood',
    labelEn: 'Water, Flood & Tsunami',
    labelHi: 'जल, बाढ़ व सुनामी',
    departmentGroup: 'D_NATURAL',
    legacyCategory: 'floods',
    classicalSamhitaFocusEn: 'Jala Tatva (Moon/Venus/Cancer/Scorpio/Pisces), Meghadhipati',
    classicalSamhitaFocusHi: 'जल तत्व (चंद्र/शुक्र/कर्क/वृश्चिक/मीन), मेघाधिपति व नीरस',
    subcategories: [
      { id: 'river_flood', labelEn: 'Riverine / Urban Flood', labelHi: 'नदी बाढ़ / शहरी जलभराव' },
      { id: 'cloudburst_flash_flood', labelEn: 'Cloudburst & Flash Flood', labelHi: 'बादल फटना व आकस्मिक बाढ़' },
      { id: 'tsunami_surge', labelEn: 'Tsunami / Coastal Surge', labelHi: 'सुनामी व तटीय लहर' },
      { id: 'dam_breach', labelEn: 'Dam / Reservoir Breach', labelHi: 'बांध / जलाशय संकट' },
    ],
  },
  {
    id: 'weather_climate',
    labelEn: 'Weather, Cyclone & Climate',
    labelHi: 'मौसम, चक्रवात व जलवायु',
    departmentGroup: 'D_NATURAL',
    legacyCategory: 'cyclones',
    classicalSamhitaFocusEn: 'Ardra Pravesha, Rohini Yoga, Vayu Tatva & Samhita Varsha',
    classicalSamhitaFocusHi: 'आर्द्रा प्रवेश, रोहिणी योग, वायु तत्व व संहिता वर्षा',
    subcategories: [
      { id: 'tropical_cyclone', labelEn: 'Tropical Cyclone / Hurricane', labelHi: 'चक्रवात / तूफ़ान' },
      { id: 'heatwave_drought', labelEn: 'Severe Heatwave / Drought', labelHi: 'भीषण लू / सूखा' },
      { id: 'coldwave_blizzard', labelEn: 'Coldwave / Extreme Storm', labelHi: 'शीतलहर / हिमपात' },
      { id: 'wildfire_haze', labelEn: 'Wildfire & Extreme Smoke', labelHi: 'जंगल की आग' },
    ],
  },
  {
    id: 'air_accidents',
    labelEn: 'Air Accidents & Aviation',
    labelHi: 'वायु दुर्घटनाएँ व विमानन',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'natural_disasters',
    classicalSamhitaFocusEn: 'Vayu Tatva (Saturn/Gemini/Libra/Aquarius), 3rd/8th/12th & Rahu-Mars',
    classicalSamhitaFocusHi: 'वायु तत्व (शनि/मिथुन/तुला/कुंभ), तृतीय/अष्टम/द्वादश भाव व राहु-मंगल',
    subcategories: [
      { id: 'aircraft_crash', labelEn: 'Aircraft Crash / Hull Loss', labelHi: 'विमान दुर्घटना' },
      { id: 'emergency_landing', labelEn: 'Emergency Landing / Diversion', labelHi: 'आपातकालीन लैंडिंग' },
      { id: 'missing_aircraft', labelEn: 'Missing / Radar Loss Aircraft', labelHi: 'लापता विमान' },
      { id: 'runway_incident', labelEn: 'Runway / Airspace Collision Risk', labelHi: 'रनवे / हवाई क्षेत्र घटना' },
    ],
  },
  {
    id: 'land_accidents',
    labelEn: 'Land Accidents (Rail & Road)',
    labelHi: 'भूमि दुर्घटनाएँ (रेल व सड़क)',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'major_social_developments',
    classicalSamhitaFocusEn: '3rd house travel, Mars/Saturn transport afflictions, 4th house vehicles',
    classicalSamhitaFocusHi: 'तृतीय/चतुर्थ भाव (यात्रा व वाहन), मंगल-शनि प्रभाव',
    subcategories: [
      { id: 'train_derailment_collision', labelEn: 'Railway Derailment / Collision', labelHi: 'रेल दुर्घटना / पटरी से उतरना' },
      { id: 'highway_bus_crash', labelEn: 'Major Road / Highway Mass Casualty', labelHi: 'सड़क व राजमार्ग दुर्घटना' },
      { id: 'bridge_collapse', labelEn: 'Bridge / Flyover Collapse', labelHi: 'पुल / फ्लाईओवर ढहना' },
      { id: 'tunnel_collapse', labelEn: 'Tunnel / Mine Land Collapse', labelHi: 'सुरंग / खदान दुर्घटना' },
    ],
  },
  {
    id: 'water_accidents',
    labelEn: 'Water Accidents & Maritime',
    labelHi: 'जल दुर्घटनाएँ व समुद्री हादसे',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'major_social_developments',
    classicalSamhitaFocusEn: '9th/12th ocean travel, Moon-Saturn/Rahu in watery signs',
    classicalSamhitaFocusHi: 'नवम/द्वादश समुद्री यात्रा व जलीय राशियों में चंद्र-शनि-राहु',
    subcategories: [
      { id: 'vessel_sinking', labelEn: 'Ship / Ferry Sinking or Capsize', labelHi: 'जहाज / नौका डूबना' },
      { id: 'maritime_collision', labelEn: 'Vessel Collision / Grounding', labelHi: 'समुद्री टक्कर / फँसना' },
      { id: 'port_oil_spill', labelEn: 'Port / Maritime Fire or Spill', labelHi: 'बंदरगाह / तेल रिसाव हादसा' },
    ],
  },
  {
    id: 'industrial_disasters',
    labelEn: 'Industrial & Hazmat Disasters',
    labelHi: 'औद्योगिक व रासायनिक आपदाएँ',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'natural_disasters',
    classicalSamhitaFocusEn: 'Agni Tatva (Sun/Mars), Ketu/Rahu chemicals & industrial 8th house',
    classicalSamhitaFocusHi: 'अग्नि तत्व (सूर्य/मंगल), राहु-केतु रसायन व अष्टम भाव',
    subcategories: [
      { id: 'factory_explosion', labelEn: 'Factory Blast / Industrial Fire', labelHi: 'कारखाना विस्फोट / आग' },
      { id: 'chemical_gas_leak', labelEn: 'Chemical / Toxic Gas Leak', labelHi: 'रासायनिक / जहरीली गैस रिसाव' },
      { id: 'nuclear_radiation', labelEn: 'Radiological / Nuclear Alert', labelHi: 'रेडियोधर्मी / परमाणु सुरक्षा अलर्ट' },
    ],
  },
  {
    id: 'economy',
    labelEn: 'Macroeconomy & Inflation',
    labelHi: 'अर्थव्यवस्था व मुद्रास्फीति',
    departmentGroup: 'F_ECONOMY_RESOURCES',
    legacyCategory: 'economic_crises',
    classicalSamhitaFocusEn: '2nd/11th houses, Jupiter, Mercury, Argha-Kanda & Dhanesh',
    classicalSamhitaFocusHi: 'द्वितीय/एकादश भाव, गुरु-बुध, अर्घकांड व धनेश',
    subcategories: [
      { id: 'central_bank_rate', labelEn: 'Central Bank Rate / Monetary Policy', labelHi: 'केंद्रीय बैंक ब्याज दर निर्णय' },
      { id: 'inflation_cpi_shock', labelEn: 'CPI Inflation / Sovereign Debt Shock', labelHi: 'महँगाई व ऋण संकट' },
      { id: 'currency_fx_move', labelEn: 'Major FX / Currency Devaluation', labelHi: 'मुद्रा विनिमय उतार-चढ़ाव' },
    ],
  },
  {
    id: 'financial_markets',
    labelEn: 'Financial Markets & Commodities',
    labelHi: 'वित्तीय बाज़ार व कमोडिटीज़',
    departmentGroup: 'F_ECONOMY_RESOURCES',
    legacyCategory: 'currency_changes',
    classicalSamhitaFocusEn: '5th house speculation, Argha-Kanda commodities, Moon/Mercury cycles',
    classicalSamhitaFocusHi: 'पंचम भाव, अर्घकांड धातु/अनाज भाव व चंद्र-बुध चक्र',
    subcategories: [
      { id: 'equity_drawdown', labelEn: 'Equity Index Sharp Drawdown / Rally', labelHi: 'शेयर बाज़ार तीव्र गिरावट/तेजी' },
      { id: 'bullion_energy_spike', labelEn: 'Gold / Crude / Energy Price Shock', labelHi: 'सोना / कच्चा तेल / ऊर्जा कीमत आघात' },
      { id: 'banking_crisis', labelEn: 'Banking / Liquidity Disruption', labelHi: 'बैंकिंग व तरलता संकट' },
    ],
  },
  {
    id: 'agriculture',
    labelEn: 'Agriculture & Food Security',
    labelHi: 'कृषि व खाद्य सुरक्षा',
    departmentGroup: 'F_ECONOMY_RESOURCES',
    legacyCategory: 'agriculture',
    classicalSamhitaFocusEn: 'Sasyesha, Dhanyesha, Taurus/Virgo/4th house & Monsoon intake',
    classicalSamhitaFocusHi: 'सस्येश, धान्येश, चतुर्थ भाव व मानसून फसल स्थिति',
    subcategories: [
      { id: 'crop_yield_shock', labelEn: 'Crop Loss / Food Price Surge', labelHi: 'फसल क्षति / खाद्य कीमत वृद्धि' },
      { id: 'export_ban', labelEn: 'Grain / Agri Export Restriction', labelHi: 'अनाज निर्यात नीति परिवर्तन' },
    ],
  },
  {
    id: 'public_health',
    labelEn: 'Public Health & Epidemics',
    labelHi: 'जनस्वास्थ्य व महामारी',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'public_health',
    classicalSamhitaFocusEn: '6th/8th/12th houses, Roga Yoga, Rahu-Saturn & Moon afflictions',
    classicalSamhitaFocusHi: 'षष्ठ/अष्टम/द्वादश भाव, रोग योग, राहु-शनि व चंद्र पीड़ित स्थिति',
    subcategories: [
      { id: 'outbreak_epidemic', labelEn: 'Disease Outbreak / Epidemic Alert', labelHi: 'रोग प्रकोप / महामारी चेतावनी' },
      { id: 'health_emergency', labelEn: 'Hospital / Public Health Emergency', labelHi: 'स्वास्थ्य आपातकाल' },
    ],
  },
  {
    id: 'society',
    labelEn: 'Society & Civil Movements',
    labelHi: 'समाज व जन-आंदोलन',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'major_social_developments',
    classicalSamhitaFocusEn: 'Moon/Aquarius/4th house public mood & Rahu-Saturn agitation',
    classicalSamhitaFocusHi: 'चंद्र/कुंभ/चतुर्थ भाव (जनता) व राहु-शनि असंतोष',
    subcategories: [
      { id: 'mass_protest', labelEn: 'Mass Protest / Civil Unrest', labelHi: 'जन-प्रदर्शन / सामाजिक आंदोलन' },
      { id: 'labor_strike', labelEn: 'General / Transport Strike', labelHi: 'राष्ट्रव्यापी हड़ताल' },
    ],
  },
  {
    id: 'science_space',
    labelEn: 'Science, Space & Solar Events',
    labelHi: 'विज्ञान, अंतरिक्ष व सौर घटनाएँ',
    departmentGroup: 'D_NATURAL',
    legacyCategory: 'scientific_space_events',
    classicalSamhitaFocusEn: '9th/11th/12th houses, Solar storms, Eclipses & Comets',
    classicalSamhitaFocusHi: 'नवम/एकादश/द्वादश भाव, सौर तूफ़ान, ग्रहण व धूमकेतु',
    subcategories: [
      { id: 'space_launch', labelEn: 'Major Space Launch / Mission Event', labelHi: 'अंतरिक्ष प्रक्षेपण / मिशन' },
      { id: 'geomagnetic_storm', labelEn: 'Solar Flare / Geomagnetic Storm', labelHi: 'सौर ज्वाला व भू-चुंबकीय तूफ़ान' },
    ],
  },
  {
    id: 'infrastructure',
    labelEn: 'Critical Infrastructure & Grid',
    labelHi: 'अवसंरचना व ऊर्जा ग्रिड',
    departmentGroup: 'E_ACCIDENTS_HUMAN',
    legacyCategory: 'major_social_developments',
    classicalSamhitaFocusEn: 'Saturn/Rahu systems, 3rd/10th communications & power grids',
    classicalSamhitaFocusHi: 'शनि/राहु तंत्र, तृतीय/दशम संचार व विद्युत ग्रिड',
    subcategories: [
      { id: 'power_grid_outage', labelEn: 'Regional Power Grid Blackout', labelHi: 'विद्युत ग्रिड ठप' },
      { id: 'telecom_cyber_outage', labelEn: 'Subsea Cable / National Cyber Outage', labelHi: 'दूरसंचार / साइबर व्यवधान' },
    ],
  },
  {
    id: 'institutions',
    labelEn: 'Institutions, Judiciary & Founding',
    labelHi: 'संस्थाएँ, न्यायपालिका व स्थापना',
    departmentGroup: 'C_GOV_GEO',
    legacyCategory: 'politics',
    classicalSamhitaFocusEn: 'Jupiter/9th house dharma/law, Inauguration & Muhurta Lagna',
    classicalSamhitaFocusHi: 'गुरु/नवम भाव न्याय, संस्था स्थापना व मुहूर्त लग्न',
    subcategories: [
      { id: 'court_verdict', labelEn: 'Landmark Supreme Court Ruling', labelHi: 'प्रमुख न्यायालय निर्णय' },
      { id: 'institution_launch', labelEn: 'Institution / Treaty Body Inauguration', labelHi: 'नई संस्था / निकाय स्थापना' },
    ],
  },
  {
    id: 'maritime_trade',
    labelEn: 'Maritime Lanes & Trade Logistics',
    labelHi: 'समुद्री व्यापार व आपूर्ति मार्ग',
    departmentGroup: 'F_ECONOMY_RESOURCES',
    legacyCategory: 'economic_crises',
    classicalSamhitaFocusEn: '3rd/7th/9th trade routes, watery signs & Rahu chokepoint disruptions',
    classicalSamhitaFocusHi: 'व्यापार मार्ग (तृतीय/सप्तम/नवम) व समुद्री अवरोध',
    subcategories: [
      { id: 'strait_chokepoint', labelEn: 'Chokepoint / Canal Closure', labelHi: 'समुद्री मार्ग / नहर अवरोध' },
      { id: 'supply_chain_block', labelEn: 'Port Blockade / Trade Shock', labelHi: 'बंदरगाह / व्यापार बाधा' },
    ],
  },
  {
    id: 'environment',
    labelEn: 'Environment & Ecology',
    labelHi: 'पर्यावरण व पारिस्थितिकी',
    departmentGroup: 'D_NATURAL',
    legacyCategory: 'weather_events',
    classicalSamhitaFocusEn: 'Pancha-Tatva ecological balance & Moon/Venus/Jupiter strength',
    classicalSamhitaFocusHi: 'पंच-तत्व संतुलन व वन-पर्यावरण स्थिति',
    subcategories: [
      { id: 'glacier_lake_burst', labelEn: 'Glacial Lake Outburst (GLOF)', labelHi: 'हिमनद झील विस्फोट' },
      { id: 'severe_aqi_smog', labelEn: 'Severe Regional AQI / Ecological Alert', labelHi: 'गंभीर वायु प्रदूषण आपातकाल' },
    ],
  },
];

export const EVENT_DOMAIN_BY_ID: Readonly<Record<GlobalEventDomainId, EventDomainDefinition>> =
  GLOBAL_EVENT_DOMAINS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<GlobalEventDomainId, EventDomainDefinition>);

export function getDomainDefinition(domain: GlobalEventDomainId): EventDomainDefinition {
  return EVENT_DOMAIN_BY_ID[domain] || EVENT_DOMAIN_BY_ID.earth_geology;
}

export function mapVerificationTierToLegacyStatus(
  tier: VerificationTier,
  lifecycle: EventLifecycleStatus
): MediniEventVerificationStatus {
  if (lifecycle === 'retracted' || lifecycle === 'disputed') return 'disputed';
  if (tier === 'level_3_officially_confirmed' || tier === 'level_2_corroborated') return 'verified';
  return 'unverified';
}

export function mapSeverityScoreToLegacy(score: number): MediniEventSeverity {
  if (score >= 9) return 'critical';
  if (score >= 7) return 'high';
  if (score >= 4) return 'moderate';
  return 'low';
}

export interface EventMentionRecord {
  mentionId: string;
  sourceId: string;
  sourceName: string;
  sourceTrustTier: SourceTrustTier;
  externalUrl?: string;
  headline: string;
  sourcePublishedAtUtc: string;
  detectedAtUtc: string;
  rawCategoryHint?: string;
}

export interface EventUpdateLogRecord {
  updateId: string;
  recordedAtUtc: string;
  previousTier: VerificationTier;
  newTier: VerificationTier;
  lifecycleStatus: EventLifecycleStatus;
  summary: string;
  sourceId: string;
}

export interface GlobalIntelligenceEventRecord {
  id: string;
  canonicalGroupId: string;
  domain: GlobalEventDomainId;
  subcategory: string;
  title: string;
  summary: string;
  countryId: string;
  countryName: string;
  adminRegion?: string;
  localityName?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  /** Separated real-world timestamps: NEVER conflate these three */
  eventStartUtc: string;
  eventEndUtc?: string;
  sourcePublishedAtUtc: string;
  detectedAtUtc: string;
  detectionLagSeconds: number;
  severityScore: number; // 1 to 10 normalized impact scale
  magnitudeOrMetric?: string;
  /** Strictly source corroboration level — NEVER astrology certainty */
  verificationLevel: VerificationTier;
  lifecycleStatus: EventLifecycleStatus;
  confidenceBasis: string;
  mentions: EventMentionRecord[];
  updateLogs: EventUpdateLogRecord[];
  astrologyAnalysisStatus: AstrologyAnalysisStatus;
  astrologySummary?: {
    analyzedAtUtc: string;
    ayanamsha: AyanamsaId;
    lagnaSign: string;
    moonNakshatra: string;
    dominantTatva: string;
    ruleNotes: string[];
  };
}

export function computeDetectionLagSeconds(sourcePublishedAtUtc: string, detectedAtUtc: string): number {
  const pubMs = Date.parse(sourcePublishedAtUtc);
  const detMs = Date.parse(detectedAtUtc);
  if (!Number.isFinite(pubMs) || !Number.isFinite(detMs)) return 0;
  return Math.max(0, Math.round((detMs - pubMs) / 1000));
}

export function convertGlobalEventToHistoricalInput(ev: GlobalIntelligenceEventRecord): MediniEventInput {
  const def = getDomainDefinition(ev.domain);
  return {
    id: ev.id,
    title: ev.title,
    summary: ev.summary || ev.confidenceBasis,
    category: def.legacyCategory,
    eventStartUtc: ev.eventStartUtc,
    eventEndUtc: ev.eventEndUtc,
    countryId: ev.countryId,
    locationName: [ev.localityName, ev.adminRegion, ev.countryName].filter(Boolean).join(', '),
    latitude: ev.latitude,
    longitude: ev.longitude,
    timezoneId: ev.timezone,
    severity: mapSeverityScoreToLegacy(ev.severityScore),
    verificationStatus: mapVerificationTierToLegacyStatus(ev.verificationLevel, ev.lifecycleStatus),
    tags: [ev.domain, ev.subcategory],
    source: {
      providerId: ev.mentions[0]?.sourceId || 'public_intelligence',
      providerName: ev.mentions[0]?.sourceName || 'Public Intelligence Feed',
      externalRecordId: ev.id,
      sourceUrl: ev.mentions[0]?.externalUrl,
      publishedAtUtc: ev.sourcePublishedAtUtc,
      retrievedAtUtc: ev.detectedAtUtc,
      notes: ev.confidenceBasis,
    },
  };
}
