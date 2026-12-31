/**
 * Natal Chart Integrated Oracle (Pure Birth-Chart Synthesis)
 *
 * Integrates 14 classical Vedic astrology pillars strictly from the native's birth chart
 * and target-date planetary transits (Gochara) — without horary/Prashna substitution:
 *  1. D1 Birth Chart (Ascendant, House Occupants, Bhava Lordship)
 *  2. Relevant Divisional Charts (D9 Navamsha + Domain Varga D2/D3/D4/D6/D7/D10/D12/D20/D24)
 *  3. Planetary Strength (Shadbala Rupas/Ratio, Vimshopaka Bala, Ashtakavarga SAV Bindus)
 *  4. Functional Benefic & Malefic Lordship (Yogakaraka, Trikona, Kendra, Badhaka)
 *  5. House & House Lord Placement Analysis
 *  6. Planetary Aspects (Parashara Graha Drishti)
 *  7. Planetary Conjunctions (Yuti with exact orb degrees)
 *  8. Nakshatra & Dispositor Chain Analysis (D1->Dispositor->Root)
 *  9. Yoga & Dosha Analysis (+ Beeja / Kshetra Sphuta where applicable)
 * 10. Vimshottari Mahadasha
 * 11. Vimshottari Antardasha & MD-AD Mutual Axis
 * 12. Vimshottari Pratyantardasha
 * 13. Gochara / Transit on Explicit Target Date
 * 14. Integrated Synthesis, Conflict Resolution, Birth-Time Sensitivity & Auditable Evidence Trail
 */

import { calculateChart } from '../calculator';
import {
  SIGNS,
  HINDI_SIGNS,
  HINDI_PLANETS,
} from '../constants';
import type {
  ChartData,
  NineGrahaId,
  SevenPlanetId,
  DivisionalChartId,
  DashaPeriod,
} from '../types';
import { findActiveDashaPath } from '../dasha';
import { formatDateDmy, formatEpochMsToLocalIso, getLocalTodayIso } from '../time';
import { getFunctionalLordship } from './functionalLordship';
import { computeBadhakaAndFunctionalDoshas } from './badhakaAndKendradhipatya';
import { computeDashaBhuktiMutualAxis } from './dashaAnalysis';

export type DiagnosticDomainCategory =
  | 'family'
  | 'career_finance'
  | 'health_mind'
  | 'protection_dharma';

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
  { id: 'protection_dharma', labelEn: 'Education, Travel & Protection', labelHi: 'विद्या, रक्षा व अध्यात्म', iconName: 'Compass' },
];

export type DiagnosticDomainId =
  | 'childbirth'
  | 'marriage'
  | 'marital_life'
  | 'parents'
  | 'siblings'
  | 'in_laws'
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
  sampleQuestions: { en: string; hi: string }[];
}

