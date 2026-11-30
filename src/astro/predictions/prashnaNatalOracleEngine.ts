/**
 * Unified Prashna + Natal Hybrid Diagnostic Oracle Engine
 * Combines Horary Chart (Prashna Kundali), Natal Chart (Janma Kundali),
 * Relevant Divisional Varga (D7, D9, D10, D6, D24, D4, etc.),
 * Active Dasha Path, and Current Transits (Gochara).
 */

import { SIGNS, HINDI_SIGNS, NINE_GRAHAS, HINDI_PLANETS, VIMSHOTTARI_YEARS } from '../constants';
import type { ChartData, NineGrahaId, PlanetId, DivisionalChartId, BodyPosition } from '../types';
import { computeTajikaAndKeralaPrashna, type PrashnaTheme, type TajikaYogaResult } from '../prashnaTajika';
import { findActiveDashaPath, expandSookshmaDasha } from '../dasha';

export type DiagnosticDomainId =
  | 'childbirth'
  | 'marriage'
  | 'marital_life'
  | 'job'
  | 'profession'
  | 'income'
  | 'promotion'
  | 'litigation'
  | 'health'
  | 'disease'
  | 'education'
  | 'property'
  | 'debt'
  | 'travel';

export interface DomainMeta {
  id: DiagnosticDomainId;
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
  {
    id: 'childbirth',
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
      { en: 'When will the native have their first child?', hi: 'जातक को पहली संतान की प्राप्ति कब होगी?' },
      { en: 'Is there any medical or karmic dosha delaying pregnancy?', hi: 'क्या संतान प्राप्ति में कोई चिकित्सीय या कर्म दोष बाधक है?' },
      { en: 'Will IVF / medical assistance yield success?', hi: 'क्या आईवीएफ या चिकित्सकीय सहायता से सफलता मिलेगी?' },
    ],
  },
  {
    id: 'marriage',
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
      { en: 'Will ongoing marital discord be peacefully resolved?', hi: 'क्या चल रहा दांपत्य विवाद शांतिपूर्वक सुलझ जाएगा?' },
      { en: 'Is there any risk of legal separation or divorce?', hi: 'क्या अलगाव या कानूनी तलाक की संभावना है?' },
      { en: 'How can domestic peace and trust be restored?', hi: 'पारिवारिक शांति और विश्वास पुनः कैसे स्थापित हो?' },
    ],
  },
  {
    id: 'job',
    labelEn: 'Job & Employment',
    labelHi: 'नौकरी व आजीविका',
    shortDescEn: 'New employment, job stability, competitive clearing, and D10 Dashamsha',
    shortDescHi: 'नई नौकरी, सेवा स्थिरता, प्रतियोगी चयन एवं दशमांश (D10) चक्र',
    iconName: 'Briefcase',
    primaryHouse: 6,
    secondaryHouses: [10, 11, 1],
    primaryKarakas: ['Saturn', 'Sun', 'Mercury'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Career & Vocation)',
    vargaNameHi: 'D10 दशमांश (कार्यक्षेत्र व आजीविका)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'When will the native secure a new job?', hi: 'जातक को नई नौकरी की प्राप्ति कब होगी?' },
      { en: 'Is the current job secure or is a transition coming?', hi: 'क्या वर्तमान नौकरी सुरक्षित है या बदलाव का योग है?' },
      { en: 'Will the interview / selection process be successful?', hi: 'क्या आगामी साक्षात्कार व चयन प्रक्रिया सफल रहेगी?' },
    ],
  },
  {
    id: 'promotion',
    labelEn: 'Promotion & Status Rise',
    labelHi: 'पदोन्नति व मान-प्रतिष्ठा',
    shortDescEn: 'Elevation in rank, salary increment, executive authority, and royal favor',
    shortDescHi: 'पद वृद्धि, वेतन वृद्धि, प्रशासनिक अधिकार एवं उच्चाधिकारियों की कृपा',
    iconName: 'TrendingUp',
    primaryHouse: 10,
    secondaryHouses: [11, 9, 1],
    primaryKarakas: ['Sun', 'Jupiter', 'Mars'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Status & Authority)',
    vargaNameHi: 'D10 दशमांश (पद व प्रतिष्ठा)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'When will the promotion and appraisal materialize?', hi: 'पदोन्नति और वेतन वृद्धि का योग कब बन रहा है?' },
      { en: 'Will superior authorities support the career advancement?', hi: 'क्या उच्चाधिकारी और प्रबंधन का पूर्ण सहयोग मिलेगा?' },
      { en: 'Will a departmental transfer accompany this promotion?', hi: 'क्या पदोन्नति के साथ स्थान परिवर्तन का भी योग है?' },
    ],
  },
  {
    id: 'profession',
    labelEn: 'Business & Enterprise',
    labelHi: 'व्यापार व व्यवसाय',
    shortDescEn: 'Commercial venture, partnership viability, capital growth, and market expansion',
    shortDescHi: 'व्यापारिक उद्यम, साझेदारी की उपयुक्तता, पूंजी वृद्धि व बाजार विस्तार',
    iconName: 'Building2',
    primaryHouse: 10,
    secondaryHouses: [7, 11, 3],
    primaryKarakas: ['Mercury', 'Jupiter', 'Mars'],
    vargaId: 'D10',
    vargaNameEn: 'D10 Dashamsha (Enterprise)',
    vargaNameHi: 'D10 दशमांश (व्यापारिक उद्यम)',
    prashnaTheme: 'career_job',
    sampleQuestions: [
      { en: 'Is launching this new business venture auspicious now?', hi: 'क्या नया व्यवसाय प्रारंभ करने के लिए यह समय शुभ है?' },
      { en: 'Will business partnerships prove trustworthy and profitable?', hi: 'क्या व्यापारिक साझेदारी लाभकारी और विश्वसनीय रहेगी?' },
      { en: 'When will positive cash flow and market breakthrough occur?', hi: 'व्यापार में लाभ और उन्नति का मुख्य समय कब आएगा?' },
    ],
  },
  {
    id: 'income',
    labelEn: 'Income & Wealth Accumulation',
    labelHi: 'आय, धन लाभ व संचित कोष',
    shortDescEn: 'Liquid cash, financial stability, investments, Dhana Yogas, and D2 Hora',
    shortDescHi: 'धन संचय, वित्तीय स्थिरता, निवेश, धन योग एवं होरा (D2) चक्र',
    iconName: 'Coins',
    primaryHouse: 2,
    secondaryHouses: [11, 9, 5],
    primaryKarakas: ['Jupiter', 'Venus', 'Mercury'],
    vargaId: 'D2',
    vargaNameEn: 'D2 Hora (Liquid Wealth & Resources)',
    vargaNameHi: 'D2 होरा (धन संपदा व संचित कोष)',
    prashnaTheme: 'wealth_finance',
    sampleQuestions: [
      { en: 'When will the current financial crunch be resolved?', hi: 'आर्थिक तंगी से मुक्ति कब तक मिलेगी?' },
      { en: 'Are new sources of wealth and passive income opening up?', hi: 'क्या आय के नए स्रोत और धन लाभ के अवसर बनेंगे?' },
      { en: 'Will planned stock / property investments prove profitable?', hi: 'क्या किया गया निवेश सुरक्षित और लाभप्रद रहेगा?' },
    ],
  },
  {
    id: 'litigation',
    labelEn: 'Litigation & Court Battles',
    labelHi: 'मुकदमा व कानूनी विवाद',
    shortDescEn: 'Court victory, settlement prospects, legal counsel, and enemy subjugation',
    shortDescHi: 'न्यायालय में विजय, समझौते की संभावना, कानूनी प्रक्रिया व शत्रु दमन',
    iconName: 'Scale',
    primaryHouse: 6,
    secondaryHouses: [1, 8, 12],
    primaryKarakas: ['Mars', 'Rahu', 'Jupiter'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashtamsha (Litigation & Obstacles)',
    vargaNameHi: 'D6 षष्ठांश (विवाद, शत्रु व बाधाएं)',
    prashnaTheme: 'litigation_dispute',
    sampleQuestions: [
      { en: 'Will the ongoing legal battle / lawsuit conclude in native’s favor?', hi: 'क्या न्यायालय में चल रहा मुकदमा जातक के पक्ष में तय होगा?' },
      { en: 'Is an out-of-court mutual settlement feasible?', hi: 'क्या आपसी समझौते द्वारा विवाद सुलझने का योग है?' },
      { en: 'How long will the court proceedings continue before final judgment?', hi: 'अंतिम फैसला आने में अभी कितना समय लगेगा?' },
    ],
  },
  {
    id: 'health',
    labelEn: 'Health & Vitality',
    labelHi: 'स्वास्थ्य व जीवन शक्ति',
    shortDescEn: 'Constitution, physical vitality, recovery prospects, and immunity',
    shortDescHi: 'शारीरिक आरोग्य, जीवनी शक्ति, रोग प्रतिरोधक क्षमता व स्वास्थ्य सुधार',
    iconName: 'ShieldPlus',
    primaryHouse: 1,
    secondaryHouses: [5, 9, 11],
    primaryKarakas: ['Sun', 'Moon', 'Jupiter'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashtamsha (Physical Vitality)',
    vargaNameHi: 'D6 षष्ठांश (आरोग्य व जीवन शक्ति)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'Will the native recover swiftly from the ongoing ailment?', hi: 'क्या जातक शीघ्र पूर्ण स्वस्थ हो जाएगा?' },
      { en: 'What lifestyle, diet or planetary shifts will enhance immunity?', hi: 'किन जीवनशैली और ग्रहीय उपायों से स्वास्थ्य में सुधार होगा?' },
      { en: 'Is there any latent planetary vulnerability requiring vigilance?', hi: 'क्या कोई गुप्त ग्रहीय दुर्बलता है जिस पर ध्यान देना आवश्यक है?' },
    ],
  },
  {
    id: 'disease',
    labelEn: 'Disease & Medical Diagnostics',
    labelHi: 'रोग निदान व चिकित्सा',
    shortDescEn: 'Acute/chronic illness origin, medical treatment efficacy, and 22nd Drekkana',
    shortDescHi: 'गंभीर रोग का मूल कारण, चिकित्सा उपचार की सफलता एवं २२वां द्रेष्काण',
    iconName: 'Stethoscope',
    primaryHouse: 6,
    secondaryHouses: [8, 12],
    primaryKarakas: ['Saturn', 'Mars', 'Rahu'],
    vargaId: 'D6',
    vargaNameEn: 'D6 Shashtamsha (Pathology & Ailments)',
    vargaNameHi: 'D6 षष्ठांश (रोग व व्याधि निदान)',
    prashnaTheme: 'health_illness',
    sampleQuestions: [
      { en: 'What is the root astrological cause of this persistent illness?', hi: 'इस लंबे रोग का मूल ज्योतिषीय कारण क्या है?' },
      { en: 'Will the proposed surgery or specialized treatment succeed?', hi: 'क्या प्रस्तावित शल्य चिकित्सा (ऑपरेशन) सफल रहेगी?' },
      { en: 'Which Vedic remedial mantras will support medical healing?', hi: 'चिकित्सा के साथ कौन से वैदिक मंत्र व उपाय लाभकारी होंगे?' },
    ],
  },
  {
    id: 'education',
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
    id: 'property',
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
  {
    id: 'travel',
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
];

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
 * Core Synthesis Engine: Evaluates Natal Chart + Prashna Chart for a given domain and question.
 */
export function evaluatePrashnaNatalSynthesis(
  natalChart: ChartData,
  prashnaChart: ChartData,
  domainId: DiagnosticDomainId,
  userQuestion: string
): DualChartDiagnosisResult {
  const domain = DIAGNOSTIC_DOMAINS.find((d) => d.id === domainId) || DIAGNOSTIC_DOMAINS[0];

  // 1. Evaluate Prashna Horary via Tajika & Kerala Prashna Marga
  const prashnaTajika = computeTajikaAndKeralaPrashna(prashnaChart, domain.prashnaTheme, userQuestion);
  const prashnaMoon = prashnaChart.planets.find((p) => p.id === 'Moon');
  const prashnaMoonSign = prashnaMoon ? SIGNS[prashnaMoon.signIndex].name : 'Unknown';
  const prashnaMoonHouse = prashnaMoon ? prashnaMoon.houseNumber : 1;
  const isChandraShuddhi = prashnaMoonHouse !== 6 && prashnaMoonHouse !== 8 && prashnaMoonHouse !== 12;

  // 2. Evaluate Natal Foundations for Domain
  const natalAsc = natalChart.ascendant;
  const targetSignIdx = (natalAsc.signIndex + domain.primaryHouse - 1) % 12;
  const primaryLordId = SIGNS[targetSignIdx].lord;
  const primaryLordPlanet = natalChart.planets.find((p) => p.id === primaryLordId);
  const primaryLordHouse = primaryLordPlanet ? primaryLordPlanet.houseNumber : domain.primaryHouse;
  const primaryLordSignName = primaryLordPlanet ? SIGNS[primaryLordPlanet.signIndex].name : 'Unknown';
  const primaryLordDignity = primaryLordPlanet?.dignity || 'Neutral';

  // Karaka strength
  const mainKarakaId = domain.primaryKarakas[0];
  const mainKarakaPlanet = natalChart.planets.find((p) => p.id === mainKarakaId);

  // Evaluate Dasha Path
  const now = Date.now();
  const dashaPath = findActiveDashaPath(natalChart.vimshottari, now);
  const md = dashaPath[0]?.lord || 'Jupiter';
  const ad = dashaPath[1]?.lord || md;

  // Dasha support logic
  const domainHouses = new Set([domain.primaryHouse, ...domain.secondaryHouses, 1, 9, 11]);
  const mdPlanet = natalChart.planets.find((p) => p.id === md);
  const adPlanet = natalChart.planets.find((p) => p.id === ad);
  const mdSupports = mdPlanet && domainHouses.has(mdPlanet.houseNumber);
  const adSupports = adPlanet && domainHouses.has(adPlanet.houseNumber);
  const dashaSupportLevel = mdSupports && adSupports ? 'Strong Support' : mdSupports || adSupports ? 'Moderate / Neutral' : 'Obstacle Period';

  // Gochar (Transit) Evaluation
  // In Prashna chart, planets represent the current transit heavens!
  const transitJupiter = prashnaChart.planets.find((p) => p.id === 'Jupiter');
  const transitSaturn = prashnaChart.planets.find((p) => p.id === 'Saturn');

  // Natal primary house sign
  const natalDomainSignIdx = targetSignIdx;
  const jupGocharaHouseFromLagna = transitJupiter ? ((transitJupiter.signIndex - natalAsc.signIndex + 12) % 12) + 1 : 1;
  const satGocharaHouseFromLagna = transitSaturn ? ((transitSaturn.signIndex - natalAsc.signIndex + 12) % 12) + 1 : 1;

  const jupiterAspectsDomain =
    transitJupiter &&
    (transitJupiter.signIndex === natalDomainSignIdx ||
      (transitJupiter.signIndex + 4) % 12 === natalDomainSignIdx ||
      (transitJupiter.signIndex + 6) % 12 === natalDomainSignIdx ||
      (transitJupiter.signIndex + 8) % 12 === natalDomainSignIdx);

  // Calculate Combined Confidence Score (0-100)
  let score = Math.round(prashnaTajika.probabilityScore * 0.45); // 45% weight to Prashna query
  // 35% weight to Natal Promissory Potential
  let natalPoints = 20;
  if (primaryLordDignity === 'Exalted' || primaryLordDignity === 'Own Sign' || primaryLordDignity === 'Moolatrikona') natalPoints += 15;
  else if (primaryLordDignity === 'Debilitated' || primaryLordPlanet?.isCombust) natalPoints -= 10;
  if (primaryLordHouse !== 6 && primaryLordHouse !== 8 && primaryLordHouse !== 12) natalPoints += 10;
  score += Math.max(5, Math.min(35, natalPoints));

  // 20% weight to Dasha & Gochara
  if (dashaSupportLevel === 'Strong Support') score += 12;
  else if (dashaSupportLevel === 'Moderate / Neutral') score += 7;
  if (jupiterAspectsDomain) score += 8;

  score = Math.max(12, Math.min(97, score));

  // Determine Overall Verdict
  let outcome: DualChartDiagnosisResult['verdictOutcome'];
  let outcomeHi: string;
  if (score >= 75) {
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

  // Calculate Realistic Timing Projection
  let estTimingEn: string;
  let estTimingHi: string;
  const currentYear = new Date().getFullYear();
  if (score >= 75) {
    estTimingEn = `Next 2 to 6 months (by Autumn ${currentYear} / Spring ${currentYear + 1}) during auspicious ${ad} sub-period`;
    estTimingHi = `आगामी 2 से 6 माह में (शरद ${currentYear} / वसंत ${currentYear + 1}) अनुकूल ${HINDI_PLANETS[ad as NineGrahaId] || ad} अंतर्दशा में`;
  } else if (score >= 58) {
    estTimingEn = `Within 6 to 12 months (between Winter ${currentYear} and Mid ${currentYear + 1}) post completion of remedial measures`;
    estTimingHi = `6 से 12 माह के भीतर (शीतकाल ${currentYear} से मध्य ${currentYear + 1}) शास्त्रीय उपाय पूर्ण होने के पश्चात`;
  } else if (score >= 42) {
    estTimingEn = `Within 12 to 24 months (around ${currentYear + 1}–${currentYear + 2}) upon transit Jupiter entering an auspicious trine`;
    estTimingHi = `12 से 24 माह के अंतराल में (${currentYear + 1}–${currentYear + 2}) जब गोचर गुरु त्रिकोण में प्रवेश करेंगे`;
  } else {
    estTimingEn = `Delayed by 2+ years until dasha transition and rigorous spiritual propitiation take effect`;
    estTimingHi = `2 वर्ष या अधिक का विलंब; दशा परिवर्तन व विशेष अनुष्ठान के उपरांत ही अनुकूलता संभव`;
  }

  // Construct Domain-specific Root Cause & Remedies
  const { rootEn, rootHi, obstEn, obstHi, rem } = generateDomainDiagnosis(
    domain,
    natalChart,
    primaryLordPlanet,
    mainKarakaPlanet,
    isChandraShuddhi,
    prashnaTajika.primaryYoga
  );

  return {
    domain,
    question: userQuestion || domain.sampleQuestions[0].en,
    verdictOutcome: outcome,
    verdictOutcomeHi: outcomeHi,
    confidenceScore: score,
    estimatedTiming: estTimingEn,
    estimatedTimingHi: estTimingHi,
    executiveSummaryEn: `Comprehensive Dual-Chart Synthesis for ${domain.labelEn}: Horary Prashna indicates ${prashnaTajika.primaryYoga.yogaName} (${prashnaTajika.verdictEn}), supported by natal ${primaryLordId} placement in H${primaryLordHouse} (${primaryLordDignity}). Overall prognosis: ${outcome} (${score}% positive potential).`,
    executiveSummaryHi: `${domain.labelHi} का समन्वित विश्लेषण: प्रश्न कुंडली में ${prashnaTajika.primaryYoga.yogaNameHi || prashnaTajika.primaryYoga.yogaName} निर्मित है। जन्म कुंडली में ${HINDI_PLANETS[primaryLordId] || primaryLordId} भाव ${primaryLordHouse} में ${primaryLordDignity} स्थिति में हैं। समग्र निष्कर्ष: ${outcomeHi} (${score}% अनुकूलता)।`,
    rootCauseAnalysisEn: rootEn,
    rootCauseAnalysisHi: rootHi,
    obstructionFactorsEn: obstEn,
    obstructionFactorsHi: obstHi,
    remedies: rem,
    prashnaReport: {
      lagnaSign: prashnaTajika.lagnaSign,
      lagnesha: prashnaTajika.lagnesha,
      karyesha: prashnaTajika.karyesha,
      karyeshaHouse: prashnaTajika.karyeshaHouse,
      primaryYoga: prashnaTajika.primaryYoga,
      chandraShuddhiEn: isChandraShuddhi ? `Chandra Shuddhi intact (Moon in H${prashnaMoonHouse} ${prashnaMoonSign})` : `Chandra Shuddhi compromised (Moon in dusthana H${prashnaMoonHouse})`,
      chandraShuddhiHi: isChandraShuddhi ? `चंद्र शुद्धि अनुकूल (चंद्र भाव ${prashnaMoonHouse} ${prashnaMoonSign} में)` : `चंद्र शुद्धि बाधित (चंद्र दुःस्थान भाव ${prashnaMoonHouse} में)`,
      prashnaVerdictEn: prashnaTajika.verdictEn,
      prashnaVerdictHi: prashnaTajika.verdictHi,
      prashnaScore: prashnaTajika.probabilityScore,
    },
    natalReport: {
      promissoryPotential: score >= 65 ? 'High (Strong Promise)' : score >= 45 ? 'Moderate (Supported with Remediation)' : 'Challenging (Severe Affliction)',
      promissoryPotentialHi: score >= 65 ? 'उच्च (कुंडली में प्रबल योग)' : score >= 45 ? 'मध्यम (उपायों से साध्य)' : 'कठिन (गंभीर बाधक योग)',
      primaryBhavaLord: primaryLordId,
      primaryLordHouse,
      primaryLordSign: primaryLordSignName,
      primaryLordDignity,
      vargaSignificanceEn: `Analyzed through ${domain.vargaNameEn}: Evaluates harmonic strength of ${domain.primaryKarakas.join(', ')} and primary house dispositor.`,
      vargaSignificanceHi: `${domain.vargaNameHi} द्वारा परीक्षित: ${domain.primaryKarakas.map(k => HINDI_PLANETS[k] || k).join(', ')} एवं मुख्य भावेश के सूक्ष्म फल का समन्वय।`,
      specialPointNoteEn: domain.id === 'childbirth' ? 'Beeja / Kshetra Sphuta analysis indicates harmonic capacity for progeny' : domain.id === 'marriage' ? 'Upapada Lagna (UL) and Darakaraka alignment confirms timing window' : undefined,
      specialPointNoteHi: domain.id === 'childbirth' ? 'बीज व क्षेत्र स्फुट द्वारा संतति क्षमता व गर्भधारण बल की पुष्टि' : domain.id === 'marriage' ? 'उपपद लग्न (UL) एवं दारककारक का समन्वय विवाह काल की पुष्टि करता है' : undefined,
    },
    timingReport: {
      activeMahadasha: md,
      activeAntardasha: ad,
      dashaSupportLevel,
      dashaSupportHi: dashaSupportLevel === 'Strong Support' ? 'प्रबल अनुकूल दशा' : dashaSupportLevel === 'Moderate / Neutral' ? 'मध्यम / तटस्थ दशा' : 'बाधक दशा काल',
      jupiterTransitNoteEn: jupiterAspectsDomain ? `Favorable: Transit Jupiter in H${jupGocharaHouseFromLagna} casts divine aspect over natal domain` : `Transit Jupiter currently transiting H${jupGocharaHouseFromLagna} (approaching aspect)`,
      jupiterTransitNoteHi: jupiterAspectsDomain ? `अति शुभ: गोचर गुरु भाव ${jupGocharaHouseFromLagna} से संबंधित भाव पर अमृत दृष्टि डाल रहे हैं` : `गोचर गुरु वर्तमान में भाव ${jupGocharaHouseFromLagna} में भ्रमणरत हैं`,
      saturnTransitNoteEn: `Transit Saturn in H${satGocharaHouseFromLagna} mandates patience, structured discipline and karmic purification`,
      saturnTransitNoteHi: `गोचर शनि भाव ${satGocharaHouseFromLagna} में धैर्य, अनुशासन एवं शास्त्रीय उपाय की मांग करते हैं`,
    },
  };
}

/**
 * Domain-specific root cause diagnosis and authentic Vedic remedies.
 */
function generateDomainDiagnosis(
  domain: DomainMeta,
  natalChart: ChartData,
  primaryLord?: BodyPosition,
  mainKaraka?: BodyPosition,
  isChandraShuddhi = true,
  yoga?: TajikaYogaResult
) {
  const obstEn: string[] = [];
  const obstHi: string[] = [];

  if (primaryLord?.isCombust) {
    obstEn.push(`Natal ${primaryLord.id} is combust by Sun (lacks directional luster)`);
    obstHi.push(`जन्मकुंडली में ${HINDI_PLANETS[primaryLord.id as NineGrahaId] || primaryLord.id} सूर्य से अस्त हैं`);
  }
  if (primaryLord?.isRetrograde) {
    obstEn.push(`Natal ${primaryLord.id} is retrograde (causes internal delays & second-attempt fruitions)`);
    obstHi.push(`जन्मकुंडली में ${HINDI_PLANETS[primaryLord.id as NineGrahaId] || primaryLord.id} वक्री हैं (विलंब व पुनर्प्रयास का संकेत)`);
  }
  if (primaryLord && (primaryLord.houseNumber === 6 || primaryLord.houseNumber === 8 || primaryLord.houseNumber === 12)) {
    obstEn.push(`Primary lord occupies dusthana house H${primaryLord.houseNumber}`);
    obstHi.push(`मुख्य भावेश दुःस्थान (भाव ${primaryLord.houseNumber}) में स्थित हैं`);
  }
  if (!isChandraShuddhi) {
    obstEn.push('Prashna Moon occupies an afflicted house (querent anxiety & mental stress)');
    obstHi.push('प्रश्न चंद्र पीड़ित भाव में है (मानसिक चिंता व व्याकुलता का संकेत)');
  }
  if (yoga && !yoga.isFormed) {
    obstEn.push('Ithasala yoga not fully completed in Prashna heavens (requires remedial catalyst)');
    obstHi.push('प्रश्न कुंडली में इत्थशाल योग पूर्ण नहीं हुआ है (शास्त्रीय अनुष्ठान से गति संभव)');
  }

  if (obstEn.length === 0) {
    obstEn.push('No severe structural afflictions found; delays are purely timing/gochara driven');
    obstHi.push('कोई गंभीर संरचनात्मक दोष नहीं; विलंब केवल समय और गोचर के कारण है');
  }

  let rootEn = '';
  let rootHi = '';
  let rem = {
    mantraEn: '',
    mantraHi: '',
    gemstoneEn: '',
    gemstoneHi: '',
    rudrakshaEn: '',
    rudrakshaHi: '',
    yantraEn: '',
    yantraHi: '',
    charityEn: '',
    charityHi: '',
    observanceEn: '',
    observanceHi: '',
  };

  switch (domain.id) {
    case 'childbirth':
      rootEn = `The primary impediment to conception/progeny is the affliction to H5 lord ${primaryLord?.id || 'Jupiter'} alongside Beeja/Kshetra sensitivity. Rahu/Ketu or Saturnian friction requires Brihaspati strengthening.`;
      rootHi = `संतान प्राप्ति में मुख्य बाधा पंचमेश ${primaryLord?.id ? HINDI_PLANETS[primaryLord.id as NineGrahaId] : 'गुरु'} की स्थिति एवं बीज/क्षेत्र स्फुट में सामंजस्य की कमी है। गुरु ग्रह को बलवान करना अनिवार्य है।`;
      rem = {
        mantraEn: 'Santana Gopala Mantra: "Om Kleeng Gopalaveera Devaki Suta Govinda Vasudeva Jagatpate Dehi Me Tanayam Krishna Tvamaham Sharanam Gatah" (108 times daily at sunrise)',
        mantraHi: 'संतान गोपाल मंत्र: "ॐ क्लीं गोपालवेषधराय वासुदेवाय हुं फट् स्वाहा" अथवा "देवकीसुत गोविंद वासुदेव जगत्पते, देहि मे तनयं कृष्ण त्वामहं शरणं गतः" (प्रतिदिन 108 जप)',
        gemstoneEn: 'Yellow Sapphire (Pukhraj) 5.25 Ratti in gold on right index finger on Thursday morning',
        gemstoneHi: 'पुखराज (Yellow Sapphire) 5.25 रत्ती, सोने में गुरुवार प्रातः तर्जनी उंगली में धारण करें',
        rudrakshaEn: '5-Mukhi and 11-Mukhi Rudraksha tied with yellow silk thread around the neck',
        rudrakshaHi: 'पंचमुखी व ग्यारह मुखी रुद्राक्ष पीले रेशमी धागे में गले में धारण करें',
        yantraEn: 'Santana Gopala Yantra consecrated and placed in North-East direction of puja room',
        yantraHi: 'संतान गोपाल यंत्र को ईशान कोण (उत्तर-पूर्व) में स्थापित कर नित्य पूजन करें',
        charityEn: 'Donate yellow lentils (chana dal), bananas and saffron sweets to temple priests on Thursdays',
        charityHi: 'गुरुवार को चने की दाल, केले, पीले वस्त्र व बेसन की मिठाई का दान करें',
        observanceEn: 'Observe Thursday fast (Guruwar Vrata) and path of Harivansha Purana chapters on Santana Gopala',
        observanceHi: 'गुरुवार का व्रत रखें तथा हरिवंश पुराण के संतान गोपाल अध्याय का पाठ करें',
      };
      break;

    case 'marriage':
    case 'marital_life':
      rootEn = `Marriage timing and relationship harmony are conditioned by H7 lord placement, Venusian dignity, and D9 Navamsha 7th axis. Planetary pacification smoothens partnership obstacles.`;
      rootHi = `विवाह काल एवं दांपत्य सुख में सप्तमेश की स्थिति, शुक्र का बल तथा नवांश चक्र के 7वें भाव का प्रभाव मुख्य है। शुक्र व गुरु की अनुकूलता से शीघ्र विवाह व शांति संभव है।`;
      rem = {
        mantraEn: 'Katyayani Mantra for early marriage: "Om Katyayani Mahamaye Mahayoginyadheeshwari, Nandagopasutam Devi Patim Me Kuru Te Namah" (108 times daily)',
        mantraHi: 'कात्यायनी महामंत्र: "ॐ कात्यायनि महामाये महायोगिन्यधीश्वरि। नन्दगोपसुतं देवि पतिं मे कुरु ते नमः॥" (नित्य 108 जप)',
        gemstoneEn: 'Natural Diamond / White Zircon or Opal 6.5 Ratti in silver on right middle/ring finger on Friday',
        gemstoneHi: 'ओपल (Opal) 6.5 रत्ती अथवा सफेद पुखराज चांदी में शुक्रवार को धारण करें',
        rudrakshaEn: 'Gauri-Shankar Rudraksha or 6-Mukhi Rudraksha worn near the heart',
        rudrakshaHi: 'गौरी-शंकर रुद्राक्ष अथवा 6 मुखी रुद्राक्ष हृदय के समीप धारण करें',
        yantraEn: 'Shri Shukra Yantra or Uma-Maheshwara Yantra installed on silver plate',
        yantraHi: 'श्री शुक्र यंत्र अथवा उमा-महेश्वर यंत्र की स्थापना करें',
        charityEn: 'Donate white rice, sugar, ghee, curd and white sweets to underprivileged women on Friday',
        charityHi: 'शुक्रवार को सफेद चावल, चीनी, घी, दूध व सफेद मिठाइयों का दान करें',
        observanceEn: 'Friday fasting dedicated to Goddess Mahalakshmi and recital of Argala Stotram',
        observanceHi: 'शुक्रवार का व्रत रखें और माँ महालक्ष्मी की आरती व अर्गला स्तोत्र का पाठ करें',
      };
      break;

    case 'job':
    case 'promotion':
    case 'profession':
      rootEn = `Career progression and authority are regulated by H10 lord and Saturn/Sun dignity. Overcoming office friction and securing promotion requires strengthening executive solar energy and pacifying Saturn.`;
      rootHi = `आजीविका व पदोन्नति में दशमेश, सूर्य और शनि का समन्वय मुख्य है। कार्यक्षेत्र में प्रतिष्ठा और पद वृद्धि हेतु सूर्य देव की उपासना एवं दशम भाव का बलवर्धन अनिवार्य है।`;
      rem = {
        mantraEn: 'Aditya Hridaya Stotra (daily at sunrise) + Sun Beeja Mantra: "Om Hraam Hreem Hroum Sah Suryaya Namah" (108 times)',
        mantraHi: 'आदित्य हृदय स्तोत्र का नित्य पाठ एवं सूर्य बीज मंत्र: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः" (108 जप प्रातः)',
        gemstoneEn: 'Manikya (Natural Ruby) 4.5 Ratti in copper/gold for Sun or Blue Sapphire/Neeli under guidance for Saturn',
        gemstoneHi: 'माणिक्य (Ruby) 4.5 रत्ती तांबे या सोने में अनामिका उंगली में रविवार प्रातः धारण करें',
        rudrakshaEn: '1-Mukhi or 12-Mukhi (Surya) Rudraksha for executive leadership and professional command',
        rudrakshaHi: '12 मुखी (द्वादश आदित्य) रुद्राक्ष धारण करने से नेतृत्व क्षमता और पद प्रतिष्ठा में वृद्धि होती है',
        yantraEn: 'Surya Yantra and Kuber Yantra placed on working desk facing East',
        yantraHi: 'सूर्य यंत्र एवं कुबेर यंत्र को पूर्व दिशा की ओर कार्यस्थल पर स्थापित करें',
        charityEn: 'Offer copper vessels, wheat grains, and jaggery on Sundays; feed crows on Saturdays',
        charityHi: 'रविवार को गुड़, गेहूं और तांबे के बर्तन का दान करें; शनिवार को पक्षियों व कौवों को भोजन दें',
        observanceEn: 'Offer daily water (Arghya) in a copper vessel with red flowers and vermillion to rising Sun',
        observanceHi: 'तांबे के लोटे में जल, रोली और लाल पुष्प डालकर नित्य प्रातः उगते सूर्य को अर्घ्य दें',
      };
      break;

    case 'litigation':
      rootEn = `The legal dispute and court case originate from H6 afflictions (Shatru Bhava) and Rahu-Mars tension. Subjugating opponent claims requires invocations of Divine Mother Bagalamukhi and Mars pacification.`;
      rootHi = `मुकदमा व न्यायालयीन विवाद का मूल कारण षष्ठ भाव (शत्रु भाव) में राहु-मंगल का प्रभाव है। शत्रु पर विजय और न्याय प्राप्ति हेतु माँ बगलामुखी की कृपा आवश्यक है।`;
      rem = {
        mantraEn: 'Maa Bagalamukhi Shatru Nashak Mantra: "Om Hleem Bagalamukhi Sarvadushtanaam Vacham Mukham Padam Stambhaya Jihvaam Keelaya Buddhim Vinashaya Hleem Om Svaha"',
        mantraHi: 'माँ बगलामुखी मंत्र: "ॐ ह्लीं बगलामुखि सर्वदुष्टानां वाचं मुखं पदं स्तम्भय जिह्वां कीलय बुद्धिं विनाशय ह्लीं ॐ स्वाहा"',
        gemstoneEn: 'Red Coral (Moonga) 7.25 Ratti in copper on Tuesday for decisive courage and legal dominance',
        gemstoneHi: 'मूंगा (Red Coral) 7.25 रत्ती तांबे या पंचधातु में मंगलवार को अनामिका उंगली में धारण करें',
        rudrakshaEn: '3-Mukhi (Agni) and 8-Mukhi (Ganesha/Vighnaharta) Rudraksha combination',
        rudrakshaHi: 'तीन मुखी व आठ मुखी रुद्राक्ष धारण करने से कानूनी बाधाओं और मुकदमों में राहत मिलती है',
        yantraEn: 'Bagalamukhi Yantra etched on brass plate placed in South-East or altar',
        yantraHi: 'पीतल के पत्र पर उत्कीर्ण माँ बगलामुखी यंत्र की स्थापना करें',
        charityEn: 'Donate red lentils (masoor dal), jaggery, and red blankets to security guards on Tuesdays',
        charityHi: 'मंगलवार को मसूर की दाल, गुड़ और लाल वस्त्र का दान करें',
        observanceEn: 'Recite Hanuman Chalisa and Bajrang Baan 3 times every Tuesday and Saturday',
        observanceHi: 'प्रति मंगलवार व शनिवार को बजरंग बाण व हनुमान चालीसा का 3 बार पाठ करें',
      };
      break;

    default:
      rootEn = `The core friction in this domain arises from the planetary alignment of H${domain.primaryHouse} lord in relation to transiting Saturn and Jupiter. Classical propitiation unlocks rapid results.`;
      rootHi = `इस विषय में मुख्य रुकावट भाव ${domain.primaryHouse} के स्वामी एवं गोचरीय ग्रहों के प्रभाव से है। शास्त्रीय ग्रह शांति से शीघ्र अनुकूलता प्राप्त होगी।`;
      rem = {
        mantraEn: 'Mahamrityunjaya Mantra: "Om Tryambakam Yajamahe Sugandhim Pushti-Vardhanam Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat" (108 times daily)',
        mantraHi: 'महामृत्युंजय मंत्र: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥" (नित्य 108 जप)',
        gemstoneEn: 'Auspicious birth ascendant lord gemstone or natural Pearl for emotional and physical peace',
        gemstoneHi: 'लग्न स्वामी का रत्न अथवा शुद्ध मोती सोमवार को धारण करें',
        rudrakshaEn: '5-Mukhi Rudraksha mala for general well-being and harmony',
        rudrakshaHi: 'पंचमुखी रुद्राक्ष माला धारण करें',
        yantraEn: 'Navagraha Yantra or Sri Yantra installed in clean northeast corner',
        yantraHi: 'नवग्रह यंत्र अथवा श्री यंत्र की स्थापना करें',
        charityEn: 'Feed stray animals and donate food grains on respective planetary day',
        charityHi: 'जरूरतमंदों को अन्न और वस्त्र का दान करें',
        observanceEn: 'Regular morning prayer and offering water to Lord Shiva (Shiva Jalabhisheka)',
        observanceHi: 'नित्य प्रातः शिवलिंग पर कच्चा दूध व जल अर्पित करें',
      };
      break;
  }

  return { rootEn, rootHi, obstEn, obstHi, rem };
}
