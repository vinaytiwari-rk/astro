export type PoliticalScope = 'national' | 'regional';
export type PoliticalTimePrecision = 'verified_time' | 'date_only_noon' | 'unverified';
export type PersonChartKind = 'oath_of_office' | 'natal_verified' | 'natal_date_only';

export interface PoliticalPartyEntry {
  partyId: string;
  shortCode: string;
  nameEn: string;
  nameHi: string;
  scope: PoliticalScope;
  countryId: string;
  stateRegions: string[];
  foundationDateIso: string;
  headquartersCity: string;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  timePrecision: PoliticalTimePrecision;
  sbcNakshatraIndex: number;
  aliases: string[];
  isCustom?: boolean;
}

export interface PoliticalPersonEntry {
  personId: string;
  nameEn: string;
  nameHi: string;
  partyId: string;
  roleEn: string;
  roleHi: string;
  scope: PoliticalScope;
  countryId: string;
  stateOrRegion: string;
  birthDateIso: string;
  birthPlace: string;
  oathDateIso?: string;
  referenceDateIso: string; // Active chart reference (natal if verified_time, else birth noon or oath)
  referenceDateKind: PersonChartKind;
  timePrecision: PoliticalTimePrecision;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  sbcNakshatraIndex: number;
  aliases: string[];
  isCustom?: boolean;
}

const PARTY_OVERRIDES_KEY = 'av_medini_custom_parties_v1';
const PARTY_DELETED_KEY = 'av_medini_deleted_parties_v1';
const PERSON_OVERRIDES_KEY = 'av_medini_custom_persons_v1';
const PERSON_DELETED_KEY = 'av_medini_deleted_persons_v1';

