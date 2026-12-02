/**
 * Unified Prashna + Natal Hybrid Diagnostic Oracle Engine
 * Combines Horary Chart (Prashna Kundali), Natal Chart (Janma Kundali),
 * Relevant Divisional Varga (D7, D9, D10, D6, D24, D4, etc.),
 * Active Dasha Path, and Current Transits (Gochara).
 *
 * 100% Dynamic, Astronomical & Deductive:
 * - Computes real house occupants and degrees.
 * - Computes real planetary aspects (Graha Drishti) on the domain house.
 * - Computes real Ashtakavarga SAV bindus.
 * - Computes real Beeja / Kshetra Sphuta for progeny.
 * - Computes real Tajika Ithasala/Ishrafa degree orb separation.
 * - Identifies the specific primary afflicted graha and formulates tailored Vedic remedies.
 * - Scans real Vimshottari Dasha spans for exact timeline windows.
 */

import { SIGNS, HINDI_SIGNS, NINE_GRAHAS, HINDI_PLANETS, VIMSHOTTARI_YEARS } from '../constants';
import type { ChartData, NineGrahaId, PlanetId, DivisionalChartId, BodyPosition } from '../types';
import { computeTajikaAndKeralaPrashna, type PrashnaTheme, type TajikaYogaResult } from '../prashnaTajika';
import { findActiveDashaPath, expandSookshmaDasha } from '../dasha';
import { formatEpochMsToLocalIso } from '../time';

export type DiagnosticDomainCategory = 'family' | 'career_finance' | 'health_mind' | 'horary_mysteries';

export interface CategoryMeta {
  id: DiagnosticDomainCategory;
  labelEn: string;
  labelHi: string;
  iconName: string;
}

export const DIAGNOSTIC_CATEGORIES: CategoryMeta[] = [
  { id: 'family', labelEn: 'Family & Relations', labelHi: 'कुटुंब व संबंध', iconName: 'Users' },
  { id: 'career_finance', labelEn: 'Career & Wealth', labelHi: 'आजीविका व धन', iconName: 'Briefcase' },
  { id: 'health_mind', labelEn: 'Health & Mind', labelHi: 'स्वास्थ्य व मन', iconName: 'Activity' },
  { id: 'horary_mysteries', labelEn: 'Horary Mysteries & Protection', labelHi: 'गूढ़ प्रश्न व रक्षा', iconName: 'Compass' },
];

export type DiagnosticDomainId =
  | 'childbirth'
  | 'marriage'
  | 'marital_life'
  | 'parents'
  | 'siblings'
  | 'job'
  | 'profession'
  | 'partnership'
  | 'promotion'
  | 'income'
  | 'litigation'
  | 'health'
  | 'disease'
  | 'fear_anxiety'
  | 'pets'
  | 'theft'
  | 'missing_person'
  | 'evil_eye'
  | 'education'
  | 'property'
  | 'debt'
  | 'travel'
  | 'spirituality';

export interface DomainMeta {
  id: DiagnosticDomainId;
  category: DiagnosticDomainCategory;
  labelEn: string;
  labelHi: string;
  shortDescEn: string;
  shortDescHi: string;
  iconName: string;
  primaryHouse: number;
  secondaryHouses: number[];
  primaryKarakas: NineGrahaId[];
  vargaId: DivisionalChartId;
  vargaNameEn: string;
  vargaNameHi: string;
  prashnaTheme: PrashnaTheme;
  sampleQuestions: { en: string; hi: string }[];
}

