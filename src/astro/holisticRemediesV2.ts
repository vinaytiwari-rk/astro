/**
 * holisticRemediesV2.ts — Rule-Driven, Traceable 4-Layer Remedy Engine (v3)
 *
 * ZERO hardcoded copy-paste per planet. Remedies are dynamically selected from:
 *   - Actual Bhava placement (H1–H12)
 *   - House ownership (Lagna / Trikona / Kendra / Dusthana 6-8-12 / Maraka 2-7 / Badhaka)
 *   - Avastha & Strength (Dignity, Combust, Retrograde, Shadbala ratio)
 *   - Actual Conjunctions & Oppositions (Rahu, Ketu, Saturn, Mars)
 *   - Active Vimshottari MD → AD → PD & real end dates
 *   - Live Gochar (Sade Sati / Dhaiya / transit house)
 *   - Selected Problem Focus
 *
 * 4 Cleanly Separated Layers:
 *   1. Classical Vedic (BPHS / Jaimini / Mantra Shastra)
 *   2. Lok Parampara / Lal Kitab / Household (rule-triggered, never static spam; NO herb ingestion!)
 *   3. Shakun Shastra (Traditional Mindfulness Cue — calm, non-fear-based folklore)
 *   4. Evidence-Based Psychological / Scientific Habit (verified citations: Balban 2023, Gollwitzer 2006, Lally 2010)
 */

import {
  DEITY_AVATAR_TABLE,
  evaluateNoDonateWarnings,
  evaluateSixFactorAffliction,
  GEMSTONE_COMPATIBILITY_RULES,
  getSignElementRemedyMode,
  MALA_YANTRA_BY_PLANET,
  MANDALA_DURATION_RULE,
  PLANETARY_VRATA_GUIDE,
  RUDRAKSHA_BY_PLANET,
  type DeityTraditionEntry,
  type MalaYantraMapping,
  type NoDonateWarning,
  type PlanetaryVrataGuide,
  type RudrakshaMapping,
  type SignElementRemedyMode,
  type SixFactorAfflictionResult,
} from './classicalRemediesCatalog';
import { NINE_GRAHAS, SIGNS } from './constants';
import { findActiveDashaPath } from './dasha';
import { computeJaimini } from './jaimini';
import { getLalKitab1952Ref, type LalKitab1952HouseRef } from './lalKitab1952Index';
import { computeSiderealTransitsAtMs } from './pdfGapEngines';
import { getConstructiveChanneling, type ConstructiveChannelingItem } from './superDynamicRemedies';
import { formatLocalDateTimeFromUtc } from './time';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';

export type RemedyBucket = 'strengthen' | 'pacify' | 'never_boost';
export type RemedyProblemFocus =
  | 'dasha_gochar'
  | 'finance_wealth'
  | 'career_job'
  | 'marriage_harmony'
  | 'health_stress'
  | 'education_focus'
  | 'court_obstacles'
  | 'spiritual_peace';

export type SourceTradition =
  | 'BPHS'
  | 'Jaimini Upadesha Sutra'
  | 'Traditional Stotra'
  | 'Lal Kitab / Lok Parampara'
  | 'Shakun Shastra (Folklore)'
  | 'Evidence-Based Science';

export interface PlanetDiagnosis {
  planet: NineGrahaId;
  bucket: RemedyBucket;
  priorityScore: number;
  natalHouse: number;
  ownedHouses: number[];
  dignity: string;
  shadbalaRatio: number | null;
  isCombust: boolean;
  isRetrograde: boolean;
  isActiveMd: boolean;
  isActiveAd: boolean;
  isActivePd: boolean;
  conjunctMalefics: NineGrahaId[];
  transitHouseFromMoon: number | null;
  transitHouseFromLagna: number | null;
  reasonsEn: string[];
  reasonsHi: string[];
  // Exact Timing: Kab start karna hai & Kab tak karna hai
  startTimingEn: string;
  startTimingHi: string;
  durationEn: string;
  durationHi: string;
  // Layer 1: Classical Vedic
  twoMinDailyEn: string;
  twoMinDailyHi: string;
  weeklySevaEn: string;
  weeklySevaHi: string;
  behavioralVowEn: string;
  behavioralVowHi: string;
  optionalRootEn: string;
  optionalRootHi: string;
  mantraDevanagari: string;
  mantraTranslit: string;
  mantraCount: number;
  // Layer 2: Rule-Triggered Lok Parampara / Lal Kitab / Household (empty if not triggered!)
  lokParamparaEn: string | null;
  lokParamparaHi: string | null;
  lokParamparaProofEn: string | null;
  lokParamparaProofHi: string | null;
  // Layer 3: Shakun Shastra Mindfulness Cue (optional traditional folklore)
  shakunCueEn: string;
  shakunCueHi: string;
  // Layer 4: Evidence-Based Psychological / Scientific Tool + Verified Citation
  scienceToolTitleEn: string;
  scienceToolTitleHi: string;
  scienceToolActionEn: string;
  scienceToolActionHi: string;
  scienceCitation: string;
  lalKitabRef: LalKitab1952HouseRef;
  sourceTag: SourceTradition;
  // Classical Remedies Catalog enrichments (ZERO author names)
  elementRemedyMode: SignElementRemedyMode;
  sixFactorAffliction: SixFactorAfflictionResult;
  rudraksha: RudrakshaMapping;
  malaYantra: MalaYantraMapping;
  vrataGuide: PlanetaryVrataGuide;
  deityTraditions: DeityTraditionEntry;
  constructiveChanneling: ConstructiveChannelingItem;
}

export interface StotraRecommendation {
  id: string;
  nameEn: string;
  nameHi: string;
  deityEn: string;
  deityHi: string;
  sanskritVerse: string;
  translit: string;
  meaningEn: string;
  meaningHi: string;
  recommendedCount: number;
  timingEn: string;
  timingHi: string;
  sourceTag: SourceTradition;
  focusMatch: RemedyProblemFocus[];
}