export const DIAGNOSTIC_DOMAINS: DomainMeta[] = [
  {
    id: 'childbirth',
    category: 'family',
    labelEn: 'Childbirth & Progeny',
    labelHi: 'संतान प्राप्ति व संतति',
    shortDescEn: 'Progeny promise, Putra Bhava (H5), Beeja/Kshetra Sphuta, D9 & D7 Saptamsha',
    shortDescHi: 'संतान सुख, पंचम भाव व पंचमेश, बीज/क्षेत्र स्फुट, D9 एवं D7 सप्तमांश चक्र',
    iconName: 'Baby',
    primaryHouse: 5,
    secondaryHouses: [2, 9, 11],
    primaryKarakas: ['Jupiter', 'Venus', 'Mars'],
    vargaId: 'D7',
    vargaNameEn: 'D7 Saptamsha (Children & Lineage)',
    vargaNameHi: 'D7 सप्तमांश (संतान व कुल वृद्धि)',
    sampleQuestions: [
      { en: 'What does the birth chart show regarding progeny and timing?', hi: 'जन्म कुंडली में संतान योग एवं अनुकूल दशा-गोचर काल कब है?' },
      { en: 'Are there astrological obstacles in the 5th house or Beeja/Kshetra Sphuta?', hi: 'क्या पंचम भाव या बीज/क्षेत्र स्फुट में कोई बाधा या संवेदनशीलता है?' },
      { en: 'How strong is Jupiter and D7 Saptamsha for progeny bliss?', hi: 'संतान सुख हेतु गुरु, पंचमेश एवं D7 सप्तमांश की स्थिति कैसी है?' },
    ],
  },
  {
    id: 'marriage',
    category: 'family',
    labelEn: 'Marriage & Relationship',
    labelHi: 'विवाह व जीवनसाथी',
    shortDescEn: 'Marriage prospects, 7th Bhava, Venus/Jupiter, Upapada & D9 Navamsha',
    shortDescHi: 'विवाह योग, सप्तम भाव व सप्तमेश, शुक्र/गुरु बल एवं D9 नवांश विश्लेषण',
    iconName: 'HeartHandshake',
    primaryHouse: 7,
    secondaryHouses: [2, 11],
    primaryKarakas: ['Venus', 'Jupiter'],
    vargaId: 'D9',
    vargaNameEn: 'D9 Navamsha (Spouse & Dharma)',
    vargaNameHi: 'D9 नवांश (जीवनसाथी व धर्म)',
    sampleQuestions: [
      { en: 'Which Dasha and Gochar windows favor marriage in this birth chart?', hi: 'कुंडली में विवाह हेतु कौन-सी दशा व गोचर अवधि अनुकूल है?' },
      { en: 'How strong are the 7th house, 7th lord, and D9 Navamsha?', hi: 'सप्तम भाव, सप्तमेश और D9 नवांश कुंडली की शक्ति कैसी है?' },
      { en: 'What partner traits and marriage nature are indicated in D1 + D9?', hi: 'D1 व D9 के अनुसार जीवनसाथी का स्वभाव और दांपत्य योग कैसा है?' },
    ],
  },
  {
    id: 'marital_life',
    category: 'family',
    labelEn: 'Marital Harmony & Bond',
    labelHi: 'दांपत्य सुख व सामंजस्य',
    shortDescEn: 'Marital stability, 7th/2nd/4th/8th/12th balance, D9 alignment & remedies',
    shortDescHi: 'वैवाहिक सामंजस्य, सप्तम/द्वितीय/अष्टम भाव संतुलन, D9 नवांश व शांति उपाय',
    iconName: 'HeartCrack',
    primaryHouse: 7,
    secondaryHouses: [2, 4, 8, 12],
    primaryKarakas: ['Venus', 'Jupiter', 'Mars'],
    vargaId: 'D9',
    vargaNameEn: 'D9 Navamsha (Marital Bond)',
    vargaNameHi: 'D9 नवांश (वैवाहिक संबंध)',
    sampleQuestions: [
      { en: 'What astrological factors affect marital harmony in the birth chart?', hi: 'कुंडली में दांपत्य सामंजस्य को प्रभावित करने वाले मुख्य ग्रह कारण क्या हैं?' },
      { en: 'Are benefics supporting the 7th house or D9 Navamsha?', hi: 'क्या सप्तम भाव और नवांश पर शुभ ग्रहों की रक्षा दृष्टि विद्यमान है?' },
      { en: 'When does planetary timing bring stability and reconciliation?', hi: 'दशा व गोचर के अनुसार दांपत्य शांति व स्थिरता का समय कब आएगा?' },
    ],
  },
  {
    id: 'parents',
    category: 'family',
    labelEn: 'Parents & Lineage',
    labelHi: 'माता-पिता व पैतृक स्थिति',
    shortDescEn: 'Father (H9/Sun) & Mother (H4/Moon) strength, ancestral lineage & D12 Dwadashamsha',
    shortDescHi: 'पिता (नवम भाव/सूर्य) व माता (चतुर्थ भाव/चंद्र) बल, पैतृक सुख एवं D12 द्वादशांश',
    iconName: 'Users',
    primaryHouse: 9,
    secondaryHouses: [4, 10, 1],
    primaryKarakas: ['Sun', 'Moon', 'Jupiter'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Parents & Lineage)',
    vargaNameHi: 'D12 द्वादशांश (माता-पिता व कुल)',
    sampleQuestions: [
      { en: 'How well placed are Sun, Moon, 9th house, and D12 Dwadashamsha?', hi: 'कुंडली में सूर्य, चंद्र, नवम भाव व D12 द्वादशांश की स्थिति कैसी है?' },
      { en: 'What blessings or strains appear in parental houses?', hi: 'माता-पिता से संबंधित भावों में कौन से शुभ व संवेदनशील योग हैं?' },
      { en: 'Are there ancestral remedies indicated by afflicted luminaries?', hi: 'सूर्य/चंद्र की पीड़ा हेतु कौन से पैतृक व वैदिक उपाय लाभकारी हैं?' },
    ],
  },
  {
    id: 'siblings',
    category: 'family',
    labelEn: 'Siblings & Co-borns',
    labelHi: 'भाई-बहन व सहोदर संबंध',
    shortDescEn: 'Younger siblings (H3/Mars), elder siblings (H11/Jupiter) & D3 Drekkana',
    shortDescHi: 'अनुज (तृतीय भाव/मंगल), अग्रज (एकादश भाव/गुरु), सहोदर सहयोग व D3 द्रेष्काण',
    iconName: 'UserCheck',
    primaryHouse: 3,
    secondaryHouses: [11, 9],
    primaryKarakas: ['Mars', 'Jupiter', 'Mercury'],
    vargaId: 'D3',
    vargaNameEn: 'D3 Drekkana (Siblings & Courage)',
    vargaNameHi: 'D3 द्रेष्काण (सहोदर व पराक्रम)',
    sampleQuestions: [
      { en: 'What does D1 + D3 Drekkana indicate for sibling harmony and courage?', hi: 'सहोदर संबंध और पराक्रम के विषय में D1 व D3 द्रेष्काण क्या दर्शाते हैं?' },
      { en: 'How strong are Mars and the 3rd house dispositor?', hi: 'मंगल और तृतीयेश की स्थिति कुंडली में कितनी प्रबल है?' },
      { en: 'Which periods bring support or caution in sibling matters?', hi: 'भाई-बहनों के संबंध में कौन-सी दशा व गोचर अनुकूल या सावधानी वाला है?' },
    ],
  },
  {
    id: 'in_laws',
    category: 'family',
    labelEn: 'In-Laws & Sasural',
    labelHi: 'ससुराल पक्ष व सुख',
    shortDescEn: 'In-laws harmony, Sasural support, visits/timing, H8 (2nd from H7), H10 (4th from H7) & D9 Navamsha',
    shortDescHi: 'ससुराल का सुख, सम्मान व सहयोग, ससुराल आगमन/निवास समय, अष्टम भाव (7वें से 2रा), दशम भाव (7वें से 4था) व D9 नवांश',
    iconName: 'Users',
    primaryHouse: 8,
    secondaryHouses: [7, 10, 2],
    primaryKarakas: ['Venus', 'Jupiter', 'Saturn'],
    vargaId: 'D9',
    vargaNameEn: 'D9 Navamsha (Marriage & In-Laws Household)',
    vargaNameHi: 'D9 नवांश (दांपत्य व ससुराल पक्ष)',
    sampleQuestions: [
      { en: 'Will I receive happiness, respect, and support from my in-laws (Sasural)?', hi: 'क्या मुझे ससुराल का सुख, सम्मान और सहयोग मिलेगा?' },
      { en: 'When will I visit or stay at my in-laws (Sasural)? Which Dasha and Gochar favor it?', hi: 'ससुराल कब जाना होगा या निवास/मिलन की कौन-सी दशा व गोचर अनुकूल है?' },
      { en: 'How will my bond be with mother-in-law, father-in-law, and spouse’s family?', hi: 'सास, ससुर और जीवनसाथी के परिवार से मेरा संबंध कैसा रहेगा?' },
    ],
  },
  {
    id: 'job',
    category: 'career_finance',
    labelEn: 'Job & Employment',
    labelHi: 'नौकरी व रोजगार',
    shortDescEn: 'Service stability, H10/H6/H2 synergy, Saturn/Sun strength & D10 Dashamsha',
    shortDescHi: 'नौकरी स्थायित्व, दशम/षष्ठ भाव समन्वय, शनि-सूर्य बल एवं D10 दशमांश',
    iconName: 'Briefcase',
    primaryHouse: 10,
    secondaryHouses: [6, 2, 11],
    primaryKarakas: ['Saturn', 'Sun', 'Mercury'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Career & Status)',
    vargaNameHi: 'D10 दशमांश (कर्म व पद प्रतिष्ठा)',
    sampleQuestions: [
      { en: 'What does the natal chart + Dasha show for job stability and change?', hi: 'जन्म कुंडली और वर्तमान दशा नौकरी स्थायित्व या बदलाव के क्या संकेत देती है?' },
      { en: 'Is there natal support for government or institutional leadership?', hi: 'क्या कुंडली में प्रशासनिक, सरकारी अथवा उच्च संस्थागत सेवा के योग हैं?' },
      { en: 'How do current Gochar transits support the 10th house?', hi: 'वर्तमान गोचर गुरु और शनि दशम भाव को किस प्रकार प्रभावित कर रहे हैं?' },
    ],
  },
  {
    id: 'profession',
    category: 'career_finance',
    labelEn: 'Profession & Business',
    labelHi: 'व्यवसाय व उद्यम',
    shortDescEn: 'Independent enterprise, trade gains, H10/H7/H11 & D10 Dashamsha',
    shortDescHi: 'स्वतंत्र व्यापार, उद्यम लाभ, दशम/सप्तम/एकादश भाव व D10 दशमांश',
    iconName: 'Building',
    primaryHouse: 10,
    secondaryHouses: [7, 11, 2],
    primaryKarakas: ['Mercury', 'Jupiter', 'Saturn'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Business & Commerce)',
    vargaNameHi: 'D10 दशमांश (व्यापार व कीर्ति)',
    sampleQuestions: [
      { en: 'Does the birth chart support independent enterprise and commerce?', hi: 'क्या जन्म कुंडली स्वतंत्र व्यवसाय व व्यापारिक उद्यम का समर्थन करती है?' },
      { en: 'Which planets shape the native’s professional aptitude in D1 & D10?', hi: 'D1 व D10 दशमांश के अनुसार जातक का प्रमुख कार्यक्षेत्र किस ग्रह से जुड़ता है?' },
      { en: 'What obstacles appear in Mercury, 10th lord, or 7th lord?', hi: 'बुध, दशमेश या सप्तमेश पर कौन से बाधक प्रभाव दिख रहे हैं?' },
    ],
  },
  {
    id: 'partnership',
    category: 'career_finance',
    labelEn: 'Partnership & Commercial Contracts',
    labelHi: 'साझेदारी व व्यावसायिक अनुबंध',
    shortDescEn: 'Business alliances, contractual trust, H7/H10/H11 & D10 Dashamsha',
    shortDescHi: 'व्यापारिक साझेदारी, अनुबंध संतुलन, सप्तम/दशम भाव व D10 दशमांश',
    iconName: 'Handshake',
    primaryHouse: 7,
    secondaryHouses: [10, 11, 2],
    primaryKarakas: ['Mercury', 'Venus', 'Jupiter'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Commercial Alliances)',
    vargaNameHi: 'D10 दशमांश (व्यापारिक गठबंधन)',
    sampleQuestions: [
      { en: 'Is joint business partnership favorable in this natal chart?', hi: 'क्या जन्म कुंडली के अनुसार संयुक्त साझेदारी में कार्य करना लाभप्रद है?' },
      { en: 'How strong are the 7th lord and Mercury for contracts?', hi: 'व्यावसायिक अनुबंध हेतु सप्तमेश व बुध कितने सबल हैं?' },
      { en: 'Are there cautionary aspects on the 7th house or partnership karakas?', hi: 'क्या सप्तम भाव या साझेदारी कारकों पर कोई सावधानीजनक दृष्टि है?' },
    ],
  },
  {
    id: 'promotion',
    category: 'career_finance',
    labelEn: 'Promotion & Authority',
    labelHi: 'पदोन्नति व मान-सम्मान',
    shortDescEn: 'Career elevation, authority, H10/H11/H9 yogas & D10 Dashamsha',
    shortDescHi: 'पदोन्नति, अधिकार प्राप्ति, दशम/एकादश/नवम भाव राजयोग व D10 दशमांश',
    iconName: 'Award',
    primaryHouse: 10,
    secondaryHouses: [11, 1, 9],
    primaryKarakas: ['Sun', 'Saturn', 'Mars'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Executive Eminence)',
    vargaNameHi: 'D10 दशमांश (अधिकार व पदवृद्धि)',
    sampleQuestions: [
      { en: 'What supports authority, recognition, and promotion in D1 + D10?', hi: 'D1 व D10 में पदोन्नति और मान-सम्मान के कौन से प्रमुख योग हैं?' },
      { en: 'Is the running Antardasha connected to the 10th or 11th house?', hi: 'क्या वर्तमान अंतर्दशा दशम या एकादश भाव से सक्रिय संबंध बना रही है?' },
      { en: 'Which remedies strengthen leadership authority (Sun/10th lord)?', hi: 'नेतृत्व क्षमता व पदवृद्धि के लिए कौन से ग्रहों की शांति/उपासना लाभप्रद है?' },
    ],
  },
  {
    id: 'income',
    category: 'career_finance',
    labelEn: 'Income, Wealth & Dhana',
    labelHi: 'आय, धन व समृद्धि',
    shortDescEn: 'Financial flow, Dhana Yogas, H11/H2/H9 strength & D2 Hora',
    shortDescHi: 'धन प्राप्ति, लाभ व कोष भाव (11/2/9), धनयोग एवं D2 होरा चक्र',
    iconName: 'Coins',
    primaryHouse: 11,
    secondaryHouses: [2, 9, 5, 1],
    primaryKarakas: ['Jupiter', 'Mercury', 'Venus'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Wealth & Solvency)',
    vargaNameHi: 'D2 होरा (धन व कोष)',
    sampleQuestions: [
      { en: 'How strong are the Dhana and Labha Bhava combinations in this chart?', hi: 'कुंडली में धन भाव (2) व लाभ भाव (11) के योग कितने प्रबल हैं?' },
      { en: 'Does D2 Hora confirm steady accumulation and prosperity?', hi: 'क्या D2 होरा चक्र स्थायी आर्थिक सुदृढ़ता की पुष्टि करता है?' },
      { en: 'How do running Dasha & transits influence income right now?', hi: 'वर्तमान दशा और गोचर आय वृद्धि में क्या भूमिका निभा रहे हैं?' },
    ],
  },
  {
    id: 'property',
    category: 'career_finance',
    labelEn: 'Property, Land & Vehicles',
    labelHi: 'भूमि, भवन व वाहन',
    shortDescEn: 'Real estate, home comfort, vehicles, Mars/Venus, H4 & D4 Chaturthamsha',
    shortDescHi: 'गृह-भूमि योग, वाहन सुख, मंगल-शुक्र स्थिति, चतुर्थ भाव व D4 चतुर्मांश',
    iconName: 'Home',
    primaryHouse: 4,
    secondaryHouses: [11, 2, 9],
    primaryKarakas: ['Mars', 'Venus', 'Saturn'],
    vargaId: 'D4',
    vargaNameEn: 'D4 Chaturthamsha (Real Estate & Fortune)',
    vargaNameHi: 'D4 चतुर्मांश (भूमि, भवन व भाग्य)',
    sampleQuestions: [
      { en: 'Does the birth chart promise immovable property and conveyance?', hi: 'कुंडली में भूमि, मकान और वाहन प्राप्ति का योग कैसा है?' },
      { en: 'How strong are the 4th lord, Mars, and D4 Chaturthamsha?', hi: 'चतुर्थेश, मंगल और D4 चतुर्मांश की स्थिति कितनी अनुकूल है?' },
      { en: 'When do Dasha and transits activate the 4th house of assets?', hi: 'चतुर्थ भाव (संपत्ति) को सक्रिय करने वाली दशा व गोचर काल कब है?' },
    ],
  },
  {
    id: 'debt',
    category: 'career_finance',
    labelEn: 'Debts & Financial Relief',
    labelHi: 'ऋण मुक्ति व आर्थिक सुधार',
    shortDescEn: 'Liabilities (H6), expenditures (H12), solvency stabilization & D2 Hora',
    shortDescHi: 'ऋण भार (भाव 6), व्यय नियंत्रण (भाव 12), आर्थिक संतुलन व D2 होरा',
    iconName: 'CreditCard',
    primaryHouse: 6,
    secondaryHouses: [12, 8, 2],
    primaryKarakas: ['Mars', 'Saturn'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Solvency & Liabilities)',
    vargaNameHi: 'D2 होरा (ऋण व शोधन क्षमता)',
    sampleQuestions: [
      { en: 'What planetary influences trigger debt or heavy expenditure in the chart?', hi: 'कुंडली में कर्ज व अनियंत्रित व्यय को बढ़ाने वाले कौन से ग्रह कारण हैं?' },
      { en: 'How does the 6th vs 11th house balance show repayment capacity?', hi: 'षष्ठ व एकादश भाव के संतुलन से ऋण मुक्ति की क्षमता कैसी दिखती है?' },
      { en: 'Which remedies help stabilize financial discipline during tough Dashas?', hi: 'कठिन दशा में आर्थिक स्थिरता हेतु कौन से वैदिक उपाय सहायक हैं?' },
    ],
  },
  {
    id: 'health',
    category: 'health_mind',
    labelEn: 'Health & Vitality',
    labelHi: 'स्वास्थ्य व आरोग्य',
    shortDescEn: 'Constitutional stamina, Lagna & Lagnesha strength, Sun/Moon & D6 Shashthamsha',
    shortDescHi: 'शारीरिक शक्ति, लग्न व लग्नेश बल, सूर्य-चंद्र स्थिति एवं D6 षष्ठांश',
    iconName: 'Activity',
    primaryHouse: 1,
    secondaryHouses: [8, 6, 9],
    primaryKarakas: ['Sun', 'Moon', 'Mars'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Health & Vigor)',
    vargaNameHi: 'D6 षष्ठांश (आरोग्य व दैहिक बल)',
    sampleQuestions: [
      { en: 'How strong is the Lagna, Lagna lord, and Sun for overall vitality?', hi: 'समग्र स्वास्थ्य हेतु लग्न, लग्नेश और सूर्य की स्थिति कैसी है?' },
      { en: 'Are there dusthana (6/8/12) afflictions affecting physical energy?', hi: 'क्या ६/८/१२ भावों या पाप प्रभाव से जीवन-शक्ति प्रभावित हो रही है?' },
      { en: 'What preventive habits and Vedic observances bolster immunity?', hi: 'स्वास्थ्य रक्षा के लिए कौन से वैदिक उपाय व संयम लाभकारी हैं?' },
    ],
  },
  {
    id: 'disease',
    category: 'health_mind',
    labelEn: 'Disease & Chronic Vulnerability',
    labelHi: 'रोग व स्वास्थ्य संवेदनशीलता',
    shortDescEn: '6th Bhava (Roga), 8th/12th links, planetary vulnerabilities & D6 Shashthamsha',
    shortDescHi: 'षष्ठ रोग भाव, अष्टम-द्वादश संवेदनशीलता, ग्रह पीड़ा एवं D6 षष्ठांश',
    iconName: 'Stethoscope',
    primaryHouse: 6,
    secondaryHouses: [8, 12, 1],
    primaryKarakas: ['Saturn', 'Rahu', 'Sun'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Health Vulnerabilities)',
    vargaNameHi: 'D6 षष्ठांश (रोग व स्वास्थ्य संतुलन)',
    sampleQuestions: [
      { en: 'Which planets and houses indicate constitutional health sensitivities?', hi: 'कुंडली में कौन से ग्रह और भाव शारीरिक स्वास्थ्य संवेदनशीलता दर्शाते हैं?' },
      { en: 'Does current Dasha/transit activate the 6th or 8th house?', hi: 'क्या वर्तमान दशा या गोचर षष्ठ अथवा अष्टम भाव को सक्रिय कर रहा है?' },
      { en: 'Which classical health-supportive mantras and charity fit this chart?', hi: 'इस कुंडली के अनुसार आरोग्य शांति हेतु कौन सा मंत्र व दान उपयुक्त है?' },
    ],
  },
  {
    id: 'fear_anxiety',
    category: 'health_mind',
    labelEn: 'Mind, Stress & Emotional Balance',
    labelHi: 'मन, तनाव व भावनात्मक संतुलन',
    shortDescEn: 'Moon (Manas), Mercury (Buddhi/H5), emotional resilience & mental clarity',
    shortDescHi: 'चंद्र (मन), बुध/पंचम भाव (बुद्धि), मानसिक शांति व भावनात्मक स्थिरता',
    iconName: 'Brain',
    primaryHouse: 5,
    secondaryHouses: [1, 8, 12],
    primaryKarakas: ['Moon', 'Mercury', 'Rahu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Mental Resilience)',
    vargaNameHi: 'D6 षष्ठांश (चित्त व मानसिक शांति)',
    sampleQuestions: [
      { en: 'What natal factors affect Moon, Mercury, and emotional calmness?', hi: 'कुंडली में चंद्र, बुध और मानसिक शांति को प्रभावित करने वाले कारण क्या हैं?' },
      { en: 'Is current Dasha or transit creating temporary mental pressure?', hi: 'क्या वर्तमान दशा अथवा गोचर से मानसिक दबाव या अस्थिरता आ रही है?' },
      { en: 'Which grounding remedies pacify lunar/nervous stress?', hi: 'मन व स्नायु तंत्र की शांति हेतु कौन से सात्विक उपाय और मंत्र श्रेष्ठ हैं?' },
    ],
  },
  {
    id: 'pets',
    category: 'health_mind',
    labelEn: 'Pets, Nature & Domestic Harmony',
    labelHi: 'पशु-पालन व गृह सौहार्द',
    shortDescEn: '6th house service/care, 4th house domestic peace & compassionate seva',
    shortDescHi: 'षष्ठ भाव से मूक जीव सेवा व चतुर्थ भाव से गृह सुख-शांति विश्लेषण',
    iconName: 'PawPrint',
    primaryHouse: 6,
    secondaryHouses: [4, 12],
    primaryKarakas: ['Venus', 'Saturn', 'Ketu'],
    vargaId: 'D1',
    vargaNameEn: 'D1 Rashi / D6 (Service & Care)',
    vargaNameHi: 'D1 राशि / D6 (पशु सेवा व गृह सौहार्द)',
    sampleQuestions: [
      { en: 'What does the 4th and 6th house show about domestic peace and pet care?', hi: 'चतुर्थ व षष्ठ भाव से गृह सुख तथा पालतू जीव सेवा का क्या योग बनता है?' },
      { en: 'How is Ketu/Saturn connected to service and compassionate karmic merit?', hi: 'केतु और शनि के माध्यम से सेवा व करुणा का कर्म योग कैसा है?' },
      { en: 'Are benefics nurturing domestic happiness?', hi: 'क्या शुभ ग्रह गृह व परिवार में सौहार्द बढ़ा रहे हैं?' },
    ],
  },
  {
    id: 'theft',
    category: 'protection_dharma',
    labelEn: 'Asset Security & Risk Vigilance',
    labelHi: 'संपत्ति सुरक्षा व हानि सतर्कता',
    shortDescEn: 'Natal vulnerability to sudden loss (H2/H8/H12) and wealth protection remedies',
    shortDescHi: 'द्वितीय/अष्टम/द्वादश भाव द्वारा धन सुरक्षा, जोखिम सतर्कता व रक्षण उपाय',
    iconName: 'KeyRound',
    primaryHouse: 2,
    secondaryHouses: [4, 8, 12],
    primaryKarakas: ['Mars', 'Rahu', 'Mercury'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Asset Safeguarding)',
    vargaNameHi: 'D2 होरा (धन व संपत्ति सुरक्षा)',
    sampleQuestions: [
      { en: 'What natal windows call for extra caution in asset & financial security?', hi: 'कुंडली के अनुसार धन व संपत्ति सुरक्षा में किन अवधियों में अतिरिक्त सतर्कता रखें?' },
      { en: 'How strong is the 2nd house of accumulated wealth against 12th-house loss?', hi: 'द्वितीय संचित धन भाव द्वादश व्यय भाव की तुलना में कितना सुरक्षित है?' },
      { en: 'Which remedies protect assets from sudden deceit or loss?', hi: 'अचानक हानि या धोखे से बचाव हेतु कौन से ग्रह उपाय उपयोगी हैं?' },
    ],
  },
  {
    id: 'missing_person',
    category: 'protection_dharma',
    labelEn: 'Distance, Separation & Homecoming',
    labelHi: 'प्रवास, दूरी व गृह-प्रत्यागमन',
    shortDescEn: '4th Bhava (home) vs 12th Bhava (distant residence), family connection & D12',
    shortDescHi: 'चतुर्थ गृह भाव बनाम द्वादश प्रवास भाव, पारिवारिक जुड़ाव व D12 विश्लेषण',
    iconName: 'Compass',
    primaryHouse: 12,
    secondaryHouses: [4, 1, 9],
    primaryKarakas: ['Moon', 'Jupiter', 'Mercury'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Roots & Residence)',
    vargaNameHi: 'D12 द्वादशांश (गृह एवं प्रवास स्थिति)',
    sampleQuestions: [
      { en: 'What does the 4th vs 12th house balance show about distance from home?', hi: 'चतुर्थ व द्वादश भाव के संतुलन से घर से दूरी या वापसी का क्या संकेत है?' },
      { en: 'How do Moon and the 4th lord influence family reunion periods?', hi: 'चंद्र और चतुर्थेश परिवार से मिलन और स्थिरता में कैसी भूमिका निभाते हैं?' },
      { en: 'What transits bring clarity in distant communication or homecoming?', hi: 'किन गोचर अवधियों में पारिवारिक संवाद और प्रत्यागमन सुगम होता है?' },
    ],
  },
  {
    id: 'litigation',
    category: 'protection_dharma',
    labelEn: 'Litigation & Conflict Resolution',
    labelHi: 'विवाद व न्यायालयीन स्थिति',
    shortDescEn: '6th Bhava (disputes), 11th gains, strength of 6th vs 10th lord & D6',
    shortDescHi: 'षष्ठ भाव (विवाद/प्रतिस्पर्धा), एकादश लाभ, षष्ठेश-लग्नेश तुलना व D6',
    iconName: 'Scale',
    primaryHouse: 6,
    secondaryHouses: [8, 12, 11],
    primaryKarakas: ['Mars', 'Saturn', 'Rahu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Conflicts & Resolution)',
    vargaNameHi: 'D6 षष्ठांश (प्रतिस्पर्धा व विवाद समाधान)',
    sampleQuestions: [
      { en: 'Is the Lagna lord stronger than the 6th lord in this chart?', hi: 'क्या इस कुंडली में लग्नेश षष्ठेश से अधिक बलवान है?' },
      { en: 'When does Dasha/transit favor peaceful arbitration or resolution?', hi: 'दशा और गोचर के अनुसार विवाद का शांतिपूर्ण समाधान कब संभव है?' },
      { en: 'Which remedies calm aggressive Mars/Rahu conflict triggers?', hi: 'विवाद व शत्रुता शांत करने हेतु कौन से वैदिक उपाय श्रेष्ठ हैं?' },
    ],
  },
  {
    id: 'evil_eye',
    category: 'protection_dharma',
    labelEn: 'Aura Protection & Spiritual Shield',
    labelHi: 'नकारात्मक प्रभाव व रक्षा कवच',
    shortDescEn: '8th Bhava / Rahu-Ketu resilience, Lagna protection & Sattvic Kavach',
    shortDescHi: 'अष्टम भाव व राहु-केतु संतुलन, लग्न रक्षा एवं सात्विक स्तोत्र कवच',
    iconName: 'ShieldAlert',
    primaryHouse: 8,
    secondaryHouses: [6, 12, 1],
    primaryKarakas: ['Rahu', 'Mars', 'Ketu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashthamsha (Protection & Resilience)',
    vargaNameHi: 'D6 षष्ठांश (रक्षा एवं अरिष्ट निवारण)',
    sampleQuestions: [
      { en: 'Are Rahu, Ketu, or 8th-house placements causing sudden stress?', hi: 'क्या राहु, केतु या अष्टम भाव की स्थिति से अकारण बाधा अनुभव हो रही है?' },
      { en: 'How strong is Jupiter’s protective aspect on Lagna or Moon?', hi: 'क्या गुरु की शुभ दृष्टि लग्न या चंद्र की रक्षा कर रही है?' },
      { en: 'Which authentic Vedic Kavach or Stotra offers steady protection?', hi: 'नकारात्मकता से रक्षा हेतु कौन सा वैदिक स्तोत्र व कवच सर्वश्रेष्ठ है?' },
    ],
  },
  {
    id: 'education',
    category: 'protection_dharma',
    labelEn: 'Education & Examinations',
    labelHi: 'शिक्षा व उच्च विद्या',
    shortDescEn: '5th/4th/9th houses, Mercury/Jupiter intellect & D24 Chaturvimshamsha',
    shortDescHi: 'पंचम/चतुर्थ/नवम भाव, बुध-गुरु प्रज्ञा एवं D24 चतुर्विंशांश',
    iconName: 'GraduationCap',
    primaryHouse: 5,
    secondaryHouses: [4, 9, 11],
    primaryKarakas: ['Mercury', 'Jupiter'],
    vargaId: 'D24',
    vargaNameEn: 'D24 Chaturvimshamsha (Learning & Wisdom)',
    vargaNameHi: 'D24 चतुर्विंशांश (विद्या व ज्ञान)',
    sampleQuestions: [
      { en: 'How strong are the 4th, 5th, and 9th houses for academic excellence?', hi: 'शैक्षणिक सफलता हेतु चतुर्थ, पंचम व नवम भाव की शक्ति कैसी है?' },
      { en: 'What does D24 Chaturvimshamsha indicate about higher education?', hi: 'उच्च शिक्षा व शोध के विषय में D24 चतुर्विंशांश क्या दर्शाता है?' },
      { en: 'Are current Dashas supportive for competitive focus and memory?', hi: 'क्या वर्तमान दशा परीक्षा तैयारी व एकाग्रता के लिए अनुकूल है?' },
    ],
  },
  {
    id: 'travel',
    category: 'protection_dharma',
    labelEn: 'Foreign Travel & Relocation',
    labelHi: 'विदेश यात्रा व स्थानांतरण',
    shortDescEn: '9th/12th houses, Rahu/Moon mobility, relocation windows & D12',
    shortDescHi: 'नवम/द्वादश भाव, राहु-चंद्र गतिशीलता, स्थानांतरण योग व D12',
    iconName: 'Plane',
    primaryHouse: 12,
    secondaryHouses: [9, 3, 7],
    primaryKarakas: ['Rahu', 'Moon', 'Jupiter'],
    vargaId: 'D12',
    vargaNameEn: 'D12 Dwadashamsha (Travel & Resettlement)',
    vargaNameHi: 'D12 द्वादशांश (विदेश वास व यात्रा)',
    sampleQuestions: [
      { en: 'Does the birth chart contain strong 9th/12th foreign settlement yogas?', hi: 'क्या कुंडली में नवम व द्वादश भाव द्वारा दीर्घ यात्रा या विदेश योग हैं?' },
      { en: 'Are Rahu, Moon, or the 12th lord active in the running Dasha?', hi: 'क्या वर्तमान दशा में राहु, चंद्र अथवा द्वादशेश सक्रिय हैं?' },
      { en: 'How do Jupiter/Saturn transits align with relocation houses?', hi: 'गुरु व शनि का गोचर यात्रा और स्थान परिवर्तन भावों को कैसे छू रहा है?' },
    ],
  },
  {
    id: 'spirituality',
    category: 'protection_dharma',
    labelEn: 'Spirituality, Deeksha & Sadhana',
    labelHi: 'अध्यात्म, दीक्षा व उपासना',
    shortDescEn: 'Dharma (H9), Mantra (H5), Moksha (H12), Ketu/Jupiter & D20 Vimshamsha',
    shortDescHi: 'धर्म (H9), मंत्र सिद्धि (H5), मोक्ष (H12), केतु-गुरु व D20 विंशांश',
    iconName: 'Flame',
    primaryHouse: 9,
    secondaryHouses: [5, 12, 1],
    primaryKarakas: ['Jupiter', 'Ketu', 'Sun'],
    vargaId: 'D20',
    vargaNameEn: 'D20 Vimshamsha (Spiritual Upasana & Moksha)',
    vargaNameHi: 'D20 विंशांश (आध्यात्मिक साधना व सिद्धि)',
    sampleQuestions: [
      { en: 'What does D20 Vimshamsha + 9th/12th axis show for spiritual growth?', hi: 'आध्यात्मिक साधना के लिए D20 विंशांश एवं नवम/द्वादश अक्ष क्या दर्शाते हैं?' },
      { en: 'Which planet leads toward contemplative wisdom and Sadhana?', hi: 'कुंडली में ध्यान, भक्ति या ज्ञान योग की ओर कौन सा ग्रह प्रेरित कर रहा है?' },
      { en: 'Which authentic Upasana and mantra discipline aligns best?', hi: 'इस कुंडली के अनुसार कौन सी उपासना व साधना सर्वाधिक अनुकूल है?' },
    ],
  },
];

export interface GrahaAspect {
  id: NineGrahaId;
  nameHi: string;
  fromHouse: number;
  aspectType: string;
  aspectTypeHi: string;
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

export interface NatalAlignmentTier {
  band: 'Strong Alignment' | 'Favorable Potential' | 'Mixed / Conditional' | 'Challenging / Patience Needed';
  bandEn: string;
  bandHi: string;
}

export interface NatalSynthesisBreakdown {
  d1FoundationEn: string;
  d1FoundationHi: string;
  vargaD9En: string;
  vargaD9Hi: string;
  domainVargaEn: string;
  domainVargaHi: string;
  strengthSummaryEn: string;
  strengthSummaryHi: string;
  functionalRoleEn: string;
  functionalRoleHi: string;
  houseLordAnalysisEn: string;
  houseLordAnalysisHi: string;
  drishtiSummaryEn: string;
  drishtiSummaryHi: string;
  yutiSummaryEn: string;
  yutiSummaryHi: string;
  nakshatraDispositorEn: string;
  nakshatraDispositorHi: string;
  yogasDoshasEn: string;
  yogasDoshasHi: string;
  conflictResolutionEn: string;
  conflictResolutionHi: string;
  birthTimeSensitivity: {
    level: 'low' | 'moderate' | 'high';
    noticeEn: string;
    noticeHi: string;
  };
}

export type QuestionPolarity =
  | 'timing'
  | 'obstacle_cause'
  | 'choice_comparison'
  | 'remedy_action'
  | 'promise_possibility'
  | 'general_audit';

export interface MicroTopicMatch {
  id: string;
  labelEn: string;
  labelHi: string;
  focusHouses: number[];
  focusPlanets: NineGrahaId[];
  matchedKeywords: string[];
}

export interface QuestionIntentAnalysis {
  rawQuestion: string;
  detectedDomainId: DiagnosticDomainId;
  wasDomainAutoSwitched: boolean;
  confidence: 'high' | 'medium' | 'manual';
  matchedKeywords: string[];
  questionType: QuestionPolarity;
  questionTypeLabelEn: string;
  questionTypeLabelHi: string;
  detectedTopics: MicroTopicMatch[];
  mentionedYear?: number;
  effectiveHouses: number[];
  effectiveKarakas: NineGrahaId[];
  comparisonMode?: 'job_vs_business' | 'love_vs_arranged' | 'foreign_vs_homeland';
  understandingSummaryEn: string;
  understandingSummaryHi: string;
}

export interface MicroHouseAuditItem {
  houseNumber: number;
  signIndex: number;
  signName: string;
  signHi: string;
  lordId: SevenPlanetId;
  lordNameHi: string;
  lordHouse: number;
  lordSignName: string;
  lordDignity: string;
  savBindus: number;
  kartariEn: string;
  kartariHi: string;
  occupants: {
    id: NineGrahaId;
    nameHi: string;
    deg: number;
    nakshatra: string;
    pada: number;
    dignity: string;
    flags: string[];
  }[];
  aspectsOnHouse: {
    id: NineGrahaId;
    nameHi: string;
    fromHouse: number;
    aspectType: string;
    isMalefic: boolean;
  }[];
  houseVerdictEn: string;
  houseVerdictHi: string;
}

export interface MicroGrahaAuditItem {
  id: NineGrahaId;
  nameHi: string;
  roleTagEn: string;
  roleTagHi: string;
  d1House: number;
  d1SignName: string;
  d1SignHi: string;
  degree: number;
  nakshatra: string;
  pada: number;
  dignity: string;
  avasthaEn: string;
  avasthaHi: string;
  functionalRoleEn: string;
  functionalRoleHi: string;
  shadbalaRupas: number | null;
  shadbalaRatio: number | null;
  vimshopaka: number | null;
  d9SignName: string;
  d9Dignity: string;
  domainVargaSignName: string;
  rootDispositor: SevenPlanetId;
  tightYutiNotesEn: string[];
  tightYutiNotesHi: string[];
  flags: string[];
}

export interface UpcomingDashaWindow {
  mdLord: NineGrahaId;
  adLord: NineGrahaId;
  spanDmy: string;
  isActive: boolean;
  alignmentScore: number;
  reasonEn: string;
  reasonHi: string;
}

export interface ComparativeBranchAnalysis {
  titleEn: string;
  titleHi: string;
  optionA: {
    labelEn: string;
    labelHi: string;
    strengthSignals: number;
    evidenceEn: string[];
    evidenceHi: string[];
  };
  optionB: {
    labelEn: string;
    labelHi: string;
    strengthSignals: number;
    evidenceEn: string[];
    evidenceHi: string[];
  };
  verdictEn: string;
  verdictHi: string;
}

export interface OracleFinalVerdict {
  tone: 'favorable' | 'mixed' | 'challenging';
  verdictLabelEn: string;
  verdictLabelHi: string;
  headlineEn: string;
  headlineHi: string;
  whenEn: string;
  whenHi: string;
  whyEn: string;
  whyHi: string;
  nextStepEn: string;
  nextStepHi: string;
}

export interface NatalIntegratedDiagnosisResult {
  domain: DomainMeta;
  question: string;
  targetDateIso: string;
  targetDateDmy: string;
  questionIntent: QuestionIntentAnalysis;
  finalVerdict: OracleFinalVerdict;
  directAnswerEn: string;
  directAnswerHi: string;
  alignment: NatalAlignmentTier;
  supportingFactorsEn: string[];
  supportingFactorsHi: string[];
  obstructionFactorsEn: string[];
  obstructionFactorsHi: string[];
  executiveSummaryEn: string;
  executiveSummaryHi: string;
  rootCauseAnalysisEn: string;
  rootCauseAnalysisHi: string;
  estimatedTimingEn: string;
  estimatedTimingHi: string;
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
  shadbalaRupas: number;
  shadbalaRatio: number;
  shadbalaRank: number;
  beejaKshetraInfo?: BeejaKshetraAudit;
  primaryFocusGraha: {
    id: NineGrahaId;
    nameHi: string;
    reasonEn: string;
    reasonHi: string;
  };
  diagnosticAuditTrail: string[];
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
  natalSynthesis: NatalSynthesisBreakdown;
  natalReport: {
    promissoryLabelEn: string;
    promissoryLabelHi: string;
    primaryBhavaLord: string;
    primaryLordHouse: number;
    primaryLordSign: string;
    primaryLordDignity: string;
    vargaSignificanceEn: string;
    vargaSignificanceHi: string;
    specialPointNoteEn?: string;
    specialPointNoteHi?: string;
  };
  timingReport: {
    activeMahadasha: string;
    activeAntardasha: string;
    activePratyantardasha: string;
    mdSpanDmy: string;
    adSpanDmy: string;
    pdSpanDmy: string;
    mutualAxisLabelEn: string;
    mutualAxisLabelHi: string;
    dashaSupportLevel: 'Supportive Alignment' | 'Mixed / Transitional' | 'Testing Period';
    dashaSupportHi: string;
    jupiterTransitNoteEn: string;
    jupiterTransitNoteHi: string;
    saturnTransitNoteEn: string;
    saturnTransitNoteHi: string;
    doubleTransitNoteEn: string;
    doubleTransitNoteHi: string;
  };
  microReport: {
    houseAudits: MicroHouseAuditItem[];
    grahaAudits: MicroGrahaAuditItem[];
    upcomingDashaWindows: UpcomingDashaWindow[];
    comparison?: ComparativeBranchAnalysis;
    questionSpecificFindingsEn: string[];
    questionSpecificFindingsHi: string[];
  };
}

// Compatibility type alias for worksheet imports
export type DualChartDiagnosisResult = NatalIntegratedDiagnosisResult;

/**
 * Computes all Parashara Graha Drishti aspects cast upon a target house.
 */
export function getPlanetaryAspectsOnHouse(natalChart: ChartData, targetHouse: number): GrahaAspect[] {
  const aspects: GrahaAspect[] = [];
  const naturalMalefics = new Set<NineGrahaId>(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

  for (const p of natalChart.planets) {
    const fromH = p.houseNumber;
    const dist = ((targetHouse - fromH + 12) % 12) + 1;
    const nameHi = HINDI_PLANETS[p.id] || p.id;

    if (dist === 7) {
      aspects.push({
        id: p.id as NineGrahaId,
        nameHi,
        fromHouse: fromH,
        aspectType: '7th Full Aspect',
        aspectTypeHi: 'सप्तम पूर्ण दृष्टि',
        isMalefic: naturalMalefics.has(p.id as NineGrahaId),
      });
    } else if (p.id === 'Mars' && (dist === 4 || dist === 8)) {
      aspects.push({
        id: 'Mars',
        nameHi: 'मंगल',
        fromHouse: fromH,
        aspectType: dist === 4 ? '4th Special Aspect' : '8th Special Aspect',
        aspectTypeHi: dist === 4 ? 'चतुर्थ विशेष दृष्टि' : 'अष्टम विशेष दृष्टि',
        isMalefic: true,
      });
    } else if (p.id === 'Saturn' && (dist === 3 || dist === 10)) {
      aspects.push({
        id: 'Saturn',
        nameHi: 'शनि',
        fromHouse: fromH,
        aspectType: dist === 3 ? '3rd Special Aspect' : '10th Special Aspect',
        aspectTypeHi: dist === 3 ? 'तृतीय विशेष दृष्टि' : 'दशम विशेष दृष्टि',
        isMalefic: true,
      });
    } else if (p.id === 'Jupiter' && (dist === 5 || dist === 9)) {
      aspects.push({
        id: 'Jupiter',
        nameHi: 'गुरु',
        fromHouse: fromH,
        aspectType: dist === 5 ? '5th Trikona Aspect' : '9th Trikona Aspect',
        aspectTypeHi: dist === 5 ? 'पंचम शुभ त्रिकोण दृष्टि' : 'नवम शुभ त्रिकोण दृष्टि',
        isMalefic: false,
      });
    } else if ((p.id === 'Rahu' || p.id === 'Ketu') && (dist === 5 || dist === 9)) {
      aspects.push({
        id: p.id as NineGrahaId,
        nameHi,
        fromHouse: fromH,
        aspectType: dist === 5 ? '5th Nodal Trikona Aspect' : '9th Nodal Trikona Aspect',
        aspectTypeHi: dist === 5 ? 'पंचम छाया दृष्टि' : 'नवम छाया दृष्टि',
        isMalefic: true,
      });
    }
  }
  return aspects;
}

/**
 * Computes Beeja Sphuta (male) and Kshetra Sphuta (female) per Phaladeepika / Jataka Parijata.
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
    const isEvenSign = signIdx % 2 === 1;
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
        ? `Kshetra Sphuta in even sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — supportive natal fertility indicator`
        : `Kshetra Sphuta in odd sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — sensitivity indicated; supportive care advised`,
      verdictHi: isEvenSign
        ? `क्षेत्र स्फुट सम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — संतान हेतु अनुकूल स्थिति`
        : `क्षेत्र स्फुट विषम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — संवेदनशीलता; शांति उपाय उपयोगी`,
    };
  }

  const total = (sun + venus + jup) % 360;
  const signIdx = Math.floor(total / 30);
  const degInSign = total % 30;
  const isOddSign = signIdx % 2 === 0;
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
      ? `Beeja Sphuta in masculine odd sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — supportive natal vitality indicator`
      : `Beeja Sphuta in even sign ${SIGNS[signIdx].name} (${degInSign.toFixed(1)}°) — diminished reproductive vigor; Brihaspati pacification helpful`,
    verdictHi: isOddSign
      ? `बीज स्फुट विषम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — उत्तम बीज बल का संकेत`
      : `बीज स्फुट सम राशि ${HINDI_SIGNS[signIdx]} (${degInSign.toFixed(1)}°) में है — बीज बल में न्यूनता; गुरु उपासना उपयोगी`,
  };
}

function buildDynamicVedicRemedies(afflictedGraha: NineGrahaId, domain: DomainMeta) {
  switch (afflictedGraha) {
    case 'Saturn':
      return {
        mantraEn: 'Shani Beeja Mantra: "Om Praam Preem Proum Sah Shanaishcharaya Namah" (108 times at dusk) + Dasharatha Shani Stotra',
        mantraHi: 'शनि बीज मंत्र: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः" (संध्या समय 108 जप) एवं दशरथकृत शनि स्तोत्र',
        gemstoneEn: 'Consult a qualified Vedic astrologer before wearing Blue Sapphire or Amethyst; only indicated when Saturn is a functional benefic',
        gemstoneHi: 'योग्य ज्योतिषी की सलाह से ही नीलम या जामुनिया धारण करें (केवल शुभ शनि की स्थिति में)',
        rudrakshaEn: '7-Mukhi Rudraksha worn respectfully after morning prayers',
        rudrakshaHi: 'प्रातः पूजन उपरांत 7 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Shri Shani Yantra placed respectfully in the West direction of worship space',
        yantraHi: 'पूजा स्थल की पश्चिम दिशा में श्री शनि यंत्र स्थापित करें',
        charityEn: 'Donate black sesame, urad dal, warm blankets, or serve elderly/workers on Saturdays',
        charityHi: 'शनिवार को काले तिल, उड़द दाल, कंबल का दान करें तथा बुजुर्गों व श्रमिकों की सहायता करें',
        observanceEn: 'Observe Saturday discipline; light sesame oil diya under Peepal tree and recite Hanuman Chalisa',
        observanceHi: 'शनिवार को पीपल के नीचे तेल का दीपक जलाएं और श्री हनुमान चालीसा का पाठ करें',
      };

    case 'Rahu':
      return {
        mantraEn: domain.id === 'evil_eye' || domain.id === 'fear_anxiety'
          ? 'Sri Batuk Bhairava & Rahu Shanti Mantra: "Om Hreem Batukaya Apad-uddharanaya Kuru Kuru Batukaya Hreem Om Namah Shivaya" (108 times after sunset)'
          : 'Rahu Beeja Mantra: "Om Bhraam Bhreem Bhroum Sah Rahave Namah" (108 times after sunset)',
        mantraHi: domain.id === 'evil_eye' || domain.id === 'fear_anxiety'
          ? 'श्री बटुक भैरव एवं राहु शांति मंत्र: "ॐ ह्रीं बटुकाय आपदुद्धारणाय कुरु कुरु बटुकाय ह्रीं ॐ नमः शिवाय" (सूर्यास्त उपरांत 108 जप)'
          : 'राहु बीज मंत्र: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः" (सूर्यास्त उपरांत 108 जप)',
        gemstoneEn: 'Consult carefully before wearing Hessonite (Gomedh); mantra & charity are safer universal remedies',
        gemstoneHi: 'गोमेद रत्न विशेषज्ञ परामर्श के बिना धारण न करें; मंत्र व दान सर्वोत्तम सुरक्षित उपाय हैं',
        rudrakshaEn: '8-Mukhi Rudraksha (Lord Ganesha) for clarity and steadiness',
        rudrakshaHi: 'स्पष्टता व स्थिरता हेतु 8 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Keep worship space clean; light ghee lamp facing North-East',
        yantraHi: 'पूजा स्थल स्वच्छ रखें व ईशान कोण में दीपक प्रज्वलित करें',
        charityEn: 'Donate whole coconut, blankets, or serve food to needy on Saturday evening',
        charityHi: 'शनिवार संध्या को नारियल, कंबल अथवा जरूरतमंदों को सात्विक भोजन दान करें',
        observanceEn: 'Offer water with Durva grass to Shiva Lingam on Mondays and Saturdays',
        observanceHi: 'सोमवार व शनिवार को शिवलिंग पर जल व दूर्वा अर्पित करें',
      };

    case 'Ketu':
      return {
        mantraEn: 'Ganesha & Ketu Mantra: "Om Gam Ganapataye Namah" + "Om Kem Ketave Namah" (108 times)',
        mantraHi: 'गणेश व केतु मंत्र: "ॐ गं गणपतये नमः" एवं "ॐ कें केतवे नमः" (108 जप)',
        gemstoneEn: 'Avoid Cat’s Eye unless explicitly suitable; prioritize Ganesha Atharvashirsha',
        gemstoneHi: 'लहसुनिया बिना परीक्षण के न पहनें; श्री गणपति अथर्वशीर्ष का पाठ करें',
        rudrakshaEn: '9-Mukhi Rudraksha (Maa Durga)',
        rudrakshaHi: '9 मुखी रुद्राक्ष (माँ दुर्गा कृपा)',
        yantraEn: 'Sri Ganesha Yantra installed cleanly at altar',
        yantraHi: 'पूजा स्थल में श्री गणेश यंत्र की स्थापना करें',
        charityEn: 'Feed stray dogs kindly; donate multi-color blankets to elders or ascetics',
        charityHi: 'श्वान को भोजन दें तथा बुजुर्गों/साधुओं को कंबल दान करें',
        observanceEn: 'Recite Sri Ganesha Atharvashirsha on Tuesdays and Sankashti Chaturthi',
        observanceHi: 'मंगलवार एवं संकष्टी चतुर्थी को श्री गणपति अथर्वशीर्ष का पाठ करें',
      };

    case 'Mars':
      return {
        mantraEn: 'Mangal Beeja Mantra: "Om Kraam Kreem Kroum Sah Bhaumaya Namah" (108 times) + Hanuman Chalisa',
        mantraHi: 'मंगल बीज मंत्र: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः" (108 जप) एवं श्री हनुमान चालीसा',
        gemstoneEn: 'Red Coral (Moonga) only if Mars is a functional benefic; otherwise observe Tuesday charity',
        gemstoneHi: 'मंगल योगकारक होने पर ही मूंगा विचारणीय है; अन्यथा मंगलवार दान व हनुमान उपासना करें',
        rudrakshaEn: '3-Mukhi Rudraksha (Agni)',
        rudrakshaHi: '3 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Mangal / Hanuman Yantra facing South',
        yantraHi: 'श्री हनुमान यंत्र पूजा स्थान में रखें',
        charityEn: 'Donate red lentils (masoor dal), jaggery, or clean food on Tuesdays',
        charityHi: 'मंगलवार को लाल मसूर, गुड़ व सात्विक भोजन का दान करें',
        observanceEn: 'Recite Sundarkand or Bajrang Baan on Tuesday evening and practice patience',
        observanceHi: 'मंगलवार संध्या को सुंदरकांड का पाठ करें व क्रोध पर संयम रखें',
      };

    case 'Sun':
      return {
        mantraEn: 'Surya Mantra & Aditya Hridaya Stotram: "Om Hraam Hreem Hroum Sah Suryaya Namah" (108 times at sunrise)',
        mantraHi: 'सूर्य मंत्र व आदित्य हृदय स्तोत्र: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः" (सूर्योदय काल 108 जप)',
        gemstoneEn: 'Ruby only when Sun is benign and weak; morning Surya Arghya works universally',
        gemstoneHi: 'सूर्य को प्रातः जल अर्घ्य देना सभी लग्नों के लिए निरापद व अत्यंत श्रेष्ठ है',
        rudrakshaEn: '12-Mukhi Rudraksha for vitality and clarity',
        rudrakshaHi: 'तेज व आत्मबल हेतु 12 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Copper Surya symbol facing East',
        yantraHi: 'ताम्र पात्र में पूर्व मुख कर सूर्य अर्घ्य दें',
        charityEn: 'Donate wheat grain, jaggery, and copper items on Sundays',
        charityHi: 'रविवार को गेहूं, गुड़ व ताम्र वस्तुओं का दान करें',
        observanceEn: 'Offer daily morning water (Arghya) to rising Sun and honor elders',
        observanceHi: 'प्रातः उगते सूर्य को अर्घ्य दें एवं माता-पिता का सम्मान करें',
      };

    case 'Venus':
      return {
        mantraEn: 'Shukra Beeja Mantra: "Om Draam Dreem Droum Sah Shukraya Namah" (108 times) + Sri Suktam',
        mantraHi: 'शुक्र बीज मंत्र: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः" (108 जप) एवं श्री सूक्तम् पाठ',
        gemstoneEn: 'Diamond / White Opal only after verifying functional benefic status of Venus',
        gemstoneHi: 'हीरा या ओपल केवल शुक्र के योगकारक/शुभ होने पर ही परामर्श उपरांत धारण करें',
        rudrakshaEn: '6-Mukhi or Gauri-Shankar Rudraksha',
        rudrakshaHi: '6 मुखी या गौरी-शंकर रुद्राक्ष धारण करें',
        yantraEn: 'Sri Yantra maintained cleanly in prayer area',
        yantraHi: 'पूजा घर में श्री यंत्र का नियमित पूजन करें',
        charityEn: 'Donate white rice, milk sweets, or clean white clothing to needy on Fridays',
        charityHi: 'शुक्रवार को सफेद चावल, दूध, मिश्री अथवा वस्त्र का दान करें',
        observanceEn: 'Light ghee lamp before Goddess Lakshmi on Fridays and cultivate harmony',
        observanceHi: 'शुक्रवार को माँ लक्ष्मी के समक्ष घी का दीपक जलाएं एवं सौहार्द रखें',
      };

    case 'Mercury':
      return {
        mantraEn: 'Budha Beeja Mantra: "Om Braam Breem Broum Sah Budhaya Namah" (108 times) + Vishnu Sahasranama',
        mantraHi: 'बुध बीज मंत्र: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः" (108 जप) एवं श्री विष्णु सहस्रनाम',
        gemstoneEn: 'Emerald (Panna) only when Mercury rules non-dusthana houses cleanly',
        gemstoneHi: 'पन्ना केवल शुभ भावेश बुध की दशा में परामर्श उपरांत धारण करें',
        rudrakshaEn: '4-Mukhi Rudraksha for analytical clarity and speech',
        rudrakshaHi: 'बुद्धि व वाणी शुद्धता हेतु 4 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Budha Yantra on study/work desk',
        yantraHi: 'अध्ययन कक्ष में बुध यंत्र की स्थापना करें',
        charityEn: 'Feed green fodder to cows and donate soaked moong dal on Wednesdays',
        charityHi: 'बुधवार को गौमाता को हरा चारा तथा हरी मूंग का दान करें',
        observanceEn: 'Recite Vishnu Sahasranama on Wednesdays and keep speech measured',
        observanceHi: 'बुधवार को श्री विष्णु सहस्रनाम का पाठ करें व सत्य-मधुर वाणी रखें',
      };

    case 'Moon':
      return {
        mantraEn: 'Chandra Mantra & Shiva Panchakshara: "Om Shraam Shreem Shroum Sah Chandraya Namah" + "Om Namah Shivaya"',
        mantraHi: 'चंद्र बीज मंत्र व शिव पंचाक्षर: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः" एवं "ॐ नमः शिवाय"',
        gemstoneEn: 'Pearl (Moti) is safest when Moon needs gentle strengthening without intensifying dusthana ownership',
        gemstoneHi: 'मोती रत्न परामर्श उपरांत धारण करें; शिव अभिषेक व ध्यान सदैव अनुकूल हैं',
        rudrakshaEn: '2-Mukhi Rudraksha for emotional equanimity',
        rudrakshaHi: 'मानसिक संतुलन हेतु 2 मुखी रुद्राक्ष धारण करें',
        yantraEn: 'Chandra Yantra in North-West prayer area',
        yantraHi: 'वायव्य कोण में चंद्र शांति पूजा करें',
        charityEn: 'Donate clean drinking water, milk, or white rice on Mondays',
        charityHi: 'सोमवार को जल सेवा, दूध अथवा सफेद चावल का दान करें',
        observanceEn: 'Offer Jalabhisheka to Lord Shiva on Mondays and maintain regular sleep routine',
        observanceHi: 'सोमवार को भगवान शिव का जलाभिषेक करें और नियमित निद्रा व ध्यान का पालन करें',
      };

    case 'Jupiter':
    default:
      return {
        mantraEn: domain.id === 'childbirth'
          ? 'Santana Gopala Mantra & Brihaspati Beeja: "Om Graam Greem Groum Sah Gurave Namah" (108 times)'
          : 'Brihaspati Beeja Mantra: "Om Graam Greem Groum Sah Gurave Namah" (108 times daily)',
        mantraHi: domain.id === 'childbirth'
          ? 'संतान गोपाल स्तोत्र व गुरु मंत्र: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः" (नित्य 108 जप)'
          : 'बृहस्पति बीज मंत्र: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः" (प्रातः 108 जप)',
        gemstoneEn: 'Yellow Sapphire (Pukhraj) only when Jupiter rules benefic houses without severe affliction',
        gemstoneHi: 'पुखराज केवल शुभ भावेश गुरु की स्थिति में परामर्श से धारण करें',
        rudrakshaEn: '5-Mukhi Rudraksha worn in yellow thread',
        rudrakshaHi: '5 मुखी रुद्राक्ष पीले धागे में धारण करें',
        yantraEn: 'Sri Brihaspati Yantra in North-East',
        yantraHi: 'ईशान कोण में श्री गुरु यंत्र स्थापित करें',
        charityEn: 'Donate yellow chana dal, turmeric, bananas, or study books to students/temples on Thursdays',
        charityHi: 'गुरुवार को चने की दाल, हल्दी, पीले फल व विद्यार्थियों को पुस्तक दान करें',
        observanceEn: 'Observe Thursday gratitude, respect mentors/teachers, and recite Vishnu Stotra',
        observanceHi: 'गुरुवार को गुरुजनों का सम्मान करें व श्री विष्णु सहस्रनाम का पाठ करें',
      };
  }
}

function buildTransitChartForDate(natalChart: ChartData, targetDateIso: string): ChartData {
  try {
    return calculateChart(
      {
        ...natalChart.input,
        id: 'natal-oracle-transit-ref',
        name: 'Transit Reference',
        date: targetDateIso,
        time: '12:00:00',
      },
      natalChart.settings
    );
  } catch {
    return natalChart;
  }
}

function resolveDispositorChain(natalChart: ChartData, startPlanetId: NineGrahaId): {
  chainEn: string;
  chainHi: string;
  rootPlanet: SevenPlanetId;
} {
  const visited: string[] = [];
  let currentId: NineGrahaId = startPlanetId;
  let root: SevenPlanetId = SEVEN_FALLBACK(startPlanetId);

  for (let step = 0; step < 5; step++) {
    const body = natalChart.planets.find((p) => p.id === currentId);
    if (!body) break;
    const lord = SIGNS[body.signIndex].lord;
    root = lord;
    visited.push(`${currentId} (${body.signName} -> ${lord})`);
    if (lord === currentId) {
      break;
    }
    if (visited.some((v) => v.startsWith(`${lord} (`))) {
      break;
    }
    currentId = lord;
  }

  const visitedHi: string[] = [];
  currentId = startPlanetId;
  for (let step = 0; step < 5; step++) {
    const body = natalChart.planets.find((p) => p.id === currentId);
    if (!body) break;
    const lord = SIGNS[body.signIndex].lord;
    visitedHi.push(`${HINDI_PLANETS[currentId] || currentId} (${HINDI_SIGNS[body.signIndex]} -> ${HINDI_PLANETS[lord] || lord})`);
    if (lord === currentId || visitedHi.some((v) => v.startsWith(`${HINDI_PLANETS[lord] || lord} (`))) {
      break;
    }
    currentId = lord;
  }

  return {
    chainEn: visited.join(' ⇒ ') || startPlanetId,
    chainHi: visitedHi.join(' ⇒ ') || (HINDI_PLANETS[startPlanetId] || startPlanetId),
    rootPlanet: root,
  };
}

function SEVEN_FALLBACK(id: NineGrahaId): SevenPlanetId {
  if (id === 'Rahu') return 'Saturn';
  if (id === 'Ketu') return 'Mars';
  return id as SevenPlanetId;
}

function resolveDashaTriple(natalChart: ChartData, targetMs: number): {
  md?: DashaPeriod;
  ad?: DashaPeriod;
  pd?: DashaPeriod;
} {
  const path = findActiveDashaPath(natalChart.vimshottari, targetMs);
  if (path.length > 0) {
    return { md: path[0], ad: path[1], pd: path[2] };
  }
  const md = natalChart.vimshottari[0];
  const ad = md?.children?.[0];
  const pd = ad?.children?.[0];
  return { md, ad, pd };
}

const DOMAIN_KEYWORD_RULES: {
  id: DiagnosticDomainId;
  keywords: { term: string; weight: number }[];
}[] = [
  {
    id: 'childbirth',
    keywords: [
      { term: 'child', weight: 4 }, { term: 'children', weight: 4 }, { term: 'progeny', weight: 5 },
      { term: 'baby', weight: 4 }, { term: 'son', weight: 3 }, { term: 'daughter', weight: 3 },
      { term: 'pregnancy', weight: 5 }, { term: 'conceive', weight: 5 }, { term: 'ivf', weight: 5 },
      { term: 'fertility', weight: 4 }, { term: 'santan', weight: 5 }, { term: 'santaan', weight: 5 },
      { term: 'पुत्र', weight: 4 }, { term: 'संतान', weight: 5 }, { term: 'गर्भ', weight: 5 },
      { term: 'संतति', weight: 5 }, { term: 'बच्चा', weight: 4 }, { term: 'beeja', weight: 4 },
    ],
  },
  {
    id: 'marital_life',
    keywords: [
      { term: 'marital harmony', weight: 6 }, { term: 'married life', weight: 5 }, { term: 'spouse fight', weight: 5 },
      { term: 'divorce', weight: 6 }, { term: 'separation', weight: 5 }, { term: 'talaq', weight: 6 },
      { term: 'domestic peace', weight: 4 }, { term: 'husband', weight: 3 }, { term: 'wife', weight: 3 },
      { term: 'दांपत्य', weight: 6 }, { term: 'वैवाहिक', weight: 4 }, { term: 'तलाक', weight: 6 },
      { term: 'अलगाव', weight: 5 }, { term: 'पति', weight: 3 }, { term: 'पत्नी', weight: 3 },
    ],
  },
  {
    id: 'marriage',
    keywords: [
      { term: 'marriage', weight: 5 }, { term: 'marry', weight: 5 }, { term: 'wedding', weight: 5 },
      { term: 'spouse', weight: 4 }, { term: 'life partner', weight: 5 }, { term: 'shadi', weight: 5 },
      { term: 'shaadi', weight: 5 }, { term: 'love marriage', weight: 7 }, { term: 'arranged marriage', weight: 7 },
      { term: 'second marriage', weight: 7 }, { term: 'matchmaking', weight: 4 },
      { term: 'विवाह', weight: 5 }, { term: 'शादी', weight: 5 }, { term: 'जीवनसाथी', weight: 5 },
    ],
  },
  {
    id: 'parents',
    keywords: [
      { term: 'father', weight: 5 }, { term: 'mother', weight: 5 }, { term: 'parents', weight: 6 },
      { term: 'paternal', weight: 4 }, { term: 'maternal', weight: 4 }, { term: 'ancestral', weight: 4 },
      { term: 'माता', weight: 5 }, { term: 'पिता', weight: 5 }, { term: 'पैतृक', weight: 5 },
    ],
  },
  {
    id: 'in_laws',
    keywords: [
      { term: 'in-law', weight: 8 }, { term: 'in-laws', weight: 8 }, { term: 'inlaws', weight: 8 },
      { term: 'sasural', weight: 9 }, { term: 'saas', weight: 7 }, { term: 'sasur', weight: 7 },
      { term: 'mother-in-law', weight: 9 }, { term: 'father-in-law', weight: 9 },
      { term: 'sister-in-law', weight: 8 }, { term: 'brother-in-law', weight: 8 },
      { term: 'devar', weight: 7 }, { term: 'jeth', weight: 7 }, { term: 'nanad', weight: 7 },
      { term: 'bhabhi', weight: 6 }, { term: 'sala', weight: 5 }, { term: 'sali', weight: 5 },
      { term: 'ससुराल', weight: 9 }, { term: 'सास', weight: 7 }, { term: 'ससुर', weight: 7 },
      { term: 'ननद', weight: 7 }, { term: 'देवर', weight: 7 }, { term: 'जेठ', weight: 7 },
      { term: 'साला', weight: 6 }, { term: 'साली', weight: 6 },
    ],
  },
  {
    id: 'siblings',
    keywords: [
      { term: 'sibling', weight: 6 }, { term: 'brother', weight: 5 }, { term: 'sister', weight: 5 },
      { term: 'co-born', weight: 5 }, { term: 'bhai', weight: 4 }, { term: 'behen', weight: 4 },
      { term: 'भाई', weight: 5 }, { term: 'बहन', weight: 5 }, { term: 'सहोदर', weight: 6 },
    ],
  },
  {
    id: 'promotion',
    keywords: [
      { term: 'promotion', weight: 6 }, { term: 'increment', weight: 5 }, { term: 'hike', weight: 4 },
      { term: 'designation', weight: 5 }, { term: 'authority', weight: 4 }, { term: 'elevation', weight: 5 },
      { term: 'पदोन्नति', weight: 6 }, { term: 'तरक्की', weight: 5 }, { term: 'प्रमोशन', weight: 6 },
    ],
  },
  {
    id: 'partnership',
    keywords: [
      { term: 'partnership', weight: 6 }, { term: 'co-founder', weight: 6 }, { term: 'joint venture', weight: 6 },
      { term: 'contract', weight: 4 }, { term: 'agreement', weight: 4 },
      { term: 'साझेदारी', weight: 6 }, { term: 'अनुबंध', weight: 5 },
    ],
  },
  {
    id: 'profession',
    keywords: [
      { term: 'business', weight: 5 }, { term: 'startup', weight: 6 }, { term: 'enterprise', weight: 5 },
      { term: 'trade', weight: 4 }, { term: 'commerce', weight: 5 }, { term: 'shop', weight: 4 },
      { term: 'self-employed', weight: 6 }, { term: 'vyapar', weight: 5 },
      { term: 'व्यवसाय', weight: 6 }, { term: 'व्यापार', weight: 6 }, { term: 'उद्यम', weight: 5 },
    ],
  },
  {
    id: 'job',
    keywords: [
      { term: 'job', weight: 5 }, { term: 'employment', weight: 5 }, { term: 'career', weight: 4 },
      { term: 'government job', weight: 7 }, { term: 'sarkari', weight: 6 }, { term: 'naukri', weight: 6 },
      { term: 'service', weight: 3 }, { term: 'resign', weight: 4 }, { term: 'layoff', weight: 5 },
      { term: 'interview', weight: 5 }, { term: 'transfer', weight: 4 }, { term: 'upsc', weight: 5 },
      { term: 'नौकरी', weight: 6 }, { term: 'रोजगार', weight: 6 }, { term: 'सरकारी', weight: 5 }, { term: 'करियर', weight: 4 },
    ],
  },
  {
    id: 'debt',
    keywords: [
      { term: 'debt', weight: 6 }, { term: 'loan', weight: 6 }, { term: 'repay', weight: 5 },
      { term: 'emi', weight: 5 }, { term: 'liability', weight: 5 }, { term: 'liabilities', weight: 5 }, { term: 'karz', weight: 6 },
      { term: 'bankrupt', weight: 6 }, { term: 'ऋण', weight: 6 }, { term: 'कर्ज', weight: 6 },
    ],
  },
  {
    id: 'income',
    keywords: [
      { term: 'income', weight: 5 }, { term: 'wealth', weight: 5 }, { term: 'money', weight: 5 },
      { term: 'rich', weight: 4 }, { term: 'dhana', weight: 5 }, { term: 'salary', weight: 4 },
      { term: 'financial', weight: 4 }, { term: 'stock', weight: 5 }, { term: 'trading', weight: 5 },
      { term: 'profit', weight: 4 }, { term: 'paisa', weight: 5 }, { term: 'investment', weight: 4 },
      { term: 'धन', weight: 5 }, { term: 'आय', weight: 5 }, { term: 'कमाई', weight: 5 }, { term: 'पैसा', weight: 5 },
    ],
  },
  {
    id: 'property',
    keywords: [
      { term: 'property', weight: 6 }, { term: 'house', weight: 4 }, { term: 'home', weight: 4 },
      { term: 'real estate', weight: 6 }, { term: 'flat', weight: 6 }, { term: 'apartment', weight: 6 },
      { term: 'land', weight: 5 }, { term: 'plot', weight: 5 }, { term: 'vehicle', weight: 6 },
      { term: 'car', weight: 5 }, { term: 'makan', weight: 6 }, { term: 'ghar', weight: 4 },
      { term: 'भूमि', weight: 6 }, { term: 'भवन', weight: 6 }, { term: 'मकान', weight: 6 }, { term: 'वाहन', weight: 6 },
    ],
  },
  {
    id: 'litigation',
    keywords: [
      { term: 'litigation', weight: 6 }, { term: 'court', weight: 6 }, { term: 'case', weight: 4 },
      { term: 'lawsuit', weight: 6 }, { term: 'legal', weight: 5 }, { term: 'dispute', weight: 5 },
      { term: 'enemy', weight: 4 }, { term: 'mukadma', weight: 6 },
      { term: 'न्यायालय', weight: 6 }, { term: 'कोर्ट', weight: 6 }, { term: 'विवाद', weight: 5 }, { term: 'मुकदमा', weight: 6 },
    ],
  },
  {
    id: 'disease',
    keywords: [
      { term: 'disease', weight: 6 }, { term: 'illness', weight: 6 }, { term: 'chronic', weight: 5 },
      { term: 'surgery', weight: 6 }, { term: 'hospital', weight: 5 }, { term: 'diagnosis', weight: 4 },
      { term: 'cure', weight: 4 }, { term: 'bimari', weight: 6 }, { term: 'diabetes', weight: 5 },
      { term: 'रोग', weight: 6 }, { term: 'बीमारी', weight: 6 }, { term: 'सर्जरी', weight: 6 }, { term: 'इलाज', weight: 5 },
    ],
  },
  {
    id: 'health',
    keywords: [
      { term: 'health', weight: 5 }, { term: 'vitality', weight: 5 }, { term: 'stamina', weight: 5 },
      { term: 'immunity', weight: 5 }, { term: 'fitness', weight: 5 }, { term: 'longevity', weight: 5 },
      { term: 'स्वास्थ्य', weight: 5 }, { term: 'आरोग्य', weight: 6 }, { term: 'सेहत', weight: 5 },
    ],
  },
  {
    id: 'fear_anxiety',
    keywords: [
      { term: 'anxiety', weight: 6 }, { term: 'stress', weight: 5 }, { term: 'depression', weight: 6 },
      { term: 'fear', weight: 5 }, { term: 'sleep', weight: 4 }, { term: 'insomnia', weight: 6 },
      { term: 'mental', weight: 5 }, { term: 'tension', weight: 5 }, { term: 'emotional', weight: 4 },
      { term: 'मन', weight: 4 }, { term: 'तनाव', weight: 6 }, { term: 'चिंता', weight: 6 }, { term: 'मानसिक', weight: 6 },
    ],
  },
  {
    id: 'pets',
    keywords: [
      { term: 'pet', weight: 6 }, { term: 'dog', weight: 5 }, { term: 'cat', weight: 4 },
      { term: 'animal', weight: 5 }, { term: 'पशु', weight: 6 }, { term: 'पालतू', weight: 6 },
    ],
  },
  {
    id: 'theft',
    keywords: [
      { term: 'theft', weight: 6 }, { term: 'stolen', weight: 6 }, { term: 'robbery', weight: 6 },
      { term: 'fraud', weight: 5 }, { term: 'scam', weight: 5 }, { term: 'asset security', weight: 6 },
      { term: 'चोरी', weight: 6 }, { term: 'धोखा', weight: 5 }, { term: 'संपत्ति सुरक्षा', weight: 6 },
    ],
  },
  {
    id: 'missing_person',
    keywords: [
      { term: 'missing', weight: 6 }, { term: 'reunion', weight: 5 }, { term: 'homecoming', weight: 6 },
      { term: 'estranged', weight: 5 }, { term: 'separated', weight: 4 },
      { term: 'लापता', weight: 6 }, { term: 'प्रत्यागमन', weight: 6 }, { term: 'गृह वापसी', weight: 6 },
    ],
  },
  {
    id: 'evil_eye',
    keywords: [
      { term: 'evil eye', weight: 6 }, { term: 'negative energy', weight: 6 }, { term: 'nazar', weight: 6 },
      { term: 'kavach', weight: 5 }, { term: 'aura protection', weight: 6 },
      { term: 'नजर', weight: 5 }, { term: 'नकारात्मक', weight: 5 }, { term: 'कवच', weight: 6 },
    ],
  },
  {
    id: 'education',
    keywords: [
      { term: 'education', weight: 6 }, { term: 'study', weight: 5 }, { term: 'exam', weight: 6 },
      { term: 'degree', weight: 5 }, { term: 'college', weight: 5 }, { term: 'university', weight: 5 },
      { term: 'scholarship', weight: 6 }, { term: 'competitive', weight: 5 }, { term: 'padhai', weight: 6 },
      { term: 'शिक्षा', weight: 6 }, { term: 'विद्या', weight: 5 }, { term: 'परीक्षा', weight: 6 }, { term: 'पढ़ाई', weight: 6 },
    ],
  },
  {
    id: 'travel',
    keywords: [
      { term: 'abroad', weight: 5 }, { term: 'foreign', weight: 5 }, { term: 'visa', weight: 6 },
      { term: 'overseas', weight: 6 }, { term: 'relocate', weight: 5 }, { term: 'relocation', weight: 5 }, { term: 'migration', weight: 6 },
      { term: 'pr', weight: 4 }, { term: 'travel', weight: 5 }, { term: 'videsh', weight: 6 },
      { term: 'विदेश', weight: 6 }, { term: 'यात्रा', weight: 5 }, { term: 'स्थानांतरण', weight: 6 },
    ],
  },
  {
    id: 'spirituality',
    keywords: [
      { term: 'spiritual', weight: 6 }, { term: 'meditation', weight: 5 }, { term: 'sadhana', weight: 6 },
      { term: 'deeksha', weight: 6 }, { term: 'moksha', weight: 6 }, { term: 'devotion', weight: 5 },
      { term: 'अध्यात्म', weight: 6 }, { term: 'साधना', weight: 6 }, { term: 'दीक्षा', weight: 6 }, { term: 'उपासना', weight: 5 },
    ],
  },
];

const MICRO_TOPIC_RULES: {
  id: string;
  labelEn: string;
  labelHi: string;
  patterns: string[];
  focusHouses: number[];
  focusPlanets: NineGrahaId[];
}[] = [
  {
    id: 'government_service',
    labelEn: 'Government / Administrative Service',
    labelHi: 'सरकारी / प्रशासनिक सेवा',
    patterns: ['government', 'govt', 'sarkari', 'ias', 'ips', 'upsc', 'ssc', 'psc', 'civil service', 'सरकारी', 'प्रशासनिक'],
    focusHouses: [10, 9, 6, 11],
    focusPlanets: ['Sun', 'Mars', 'Jupiter', 'Saturn'],
  },
  {
    id: 'abroad_settlement',
    labelEn: 'Foreign Residence / Overseas Connection',
    labelHi: 'विदेश यात्रा / प्रवास संबंध',
    patterns: ['abroad', 'foreign', 'visa', 'overseas', 'videsh', 'immigrate', 'immigration', 'relocate', 'relocation', 'विदेश', 'प्रवास'],
    focusHouses: [12, 9, 3],
    focusPlanets: ['Rahu', 'Moon', 'Jupiter'],
  },
  {
    id: 'love_relationship',
    labelEn: 'Romantic / Love Marriage Link',
    labelHi: 'प्रेम / प्रणय विवाह योग',
    patterns: ['love', 'romance', 'girlfriend', 'boyfriend', 'partner', 'affair', 'prem', 'प्रेम', 'प्यार'],
    focusHouses: [5, 7, 11],
    focusPlanets: ['Venus', 'Mars', 'Moon', 'Rahu'],
  },
  {
    id: 'separation_divorce',
    labelEn: 'Separation / Second Marriage Scrutiny',
    labelHi: 'अलगाव / पुनर्विवाह परीक्षण',
    patterns: ['divorce', 'separation', 'talaq', 'second marriage', 'split', 'breakup', 'तलाक', 'दूसरा विवाह', 'अलगाव'],
    focusHouses: [7, 6, 8, 12],
    focusPlanets: ['Saturn', 'Rahu', 'Mars', 'Venus'],
  },
  {
    id: 'career_change_transfer',
    labelEn: 'Job Change / Switch / Transfer',
    labelHi: 'नौकरी परिवर्तन / स्थानांतरण',
    patterns: ['change job', 'switch', 'resign', 'transfer', 'layoff', 'new job', 'बदलाव', 'तबादला'],
    focusHouses: [10, 3, 8, 12],
    focusPlanets: ['Saturn', 'Rahu', 'Mercury'],
  },
  {
    id: 'speculation_wealth',
    labelEn: 'Trading / Investment / Sudden Gains',
    labelHi: 'निवेश / शेयर / आकस्मिक धन',
    patterns: ['stock', 'share', 'trading', 'crypto', 'lottery', 'invest', 'investment', 'speculate', 'speculation', 'शेयर', 'निवेश'],
    focusHouses: [5, 8, 11, 2],
    focusPlanets: ['Rahu', 'Mercury', 'Jupiter'],
  },
  {
    id: 'real_estate_vehicle',
    labelEn: 'Home / Land / Vehicle Acquisition',
    labelHi: 'भवन / भूमि / वाहन प्राप्ति',
    patterns: ['flat', 'house', 'home', 'land', 'plot', 'car', 'vehicle', 'property', 'makan', 'मकान', 'भूमि', 'वाहन'],
    focusHouses: [4, 11, 2],
    focusPlanets: ['Mars', 'Venus', 'Saturn'],
  },
  {
    id: 'exam_scholarship',
    labelEn: 'Competitive Exam / Academic Merit',
    labelHi: 'प्रतियोगी परीक्षा / उच्च अध्ययन',
    patterns: ['exam', 'test', 'neet', 'jee', 'phd', 'admission', 'scholarship', 'interview', 'परीक्षा', 'साक्षात्कार'],
    focusHouses: [5, 6, 9, 4],
    focusPlanets: ['Mercury', 'Jupiter', 'Sun'],
  },
  {
    id: 'surgery_recovery',
    labelEn: 'Medical Intervention / Chronic Recovery',
    labelHi: 'चिकित्सा / शल्य-चिकित्सा व स्वास्थ्य सुधार',
    patterns: ['surgery', 'operation', 'hospital', 'chronic', 'recover', 'treatment', 'सर्जरी', 'ऑपरेशन', 'इलाज'],
    focusHouses: [6, 8, 12, 1],
    focusPlanets: ['Mars', 'Saturn', 'Sun', 'Jupiter'],
  },
];

function uniqueNumbers(nums: number[]): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const n of nums) {
    if (n >= 1 && n <= 12 && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

function uniquePlanets(list: NineGrahaId[]): NineGrahaId[] {
  const seen = new Set<NineGrahaId>();
  const out: NineGrahaId[] = [];
  for (const p of list) {
    if (!seen.has(p)) {
      seen.add(p);
      out.push(p);
    }
  }
  return out;
}

function matchesKeywordTerm(normalizedText: string, term: string): boolean {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  if (/^[a-z0-9\s-]+$/.test(clean)) {
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(normalizedText);
  }
  return normalizedText.includes(clean);
}

/**
 * Classifies a natural-language question (English, Hindi Devanagari, or Hinglish)
 * into a primary natal domain, question intent polarity, micro-subtopics,
 * comparison mode, and explicit target year if mentioned.
 */
export function analyzeQuestionIntent(
  question: string,
  fallbackDomainId: DiagnosticDomainId,
  autoDetectDomain = true
): QuestionIntentAnalysis {
  const trimmed = (question || '').trim();
  const normalized = trimmed.toLowerCase();

  // 1. Score all 23 domains against question text
  let bestDomainId: DiagnosticDomainId = fallbackDomainId;
  let bestScore = 0;
  let bestMatched: string[] = [];

  for (const rule of DOMAIN_KEYWORD_RULES) {
    let score = 0;
    const hits: string[] = [];
    for (const kw of rule.keywords) {
      if (matchesKeywordTerm(normalized, kw.term)) {
        score += kw.weight;
        hits.push(kw.term);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomainId = rule.id;
      bestMatched = hits;
    }
  }

  const effectiveDomainId: DiagnosticDomainId =
    autoDetectDomain && bestScore >= 4 ? bestDomainId : fallbackDomainId;
  const effectiveDomain = DIAGNOSTIC_DOMAINS.find((d) => d.id === effectiveDomainId) || DIAGNOSTIC_DOMAINS[0];
  const wasDomainAutoSwitched = effectiveDomainId !== fallbackDomainId && bestScore >= 4;

  // 2. Detect Micro-Topics
  const detectedTopics: MicroTopicMatch[] = [];
  for (const topic of MICRO_TOPIC_RULES) {
    const matched = topic.patterns.filter((p) => matchesKeywordTerm(normalized, p));
    if (matched.length > 0) {
      detectedTopics.push({
        id: topic.id,
        labelEn: topic.labelEn,
        labelHi: topic.labelHi,
        focusHouses: topic.focusHouses,
        focusPlanets: topic.focusPlanets,
        matchedKeywords: matched,
      });
    }
  }

  // 3. Detect Comparison Mode & Question Polarity
  let comparisonMode: QuestionIntentAnalysis['comparisonMode'];
  if (
    /(job|service|नौकरी).*(vs|or|better|या).*(business|trade|profession|व्यापार|व्यवसाय)|(business|व्यापार).*(vs|or|better|या).*(job|service|नौकरी)/i.test(
      normalized
    )
  ) {
    comparisonMode = 'job_vs_business';
  } else if (
    /(love|प्रेम).*(vs|or|better|या).*(arrang|पारंपरिक)|(arrang|पारंपरिक).*(vs|or|better|या).*(love|प्रेम)/i.test(
      normalized
    )
  ) {
    comparisonMode = 'love_vs_arranged';
  } else if (
    /(abroad|foreign|विदेश).*(vs|or|better|या).*(home|india|homeland|देश|घर)|(home|देश).*(vs|or|better|या).*(abroad|foreign|विदेश)/i.test(
      normalized
    )
  ) {
    comparisonMode = 'foreign_vs_homeland';
  }

  let questionType: QuestionPolarity = 'general_audit';
  if (
    comparisonMode ||
    /\b(vs|versus|better|choose|prefer)\b|करूँ या|बेहतर|अथवा/i.test(normalized)
  ) {
    questionType = 'choice_comparison';
  } else if (
    /\b(when|kab|which year|which month|which dasha|how soon|timeline|date)\b|कब|किस वर्ष|किस साल|किस दशा|समय/i.test(
      normalized
    )
  ) {
    questionType = 'timing';
  } else if (
    /\b(why|delay|late|problem|issue|obstacle|fail|struggle|block|kyon|kyu|ruka|badha|dikkat)\b|क्यों|विलंब|रुकावट|बाधा|समस्या|दिक्कत|परेशानी/i.test(
      normalized
    )
  ) {
    questionType = 'obstacle_cause';
  } else if (
    /\b(remedy|remedies|upay|upaay|mantra|gemstone|ratna|puja|should i wear)\b|उपाय|रत्न|मंत्र|शांति|क्या करूं/i.test(
      normalized
    )
  ) {
    questionType = 'remedy_action';
  } else if (
    /\b(will i|will my|is there|chance|chances|possible|yoga|can i|milega|hoga|banega)\b|क्या|योग है|मिलेगा|होगा|संभावना/i.test(
      normalized
    )
  ) {
    questionType = 'promise_possibility';
  }

  const yearMatch = normalized.match(/\b(20[2-4][0-9])\b/);
  const mentionedYear = yearMatch ? Number(yearMatch[1]) : undefined;

  const polarityLabels: Record<QuestionPolarity, { en: string; hi: string }> = {
    timing: { en: 'Timing & Dasha Activation Inquiry', hi: 'समय निर्धारण एवं दशा-गोचर जिज्ञासा' },
    obstacle_cause: { en: 'Obstacle, Delay & Root-Cause Audit', hi: 'बाधा, विलंब व मूल कारण विश्लेषण' },
    choice_comparison: { en: 'Comparative Decision Analysis', hi: 'तुलनात्मक निर्णय विश्लेषण' },
    remedy_action: { en: 'Remedial & Planetary Balance Inquiry', hi: 'वैदिक उपाय एवं ग्रह शांति जिज्ञासा' },
    promise_possibility: { en: 'Natal Promise & Fruition Check', hi: 'कुंडली योग व फल-सिद्धि परीक्षण' },
    general_audit: { en: 'Comprehensive Natal Domain Synthesis', hi: 'समेकित जन्म कुंडली फलित विश्लेषण' },
  };

  const extraHouses = detectedTopics.flatMap((t) => t.focusHouses);
  const effectiveHouses = uniqueNumbers([
    effectiveDomain.primaryHouse,
    ...extraHouses,
    ...effectiveDomain.secondaryHouses,
  ]).slice(0, 4);

  const extraKarakas = detectedTopics.flatMap((t) => t.focusPlanets);
  const effectiveKarakas = uniquePlanets([
    ...effectiveDomain.primaryKarakas,
    ...extraKarakas,
  ]).slice(0, 5);

  const topicLabelsEn = detectedTopics.map((t) => t.labelEn).join(', ');
  const topicLabelsHi = detectedTopics.map((t) => t.labelHi).join(', ');

  const understandingSummaryEn = `Identified "${effectiveDomain.labelEn}" as a ${polarityLabels[questionType].en}${
    detectedTopics.length ? ` with micro-focus on ${topicLabelsEn}` : ''
  }${mentionedYear ? ` (checking ${mentionedYear})` : ''}. Examining H${effectiveHouses.join(', H')} & ${effectiveKarakas.join(', ')}.`;

  const understandingSummaryHi = `प्रश्न की प्रकृति "${polarityLabels[questionType].hi}" और मुख्य क्षेत्र "${effectiveDomain.labelHi}" के रूप में पहचानी गई${
    detectedTopics.length ? ` (सूक्ष्म विषय: ${topicLabelsHi})` : ''
  }${mentionedYear ? ` (वर्ष ${mentionedYear} का विशेष परीक्षण)` : ''}। भाव ${effectiveHouses.join(', ')} व कारक ${effectiveKarakas
    .map((k) => HINDI_PLANETS[k] || k)
    .join(', ')} का सूक्ष्म विश्लेषण किया गया।`;

  return {
    rawQuestion: trimmed,
    detectedDomainId: effectiveDomainId,
    wasDomainAutoSwitched,
    confidence: bestScore >= 6 ? 'high' : bestScore >= 4 ? 'medium' : 'manual',
    matchedKeywords: uniqueStrings(bestMatched),
    questionType,
    questionTypeLabelEn: polarityLabels[questionType].en,
    questionTypeLabelHi: polarityLabels[questionType].hi,
    detectedTopics,
    mentionedYear,
    effectiveHouses,
    effectiveKarakas,
    comparisonMode,
    understandingSummaryEn,
    understandingSummaryHi,
  };
}

function uniqueStrings(arr: string[]): string[] {
  return Array.from(new Set(arr));
}

function computeBaladiAvastha(signIndex: number, degreeInSign: number): { en: string; hi: string } {
  const isOdd = signIndex % 2 === 0;
  const band = Math.min(4, Math.max(0, Math.floor(degreeInSign / 6)));
  const idx = isOdd ? band : 4 - band;
  const labels = [
    { en: 'Bala (Infant · 25%)', hi: 'बालावस्था (25%)' },
    { en: 'Kumara (Adolescent · 50%)', hi: 'कुमारावस्था (50%)' },
    { en: 'Yuva (Youth/Prime · 100%)', hi: 'युवावस्था (100% पूर्ण बल)' },
    { en: 'Vriddha (Aged · Low)', hi: 'वृद्धावस्था (न्यून)' },
    { en: 'Mrita (Dormant · Minimal)', hi: 'मृतावस्था (सुप्त)' },
  ];
  return labels[idx];
}

function buildMicroHouseAudits(natalChart: ChartData, houses: number[]): MicroHouseAuditItem[] {
  const ascIdx = natalChart.ascendant.signIndex;
  const benefics = new Set<NineGrahaId>(['Jupiter', 'Venus', 'Mercury', 'Moon']);
  const malefics = new Set<NineGrahaId>(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

  return houses.map((h) => {
    const signIdx = (ascIdx + h - 1) % 12;
    const lordId = SIGNS[signIdx].lord;
    const lordBody = natalChart.planets.find((p) => p.id === lordId);
    const sav = natalChart.ashtakavarga?.sarva?.[signIdx] ?? 28;
    const occupantsRaw = natalChart.planets.filter((p) => p.houseNumber === h);
    const aspects = getPlanetaryAspectsOnHouse(natalChart, h);

    const prevHouse = ((h - 2 + 12) % 12) + 1;
    const nextHouse = (h % 12) + 1;
    const flankingBodies = natalChart.planets.filter(
      (p) => p.houseNumber === prevHouse || p.houseNumber === nextHouse
    );
    const hasFlankMalefic =
      natalChart.planets.some((p) => p.houseNumber === prevHouse && malefics.has(p.id as NineGrahaId)) &&
      natalChart.planets.some((p) => p.houseNumber === nextHouse && malefics.has(p.id as NineGrahaId));
    const hasFlankBenefic =
      natalChart.planets.some((p) => p.houseNumber === prevHouse && benefics.has(p.id as NineGrahaId)) &&
      natalChart.planets.some((p) => p.houseNumber === nextHouse && benefics.has(p.id as NineGrahaId));

    const kartariEn = hasFlankMalefic
      ? 'Papakartari (Hemmed by Malefics)'
      : hasFlankBenefic
        ? 'Shubhakartari (Hemmed by Benefics)'
        : flankingBodies.length > 0
          ? 'Mixed Adjacent Framing'
          : 'Open Flanking Houses';
    const kartariHi = hasFlankMalefic
      ? 'पापकर्तरी (दोनों ओर क्रूर ग्रह)'
      : hasFlankBenefic
        ? 'शुभकर्तरी (दोनों ओर शुभ ग्रह)'
        : flankingBodies.length > 0
          ? 'मिश्रित पार्श्व स्थिति'
          : 'मुक्त पार्श्व भाव';

    const occupants = occupantsRaw.map((p) => {
      const flags: string[] = [];
      if (p.isCombust) flags.push('Combust');
      if (p.isRetrograde) flags.push('Retrograde');
      if (p.isVargottama) flags.push('Vargottama');
      return {
        id: p.id as NineGrahaId,
        nameHi: HINDI_PLANETS[p.id] || p.id,
        deg: Number(p.degreeInSign.toFixed(2)),
        nakshatra: p.nakshatraName,
        pada: p.pada,
        dignity: p.dignity,
        flags,
      };
    });

    const lordHouse = lordBody?.houseNumber ?? h;
    const lordDignity = lordBody?.dignity ?? 'Neutral';
    const lordSignName = lordBody?.signName ?? SIGNS[signIdx].name;
    const beneficAspCount = aspects.filter((a) => !a.isMalefic).length;
    const maleficAspCount = aspects.filter((a) => a.isMalefic).length;

    const houseVerdictEn = `SAV ${sav} bindus · Lord ${lordId} in H${lordHouse} (${lordDignity}) · ${occupants.length} occupant(s) · ${beneficAspCount} benefic / ${maleficAspCount} malefic Drishti.`;
    const houseVerdictHi = `SAV ${sav} बिंदु · भावेश ${HINDI_PLANETS[lordId]} भाव ${lordHouse} (${lordDignity}) में · ${occupants.length} स्थित ग्रह · ${beneficAspCount} शुभ / ${maleficAspCount} क्रूर दृष्टियां।`;

    return {
      houseNumber: h,
      signIndex: signIdx,
      signName: SIGNS[signIdx].name,
      signHi: HINDI_SIGNS[signIdx],
      lordId,
      lordNameHi: HINDI_PLANETS[lordId] || lordId,
      lordHouse,
      lordSignName,
      lordDignity,
      savBindus: sav,
      kartariEn,
      kartariHi,
      occupants,
      aspectsOnHouse: aspects.map((a) => ({
        id: a.id,
        nameHi: a.nameHi,
        fromHouse: a.fromHouse,
        aspectType: a.aspectType,
        isMalefic: a.isMalefic,
      })),
      houseVerdictEn,
      houseVerdictHi,
    };
  });
}

function buildMicroGrahaAudits(
  natalChart: ChartData,
  grahaIds: NineGrahaId[],
  domain: DomainMeta,
  primaryLordId: SevenPlanetId,
  mdLord: NineGrahaId,
  adLord: NineGrahaId
): MicroGrahaAuditItem[] {
  const ascIdx = natalChart.ascendant.signIndex;
  const d9 = natalChart.divisionalCharts.D9;
  const domVarga = natalChart.divisionalCharts[domain.vargaId] ?? d9;
  const badhakaId = computeBadhakaAndFunctionalDoshas(natalChart, primaryLordId).badhaka.badhakaLord;

  return grahaIds
    .map((id): MicroGrahaAuditItem | null => {
      const p = natalChart.planets.find((pl) => pl.id === id);
      if (!p) return null;

      const tagsEn: string[] = [];
      const tagsHi: string[] = [];
      if (id === primaryLordId) {
        tagsEn.push(`H${domain.primaryHouse} Lord`);
        tagsHi.push(`भाव ${domain.primaryHouse} स्वामी`);
      }
      if (domain.primaryKarakas.includes(id)) {
        tagsEn.push('Domain Karaka');
        tagsHi.push('मुख्य कारक');
      }
      if (id === mdLord) {
        tagsEn.push('Active MD');
        tagsHi.push('महादशा स्वामी');
      }
      if (id === adLord) {
        tagsEn.push('Active AD');
        tagsHi.push('अंतर्दशा स्वामी');
      }
      if (tagsEn.length === 0) {
        tagsEn.push('Question Significator');
        tagsHi.push('प्रश्न-विशिष्ट ग्रह');
      }

      const avastha = computeBaladiAvastha(p.signIndex, p.degreeInSign);
      const isSeven = !['Rahu', 'Ketu'].includes(id);
      const funcRole = isSeven ? getFunctionalLordship(id as SevenPlanetId, ascIdx) : null;
      const shadRow = isSeven ? natalChart.shadbala.find((s) => s.planet === id) : undefined;
      const vimsh = natalChart.vimshopakaShodash?.[id] ?? null;
      const d9P = d9.placements.find((pl) => pl.id === id);
      const vargaP = domVarga.placements.find((pl) => pl.id === id);
      const disp = resolveDispositorChain(natalChart, id);

      const yutiPartners = natalChart.planets.filter((other) => other.id !== id && other.signIndex === p.signIndex);
      const tightYutiNotesEn: string[] = [];
      const tightYutiNotesHi: string[] = [];
      for (const y of yutiPartners) {
        const orb = Math.abs(y.degreeInSign - p.degreeInSign);
        const tightness = orb <= 3 ? 'Tight Conjunction' : orb <= 8 ? 'Moderate Yuti' : 'Sign Co-tenancy';
        const tightnessHi = orb <= 3 ? 'घनिष्ठ युति' : orb <= 8 ? 'मध्यम युति' : 'राशि सह-स्थिति';
        tightYutiNotesEn.push(`${tightness} with ${y.id} (${orb.toFixed(2)}° orb)`);
        tightYutiNotesHi.push(`${HINDI_PLANETS[y.id] || y.id} से ${tightnessHi} (${orb.toFixed(2)}° अंतर)`);
      }

      const flags: string[] = [];
      if (p.isCombust) flags.push('Combust');
      if (p.isRetrograde) flags.push('Retrograde');
      if (p.isVargottama) flags.push('Vargottama');
      if (id === badhakaId) flags.push('Badhaka');
      if (p.charaKaraka) flags.push(p.charaKaraka);

      return {
        id,
        nameHi: HINDI_PLANETS[id] || id,
        roleTagEn: tagsEn.join(' · '),
        roleTagHi: tagsHi.join(' · '),
        d1House: p.houseNumber,
        d1SignName: p.signName,
        d1SignHi: HINDI_SIGNS[p.signIndex],
        degree: Number(p.degreeInSign.toFixed(2)),
        nakshatra: p.nakshatraName,
        pada: p.pada,
        dignity: p.dignity,
        avasthaEn: avastha.en,
        avasthaHi: avastha.hi,
        functionalRoleEn: funcRole?.rolesEn.join(', ') || (id === 'Rahu' || id === 'Ketu' ? 'Nodal Karmic Amplifier' : 'General'),
        functionalRoleHi: funcRole?.rolesHi.join(', ') || (id === 'Rahu' || id === 'Ketu' ? 'छाया ग्रह प्रभाव' : 'सामान्य'),
        shadbalaRupas: shadRow ? Number(shadRow.totalRupas.toFixed(2)) : null,
        shadbalaRatio: shadRow ? Number(shadRow.ratio.toFixed(2)) : null,
        vimshopaka: vimsh !== null ? Number(vimsh.toFixed(1)) : null,
        d9SignName: d9P?.signName || '-',
        d9Dignity: d9P?.dignity || '-',
        domainVargaSignName: vargaP?.signName || '-',
        rootDispositor: disp.rootPlanet,
        tightYutiNotesEn,
        tightYutiNotesHi,
        flags,
      };
    })
    .filter((x): x is MicroGrahaAuditItem => x !== null);
}

function scanUpcomingDashaWindows(
  natalChart: ChartData,
  targetUtcMs: number,
  offsetMin: number,
  effectiveHouses: number[],
  effectiveKarakas: NineGrahaId[],
  primaryLordId: SevenPlanetId,
  mentionedYear?: number
): UpcomingDashaWindow[] {
  const houseSet = new Set(effectiveHouses);
  const yearStartMs = mentionedYear ? Date.UTC(mentionedYear, 0, 1) : targetUtcMs - 86_400_000;
  const windowEndMs = mentionedYear
    ? Date.UTC(mentionedYear + 2, 11, 31)
    : targetUtcMs + 8 * 365.25 * 86_400_000;

  const candidates: UpcomingDashaWindow[] = [];

  for (const md of natalChart.vimshottari) {
    if (md.endMs < yearStartMs || md.startMs > windowEndMs) continue;
    const mdLord = md.lord as NineGrahaId;
    const mdBody = natalChart.planets.find((p) => p.id === mdLord);

    for (const ad of md.children || []) {
      if (ad.endMs < yearStartMs || ad.startMs > windowEndMs) continue;
      const adLord = ad.lord as NineGrahaId;
      const adBody = natalChart.planets.find((p) => p.id === adLord);
      const isActive = targetUtcMs >= ad.startMs && targetUtcMs < ad.endMs;

      let score = 0;
      const reasonsEn: string[] = [];
      const reasonsHi: string[] = [];

      if (adLord === primaryLordId || mdLord === primaryLordId) {
        score += 3;
        reasonsEn.push(`Involves primary lord ${primaryLordId}`);
        reasonsHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} की प्रत्यक्ष भागीदारी`);
      }
      if (adBody && houseSet.has(adBody.houseNumber)) {
        score += 3;
        reasonsEn.push(`${adLord} occupies H${adBody.houseNumber}`);
        reasonsHi.push(`${HINDI_PLANETS[adLord]} भाव ${adBody.houseNumber} में स्थित`);
      }
      if (mdBody && houseSet.has(mdBody.houseNumber)) {
        score += 2;
        reasonsEn.push(`MD ${mdLord} anchors H${mdBody.houseNumber}`);
        reasonsHi.push(`महादशा स्वामी ${HINDI_PLANETS[mdLord]} भाव ${mdBody.houseNumber} में`);
      }
      if (effectiveKarakas.includes(adLord) || effectiveKarakas.includes(mdLord)) {
        score += 2;
        reasonsEn.push('Activates key domain Karaka');
        reasonsHi.push('मुख्य कारक ग्रह सक्रिय');
      }

      const axis =
        mdBody && adBody
          ? computeDashaBhuktiMutualAxis(mdBody.houseNumber, adBody.houseNumber, mdLord, adLord)
          : null;
      if (axis?.isAuspicious) {
        score += 1;
        reasonsEn.push(`${axis.axisType} mutual axis`);
        reasonsHi.push(`${axis.axisType} शुभ दशा संबंध`);
      } else if (axis) {
        score -= 1;
      }

      const spanDmy = `${formatDateDmy(formatEpochMsToLocalIso(ad.startMs, offsetMin))} – ${formatDateDmy(formatEpochMsToLocalIso(ad.endMs, offsetMin))}`;
      candidates.push({
        mdLord,
        adLord,
        spanDmy,
        isActive,
        alignmentScore: score,
        reasonEn: reasonsEn.join(' · ') || `Transitional ${mdLord}/${adLord} period`,
        reasonHi: reasonsHi.join(' · ') || `${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} सामान्य संक्रांतिकालीन अवधि`,
      });
    }
  }

  const activeItem = candidates.find((c) => c.isActive);
  const topFuture = candidates
    .filter((c) => !c.isActive)
    .sort((a, b) => b.alignmentScore - a.alignmentScore)
    .slice(0, 4);

  return activeItem ? [activeItem, ...topFuture] : topFuture.slice(0, 4);
}

function buildComparativeAnalysis(
  natalChart: ChartData,
  mode: NonNullable<QuestionIntentAnalysis['comparisonMode']>
): ComparativeBranchAnalysis {
  const ascIdx = natalChart.ascendant.signIndex;
  const lordOf = (h: number) => SIGNS[(ascIdx + h - 1) % 12].lord;
  const planet = (id: NineGrahaId) => natalChart.planets.find((p) => p.id === id);
  const shadbalaOf = (id: SevenPlanetId) => natalChart.shadbala.find((s) => s.planet === id)?.ratio ?? 1;

  if (mode === 'job_vs_business') {
    const l6 = lordOf(6);
    const l7 = lordOf(7);
    const l10 = lordOf(10);
    const sat = planet('Saturn');
    const mer = planet('Mercury');
    const h6Occ = natalChart.planets.filter((p) => p.houseNumber === 6).length;
    const h7Occ = natalChart.planets.filter((p) => p.houseNumber === 7).length;
    const jobScore =
      (shadbalaOf(l6) >= 1 ? 1 : 0) +
      (shadbalaOf('Saturn') >= 1 ? 1 : 0) +
      (shadbalaOf(l10) >= 1 ? 1 : 0) +
      (sat && [6, 10, 11].includes(sat.houseNumber) ? 1 : 0) +
      (h6Occ > 0 ? 1 : 0);
    const bizScore =
      (shadbalaOf(l7) >= 1 ? 1 : 0) +
      (shadbalaOf('Mercury') >= 1 ? 1 : 0) +
      (mer && [1, 7, 10, 11].includes(mer.houseNumber) ? 1 : 0) +
      (h7Occ > 0 ? 1 : 0) +
      (shadbalaOf(lordOf(11)) >= 1 ? 1 : 0);

    const jobBetter = jobScore >= bizScore;
    return {
      titleEn: 'Comparative Path Analysis: Service / Job vs Independent Business',
      titleHi: 'तुलनात्मक निर्णय: नौकरी (सेवा) बनाम स्वतंत्र व्यवसाय',
      optionA: {
        labelEn: 'Job / Structured Employment (H6, H10, Saturn, Sun)',
        labelHi: 'नौकरी व सेवा कार्य (षष्ठ-दशम भाव, शनि व सूर्य)',
        strengthSignals: jobScore,
        evidenceEn: [
          `6th Lord ${l6} (Shadbala ${shadbalaOf(l6).toFixed(2)}x); Saturn in H${sat?.houseNumber ?? '-'} (${sat?.dignity ?? '-'})`,
          `10th Lord ${l10} (${shadbalaOf(l10).toFixed(2)}x) anchors institutional service continuity.`,
        ],
        evidenceHi: [
          `षष्ठेश ${HINDI_PLANETS[l6]} (षड्बल अनुपात ${shadbalaOf(l6).toFixed(2)}x); शनि भाव ${sat?.houseNumber ?? '-'} में (${sat?.dignity ?? '-'})।`,
          `दशमेश ${HINDI_PLANETS[l10]} सेवा व पद स्थायित्व का मूल्यांकन करते हैं।`,
        ],
      },
      optionB: {
        labelEn: 'Independent Business / Trade (H7, H10, H11, Mercury)',
        labelHi: 'स्वतंत्र व्यापार / उद्यम (सप्तम-दशम-एकादश, बुध)',
        strengthSignals: bizScore,
        evidenceEn: [
          `7th Lord ${l7} (Shadbala ${shadbalaOf(l7).toFixed(2)}x); Mercury in H${mer?.houseNumber ?? '-'} (${mer?.dignity ?? '-'})`,
          `11th Lord ${lordOf(11)} (${shadbalaOf(lordOf(11)).toFixed(2)}x) measures commercial gains.`,
        ],
        evidenceHi: [
          `सप्तमेश ${HINDI_PLANETS[l7]} (षड्बल ${shadbalaOf(l7).toFixed(2)}x); बुध भाव ${mer?.houseNumber ?? '-'} में (${mer?.dignity ?? '-'})।`,
          `एकादशेश ${HINDI_PLANETS[lordOf(11)]} व्यापारिक लाभ क्षमता को दर्शाते हैं।`,
        ],
      },
      verdictEn: jobBetter
        ? `Natal weighting favors Structured Service / Employment (${jobScore} vs ${bizScore} signals) due to stronger H6/Saturn/H10 institutional grounding.`
        : `Natal weighting favors Independent Business / Enterprise (${bizScore} vs ${jobScore} signals) backed by stronger H7/Mercury/H11 commercial links.`,
      verdictHi: jobBetter
        ? `कुंडली तुलना में नौकरी / संगठित सेवा (${jobScore} बनाम ${bizScore} संकेत) अधिक सशक्त दिखती है।`
        : `कुंडली तुलना में स्वतंत्र व्यवसाय / व्यापार (${bizScore} बनाम ${jobScore} संकेत) अधिक अनुकूल दिखता है।`,
    };
  }

  if (mode === 'love_vs_arranged') {
    const l5 = lordOf(5);
    const l7 = lordOf(7);
    const l9 = lordOf(9);
    const p5 = planet(l5);
    const p7 = planet(l7);
    const ven = planet('Venus');
    const rahu = planet('Rahu');
    const loveLink =
      p5?.houseNumber === 7 ||
      p7?.houseNumber === 5 ||
      p5?.signIndex === p7?.signIndex ||
      (ven && [5, 7, 11].includes(ven.houseNumber)) ||
      (rahu && [5, 7].includes(rahu.houseNumber));

    const loveScore =
      (p5?.houseNumber === 7 || p7?.houseNumber === 5 ? 2 : 0) +
      (p5?.signIndex === p7?.signIndex ? 2 : 0) +
      (ven && [5, 7, 11].includes(ven.houseNumber) ? 1 : 0) +
      (rahu && [5, 7].includes(rahu.houseNumber) ? 1 : 0);
    const arrScore =
      (shadbalaOf(l9) >= 1 ? 1 : 0) +
      (shadbalaOf('Jupiter') >= 1 ? 1 : 0) +
      (shadbalaOf(l7) >= 1 ? 1 : 0) +
      (!loveLink ? 2 : 1);

    return {
      titleEn: 'Comparative Path Analysis: Love / Self-Chosen vs Arranged Alliance',
      titleHi: 'तुलनात्मक निर्णय: प्रेम विवाह बनाम पारिवारिक (Arranged) विवाह',
      optionA: {
        labelEn: 'Love / Self-Chosen Alliance (H5-H7 Link, Venus, Rahu)',
        labelHi: 'प्रेम / स्व-चयित विवाह (पंचम-सप्तम संबंध, शुक्र व राहु)',
        strengthSignals: loveScore,
        evidenceEn: [
          `5th Lord ${l5} in H${p5?.houseNumber ?? '-'}; 7th Lord ${l7} in H${p7?.houseNumber ?? '-'}. Venus in H${ven?.houseNumber ?? '-'}.`,
        ],
        evidenceHi: [
          `पंचमेश ${HINDI_PLANETS[l5]} भाव ${p5?.houseNumber ?? '-'} में; सप्तमेश ${HINDI_PLANETS[l7]} भाव ${p7?.houseNumber ?? '-'} में व शुक्र भाव ${ven?.houseNumber ?? '-'} में।`,
        ],
      },
      optionB: {
        labelEn: 'Traditional / Family-Guided Marriage (H7, H9, H2, Jupiter)',
        labelHi: 'पारिवारिक सहमति / परंपरागत विवाह (नवम-द्वितीय-सप्तम, गुरु)',
        strengthSignals: arrScore,
        evidenceEn: [
          `9th Lord ${l9} (${shadbalaOf(l9).toFixed(2)}x) & Jupiter (${shadbalaOf('Jupiter').toFixed(2)}x) anchor traditional family sanction.`,
        ],
        evidenceHi: [
          `नवमेश ${HINDI_PLANETS[l9]} एवं गुरु (षड्बल ${shadbalaOf('Jupiter').toFixed(2)}x) पारिवारिक सहमति व परंपरागत संयोग दर्शाते हैं।`,
        ],
      },
      verdictEn:
        loveScore >= arrScore
          ? `Noticeable H5–H7 / Venus-Rahu romantic bond (${loveScore} vs ${arrScore} signals) points toward self-chosen or love-cum-arranged marriage.`
          : `Stronger Dharma/Family indicators (${arrScore} vs ${loveScore} signals) suggest family-guided or mutually approved alliance fits smoothly.`,
      verdictHi:
        loveScore >= arrScore
          ? `पंचम-सप्तम व शुक्र-राहु संबंध (${loveScore} बनाम ${arrScore} संकेत) प्रेम या स्व-चयित विवाह के प्रबल योग दिखाते हैं।`
          : `नवम-गुरु पारिवारिक संकेत (${arrScore} बनाम ${loveScore} संकेत) पारिवारिक सहमति से विवाह को अधिक सहज बताते हैं।`,
    };
  }

  // foreign_vs_homeland
  const l4 = lordOf(4);
  const l9 = lordOf(9);
  const l12 = lordOf(12);
  const rahu = planet('Rahu');
  const h12Occ = natalChart.planets.filter((p) => p.houseNumber === 12).length;
  const h4Occ = natalChart.planets.filter((p) => p.houseNumber === 4).length;
  const foreignScore =
    (h12Occ > 0 ? 2 : 0) +
    (rahu && [4, 9, 12].includes(rahu.houseNumber) ? 2 : 0) +
    (shadbalaOf(l12) >= 1 ? 1 : 0) +
    (shadbalaOf(l9) >= 1 ? 1 : 0);
  const homeScore =
    (h4Occ > 0 ? 1 : 0) +
    (shadbalaOf(l4) >= 1 ? 2 : 0) +
    (natalChart.planets.find((p) => p.id === l4)?.houseNumber === 4 ? 2 : 0);

  return {
    titleEn: 'Comparative Path Analysis: Foreign Relocation vs Homeland Stability',
    titleHi: 'तुलनात्मक निर्णय: विदेश प्रवास बनाम स्वदेश स्थिरता',
    optionA: {
      labelEn: 'Foreign Relocation / Overseas (H9, H12, Rahu)',
      labelHi: 'विदेश गमन / प्रवास (नवम-द्वादश भाव व राहु)',
      strengthSignals: foreignScore,
      evidenceEn: [`H12 occupants: ${h12Occ}; 12th Lord ${l12} (${shadbalaOf(l12).toFixed(2)}x); Rahu in H${rahu?.houseNumber ?? '-'}.`],
      evidenceHi: [`द्वादश भाव में ${h12Occ} ग्रह; द्वादशेश ${HINDI_PLANETS[l12]} व राहु भाव ${rahu?.houseNumber ?? '-'} में।`],
    },
    optionB: {
      labelEn: 'Homeland & Roots Stability (H4, H4 Lord, Domestic Comfort)',
      labelHi: 'स्वदेश व गृह-भूमि स्थिरता (चतुर्थ भाव व चतुर्थेश)',
      strengthSignals: homeScore,
      evidenceEn: [`4th Lord ${l4} in H${planet(l4)?.houseNumber ?? '-'} (${shadbalaOf(l4).toFixed(2)}x); H4 occupants: ${h4Occ}.`],
      evidenceHi: [`चतुर्थेश ${HINDI_PLANETS[l4]} भाव ${planet(l4)?.houseNumber ?? '-'} में; चतुर्थ भाव में ${h4Occ} ग्रह।`],
    },
    verdictEn:
      foreignScore > homeScore
        ? `Foreign settlement indicators outweigh static H4 roots (${foreignScore} vs ${homeScore}).`
        : `Homeland H4 stability anchors well (${homeScore} vs ${foreignScore}); overseas visits remain cyclical unless active H12/Rahu Dasha triggers.`,
    verdictHi:
      foreignScore > homeScore
        ? `विदेश/प्रवास योग स्वदेश स्थिरता से अधिक प्रबल हैं (${foreignScore} बनाम ${homeScore})।`
        : `स्वदेश व चतुर्थ भाव की स्थिरता अधिक सशक्त है (${homeScore} बनाम ${foreignScore})।`,
  };
}

/**
 * Pure Natal Chart Integrated Oracle:
 * Computes question-intent classification + micro-level 14-pillar birth-chart synthesis
 * solely from natalChart + targetDateIso Gochar.
 */
export function evaluateNatalIntegratedOracle(
  natalChart: ChartData,
  domainId: DiagnosticDomainId,
  userQuestion: string,
  targetDateIso?: string,
  explicitTransitChart?: ChartData,
  options?: { autoDetectDomain?: boolean }
): NatalIntegratedDiagnosisResult {
  const autoDetect = options?.autoDetectDomain ?? true;
  const questionIntent = analyzeQuestionIntent(userQuestion, domainId, autoDetect);
  const domain =
    DIAGNOSTIC_DOMAINS.find((d) => d.id === questionIntent.detectedDomainId) || DIAGNOSTIC_DOMAINS[0];

  const resolvedDateIso =
    targetDateIso && /^\d{4}-\d{2}-\d{2}$/.test(targetDateIso)
      ? targetDateIso
      : getLocalTodayIso(natalChart.input.timezone);
  const targetDateDmy = formatDateDmy(resolvedDateIso);
  const auditLogs: string[] = [];

  // Target UTC epoch at noon in native's timezone offset for transit + Dasha lookup
  const [yy, mm, dd] = resolvedDateIso.split('-').map(Number);
  const offsetMin = natalChart.offsetMinutesUsed ?? 330;
  const targetUtcMs = Date.UTC(yy, mm - 1, dd, 12, 0, 0) - offsetMin * 60_000;

  const transitChart = explicitTransitChart ?? buildTransitChartForDate(natalChart, resolvedDateIso);

  auditLogs.push(
    `[Question Intent]: Type=${questionIntent.questionTypeLabelEn}; Effective Domain=${domain.labelEn}${
      questionIntent.wasDomainAutoSwitched ? ' (Auto-Identified from Question)' : ''
    }; Topics=${questionIntent.detectedTopics.map((t) => t.id).join(', ') || 'Domain Core'}`
  );

  // 1. D1 Primary House & Bhavesha
  const natalAsc = natalChart.ascendant;
  const targetSignIdx = (natalAsc.signIndex + domain.primaryHouse - 1) % 12;
  const primaryLordId = SIGNS[targetSignIdx].lord;
  const primaryLordPlanet = natalChart.planets.find((p) => p.id === primaryLordId);
  const primaryLordHouse = primaryLordPlanet ? primaryLordPlanet.houseNumber : domain.primaryHouse;
  const primaryLordSignName = primaryLordPlanet ? SIGNS[primaryLordPlanet.signIndex].name : SIGNS[targetSignIdx].name;
  const primaryLordSignHi = primaryLordPlanet ? HINDI_SIGNS[primaryLordPlanet.signIndex] : HINDI_SIGNS[targetSignIdx];
  const primaryLordDignity = primaryLordPlanet?.dignity || 'Neutral';
  const primaryLordDeg = primaryLordPlanet ? primaryLordPlanet.degreeInSign.toFixed(1) : '0.0';

  const rawOccupants = natalChart.planets.filter((p) => p.houseNumber === domain.primaryHouse);
  const houseOccupants = rawOccupants.map((p) => ({
    id: p.id as NineGrahaId,
    nameHi: HINDI_PLANETS[p.id] || p.id,
    degree: p.degreeInSign,
    dignity: p.dignity,
    isCombust: p.isCombust,
    isRetrograde: p.isRetrograde,
  }));

  // 2. Divisional Charts (D9 + Domain Varga)
  const d9Chart = natalChart.divisionalCharts.D9;
  const d9LordPlacement = d9Chart.placements.find((p) => p.id === primaryLordId);
  const mainKarakaId = domain.primaryKarakas[0];
  const mainKarakaPlanet = natalChart.planets.find((p) => p.id === mainKarakaId);
  const domainVarga = natalChart.divisionalCharts[domain.vargaId] ?? d9Chart;
  const domainVargaLord = domainVarga.placements.find((p) => p.id === primaryLordId);
  const domainVargaKaraka = domainVarga.placements.find((p) => p.id === mainKarakaId);

  // 3. Planetary Strength (Shadbala + SAV + Vimshopaka)
  const shadbalaSorted = [...natalChart.shadbala].sort((a, b) => b.totalVirupas - a.totalVirupas);
  const shadbalaRankIdx = shadbalaSorted.findIndex((s) => s.planet === primaryLordId);
  const shadbalaRow = natalChart.shadbala.find((s) => s.planet === primaryLordId);
  const shadbalaRupas = shadbalaRow ? Number(shadbalaRow.totalRupas.toFixed(2)) : 5.0;
  const shadbalaRatio = shadbalaRow ? Number(shadbalaRow.ratio.toFixed(2)) : 1.0;
  const shadbalaRank = shadbalaRankIdx >= 0 ? shadbalaRankIdx + 1 : 4;
  const savBindus = natalChart.ashtakavarga?.sarva?.[targetSignIdx] ?? 28;
  const vimshopakaScore = natalChart.vimshopakaShodash?.[primaryLordId] ?? 10;

  // 4. Functional Benefic/Malefic & Badhaka Nature
  const funcLord = getFunctionalLordship(primaryLordId as SevenPlanetId, natalAsc.signIndex);
  const badhakaInfo = computeBadhakaAndFunctionalDoshas(natalChart, primaryLordId);
  const isLordBadhaka = badhakaInfo.badhaka.badhakaLord === primaryLordId;

  // 5 & 6. Aspects (Drishti) & Conjunctions (Yuti)
  const houseAspects = getPlanetaryAspectsOnHouse(natalChart, domain.primaryHouse);
  const yutiPartners = primaryLordPlanet
    ? natalChart.planets.filter((p) => p.id !== primaryLordId && p.signIndex === primaryLordPlanet.signIndex)
    : [];

  // 7. Nakshatra & Dispositor Analysis
  const dispositorInfo = resolveDispositorChain(natalChart, primaryLordId);
  const lagnaNakshatra = natalAsc.nakshatraName;
  const lordNakshatra = primaryLordPlanet?.nakshatraName ?? '-';
  const lordNakLord = primaryLordPlanet?.nakshatraLord ?? '-';

  // 8. Yogas, Doshas & Beeja/Kshetra Sphuta
  const relevantYogas = natalChart.yogas.filter(
    (y) => y.planets.includes(primaryLordId) || domain.primaryKarakas.some((k) => y.planets.includes(k))
  );
  let beejaKshetraInfo: BeejaKshetraAudit | undefined;
  if (domain.id === 'childbirth') {
    beejaKshetraInfo = calculateBeejaKshetraSphuta(natalChart);
  }

  // 9–12. Vimshottari Mahadasha / Antardasha / Pratyantardasha on Target Date
  const { md, ad, pd } = resolveDashaTriple(natalChart, targetUtcMs);
  const mdLord = (md?.lord || 'Jupiter') as NineGrahaId;
  const adLord = (ad?.lord || mdLord) as NineGrahaId;
  const pdLord = (pd?.lord || adLord) as NineGrahaId;
  const mdBody = natalChart.planets.find((p) => p.id === mdLord);
  const adBody = natalChart.planets.find((p) => p.id === adLord);

  const mdSpanDmy = md
    ? `${formatDateDmy(formatEpochMsToLocalIso(md.startMs, offsetMin))} – ${formatDateDmy(formatEpochMsToLocalIso(md.endMs, offsetMin))}`
    : targetDateDmy;
  const adSpanDmy = ad
    ? `${formatDateDmy(formatEpochMsToLocalIso(ad.startMs, offsetMin))} – ${formatDateDmy(formatEpochMsToLocalIso(ad.endMs, offsetMin))}`
    : targetDateDmy;
  const pdSpanDmy = pd
    ? `${formatDateDmy(formatEpochMsToLocalIso(pd.startMs, offsetMin))} – ${formatDateDmy(formatEpochMsToLocalIso(pd.endMs, offsetMin))}`
    : targetDateDmy;

  const mutualAxis =
    mdBody && adBody
      ? computeDashaBhuktiMutualAxis(mdBody.houseNumber, adBody.houseNumber, mdLord, adLord)
      : computeDashaBhuktiMutualAxis(1, 1, mdLord, adLord);

  const domainHouseSet = new Set([...questionIntent.effectiveHouses, 1, 9, 11]);
  const mdConnected = Boolean(
    mdBody && (domainHouseSet.has(mdBody.houseNumber) || mdLord === primaryLordId || questionIntent.effectiveKarakas.includes(mdLord))
  );
  const adConnected = Boolean(
    adBody && (domainHouseSet.has(adBody.houseNumber) || adLord === primaryLordId || questionIntent.effectiveKarakas.includes(adLord))
  );

  const dashaSupportLevel: NatalIntegratedDiagnosisResult['timingReport']['dashaSupportLevel'] =
    (mdConnected && adConnected) || (mutualAxis.isAuspicious && (mdConnected || adConnected))
      ? 'Supportive Alignment'
      : mdConnected || adConnected || mutualAxis.isAuspicious
        ? 'Mixed / Transitional'
        : 'Testing Period';

  // Micro-Audits (House-by-House, Graha-by-Graha, Upcoming Dasha Timeline, Comparative Matrix)
  const houseAudits = buildMicroHouseAudits(natalChart, questionIntent.effectiveHouses);
  const auditGrahas = uniquePlanets([
    primaryLordId,
    ...questionIntent.effectiveKarakas,
    mdLord,
    adLord,
    pdLord,
  ]).slice(0, 7);
  const grahaAudits = buildMicroGrahaAudits(natalChart, auditGrahas, domain, primaryLordId, mdLord, adLord);
  const upcomingDashaWindows = scanUpcomingDashaWindows(
    natalChart,
    targetUtcMs,
    offsetMin,
    questionIntent.effectiveHouses,
    questionIntent.effectiveKarakas,
    primaryLordId,
    questionIntent.mentionedYear
  );
  const comparison = questionIntent.comparisonMode
    ? buildComparativeAnalysis(natalChart, questionIntent.comparisonMode)
    : undefined;

  // Question-Specific Topic Micro Findings
  const questionSpecificFindingsEn: string[] = [];
  const questionSpecificFindingsHi: string[] = [];

  for (const topic of questionIntent.detectedTopics) {
    if (topic.id === 'government_service') {
      const sun = natalChart.planets.find((p) => p.id === 'Sun');
      const l10 = SIGNS[(natalAsc.signIndex + 9) % 12].lord;
      const sunStrong = sun && (['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend', 'Friend'].includes(sun.dignity) || [1, 9, 10, 11].includes(sun.houseNumber));
      questionSpecificFindingsEn.push(
        `Government Service Micro-Check: Sun sits in H${sun?.houseNumber ?? '-'} (${sun?.signName ?? '-'}, ${sun?.dignity ?? '-'}) and 10th lord ${l10} anchors status — ${sunStrong ? 'strong administrative/authority signature present.' : 'sustained exam preparation and Sun strengthening aid institutional success.'}`
      );
      questionSpecificFindingsHi.push(
        `सरकारी सेवा सूक्ष्म परीक्षण: सूर्य भाव ${sun?.houseNumber ?? '-'} (${sun ? HINDI_SIGNS[sun.signIndex] : '-'}, ${sun?.dignity ?? '-'}) में तथा दशमेश ${HINDI_PLANETS[l10]} स्थित हैं — ${sunStrong ? 'प्रशासनिक/सरकारी पद के सुस्पष्ट संकेत विद्यमान हैं।' : 'निरंतर परिश्रम व सूर्य बल वृद्धि से सफलता प्रबल होगी।'}`
      );
    } else if (topic.id === 'abroad_settlement') {
      const h12Occ = natalChart.planets.filter((p) => p.houseNumber === 12);
      const rahu = natalChart.planets.find((p) => p.id === 'Rahu');
      const h9L = SIGNS[(natalAsc.signIndex + 8) % 12].lord;
      const h9P = natalChart.planets.find((p) => p.id === h9L);
      questionSpecificFindingsEn.push(
        `Overseas Micro-Check: H12 has ${h12Occ.length ? h12Occ.map((x) => x.id).join(', ') : 'no occupants'}; 9th lord ${h9L} is in H${h9P?.houseNumber ?? '-'}; Rahu in H${rahu?.houseNumber ?? '-'}.`
      );
      questionSpecificFindingsHi.push(
        `विदेश योग सूक्ष्म परीक्षण: द्वादश भाव में ${h12Occ.length ? h12Occ.map((x) => HINDI_PLANETS[x.id]).join(', ') : 'कोई ग्रह नहीं'}; नवमेश ${HINDI_PLANETS[h9L]} भाव ${h9P?.houseNumber ?? '-'} व राहु भाव ${rahu?.houseNumber ?? '-'} में हैं।`
      );
    } else if (topic.id === 'love_relationship') {
      const l5 = SIGNS[(natalAsc.signIndex + 4) % 12].lord;
      const l7 = SIGNS[(natalAsc.signIndex + 6) % 12].lord;
      const p5 = natalChart.planets.find((p) => p.id === l5);
      const p7 = natalChart.planets.find((p) => p.id === l7);
      const ven = natalChart.planets.find((p) => p.id === 'Venus');
      const linked = p5?.houseNumber === 7 || p7?.houseNumber === 5 || p5?.signIndex === p7?.signIndex;
      questionSpecificFindingsEn.push(
        `Love / Romance Micro-Check: 5th lord ${l5} (H${p5?.houseNumber ?? '-'}) & 7th lord ${l7} (H${p7?.houseNumber ?? '-'}) ${linked ? 'form a direct H5–H7 bond favoring love choice' : 'operate distinctly'}; Venus sits in H${ven?.houseNumber ?? '-'} (${ven?.dignity ?? '-'}).`
      );
      questionSpecificFindingsHi.push(
        `प्रेम विवाह सूक्ष्म परीक्षण: पंचमेश ${HINDI_PLANETS[l5]} (भाव ${p5?.houseNumber ?? '-'}) व सप्तमेश ${HINDI_PLANETS[l7]} (भाव ${p7?.houseNumber ?? '-'}) ${linked ? 'प्रत्यक्ष प्रेम-विवाह संबंध बनाते हैं' : 'स्वतंत्र स्थिति में हैं'}; शुक्र भाव ${ven?.houseNumber ?? '-'} (${ven?.dignity ?? '-'}) में हैं।`
      );
    } else if (topic.id === 'separation_divorce') {
      const h6812Links = rawOccupants.filter((p) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p.id)).length;
      questionSpecificFindingsEn.push(
        `Marital Strain Micro-Check: H7 holds ${h6812Links} separative factor(s); D9 lord ${primaryLordId} is ${d9LordPlacement?.dignity || '-'} in ${d9LordPlacement?.signName || '-'}.`
      );
      questionSpecificFindingsHi.push(
        `वैवाहिक तनाव परीक्षण: सप्तम भाव में ${h6812Links} पृथकतावादी प्रभाव; D9 नवांश में ${HINDI_PLANETS[primaryLordId]} की स्थिति ${d9LordPlacement?.dignity || '-'} है।`
      );
    } else if (topic.id === 'speculation_wealth') {
      const l5 = SIGNS[(natalAsc.signIndex + 4) % 12].lord;
      const l11 = SIGNS[(natalAsc.signIndex + 10) % 12].lord;
      const rahu = natalChart.planets.find((p) => p.id === 'Rahu');
      questionSpecificFindingsEn.push(
        `Investment / Trading Micro-Check: Speculative H5 lord ${l5} & Labha lord ${l11} balance against Rahu in H${rahu?.houseNumber ?? '-'} — avoid leveraged bets during non-supportive Dashas.`
      );
      questionSpecificFindingsHi.push(
        `निवेश व शेयर परीक्षण: पंचमेश ${HINDI_PLANETS[l5]} व लाभेश ${HINDI_PLANETS[l11]} तथा भाव ${rahu?.houseNumber ?? '-'} के राहु के अनुसार विपरीत दशा में अधिक जोखिम से बचें।`
      );
    } else {
      questionSpecificFindingsEn.push(
        `${topic.labelEn} Micro-Check: Houses H${topic.focusHouses.join(', H')} & Karakas ${topic.focusPlanets.join(', ')} audited in detail below.`
      );
      questionSpecificFindingsHi.push(
        `${topic.labelHi} परीक्षण: भाव ${topic.focusHouses.join(', ')} व कारक ${topic.focusPlanets.map((k) => HINDI_PLANETS[k] || k).join(', ')} का सूक्ष्म विवरण नीचे संलग्न है।`
      );
    }
  }

  // 13. Gochara (Real Transits on Target Date)
  const transitJupiter = transitChart.planets.find((p) => p.id === 'Jupiter');
  const transitSaturn = transitChart.planets.find((p) => p.id === 'Saturn');
  const natalMoon = natalChart.planets.find((p) => p.id === 'Moon');
  const moonSignIdx = natalMoon?.signIndex ?? natalAsc.signIndex;

  const jupHouseFromMoon = transitJupiter ? ((transitJupiter.signIndex - moonSignIdx + 12) % 12) + 1 : 1;
  const satHouseFromMoon = transitSaturn ? ((transitSaturn.signIndex - moonSignIdx + 12) % 12) + 1 : 1;

  const jupiterAspectsDomain = Boolean(
    transitJupiter &&
      (transitJupiter.signIndex === targetSignIdx ||
        (transitJupiter.signIndex + 4) % 12 === targetSignIdx ||
        (transitJupiter.signIndex + 6) % 12 === targetSignIdx ||
        (transitJupiter.signIndex + 8) % 12 === targetSignIdx)
  );
  const saturnAspectsDomain = Boolean(
    transitSaturn &&
      (transitSaturn.signIndex === targetSignIdx ||
        (transitSaturn.signIndex + 2) % 12 === targetSignIdx ||
        (transitSaturn.signIndex + 6) % 12 === targetSignIdx ||
        (transitSaturn.signIndex + 9) % 12 === targetSignIdx)
  );
  const doubleTransitActive = jupiterAspectsDomain && saturnAspectsDomain;

  // 14. Birth-Time Accuracy Sensitivity Assessment
  const ascDegInSign = natalAsc.degreeInSign;
  const nearCuspBoundary = ascDegInSign < 1.5 || ascDegInSign > 28.5;
  const sensitiveVarga = ['D4', 'D6', 'D7', 'D10', 'D12', 'D20', 'D24', 'D60'].includes(domain.vargaId);
  const birthTimeSensitivity: NatalSynthesisBreakdown['birthTimeSensitivity'] = nearCuspBoundary
    ? {
        level: 'high',
        noticeEn: `Ascendant is near a sign cusp (${ascDegInSign.toFixed(2)}° in ${natalAsc.signName}). Verify birth time accuracy before relying heavily on ${domain.vargaId} or Lagna-dependent houses.`,
        noticeHi: `लग्न राशि संधि के अत्यंत निकट (${natalAsc.signName} ${ascDegInSign.toFixed(2)}°) है। ${domain.vargaId} व भाव विश्लेषण से पूर्व जन्म-समय की शुद्धता अवश्य जांचें।`,
      }
    : sensitiveVarga
      ? {
          level: 'moderate',
          noticeEn: `Divisional chart ${domain.vargaId} changes quickly with small birth-time shifts (±2–5 minutes). Read ${domain.vargaId} alongside stable D1, Moon chart, and Dasha indicators.`,
          noticeHi: `${domain.vargaId} वर्ग कुंडली कुछ ही मिनटों के जन्म-समय अंतर से बदल सकती है; इसे सदैव मुख्य D1 कुंडली व दशा के साथ मिलाकर पढ़ें।`,
        }
      : {
          level: 'low',
          noticeEn: `Ascendant (${natalAsc.signName} ${ascDegInSign.toFixed(2)}°) is safely inside its sign boundaries for D1 and Chandra reference.`,
          noticeHi: `लग्न (${HINDI_SIGNS[natalAsc.signIndex]} ${ascDegInSign.toFixed(2)}°) राशि के मध्य भाग में स्थिर है।`,
        };

  auditLogs.push(
    `[D1 Foundation]: ${domain.labelEn} (H${domain.primaryHouse} · ${SIGNS[targetSignIdx].name}). Lord: ${primaryLordId} in H${primaryLordHouse} (${primaryLordSignName}, ${primaryLordDignity}, ${primaryLordDeg}°).`
  );
  auditLogs.push(
    `[Divisional Support]: D9 Navamsha: ${primaryLordId} in ${d9LordPlacement?.signName || '-'} (${d9LordPlacement?.dignity || '-'}); ${domain.vargaId}: ${primaryLordId} in ${domainVargaLord?.signName || '-'} (${domainVargaLord?.dignity || '-'}).`
  );
  auditLogs.push(
    `[Strength & Functional Nature]: Shadbala ${shadbalaRupas} Rupas (Ratio ${shadbalaRatio}x, Rank #${shadbalaRank}/7). SAV Bindus on H${domain.primaryHouse}: ${savBindus}/28. Functional roles: ${funcLord.rolesEn.join('; ') || 'General'}.`
  );
  auditLogs.push(
    `[Dispositor & Nakshatra]: ${dispositorInfo.chainEn}. Lord Nakshatra: ${lordNakshatra} (${lordNakLord}).`
  );
  auditLogs.push(
    `[Vimshottari @ ${targetDateDmy}]: ${mdLord} MD (${mdSpanDmy}) -> ${adLord} AD (${adSpanDmy}) -> ${pdLord} PD (${pdSpanDmy}). MD-AD Axis: ${mutualAxis.axisType}.`
  );
  auditLogs.push(
    `[Gochara @ ${targetDateDmy}]: Jupiter in ${transitJupiter?.signName || '-'} (H${jupHouseFromMoon} from Moon, Aspect H${domain.primaryHouse}: ${jupiterAspectsDomain ? 'Yes' : 'No'}); Saturn in ${transitSaturn?.signName || '-'} (H${satHouseFromMoon} from Moon, Double Transit: ${doubleTransitActive ? 'Yes' : 'No'}).`
  );

  // Supporting vs Obstructing Factors + Primary Focus Graha
  const supportingEn: string[] = [];
  const supportingHi: string[] = [];
  const obstEn: string[] = [];
  const obstHi: string[] = [];

  if (['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend', 'Friend'].includes(primaryLordDignity)) {
    supportingEn.push(`Primary house lord ${primaryLordId} has supportive dignity (${primaryLordDignity}) in H${primaryLordHouse}.`);
    supportingHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} में ${primaryLordDignity} अवस्था में सबल हैं।`);
  }
  if (![6, 8, 12].includes(primaryLordHouse)) {
    supportingEn.push(`Bhava lord ${primaryLordId} avoids Dusthana (placed in H${primaryLordHouse}).`);
    supportingHi.push(`भावेश ${HINDI_PLANETS[primaryLordId]} दुःस्थान (6/8/12) से मुक्त होकर भाव ${primaryLordHouse} में स्थित हैं।`);
  }
  if (shadbalaRatio >= 1.0) {
    supportingEn.push(`Shadbala strength meets required benchmark (${shadbalaRupas} Rupas · ${shadbalaRatio}x ratio).`);
    supportingHi.push(`षड्बल शक्ति पूर्ण मानक पर है (${shadbalaRupas} रूप · ${shadbalaRatio}x अनुपात)।`);
  } else {
    obstEn.push(`Shadbala ratio for ${primaryLordId} is below benchmark (${shadbalaRupas} Rupas · ${shadbalaRatio}x).`);
    obstHi.push(`भावेश ${HINDI_PLANETS[primaryLordId]} का षड्बल औसत से कम (${shadbalaRupas} रूप) है।`);
  }
  if (savBindus >= 28) {
    supportingEn.push(`Ashtakavarga SAV score in H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}) is strong (${savBindus} bindus).`);
    supportingHi.push(`भाव ${domain.primaryHouse} की राशि में सर्वाष्टकवर्ग बल प्रबल है (${savBindus} बिंदु)।`);
  } else {
    obstEn.push(`Ashtakavarga SAV for H${domain.primaryHouse} has ${savBindus} bindus (below 28 average).`);
    obstHi.push(`भाव ${domain.primaryHouse} को सर्वाष्टकवर्ग में ${savBindus} बिंदु मिले हैं (२८ से कम)।`);
  }

  for (const asp of houseAspects) {
    if (asp.isMalefic) {
      obstEn.push(`Separative/cautionary aspect from ${asp.id} (H${asp.fromHouse} · ${asp.aspectType}) onto H${domain.primaryHouse}.`);
      obstHi.push(`भाव ${asp.fromHouse} से ${asp.nameHi} की संवेदनशील दृष्टि (${asp.aspectTypeHi}) भाव ${domain.primaryHouse} पर पड़ रही है।`);
    } else {
      supportingEn.push(`Benefic aspect from ${asp.id} (H${asp.fromHouse} · ${asp.aspectType}) strengthens H${domain.primaryHouse}.`);
      supportingHi.push(`भाव ${asp.fromHouse} से ${asp.nameHi} की शुभ दृष्टि (${asp.aspectTypeHi}) भाव ${domain.primaryHouse} को बल देती है।`);
    }
  }

  for (const occ of houseOccupants) {
    if (['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(occ.id)) {
      obstEn.push(`Natural malefic ${occ.id} occupies H${domain.primaryHouse} at ${occ.degree.toFixed(1)}° (${occ.dignity}), requiring disciplined handling.`);
      obstHi.push(`भाव ${domain.primaryHouse} में ${occ.nameHi} (${occ.degree.toFixed(1)}°) की उपस्थिति संयम व उपाय की मांग करती है।`);
    } else {
      supportingEn.push(`Benefic ${occ.id} occupies H${domain.primaryHouse} (${occ.degree.toFixed(1)}°, ${occ.dignity}).`);
      supportingHi.push(`भाव ${domain.primaryHouse} में शुभ ग्रह ${occ.nameHi} (${occ.degree.toFixed(1)}°) विराजमान हैं।`);
    }
  }

  if (primaryLordPlanet?.isCombust) {
    obstEn.push(`Primary lord ${primaryLordId} is combust near Sun — results surface after patience.`);
    obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} सूर्य से अस्त हैं।`);
  }
  if (primaryLordPlanet?.isRetrograde) {
    obstEn.push(`Primary lord ${primaryLordId} is retrograde — progress often arrives after review or second attempt.`);
    obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} वक्री हैं — पुनर्प्रयास के बाद फल मिलता है।`);
  }
  if (primaryLordHouse === 6 || primaryLordHouse === 8 || primaryLordHouse === 12) {
    obstEn.push(`Primary lord ${primaryLordId} occupies Dusthana H${primaryLordHouse} (${primaryLordSignName}).`);
    obstHi.push(`मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} दुःस्थान भाव ${primaryLordHouse} (${primaryLordSignHi}) में स्थित हैं।`);
  }
  if (isLordBadhaka) {
    obstEn.push(`${primaryLordId} is also the Badhaka lord for ${natalAsc.signName} Lagna (H${badhakaInfo.badhaka.badhakaHouseNumber}).`);
    obstHi.push(`${HINDI_PLANETS[primaryLordId]} इस लग्न के बाधक भाव (${badhakaInfo.badhaka.badhakaHouseNumber}) के स्वामी भी हैं।`);
  }
  if (beejaKshetraInfo) {
    if (beejaKshetraInfo.isFertile) {
      supportingEn.push(beejaKshetraInfo.verdictEn);
      supportingHi.push(beejaKshetraInfo.verdictHi);
    } else {
      obstEn.push(beejaKshetraInfo.verdictEn);
      obstHi.push(beejaKshetraInfo.verdictHi);
    }
  }
  if (relevantYogas.length > 0) {
    supportingEn.push(`Active natal yoga(s) linking key planets: ${relevantYogas.slice(0, 3).map((y) => y.name).join(', ')}.`);
    supportingHi.push(`कुंडली में सहायक शास्त्रीय योग सक्रिय: ${relevantYogas.slice(0, 3).map((y) => y.name).join(', ')}।`);
  }
  if (jupiterAspectsDomain) {
    supportingEn.push(`Target-date transit Jupiter (${transitJupiter?.signName}) aspects natal H${domain.primaryHouse}.`);
    supportingHi.push(`चयनित तिथि पर गोचर गुरु (${HINDI_SIGNS[transitJupiter?.signIndex ?? 0]}) की शुभ दृष्टि भाव ${domain.primaryHouse} पर है।`);
  }
  if (doubleTransitActive) {
    supportingEn.push(`Jupiter & Saturn Double Transit highlights H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}).`);
    supportingHi.push(`गुरु व शनि का द्वि-गोचर भाव ${domain.primaryHouse} को सक्रिय कर रहा है।`);
  }
  if (dashaSupportLevel === 'Supportive Alignment') {
    supportingEn.push(`Active Vimshottari ${mdLord}/${adLord} connects with ${domain.labelEn} houses under favorable ${mutualAxis.axisType} axis.`);
    supportingHi.push(`सक्रिय विंशोत्तरी दशा ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} (${mutualAxis.axisType}) इस विषय का समर्थन कर रही है।`);
  } else if (!mutualAxis.isAuspicious) {
    obstEn.push(`Current MD-AD geometry (${mutualAxis.axisType}) calls for steady pacing through ${adSpanDmy}.`);
    obstHi.push(`वर्तमान महादशा-अंतर्दशा (${mutualAxis.axisType}) में ${adSpanDmy} तक संयम आवश्यक है।`);
  }

  // Primary Focus Graha for Remedies
  let focusGraha: NineGrahaId = mainKarakaId;
  let focusReasonEn = `Natural significator ${mainKarakaId} anchors ${domain.labelEn}.`;
  let focusReasonHi = `प्राकृतिक कारक ${HINDI_PLANETS[mainKarakaId]} इस क्षेत्र के मुख्य आधार हैं।`;

  const maleficOcc = houseOccupants.find((o) => ['Rahu', 'Ketu', 'Saturn', 'Mars'].includes(o.id));
  if (maleficOcc) {
    focusGraha = maleficOcc.id;
    focusReasonEn = `${maleficOcc.id} sits directly in H${domain.primaryHouse} (${maleficOcc.degree.toFixed(1)}°, ${maleficOcc.dignity}), demanding calm pacification.`;
    focusReasonHi = `${maleficOcc.nameHi} भाव ${domain.primaryHouse} में ${maleficOcc.degree.toFixed(1)}° पर स्थित हैं, जिनका संतुलन प्रमुख प्राथमिकता है।`;
  } else if (primaryLordPlanet?.isCombust) {
    focusGraha = 'Sun';
    focusReasonEn = `Primary lord ${primaryLordId} is combust by Sun, reducing clarity of expression.`;
    focusReasonHi = `मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} सूर्य से अस्त हैं।`;
  } else if (primaryLordPlanet?.dignity === 'Debilitated' || [6, 8, 12].includes(primaryLordHouse)) {
    focusGraha = primaryLordId as NineGrahaId;
    focusReasonEn = `Primary lord ${primaryLordId} sits in H${primaryLordHouse} (${primaryLordDignity}), needing constructive strengthening.`;
    focusReasonHi = `मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} (${primaryLordDignity}) में होने से अतिरिक्त बल की आवश्यकता है।`;
  } else {
    const malAsp = houseAspects.find((a) => a.isMalefic);
    if (malAsp) {
      focusGraha = malAsp.id;
      focusReasonEn = `${malAsp.id} casts ${malAsp.aspectType} from H${malAsp.fromHouse} onto H${domain.primaryHouse}.`;
      focusReasonHi = `${malAsp.nameHi} की ${malAsp.aspectTypeHi} भाव ${malAsp.fromHouse} से भाव ${domain.primaryHouse} पर पड़ रही है।`;
    } else if (mainKarakaPlanet && (mainKarakaPlanet.dignity === 'Debilitated' || [6, 8, 12].includes(mainKarakaPlanet.houseNumber))) {
      focusGraha = mainKarakaId;
      focusReasonEn = `Natural Karaka ${mainKarakaId} is in H${mainKarakaPlanet.houseNumber} (${mainKarakaPlanet.dignity}).`;
      focusReasonHi = `प्राकृतिक कारक ${HINDI_PLANETS[mainKarakaId]} भाव ${mainKarakaPlanet.houseNumber} में संवेदनशील हैं।`;
    }
  }

  // Qualitative Conflict Resolution & Alignment Tier
  const positiveSignalCount = supportingEn.length;
  const challengeSignalCount = obstEn.length;
  let alignment: NatalAlignmentTier;
  if (positiveSignalCount >= challengeSignalCount + 2 && dashaSupportLevel !== 'Testing Period') {
    alignment = {
      band: 'Strong Alignment',
      bandEn: 'Strong Natal Foundation & Active Timing Support',
      bandHi: 'सुदृढ़ जन्म कुंडली योग व अनुकूल दशा-गोचर',
    };
  } else if (positiveSignalCount >= challengeSignalCount) {
    alignment = {
      band: 'Favorable Potential',
      bandEn: 'Favorable Natal Promise with Phased Timing',
      bandHi: 'अनुकूल कुंडली संकेत (परिश्रम व समय से सिद्धि)',
    };
  } else if (challengeSignalCount <= positiveSignalCount + 2) {
    alignment = {
      band: 'Mixed / Conditional',
      bandEn: 'Mixed Signals — Patience & Targeted Balance Needed',
      bandHi: 'मिश्रित योग — धैर्य एवं संतुलित प्रयास आवश्यक',
    };
  } else {
    alignment = {
      band: 'Challenging / Patience Needed',
      bandEn: 'Challenging Natal / Transit Friction — Remedies Recommended',
      bandHi: 'कठिन ग्रह स्थिति — संयम व नियमित उपाय अपेक्षित',
    };
  }

  // Build Dynamic Question-Specific Direct Answer (varies by Question Polarity, Micro-Topics & Chart Data!)
  const bestFutureWindow = upcomingDashaWindows.find((w) => !w.isActive && w.alignmentScore >= 2) ?? upcomingDashaWindows[0];
  let directAnswerEn = '';
  let directAnswerHi = '';

  if (questionIntent.questionType === 'choice_comparison' && comparison) {
    directAnswerEn = `${comparison.verdictEn} Active Dasha is ${mdLord}/${adLord} (${adSpanDmy}) in ${domain.labelEn}.`;
    directAnswerHi = `${comparison.verdictHi} वर्तमान दशा ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} (${adSpanDmy}) सक्रिय है।`;
  } else if (questionIntent.questionType === 'timing') {
    directAnswerEn = `For "${userQuestion || domain.labelEn}", current ${mdLord}/${adLord} runs ${adSpanDmy} (${dashaSupportLevel}). ${
      bestFutureWindow
        ? `Strongest mapped activation window: ${bestFutureWindow.mdLord}/${bestFutureWindow.adLord} (${bestFutureWindow.spanDmy}) — ${bestFutureWindow.reasonEn}.`
        : ''
    } Transit Jupiter in ${transitJupiter?.signName || '-'} ${
      jupiterAspectsDomain ? `directly supports H${domain.primaryHouse}.` : `moves from H${jupHouseFromMoon} of Moon.`
    }`;
    directAnswerHi = `आपकी समय-जिज्ञासा के लिए वर्तमान ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} दशा ${adSpanDmy} तक सक्रिय है। ${
      bestFutureWindow
        ? `सबसे प्रबल सक्रिय दशा अवधि: ${HINDI_PLANETS[bestFutureWindow.mdLord]}/${HINDI_PLANETS[bestFutureWindow.adLord]} (${bestFutureWindow.spanDmy}) — ${bestFutureWindow.reasonHi}।`
        : ''
    }`;
  } else if (questionIntent.questionType === 'obstacle_cause') {
    const primaryObstEn = obstEn[0] || `H${domain.primaryHouse} awaits stronger Dasha activation beyond ${adSpanDmy}.`;
    const primaryObstHi = obstHi[0] || `भाव ${domain.primaryHouse} ${adSpanDmy} के बाद प्रबल दशा की प्रतीक्षा में है।`;
    directAnswerEn = `Root-Cause Diagnosis: ${primaryObstEn} Meanwhile, H${domain.primaryHouse} holds SAV ${savBindus} and lord ${primaryLordId} sits at ${primaryLordDeg}° in ${lordNakshatra} (${primaryLordDignity}, D9 ${d9LordPlacement?.dignity || '-'}). Focus balancing graha: ${focusGraha}.`;
    directAnswerHi = `बाधा व कारण विश्लेषण: ${primaryObstHi} भाव ${domain.primaryHouse} में SAV ${savBindus} बिंदु हैं व भावेश ${HINDI_PLANETS[primaryLordId]} ${lordNakshatra} नक्षत्र (${primaryLordDeg}°, ${primaryLordDignity}) में हैं। मुख्य संतुलन ग्रह: ${HINDI_PLANETS[focusGraha]}।`;
  } else if (questionIntent.questionType === 'remedy_action') {
    directAnswerEn = `Targeted Balancing Plan for "${domain.labelEn}": ${focusReasonEn} Prioritize pacifying/strengthening ${focusGraha} without wearing incompatible gemstones.`;
    directAnswerHi = `"${domain.labelHi}" हेतु संतुलन निष्कर्ष: ${focusReasonHi} प्रमुख रूप से ${HINDI_PLANETS[focusGraha]} का वैदिक उपाय करें।`;
  } else {
    directAnswerEn = `Direct Chart Reading (${domain.labelEn}): With ${natalAsc.signName} Lagna, H${domain.primaryHouse} lord ${primaryLordId} occupies H${primaryLordHouse} (${primaryLordDignity}, Shadbala ${shadbalaRupas}R, SAV ${savBindus}) and repeats in ${domain.vargaId} ${domainVargaLord?.signName || '-'}. ${
      questionSpecificFindingsEn[0] || `${positiveSignalCount} supportive vs ${challengeSignalCount} caution indicators yield: ${alignment.bandEn}.`
    }`;
    directAnswerHi = `प्रत्यक्ष कुंडली निष्कर्ष (${domain.labelHi}): ${HINDI_SIGNS[natalAsc.signIndex]} लग्न से भाव ${domain.primaryHouse} के स्वामी ${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} में ${primaryLordDignity} (षड्बल ${shadbalaRupas}R, SAV ${savBindus}) हैं। ${
      questionSpecificFindingsHi[0] || `${positiveSignalCount} सहायक बनाम ${challengeSignalCount} सावधानी संकेतों के साथ: ${alignment.bandHi}।`
    }`;
  }

  const conflictResolutionEn =
    supportingEn.length > 0 && obstEn.length > 0
      ? `Natal Synthesis balances ${supportingEn.length} supportive factors against ${obstEn.length} caution signals: long-term promise rests on ${primaryLordId} (Shadbala ${shadbalaRupas} Rupas, D9 ${d9LordPlacement?.dignity || 'Neutral'}), while current realization paces through ${mdLord}/${adLord} Dasha (${adSpanDmy}) and ${domain.vargaId} confirmation.`
      : supportingEn.length >= obstEn.length
        ? `Chart foundations and timing pillars align cleanly with ${supportingEn.length} confirming factors across D1, ${domain.vargaId}, and Vimshottari.`
        : `Multiple resistance factors (${obstEn.length}) currently outweigh direct confirmations; gradual improvement relies on planetary transition beyond ${adSpanDmy}.`;

  const conflictResolutionHi =
    supportingHi.length > 0 && obstHi.length > 0
      ? `समन्वित निर्णय में ${supportingHi.length} सहायक योग और ${obstHi.length} सावधानी बिंदु मिले हैं: दीर्घकालिक आधार ${HINDI_PLANETS[primaryLordId]} (षड्बल ${shadbalaRupas} रूप, D9 ${d9LordPlacement?.dignity || '-'}) पर टिका है, जबकि तात्कालिक प्रगति ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} दशा (${adSpanDmy}) व ${domain.vargaId} से नियंत्रित है।`
      : supportingHi.length >= obstHi.length
        ? `जन्म कुंडली व दशा के ${supportingHi.length} प्रमुख स्तंभ इस विषय के अनुकूल संकेत दे रहे हैं।`
        : `वर्तमान में ${obstHi.length} बाधक कारक प्रबल हैं; ${adSpanDmy} के बाद अनुकूल अंतर्दशा/गोचर परिवर्तन की प्रतीक्षा व नियमित शांति उपाय श्रेष्ठ रहेंगे।`;

  const estimatedTimingEn = `Active Window on ${targetDateDmy}: ${mdLord} MD / ${adLord} AD (${adSpanDmy}) / ${pdLord} PD (${pdSpanDmy}). ${
    doubleTransitActive
      ? `Double transit (Jupiter + Saturn) directly highlights H${domain.primaryHouse}.`
      : jupiterAspectsDomain
        ? `Transit Jupiter casts supportive aspect on H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}).`
        : `Fruition aligns as Antardasha or Jupiter transit connects to H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}) or its lord ${primaryLordId}.`
  }`;

  const estimatedTimingHi = `${targetDateDmy} को सक्रिय दशा: ${HINDI_PLANETS[mdLord]} महादशा / ${HINDI_PLANETS[adLord]} अंतर्दशा (${adSpanDmy}) / ${HINDI_PLANETS[pdLord]} प्रत्यंतर (${pdSpanDmy})। ${
    doubleTransitActive
      ? `गुरु व शनि का द्वि-गोचर सीधे भाव ${domain.primaryHouse} को सक्रिय कर रहा है।`
      : jupiterAspectsDomain
        ? `गोचर गुरु भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) पर शुभ दृष्टि डाल रहे हैं।`
        : `भाव ${domain.primaryHouse} या भावेश ${HINDI_PLANETS[primaryLordId]} से जुड़ने वाली आगामी दशा व गुरु गोचर में परिणाम स्पष्ट होंगे।`
  }`;

  const vargaPhraseEn = domain.vargaId === 'D9'
    ? `D9 (${d9LordPlacement?.signName || '-'})`
    : `${domain.vargaId} (${domainVargaLord?.signName || '-'}) and D9 (${d9LordPlacement?.signName || '-'})`;
  const vargaPhraseHi = domain.vargaId === 'D9'
    ? `D9 नवांश (${d9LordPlacement ? HINDI_SIGNS[d9LordPlacement.signIndex] : '-'})`
    : `${domain.vargaId} (${domainVargaLord ? HINDI_SIGNS[domainVargaLord.signIndex] : '-'}) व D9 नवांश (${d9LordPlacement ? HINDI_SIGNS[d9LordPlacement.signIndex] : '-'})`;

  const executiveSummaryEn = `Natal Integrated Oracle (${domain.labelEn}): D1 H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}) lord ${primaryLordId} sits in H${primaryLordHouse} (${primaryLordDignity}, Shadbala ${shadbalaRupas} Rupas, SAV ${savBindus}), echoed in ${vargaPhraseEn}. Running ${mdLord}/${adLord}/${pdLord} period is evaluated with transits for ${targetDateDmy}. Focus graha: ${focusGraha}.`;

  const executiveSummaryHi = `जन्म कुंडली समेकित विश्लेषण (${domain.labelHi}): लग्न से भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) के स्वामी ${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} में ${primaryLordDignity} (षड्बल ${shadbalaRupas} रूप, SAV ${savBindus}) हैं, तथा ${vargaPhraseHi} में परीक्षित हैं। ${targetDateDmy} को ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]}/${HINDI_PLANETS[pdLord]} दशा व गोचर सक्रिय हैं।`;

  const rootCauseAnalysisEn = `H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}) dispositor ${primaryLordId} in H${primaryLordHouse} (${primaryLordDignity}, ${primaryLordDeg}° in ${lordNakshatra}). Supporting signals: ${supportingEn.length}; Caution signals: ${obstEn.length}. Primary focal area: ${focusReasonEn}`;
  const rootCauseAnalysisHi = `भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) के स्वामी ${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} में ${primaryLordDignity} (${primaryLordDeg}°, ${lordNakshatra} नक्षत्र) स्थित हैं। सहायक संकेत: ${supportingHi.length}; सावधानी संकेत: ${obstHi.length}। मुख्य विचारणीय बिंदु: ${focusReasonHi}`;

  const remedies = buildDynamicVedicRemedies(focusGraha, domain);

  // Permanent plain-language Final Conclusion (works for ALL 24 domains & ALL question types!)
  const hasCaution = obstEn.length > 0 || primaryLordDignity === 'Debilitated' || [6, 8, 12].includes(primaryLordHouse);
  const verdictTone: OracleFinalVerdict['tone'] =
    positiveSignalCount >= challengeSignalCount + 2 && !hasCaution
      ? 'favorable'
      : positiveSignalCount >= challengeSignalCount
        ? 'mixed'
        : 'challenging';

  const verdictLabelEn =
    questionIntent.questionType === 'choice_comparison' && comparison
      ? 'Clearer Option Identified'
      : verdictTone === 'favorable'
        ? 'Favorable — Supportive Outlook'
        : verdictTone === 'mixed'
          ? 'Possible With Patience & Adjustment'
          : 'Delayed / Challenging — Go Slow';

  const verdictLabelHi =
    questionIntent.questionType === 'choice_comparison' && comparison
      ? 'तुलना में स्पष्ट विकल्प'
      : verdictTone === 'favorable'
        ? 'अनुकूल — सकारात्मक संकेत'
        : verdictTone === 'mixed'
          ? 'धैर्य व सामंजस्य के साथ संभव'
          : 'विलंब / चुनौतीपूर्ण — सावधानी रखें';

  const d9Strong = d9LordPlacement?.dignity === 'Exalted' || d9LordPlacement?.dignity === 'Own Sign' || d9LordPlacement?.dignity === 'Moolatrikona' || d9LordPlacement?.dignity === 'Great Friend' || d9LordPlacement?.dignity === 'Friend';
  const d1Friction = primaryLordDignity === 'Debilitated' || [6, 8, 12].includes(primaryLordHouse);

  const headlineEn =
    questionIntent.questionType === 'choice_comparison' && comparison
      ? comparison.verdictEn
      : verdictTone === 'favorable'
        ? `Yes — the birth chart clearly supports ${domain.labelEn.toLowerCase()}, and current conditions are favorable for steady progress.`
        : verdictTone === 'mixed'
          ? d1Friction && d9Strong
            ? `Conditional Yes — ${domain.labelEn.toLowerCase()} improves with time and patience. Early distance or adjustment is shown, but the underlying promise holds strong.`
            : `Mixed Outlook — ${domain.labelEn.toLowerCase()} is possible, though both supportive and sensitive factors are active; move thoughtfully rather than rushing.`
          : `Not smooth right now — ${domain.labelEn.toLowerCase()} faces delays or friction in the current phase, so patience and calm remedies are advised before major decisions.`;

  const headlineHi =
    questionIntent.questionType === 'choice_comparison' && comparison
      ? comparison.verdictHi
      : verdictTone === 'favorable'
        ? `हाँ — जन्म कुंडली ${domain.labelHi} के पक्ष में स्पष्ट सकारात्मक संकेत दे रही है।`
        : verdictTone === 'mixed'
          ? d1Friction && d9Strong
            ? `हाँ, धैर्य और समय के साथ संभव — शुरुआत में दूरी, मतभेद या तालमेल की परीक्षा रह सकती है, लेकिन दीर्घकालिक आधार मज़बूत है।`
            : `मिश्रित संकेत — ${domain.labelHi} में प्रगति संभव है, पर साथ में कुछ सावधानियाँ भी हैं; जल्दबाज़ी से बचें।`
          : `अभी स्थिति सरल नहीं है — ${domain.labelHi} में विलंब या तनाव दिख रहा है; बड़े निर्णय से पहले धैर्य और उपाय उचित रहेंगे।`;

  const whenEn =
    bestFutureWindow && bestFutureWindow.mdLord
      ? `Current period (${mdLord}/${adLord}, until ${adSpanDmy.split('–')[1]?.trim() || adSpanDmy}) is active now. Strongest upcoming window: ${bestFutureWindow.mdLord}/${bestFutureWindow.adLord} (${bestFutureWindow.spanDmy}).`
      : `Current active period: ${mdLord}/${adLord} (${adSpanDmy}).`;

  const whenHi =
    bestFutureWindow && bestFutureWindow.mdLord
      ? `वर्तमान दशा: ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} (${adSpanDmy})। आगे का सबसे प्रबल समय: ${HINDI_PLANETS[bestFutureWindow.mdLord]}/${HINDI_PLANETS[bestFutureWindow.adLord]} (${bestFutureWindow.spanDmy})।`
      : `वर्तमान सक्रिय दशा: ${HINDI_PLANETS[mdLord]}/${HINDI_PLANETS[adLord]} (${adSpanDmy})।`;

  const whyEn = d1Friction && d9Strong
    ? `In D1, key lord ${primaryLordId} sits in H${primaryLordHouse} (${primaryLordDignity}), creating initial friction/adjustment — yet in D9 it is ${d9LordPlacement?.dignity}, which stabilizes outcomes over time.`
    : hasCaution
      ? `${obstEn[0] || `Main house lord ${primaryLordId} needs balance (${primaryLordDignity} in H${primaryLordHouse}).`}`
      : `${supportingEn[0] || `Main house H${domain.primaryHouse} and lord ${primaryLordId} show supportive alignment.`}`;

  const whyHi = d1Friction && d9Strong
    ? `मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} D1 में भाव ${primaryLordHouse} (${primaryLordDignity}) में होने से शुरुआती दूरी/चुनौती देते हैं, पर D9 नवांश में ${d9LordPlacement?.dignity} होने से समय के साथ स्थिति संभलती है।`
    : hasCaution
      ? `${obstHi[0] || `मुख्य भावेश ${HINDI_PLANETS[primaryLordId]} को संतुलन की आवश्यकता है।`}`
      : `${supportingHi[0] || `मुख्य भाव ${domain.primaryHouse} व भावेश ${HINDI_PLANETS[primaryLordId]} अनुकूल हैं।`}`;

  const nextStepEn = d1Friction && [6, 8, 12].includes(primaryLordHouse)
    ? `Focus on calm communication and pacifying/balancing ${focusGraha} via charity & daily discipline (do NOT wear boosting gemstones blindly for a Dusthana lord).`
    : `Keep expectations steady and focus on balancing ${focusGraha}: ${remedies.charityEn}`;

  const nextStepHi = d1Friction && [6, 8, 12].includes(primaryLordHouse)
    ? `शांत संवाद रखें और ${HINDI_PLANETS[focusGraha]} के सौम्य दान/नियमित अभ्यास पर ध्यान दें (दुःस्थान स्वामी के लिए बिना जाँचे रत्न न पहनें)।`
    : `संतुलित प्रयास रखें और ${HINDI_PLANETS[focusGraha]} से जुड़ा सरल दान/सेवा करें: ${remedies.charityHi}`;

  const finalVerdict: OracleFinalVerdict = {
    tone: verdictTone,
    verdictLabelEn,
    verdictLabelHi,
    headlineEn,
    headlineHi,
    whenEn,
    whenHi,
    whyEn,
    whyHi,
    nextStepEn,
    nextStepHi,
  };

  return {
    domain,
    question: userQuestion || domain.sampleQuestions[0].en,
    targetDateIso: resolvedDateIso,
    targetDateDmy,
    questionIntent,
    finalVerdict,
    directAnswerEn,
    directAnswerHi,
    alignment,
    supportingFactorsEn: supportingEn.length ? supportingEn : ['Natal foundation relies primarily on upcoming Dasha maturation.'],
    supportingFactorsHi: supportingHi.length ? supportingHi : ['मुख्य फल आगामी अनुकूल दशा के परिपक्व होने पर निर्भर करता है।'],
    obstructionFactorsEn: obstEn.length ? obstEn : ['No acute structural affliction found in the primary house; steady Dasha alignment suffices.'],
    obstructionFactorsHi: obstHi.length ? obstHi : ['मुख्य भाव में कोई गंभीर अनिष्ट दोष नहीं है; दशा क्रम के अनुसार प्रगति होगी।'],
    executiveSummaryEn,
    executiveSummaryHi,
    rootCauseAnalysisEn,
    rootCauseAnalysisHi,
    estimatedTimingEn,
    estimatedTimingHi,
    houseOccupants,
    houseAspects,
    ashtakavargaBindus: savBindus,
    shadbalaRupas,
    shadbalaRatio,
    shadbalaRank,
    beejaKshetraInfo,
    primaryFocusGraha: {
      id: focusGraha,
      nameHi: HINDI_PLANETS[focusGraha] || focusGraha,
      reasonEn: focusReasonEn,
      reasonHi: focusReasonHi,
    },
    diagnosticAuditTrail: auditLogs,
    remedies,
    natalSynthesis: {
      d1FoundationEn: `Ascendant ${natalAsc.signName} (${natalAsc.dms}). Primary H${domain.primaryHouse} in ${SIGNS[targetSignIdx].name}; Audited H${questionIntent.effectiveHouses.join(', H')}.`,
      d1FoundationHi: `लग्न ${HINDI_SIGNS[natalAsc.signIndex]} (${natalAsc.dms})। मुख्य भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) एवं परीक्षित भाव (${questionIntent.effectiveHouses.map((h) => `भाव ${h}`).join(', ')})।`,
      vargaD9En: `D9 Navamsha places ${primaryLordId} in ${d9LordPlacement?.signName || '-'} (H${d9LordPlacement?.houseFromVargaLagna || '-'}, ${d9LordPlacement?.dignity || '-'}).`,
      vargaD9Hi: `D9 नवांश में ${HINDI_PLANETS[primaryLordId]} राशि ${d9LordPlacement ? HINDI_SIGNS[d9LordPlacement.signIndex] : '-'} (भाव ${d9LordPlacement?.houseFromVargaLagna || '-'}, ${d9LordPlacement?.dignity || '-'}) में स्थित हैं।`,
      domainVargaEn: `${domain.vargaId}: ${primaryLordId} in ${domainVargaLord?.signName || '-'} (H${domainVargaLord?.houseFromVargaLagna || '-'}); Karaka ${mainKarakaId} in ${domainVargaKaraka?.signName || '-'} (H${domainVargaKaraka?.houseFromVargaLagna || '-'}).`,
      domainVargaHi: `${domain.vargaId}: भावेश ${HINDI_PLANETS[primaryLordId]} राशि ${domainVargaLord ? HINDI_SIGNS[domainVargaLord.signIndex] : '-'} (भाव ${domainVargaLord?.houseFromVargaLagna || '-'}) में तथा कारक ${HINDI_PLANETS[mainKarakaId]} राशि ${domainVargaKaraka ? HINDI_SIGNS[domainVargaKaraka.signIndex] : '-'} में हैं।`,
      strengthSummaryEn: `${primaryLordId} Shadbala: ${shadbalaRupas} Rupas (${shadbalaRatio}x req, Rank #${shadbalaRank}/7) · Vimshopaka: ${vimshopakaScore.toFixed(1)}/20 · SAV H${domain.primaryHouse}: ${savBindus} bindus.`,
      strengthSummaryHi: `${HINDI_PLANETS[primaryLordId]} षड्बल: ${shadbalaRupas} रूप (${shadbalaRatio}x, क्रमांक #${shadbalaRank}/7) · विंशोपक: ${vimshopakaScore.toFixed(1)}/20 · SAV बिंदु: ${savBindus}।`,
      functionalRoleEn: `${primaryLordId} for ${natalAsc.signName} Lagna: ${funcLord.rolesEn.join(', ') || 'Neutral role'}${isLordBadhaka ? ' · Badhaka Caution' : ''}.`,
      functionalRoleHi: `${HINDI_SIGNS[natalAsc.signIndex]} लग्न में ${HINDI_PLANETS[primaryLordId]} की भूमिका: ${funcLord.rolesHi.join(', ') || 'सामान्य'}${isLordBadhaka ? ' · बाधक विचार' : ''}।`,
      houseLordAnalysisEn: `${primaryLordId} placed in H${primaryLordHouse} (${primaryLordSignName}, ${primaryLordDeg}° · ${primaryLordDignity}).`,
      houseLordAnalysisHi: `${HINDI_PLANETS[primaryLordId]} भाव ${primaryLordHouse} (${primaryLordSignHi}, ${primaryLordDeg}° · ${primaryLordDignity}) में स्थित हैं।`,
      drishtiSummaryEn: houseAspects.length ? houseAspects.map((a) => `${a.id} (${a.aspectType} from H${a.fromHouse})`).join(', ') : 'No direct classical Graha Drishti on primary house.',
      drishtiSummaryHi: houseAspects.length ? houseAspects.map((a) => `${a.nameHi} (${a.aspectTypeHi}, भाव ${a.fromHouse})`).join(', ') : 'मुख्य भाव पर कोई प्रत्यक्ष ग्रह दृष्टि नहीं है।',
      yutiSummaryEn: yutiPartners.length ? `${primaryLordId} conjoins ${yutiPartners.map((p) => `${p.id} (${p.degreeInSign.toFixed(1)}°)`).join(', ')} in ${primaryLordSignName}.` : `${primaryLordId} is unaffiliated by sign conjunction in ${primaryLordSignName}.`,
      yutiSummaryHi: yutiPartners.length ? `${HINDI_PLANETS[primaryLordId]} के साथ ${primaryLordSignHi} में ${yutiPartners.map((p) => `${HINDI_PLANETS[p.id] || p.id} (${p.degreeInSign.toFixed(1)}°)`).join(', ')} की युति है।` : `${primaryLordSignHi} में ${HINDI_PLANETS[primaryLordId]} अकेले (बिना युति) स्थित हैं।`,
      nakshatraDispositorEn: `Lagna Nakshatra: ${lagnaNakshatra} · H${domain.primaryHouse} Lord Nakshatra: ${lordNakshatra} (${lordNakLord}) · Dispositor Chain: ${dispositorInfo.chainEn}.`,
      nakshatraDispositorHi: `लग्न नक्षत्र: ${lagnaNakshatra} · भावेश नक्षत्र: ${lordNakshatra} · डिस्पॉजिटर शृंखला: ${dispositorInfo.chainHi}।`,
      yogasDoshasEn: relevantYogas.length ? relevantYogas.slice(0, 4).map((y) => y.name).join(' · ') : 'Evaluated primarily by house lordship, Drishti, and Ashtakavarga balance.',
      yogasDoshasHi: relevantYogas.length ? relevantYogas.slice(0, 4).map((y) => y.name).join(' · ') : 'भावेश स्थिति, दृष्टि एवं अष्टकवर्ग संतुलन पर आधारित विश्लेषण।',
      conflictResolutionEn,
      conflictResolutionHi,
      birthTimeSensitivity,
    },
    natalReport: {
      promissoryLabelEn: alignment.bandEn,
      promissoryLabelHi: alignment.bandHi,
      primaryBhavaLord: primaryLordId,
      primaryLordHouse,
      primaryLordSign: primaryLordSignName,
      primaryLordDignity,
      vargaSignificanceEn: `Evaluated in ${domain.vargaNameEn} & D9 Navamsha for ${domain.primaryKarakas.join(', ')}.`,
      vargaSignificanceHi: `${domain.vargaNameHi} व D9 नवांश में ${domain.primaryKarakas.map((k) => HINDI_PLANETS[k] || k).join(', ')} का समन्वित परीक्षण।`,
      specialPointNoteEn: beejaKshetraInfo?.verdictEn ?? birthTimeSensitivity.noticeEn,
      specialPointNoteHi: beejaKshetraInfo?.verdictHi ?? birthTimeSensitivity.noticeHi,
    },
    timingReport: {
      activeMahadasha: mdLord,
      activeAntardasha: adLord,
      activePratyantardasha: pdLord,
      mdSpanDmy,
      adSpanDmy,
      pdSpanDmy,
      mutualAxisLabelEn: mutualAxis.axisLabelEn,
      mutualAxisLabelHi: mutualAxis.axisLabelHi,
      dashaSupportLevel,
      dashaSupportHi:
        dashaSupportLevel === 'Supportive Alignment'
          ? 'सहायक दशा समन्वय'
          : dashaSupportLevel === 'Mixed / Transitional'
            ? 'मध्यम / संक्रांतिकालीन'
            : 'परिश्रम व धैर्य अपेक्षित',
      jupiterTransitNoteEn: `Transit Jupiter in ${transitJupiter?.signName || '-'} (H${jupHouseFromMoon} from Natal Moon)${jupiterAspectsDomain ? ` · Aspects natal H${domain.primaryHouse}` : ''}.`,
      jupiterTransitNoteHi: `गोचर गुरु ${transitJupiter ? HINDI_SIGNS[transitJupiter.signIndex] : '-'} में (जन्म चंद्र से भाव ${jupHouseFromMoon})${jupiterAspectsDomain ? ` · भाव ${domain.primaryHouse} पर शुभ दृष्टि` : ''}।`,
      saturnTransitNoteEn: `Transit Saturn in ${transitSaturn?.signName || '-'} (H${satHouseFromMoon} from Natal Moon)${saturnAspectsDomain ? ` · Influences natal H${domain.primaryHouse}` : ''}.`,
      saturnTransitNoteHi: `गोचर शनि ${transitSaturn ? HINDI_SIGNS[transitSaturn.signIndex] : '-'} में (जन्म चंद्र से भाव ${satHouseFromMoon})${saturnAspectsDomain ? ` · भाव ${domain.primaryHouse} को सक्रिय करते हैं` : ''}।`,
      doubleTransitNoteEn: doubleTransitActive
        ? `Jupiter + Saturn Double Transit actively converges on H${domain.primaryHouse} (${SIGNS[targetSignIdx].name}).`
        : `Single/partial transit activation on ${targetDateDmy}.`,
      doubleTransitNoteHi: doubleTransitActive
        ? `गुरु व शनि का द्वि-गोचर सीधे भाव ${domain.primaryHouse} (${HINDI_SIGNS[targetSignIdx]}) पर सक्रिय है।`
        : `${targetDateDmy} को सामान्य गोचर परिस्थिति सक्रिय है।`,
    },
    microReport: {
      houseAudits,
      grahaAudits,
      upcomingDashaWindows,
      comparison,
      questionSpecificFindingsEn,
      questionSpecificFindingsHi,
    },
  };
}