export const BUILTIN_POLITICAL_PARTIES: ReadonlyArray<PoliticalPartyEntry> = [
  {
    partyId: 'IN_BJP',
    shortCode: 'BJP',
    nameEn: 'Bharatiya Janata Party',
    nameHi: 'भारतीय जनता पार्टी (भाजपा)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['All India'],
    foundationDateIso: '1980-04-06T06:15:00Z',
    headquartersCity: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'verified_time',
    sbcNakshatraIndex: 19,
    aliases: ['bjp', 'bharatiya janata party', 'bhajpa', 'nda'],
  },
  {
    partyId: 'IN_INC',
    shortCode: 'INC',
    nameEn: 'Indian National Congress',
    nameHi: 'भारतीय राष्ट्रीय कांग्रेस',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['All India'],
    foundationDateIso: '1885-12-28T06:30:00Z',
    headquartersCity: 'New Delhi (Founded Mumbai)',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 7,
    aliases: ['congress', 'indian national congress', 'inc', 'i.n.c'],
  },
  {
    partyId: 'IN_AAP',
    shortCode: 'AAP',
    nameEn: 'Aam Aadmi Party',
    nameHi: 'आम आदमी पार्टी (आप)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['Delhi', 'Punjab', 'All India'],
    foundationDateIso: '2012-11-26T06:30:00Z',
    headquartersCity: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 2,
    aliases: ['aap', 'aam aadmi party'],
  },
  {
    partyId: 'IN_CPIM',
    shortCode: 'CPI(M)',
    nameEn: 'Communist Party of India (Marxist)',
    nameHi: 'भारतीय कम्युनिस्ट पार्टी (मार्क्सवादी)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['Kerala', 'West Bengal', 'Tripura'],
    foundationDateIso: '1964-11-07T06:30:00Z',
    headquartersCity: 'New Delhi (Founded Kolkata)',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 5,
    aliases: ['cpi(m)', 'cpim', 'cpm', 'left front'],
  },
  {
    partyId: 'IN_BSP',
    shortCode: 'BSP',
    nameEn: 'Bahujan Samaj Party',
    nameHi: 'बहुजन समाज पार्टी (बसपा)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['Uttar Pradesh', 'All India'],
    foundationDateIso: '1984-04-14T06:30:00Z',
    headquartersCity: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 3,
    aliases: ['bsp', 'bahujan samaj party'],
  },
  {
    partyId: 'IN_NPP',
    shortCode: 'NPP',
    nameEn: "National People's Party",
    nameHi: 'नेशनल पीपुल्स पार्टी (एनपीपी)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['Meghalaya', 'Northeast India'],
    foundationDateIso: '2013-01-06T06:30:00Z',
    headquartersCity: 'Shillong',
    latitude: 25.5788,
    longitude: 91.8933,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 16,
    aliases: ['npp', "national people's party"],
  },
  {
    partyId: 'IN_TMC',
    shortCode: 'AITC/TMC',
    nameEn: 'All India Trinamool Congress',
    nameHi: 'तृणमूल कांग्रेस (टीएमसी)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['West Bengal'],
    foundationDateIso: '1998-01-01T06:30:00Z',
    headquartersCity: 'Kolkata',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 12,
    aliases: ['tmc', 'trinamool', 'aitc'],
  },
  {
    partyId: 'IN_DMK',
    shortCode: 'DMK',
    nameEn: 'Dravida Munnetra Kazhagam',
    nameHi: 'द्रविड़ मुनेत्र कड़गम (डीएमके)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Tamil Nadu', 'Puducherry'],
    foundationDateIso: '1949-09-17T06:30:00Z',
    headquartersCity: 'Chennai',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 23,
    aliases: ['dmk', 'dravida munnetra kazhagam'],
  },
  {
    partyId: 'IN_AIADMK',
    shortCode: 'AIADMK',
    nameEn: 'All India Anna DMK',
    nameHi: 'अन्नाद्रमुक (एआईएडीएमके)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Tamil Nadu'],
    foundationDateIso: '1972-10-17T06:30:00Z',
    headquartersCity: 'Chennai',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 0,
    aliases: ['aiadmk', 'anna dmk'],
  },
  {
    partyId: 'IN_SP',
    shortCode: 'SP',
    nameEn: 'Samajwadi Party',
    nameHi: 'समाजवादी पार्टी (सपा)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Uttar Pradesh'],
    foundationDateIso: '1992-10-04T06:30:00Z',
    headquartersCity: 'Lucknow',
    latitude: 26.8467,
    longitude: 80.9462,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 24,
    aliases: ['samajwadi party', 'sp ', 'sapa'],
  },
  {
    partyId: 'IN_RJD',
    shortCode: 'RJD',
    nameEn: 'Rashtriya Janata Dal',
    nameHi: 'राष्ट्रीय जनता दल (राजद)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Bihar', 'Jharkhand'],
    foundationDateIso: '1997-07-05T06:30:00Z',
    headquartersCity: 'Patna',
    latitude: 25.5941,
    longitude: 85.1376,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 13,
    aliases: ['rjd', 'rashtriya janata dal'],
  },
  {
    partyId: 'IN_JDU',
    shortCode: 'JD(U)',
    nameEn: 'Janata Dal (United)',
    nameHi: 'जनता दल (यूनाइटेड)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Bihar'],
    foundationDateIso: '2003-10-30T06:30:00Z',
    headquartersCity: 'Patna',
    latitude: 25.5941,
    longitude: 85.1376,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 22,
    aliases: ['jd(u)', 'jdu', 'janata dal united'],
  },
  {
    partyId: 'IN_TDP',
    shortCode: 'TDP',
    nameEn: 'Telugu Desam Party',
    nameHi: 'तेलुगु देशम पार्टी (टीडीपी)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Andhra Pradesh', 'Telangana'],
    foundationDateIso: '1982-03-29T06:30:00Z',
    headquartersCity: 'Amaravati / Hyderabad',
    latitude: 16.5062,
    longitude: 80.648,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 14,
    aliases: ['tdp', 'telugu desam'],
  },
  {
    partyId: 'IN_BJD',
    shortCode: 'BJD',
    nameEn: 'Biju Janata Dal',
    nameHi: 'बीजू जनता दल (बीजेडी)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Odisha'],
    foundationDateIso: '1997-12-26T06:30:00Z',
    headquartersCity: 'Bhubaneswar',
    latitude: 20.2961,
    longitude: 85.8245,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 3,
    aliases: ['bjd', 'biju janata dal'],
  },
  {
    partyId: 'IN_SHS',
    shortCode: 'SS',
    nameEn: 'Shiv Sena',
    nameHi: 'शिवसेना',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Maharashtra'],
    foundationDateIso: '1966-06-19T06:30:00Z',
    headquartersCity: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 22,
    aliases: ['shiv sena', 'shinde faction', 'ubt'],
  },
  {
    partyId: 'IN_NCP',
    shortCode: 'NCP',
    nameEn: 'Nationalist Congress Party',
    nameHi: 'राष्ट्रवादी कांग्रेस पार्टी (एनसीपी)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Maharashtra'],
    foundationDateIso: '1999-05-25T06:30:00Z',
    headquartersCity: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 16,
    aliases: ['ncp', 'nationalist congress party'],
  },
  {
    partyId: 'IN_JMM',
    shortCode: 'JMM',
    nameEn: 'Jharkhand Mukti Morcha',
    nameHi: 'झारखंड मुक्ति मोर्चा (झामुमो)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Jharkhand'],
    foundationDateIso: '1973-02-04T06:30:00Z',
    headquartersCity: 'Ranchi',
    latitude: 23.3441,
    longitude: 85.3096,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 22,
    aliases: ['jmm', 'jharkhand mukti morcha'],
  },
  {
    partyId: 'IN_BRS',
    shortCode: 'BRS',
    nameEn: 'Bharat Rashtra Samithi',
    nameHi: 'भारत राष्ट्र समिति (बीआरएस)',
    scope: 'regional',
    countryId: 'IN',
    stateRegions: ['Telangana'],
    foundationDateIso: '2001-04-27T06:30:00Z',
    headquartersCity: 'Hyderabad',
    latitude: 17.385,
    longitude: 78.4867,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 19,
    aliases: ['brs', 'bharat rashtra samithi', 'trs'],
  },
  {
    partyId: 'US_GOP',
    shortCode: 'GOP',
    nameEn: 'Republican Party (USA)',
    nameHi: 'रिपब्लिकन पार्टी (अमेरिका)',
    scope: 'national',
    countryId: 'US',
    stateRegions: ['United States'],
    foundationDateIso: '1854-03-20T17:00:00Z',
    headquartersCity: 'Washington DC',
    latitude: 38.9072,
    longitude: -77.0369,
    timezone: 'America/New_York',
    offsetMinutes: -300,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 13,
    aliases: ['republican', 'gop', 'white house'],
  },
  {
    partyId: 'US_DEM',
    shortCode: 'DEM',
    nameEn: 'Democratic Party (USA)',
    nameHi: 'डेमोक्रेटिक पार्टी (अमेरिका)',
    scope: 'national',
    countryId: 'US',
    stateRegions: ['United States'],
    foundationDateIso: '1828-01-08T17:00:00Z',
    headquartersCity: 'Washington DC',
    latitude: 38.9072,
    longitude: -77.0369,
    timezone: 'America/New_York',
    offsetMinutes: -300,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 23,
    aliases: ['democratic party', 'democrats', 'senate democrats'],
  },
  {
    partyId: 'UK_LAB',
    shortCode: 'LAB',
    nameEn: 'Labour Party (UK)',
    nameHi: 'लेबर पार्टी (ब्रिटेन)',
    scope: 'national',
    countryId: 'GB',
    stateRegions: ['United Kingdom'],
    foundationDateIso: '1900-02-27T12:00:00Z',
    headquartersCity: 'London',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    offsetMinutes: 0,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 1,
    aliases: ['labour party', 'downing street', 'uk government'],
  },
];