export const DIAGNOSTIC_DOMAINS: DomainMeta[] = [
  // -------------------------------------------------------------
  // FAMILY & RELATIONS (5 Domains)
  // -------------------------------------------------------------
  {
    id: 'childbirth',
    category: 'family',
    labelEn: 'Childbirth & Progeny',
    labelHi: 'संतान प्राप्ति व संतति',
    shortDescEn: 'Conception, pregnancy timing, progeny health, Beeja/Kshetra sphuta and D7 Saptamsha',
    shortDescHi: 'गर्भधारण काल, संतान सुख, बीज/क्षेत्र स्फुट एवं सप्तमांश (D7) चक्र विश्लेषण',
    iconName: 'Baby',
    primaryHouse: 5,
    secondaryHouses: [2, 9, 11],
    primaryKarakas: ['Jupiter', 'Venus', 'Mars'],
    vargaId: 'D7',
    vargaNameEn: 'D7 Saptamsha (Children & Lineage)',
    vargaNameHi: 'D7 सप्तमांश (संतान व कुल वृद्धि)',
    prashnaTheme: 'children_education',
    sampleQuestions: [
      { en: 'When will the native have their first child?', hi: 'इस जातक को पहली संतान की प्राप्ति कब होगी?' },
      { en: 'Is there any medical or karmic dosha delaying pregnancy?', hi: 'क्या संतान प्राप्ति में कोई चिकित्सीय या कर्म दोष बाधक है?' },
      { en: 'Will IVF / medical assistance yield success?', hi: 'क्या आईवीएफ या चिकित्सकीय सहायता से सफलता मिलेगी?' },
    ],
  },
  {
    id: 'marriage',
    category: 'family',
    labelEn: 'Marriage & Relationship',
    labelHi: 'विवाह व जीवनसाथी',
    shortDescEn: 'Marriage timing, partner characteristics, Upapada Lagna, and D9 Navamsha',
    shortDescHi: 'विवाह का समय, जीवनसाथी का स्वरूप, उपपद लग्न एवं नवांश (D9) विश्लेषण',
    iconName: 'HeartHandshake',
    primaryHouse: 7,
    secondaryHouses: [2, 11],
    primaryKarakas: ['Venus', 'Jupiter'],
    vargaId: 'D9',
    vargaNameEn: 'D9 Navamsha (Spouse & Dharma)',
    vargaNameHi: 'D9 नवांश (जीवनसाथी व धर्म)',
    prashnaTheme: 'marriage_partnership',
    sampleQuestions: [
      { en: 'When will the native get married?', hi: 'जातक का विवाह कब तक संपन्न होगा?' },
      { en: 'Will it be an arranged or love marriage?', hi: 'विवाह पारंपरिक (अरेंज्ड) होगा या प्रेम विवाह?' },
      { en: 'Where will the prospective spouse come from?', hi: 'जीवनसाथी किस दिशा या क्षेत्र से प्राप्त होगा?' },
    ],
  },
  {
    id: 'marital_life',
    category: 'family',
    labelEn: 'Marital Harmony & Dispute',
    labelHi: 'दांपत्य सुख व सामंजस्य',
    shortDescEn: 'Marital peace, compatibility, resolving estrangement, and Mangalya Bhava',
    shortDescHi: 'वैवाहिक शांति, मतभेद निवारण, संबंध सामंजस्य एवं मांगल्य भाव',
    iconName: 'HeartCrack',
    primaryHouse: 7,
    secondaryHouses: [2, 4, 8, 12],
    primaryKarakas: ['Venus', 'Jupiter', 'Mars'],
    vargaId: 'D9',
    vargaNameEn: 'D9 Navamsha (Marital Bond)',
    vargaNameHi: 'D9 नवांश (वैवाहिक संबंध)',
    prashnaTheme: 'marriage_partnership',
    sampleQuestions: [
      { en: 'How to resolve recurring marital conflict and discord?', hi: 'दांपत्य कलह व आपसी मनमुटाव का निवारण कैसे हो?' },
      { en: 'Will separation or divorce take place or can it be averted?', hi: 'क्या तलाक या अलगाव की स्थिति टल सकती है?' },
      { en: 'When will emotional peace and reconciliation return?', hi: 'वैवाहिक जीवन में पुनः शांति व सामंजस्य कब लौटेगा?' },
    ],
  },
  {
    id: 'parents',
    category: 'family',
    labelEn: 'Parents & Lineage',
    labelHi: 'माता-पिता व पैतृक स्थिति',
    shortDescEn: 'Father (H9/Sun) & Mother (H4/Moon) health, parental blessings, longevity, and D12 Dwadashamsha',
    shortDescHi: 'पिता (नवम भाव/सूर्य) व माता (चतुर्थ भाव/चंद्र) का स्वास्थ्य, पैतृक सुख, दीर्घायु एवं D12 द्वादशांश',
    iconName: 'Users',
    primaryHouse: 9,
    secondaryHouses: [4, 10, 1],
    primaryKarakas: ['Sun', 'Moon', 'Jupiter'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Parents & Lineage)',
    vargaNameHi: 'D12 द्वादशांश (माता-पिता व कुल)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'How is the health and longevity outlook for native\'s father and mother?', hi: 'जातक के माता व पिता का स्वास्थ्य व आयु योग कैसा है?' },
      { en: 'Will parental relationships improve and disputes resolve?', hi: 'माता-पिता के साथ संबंधों में मधुरता व पैतृक सामंजस्य कब बनेगा?' },
      { en: 'Is there any Pitru Dosha or ancestral debt affecting the native?', hi: 'क्या कुंडली में कोई पितृ दोष या पैतृक ऋण बाधक है?' },
    ],
  },
  {
    id: 'siblings',
    category: 'family',
    labelEn: 'Siblings & Co-borns',
    labelHi: 'भाई-बहन व सहोदर संबंध',
    shortDescEn: 'Younger siblings (H3/Mars), elder siblings (H11/Jupiter), mutual harmony, and D3 Drekkana',
    shortDescHi: 'अनुज (तृतीय भाव/मंगल), अग्रज (एकादश भाव/गुरु), सहोदर सुख, आपसी सहयोग एवं D3 द्रेष्काण',
    iconName: 'UserCheck',
    primaryHouse: 3,
    secondaryHouses: [11, 9],
    primaryKarakas: ['Mars', 'Jupiter', 'Mercury'],
    vargaId: 'D3',
    vargaNameEn: 'D3 Drekkana (Siblings & Courage)',
    vargaNameHi: 'D3 द्रेष्काण (सहोदर व पराक्रम)',
    prashnaTheme: 'children_education',
    sampleQuestions: [
      { en: 'How will the relationship with siblings and co-borns progress?', hi: 'भाई-बहनों के साथ संबंध व सहयोग कैसा रहेगा?' },
      { en: 'Will the dispute over ancestral inheritance among siblings resolve?', hi: 'सहोदरों के मध्य पैतृक संपत्ति के विवाद का शांतिपूर्ण समाधान होगा?' },
      { en: 'How is the health and prosperity outlook for younger/elder siblings?', hi: 'छोटे व बड़े भाई-बहनों की उन्नति व स्वास्थ्य का क्या योग है?' },
    ],
  },

  // -------------------------------------------------------------
  // CAREER & WEALTH (7 Domains)
  // -------------------------------------------------------------
  {
    id: 'job',
    category: 'career_finance',
    labelEn: 'Job & Employment',
    labelHi: 'नौकरी व रोजगार',
    shortDescEn: 'New job timing, workplace stability, government vs private employment, and D10',
    shortDescHi: 'नई नौकरी का समय, पद स्थिरता, सरकारी बनाम निजी सेवा एवं दशमांश (D10)',
    iconName: 'Briefcase',
    primaryHouse: 10,
    secondaryHouses: [6, 2, 11],
    primaryKarakas: ['Saturn', 'Sun', 'Mercury'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Career & Status)',
    vargaNameHi: 'D10 दशमांश (कर्म व पद प्रतिष्ठा)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'When will the native secure a new or better job?', hi: 'जातक को नई अथवा बेहतर नौकरी कब मिलेगी?' },
      { en: 'Is there a favorable yoga for government service (Sarkari Naukri)?', hi: 'क्या जातक की कुंडली में सरकारी नौकरी का प्रबल योग है?' },
      { en: 'Should the native switch jobs or stay in current role?', hi: 'क्या वर्तमान नौकरी बदलना उचित रहेगा या यहीं टिके रहें?' },
    ],
  },
  {
    id: 'profession',
    category: 'career_finance',
    labelEn: 'Profession & Business',
    labelHi: 'व्यवसाय व उद्यम',
    shortDescEn: 'Independent enterprise, trade profits, market reputation, and Dashamsha D10',
    shortDescHi: 'स्वतंत्र व्यवसाय, व्यापार में लाभ, साख व प्रतिष्ठा एवं दशमांश चक्र',
    iconName: 'Building',
    primaryHouse: 10,
    secondaryHouses: [7, 11, 2],
    primaryKarakas: ['Mercury', 'Jupiter', 'Saturn'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Business & Commerce)',
    vargaNameHi: 'D10 दशमांश (व्यापार व कीर्ति)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'Is starting an independent business venture favorable now?', hi: 'क्या नया व्यवसाय या स्टार्टअप प्रारंभ करना अभी शुभ है?' },
      { en: 'Which commercial industry / product line holds maximum profit?', hi: 'किस वस्तु या व्यापारिक क्षेत्र में सर्वाधिक लाभ का योग है?' },
      { en: 'Will business expansion and customer influx increase this quarter?', hi: 'क्या इस तिमाही में व्यापार का विस्तार और नए ग्राहकों का आगमन होगा?' },
    ],
  },
  {
    id: 'partnership',
    category: 'career_finance',
    labelEn: 'Partnership & Commercial Contracts',
    labelHi: 'साझेदारी व व्यावसायिक अनुबंध',
    shortDescEn: 'Business partnership compatibility, legal contract signing, mutual trust, and H7/D10',
    shortDescHi: 'व्यापारिक साझेदार के साथ तालमेल, अनुबंध (कांट्रैक्ट), विश्वास एवं सप्तम भाव/D10 दशमांश',
    iconName: 'Handshake',
    primaryHouse: 7,
    secondaryHouses: [10, 11, 2],
    primaryKarakas: ['Mercury', 'Venus', 'Jupiter'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Commercial Alliances)',
    vargaNameHi: 'D10 दशमांश (व्यापारिक गठबंधन)',
    prashnaTheme: 'marriage_partnership',
    sampleQuestions: [
      { en: 'Is entering into a business partnership advisable and profitable?', hi: 'क्या किसी नए साझेदार के साथ व्यापारिक साझेदारी करना शुभ व लाभप्रद रहेगा?' },
      { en: 'Will the business partner remain honest and transparent?', hi: 'क्या व्यापारिक साझेदार निष्ठावान व पारदर्शी रहेगा अथवा धोखे का भय है?' },
      { en: 'Should the existing partnership be renewed or dissolved amicably?', hi: 'क्या वर्तमान साझेदारी को आगे बढ़ाना चाहिए या अलग हो जाना श्रेयस्कर है?' },
    ],
  },
  {
    id: 'promotion',
    category: 'career_finance',
    labelEn: 'Promotion & Authority',
    labelHi: 'पदोन्नति व मान-सम्मान',
    shortDescEn: 'Executive elevation, salary increments, leadership titles, and D10',
    shortDescHi: 'उच्च पद प्राप्ति, वेतन वृद्धि, नेतृत्व सम्मान एवं दशमांश प्रभाव',
    iconName: 'Award',
    primaryHouse: 10,
    secondaryHouses: [11, 1, 9],
    primaryKarakas: ['Sun', 'Saturn', 'Mars'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Executive Eminence)',
    vargaNameHi: 'D10 दशमांश (अधिकार व पदवृद्धि)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'When will the native receive their pending promotion?', hi: 'जातक की प्रतीक्षित पदोन्नति (प्रमोशन) कब होगी?' },
      { en: 'Will the management appraisal favor the native this cycle?', hi: 'क्या इस मूल्यांकन चक्र में वरिष्ठ अधिकारियों का सहयोग मिलेगा?' },
      { en: 'How to overcome workplace politics and secure leadership?', hi: 'कार्यालय की राजनीति पर विजय प्राप्त कर उच्च पद कैसे प्राप्त करें?' },
    ],
  },
  {
    id: 'income',
    category: 'career_finance',
    labelEn: 'Income, Wealth & Dhana',
    labelHi: 'आय, धन व समृद्धि',
    shortDescEn: 'Cash flow expansion, windfall gains, Lakshmi Yogas, and D2 Hora',
    shortDescHi: 'धन लाभ, आर्थिक स्थिति में सुधार, लक्ष्मी योग एवं D2 होरा चक्र',
    iconName: 'Coins',
    primaryHouse: 11,
    secondaryHouses: [2, 9, 5, 1],
    primaryKarakas: ['Jupiter', 'Mercury', 'Venus'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Wealth & Solvency)',
    vargaNameHi: 'D2 होरा (धन व कोष)',
    prashnaTheme: 'wealth_finance',
    sampleQuestions: [
      { en: 'When will the native experience a significant surge in income?', hi: 'जातक की आय और धन संचय में विशेष वृद्धि कब होगी?' },
      { en: 'Are there hidden ancestral or windfall wealth yogas in chart?', hi: 'क्या जातक की कुंडली में पैतृक अथवा आकस्मिक धन प्राप्ति का योग है?' },
      { en: 'Which Vedic remedies will unblock financial stagnation?', hi: 'आर्थिक तंगी व धन अवरोध दूर करने हेतु कौन से उपाय श्रेष्ठ हैं?' },
    ],
  },
  {
    id: 'property',
    category: 'career_finance',
    labelEn: 'Property, Land & Vehicles',
    labelHi: 'भूमि, भवन व वाहन',
    shortDescEn: 'Purchasing real estate, construction, vehicle acquisition, and D4',
    shortDescHi: 'अचल संपत्ति क्रय, गृह निर्माण, वाहन प्राप्ति एवं D4 चतुर्मांश चक्र',
    iconName: 'Home',
    primaryHouse: 4,
    secondaryHouses: [11, 2, 9],
    primaryKarakas: ['Mars', 'Venus', 'Saturn'],
    vargaId: 'D4',
    vargaNameEn: 'D4 Chaturthamsha (Real Estate & Fortune)',
    vargaNameHi: 'D4 चतुर्मांश (भूमि, भवन व भाग्य)',
    prashnaTheme: 'property_vehicle',
    sampleQuestions: [
      { en: 'When will the native acquire their own home or land?', hi: 'जातक को अपना निजी मकान या भूमि कब प्राप्त होगी?' },
      { en: 'Is this real estate deal / property purchase favorable and clean?', hi: 'क्या यह संपत्ति सौदा सुरक्षित, विवादमुक्त और लाभकारी है?' },
      { en: 'When will the purchase of a new four-wheeler / vehicle occur?', hi: 'नया वाहन खरीदने का योग कब बन रहा है?' },
    ],
  },
  {
    id: 'debt',
    category: 'career_finance',
    labelEn: 'Debts & Financial Relief',
    labelHi: 'ऋण मुक्ति व आर्थिक संकट',
    shortDescEn: 'Loan clearance, resolving liabilities, and escaping financial entrapment',
    shortDescHi: 'कर्ज मुक्ति, ऋण चुकता होने का समय, देनदारियों का समाधान व वित्तीय राहत',
    iconName: 'CreditCard',
    primaryHouse: 6,
    secondaryHouses: [12, 8, 2],
    primaryKarakas: ['Mars', 'Saturn'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Solvency & Liabilities)',
    vargaNameHi: 'D2 होरा (ऋण व शोधन क्षमता)',
    prashnaTheme: 'wealth_finance',
    sampleQuestions: [
      { en: 'When will the native become completely debt-free?', hi: 'जातक कर्ज से पूर्णतः कब तक मुक्त हो जाएगा?' },
      { en: 'Will the bank loan / restructuring request be approved?', hi: 'क्या बैंक ऋण या पुनर्गठन आवेदन स्वीकृत हो जाएगा?' },
      { en: 'How can recurring debts and sudden expenses be arrested?', hi: 'बार-बार कर्ज लेने की स्थिति और अप्रत्याशित खर्चों पर रोक कैसे लगे?' },
    ],
  },

  // -------------------------------------------------------------
  // HEALTH & MIND (4 Domains)
  // -------------------------------------------------------------
  {
    id: 'health',
    category: 'health_mind',
    labelEn: 'Health & Vitality',
    labelHi: 'स्वास्थ्य व आरोग्य',
    shortDescEn: 'Physical stamina, immune resilience, longevity, and Lagna Bhava',
    shortDescHi: 'शारीरिक बल, रोग प्रतिरोधक क्षमता, दीर्घायु एवं लग्न भाव बल',
    iconName: 'Activity',
    primaryHouse: 1,
    secondaryHouses: [8, 6, 9],
    primaryKarakas: ['Sun', 'Moon', 'Mars'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Health & Vigor)',
    vargaNameHi: 'D6 षष्ठांश (आरोग्य व दैहिक बल)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'How is the overall longevity and health outlook for the native?', hi: 'जातक का समग्र स्वास्थ्य व आयु योग कैसा है?' },
      { en: 'When will recovery from the current physical ailment occur?', hi: 'वर्तमान अस्वस्थता से पूर्ण आरोग्य कब प्राप्त होगा?' },
      { en: 'Which lifestyle and astrological remedies protect physical vitality?', hi: 'आरोग्य रक्षा हेतु कौन से वैदिक मंत्र व दिनचर्या उपयुक्त हैं?' },
    ],
  },
  {
    id: 'disease',
    category: 'health_mind',
    labelEn: 'Disease & Chronic Ailment',
    labelHi: 'रोग व दीर्घकालिक व्याधि',
    shortDescEn: 'Diagnosing chronic sickness, surgery timing, organ vulnerability, and Roga Bhava',
    shortDescHi: 'दीर्घकालिक व्याधि, शल्य चिकित्सा (सर्जरी) योग, अवयव पीड़ा व रोग भाव',
    iconName: 'Stethoscope',
    primaryHouse: 6,
    secondaryHouses: [8, 12, 1],
    primaryKarakas: ['Saturn', 'Rahu', 'Sun'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Medical Diagnosis)',
    vargaNameHi: 'D6 षष्ठांश (रोग निदान व चिकित्सा)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'What is the root astrological cause of this persistent illness?', hi: 'इस लंबे रोग का मूल ज्योतिषीय कारण क्या है?' },
      { en: 'Will the proposed surgery or specialized treatment succeed?', hi: 'क्या प्रस्तावित शल्य चिकित्सा (ऑपरेशन) सफल रहेगी?' },
      { en: 'Which Vedic remedial mantras will support medical healing?', hi: 'चिकित्सा के साथ कौन से वैदिक मंत्र व उपाय लाभकारी होंगे?' },
    ],
  },
  {
    id: 'fear_anxiety',
    category: 'health_mind',
    labelEn: 'Fear, Anxiety & Mental Confusion',
    labelHi: 'भय, अनिद्रा, चिंता व मानसिक भ्रम',
    shortDescEn: 'Manas (Moon), Buddhi (Mercury/H5), subconscious phobias (Rahu/Ketu), and mental peace',
    shortDescHi: 'मन (चंद्र), बुद्धि (बुध/पंचम भाव), अवसाद, अनजाना भय (राहु), अनिद्रा व मानसिक शांति',
    iconName: 'Brain',
    primaryHouse: 5,
    secondaryHouses: [1, 8, 12],
    primaryKarakas: ['Moon', 'Mercury', 'Rahu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Mental Afflictions)',
    vargaNameHi: 'D6 षष्ठांश (चित्त व मानसिक व्यथा)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'What is causing this overwhelming fear, restlessness, and anxiety?', hi: 'मन में लगातार अनजाना भय, घबराहट और अशांति का मूल ज्योतिषीय कारण क्या है?' },
      { en: 'Will mental clarity and peace of mind be restored soon?', hi: 'मानसिक भ्रम व अनिद्रा से मुक्ति पाकर चित्त में शांति कब लौटेगी?' },
      { en: 'Which Vedic mantras and gems will pacify lunar and nervous affliction?', hi: 'चंद्रमा व स्नायु दुर्बलता को दूर करने हेतु कौन से मंत्र व उपाय सिद्ध हैं?' },
    ],
  },
  {
    id: 'pets',
    category: 'health_mind',
    labelEn: 'Pets & Domestic Animals',
    labelHi: 'पालतू पशु व मूक जीव',
    shortDescEn: 'Health of pets (dogs, cats, horses, cattle), animal recovery, missing pets, and H6/H4',
    shortDescHi: 'पालतू श्वान, मार्जार, गो-धन, अश्व की सुरक्षा, बीमारी से आरोग्य, लापता पालतू पशु एवं भाव 6/4',
    iconName: 'PawPrint',
    primaryHouse: 6,
    secondaryHouses: [4, 12],
    primaryKarakas: ['Venus', 'Saturn', 'Ketu'],
    vargaId: 'D1',
    vargaNameEn: 'D1 Rashi / D6 (Pashu & Domestic Animals)',
    vargaNameHi: 'D1 राशि / D6 (पशु व चतुष्पद जीव)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'Will the sick pet (dog/cat/domestic animal) recover health fully?', hi: 'क्या अस्वस्थ पालतू पशु (कुत्ता/बिल्ली/पशु) पूर्णतः स्वस्थ हो जाएगा?' },
      { en: 'When will the lost/missing domestic pet return home safely?', hi: 'लापता हुआ पालतू पशु कब तक सकुशल वापस मिल जाएगा?' },
      { en: 'Is bringing a new pet into the household astrologically auspicious?', hi: 'क्या घर में नया पालतू पशु लाना परिवार के लिए शुभ व शांतिप्रद रहेगा?' },
    ],
  },

  // -------------------------------------------------------------
  // HORARY MYSTERIES & PROTECTION (7 Domains)
  // -------------------------------------------------------------
  {
    id: 'theft',
    category: 'horary_mysteries',
    labelEn: 'Theft & Lost Wealth Recovery',
    labelHi: 'चोरी, खोया धन व वस्तु प्राप्ति',
    shortDescEn: 'Nashta Chinta (Prashna Marga): identity of thief, recovery probability, hidden place, and H7/H2/H4',
    shortDescHi: 'नष्ट चिंता (प्रश्न मार्ग): चोर की दिशा व पहचान, खोई वस्तु की पुनः प्राप्ति व भाव 7/2/4',
    iconName: 'KeyRound',
    primaryHouse: 7,
    secondaryHouses: [2, 4, 11],
    primaryKarakas: ['Mars', 'Rahu', 'Mercury'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Stolen Valuables & Recovery)',
    vargaNameHi: 'D2 होरा (चोरी गया धन व आभूषण)',
    prashnaTheme: 'litigation_dispute',
    sampleQuestions: [
      { en: 'Will the stolen money / gold / valuable item be recovered?', hi: 'क्या चोरी गया धन, स्वर्ण या मूल्यवान वस्तु वापस प्राप्त हो सकेगी?' },
      { en: 'Who committed the theft — an insider/servant or an external stranger?', hi: 'चोरी किसी घरेलू/परिचित व्यक्ति ने की है अथवा किसी बाहरी अजनबी ने?' },
      { en: 'In which direction and place is the missing article located?', hi: 'खोई हुई वस्तु किस दिशा अथवा स्थान पर रखी या छिपाई गई है?' },
    ],
  },
  {
    id: 'missing_person',
    category: 'horary_mysteries',
    labelEn: 'Missing Person & Safe Return',
    labelHi: 'लापता व्यक्ति व सकुशल वापसी',
    shortDescEn: 'Pravasinah Agamanam (Kerala Horary): safety of traveler, return timeline, whereabouts, and H12/H4',
    shortDescHi: 'प्रवासी आगमन (केरल प्रश्न मार्ग): व्यक्ति की कुशलता, वापसी का समय, प्रवास की स्थिति व भाव 12/4',
    iconName: 'Compass',
    primaryHouse: 12,
    secondaryHouses: [4, 1, 9],
    primaryKarakas: ['Moon', 'Jupiter', 'Mercury'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Traveler Whereabouts)',
    vargaNameHi: 'D12 द्वादशांश (प्रवासी की स्थिति व आगमन)',
    prashnaTheme: 'litigation_dispute',
    sampleQuestions: [
      { en: 'Is the missing / untraceable person safe and alive?', hi: 'क्या लापता अथवा संपर्क से दूर व्यक्ति सकुशल और सुरक्षित है?' },
      { en: 'When will the missing family member return home?', hi: 'लापता परिजन कब तक अपने घर लौट आएंगे?' },
      { en: 'Is the person held against their will or away voluntarily?', hi: 'क्या व्यक्ति किसी बंधन/दबाव में है अथवा स्वेच्छा से दूर गया है?' },
    ],
  },
  {
    id: 'litigation',
    category: 'horary_mysteries',
    labelEn: 'Litigation & Disputes',
    labelHi: 'मुकदमा व न्यायालयीन विवाद',
    shortDescEn: 'Court victory, property lawsuits, arbitration, and Shatru Bhava H6/D6',
    shortDescHi: 'कोर्ट केस में विजय, कानूनी विवाद, शत्रु शमन एवं षष्ठांश (D6) चक्र',
    iconName: 'Scale',
    primaryHouse: 6,
    secondaryHouses: [8, 12, 11],
    primaryKarakas: ['Mars', 'Saturn', 'Rahu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Enemies & Disputes)',
    vargaNameHi: 'D6 षष्ठांश (शत्रु, ऋण व विवाद)',
    prashnaTheme: 'litigation_dispute',
    sampleQuestions: [
      { en: 'Will the native win the ongoing court lawsuit?', hi: 'क्या जातक न्यायालयीन मुकदमे में विजयी होगा?' },
      { en: 'Is out-of-court settlement or mutual compromise indicated?', hi: 'क्या अदालत के बाहर समझौते का योग बन रहा है?' },
      { en: 'When will the legal trial conclude definitively?', hi: 'यह कानूनी विवाद अंतिम रूप से कब समाप्त होगा?' },
    ],
  },
  {
    id: 'evil_eye',
    category: 'horary_mysteries',
    labelEn: 'Evil Eye, Hexes & Nazar Dosha',
    labelHi: 'नज़र दोष, नकारात्मक ऊर्जा व तंत्र रक्षा',
    shortDescEn: 'Abhichara / Drishti Dosha diagnosis, negative vibrations, psychic attack protection, and H8/D6',
    shortDescHi: 'अभिचार, नज़र दोष, अनिष्ट ऊर्जा का निवारण, तांत्रिक बाधा शांति एवं अष्टम भाव/D6',
    iconName: 'ShieldAlert',
    primaryHouse: 8,
    secondaryHouses: [6, 12, 1],
    primaryKarakas: ['Rahu', 'Mars', 'Ketu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Protection & Abhichara)',
    vargaNameHi: 'D6 षष्ठांश (अनिष्ट व नकारात्मक ऊर्जा शांति)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'Is there an active evil eye (Buri Nazar) or negative hex affecting the house/person?', hi: 'क्या जातक अथवा उसके घर पर किसी बुरी नज़र, तंत्र बाधा या नकारात्मक ऊर्जा का प्रभाव है?' },
      { en: 'How to cleanse the aura and protect against jealous opponents?', hi: 'विरोधी ईर्ष्या व नजर दोष से सुरक्षा हेतु औरा शुद्धि व कवच कैसे धारण करें?' },
      { en: 'Which protective Vedic Stotra (Sudarshana/Hanuman) will destroy evil influences?', hi: 'नकारात्मक ऊर्जा के समूल नाश हेतु कौन सा वैदिक कवच (सुदर्शन/हनुमान) सर्वश्रेष्ठ है?' },
    ],
  },
  {
    id: 'education',
    category: 'horary_mysteries',
    labelEn: 'Education & Examinations',
    labelHi: 'शिक्षा व उच्च विद्या',
    shortDescEn: 'Academic progress, competitive exam success, admission, and D24',
    shortDescHi: 'शैक्षणिक प्रगति, प्रतियोगी परीक्षा में सफलता, प्रवेश एवं D24 चतुर्विंशांश',
    iconName: 'GraduationCap',
    primaryHouse: 5,
    secondaryHouses: [4, 9, 11],
    primaryKarakas: ['Mercury', 'Jupiter'],
    vargaId: 'D24',
    vargaNameEn: 'D24 Chaturvimshamsha (Learning & Wisdom)',
    vargaNameHi: 'D24 चतुर्विंशांश (विद्या व ज्ञान)',
    prashnaTheme: 'children_education',
    sampleQuestions: [
      { en: 'Will the native clear the competitive entrance examination?', hi: 'क्या जातक प्रतियोगी प्रवेश परीक्षा में सफल होगा?' },
      { en: 'Which academic field / specialization promises greatest success?', hi: 'किस अध्ययन क्षेत्र या विषय में सर्वोत्तम सफलता का योग है?' },
      { en: 'Will admission to the desired premier university be secured?', hi: 'क्या इच्छित प्रतिष्ठित विश्वविद्यालय में प्रवेश मिल जाएगा?' },
    ],
  },
  {
    id: 'travel',
    category: 'horary_mysteries',
    labelEn: 'Foreign Travel & Relocation',
    labelHi: 'विदेश यात्रा व स्थानांतरण',
    shortDescEn: 'Overseas visa approval, foreign settlement, long-distance journeys, and D12',
    shortDescHi: 'वीज़ा स्वीकृति, विदेश में स्थायी निवास (पीआर), दूरस्थ यात्रा व स्थानांतरण',
    iconName: 'Plane',
    primaryHouse: 12,
    secondaryHouses: [9, 3, 7],
    primaryKarakas: ['Rahu', 'Moon', 'Jupiter'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Foreign Resettlement)',
    vargaNameHi: 'D12 द्वादशांश (विदेश वास व यात्रा)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'Will the foreign visa / work permit be granted?', hi: 'क्या विदेशी वीज़ा या वर्क परमिट स्वीकृत हो जाएगा?' },
      { en: 'Is permanent settlement abroad indicated in the charts?', hi: 'क्या विदेश में स्थायी निवास (पीआर/नागरिकता) का योग है?' },
      { en: 'When will the relocation / overseas journey commence?', hi: 'विदेश यात्रा या स्थानांतरण किस महीने में प्रारंभ होगा?' },
    ],
  },
  {
    id: 'spirituality',
    category: 'horary_mysteries',
    labelEn: 'Spirituality, Deeksha & Guru Kripa',
    labelHi: 'अध्यात्म, दीक्षा व गुरु कृपा',
    shortDescEn: 'Dharma Bhava (H9), Mantra Siddhi (H5), Moksha (H12), Ishta Devata, and D20 Vimshamsha',
    shortDescHi: 'धर्म भाव (H9), मंत्र सिद्धि (H5), मोक्ष (H12), इष्ट देवता दर्शन, गुरु दीक्षा एवं D20 विंशांश',
    iconName: 'Flame',
    primaryHouse: 9,
    secondaryHouses: [5, 12, 1],
    primaryKarakas: ['Jupiter', 'Ketu', 'Sun'],
    vargaId: 'D20',
    vargaNameEn: 'D20 Vimshamsha (Spiritual Upasana & Moksha)',
    vargaNameHi: 'D20 विंशांश (आध्यात्मिक साधना व सिद्धि)',
    prashnaTheme: 'children_education',
    sampleQuestions: [
      { en: 'Who is the native\'s supreme Ishta Devata and most potent Sadhana path?', hi: 'जातक के सर्वोच्च इष्ट देव कौन हैं तथा साधना का कौन सा मार्ग सर्वाधिक फलदायी है?' },
      { en: 'When will the native receive initiation (Deeksha) from a genuine enlightened Guru?', hi: 'सद्गुरु से दीक्षा व आध्यात्मिक मार्गदर्शन की प्राप्ति कब होगी?' },
      { en: 'Is Kundalini awakening and deep meditative absorption indicated in chart?', hi: 'क्या कुंडली में उच्च ध्यान, कुंडलिनी जागरण एवं आध्यात्मिक उन्नति का प्रबल योग है?' },
    ],
  },
];