export interface HolisticRemediesV2Report {
  activeMd: NineGrahaId;
  activeAd: NineGrahaId;
  activePd: NineGrahaId | null;
  activeAdEndDate: string | null;
  activePdEndDate: string | null;
  mdAdAxis: string;
  mdAdTone: 'harmonious' | 'mixed' | 'challenging';
  sadeSatiStatusEn: string;
  sadeSatiStatusHi: string;
  isSadeSatiOrDhaiya: boolean;
  problemFocus: RemedyProblemFocus;
  problemLabelEn: string;
  problemLabelHi: string;
  focusHouses: number[];
  priorityPlanets: PlanetDiagnosis[];
  allDiagnoses: PlanetDiagnosis[];
  strengthenPlanets: PlanetDiagnosis[];
  pacifyPlanets: PlanetDiagnosis[];
  neverBoostPlanets: PlanetDiagnosis[];
  colors: {
    favorable: Array<{ nameEn: string; nameHi: string; hex: string; planet: NineGrahaId }>;
    avoid: Array<{ nameEn: string; nameHi: string; hex: string; planet: NineGrahaId }>;
    conflictNoteEn: string | null;
    conflictNoteHi: string | null;
  };
  ishtaDevata: {
    deityEn: string;
    deityHi: string;
    akPlanet: NineGrahaId;
    karakamshaSignName: string;
    twelfthLord: SevenPlanetId;
    mantraDevanagari: string;
    mantraTranslit: string;
    reasonEn: string;
    reasonHi: string;
    sourceTag: 'Jaimini Upadesha Sutra';
  };
  stotras: StotraRecommendation[];
  kitchenHabits: Array<{
    titleEn: string;
    titleHi: string;
    stepEn: string;
    stepHi: string;
    planet: NineGrahaId;
    proofEn: string;
    proofHi: string;
    sourceTag: 'Lal Kitab / Lok Parampara';
  }>;
  noDonateWarnings: NoDonateWarning[];
  gemstoneCompatibility: typeof GEMSTONE_COMPATIBILITY_RULES;
  mandalaRule: typeof MANDALA_DURATION_RULE;
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

const PLANET_META: Record<
  NineGrahaId,
  {
    colorEn: string;
    colorHi: string;
    hex: string;
    dayEn: string;
    dayHi: string;
    timeEn: string;
    timeHi: string;
    rootEn: string;
    rootHi: string;
    mantraDev: string;
    mantraTr: string;
    vowEn: string;
    vowHi: string;
    sevaEn: string;
    sevaHi: string;
    dailyEn: string;
    dailyHi: string;
  }
> = {
  Sun: {
    colorEn: 'Saffron / Warm Copper',
    colorHi: 'केसरिया / तांबई',
    hex: '#c2410c',
    dayEn: 'Sunday (Shukla Paksha preferred)',
    dayHi: 'रविवार (शुक्ल पक्ष श्रेष्ठ)',
    timeEn: 'Sunrise (Sun Hora)',
    timeHi: 'सूर्योदय वेला (सूर्य होरा)',
    rootEn: 'Belpatra (Bael) root — external only',
    rootHi: 'बेलपत्र की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ घृणिः सूर्याय नमः',
    mantraTr: 'Om Ghrinih Suryaya Namah',
    vowEn: 'Keep promises, respect father/mentors, maintain punctuality at sunrise.',
    vowHi: 'पिता/गुरुजनों का सम्मान करें, समय पालन रखें और सूर्योदय पर अनुशासित दिनचर्या अपनाएँ।',
    sevaEn: 'Donate wheat or jaggery to someone in need on Sunday.',
    sevaHi: 'रविवार को गेहूँ या गुड़ का दान करें।',
    dailyEn: 'Offer plain water to the morning Sun for 1 minute.',
    dailyHi: 'प्रातः सूर्यदेव को तांबे के पात्र से 1 मिनट सादा जल अर्घ्य दें।',
  },
  Moon: {
    colorEn: 'Silver / Soft White',
    colorHi: 'चांदी / सौम्य श्वेत',
    hex: '#e2e8f0',
    dayEn: 'Monday (Shukla Paksha preferred)',
    dayHi: 'सोमवार (शुक्ल पक्ष श्रेष्ठ)',
    timeEn: 'Morning or twilight (Moon Hora)',
    timeHi: 'प्रातः या संध्या (चंद्र होरा)',
    rootEn: 'Khirni root — external only',
    rootHi: 'खिरनी की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ सों सोमाय नमः',
    mantraTr: 'Om Som Somaya Namah',
    vowEn: 'Protect sleep hygiene, care for mother/elders, avoid late-night reactive arguments.',
    vowHi: 'नींद नियमित रखें, माता व बड़ों की सेवा करें और रात्रि में क्रोध/वाद-विवाद से बचें।',
    sevaEn: 'Offer clean drinking water, rice, or milk to needy families on Monday.',
    sevaHi: 'सोमवार को जल, चावल या दूध का दान करें।',
    dailyEn: 'Practice 2 minutes of calm deep breathing before sleep.',
    dailyHi: 'सोने से पहले 2 मिनट शांत दीर्घ श्वास लें।',
  },
  Mars: {
    colorEn: 'Muted Coral / Terracotta',
    colorHi: 'मूंगा / टेराकोटा लाल',
    hex: '#b91c1c',
    dayEn: 'Tuesday',
    dayHi: 'मंगलवार',
    timeEn: 'Morning after sunrise (Mars Hora)',
    timeHi: 'प्रातः सूर्योदय के बाद (मंगल होरा)',
    rootEn: 'Anantmool root — external only',
    rootHi: 'अनंतमूल की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ अं अंगारकाय नमः',
    mantraTr: 'Om Ang Angarakaya Namah',
    vowEn: 'Channel anger into physical exercise, avoid impulsive quarrels, support younger siblings.',
    vowHi: 'क्रोध को व्यायाम में लगाएँ, उतावले झगड़े टालें और छोटे भाई-बहनों का सहयोग करें।',
    sevaEn: 'Share red lentils (masoor dal) or food on Tuesday.',
    sevaHi: 'मंगलवार को मसूर दाल या भोजन का दान करें।',
    dailyEn: 'Recite Hanuman Chalisa once or do 2 min brisk movement.',
    dailyHi: 'हनुमान चालीसा का 1 पाठ या 2 मिनट शारीरिक गतिविधि करें।',
  },
  Mercury: {
    colorEn: 'Forest / Emerald Green',
    colorHi: 'हरा / पन्ना रंग',
    hex: '#15803d',
    dayEn: 'Wednesday',
    dayHi: 'बुधवार',
    timeEn: 'Morning (Mercury Hora)',
    timeHi: 'प्रातः (बुध होरा)',
    rootEn: 'Vidhara root — external only',
    rootHi: 'विधारा की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ बुं बुधाय नमः',
    mantraTr: 'Om Bum Budhaya Namah',
    vowEn: 'Practice honest speech, double-check written commitments, keep desk & records organized.',
    vowHi: 'सत्य व मधुर वाणी बोलें, लिखित समझौते ध्यान से जाँचें और दस्तावेज व्यवस्थित रखें।',
    sevaEn: 'Feed green fodder to cows or donate books/stationery to students on Wednesday.',
    sevaHi: 'बुधवार को गाय को हरा चारा खिलाएँ या विद्यार्थियों को पुस्तकें दें।',
    dailyEn: 'Read or journal calmly for 2 minutes to clear mental clutter.',
    dailyHi: 'मन की स्पष्टता हेतु 2 मिनट शांत अध्ययन या डायरी लेखन करें।',
  },
  Jupiter: {
    colorEn: 'Warm Ochre / Turmeric Gold',
    colorHi: 'हल्दी पीला / केसरिया पीतांबर',
    hex: '#a16207',
    dayEn: 'Thursday (Shukla Paksha preferred)',
    dayHi: 'गुरुवार (शुक्ल पक्ष श्रेष्ठ)',
    timeEn: 'Morning (Jupiter Hora)',
    timeHi: 'प्रातः (गुरु होरा)',
    rootEn: 'Banana root / turmeric knot — external only',
    rootHi: 'केले की जड़ / साबुत हल्दी गांठ — केवल बाहरी धारण',
    mantraDev: 'ॐ बृं बृहस्पतये नमः',
    mantraTr: 'Om Brim Brihaspataye Namah',
    vowEn: 'Honor teachers, avoid arrogance, mentor someone younger in ethical skills.',
    vowHi: 'गुरुजनों का सम्मान करें, अहंकार त्यागें और किसी जरूरतमंद को निस्वार्थ मार्गदर्शन दें।',
    sevaEn: 'Donate chana dal, turmeric, or educational material on Thursday.',
    sevaHi: 'गुरुवार को चना दाल, हल्दी या शिक्षण सामग्री का दान करें।',
    dailyEn: 'Apply a small turmeric/saffron tilak or recite Guru mantra 21 times.',
    dailyHi: 'प्रातः हल्दी/केसर तिलक लगाएँ या गुरु मंत्र का 21 बार स्मरण करें।',
  },
  Venus: {
    colorEn: 'Soft Pearl / Blush Ivory',
    colorHi: 'सौम्य मोती / हल्का गुलाबी',
    hex: '#db2777',
    dayEn: 'Friday (Shukla Paksha preferred)',
    dayHi: 'शुक्रवार (शुक्ल पक्ष श्रेष्ठ)',
    timeEn: 'Morning or dusk (Venus Hora)',
    timeHi: 'प्रातः या संध्या (शुक्र होरा)',
    rootEn: 'Arandi / Sarponkha root — external only',
    rootHi: 'अरंडी / सरपोंखा की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ शुं शुक्राय नमः',
    mantraTr: 'Om Shum Shukraya Namah',
    vowEn: 'Respect women and spouse, practice cleanliness, gratitude, and financial moderation.',
    vowHi: 'जीवनसाथी व महिलाओं का सम्मान करें, स्वच्छता रखें और खर्च में संतुलन अपनाएँ।',
    sevaEn: 'Offer white sweets, curd, or clean clothing to those in need on Friday.',
    sevaHi: 'शुक्रवार को दही, खीर या स्वच्छ वस्त्रों का दान करें।',
    dailyEn: 'Spend 2 minutes in gratitude and tidy your living space.',
    dailyHi: '2 मिनट आभार (gratitude) का भाव रखें और आसपास की जगह स्वच्छ रखें।',
  },
  Saturn: {
    colorEn: 'Deep Navy / Slate Blue',
    colorHi: 'गहरा नीला / स्लेटी नीला',
    hex: '#1e3a8a',
    dayEn: 'Saturday',
    dayHi: 'शनिवार',
    timeEn: 'After sunset (Sandhya / Saturn Hora)',
    timeHi: 'सूर्यास्त के बाद (शनि होरा)',
    rootEn: 'Shami root — external only',
    rootHi: 'शमी की जड़ — केवल बाहरी धारण',
    mantraDev: 'ॐ शं शनैश्चराय नमः',
    mantraTr: 'Om Sham Shanaischaraya Namah',
    vowEn: 'Be patient with delays, treat workers/elders with dignity, stay strictly honest.',
    vowHi: 'विलंब में धैर्य रखें, श्रमिकों व वृद्धों का सम्मान करें और पूर्ण ईमानदारी बरतें।',
    sevaEn: 'Offer black sesame, mustard oil, or cooked meal to laborers/needy on Saturday.',
    sevaHi: 'शनिवार को काले तिल, सरसों का तेल या भोजन जरूरतमंदों को दें।',
    dailyEn: 'Chant "Om Sham Shanaischaraya Namah" 21 times at dusk with humility.',
    dailyHi: 'सायंकाल शांति से "ॐ शं शनैश्चराय नमः" का 21 बार स्मरण करें।',
  },
  Rahu: {
    colorEn: 'Smoky Grey / Slate',
    colorHi: 'धूसर / स्लेटी',
    hex: '#475569',
    dayEn: 'Saturday or Wednesday',
    dayHi: 'शनिवार या बुधवार',
    timeEn: 'Dusk (Sandhya Kaal)',
    timeHi: 'संध्या समय',
    rootEn: 'White sandalwood piece — external only',
    rootHi: 'श्वेत चंदन का टुकड़ा — केवल बाहरी धारण',
    mantraDev: 'ॐ रां राहवे नमः',
    mantraTr: 'Om Ram Rahave Namah',
    vowEn: 'Avoid shortcuts, gossip, and obsessive doom-scrolling; keep living corners clutter-free.',
    vowHi: 'शॉर्टकट, अफवाहों और अत्यधिक स्क्रीन-समय से बचें; घर के कोने स्वच्छ रखें।',
    sevaEn: 'Feed stray dogs or offer food to sanitation workers on Saturday.',
    sevaHi: 'शनिवार को श्वान को भोजन दें या सफाई कर्मियों की सहायता करें।',
    dailyEn: 'Step away from screens for 15 minutes before bedtime.',
    dailyHi: 'सोने से 15 मिनट पहले मोबाइल/स्क्रीन बंद रखें।',
  },
  Ketu: {
    colorEn: 'Earthy Brown / Khaki',
    colorHi: 'मटमैला भूरा / खाकी',
    hex: '#78350f',
    dayEn: 'Tuesday or Thursday',
    dayHi: 'मंगलवार या गुरुवार',
    timeEn: 'Quiet morning hour',
    timeHi: 'प्रातः शांत समय',
    rootEn: 'Ashwagandha root — external only (DO NOT ingest)',
    rootHi: 'अश्वगंधा की जड़ — केवल बाहरी धारण (सेवन न करें)',
    mantraDev: 'ॐ कें केतवे नमः',
    mantraTr: 'Om Kem Ketave Namah',
    vowEn: 'Practice detachment from unnecessary drama, keep quiet reflection time daily.',
    vowHi: 'अनावश्यक बहस से दूर रहें और प्रतिदिन कुछ समय शांत आत्मचिंतन करें।',
    sevaEn: 'Feed stray dogs or donate warm blankets/earth-toned clothes.',
    sevaHi: 'श्वान को रोटी खिलाएँ या कंबल/वस्त्र दान करें।',
    dailyEn: 'Sit silently for 2 minutes focusing purely on natural breath.',
    dailyHi: '2 मिनट शांत बैठकर केवल स्वाभाविक श्वास पर ध्यान केंद्रित करें।',
  },
};

const PROBLEM_CONFIG: Record<
  RemedyProblemFocus,
  { labelEn: string; labelHi: string; houses: number[]; karakas: NineGrahaId[] }
> = {
  dasha_gochar: { labelEn: 'Active Dasha & Gochar Balance', labelHi: 'सक्रिय दशा व गोचर संतुलन', houses: [1, 9, 10], karakas: ['Saturn'] },
  finance_wealth: { labelEn: 'Finance, Income & Debt Relief', labelHi: 'धन, आय एवं ऋण मुक्ति', houses: [2, 11, 6], karakas: ['Jupiter', 'Venus'] },
  career_job: { labelEn: 'Career, Promotion & Stability', labelHi: 'करियर, पदोन्नति व स्थिरता', houses: [10, 6], karakas: ['Saturn', 'Sun'] },
  marriage_harmony: { labelEn: 'Marriage & Relationship Harmony', labelHi: 'विवाह एवं दांपत्य सामंजस्य', houses: [7], karakas: ['Venus', 'Jupiter'] },
  health_stress: { labelEn: 'Stress, Sleep & Vitality (Non-Medical)', labelHi: 'तनाव, निद्रा व ऊर्जा (गैर-चिकित्सीय)', houses: [1, 6, 8], karakas: ['Moon', 'Sun'] },
  education_focus: { labelEn: 'Education, Memory & Focus', labelHi: 'शिक्षा, स्मरण व एकाग्रता', houses: [4, 5], karakas: ['Mercury', 'Jupiter'] },
  court_obstacles: { labelEn: 'Obstacles, Disputes & Legal Relief', labelHi: 'बाधाएँ, विवाद व न्यायालय राहत', houses: [6], karakas: ['Mars', 'Saturn'] },
  spiritual_peace: { labelEn: 'Spiritual Peace & Clarity', labelHi: 'आध्यात्मिक शांति एवं स्पष्टता', houses: [9, 12], karakas: ['Jupiter', 'Ketu'] },
};

const ISHTA_DEITY_BY_LORD: Record<SevenPlanetId, { en: string; hi: string; mantraDev: string; mantraTr: string }> = {
  Sun: { en: 'Lord Rama / Surya Narayana', hi: 'प्रभु श्रीराम / सूर्य नारायण', mantraDev: 'ॐ ह्रीं सूर्याय नमः', mantraTr: 'Om Hreem Suryaya Namah' },
  Moon: { en: 'Goddess Parvati / Lord Krishna', hi: 'माँ गौरी / भगवान श्रीकृष्ण', mantraDev: 'ॐ नमो भगवते वासुदेवाय', mantraTr: 'Om Namo Bhagavate Vasudevaya' },
  Mars: { en: 'Lord Hanuman / Lord Narasimha', hi: 'श्री हनुमान जी / भगवान नृसिंह', mantraDev: 'ॐ हं हनुमते नमः', mantraTr: 'Om Ham Hanumate Namah' },
  Mercury: { en: 'Lord Vishnu / Lord Ganesha', hi: 'भगवान श्रीविष्णु / श्री गणेश', mantraDev: 'ॐ गं गणपतये नमः', mantraTr: 'Om Gam Ganapataye Namah' },
  Jupiter: { en: 'Lord Shiva / Dakshinamurthy / Vamana', hi: 'भगवान शिव / दक्षिणामूर्ति / गुरु', mantraDev: 'ॐ नमः शिवाय', mantraTr: 'Om Namah Shivaya' },
  Venus: { en: 'Goddess Maha Lakshmi / Parashurama', hi: 'माँ महालक्ष्मी / परशुराम', mantraDev: 'ॐ श्रीं महालक्ष्म्यै नमः', mantraTr: 'Om Shreem Mahalakshmyai Namah' },
  Saturn: { en: 'Lord Kaal Bhairava / Kurma / Hanuman', hi: 'भगवान काल भैरव / कूर्म अवतार / श्री हनुमान', mantraDev: 'ॐ भ्रं भैरवाय नमः', mantraTr: 'Om Bhram Bhairavaya Namah' },
};

const STOTRAS_DB: StotraRecommendation[] = [
  {
    id: 'mahamrityunjaya',
    nameEn: 'Maha Mrityunjaya Mantra',
    nameHi: 'महामृत्युंजय मंत्र',
    deityEn: 'Lord Shiva',
    deityHi: 'भगवान शिव',
    sanskritVerse: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥',
    translit: 'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam | Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat ||',
    meaningEn: 'Traditional Rigvedic prayer to Lord Shiva for resilience, inner steadiness, and protection during difficult cycles.',
    meaningHi: 'कठिन दशा व शारीरिक-मानसिक संकट में स्थिरता, धैर्य और रक्षा हेतु ऋग्वैदिक महामंत्र।',
    recommendedCount: 108,
    timingEn: 'Morning facing North-East (1 mala daily)',
    timingHi: 'प्रातः ईशान दिशा की ओर मुख कर (नित्य 1 माला)',
    sourceTag: 'Traditional Stotra',
    focusMatch: ['health_stress', 'dasha_gochar', 'spiritual_peace'],
  },
  {
    id: 'shani_dasharatha',
    nameEn: 'Dasharatha Krut Shani Stotra / Hanuman Chalisa',
    nameHi: 'दशरथकृत शनि स्तोत्र एवं हनुमान चालीसा',
    deityEn: 'Lord Shani & Sri Hanuman',
    deityHi: 'शनिदेव एवं श्री हनुमान जी',
    sanskritVerse: 'नमः कृष्णाय नीलाय शितिकण्ठनिभाय च। नमः कालाग्निरूपाय कृतान्ताय च वै नमः॥',
    translit: 'Namah Krishnaya Neelaya Shitikanthanibhaya Cha | Namah Kalagnirupaya Kritantaya Cha Vai Namah ||',
    meaningEn: 'Classical prayer seeking patience, fairness, and relief during Saturn Dasha, Sade Sati, or Dhaiya.',
    meaningHi: 'शनि दशा, साढ़े साती व ढैया के दौरान धैर्य, न्याय व बाधा मुक्ति हेतु शास्त्रीय स्तोत्र।',
    recommendedCount: 11,
    timingEn: 'Saturday evening after sunset',
    timingHi: 'शनिवार सूर्यास्त के पश्चात',
    sourceTag: 'Traditional Stotra',
    focusMatch: ['dasha_gochar', 'career_job', 'court_obstacles'],
  },
  {
    id: 'kanakadhara',
    nameEn: 'Kanakadhara Stotra',
    nameHi: 'कनकधारा स्तोत्रम्',
    deityEn: 'Goddess Maha Lakshmi',
    deityHi: 'माँ महालक्ष्मी',
    sanskritVerse: 'वन्दे वन्दारुमन्दारमिन्दिरामानन्दकन्दममृताम्बुधिमन्थनोत्थाम्।',
    translit: 'Vande Vandaruumandaramindiraamanandakandam-Amritambudhimantahnothaam |',
    meaningEn: 'Adi Shankaracharya hymn traditionally recited for abundance, stability, and overcoming financial stagnation.',
    meaningHi: 'आर्थिक स्थिरता और ऋण/मंदी निवारण हेतु आदि शंकराचार्य विरचित स्तोत्र।',
    recommendedCount: 1,
    timingEn: 'Friday evening at dusk',
    timingHi: 'शुक्रवार सायंकाल संध्या समय',
    sourceTag: 'Traditional Stotra',
    focusMatch: ['finance_wealth'],
  },
  {
    id: 'aditya_hridaya',
    nameEn: 'Aditya Hridaya Stotra',
    nameHi: 'आदित्य हृदय स्तोत्र',
    deityEn: 'Lord Surya Narayana',
    deityHi: 'भगवान सूर्य नारायण',
    sanskritVerse: 'ततो युद्धपरिश्रान्तं समरे चिन्तया स्थितम्। रावणं चाग्रतो दृष्ट्वा युद्धाय समुपस्थितम्॥',
    translit: 'Tato Yuddhaparishrantam Samare Chintaya Sthitam | Ravanam Chagrato Drishtva Yuddhaya Samupasthitam ||',
    meaningEn: 'Valmiki Ramayana hymn recited for clarity, confidence, leadership, and career momentum.',
    meaningHi: 'आत्मविश्वास, नेतृत्व व करियर में स्पष्टता हेतु वाल्मीकि रामायण वर्णित स्तोत्र।',
    recommendedCount: 1,
    timingEn: 'Sunday morning at sunrise',
    timingHi: 'रविवार प्रातः सूर्योदय के समय',
    sourceTag: 'Traditional Stotra',
    focusMatch: ['career_job', 'education_focus'],
  },
  {
    id: 'sankatanashana',
    nameEn: 'Sankatanashana Ganesha Stotra',
    nameHi: 'संकटनाशन श्री गणेश स्तोत्रम्',
    deityEn: 'Lord Ganesha',
    deityHi: 'श्री गणेश',
    sanskritVerse: 'प्रणम्य शिरसा देवं गौरीपुत्रं विनायकम्। भक्तावासं स्मरेन्नित्यमायुःकामार्थसिद्धये॥',
    translit: 'Pranamya Shirasa Devam Gauriputram Vinayakam | Bhaktavasam Smarennityam-Ayuhkamarthasiddhaye ||',
    meaningEn: 'Narada Purana prayer recited before key tasks to remove unnecessary friction and obstacles.',
    meaningHi: 'कार्यों में अनावश्यक बाधा व विघ्न निवारण हेतु नारद पुराणोक्त स्तोत्र।',
    recommendedCount: 3,
    timingEn: 'Morning before starting important work',
    timingHi: 'प्रातः महत्वपूर्ण कार्य आरंभ से पूर्व',
    sourceTag: 'Traditional Stotra',
    focusMatch: ['court_obstacles', 'education_focus', 'marriage_harmony'],
  },
];

function classifyAxis(signA: number, signB: number): { axis: string; tone: 'harmonious' | 'mixed' | 'challenging' } {
  const h = houseBetween(signA, signB);
  if (h === 1 || h === 3 || h === 11 || h === 5 || h === 9) {
    return { axis: h === 1 ? '1/1' : h === 3 || h === 11 ? '3/11' : '5/9', tone: 'harmonious' };
  }
  if (h === 6 || h === 8) return { axis: '6/8 (Shadashtaka)', tone: 'challenging' };
  if (h === 2 || h === 12) return { axis: '2/12 (Dvirdvadasa)', tone: 'challenging' };
  return { axis: h === 7 ? '1/7' : '4/10', tone: 'mixed' };
}

function selectScienceTool(
  planet: NineGrahaId,
  natalHouse: number,
  conjunctMalefics: NineGrahaId[],
  problemFocus: RemedyProblemFocus,
): { titleEn: string; titleHi: string; actionEn: string; actionHi: string; citation: string } {
  if (problemFocus === 'health_stress' || planet === 'Moon' || conjunctMalefics.includes('Rahu') || natalHouse === 12) {
    return {
      titleEn: 'Cyclic Sighing (Physiological Sigh — 5 min/day)',
      titleHi: 'साइक्लिक साइइंग श्वास तकनीक (5 मिनट/दिन)',
      actionEn: 'Two quick inhales through the nose followed by one slow, extended exhale through the mouth for 5 minutes daily.',
      actionHi: 'नाक से दो बार गहरी श्वास लें और मुँह से एक लंबी, धीमी श्वास बाहर छोड़ें — नित्य 5 मिनट।',
      citation: 'Balban et al. (2023), Cell Reports Medicine (Stanford RCT, n=108)',
    };
  }
  if (planet === 'Mars' || conjunctMalefics.includes('Mars') || problemFocus === 'court_obstacles') {
    return {
      titleEn: '“If–Then” Response Delay (90-Second Cool-Down)',
      titleHi: '“यदि–तो” प्रतिक्रिया विलंब (90 सेकंड ठहराव)',
      actionEn: 'Rule: "If I feel anger or urge to argue, THEN I pause 90 seconds, drink water, and reply after 10 minutes."',
      actionHi: 'नियम: "यदि क्रोध आए या बहस की इच्छा हो, तो मैं 90 सेकंड रुककर पानी पिऊँगा और 10 मिनट बाद उत्तर दूँगा।"',
      citation: 'Gollwitzer & Sheeran (2006), Adv. Exp. Social Psychology (94-test meta-analysis, d=0.65)',
    };
  }
  if (problemFocus === 'finance_wealth' || natalHouse === 2 || natalHouse === 11) {
    return {
      titleEn: '48-Hour Spending Freeze & Micro-Logging',
      titleHi: '48-घंटे खर्च विराम एवं दैनिक व्यय लॉग',
      actionEn: 'If considering any non-essential purchase, write it down and wait 48 hours. Log every expense daily for 66 days to build automatic awareness.',
      actionHi: 'अनावश्यक खरीदारी से पहले 48 घंटे प्रतीक्षा करें और नित्य खर्च लिखें।',
      citation: 'Lally et al. (2010), European J. Social Psychology (avg. 66 days to habit automaticity)',
    };
  }
  if (problemFocus === 'marriage_harmony' || natalHouse === 7) {
    return {
      titleEn: 'Pause–Paraphrase Dialogue Cue',
      titleHi: 'विराम–दोहराव संवाद नियम',
      actionEn: 'Rule: "If a disagreement starts, THEN summarize the other person’s point in one calm sentence before stating mine."',
      actionHi: 'नियम: "यदि मतभेद उठे, तो अपनी बात कहने से पहले सामने वाले की बात एक शांत वाक्य में दोहराएँ।"',
      citation: 'Gollwitzer & Sheeran (2006), Implementation Intentions (d=0.65)',
    };
  }
  return {
    titleEn: 'If–Then Time Blocking (Single-Tasking Habit)',
    titleHi: 'यदि–तो समय ब्लॉक (एक समय में एक कार्य)',
    actionEn: 'Rule: "If it is 9:00 AM (or start of work), THEN I complete one priority task for 25 minutes with phone in another room."',
    actionHi: 'नियम: "सुबह कार्य शुरू होते ही फ़ोन दूर रखकर 25 मिनट केवल 1 सबसे ज़रूरी काम पूरा करें।"',
    citation: 'Gollwitzer & Sheeran (2006) + Lally et al. (2010), Habit Automaticity',
  };
}

function selectRuleTriggeredLokParampara(
  planet: NineGrahaId,
  natalHouse: number,
  ownedHouses: number[],
  conjunctMalefics: NineGrahaId[],
  isCombust: boolean,
  isSadeSati: boolean,
): { en: string | null; hi: string | null; proofEn: string | null; proofHi: string | null } {
  const dusthana = [6, 8, 12].includes(natalHouse) || ownedHouses.some((h) => [6, 8, 12].includes(h));

  if (planet === 'Mercury' && dusthana) {
    return {
      en: 'Keep nasal passages clean (warm saline steam/gentle hygiene) + external alum (fitkari) oral rinse only (never ingest).',
      hi: 'नाक साफ़ व स्वच्छ रखें (गुनगुनी भाप/स्वच्छता) तथा फिटकरी से केवल बाहरी कुल्ला/स्वच्छता (सेवन न करें)।',
      proofEn: `Triggered because Mercury occupies/rules Dusthana (H${natalHouse}, owns H${ownedHouses.join(',')}).`,
      proofHi: `लागू कारण: बुध दुःस्थान भाव ${natalHouse} में स्थित/स्वामी है।`,
    };
  }
  if (conjunctMalefics.includes('Rahu') || (planet === 'Rahu' && [1, 4, 8, 12].includes(natalHouse))) {
    return {
      en: 'Weekly rock-salt (sendha namak) floor mopping & clutter-free bedroom corners + grey/slate wrist thread reminder.',
      hi: 'सप्ताह में एक बार सेंधा नमक से पोंछा लगाएँ, शयनकक्ष के कोने साफ़ रखें और धूसर/स्लेटी धागा स्मरण हेतु धारण करें।',
      proofEn: `Triggered because ${planet} is conjoined Rahu or Rahu occupies H${natalHouse}.`,
      proofHi: `लागू कारण: ${planet} पर राहु की युति या राहु भाव ${natalHouse} में स्थित है।`,
    };
  }
  if ((planet === 'Saturn' || planet === 'Ketu') && (isSadeSati || dusthana)) {
    return {
      en: 'Keep hair/nails neat & short (simplicity discipline) + Saturday dark-blue thread cue + honest service to elders/workers.',
      hi: 'बाल व नाखून साफ़/संयमित रखें (सादगी अनुशासन), गहरा नीला धागा स्मरण हेतु और वृद्धों/श्रमिकों का सम्मान।',
      proofEn: `Triggered because ${planet} is in Sade Sati/Dhaiya or Dusthana H${natalHouse}.`,
      proofHi: `लागू कारण: ${planet} साढ़े साती/ढैया या दुःस्थान भाव ${natalHouse} में है।`,
    };
  }
  if (planet === 'Mars' && (dusthana || conjunctMalefics.includes('Saturn') || conjunctMalefics.includes('Rahu'))) {
    return {
      en: 'Tie a red kalava thread on right wrist as a calm-speech reminder + Tuesday masoor dal donation.',
      hi: 'शांत वाणी के स्मरण हेतु दाईं कलाई पर लाल कलावा बाँधें + मंगलवार मसूर दाल दान।',
      proofEn: `Triggered because Mars faces Dusthana/malefic conjunction (${conjunctMalefics.join(', ') || `H${natalHouse}`}).`,
      proofHi: `लागू कारण: मंगल दुःस्थान या क्रूर ग्रह युति में है।`,
    };
  }
  if (isCombust) {
    return {
      en: 'Keep remedies gentle — morning sunlight exposure + clean workspace; avoid harsh fasting or heavy rituals.',
      hi: 'उपाय सौम्य रखें — प्रातः हल्की धूप व स्वच्छ कार्यस्थल; कठोर उपवास या उग्र अनुष्ठान न करें।',
      proofEn: `Triggered because ${planet} is combust near Sun.`,
      proofHi: `लागू कारण: ${planet} सूर्य से अस्त है।`,
    };
  }
  return { en: null, hi: null, proofEn: null, proofHi: null };
}

function selectShakunCue(planet: NineGrahaId, natalHouse: number): { en: string; hi: string } {
  if ([6, 8, 12].includes(natalHouse)) {
    return {
      en: 'Mindfulness cue (Shakun folklore): Pause calmly at your doorstep for 10 seconds before leaving — check keys, breath, and intention instead of rushing.',
      hi: 'सजगता संकेत (शकुन परंपरा): घर से निकलने से पहले द्वार पर 10 सेकंड शांत रुकें — श्वास, उद्देश्य और ज़रूरी वस्तुएँ जाँचें।',
    };
  }
  if (planet === 'Saturn' || planet === 'Rahu') {
    return {
      en: 'Mindfulness cue (Shakun folklore): If small delays repeat in the morning, treat it as a signal to slow down and double-check details — not a bad omen.',
      hi: 'सजगता संकेत (शकुन परंपरा): यदि सुबह बार-बार छोटे विलंब हों, तो इसे डर नहीं बल्कि गति धीमी कर ध्यान से जाँच करने का संकेत मानें।',
    };
  }
  return {
    en: 'Mindfulness cue (Shakun folklore): Keep your entrance clean, well-lit, and calm at dusk (Sandhya) to reinforce order and clarity.',
    hi: 'सजगता संकेत (शकुन परंपरा): संध्या समय घर का प्रवेश द्वार स्वच्छ व प्रकाशित रखें — यह मन में व्यवस्था व स्पष्टता लाता है।',
  };
}

export function computeHolisticRemediesV2(
  chart: ChartData,
  problemFocus: RemedyProblemFocus = 'dasha_gochar',
  nowMs: number = Date.now(),
): HolisticRemediesV2Report {
  const lagnaSign = chart.ascendant.signIndex;
  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? lagnaSign;
  const tzOffset = chart.offsetMinutesUsed ?? 0;

  const activePath = findActiveDashaPath(chart.vimshottari, nowMs);
  const activeMd = (activePath[0]?.lord as NineGrahaId) ?? 'Saturn';
  const activeAdNode = activePath[1] ?? null;
  const activePdNode = activePath[2] ?? null;
  const activeAd = (activeAdNode?.lord as NineGrahaId) ?? activeMd;
  const activePd = (activePdNode?.lord as NineGrahaId) ?? null;

  const activeAdEndDate = activeAdNode
    ? formatLocalDateTimeFromUtc(activeAdNode.endMs, tzOffset).slice(0, 10)
    : null;
  const activePdEndDate = activePdNode
    ? formatLocalDateTimeFromUtc(activePdNode.endMs, tzOffset).slice(0, 10)
    : null;

  const mdPos = chart.planets.find((p) => p.id === activeMd);
  const adPos = chart.planets.find((p) => p.id === activeAd);
  const axisInfo = mdPos && adPos
    ? classifyAxis(mdPos.signIndex, adPos.signIndex)
    : { axis: '—', tone: 'mixed' as const };

  let liveTransits: Array<{ id: NineGrahaId; signIndex: number }> = [];
  try {
    liveTransits = computeSiderealTransitsAtMs(chart, nowMs);
  } catch {
    liveTransits = [];
  }

  const saturnTr = liveTransits.find((t) => t.id === 'Saturn');
  const saturnFromMoon = saturnTr ? houseBetween(moonSign, saturnTr.signIndex) : null;
  const isSadeSatiOrDhaiya = saturnFromMoon !== null && [12, 1, 2, 4, 8].includes(saturnFromMoon);
  const sadeSatiStatusEn = saturnFromMoon === 12
    ? 'Sade Sati — Rising Phase (Saturn in 12th from Moon)'
    : saturnFromMoon === 1
      ? 'Sade Sati — Peak Phase (Saturn over natal Moon)'
      : saturnFromMoon === 2
        ? 'Sade Sati — Setting Phase (Saturn in 2nd from Moon)'
        : saturnFromMoon === 4 || saturnFromMoon === 8
          ? `Saturn Dhaiya (Panoti) — Saturn in ${saturnFromMoon}th from Moon`
          : 'No Sade Sati or Dhaiya currently active';
  const sadeSatiStatusHi = saturnFromMoon === 12
    ? 'साढ़े साती — प्रथम चरण (चंद्र से 12वें भाव में शनि)'
    : saturnFromMoon === 1
      ? 'साढ़े साती — मध्य शिखर चरण (चंद्र पर शनि गोचर)'
      : saturnFromMoon === 2
        ? 'साढ़े साती — अंतिम चरण (चंद्र से 2रे भाव में शनि)'
        : saturnFromMoon === 4 || saturnFromMoon === 8
          ? `शनि ढैया — चंद्र से ${saturnFromMoon}वें भाव में शनि`
          : 'वर्तमान में साढ़े साती या ढैया सक्रिय नहीं है';

  const ownedByPlanet = new Map<NineGrahaId, number[]>();
  for (const id of NINE_GRAHAS) ownedByPlanet.set(id, []);
  for (let h = 1; h <= 12; h += 1) {
    const signIdx = mod12(lagnaSign + h - 1);
    const lord = SIGNS[signIdx].lord;
    ownedByPlanet.get(lord)?.push(h);
  }

  const badhakaHouse = lagnaSign % 3 === 0 ? 11 : lagnaSign % 3 === 1 ? 9 : 7;
  const probCfg = PROBLEM_CONFIG[problemFocus];
  const focusLords = new Set<NineGrahaId>(
    probCfg.houses.map((h) => SIGNS[mod12(lagnaSign + h - 1)].lord),
  );
  for (const k of probCfg.karakas) focusLords.add(k);

  const naturalMalefics: NineGrahaId[] = ['Saturn', 'Mars', 'Rahu', 'Ketu'];

  const allDiagnoses: PlanetDiagnosis[] = NINE_GRAHAS.map((pid) => {
    const pos = chart.planets.find((p) => p.id === pid);
    const natalHouse = pos ? houseBetween(lagnaSign, pos.signIndex) : 1;
    const owned = ownedByPlanet.get(pid) ?? [];
    const shadbala = chart.shadbala?.find((s) => s.planet === pid);
    const sbRatio = shadbala ? shadbala.ratio : null;
    const dignity = pos?.dignity ?? 'Neutral';
    const isCombust = Boolean(pos?.isCombust);
    const isRetrograde = Boolean(pos?.isRetrograde);
    const isActiveMd = pid === activeMd;
    const isActiveAd = pid === activeAd;
    const isActivePd = pid === activePd;

    const conjunctMalefics: NineGrahaId[] = pos
      ? chart.planets
          .filter((other) => other.id !== pid && other.signIndex === pos.signIndex && naturalMalefics.includes(other.id as NineGrahaId))
          .map((other) => other.id as NineGrahaId)
      : [];

    const tr = liveTransits.find((t) => t.id === pid);
    const tFromMoon = tr ? houseBetween(moonSign, tr.signIndex) : null;
    const tFromLagna = tr ? houseBetween(lagnaSign, tr.signIndex) : null;

    const ownsLagna = owned.includes(1);
    const ownsTrikona = owned.includes(5) || owned.includes(9);
    const ownsKendra = owned.includes(4) || owned.includes(10);
    const isYogakaraka = ownsTrikona && ownsKendra;
    const ownsDusthana = owned.includes(6) || owned.includes(8) || owned.includes(12);
    const ownsMaraka = owned.includes(2) || owned.includes(7);
    const isBadhaka = owned.includes(badhakaHouse) && !ownsLagna;
    const isWeak = (sbRatio !== null && sbRatio < 1.0) || isCombust || dignity === 'Debilitated';

    let bucket: RemedyBucket = 'pacify';
    const reasonsEn: string[] = [];
    const reasonsHi: string[] = [];
    let priorityScore = 0;

    if (isActiveMd) { priorityScore += 40; reasonsEn.push('Active Mahadasha lord'); reasonsHi.push('सक्रिय महादशा स्वामी'); }
    if (isActiveAd) { priorityScore += 28; reasonsEn.push('Active Antardasha lord'); reasonsHi.push('सक्रिय अंतर्दशा स्वामी'); }
    if (isActivePd) { priorityScore += 14; reasonsEn.push('Active Pratyantardasha lord'); reasonsHi.push('सक्रिय प्रत्यंतरदशा स्वामी'); }
    if (pid === 'Saturn' && isSadeSatiOrDhaiya) {
      priorityScore += 30;
      reasonsEn.push(`Sade Sati / Dhaiya active (H${saturnFromMoon} from Moon)`);
      reasonsHi.push(`साढ़े साती / ढैया सक्रिय (चंद्र से भाव ${saturnFromMoon})`);
    }
    if (focusLords.has(pid)) {
      priorityScore += 22;
      reasonsEn.push(`Rules/signifies ${probCfg.labelEn}`);
      reasonsHi.push(`चयनित विषय का कारक/स्वामी (${probCfg.labelHi})`);
    }
    if (conjunctMalefics.length > 0) {
      priorityScore += 10;
      reasonsEn.push(`Conjoined ${conjunctMalefics.join(', ')}`);
      reasonsHi.push(`${conjunctMalefics.join(', ')} के साथ युति`);
    }
    if (dignity === 'Debilitated') {
      priorityScore += 18;
      reasonsEn.push('Debilitated in D1 (pacify, do not boost)');
      reasonsHi.push('D1 में नीच राशिगत (शांति करें, बढ़ावा न दें)');
    }
    if (isCombust) { priorityScore += 12; reasonsEn.push('Combust near Sun'); reasonsHi.push('सूर्य से अस्त'); }
    if (sbRatio !== null && sbRatio < 1.0) { priorityScore += 10; reasonsEn.push(`Low Shadbala (${sbRatio.toFixed(2)}x)`); reasonsHi.push(`कम षड्बल (${sbRatio.toFixed(2)}x)`); }
    if ([6, 8, 12].includes(natalHouse)) { priorityScore += 10; reasonsEn.push(`Placed in Dusthana H${natalHouse}`); reasonsHi.push(`दुःस्थान भाव ${natalHouse} में स्थित`); }
    if (axisInfo.tone === 'challenging' && (isActiveMd || isActiveAd)) {
      priorityScore += 10;
      reasonsEn.push(`Challenging MD–AD axis ${axisInfo.axis}`);
      reasonsHi.push(`चुनौतीपूर्ण MD–AD अक्ष ${axisInfo.axis}`);
    }

    if (pid === 'Rahu' || pid === 'Ketu') {
      bucket = 'pacify';
      if (reasonsEn.length === 0) {
        reasonsEn.push('Shadow node — calm with charity & discipline');
        reasonsHi.push('छाया ग्रह — दान व अनुशासन से शांत करें');
      }
    } else if ((ownsLagna || isYogakaraka || (ownsTrikona && !ownsDusthana)) && isWeak) {
      bucket = 'strengthen';
      reasonsEn.push('Functional benefic needing gentle strengthening');
      reasonsHi.push('योगकारक / शुभ ग्रह — सौम्य बल वृद्धि अनुकूल');
    } else if ((ownsDusthana || ownsMaraka || isBadhaka) && !ownsLagna && !isYogakaraka) {
      bucket = isActiveMd || isActiveAd || focusLords.has(pid) ? 'pacify' : 'never_boost';
      if (ownsMaraka) {
        reasonsEn.push('Functional Maraka (avoid boosting with gemstones)');
        reasonsHi.push('मारक स्वामी (रत्न/जड़ से बल न बढ़ाएँ)');
      } else if (isBadhaka) {
        reasonsEn.push('Badhaka lord (pacify via charity/seva only)');
        reasonsHi.push('बाधक स्वामी (केवल दान व सेवा से शांत करें)');
      } else {
        reasonsEn.push('Dusthana lord (6/8/12) — pacify rather than boost');
        reasonsHi.push('दुःस्थान स्वामी (6/8/12) — बल बढ़ाने के बजाय शांत करें');
      }
    } else if (ownsLagna || isYogakaraka || ownsTrikona) {
      bucket = isWeak ? 'strengthen' : 'pacify';
      if (reasonsEn.length === 0) {
        reasonsEn.push('Functional benefic already reasonably strong');
        reasonsHi.push('शुभ ग्रह पहले से संतुलित स्थिति में है');
      }
    } else {
      bucket = 'pacify';
      if (reasonsEn.length === 0) {
        reasonsEn.push('Neutral planet — maintain balance via daily karma');
        reasonsHi.push('सम ग्रह — नियमित कर्म व संयम से संतुलन रखें');
      }
    }

    const meta = PLANET_META[pid];
    const lok = selectRuleTriggeredLokParampara(pid, natalHouse, owned, conjunctMalefics, isCombust, pid === 'Saturn' && isSadeSatiOrDhaiya);
    const shakun = selectShakunCue(pid, natalHouse);
    const sci = selectScienceTool(pid, natalHouse, conjunctMalefics, problemFocus);
    const elementRemedyMode = getSignElementRemedyMode(pos?.signIndex ?? lagnaSign);
    const sixFactorAffliction = evaluateSixFactorAffliction(chart, pid);
    const rudraksha = RUDRAKSHA_BY_PLANET[pid];
    const malaYantra = MALA_YANTRA_BY_PLANET[pid];
    const vrataGuide = PLANETARY_VRATA_GUIDE[pid];
    const deityTraditions = DEITY_AVATAR_TABLE[pid];

    const startTimingEn = `Start on ${meta.dayEn}, ${meta.timeEn}.`;
    const startTimingHi = `प्रारंभ: ${meta.dayHi}, ${meta.timeHi}।`;

    const durationEn = isActivePd && activePdEndDate
      ? `Continue daily through end of ${pid} PD (${activePdEndDate}) — or 43-day Mandala cycle (66 days for habit automaticity).`
      : isActiveAd && activeAdEndDate
        ? `Continue weekly/daily through end of ${pid} AD (${activeAdEndDate}) — review every 43 days.`
        : pid === 'Saturn' && isSadeSatiOrDhaiya
          ? 'Continue weekly on Saturdays while Sade Sati / Dhaiya phase remains active (review at next Saturn sign transit).'
          : '43-day traditional Mandala (or 7-day micro-experiment review; ~66 days for habit automaticity).';

    const durationHi = isActivePd && activePdEndDate
      ? `${pid} प्रत्यंतरदशा समाप्ति (${activePdEndDate}) तक — अथवा 43-दिवसीय मंडल (आदत हेतु ~66 दिन)।`
      : isActiveAd && activeAdEndDate
        ? `${pid} अंतर्दशा समाप्ति (${activeAdEndDate}) तक — हर 43 दिन में समीक्षा करें।`
        : pid === 'Saturn' && isSadeSatiOrDhaiya
          ? 'साढ़े साती / ढैया रहने तक प्रत्येक शनिवार जारी रखें।'
          : '43-दिवसीय पारंपरिक मंडल (7-दिन में समीक्षा; आदत स्थायी होने में ~66 दिन)।';

    return {
      planet: pid,
      bucket,
      priorityScore,
      natalHouse,
      ownedHouses: owned,
      dignity,
      shadbalaRatio: sbRatio,
      isCombust,
      isRetrograde,
      isActiveMd,
      isActiveAd,
      isActivePd,
      conjunctMalefics,
      transitHouseFromMoon: tFromMoon,
      transitHouseFromLagna: tFromLagna,
      reasonsEn,
      reasonsHi,
      startTimingEn,
      startTimingHi,
      durationEn,
      durationHi,
      twoMinDailyEn: meta.dailyEn,
      twoMinDailyHi: meta.dailyHi,
      weeklySevaEn: meta.sevaEn,
      weeklySevaHi: meta.sevaHi,
      behavioralVowEn: meta.vowEn,
      behavioralVowHi: meta.vowHi,
      optionalRootEn: bucket === 'strengthen' ? meta.rootEn : 'Not advised to boost (use charity/seva instead)',
      optionalRootHi: bucket === 'strengthen' ? meta.rootHi : 'जड़/रत्न से बल न बढ़ाएँ (दान व सेवा करें)',
      mantraDevanagari: meta.mantraDev,
      mantraTranslit: meta.mantraTr,
      mantraCount: bucket === 'strengthen' ? 21 : 108,
      lokParamparaEn: lok.en,
      lokParamparaHi: lok.hi,
      lokParamparaProofEn: lok.proofEn,
      lokParamparaProofHi: lok.proofHi,
      shakunCueEn: shakun.en,
      shakunCueHi: shakun.hi,
      scienceToolTitleEn: sci.titleEn,
      scienceToolTitleHi: sci.titleHi,
      scienceToolActionEn: sci.actionEn,
      scienceToolActionHi: sci.actionHi,
      scienceCitation: sci.citation,
      lalKitabRef: getLalKitab1952Ref(pid, natalHouse),
      sourceTag: 'BPHS',
      elementRemedyMode,
      sixFactorAffliction,
      rudraksha,
      malaYantra,
      vrataGuide,
      deityTraditions,
      constructiveChanneling: getConstructiveChanneling(pid, natalHouse, owned),
    };
  });

  const sortedByPriority = [...allDiagnoses].sort((a, b) => b.priorityScore - a.priorityScore);
  const priorityPlanets = sortedByPriority.slice(0, 3);
  const strengthenPlanets = allDiagnoses.filter((d) => d.bucket === 'strengthen');
  const pacifyPlanets = allDiagnoses.filter((d) => d.bucket === 'pacify');
  const neverBoostPlanets = allDiagnoses.filter((d) => d.bucket === 'never_boost');

  const avoidSet = new Set<NineGrahaId>();
  const avoidColors = neverBoostPlanets.map((d) => {
    avoidSet.add(d.planet);
    return { nameEn: PLANET_META[d.planet].colorEn, nameHi: PLANET_META[d.planet].colorHi, hex: PLANET_META[d.planet].hex, planet: d.planet };
  });

  const favCandidates = allDiagnoses.filter((d) => d.bucket === 'strengthen' || (d.planet === activeMd && !avoidSet.has(d.planet)));
  const favorable: Array<{ nameEn: string; nameHi: string; hex: string; planet: NineGrahaId }> = [];
  const seenColorText = new Set<string>();
  let conflictNoteEn: string | null = null;
  let conflictNoteHi: string | null = null;

  for (const c of favCandidates) {
    const meta = PLANET_META[c.planet];
    const colorFamily = c.planet === 'Moon' || c.planet === 'Venus' ? 'white' : c.planet;
    const avoidsWhite = avoidColors.some((a) => a.planet === 'Moon' || a.planet === 'Venus');
    if (colorFamily === 'white' && avoidsWhite) {
      conflictNoteEn = 'White shades excluded from Favorable because either Moon or Venus acts as a functional malefic/Maraka for this Lagna.';
      conflictNoteHi = 'श्वेत रंग को शुभ सूची से हटाया गया है क्योंकि इस लग्न के लिए चंद्र या शुक्र मारक/बाधक की भूमिका में हैं।';
      continue;
    }
    if (!seenColorText.has(meta.colorEn) && !avoidSet.has(c.planet)) {
      seenColorText.add(meta.colorEn);
      favorable.push({ nameEn: meta.colorEn, nameHi: meta.colorHi, hex: meta.hex, planet: c.planet });
    }
  }

  const jaimini = computeJaimini(chart);
  const kSignIdx = jaimini.karakamsha.karakamshaSignIndex;
  const twelfthSign = mod12(kSignIdx + 11);
  const twelfthLord = SIGNS[twelfthSign].lord;
  const ishtaMeta = ISHTA_DEITY_BY_LORD[twelfthLord];

  const stotras = [...STOTRAS_DB].sort((a, b) => {
    const aMatch = a.focusMatch.includes(problemFocus) ? 1 : 0;
    const bMatch = b.focusMatch.includes(problemFocus) ? 1 : 0;
    return bMatch - aMatch;
  });

  // Rule-triggered zero-cost habits with proof
  const topIds = new Set(priorityPlanets.map((p) => p.planet));
  const kitchenHabits: HolisticRemediesV2Report['kitchenHabits'] = [];
  if (topIds.has('Saturn') || topIds.has('Rahu') || topIds.has('Ketu')) {
    kitchenHabits.push({
      titleEn: 'Saturday Bread Seva & Clutter Reset',
      titleHi: 'शनिवार श्वान सेवा एवं कोना स्वच्छता',
      stepEn: 'Offer one plain wheat roti with 2–3 drops of mustard oil to a stray dog on Saturday evening; mop bedroom corners with rock salt once weekly.',
      stepHi: 'शनिवार सायंकाल श्वान को 2–3 बूंद सरसों तेल लगी रोटी दें; सप्ताह में एक बार सेंधा नमक से पोंछा लगाएँ।',
      planet: 'Saturn',
      proofEn: 'Triggered because Saturn, Rahu, or Ketu ranks in your active top 3 priority planets.',
      proofHi: 'लागू कारण: शनि, राहु या केतु आपके सक्रिय शीर्ष 3 प्राथमिकता ग्रहों में शामिल हैं।',
      sourceTag: 'Lal Kitab / Lok Parampara',
    });
  }
  if (topIds.has('Sun') || topIds.has('Mars')) {
    kitchenHabits.push({
      titleEn: 'Copper Vessel Morning Water',
      titleHi: 'तांबे के पात्र से प्रातः सूर्य अर्घ्य',
      stepEn: 'Keep clean water in a copper tumbler overnight; offer a portion to the morning Sun facing East.',
      stepHi: 'रातभर तांबे के लोटे में रखा जल प्रातः पूर्व की ओर मुख कर सूर्यदेव को अर्पित करें।',
      planet: 'Sun',
      proofEn: 'Triggered because Sun or Mars ranks in your active top 3 priority planets.',
      proofHi: 'लागू कारण: सूर्य या मंगल आपके सक्रिय शीर्ष 3 प्राथमिकता ग्रहों में शामिल हैं।',
      sourceTag: 'Lal Kitab / Lok Parampara',
    });
  }
  if (topIds.has('Moon') || topIds.has('Venus')) {
    kitchenHabits.push({
      titleEn: 'Calm Night Water & Silver Cup Habit',
      titleHi: 'चांदी के पात्र में जल सेवन',
      stepEn: 'Drink clean water kept in a pure silver tumbler or glass for emotional steadiness.',
      stepHi: 'मानसिक शांत व स्थिरता हेतु शुद्ध चांदी के पात्र में रखा जल प्रातः ग्रहण करें।',
      planet: 'Moon',
      proofEn: 'Triggered because Moon or Venus ranks in your active top 3 priority planets.',
      proofHi: 'लागू कारण: चंद्र या शुक्र आपके सक्रिय शीर्ष 3 प्राथमिकता ग्रहों में शामिल हैं।',
      sourceTag: 'Lal Kitab / Lok Parampara',
    });
  }
  if (topIds.has('Jupiter') || topIds.has('Mercury') || kitchenHabits.length === 0) {
    kitchenHabits.push({
      titleEn: 'Turmeric Tilak & Tidy Desk',
      titleHi: 'हल्दी/केसर तिलक एवं स्वच्छ कार्यस्थल',
      stepEn: 'Apply a tiny turmeric tilak at the forehead after bath and keep study/work notes clutter-free.',
      stepHi: 'स्नान के बाद मस्तक पर हल्दी का छोटा तिलक लगाएँ और कार्यस्थल स्वच्छ रखें।',
      planet: 'Jupiter',
      proofEn: 'Triggered because Jupiter or Mercury ranks in your active top 3 priority planets.',
      proofHi: 'लागू कारण: गुरु या बुध आपके सक्रिय शीर्ष 3 प्राथमिकता ग्रहों में शामिल हैं।',
      sourceTag: 'Lal Kitab / Lok Parampara',
    });
  }

  return {
    activeMd,
    activeAd,
    activePd,
    activeAdEndDate,
    activePdEndDate,
    mdAdAxis: axisInfo.axis,
    mdAdTone: axisInfo.tone,
    sadeSatiStatusEn,
    sadeSatiStatusHi,
    isSadeSatiOrDhaiya,
    problemFocus,
    problemLabelEn: probCfg.labelEn,
    problemLabelHi: probCfg.labelHi,
    focusHouses: probCfg.houses,
    priorityPlanets,
    allDiagnoses,
    strengthenPlanets,
    pacifyPlanets,
    neverBoostPlanets,
    colors: {
      favorable,
      avoid: avoidColors,
      conflictNoteEn,
      conflictNoteHi,
    },
    ishtaDevata: {
      deityEn: ishtaMeta.en,
      deityHi: ishtaMeta.hi,
      akPlanet: jaimini.karakamsha.akPlanet,
      karakamshaSignName: jaimini.karakamsha.karakamshaSignName,
      twelfthLord,
      mantraDevanagari: ishtaMeta.mantraDev,
      mantraTranslit: ishtaMeta.mantraTr,
      reasonEn: `In D9, Atmakaraka ${jaimini.karakamsha.akPlanet} sits in ${jaimini.karakamsha.karakamshaSignName} (Karakamsha). Its 12th house is ruled by ${twelfthLord}.`,
      reasonHi: `नवांश (D9) में आत्मकारक ${jaimini.karakamsha.akPlanet} ${jaimini.karakamsha.karakamshaSignName} (कारकांश) में हैं, जिसके 12वें भाव के स्वामी ${twelfthLord} हैं।`,
      sourceTag: 'Jaimini Upadesha Sutra',
    },
    stotras,
    kitchenHabits,
    noDonateWarnings: evaluateNoDonateWarnings(chart),
    gemstoneCompatibility: GEMSTONE_COMPATIBILITY_RULES,
    mandalaRule: MANDALA_DURATION_RULE,
  };
}