export const BUILTIN_POLITICAL_PERSONS: ReadonlyArray<PoliticalPersonEntry> = [
  {
    personId: 'P_MODI',
    nameEn: 'Narendra Modi',
    nameHi: 'नरेन्द्र मोदी',
    partyId: 'IN_BJP',
    roleEn: 'Prime Minister of India',
    roleHi: 'भारत के प्रधानमंत्री',
    scope: 'national',
    countryId: 'IN',
    stateOrRegion: 'India (National)',
    birthDateIso: '1950-09-17T06:30:00Z',
    birthPlace: 'Vadnagar, Gujarat',
    oathDateIso: '2024-06-09T13:45:00Z',
    referenceDateIso: '1950-09-17T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 23.7852,
    longitude: 72.6392,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 16,
    aliases: ['narendra modi', 'pm modi', 'prime minister modi', 'modi'],
  },
  {
    personId: 'P_RAHUL',
    nameEn: 'Rahul Gandhi',
    nameHi: 'राहुल गांधी',
    partyId: 'IN_INC',
    roleEn: 'Leader of Opposition (Lok Sabha)',
    roleHi: 'लोकसभा में नेता प्रतिपक्ष',
    scope: 'national',
    countryId: 'IN',
    stateOrRegion: 'India (National)',
    birthDateIso: '1970-06-19T06:30:00Z',
    birthPlace: 'New Delhi',
    referenceDateIso: '1970-06-19T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 13,
    aliases: ['rahul gandhi', 'leader of opposition'],
  },
  {
    personId: 'P_AMIT_SHAH',
    nameEn: 'Amit Shah',
    nameHi: 'अमित शाह',
    partyId: 'IN_BJP',
    roleEn: 'Union Home Minister',
    roleHi: 'केंद्रीय गृह मंत्री',
    scope: 'national',
    countryId: 'IN',
    stateOrRegion: 'India (National)',
    birthDateIso: '1964-10-22T06:30:00Z',
    birthPlace: 'Mumbai, Maharashtra',
    oathDateIso: '2024-06-09T13:52:00Z',
    referenceDateIso: '1964-10-22T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 2,
    aliases: ['amit shah', 'home minister'],
  },
  {
    personId: 'P_KHARGE',
    nameEn: 'Mallikarjun Kharge',
    nameHi: 'मल्लिकार्जुन खड़गे',
    partyId: 'IN_INC',
    roleEn: 'INC President & LoP Rajya Sabha',
    roleHi: 'कांग्रेस अध्यक्ष व राज्यसभा नेता प्रतिपक्ष',
    scope: 'national',
    countryId: 'IN',
    stateOrRegion: 'India (National)',
    birthDateIso: '1942-07-21T06:30:00Z',
    birthPlace: 'Varavatti, Karnataka',
    oathDateIso: '2022-10-26T05:00:00Z',
    referenceDateIso: '1942-07-21T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 17.9104,
    longitude: 77.5199,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 9,
    aliases: ['mallikarjun kharge', 'kharge'],
  },
  {
    personId: 'P_KEJRIWAL',
    nameEn: 'Arvind Kejriwal',
    nameHi: 'अरविन्द केजरीवाल',
    partyId: 'IN_AAP',
    roleEn: 'AAP National Convenor',
    roleHi: 'आप राष्ट्रीय संयोजक',
    scope: 'national',
    countryId: 'IN',
    stateOrRegion: 'Delhi / Punjab',
    birthDateIso: '1968-08-16T06:30:00Z',
    birthPlace: 'Siwani, Haryana',
    referenceDateIso: '1968-08-16T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 28.9167,
    longitude: 75.6167,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 0,
    aliases: ['arvind kejriwal', 'kejriwal'],
  },
  {
    personId: 'P_MAMATA',
    nameEn: 'Mamata Banerjee',
    nameHi: 'ममता बनर्जी',
    partyId: 'IN_TMC',
    roleEn: 'Chief Minister of West Bengal',
    roleHi: 'पश्चिम बंगाल की मुख्यमंत्री',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'West Bengal',
    birthDateIso: '1955-01-05T06:30:00Z',
    birthPlace: 'Kolkata, West Bengal',
    oathDateIso: '2021-05-05T05:15:00Z',
    referenceDateIso: '1955-01-05T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 9,
    aliases: ['mamata banerjee', 'mamata'],
  },
  {
    personId: 'P_STALIN',
    nameEn: 'M. K. Stalin',
    nameHi: 'एम. के. स्टालिन',
    partyId: 'IN_DMK',
    roleEn: 'Chief Minister of Tamil Nadu',
    roleHi: 'तमिलनाडु के मुख्यमंत्री',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'Tamil Nadu',
    birthDateIso: '1953-03-01T06:30:00Z',
    birthPlace: 'Chennai, Tamil Nadu',
    oathDateIso: '2021-05-07T03:40:00Z',
    referenceDateIso: '1953-03-01T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 14,
    aliases: ['mk stalin', 'm.k. stalin', 'stalin'],
  },
  {
    personId: 'P_YOGI',
    nameEn: 'Yogi Adityanath',
    nameHi: 'योगी आदित्यनाथ',
    partyId: 'IN_BJP',
    roleEn: 'Chief Minister of Uttar Pradesh',
    roleHi: 'उत्तर प्रदेश के मुख्यमंत्री',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'Uttar Pradesh',
    birthDateIso: '1972-06-05T06:30:00Z',
    birthPlace: 'Panchur, Uttarakhand',
    oathDateIso: '2022-03-25T10:30:00Z',
    referenceDateIso: '1972-06-05T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 29.96,
    longitude: 78.6,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 25,
    aliases: ['yogi adityanath', 'cm yogi'],
  },
  {
    personId: 'P_NITISH',
    nameEn: 'Nitish Kumar',
    nameHi: 'नीतीश कुमार',
    partyId: 'IN_JDU',
    roleEn: 'Chief Minister of Bihar',
    roleHi: 'बिहार के मुख्यमंत्री',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'Bihar',
    birthDateIso: '1951-03-01T06:30:00Z',
    birthPlace: 'Bakhtiarpur, Bihar',
    oathDateIso: '2024-01-28T11:30:00Z',
    referenceDateIso: '1951-03-01T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 25.4667,
    longitude: 85.5333,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 16,
    aliases: ['nitish kumar'],
  },
  {
    personId: 'P_NAIDU',
    nameEn: 'N. Chandrababu Naidu',
    nameHi: 'एन. चंद्रबाबू नायडू',
    partyId: 'IN_TDP',
    roleEn: 'Chief Minister of Andhra Pradesh',
    roleHi: 'आंध्र प्रदेश के मुख्यमंत्री',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'Andhra Pradesh',
    birthDateIso: '1950-04-20T06:30:00Z',
    birthPlace: 'Naravaripalle, Andhra Pradesh',
    oathDateIso: '2024-06-12T05:57:00Z',
    referenceDateIso: '1950-04-20T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 13.6288,
    longitude: 79.4192,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 5,
    aliases: ['chandrababu naidu', 'naidu'],
  },
  {
    personId: 'P_AKHILESH',
    nameEn: 'Akhilesh Yadav',
    nameHi: 'अखिलेश यादव',
    partyId: 'IN_SP',
    roleEn: 'Samajwadi Party President',
    roleHi: 'समाजवादी पार्टी अध्यक्ष',
    scope: 'regional',
    countryId: 'IN',
    stateOrRegion: 'Uttar Pradesh',
    birthDateIso: '1973-07-01T06:30:00Z',
    birthPlace: 'Saifai, Uttar Pradesh',
    referenceDateIso: '1973-07-01T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 26.96,
    longitude: 78.96,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 2,
    aliases: ['akhilesh yadav'],
  },
  {
    personId: 'P_TRUMP',
    nameEn: 'Donald Trump',
    nameHi: 'डोनाल्ड ट्रम्प',
    partyId: 'US_GOP',
    roleEn: 'President of the United States',
    roleHi: 'अमेरिका के राष्ट्रपति',
    scope: 'national',
    countryId: 'US',
    stateOrRegion: 'United States',
    birthDateIso: '1946-06-14T16:00:00Z',
    birthPlace: 'New York City, USA',
    oathDateIso: '2025-01-20T17:00:00Z',
    referenceDateIso: '1946-06-14T16:00:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
    offsetMinutes: -300,
    sbcNakshatraIndex: 23,
    aliases: ['donald trump', 'trump'],
  },
  {
    personId: 'P_STARMER',
    nameEn: 'Keir Starmer',
    nameHi: 'कीर स्टार्मर',
    partyId: 'UK_LAB',
    roleEn: 'Prime Minister of the United Kingdom',
    roleHi: 'ब्रिटेन के प्रधानमंत्री',
    scope: 'national',
    countryId: 'GB',
    stateOrRegion: 'United Kingdom',
    birthDateIso: '1962-09-02T12:00:00Z',
    birthPlace: 'London, UK',
    oathDateIso: '2024-07-05T11:30:00Z',
    referenceDateIso: '1962-09-02T12:00:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    offsetMinutes: 0,
    sbcNakshatraIndex: 6,
    aliases: ['keir starmer', 'starmer'],
  },
];