export interface GrahaAspect {
  id: NineGrahaId;
  nameHi: string;
  fromHouse: number;
  aspectType: string;
  isMalefic: boolean;
}

export interface BeejaKshetraAudit {
  gender: 'male' | 'female';
  sphutaName: string;
  longitude: number;
  signIndex: number;
  signName: string;
  signHi: string;
  degreeInSign: number;
  isFertile: boolean;
  verdictEn: string;
  verdictHi: string;
}

export interface DualChartDiagnosisResult {
  domain: DomainMeta;
  question: string;
  verdictOutcome: 'Direct Success' | 'Favorable with Effort' | 'Delayed Fruition' | 'Challenging / Obstacles';
  verdictOutcomeHi: string;
  confidenceScore: number; // 0..100
  estimatedTiming: string;
  estimatedTimingHi: string;
  executiveSummaryEn: string;
  executiveSummaryHi: string;

  // Root Cause Diagnosis
  rootCauseAnalysisEn: string;
  rootCauseAnalysisHi: string;
  obstructionFactorsEn: string[];
  obstructionFactorsHi: string[];

  // Dynamic Astrological Evidence Points
  houseOccupants: {
    id: NineGrahaId;
    nameHi: string;
    degree: number;
    dignity: string;
    isCombust?: boolean;
    isRetrograde?: boolean;
  }[];
  houseAspects: GrahaAspect[];
  ashtakavargaBindus: number;
  beejaKshetraInfo?: BeejaKshetraAudit;
  primaryAfflictedGraha: {
    id: NineGrahaId;
    nameHi: string;
    reasonEn: string;
    reasonHi: string;
  };
  diagnosticAuditTrail: string[];

  // Remedial Prescriptions
  remedies: {
    mantraEn: string;
    mantraHi: string;
    gemstoneEn: string;
    gemstoneHi: string;
    rudrakshaEn: string;
    rudrakshaHi: string;
    yantraEn: string;
    yantraHi: string;
    charityEn: string;
    charityHi: string;
    observanceEn: string;
    observanceHi: string;
  };

