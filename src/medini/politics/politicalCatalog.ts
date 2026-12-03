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
  sbcNakshatraIndex: number; // 0..27 SBC index based on party name Akshara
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
  referenceDateIso: string;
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

const CUSTOM_PARTIES_KEY = 'av_medini_custom_parties_v1';
const CUSTOM_PERSONS_KEY = 'av_medini_custom_persons_v1';

export const BUILTIN_POLITICAL_PARTIES: ReadonlyArray<PoliticalPartyEntry> = [
  // India — National Parties
  {
    partyId: 'IN_BJP',
    shortCode: 'BJP',
    nameEn: 'Bharatiya Janata Party',
    nameHi: 'भारतीय जनता पार्टी (भाजपा)',
    scope: 'national',
    countryId: 'IN',
    stateRegions: ['All India'],
    foundationDateIso: '1980-04-06T06:30:00Z',
    headquartersCity: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    timePrecision: 'date_only_noon',
    sbcNakshatraIndex: 19, // Purva Ashadha (Bha)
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
    sbcNakshatraIndex: 7, // Pushya (Ka/Ko)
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
    sbcNakshatraIndex: 2, // Krittika (Aa)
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
    sbcNakshatraIndex: 5, // Ardra (Ka/Chha)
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
    sbcNakshatraIndex: 3, // Rohini (Ba)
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
    sbcNakshatraIndex: 16, // Anuradha (Na)
    aliases: ['npp', "national people's party"],
  },

  // India — Regional / State Parties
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
    sbcNakshatraIndex: 12, // Hasta (Ta/Tha)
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
    sbcNakshatraIndex: 23, // Dhanishtha (Da/Ga)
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
    sbcNakshatraIndex: 0, // Ashwini (A)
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
    sbcNakshatraIndex: 24, // Shatabhisha (Sa)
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
    sbcNakshatraIndex: 13, // Chitra (Ra)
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
    sbcNakshatraIndex: 22, // Shravana (Ja/Ju)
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
    sbcNakshatraIndex: 14, // Swati (Ta/Te)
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
    sbcNakshatraIndex: 3, // Rohini (Ba/Bi)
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
    sbcNakshatraIndex: 22, // Shravana (Sha/Shi)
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
    sbcNakshatraIndex: 16, // Anuradha (Na)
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
    sbcNakshatraIndex: 22, // Shravana (Jha/Ja)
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
    sbcNakshatraIndex: 19, // Purva Ashadha (Bha)
    aliases: ['brs', 'bharat rashtra samithi', 'trs'],
  },

  // Global Major National Parties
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
    sbcNakshatraIndex: 13, // Chitra (Ra/Ri)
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
    sbcNakshatraIndex: 23, // Dhanishtha (Da)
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
    sbcNakshatraIndex: 1, // Bharani (La)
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
    referenceDateIso: '2024-06-09T13:45:00Z', // 3rd Term Oath of Office
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 16, // Anuradha (Na)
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
    referenceDateIso: '1970-06-19T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 13, // Chitra (Ra)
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
    referenceDateIso: '2024-06-09T13:52:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 2, // Krittika (A)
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
    referenceDateIso: '2022-10-26T05:00:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'date_only_noon',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 9, // Magha (Ma)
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
    referenceDateIso: '1968-08-16T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 0, // Ashwini (A)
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
    referenceDateIso: '2021-05-05T05:15:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 9, // Magha (Ma)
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
    referenceDateIso: '2021-05-07T03:40:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 14, // Swati (Sa/St)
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
    referenceDateIso: '2022-03-25T10:30:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 26.8467,
    longitude: 80.9462,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 25, // Purva Bhadrapada (Yo)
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
    referenceDateIso: '2024-01-28T11:30:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 25.5941,
    longitude: 85.1376,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 16, // Anuradha (Ni)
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
    referenceDateIso: '2024-06-12T05:57:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 16.5062,
    longitude: 80.648,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 5, // Ardra (Cha)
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
    referenceDateIso: '1973-07-01T06:30:00Z',
    referenceDateKind: 'natal_date_only',
    timePrecision: 'date_only_noon',
    latitude: 26.8467,
    longitude: 80.9462,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
    sbcNakshatraIndex: 2, // Krittika (A)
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
    referenceDateIso: '2025-01-20T17:00:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 38.9072,
    longitude: -77.0369,
    timezone: 'America/New_York',
    offsetMinutes: -300,
    sbcNakshatraIndex: 23, // Dhanishtha (Da/Do)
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
    referenceDateIso: '2024-07-05T11:30:00Z',
    referenceDateKind: 'oath_of_office',
    timePrecision: 'verified_time',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    offsetMinutes: 0,
    sbcNakshatraIndex: 6, // Punarvasu (Ke)
    aliases: ['keir starmer', 'starmer'],
  },
];

export function loadAllPoliticalParties(): PoliticalPartyEntry[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_PARTIES_KEY) : null;
    const custom: PoliticalPartyEntry[] = raw ? JSON.parse(raw) : [];
    return [...BUILTIN_POLITICAL_PARTIES, ...custom];
  } catch {
    return [...BUILTIN_POLITICAL_PARTIES];
  }
}

export function saveCustomPoliticalParty(party: PoliticalPartyEntry): PoliticalPartyEntry[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_PARTIES_KEY) : null;
    const custom: PoliticalPartyEntry[] = raw ? JSON.parse(raw) : [];
    const next = [{ ...party, isCustom: true }, ...custom.filter((p) => p.partyId !== party.partyId)];
    if (typeof localStorage !== 'undefined') localStorage.setItem(CUSTOM_PARTIES_KEY, JSON.stringify(next));
    return [...BUILTIN_POLITICAL_PARTIES, ...next];
  } catch {
    return loadAllPoliticalParties();
  }
}

export function loadAllPoliticalPersons(): PoliticalPersonEntry[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_PERSONS_KEY) : null;
    const custom: PoliticalPersonEntry[] = raw ? JSON.parse(raw) : [];
    return [...BUILTIN_POLITICAL_PERSONS, ...custom];
  } catch {
    return [...BUILTIN_POLITICAL_PERSONS];
  }
}

export function saveCustomPoliticalPerson(person: PoliticalPersonEntry): PoliticalPersonEntry[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_PERSONS_KEY) : null;
    const custom: PoliticalPersonEntry[] = raw ? JSON.parse(raw) : [];
    const next = [{ ...person, isCustom: true }, ...custom.filter((p) => p.personId !== person.personId)];
    if (typeof localStorage !== 'undefined') localStorage.setItem(CUSTOM_PERSONS_KEY, JSON.stringify(next));
    return [...BUILTIN_POLITICAL_PERSONS, ...next];
  } catch {
    return loadAllPoliticalPersons();
  }
}