function safeGetJson<T>(key: string, fallback: T): T {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSetJson(key: string, value: unknown): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore quota errors
  }
}

export function loadAllPoliticalParties(): PoliticalPartyEntry[] {
  const overrides = safeGetJson<PoliticalPartyEntry[]>(PARTY_OVERRIDES_KEY, []);
  const deleted = new Set(safeGetJson<string[]>(PARTY_DELETED_KEY, []));
  const byId = new Map<string, PoliticalPartyEntry>();
  for (const p of BUILTIN_POLITICAL_PARTIES) {
    if (!deleted.has(p.partyId)) byId.set(p.partyId, p);
  }
  for (const ov of overrides) {
    if (!deleted.has(ov.partyId)) byId.set(ov.partyId, ov);
  }
  return Array.from(byId.values());
}

export function upsertPoliticalParty(party: PoliticalPartyEntry): PoliticalPartyEntry[] {
  const overrides = safeGetJson<PoliticalPartyEntry[]>(PARTY_OVERRIDES_KEY, []);
  const deleted = safeGetJson<string[]>(PARTY_DELETED_KEY, []).filter((id) => id !== party.partyId);
  const next = [{ ...party, isCustom: true }, ...overrides.filter((p) => p.partyId !== party.partyId)];
  safeSetJson(PARTY_OVERRIDES_KEY, next);
  safeSetJson(PARTY_DELETED_KEY, deleted);
  return loadAllPoliticalParties();
}