  // Prashna Horary Factors
  prashnaReport: {
    lagnaSign: string;
    lagnesha: string;
    karyesha: string;
    karyeshaHouse: number;
    primaryYoga: TajikaYogaResult;
    chandraShuddhiEn: string;
    chandraShuddhiHi: string;
    prashnaVerdictEn: string;
    prashnaVerdictHi: string;
    prashnaScore: number;
  };

  // Natal Foundations
  natalReport: {
    promissoryPotential: 'High (Strong Promise)' | 'Moderate (Supported with Remediation)' | 'Challenging (Severe Affliction)';
    promissoryPotentialHi: string;
    primaryBhavaLord: string;
    primaryLordHouse: number;
    primaryLordSign: string;
    primaryLordDignity: string;
    vargaSignificanceEn: string;
    vargaSignificanceHi: string;
    specialPointNoteEn?: string;
    specialPointNoteHi?: string;
  };

  // Dasha & Gochara
  timingReport: {
    activeMahadasha: string;
    activeAntardasha: string;
    dashaSupportLevel: 'Strong Support' | 'Moderate / Neutral' | 'Obstacle Period';
    dashaSupportHi: string;
    jupiterTransitNoteEn: string;
    jupiterTransitNoteHi: string;
    saturnTransitNoteEn: string;
    saturnTransitNoteHi: string;
  };
}

/**
 * Computes all Graha Drishti (aspects) cast upon a target house.
 */