export function deletePoliticalParty(partyId: string): PoliticalPartyEntry[] {
  const overrides = safeGetJson<PoliticalPartyEntry[]>(PARTY_OVERRIDES_KEY, []).filter(
    (p) => p.partyId !== partyId,
  );
  const deleted = Array.from(new Set([...safeGetJson<string[]>(PARTY_DELETED_KEY, []), partyId]));
  safeSetJson(PARTY_OVERRIDES_KEY, overrides);
  safeSetJson(PARTY_DELETED_KEY, deleted);
  return loadAllPoliticalParties();
}

export const saveCustomPoliticalParty = upsertPoliticalParty;

export function loadAllPoliticalPersons(): PoliticalPersonEntry[] {
  const overrides = safeGetJson<PoliticalPersonEntry[]>(PERSON_OVERRIDES_KEY, []);
  const deleted = new Set(safeGetJson<string[]>(PERSON_DELETED_KEY, []));
  const byId = new Map<string, PoliticalPersonEntry>();
  for (const p of BUILTIN_POLITICAL_PERSONS) {
    if (!deleted.has(p.personId)) byId.set(p.personId, p);
  }
  for (const ov of overrides) {
    if (!deleted.has(ov.personId)) byId.set(ov.personId, ov);
  }
  return Array.from(byId.values());
}