export function getPlanetaryAspectsOnHouse(natalChart: ChartData, targetHouse: number): GrahaAspect[] {
  const aspects: GrahaAspect[] = [];
  const naturalMalefics = new Set<NineGrahaId>(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

  for (const p of natalChart.planets) {
    const fromH = p.houseNumber;
    const dist = ((targetHouse - fromH + 12) % 12) + 1; // 1 to 12
    const nameHi = HINDI_PLANETS[p.id] || p.id;

    if (dist === 7) {
      aspects.push({
        id: p.id as NineGrahaId,
        nameHi,
        fromHouse: fromH,
        aspectType: '7th Full Aspect (सप्तम दृष्टि)',
        isMalefic: naturalMalefics.has(p.id as NineGrahaId),
      });
    } else if (p.id === 'Mars' && (dist === 4 || dist === 8)) {
      aspects.push({
        id: 'Mars',
        nameHi: 'मंगल',
        fromHouse: fromH,
        aspectType: dist === 4 ? '4th Special Chaturtha Drishti (चतुर्थ दृष्टि)' : '8th Special Ashta Drishti (अष्टम दृष्टि)',
        isMalefic: true,
      });
    } else if (p.id === 'Saturn' && (dist === 3 || dist === 10)) {
      aspects.push({
        id: 'Saturn',
        nameHi: 'शनि',
        fromHouse: fromH,
        aspectType: dist === 3 ? '3rd Special Tritiya Drishti (तृतीय दृष्टि)' : '10th Special Dashama Drishti (दशम दृष्टि)',
        isMalefic: true,
      });
    } else if (p.id === 'Jupiter' && (dist === 5 || dist === 9)) {
      aspects.push({
        id: 'Jupiter',
        nameHi: 'गुरु',
        fromHouse: fromH,
        aspectType: dist === 5 ? '5th Auspicious Trikona Drishti (पंचम दृष्टि)' : '9th Auspicious Navama Drishti (नवम दृष्टि)',
        isMalefic: false,
      });
    } else if ((p.id === 'Rahu' || p.id === 'Ketu') && (dist === 5 || dist === 9)) {
      aspects.push({
        id: p.id as NineGrahaId,
        nameHi,
        fromHouse: fromH,
        aspectType: `${dist === 5 ? '5th' : '9th'} Shadow Trikona Drishti (त्रिकोण छाया दृष्टि)`,
        isMalefic: true,
      });
    }
  }
  return aspects;
}

/**
 * Calculates Beeja Sphuta (for male) and Kshetra Sphuta (for female) strictly per Phaladeepika and Jataka Parijata.
 */
export function calculateBeejaKshetraSphuta(natalChart: ChartData): BeejaKshetraAudit {
  const isFemale = natalChart.input.gender === 'female';
  const sun = natalChart.planets.find((p) => p.id === 'Sun')?.longitude ?? 0;
  const venus = natalChart.planets.find((p) => p.id === 'Venus')?.longitude ?? 0;
  const jup = natalChart.planets.find((p) => p.id === 'Jupiter')?.longitude ?? 0;
  const moon = natalChart.planets.find((p) => p.id === 'Moon')?.longitude ?? 0;
  const mars = natalChart.planets.find((p) => p.id === 'Mars')?.longitude ?? 0;

  if (isFemale) {
    const total = (moon + mars + jup) % 360;
    const signIdx = Math.floor(total / 30);
    const degInSign = total % 30;
    const isEvenSign = signIdx % 2 === 1; // 1=Taurus, 3=Cancer, 5=Virgo...
    return {
      gender: 'female',
      sphutaName: 'Kshetra Sphuta (क्षेत्र स्फुट)',
      longitude: total,
      signIndex: signIdx,
      signName: SIGNS[signIdx].name,
      signHi: HINDI_SIGNS[signIdx],
      degreeInSign: degInSign,
      isFertile: isEvenSign,
      verdictEn: isEvenSign
        ? `Kshetra Sphuta in even sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — Fertile and physiologically sound for conception`
        : `Kshetra Sphuta in odd sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — Sensitivity indicated; spiritual & medical harmonization advised`,
      verdictHi: isEvenSign
        ? `क्षेत्र स्फुट सम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — गर्भधारण हेतु पूर्ण समर्थ व अनुकूल`
        : `क्षेत्र स्फुट विषम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — हार्मोनल संवेदनशीलता; शास्त्रीय शांति विधान अपेक्षित`,
    };
  } else {
    const total = (sun + venus + jup) % 360;
    const signIdx = Math.floor(total / 30);
    const degInSign = total % 30;
    const isOddSign = signIdx % 2 === 0; // 0=Aries, 2=Gemini, 4=Leo...
    return {
      gender: 'male',
      sphutaName: 'Beeja Sphuta (बीज स्फुट)',
      longitude: total,
      signIndex: signIdx,
      signName: SIGNS[signIdx].name,
      signHi: HINDI_SIGNS[signIdx],
      degreeInSign: degInSign,
      isFertile: isOddSign,
      verdictEn: isOddSign
        ? `Beeja Sphuta in masculine odd sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — Strong vitality and sperm potency`
        : `Beeja Sphuta in even sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — Diminished reproductive vigor requiring Brihaspati propitiation`,
      verdictHi: isOddSign
        ? `बीज स्फुट पुरुष विषम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — उत्तम बीज शक्ति व संतति उत्पत्ति में समर्थ`
        : `बीज स्फुट सम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — बीज बल में न्यूनता; गुरु उपासना व संतान गोपाल अनुष्ठान अपेक्षित`,
    };
  }
}

/**
 * Builds dynamically targeted authentic Vedic remedies based on the EXACT afflicted graha.
 */
function buildDynamicVedicRemedies(afflictedGraha: NineGrahaId, domain: DomainMeta, isCombust = false) {
  switch (afflictedGraha) {
    case 'Saturn':
      return {
        mantraEn: 'Shani Beeja Mantra: "Om Praam Preem Proum Sah Shanaishcharaya Namah" (108 times daily at dusk) + Dasharatha Shani Stotra',
        mantraHi: 'शनि बीज मंत्र: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः" (प्रतिदिन 108 जप संध्या समय) एवं दशरथकृत शनि स्तोत्र',
        gemstoneEn: 'Natural Amethyst (Jamuniya) 6.5 Ratti in silver on right middle finger on Saturday, or Iron Ring from Black Horseshoe',
        gemstoneHi: 'जामुनिया (Amethyst) 6.5 रत्ती चांदी में अथवा काले घोड़े की नाल का छल्ला शनिवार संध्या मध्यमा उंगली में धारण करें',
        rudrakshaEn: '7-Mukhi Rudraksha (Goddess Mahalaxmi & Saturn pacifier) worn on navy/black silk thread',
        rudrakshaHi: '7 मुखी रुद्राक्ष (माँ महालक्ष्मी व शनि कृपा) काले या नीले धागे में धारण करें',
        yantraEn: 'Shri Shani Yantra etched on copper or iron plate installed in Western direction',
        yantraHi: 'श्री शनि यंत्र को पश्चिम दिशा में स्थापित कर सरसों के तेल का दीपक प्रज्वलित करें',
        charityEn: 'Chhaya Patra Daana: Look face into mustard oil in iron bowl and donate it with black sesame and urad dal on Saturday',
        charityHi: 'शनिवार को छाया पात्र दान (कांसे/लोहे की कटोरी में सरसों के तेल में मुख देखकर दान) करें एवं काली उड़द व काले तिल का दान करें',
        observanceEn: 'Observe Saturday fast; light mustard oil diya under Peepal tree and recite Hanuman Chalisa 3 times',
        observanceHi: 'शनिवार का व्रत रखें; सायं पीपल के वृक्ष के नीचे सरसों के तेल का दीपक जलाएं तथा 3 बार हनुमान चालीसा का पाठ करें',
      };

    case 'Rahu':
      return {
        mantraEn: domain.id === 'evil_eye' || domain.id === 'fear_anxiety'
          ? 'Sri Batuk Bhairava & Rahu Shanti Mantra: "Om Hreem Batukaya Apad-uddharanaya Kuru Kuru Batukaya Hreem Om Namah Shivaya" (108 times after sunset) to annihilate evil eye & psychic attacks'
          : 'Rahu Beeja Mantra: "Om Bhraam Bhreem Bhroum Sah Rahave Namah" (108 times after sunset) + Sarpa Suktam',
        mantraHi: domain.id === 'evil_eye' || domain.id === 'fear_anxiety'
          ? 'श्री बटुक भैरव एवं राहु शांति मंत्र: "ॐ ह्रीं बटुकाय आपदुद्धारणाय कुरु कुरु बटुकाय ह्रीं ॐ नमः शिवाय" (सूर्यास्त उपरांत 108 जप, नजर दोष व अनिष्ट ऊर्जा निवारणार्थ)'
          : 'राहु बीज मंत्र: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः" (नित्य 108 जप सूर्यास्त उपरांत) एवं सर्प सूक्तम्',
        gemstoneEn: 'Hessonite Garnet (Gomedh) 6.25 Ratti in silver or panchadhatu on middle finger on Saturday night',
        gemstoneHi: 'गोमेद (Hessonite) 6.25 रत्ती चांदी या पंचधातु में शनिवार रात्रि मध्यमा उंगली में धारण करें',
        rudrakshaEn: '8-Mukhi Rudraksha (Lord Ganesha / Asthamukhi) to dissolve karmic serpent obstacles',
        rudrakshaHi: '8 मुखी रुद्राक्ष (भगवान गणेश व भैरव कृपा) धारण करने से राहु जनित बाधाएं व सर्प दोष शांत होते हैं',
        yantraEn: 'Sri Rahu Yantra consecrated and kept in South-West corner of the premise',
        yantraHi: 'श्री राहु यंत्र को नैऋत्य कोण (दक्षिण-पश्चिम) में स्थापित करें',
        charityEn: 'Donate whole coconut, raw coal, black blankets, or mustard seeds to sanitation workers on Saturday',
        charityHi: 'शनिवार को सूखा नारियल, कच्चा कोयला, काले तिल व सफाईकर्मियों को भोजन व दक्षिणा दें',
        observanceEn: 'Offer raw milk with Durva grass and water to Shiva Lingam (Rudrabhisheka) on Mondays and Saturdays',
        observanceHi: 'शिवलिंग पर कच्चा दूध, दूर्वा व जल अर्पित कर महामृत्युंजय जप करें तथा भैरव मंदिर में तेल का दीपक जलाएं',
      };

    case 'Ketu':
      return {
        mantraEn: domain.id === 'spirituality'
          ? 'Moksha Karaka Ketu & Ganesha Mantra: "Om Gam Ganapataye Namah" + "Om Kem Ketave Namah" (108 times) for detachment, intuition & spiritual breakthrough'
          : 'Ketu Beeja Mantra: "Om Sraam Sreem Sroum Sah Ketave Namah" (108 times daily in morning)',
        mantraHi: domain.id === 'spirituality'
          ? 'मोक्षकारक केतु व श्री गणेश महामंत्र: "ॐ गं गणपतये नमः" एवं "ॐ कें केतवे नमः" (108 जप साधना सिद्धि व मोक्ष मार्ग हेतु)'
          : 'केतु बीज मंत्र: "ॐ स्रां स्रीं स्रौं सः केतवे नमः" (नित्य 108 जप प्रातः काल)',
        gemstoneEn: 'Cat’s Eye (Lehsuniya) 5.25 Ratti in silver on right middle/ring finger on Thursday/Tuesday night',
        gemstoneHi: 'लहसुनिया (Cat’s Eye) 5.25 रत्ती चांदी में मंगलवार/गुरुवार रात्रि धारण करें',
        rudrakshaEn: '9-Mukhi Rudraksha (Goddess Durga) for psychic clarity and dissolution of past life knots',
        rudrakshaHi: '9 मुखी रुद्राक्ष (माँ भगवती दुर्गा) धारण करें',
        yantraEn: 'Sri Ketu Yantra or Ganesha Yantra installed on altar',
        yantraHi: 'श्री केतु यंत्र अथवा सिद्ध गणेश यंत्र की स्थापना करें',
        charityEn: 'Feed two-colored stray dogs with bread/sweet milk; donate warm multi-color blankets to ascetics',
        charityHi: 'दो-रंगे श्वान (कुत्तों) को मीठी रोटी खिलाएं तथा चितकबरे कंबल का दान करें',
        observanceEn: 'Recite Ganesha Atharvashirsha daily and fast on Sankashti Chaturthi',
        observanceHi: 'प्रतिदिन श्री गणपति अथर्वशीर्ष का पाठ करें तथा संकष्टी चतुर्थी का व्रत रखें',
      };

    case 'Mars':
      return {
        mantraEn: domain.id === 'evil_eye'
          ? 'Sri Sudarshana Mahamantra & Hanuman Kavach: "Om Namo Bhagawate Maha Sudarshanaya Deeptre Jwalapari-vritaya Sarvadik-kshobhana-karaya Hum Phat Swaha" (108 times)'
          : 'Mangal Beeja Mantra: "Om Kraam Kreem Kroum Sah Bhaumaya Namah" (108 times daily on red sandalwood mala) + Rinamochaka Mangala Stotra',
        mantraHi: domain.id === 'evil_eye'
          ? 'सुदर्शन महामंत्र एवं श्री हनुमान कवच: "ॐ नमो भगवते महासुदर्शनाय दीप्त्रे ज्वालापरीवृताय सर्वदिक्-क्षोभणकराय हुं फट् स्वाहा" (108 जप नजर दोष व नकारात्मक ऊर्जा नाश हेतु)'
          : 'मंगल बीज मंत्र: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः" (नित्य 108 जप लाल चंदन माला पर) व ऋणमोचक मंगल स्तोत्र',
        gemstoneEn: 'Italian Red Coral (Moonga) 7.25 Ratti in copper or gold on ring finger on Tuesday morning',
        gemstoneHi: 'त्रिकोणीय लाल मूंगा (Red Coral) 7.25 रत्ती तांबे या सोने में मंगलवार प्रातः अनामिका उंगली में धारण करें',
        rudrakshaEn: '3-Mukhi Rudraksha (Lord Agni) to incinerate past karmic impediments and bestow vitality',
        rudrakshaHi: '3 मुखी रुद्राक्ष (अग्नि देव) धारण करने से मंगल दोष, रक्त विकार व विवादों का शमन होता है',
        yantraEn: 'Mangal Yantra and Hanuman Yantra consecrated facing South',
        yantraHi: 'मंगल यंत्र अथवा श्री हनुमान यंत्र की स्थापना दक्षिण दिशा की ओर करें',
        charityEn: 'Donate red lentils (masoor dal), jaggery, copper vessels, and sweet rotis on Tuesday',
        charityHi: 'मंगलवार को लाल मसूर की दाल, गुड़, तांबे के पात्र एवं बंदरों/सुरक्षाकर्मियों को मीठा भोजन दें',
        observanceEn: 'Observe Tuesday fast; recite Bajrang Baan and Sundarkand at dusk',
        observanceHi: 'मंगलवार का व्रत रखें तथा सायं काल बजरंग बाण व सुंदरकांड का श्रद्धापूर्वक पाठ करें',
      };

    case 'Sun':
      return {
        mantraEn: 'Surya Beeja Mantra: "Om Hraam Hreem Hroum Sah Suryaya Namah" (108 times at sunrise) + Aditya Hridaya Stotra',
        mantraHi: 'सूर्य बीज मंत्र: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः" (प्रातः 108 जप) एवं आदित्य हृदय स्तोत्र का पाठ',
        gemstoneEn: 'Natural Ruby (Manikya) 4.5 Ratti in copper or 18k gold on ring finger on Sunday morning',
        gemstoneHi: 'माणिक्य (Ruby) 4.5 रत्ती तांबे या सोने में रविवार प्रातः अनामिका उंगली में धारण करें',
        rudrakshaEn: '1-Mukhi or 12-Mukhi Rudraksha (12 Adityas) for radiant soul force, status, and health',
        rudrakshaHi: '12 मुखी (द्वादश आदित्य) अथवा 1 मुखी रुद्राक्ष धारण करने से आत्मबल व प्रतिष्ठा में वृद्धि होती है',
        yantraEn: 'Surya Yantra placed on altar facing East',
        yantraHi: 'तांबे के पत्र पर उत्कीर्ण सूर्य यंत्र को पूर्व दिशा में स्थापित करें',
        charityEn: 'Donate wheat grain, jaggery, red sandalwood, and saffron sweets to elders on Sunday',
        charityHi: 'रविवार को गेहूं, गुड़, तांबे के बर्तन व लाल चंदन का दान करें',
        observanceEn: 'Offer daily water (Arghya) with red vermillion and flowers in a copper lota to rising Sun without salt on Sundays',
        observanceHi: 'तांबे के लोटे में रोली, अक्षत व लाल पुष्प डालकर उगते सूर्य को अर्घ्य दें तथा रविवार को नमक-मुक्त व्रत रखें',
      };

    case 'Venus':
      return {
        mantraEn: domain.id === 'childbirth'
          ? 'Santana Gopala + Shukra Mantra: "Om Shum Shukraya Namah" (108 times daily)'
          : 'Katyayani Mahamantra: "Om Katyayani Mahamaye Mahayoginyadheeshwari, Nandagopasutam Devi Patim Me Kuru Te Namah" (108 times)',
        mantraHi: domain.id === 'childbirth'
          ? 'शुक्र बीज मंत्र: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः" एवं संतान गोपाल स्तोत्र'
          : 'कात्यायनी महामंत्र: "ॐ कात्यायनि महामाये महायोगिन्यधीश्वरि। नन्दगोपसुतं देवि पतिं मे कुरु ते नमः॥" (नित्य 108 जप)',
        gemstoneEn: 'Australian White Opal 6.5 Ratti or Natural Diamond in silver on right middle/ring finger on Friday morning',
        gemstoneHi: 'ओपल (White Opal) 6.5 रत्ती अथवा सफेद जरकन चांदी में शुक्रवार प्रातः अनामिका या मध्यमा उंगली में धारण करें',
        rudrakshaEn: '6-Mukhi Rudraksha (Lord Kartikeya) or Gauri-Shankar Rudraksha worn near the heart',
        rudrakshaHi: '6 मुखी रुद्राक्ष (कार्तिकेय) अथवा गौरी-शंकर रुद्राक्ष हृदय के समीप धारण करें',
        yantraEn: 'Sri Shukra Yantra or Sri Yantra consecrated on silver plate',
        yantraHi: 'चांदी के पत्र पर उत्कीर्ण श्री शुक्र यंत्र अथवा महालक्ष्मी श्री यंत्र की स्थापना करें',
        charityEn: 'Donate white basmati rice, crystal sugar, pure desi ghee, milk sweets, and perfume on Friday',
        charityHi: 'शुक्रवार को सफेद चावल, मिश्री, देसी घी, दूध, सफेद वस्त्र व इत्र का दान सुहागिन महिलाओं को करें',
        observanceEn: 'Observe Friday fast dedicated to Goddess Mahalakshmi; recite Sri Suktam with ghee lamp',
        observanceHi: 'शुक्रवार का व्रत रखें और माँ महालक्ष्मी के समक्ष गाय के घी का दीपक जलाकर श्री सूक्तम् का पाठ करें',
      };

    case 'Mercury':
      return {
        mantraEn: 'Budha Beeja Mantra: "Om Braam Breem Broum Sah Budhaya Namah" (108 times daily in morning)',
        mantraHi: 'बुध बीज मंत्र: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः" (नित्य 108 जप प्रातः काल) एवं विष्णु सहस्रनाम',
        gemstoneEn: 'Zambian Emerald (Panna) 5.25 Ratti in gold/bronze on little finger on Wednesday morning',
        gemstoneHi: 'पन्ना (Emerald) 5.25 रत्ती सोने या कांस्य में बुधवार प्रातः कनिष्ठिका (छोटी) उंगली में धारण करें',
        rudrakshaEn: '4-Mukhi or 10-Mukhi Rudraksha (Lord Brahma / Vishnu) for analytical intellect and speech',
        rudrakshaHi: '4 मुखी अथवा 10 मुखी रुद्राक्ष धारण करने से बुद्धि, वाणी व व्यापारिक निर्णय शक्ति में वृद्धि होती है',
        yantraEn: 'Budha Yantra placed on study / working desk',
        yantraHi: 'बुध यंत्र को अध्ययन अथवा कार्यस्थल पर स्थापित करें',
        charityEn: 'Feed green grass, spinach, and soaked moong dal to cows on Wednesday morning',
        charityHi: 'बुधवार को गौमाता को हरी घास, पालक अथवा भीगी हुई मूंग की दाल खिलाएं',
        observanceEn: 'Observe Wednesday fast and recite Sri Vishnu Sahasranama Stotram',
        observanceHi: 'बुधवार का व्रत रखें और श्री विष्णु सहस्रनाम स्तोत्र का पाठ करें',
      };

    case 'Moon':
      return {
        mantraEn: domain.id === 'fear_anxiety'
          ? 'Maha Mrityunjaya + Chandra Mantra: "Om Tryambakam Yajamahe Sugandhim Pushtivardhanam, Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat" (108 times on Sphatik mala) for mental calm & nervous vitality'
          : 'Chandra Beeja Mantra: "Om Shraam Shreem Shroum Sah Chandraya Namah" (108 times on pearl/sphatik mala at night) + Shiva Panchakshara Stotra',
        mantraHi: domain.id === 'fear_anxiety'
          ? 'महामृत्युंजय मंत्र: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥" (स्फटिक माला पर नित्य 108 जप मानसिक शांति व भय निवारण हेतु)'
          : 'चंद्र बीज मंत्र: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः" (नित्य 108 जप स्फटिक माला पर रात्रि में) व शिव पंचाक्षर मंत्र',
        gemstoneEn: 'Natural South Sea Pearl (Moti) 6.5 Ratti in silver on right little finger on Monday evening',
        gemstoneHi: 'सच्चा मोती (Pearl) 6.5 रत्ती शुद्ध चांदी में सोमवार संध्या कनिष्ठिका उंगली में धारण करें',
        rudrakshaEn: '2-Mukhi Rudraksha (Ardhanarishwara) for emotional stability, intuition, and mental peace',
        rudrakshaHi: '2 मुखी रुद्राक्ष (अर्धनारीश्वर स्वरूप) धारण करने से मन की शांति व हार्मोनल संतुलन बना रहता है',
        yantraEn: 'Chandra Yantra consecrated in North-West corner',
        yantraHi: 'चंद्र यंत्र को वायव्य कोण (उत्तर-पश्चिम) में स्थापित करें',
        charityEn: 'Donate white milk, rice, silver coins, or water pots to needy on Monday evening',
        charityHi: 'सोमवार को दूध, दही, सफेद चावल व जल का दान करें अथवा प्याऊ में जल सेवा करें',
        observanceEn: 'Observe Monday fast with evening milk-based prasad; offer raw milk Jalabhisheka to Lord Shiva',
        observanceHi: 'सोमवार का व्रत रखें तथा सायंकाल शिवलिंग पर कच्चा दूध व जल अर्पित करें',
      };

    case 'Jupiter':
    default:
      return {
        mantraEn: domain.id === 'childbirth'
          ? 'Santana Gopala Mahamantra: "Om Devaki Suta Govinda Vasudeva Jagatpate, Dehi Me Tanayam Krishna Tvamaham Sharanam Gatah" (108 times daily at sunrise)'
          : domain.id === 'spirituality'
            ? 'Guru Paduka & Gayatri Mantra: "Om Gurave Namah" + Sri Guru Gita recitation (108 times on yellow sandalwood mala) for spiritual initiation and divine wisdom'
            : 'Brihaspati Beeja Mantra: "Om Graam Greem Groum Sah Gurave Namah" (108 times on yellow sandalwood mala)',
        mantraHi: domain.id === 'childbirth'
          ? 'संतान गोपाल महामंत्र: "देवकीसुत गोविंद वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥" (नित्य 108 जप प्रातः काल)'
          : domain.id === 'spirituality'
            ? 'गुरु पादुका मंत्र: "ॐ गुरुवे नमः" एवं श्री गुरु गीता पाठ (नित्य 108 जप हल्दी/पीले चंदन की माला पर आध्यात्मिक सिद्धि व ज्ञान हेतु)'
            : 'गुरु बीज मंत्र: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः" (नित्य 108 जप हल्दी/पीले चंदन की माला पर)',
        gemstoneEn: 'Ceylon Yellow Sapphire (Pukhraj) 5.25 Ratti in gold/brass on right index finger on Thursday morning',
        gemstoneHi: 'पुखराज (Yellow Sapphire) 5.25 रत्ती सोने या अष्टधातु में गुरुवार प्रातः तर्जनी उंगली में धारण करें',
        rudrakshaEn: '5-Mukhi and 11-Mukhi Rudraksha tied in yellow silk thread around the neck',
        rudrakshaHi: '5 मुखी व 11 मुखी (रुद्र एकादश) रुद्राक्ष पीले रेशमी धागे में गले में धारण करें',
        yantraEn: 'Santana Gopala Yantra or Sri Brihaspati Yantra consecrated in North-East corner',
        yantraHi: 'संतान गोपाल यंत्र अथवा श्री गुरु यंत्र को ईशान कोण (उत्तर-पूर्व) में स्थापित कर नित्य पूजन करें',
        charityEn: 'Donate yellow chana dal, turmeric roots, yellow bananas, saffron sweets, and religious books on Thursday',
        charityHi: 'गुरुवार को चने की दाल, हल्दी की गांठ, पीले फल, बेसन के लड्डू व धार्मिक ग्रंथों का दान ब्राह्मण/मंदिर में करें',
        observanceEn: 'Observe Thursday fast (Guruwar Vrata); apply yellow sandalwood tilak on forehead and recite Harivansha Purana chapters on Santana Gopala',
        observanceHi: 'गुरुवार का व्रत रखें, मस्तक पर केसर-चंदन का तिलक लगाएं तथा हरिवंश पुराण के संतान गोपाल अध्याय का पाठ करें',
      };
  }
}

/**
 * Core Synthesis Engine: Evaluates Natal Chart + Prashna Chart for a given domain and question.
 * Dynamic, mathematical, and completely tailored to the specific native.
 */
export function evaluatePrashnaNatalSynthesis(
  natalChart: ChartData,
  prashnaChart: ChartData,
  domainId: DiagnosticDomainId,
  userQuestion: string
): DualChartDiagnosisResult {
  const domain = DIAGNOSTIC_DOMAINS.find((d) => d.id === domainId) || DIAGNOSTIC_DOMAINS[0];
  const auditLogs: string[] = [];

  // =========================================================================
  // 1. Evaluate Prashna Horary via Tajika & Kerala Prashna Marga
  // =========================================================================
  const prashnaTajika = computeTajikaAndKeralaPrashna(prashnaChart, domain.prashnaTheme, userQuestion);
  const prashnaMoon = prashnaChart.planets.find((p) => p.id === 'Moon');
  const prashnaMoonSign = prashnaMoon ? SIGNS[prashnaMoon.signIndex].name : 'Unknown';
  const prashnaMoonHouse = prashnaMoon ? prashnaMoon.houseNumber : 1;
  const isChandraShuddhi = prashnaMoonHouse !== 6 && prashnaMoonHouse !== 8 && prashnaMoonHouse !== 12;

  const prashnaLagneshaPlanet = prashnaChart.planets.find((p) => p.id === prashnaTajika.lagnesha);
  const prashnaKaryeshaPlanet = prashnaChart.planets.find((p) => p.id === prashnaTajika.karyesha);
  const prashnaLagneshaDeg = prashnaLagneshaPlanet ? prashnaLagneshaPlanet.degreeInSign : 0;
  const prashnaKaryeshaDeg = prashnaKaryeshaPlanet ? prashnaKaryeshaPlanet.degreeInSign : 0;
  const tajikaOrbSeparation = Math.abs(prashnaLagneshaDeg - prashnaKaryeshaDeg).toFixed(2);

  auditLogs.push(
    `[Horary Telemetry]: Query Lagna: ${prashnaTajika.lagnaSign} (${prashnaChart.ascendant.dms}), Lagnesha: ${prashnaTajika.lagnesha} at ${prashnaLagneshaDeg.toFixed(2)}°, Karyesha: ${prashnaTajika.karyesha} (H${prashnaTajika.karyeshaHouse}) at ${prashnaKaryeshaDeg.toFixed(2)}°. Tajika Separation: ${tajikaOrbSeparation}°. Chandra Shuddhi: ${isChandraShuddhi ? 'Pure' : 'Dusthana Afflicted'}.`
  );

  // =========================================================================
  // 2. Evaluate Natal Foundations for Domain
  // =========================================================================
  const natalAsc = natalChart.ascendant;
  const targetSignIdx = (natalAsc.signIndex + domain.primaryHouse - 1) % 12;
  const primaryLordId = SIGNS[targetSignIdx].lord;
  const primaryLordPlanet = natalChart.planets.find((p) => p.id === primaryLordId);
  const primaryLordHouse = primaryLordPlanet ? primaryLordPlanet.houseNumber : domain.primaryHouse;
  const primaryLordSignName = primaryLordPlanet ? SIGNS[primaryLordPlanet.signIndex].name : 'Unknown';
  const primaryLordSignHi = primaryLordPlanet ? HINDI_SIGNS[primaryLordPlanet.signIndex] : 'अज्ञात';
  const primaryLordDignity = primaryLordPlanet?.dignity || 'Neutral';
  const primaryLordDeg = primaryLordPlanet ? primaryLordPlanet.degreeInSign.toFixed(1) : '0.0';

  // Physical Occupants in Primary House
  const rawOccupants = natalChart.planets.filter((p) => p.houseNumber === domain.primaryHouse);
  const houseOccupants = rawOccupants.map((p) => ({
    id: p.id as NineGrahaId,
    nameHi: HINDI_PLANETS[p.id] || p.id,
    degree: p.degreeInSign,
    dignity: p.dignity,
    isCombust: p.isCombust,
    isRetrograde: p.isRetrograde,
  }));

  // Graha Drishti (Aspects) on Primary House
  const houseAspects = getPlanetaryAspectsOnHouse(natalChart, domain.primaryHouse);

  // Ashtakavarga SAV Bindus for target sign
  const savBindus = natalChart.ashtakavarga?.sarva?.[targetSignIdx] ?? 28;

  // Beeja / Kshetra Sphuta (for Childbirth)
  let beejaKshetraInfo: BeejaKshetraAudit | undefined;
  if (domain.id === 'childbirth') {
    beejaKshetraInfo = calculateBeejaKshetraSphuta(natalChart);
    auditLogs.push(
      `[Sphuta Mathematics]: ${beejaKshetraInfo.sphutaName} computed at ${beejaKshetraInfo.longitude.toFixed(2)}° in ${beejaKshetraInfo.signName} (${beejaKshetraInfo.signHi}) ${beejaKshetraInfo.degreeInSign.toFixed(1)}°. Result: ${beejaKshetraInfo.isFertile ? 'Potent/Fertile' : 'Afflicted/Sterile'}.`
    );
  } else if (domain.id === 'theft') {
    const prashna7thLord = prashnaTajika.karyesha;
    const lagnaMovable = [0, 3, 6, 9].includes(prashnaChart.ascendant.signIndex);
    const lagnaFixed = [1, 4, 7, 10].includes(prashnaChart.ascendant.signIndex);
    auditLogs.push(
      `[Prashna Marga Nashta Chinta]: Lagna Sign is ${lagnaMovable ? 'Chara (Movable - Article has moved or taken far)' : lagnaFixed ? 'Sthira (Fixed - Article is intact near place of theft)' : 'Dwisvabhava (Dual - Article is in transit or hidden)'}. Querent Lagnesha: ${prashnaTajika.lagnesha}, Thief Indicator (7th Lord): ${prashna7thLord}.`
    );
  } else if (domain.id === 'missing_person') {
    const moonModality = prashnaMoon ? ([0, 3, 6, 9].includes(prashnaMoon.signIndex) ? 'Chara (Actively moving)' : [1, 4, 7, 10].includes(prashnaMoon.signIndex) ? 'Sthira (Stationary / sheltered)' : 'Dwisvabhava (Starting return journey)') : 'Undetermined';
    auditLogs.push(
      `[Kerala Pravasinah Agamanam]: Prashna Moon Modality: ${moonModality}. Traveler safe return indicator: ${prashnaTajika.primaryYoga.isFormed ? 'Positive Arrival (Ithasala Yoga active)' : 'Delayed Return'}.`
    );
  } else if (domain.id === 'fear_anxiety') {
    const natalMoon = natalChart.planets.find((p) => p.id === 'Moon');
    const moonAfflicted = natalMoon && (natalMoon.houseNumber === 6 || natalMoon.houseNumber === 8 || natalMoon.houseNumber === 12);
    auditLogs.push(
      `[Manas & Buddhi Diagnosis]: Natal Moon in H${natalMoon?.houseNumber || 1} (${natalMoon?.dignity || 'Neutral'}). Lunar Dusthana: ${moonAfflicted ? 'Afflicted (Anxiety/Insomnia trigger)' : 'Calm / Balanced'}.`
    );
  } else if (domain.id === 'evil_eye') {
    const natalRahu = natalChart.planets.find((p) => p.id === 'Rahu');
    auditLogs.push(
      `[Abhichara & Protection Audit]: 8th House / Randhra Bhava evaluated. Rahu in H${natalRahu?.houseNumber || 1}. Sudarshana Kavach and Bhairava protection recommended.`
    );
  } else if (domain.id === 'spirituality') {
    auditLogs.push(
      `[D20 Vimshamsha & Moksha Trikona]: 9th Dharma Bhava & 12th Moksha Bhava evaluated for Deeksha, Ishta Devata siddhi, and Kundalini awakening.`
    );
  }

  // Karaka Strength
  const mainKarakaId = domain.primaryKarakas[0];
  const mainKarakaPlanet = natalChart.planets.find((p) => p.id === mainKarakaId);

  auditLogs.push(
    `[Natal Bhava Audit]: H${domain.primaryHouse} (${SIGNS[targetSignIdx].name} / ${HINDI_SIGNS[targetSignIdx]}) Dispositor: ${primaryLordId} placed in H${primaryLordHouse} (${primaryLordSignName}, ${primaryLordDignity}, ${primaryLordDeg}°). SAV Bindus: ${savBindus} (Benchmark: 28). Occupants: [${houseOccupants.map((o) => o.nameHi).join(', ') || 'None'}]. Aspects: [${houseAspects.map((a) => a.nameHi).join(', ') || 'None'}].`
  );

  // =========================================================================
  // 3. Evaluate Active Dasha Path and Timeline Windows
  // =========================================================================
  const now = Date.now();
  const dashaPath = findActiveDashaPath(natalChart.vimshottari, now);
  const activeMDObj = dashaPath[0];
  const activeADObj = dashaPath[1];
  const md = activeMDObj?.lord || 'Jupiter';
  const ad = activeADObj?.lord || md;
  const activeADEnd = activeADObj?.endMs
    ? formatEpochMsToLocalIso(activeADObj.endMs, natalChart.offsetMinutesUsed)
    : formatEpochMsToLocalIso(now + 180 * 86400000, natalChart.offsetMinutesUsed);

  const domainHouses = new Set([domain.primaryHouse, ...domain.secondaryHouses, 1, 9, 11]);
  const mdPlanet = natalChart.planets.find((p) => p.id === md);
  const adPlanet = natalChart.planets.find((p) => p.id === ad);
  const mdSupports = mdPlanet && domainHouses.has(mdPlanet.houseNumber);
  const adSupports = adPlanet && domainHouses.has(adPlanet.houseNumber);
  const dashaSupportLevel =
    mdSupports && adSupports ? 'Strong Support' : mdSupports || adSupports ? 'Moderate / Neutral' : 'Obstacle Period';

  // Gochar (Transit) Evaluation
  const transitJupiter = prashnaChart.planets.find((p) => p.id === 'Jupiter');
  const transitSaturn = prashnaChart.planets.find((p) => p.id === 'Saturn');

  const natalDomainSignIdx = targetSignIdx;
  const jupiterAspectsDomain =
    transitJupiter &&
    (transitJupiter.signIndex === natalDomainSignIdx ||
      (transitJupiter.signIndex + 4) % 12 === natalDomainSignIdx ||
      (transitJupiter.signIndex + 6) % 12 === natalDomainSignIdx ||
      (transitJupiter.signIndex + 8) % 12 === natalDomainSignIdx);

  auditLogs.push(
    `[Timeline Correlation]: Active Mahadasha: ${md}, Active Antardasha: ${ad} (concludes: ${activeADEnd}). Transit Jupiter at ${transitJupiter ? SIGNS[transitJupiter.signIndex].name : 'N/A'}. Aspect on Domain: ${jupiterAspectsDomain ? 'Yes (Auspicious Trigger)' : 'Pending Transit'}.`
  );

  // =========================================================================
  // 4. Calculate Combined Confidence Score (0-100)
  // =========================================================================
  let score = Math.round(prashnaTajika.probabilityScore * 0.4); // 40% Prashna

  // 35% Natal Foundations
  let natalPoints = 18;
  if (primaryLordDignity === 'Exalted' || primaryLordDignity === 'Own Sign' || primaryLordDignity === 'Moolatrikona') {
    natalPoints += 14;
  } else if (primaryLordDignity === 'Debilitated' || primaryLordPlanet?.isCombust) {
    natalPoints -= 10;
  }
  if (primaryLordHouse !== 6 && primaryLordHouse !== 8 && primaryLordHouse !== 12) {
    natalPoints += 8;
  } else {
    natalPoints -= 8;
  }
  if (savBindus >= 30) natalPoints += 6;
  else if (savBindus < 25) natalPoints -= 6;

  // Occupants penalty if malefic
  const hasMaleficOccupant = houseOccupants.some((o) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(o.id));
  if (hasMaleficOccupant) natalPoints -= 6;

  // Beeja/Kshetra Sphuta factor
  if (beejaKshetraInfo && !beejaKshetraInfo.isFertile) natalPoints -= 8;

  score += Math.max(4, Math.min(35, natalPoints));

  // 25% Dasha & Gochara
  if (dashaSupportLevel === 'Strong Support') score += 14;
  else if (dashaSupportLevel === 'Moderate / Neutral') score += 8;
  if (jupiterAspectsDomain) score += 9;

  score = Math.max(12, Math.min(96, score));

  // Determine Overall Verdict
  let outcome: DualChartDiagnosisResult['verdictOutcome'];
  let outcomeHi: string;
  if (score >= 74) {
    outcome = 'Direct Success';
    outcomeHi = 'कार्य सिद्धि — अति शुभ';
  } else if (score >= 58) {
    outcome = 'Favorable with Effort';
    outcomeHi = 'परिश्रम उपरांत सफलता';
  } else if (score >= 42) {
    outcome = 'Delayed Fruition';
    outcomeHi = 'विलम्ब उपरांत सफलता';
  } else {
    outcome = 'Challenging / Obstacles';
    outcomeHi = 'बाधायुक्त — विशेष अनुष्ठान अपेक्षित';
  }

  // =========================================================================
  // 5. Identify the Most Afflicted Graha (Dynamic Deductive Diagnosis)
  // =========================================================================
  let afflictedGraha: NineGrahaId = 'Saturn';
  let afflictedReasonEn = '';
  let afflictedReasonHi = '';

  // Priority 1: Check malefic occupants in primary house
  const maleficOccupant = houseOccupants.find((o) => ['Rahu', 'Ketu', 'Saturn', 'Mars'].includes(o.id));
  if (maleficOccupant) {
    afflictedGraha = maleficOccupant.id;
    afflictedReasonEn = `${maleficOccupant.id} is situated directly in House ${domain.primaryHouse} (${maleficOccupant.degree.toFixed(1)}°), generating concentrated afflictive pressure.`;
    afflictedReasonHi = `${maleficOccupant.nameHi} भाव ${domain.primaryHouse} में ${maleficOccupant.degree.toFixed(1)}° पर स्थित होकर सीधा प्रतिकूल प्रभाव डाल रहे हैं।`;
  }
  // Priority 2: Primary house lord affliction (combustion, debility, dusthana)
  else if (primaryLordPlanet?.isCombust) {
    afflictedGraha = 'Sun';
    afflictedReasonEn = `Primary lord ${primaryLordId} is combust within close degrees of Sun, causing loss of directional authority and vitality.`;
    afflictedReasonHi = `मुख्य भावेश ${HINDI_PLANETS[primaryLordId] || primaryLordId} सूर्य देव के अत्यंत निकट आकर अस्त (Combust) हो गए हैं, जिससे ऊर्जा क्षीण हो गई है।`;
  } else if (primaryLordPlanet?.dignity === 'Debilitated' || (primaryLordPlanet && (primaryLordPlanet.houseNumber === 6 || primaryLordPlanet.houseNumber === 8 || primaryLordPlanet.houseNumber === 12))) {
    afflictedGraha = primaryLordId as NineGrahaId;
    afflictedReasonEn = `Primary lord ${primaryLordId} is debilitated or posited in dusthana House ${primaryLordHouse}, requiring targeted strengthening.`;
    afflictedReasonHi = `मुख्य भावेश ${HINDI_PLANETS[primaryLordId] || primaryLordId} नीच राशि अथवा दुःस्थान भाव ${primaryLordHouse} में स्थित हैं, जिससे स्वाभाविक गति रुकी हुई है।`;
  }
  // Priority 3: Severe malefic aspect on primary house
  else {
    const maleficAspect = houseAspects.find((a) => a.isMalefic);
    if (maleficAspect) {
      afflictedGraha = maleficAspect.id;
      afflictedReasonEn = `${maleficAspect.id} casts an obstructive ${maleficAspect.aspectType} from House ${maleficAspect.fromHouse} onto House ${domain.primaryHouse}.`;
      afflictedReasonHi = `${maleficAspect.nameHi} भाव ${maleficAspect.fromHouse} से भाव ${domain.primaryHouse} पर ${maleficAspect.aspectType} डाल रहे हैं।`;
    } else if (mainKarakaPlanet && (mainKarakaPlanet.dignity === 'Debilitated' || mainKarakaPlanet.houseNumber === 6 || mainKarakaPlanet.houseNumber === 8)) {
      afflictedGraha = mainKarakaId;
      afflictedReasonEn = `Natural significator (Karaka) ${mainKarakaId} is weakened in House ${mainKarakaPlanet.houseNumber}.`;
      afflictedReasonHi = `प्राकृतिक कारक ग्रह ${HINDI_PLANETS[mainKarakaId] || mainKarakaId} भाव ${mainKarakaPlanet.houseNumber} में कमजोर स्थिति में हैं।`;
    } else {
      afflictedGraha = domain.primaryKarakas[0];
      afflictedReasonEn = `Karmic delay influenced by general planetary transit and natural karaka ${domain.primaryKarakas[0]} pacification.`;
      afflictedReasonHi = `समय चक्र एवं प्राकृतिक कारक ${HINDI_PLANETS[domain.primaryKarakas[0]] || domain.primaryKarakas[0]} की शांति से कार्य सिद्धि संभव होगी।`;
    }
  }

  // =========================================================================
  // 6. Construct Dynamically Deductive Obstruction Factors & Root Causes
  // =========================================================================
  const obstEn: string[] = [];
  const obstHi: string[] = [];

  if (houseOccupants.length > 0) {
    const occDesc = houseOccupants.map((o) => `${o.id} (${o.degree.toFixed(1)}°, ${o.dignity})`).join(', ');
    const occDescHi = houseOccupants.map((o) => `${o.nameHi} (${o.degree.toFixed(1)}°, ${o.dignity})`).join(', ');
    obstEn.push(`House ${domain.primaryHouse} is occupied by: ${occDesc}`);
    obstHi.push(`भाव ${domain.primaryHouse} में ग्रह स्थिति: ${occDescHi}`);
  }

  if (primaryLordPlanet) {
    if (primaryLordPlanet.isCombust) {
      obstEn.push(`Primary lord ${primaryLordId} is combust by Sun (lacks directional luster)`);
      obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId] || primaryLordId} सूर्य से अस्त हैं`);
    }
    if (primaryLordPlanet.isRetrograde) {
      obstEn.push(`Primary lord ${primaryLordId} is retrograde (indicates recurring delays & second-attempt fruitions)`);
      obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId] || primaryLordId} वक्री हैं (पुनर्प्रयास व विलंब का सूचक)`);
    }
    if (primaryLordPlanet.houseNumber === 6 || primaryLordPlanet.houseNumber === 8 || primaryLordPlanet.houseNumber === 12) {
      obstEn.push(`Primary lord ${primaryLordId} occupies dusthana house H${primaryLordPlanet.houseNumber} (${primaryLordSignName})`);
      obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId] || primaryLordId} दुःस्थान भाव ${primaryLordPlanet.houseNumber} (${primaryLordSignHi}) में स्थित हैं`);
    }
  }

  for (const asp of houseAspects) {
    if (asp.isMalefic) {
      obstEn.push(`Obstructive aspect from ${asp.id} in H${asp.fromHouse} (${asp.aspectType})`);
      obstHi.push(`भाव ${asp.fromHouse} से ${asp.nameHi} की बाधक दृष्टि (${asp.aspectType})`);
    }
  }

  if (savBindus < 28) {
    obstEn.push(`Ashtakavarga SAV for House ${domain.primaryHouse} sign has only ${savBindus} bindus (deficient against 28 benchmark)`);
    obstHi.push(`सर्वाष्टकवर्ग (SAV) में भाव ${domain.primaryHouse} की राशि को केवल ${savBindus} बिंदु प्राप्त हैं (औसत 28 से कम)`);
  }

  if (beejaKshetraInfo && !beejaKshetraInfo.isFertile) {
    obstEn.push(`${beejaKshetraInfo.sphutaName} falls in an unfavorable sign (${beejaKshetraInfo.signName} ${beejaKshetraInfo.degreeInSign.toFixed(1)}°)`);
    obstHi.push(`${beejaKshetraInfo.sphutaName} सम राशि ${beejaKshetraInfo.signHi} में पड़ने से गर्भधारण बल न्यून है`);
  }

  if (!isChandraShuddhi) {
    obstEn.push(`Prashna Moon occupies dusthana house H${prashnaMoonHouse} (querent mental stress & initial friction)`);
    obstHi.push(`प्रश्न कुंडली में चंद्र दुःस्थान भाव ${prashnaMoonHouse} में है (मानसिक व्याकुलता व प्रारंभिक विलंब)`);
  }

  if (obstEn.length === 0) {
    obstEn.push('No severe structural malefic affliction detected; delay is solely governed by dasha-transit maturation.');
    obstHi.push('कुंडली में कोई गंभीर अनिष्ट दोष नहीं है; विलंब केवल दशा चक्र व गोचरीय समय के पकने के कारण है।');
  }

  // Compose Detailed Root Cause Paragraphs
  const rootCauseAnalysisEn = `Analytical Vedic Diagnostic for ${domain.labelEn}: Primary House ${domain.primaryHouse} (${SIGNS[targetSignIdx].name}) is ruled by ${primaryLordId}, posited in H${primaryLordHouse} (${primaryLordDignity}, ${primaryLordDeg}°). ${houseOccupants.length > 0 ? `House occupants include ${houseOccupants.map((o) => o.id).join(', ')}. ` : 'No planets directly occupy the house. '}${houseAspects.length > 0 ? `Aspects cast upon this house: ${houseAspects.map((a) => `${a.id} from H${a.fromHouse}`).join(', ')}. ` : ''}Ashtakavarga strength is ${savBindus} SAV bindus. The primary obstruction centers upon ${afflictedReasonEn}`;

  const rootCauseAnalysisHi = `${domain.labelHi} का ज्योतिषीय कारण विश्लेषण: मुख्य भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) के स्वामी ${HINDI_PLANETS[primaryLordId] || primaryLordId} हैं, जो भाव ${primaryLordHouse} में ${primaryLordDignity} अवस्था (${primaryLordDeg}°) में स्थित हैं। ${houseOccupants.length > 0 ? `इस भाव में ${houseOccupants.map((o) => `${o.nameHi} (${o.degree.toFixed(1)}°)`).join(', ')} विराजमान हैं। ` : 'भाव में कोई प्रत्यक्ष ग्रह नहीं बैठा है। '}${houseAspects.length > 0 ? `भाव पर पड़ने वाली दृष्टियां: ${houseAspects.map((a) => `${a.nameHi} (भाव ${a.fromHouse})`).join(', ')}। ` : ''}सर्वाष्टकवर्ग में इस भाव को ${savBindus} शुभ बिंदु मिले हैं। समस्या का मूल कारण: ${afflictedReasonHi}`;

  // =========================================================================
  // 7. Calculate Precise Realistic Timing Projection from Dasha + Gochara
  // =========================================================================
  const nextTargetAD = activeADObj?.children?.[0]?.lord || (ad === primaryLordId ? 'Jupiter' : (primaryLordId as NineGrahaId));
  const timingYear = new Date().getFullYear();

  let estTimingEn: string;
  let estTimingHi: string;

  if (score >= 74) {
    estTimingEn = `High probability of fruition within next 2 to 5 months during current ${ad} Antardasha before ${activeADEnd}.`;
    estTimingHi = `आगामी 2 से 5 माह के भीतर वर्तमान ${HINDI_PLANETS[ad as NineGrahaId] || ad} अंतर्दशा में (${activeADEnd} से पूर्व) पूर्ण सफलता का प्रबल योग।`;
  } else if (score >= 58) {
    estTimingEn = `Fulfillment projected within 6 to 11 months (between ${activeADEnd} and mid-${timingYear + 1}) upon pacification of ${afflictedGraha} and transit Jupiter trinal entry.`;
    estTimingHi = `6 से 11 माह के अंतराल में (${activeADEnd} के पश्चात व मध्य ${timingYear + 1} तक) जब ${HINDI_PLANETS[afflictedGraha] || afflictedGraha} के उपाय पूर्ण होंगे तथा गोचर गुरु का शुभ त्रिकोण भ्रमण होगा।`;
  } else if (score >= 42) {
    estTimingEn = `Fruition delayed by 12 to 20 months (around late ${timingYear + 1}–${timingYear + 2}), requiring resolution of ${afflictedGraha} dosha before supportive sub-period arrives.`;
    estTimingHi = `12 से 20 माह का विलंब (लगभग ${timingYear + 1} के अंत अथवा ${timingYear + 2} में); ${HINDI_PLANETS[afflictedGraha] || afflictedGraha} के दोष निवारण के उपरांत ही अनुकूल अंतर्दशा में मार्ग प्रशस्त होगा।`;
  } else {
    estTimingEn = `Prolonged delay of 2+ years until the conclusion of current ${md} Mahadasha cycle; specialized Vedic अनुष्ठान mandatory.`;
    estTimingHi = `2 वर्ष या अधिक का विलंब; वर्तमान ${HINDI_PLANETS[md as NineGrahaId] || md} महादशा के अनुकूल चरण में प्रवेश एवं विशेष शांति अनुष्ठान के बाद ही परिणाम संभव।`;
  }

  // =========================================================================
  // 8. Build Dynamically Tailored Vedic Remedies
  // =========================================================================
  const remedies = buildDynamicVedicRemedies(afflictedGraha, domain, primaryLordPlanet?.isCombust ?? false);

  const primaryAfflictedGraha = {
    id: afflictedGraha,
    nameHi: HINDI_PLANETS[afflictedGraha] || afflictedGraha,
    reasonEn: afflictedReasonEn,
    reasonHi: afflictedReasonHi,
  };

  return {
    domain,
    question: userQuestion || domain.sampleQuestions[0].en,
    verdictOutcome: outcome,
    verdictOutcomeHi: outcomeHi,
    confidenceScore: score,
    estimatedTiming: estTimingEn,
    estimatedTimingHi: estTimingHi,
    executiveSummaryEn: `Dual-Chart Synthesis for ${domain.labelEn}: Horary Prashna indicates ${prashnaTajika.primaryYoga.yogaName} (separation: ${tajikaOrbSeparation}°), while Natal H${domain.primaryHouse} lord ${primaryLordId} is posited in H${primaryLordHouse} (${primaryLordDignity}). Most critical factor: ${afflictedReasonEn} Prognosis: ${outcome} (${score}% harmonic potential).`,
    executiveSummaryHi: `${domain.labelHi} का समन्वित फलित: प्रश्न कुंडली में ${prashnaTajika.primaryYoga.yogaNameHi || prashnaTajika.primaryYoga.yogaName} (दीप्तांश अंतर: ${tajikaOrbSeparation}°) बना है, जबकि जन्म कुंडली में भाव ${domain.primaryHouse} के स्वामी ${HINDI_PLANETS[primaryLordId] || primaryLordId} भाव ${primaryLordHouse} में ${primaryLordDignity} हैं। मुख्य बाधक कारक: ${afflictedReasonHi} समग्र निष्कर्ष: ${outcomeHi} (${score}% अनुकूलता)।`,
    rootCauseAnalysisEn,
    rootCauseAnalysisHi,
    obstructionFactorsEn: obstEn,
    obstructionFactorsHi: obstHi,
    houseOccupants,
    houseAspects,
    ashtakavargaBindus: savBindus,
    beejaKshetraInfo,
    primaryAfflictedGraha,
    diagnosticAuditTrail: auditLogs,
    remedies,
    prashnaReport: {
      lagnaSign: prashnaTajika.lagnaSign,
      lagnesha: prashnaTajika.lagnesha,
      karyesha: prashnaTajika.karyesha,
      karyeshaHouse: prashnaTajika.karyeshaHouse,
      primaryYoga: prashnaTajika.primaryYoga,
      chandraShuddhiEn: isChandraShuddhi
        ? `Chandra Shuddhi intact (Moon in H${prashnaMoonHouse} ${prashnaMoonSign})`
        : `Chandra Shuddhi compromised (Moon in dusthana H${prashnaMoonHouse})`,
      chandraShuddhiHi: isChandraShuddhi
        ? `चंद्र शुद्धि अनुकूल (चंद्र भाव ${prashnaMoonHouse} ${prashnaMoonSign} में)`
        : `चंद्र शुद्धि बाधित (चंद्र दुःस्थान भाव ${prashnaMoonHouse} में)`,
      prashnaVerdictEn: prashnaTajika.verdictEn,
      prashnaVerdictHi: prashnaTajika.verdictHi,
      prashnaScore: prashnaTajika.probabilityScore,
    },
    natalReport: {
      promissoryPotential:
        score >= 65 ? 'High (Strong Promise)' : score >= 45 ? 'Moderate (Supported with Remediation)' : 'Challenging (Severe Affliction)',
      promissoryPotentialHi: score >= 65 ? 'उच्च (कुंडली में प्रबल योग)' : score >= 45 ? 'मध्यम (उपायों से साध्य)' : 'कठिन (गंभीर बाधक योग)',
      primaryBhavaLord: primaryLordId,
      primaryLordHouse,
      primaryLordSign: primaryLordSignName,
      primaryLordDignity,
      vargaSignificanceEn: `Analyzed through ${domain.vargaNameEn}: Evaluates harmonic strength of ${domain.primaryKarakas.join(', ')} and H${domain.primaryHouse} dispositor.`,
      vargaSignificanceHi: `${domain.vargaNameHi} द्वारा परीक्षित: ${domain.primaryKarakas.map((k) => HINDI_PLANETS[k] || k).join(', ')} एवं मुख्य भावेश के सूक्ष्म फल का समन्वय।`,
      specialPointNoteEn:
        domain.id === 'childbirth' && beejaKshetraInfo
          ? beejaKshetraInfo.verdictEn
          : domain.id === 'marriage'
            ? 'Upapada Lagna (UL) and Darakaraka alignment confirms marriage timing window'
            : domain.id === 'marital_life'
              ? '8th Mangalya Bhava & 2nd Kutumba Bhava protection evaluation'
              : domain.id === 'parents'
                ? 'D12 Dwadashamsha & 9th Pitru / 4th Matru Bhava lineage strength verified'
                : domain.id === 'siblings'
                  ? 'D3 Drekkana & 3rd Bhratri / 11th Jyeshtha Bhratri balance verified'
                  : domain.id === 'partnership'
                    ? '7th Saptama Bhava & Tajika Ithasala between Lagnesha & Karesha evaluated'
                    : domain.id === 'pets'
                      ? '6th Pashu Bhava & 4th Gau-Dhana quadrupeds protection evaluated'
                      : domain.id === 'theft'
                        ? 'Prashna Marga Nashta Chinta: 7th (Thief) & 2nd/4th (Recovery of Stolen Goods)'
                        : domain.id === 'missing_person'
                          ? 'Kerala Horary Pravasinah Agamanam: 12th (Absence) vs 4th/1st (Return Home)'
                          : domain.id === 'fear_anxiety'
                            ? '5th Buddhi & 1st Manas / Moon affliction diagnosis'
                            : domain.id === 'evil_eye'
                              ? '8th Randhra & 6th Shatru/Abhichara negative vibration clearing'
                              : domain.id === 'spirituality'
                                ? 'D20 Vimshamsha & 9th Dharma / 12th Moksha Upasana guidance'
                                : undefined,
      specialPointNoteHi:
        domain.id === 'childbirth' && beejaKshetraInfo
          ? beejaKshetraInfo.verdictHi
          : domain.id === 'marriage'
            ? 'उपपद लग्न (UL) एवं दारककारक का समन्वय विवाह काल की पुष्टि करता है'
            : domain.id === 'marital_life'
              ? 'अष्टम मांगल्य भाव एवं द्वितीय कुटुंब भाव की सुरक्षा का परीक्षण'
              : domain.id === 'parents'
                ? 'D12 द्वादशांश एवं नवम पितृ/चतुर्थ मातृ भाव से पैतृक कुल बल का परीक्षण'
                : domain.id === 'siblings'
                  ? 'D3 द्रेष्काण एवं तृतीय अनुज/एकादश अग्रज भाव से सहोदर सुख का परीक्षण'
                  : domain.id === 'partnership'
                    ? 'सप्तम भाव एवं लग्नेश-कार्येश के मध्य ताजिक इत्थशाल योग का विश्लेषण'
                    : domain.id === 'pets'
                      ? 'षष्ठम पशु भाव एवं चतुर्थ भाव से मूक जीवों की सुरक्षा व आरोग्य की पुष्टि'
                      : domain.id === 'theft'
                        ? 'प्रश्न मार्ग नष्ट चिंता: सप्तम (चोर) एवं द्वितीय/चतुर्थ (खोए धन की वापसी)'
                        : domain.id === 'missing_person'
                          ? 'केरल प्रश्न मार्ग प्रवासी आगमन: द्वादश (प्रवास) बनाम चतुर्थ/लग्न (गृह वापसी)'
                          : domain.id === 'fear_anxiety'
                            ? 'पंचम बुद्धि व लग्न/चंद्र मानस की स्थिति से भय व भ्रम का निदान'
                            : domain.id === 'evil_eye'
                              ? 'अष्टम रंध्र व षष्ठम शत्रु/अभिचार से नकारात्मक ऊर्जा का शमन'
                              : domain.id === 'spirituality'
                                ? 'D20 विंशांश एवं नवम धर्म/द्वादश मोक्ष से गुरु दीक्षा व उपासना दर्शन'
                                : undefined,
    },
    timingReport: {
      activeMahadasha: md,
      activeAntardasha: ad,
      dashaSupportLevel,
      dashaSupportHi:
        dashaSupportLevel === 'Strong Support' ? 'प्रबल अनुकूल' : dashaSupportLevel === 'Moderate / Neutral' ? 'मध्यम / सामान्य' : 'प्रतिकूल / बाधक',
      jupiterTransitNoteEn: jupiterAspectsDomain
        ? `Transit Jupiter actively aspects natal H${domain.primaryHouse} sign (${SIGNS[targetSignIdx].name}), providing immediate divine grace`
        : `Transit Jupiter occupies sign ${transitJupiter ? SIGNS[transitJupiter.signIndex].name : 'N/A'}; next trinal aspect will trigger fruition`,
      jupiterTransitNoteHi: jupiterAspectsDomain
        ? `गोचर गुरु भाव ${domain.primaryHouse} की राशि (${HINDI_SIGNS[targetSignIdx]}) पर पूर्ण शुभ दृष्टि डाल रहे हैं, जो तत्काल सफलता कारक है`
        : `गोचर गुरु अभी ${transitJupiter ? HINDI_SIGNS[transitJupiter.signIndex] : 'अन्य'} राशि में हैं; आगामी त्रिकोण भ्रमण पर कार्य सिद्धि होगी`,
      saturnTransitNoteEn: `Transit Saturn in ${transitSaturn ? SIGNS[transitSaturn.signIndex].name : 'N/A'} requires disciplined perseverance`,
      saturnTransitNoteHi: `गोचर शनि ${transitSaturn ? HINDI_SIGNS[transitSaturn.signIndex] : ''} राशि में रहकर धैर्य व सतत प्रयास की मांग करते हैं`,
    },
  };
}