export function upsertPoliticalPerson(person: PoliticalPersonEntry): PoliticalPersonEntry[] {
  const overrides = safeGetJson<PoliticalPersonEntry[]>(PERSON_OVERRIDES_KEY, []);
  const deleted = safeGetJson<string[]>(PERSON_DELETED_KEY, []).filter((id) => id !== person.personId);
  const next = [{ ...person, isCustom: true }, ...overrides.filter((p) => p.personId !== person.personId)];
  safeSetJson(PERSON_OVERRIDES_KEY, next);
  safeSetJson(PERSON_DELETED_KEY, deleted);
  return loadAllPoliticalPersons();
}

export function deletePoliticalPerson(personId: string): PoliticalPersonEntry[] {
  const overrides = safeGetJson<PoliticalPersonEntry[]>(PERSON_OVERRIDES_KEY, []).filter(
    (p) => p.personId !== personId,
  );
  const deleted = Array.from(new Set([...safeGetJson<string[]>(PERSON_DELETED_KEY, []), personId]));
  safeSetJson(PERSON_OVERRIDES_KEY, overrides);
  safeSetJson(PERSON_DELETED_KEY, deleted);
  return loadAllPoliticalPersons();
}

export const saveCustomPoliticalPerson = upsertPoliticalPerson;

export interface StateAssemblyPreset {
  stateId: string;
  stateNameEn: string;
  stateNameHi: string;
  capitalCity: string;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  foundationDateIso: string;
  notesEn: string;
}

export const BUILTIN_STATE_ASSEMBLY_CHARTS: ReadonlyArray<StateAssemblyPreset> = [
  {
    stateId: 'IN-UP',
    stateNameEn: 'Uttar Pradesh (Lucknow)',
    stateNameHi: 'उत्तर प्रदेश (लखनऊ)',
    capitalCity: 'Lucknow',
    latitude: 26.8467,
    longitude: 80.9462,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1950-01-24T06:30:00Z',
    notesEn: 'UP statehood benchmark (24 Jan 1950) & Lucknow capital transits.',
  },
  {
    stateId: 'IN-MH',
    stateNameEn: 'Maharashtra (Mumbai)',
    stateNameHi: 'महाराष्ट्र (मुंबई)',
    capitalCity: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1960-05-01T00:00:00+05:30',
    notesEn: 'Maharashtra Formation Day (1 May 1960) & Mumbai capital transits.',
  },
  {
    stateId: 'IN-TN',
    stateNameEn: 'Tamil Nadu (Chennai)',
    stateNameHi: 'तमिलनाडु (चेन्नई)',
    capitalCity: 'Chennai',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1956-11-01T00:00:00+05:30',
    notesEn: 'States Reorganisation benchmark (1 Nov 1956) & Chennai capital transits.',
  },
  {
    stateId: 'IN-KL',
    stateNameEn: 'Kerala (Thiruvananthapuram)',
    stateNameHi: 'केरल (तिरुवनंतपुरम)',
    capitalCity: 'Thiruvananthapuram',
    latitude: 8.5241,
    longitude: 76.9366,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1956-11-01T00:00:00+05:30',
    notesEn: 'Kerala Piravi benchmark (1 Nov 1956) & Thiruvananthapuram transits.',
  },
  {
    stateId: 'IN-BR',
    stateNameEn: 'Bihar (Patna)',
    stateNameHi: 'बिहार (पटना)',
    capitalCity: 'Patna',
    latitude: 25.5941,
    longitude: 85.1376,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1912-03-22T06:30:00Z',
    notesEn: 'Bihar Diwas benchmark (22 Mar 1912) & Patna capital transits.',
  },
  {
    stateId: 'IN-MN',
    stateNameEn: 'Manipur (Imphal)',
    stateNameHi: 'मणिपुर (इंफाल)',
    capitalCity: 'Imphal',
    latitude: 24.817,
    longitude: 93.9368,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    foundationDateIso: '1972-01-21T06:30:00Z',
    notesEn: 'Manipur Statehood Day (21 Jan 1972) & Imphal capital transits.',
  },
];
