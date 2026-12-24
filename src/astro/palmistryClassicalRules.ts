/**
 * Classical Western (Benham, Cheiro, Psychos) + Vedic (Samudrika, Astro-Palmistry, Hasta Sanjivan)
 * Deep Palmistry Knowledge & Synthesis Rules
 */

import type { ChartData } from './types';
import type {
  CheiroHandType,
  ChildrenLinesType,
  FingerGapType,
  FingerKnotsType,
  FingerRatioType,
  FingertipChakraId,
  HandColorType,
  HeadLineOriginType,
  LalaatRekhaType,
  LineDensityType,
  MinorFormationId,
  PadatalaSignType,
  PalmConsistencyType,
  PalmistryAnswers,
  SamudrikaPrakritiType,
  SamudrikaSignId,
  SixFingerType,
  ThumbType,
  VoiceGaitType,
} from './palmistryEngine';

export interface BilingualLabel {
  en: string;
  hi: string;
}

export const CHEIRO_HAND_LABELS: Record<CheiroHandType, BilingualLabel> = {
  auto: { en: 'Auto-Derived Hand', hi: 'स्वचालित हस्त प्रकार' },
  elementary: { en: 'Elementary (Grounded)', hi: 'प्रारंभिक (सरल व सहनशील)' },
  square: { en: 'Square (Methodical)', hi: 'वर्गाकार (व्यवस्थित व व्यावहारिक)' },
  spatulate: { en: 'Spatulate (Active & Inventive)', hi: 'चपटाकार (कर्मशील व आविष्कारक)' },
  philosophic: { en: 'Philosophic (Analytical)', hi: 'दार्शनिक (गहन विश्लेषक)' },
  conic: { en: 'Conic (Artistic & Charming)', hi: 'शंक्वाकार (कलात्मक व आकर्षक)' },
  psychic: { en: 'Psychic (Intuitive & Idealistic)', hi: 'आदर्शवादी (अंतर्ज्ञानी व सूक्ष्म)' },
  mixed: { en: 'Mixed (Versatile)', hi: 'मिश्रित (बहुमुखी प्रतिभा)' },
};

export const THUMB_LABELS: Record<ThumbType, BilingualLabel> = {
  firm_balanced: { en: 'Firm & Balanced (Will = Logic)', hi: 'दृढ़ व संतुलित (इच्छा व तर्क समान)' },
  flexible_back: { en: 'Flexible / Back-Bending', hi: 'लचीला (पीछे मुड़ने वाला)' },
  paddle_will: { en: 'Paddle-Shaped (Strong Will)', hi: 'पैडल-आकार (प्रबल संकल्प शक्ति)' },
  stiff_practical: { en: 'Stiff & Straight (Practical)', hi: 'सीधा व सतर्क (व्यावहारिक)' },
  short_impulsive: { en: 'Short (Heart-Governed)', hi: 'छोटा (हृदय-प्रधान व त्वरित)' },
  clubbed_intense: { en: 'Clubbed Tip (Intense Drive)', hi: 'गदाकार (तीव्र आवेग व दृढ़ता)' },
};

export const FINGER_RATIO_LABELS: Record<FingerRatioType, BilingualLabel> = {
  balanced: { en: 'Balanced Index & Ring', hi: 'संतुलित तर्जनी व अनामिका' },
  index_longer: { en: 'Index (Jupiter) Longer', hi: 'तर्जनी (गुरु) लंबी — नेतृत्व' },
  ring_longer: { en: 'Ring (Sun) Longer', hi: 'अनामिका (सूर्य) लंबी — यश व कला' },
};

export const KNOTS_LABELS: Record<FingerKnotsType, BilingualLabel> = {
  smooth: { en: 'Smooth Fingers (Intuitive)', hi: 'चिकनी उँगलियाँ (तीव्र अंतर्ज्ञान)' },
  mental_knot: { en: '1st Knot (Philosophic Mind)', hi: 'प्रथम गाँठ (दार्शनिक व खोजी बुद्धि)' },
  material_knot: { en: '2nd Knot (Organized Habits)', hi: 'द्वितीय गाँठ (व्यवस्थित कार्यशैली)' },
  both_knots: { en: 'Both Knots (Deep Researcher)', hi: 'दोनों गाँठें (गहन शोध व तर्कशक्ति)' },
};

export const HAND_COLOR_LABELS: Record<HandColorType, BilingualLabel> = {
  pink: { en: 'Pink (Healthy Circulation)', hi: 'गुलाबी (उत्तम रक्त-प्रवाह व आशावाद)' },
  white_pale: { en: 'White / Pale (Reserved)', hi: 'सफेद / फीकी (शांत व अंतर्मुखी)' },
  red_ruddy: { en: 'Red / Ruddy (Intense Energy)', hi: 'लालिमायुक्त (तीव्र ऊर्जा व साहस)' },
  yellow_bilious: { en: 'Yellowish (Bilious / Critical)', hi: 'पीली (पित्त-प्रधान व सूक्ष्म आलोचक)' },
};

export const CONSISTENCY_LABELS: Record<PalmConsistencyType, BilingualLabel> = {
  elastic_firm: { en: 'Elastic & Firm (Balanced)', hi: 'लचीली व सुगठित (संतुलित ऊर्जा)' },
  hard: { en: 'Hard (Tireless Action)', hi: 'कठोर (अथक परिश्रमी)' },
  soft_flabby: { en: 'Soft / Pliable (Comfort-Loving)', hi: 'कोमल (सुख-सुविधा प्रिय)' },
};

export const HEAD_ORIGIN_LABELS: Record<HeadLineOriginType, BilingualLabel> = {
  joined_life: { en: 'Joined to Life Line (Cautious)', hi: 'जीवन रेखा से जुड़ी (सतर्क व पारिवारिक)' },
  separated_independent: { en: 'Separated (Independent)', hi: 'अलग उद्गम (स्वतंत्र व आत्मनिर्भर)' },
  wide_gap: { en: 'Wide Gap (Bold & Fearless)', hi: 'बड़ा अंतराल (निडर व लीक से हटकर)' },
};

export const CHILDREN_LABELS: Record<ChildrenLinesType, BilingualLabel> = {
  none: { en: 'Faint / Not Clear', hi: 'अस्पष्ट / सूक्ष्म' },
  one: { en: '1 Clear Line', hi: '१ स्पष्ट रेखा' },
  two: { en: '2 Clear Lines', hi: '२ स्पष्ट रेखाएँ' },
  three_plus: { en: '3+ Lines', hi: '३ या अधिक रेखाएँ' },
};

export interface MountDetailedAnalysis {
  id: string;
  nameEn: string;
  nameHi: string;
  zodiacEn: string;
  zodiacHi: string;
  statusEn: string;
  statusHi: string;
  readingEn: string;
  readingHi: string;
}

const MOUNT_KNOWLEDGE: Record<
  string,
  {
    nameEn: string;
    nameHi: string;
    zodiacEn: string;
    zodiacHi: string;
    prominentEn: string;
    prominentHi: string;
    balancedEn: string;
    balancedHi: string;
    flatEn: string;
    flatHi: string;
  }
> = {
  jupiter: {
    nameEn: 'Mount of Jupiter (Guru)',
    nameHi: 'गुरु पर्वत (तर्जनी के नीचे)',
    zodiacEn: 'Sagittarius / Pisces (Spring)',
    zodiacHi: 'धनु / मीन राशि (वसंत ऋतु)',
    prominentEn:
      'Strong leadership, noble ambition, ethical pride, respect for dharma/tradition, and natural executive command. Avoid over-dominance or impatience when contradicted.',
    prominentHi:
      'प्रबल नेतृत्व क्षमता, उच्च महत्वाकांक्षा, स्वाभिमान, धर्म-शास्त्र में आस्था और प्रशासनिक अधिकार। अधिक उभार होने पर अहंकार व जल्दबाज़ी से बचना उचित रहेगा।',
    balancedEn:
      'Healthy self-respect, steady desire for growth, supportive mentorship, and dignified social conduct without arrogance.',
    balancedHi:
      'संतुलित स्वाभिमान, निरंतर उन्नति की चाह, गुरुजनों का सम्मान और समाज में शालीन प्रतिष्ठा।',
    flatEn:
      'Low craving for authority or show; prefers quiet competence over titles. Consciously claiming credit for your work boosts career rise.',
    flatHi:
      'दिखावे व पद-लोलुपता से दूर; शांत स्वभाव से कार्य करना पसंद। अपने परिश्रम का श्रेय लेना सीखने से प्रगति तेज होगी।',
  },
  saturn: {
    nameEn: 'Mount of Saturn (Shani)',
    nameHi: 'शनि पर्वत (मध्यमा के नीचे)',
    zodiacEn: 'Capricorn / Aquarius (Winter)',
    zodiacHi: 'मकर / कुंभ राशि (शिशिर ऋतु)',
    prominentEn:
      'Deep seriousness, scientific/philosophical inquiry, love of solitude, discipline, and steady earned wealth. Guard against over-caution or melancholic brooding.',
    prominentHi:
      'गंभीर चिंतन, शोध-अन्वेषण, एकांतप्रियता, अनुशासन और स्वयं के परिश्रम से स्थायी धन संचय। अत्यधिक निराशावादी सोच से बचें।',
    balancedEn:
      'Acts as the stabilizing balance between action and emotion — steady responsibility, practical judgment, and patience.',
    balancedHi:
      'कर्म और भावना के बीच श्रेष्ठ संतुलन — जिम्मेदार, धैर्यवान और व्यावहारिक निर्णय क्षमता।',
    flatEn:
      'Restless focus or dislike of rigid routine; pairing goals with daily checklists prevents scattered effort.',
    flatHi:
      'एक जगह टिककर कार्य करने में ऊब; नियमित दिनचर्या और लिखित योजना से भाग्य-बल बढ़ेगा।',
  },
  sun: {
    nameEn: 'Mount of Sun / Apollo (Surya)',
    nameHi: 'सूर्य पर्वत (अनामिका के नीचे)',
    zodiacEn: 'Leo / Aries (Summer)',
    zodiacHi: 'सिंह / मेष राशि (ग्रीष्म ऋतु)',
    prominentEn:
      'Natural charisma, refined aesthetic sense, love of art/culture, generosity, and capacity for public fame or royal/government recognition.',
    prominentHi:
      'स्वाभाविक आकर्षण, कला-सौंदर्य बोध, उदार हृदय, सामाजिक यश और उच्च राजकीय/सार्वजनिक सम्मान की प्रबल संभावना।',
    balancedEn:
      'Warmth, good taste, appreciation of beauty, and steady recognition within your professional circle.',
    balancedHi:
      'सौम्य व्यक्तित्व, सुरुचिपूर्ण व्यवहार और अपने कार्यक्षेत्र में निरंतर मान-सम्मान।',
    flatEn:
      'Prefers substance over limelight; fame comes quietly through quality of work rather than self-promotion.',
    flatHi:
      'प्रचार-प्रसार से दूर रहकर ठोस कार्य करने की प्रवृत्ति; यश धीरे-धीरे किंतु स्थायी रूप से मिलता है।',
  },
  mercury: {
    nameEn: 'Mount of Mercury (Budha)',
    nameHi: 'बुध पर्वत (कनिष्ठा के नीचे)',
    zodiacEn: 'Gemini / Virgo (Autumn)',
    zodiacHi: 'मिथुन / कन्या राशि (शरद ऋतु)',
    prominentEn:
      'Sharp wit, persuasive speech, commercial/financial acumen, aptitude for trade, science, law, or healing, and quick adaptability.',
    prominentHi:
      'तीव्र वाक्पटुता, व्यापारिक सूझबूझ, गणित-विज्ञान-चिकित्सा या विधि में दक्षता और परिस्थितियों के अनुसार तुरंत ढलने की कला।',
    balancedEn:
      'Clear communication, practical problem-solving, and reliable negotiation skills in daily work.',
    balancedHi:
      'स्पष्ट संवाद, व्यावहारिक बुद्धि और लेन-देन में संतुलित समझदारी।',
    flatEn:
      'Reserved or hesitant in commercial bargaining; partnering with strong communicators helps monetize your skills.',
    flatHi:
      'संकोची वाणी या मोलभाव में हिचकिचाहट; लेखन व स्पष्ट प्रस्तुति के अभ्यास से व्यापारिक लाभ बढ़ेगा।',
  },
  mars_lower: {
    nameEn: 'Lower Mount of Mars (Nimna Mangal)',
    nameHi: 'निम्न मंगल (अंगूठे के ऊपर, जीवन रेखा के भीतर)',
    zodiacEn: 'Aries (Active Force)',
    zodiacHi: 'मेष राशि (सक्रिय साहस)',
    prominentEn:
      'Fearless initiative, competitive drive, physical courage, and readiness to confront obstacles head-on. Channel intensity into constructive leadership.',
    prominentHi:
      'निडर पहल, प्रतिस्पर्धात्मक साहस, शारीरिक स्फूर्ति और संकटों से सीधे जूझने की शक्ति। क्रोध पर नियंत्रण लाभकारी।',
    balancedEn:
      'Healthy assertiveness and steady willpower to stand up for yourself without unnecessary aggression.',
    balancedHi:
      'उचित आत्मरक्षा, दृढ़ संकल्प और बिना अनावश्यक विवाद के अपनी बात रखने का साहस।',
    flatEn:
      'Avoids direct confrontation and dislikes conflict; deliberate physical exercise builds assertiveness.',
    flatHi:
      'विवाद व टकराव से दूर रहने की प्रवृत्ति; नियमित व्यायाम व प्राणायाम से आत्मबल बढ़ेगा।',
  },
  mars_upper: {
    nameEn: 'Upper Mount of Mars (Uchcha Mangal)',
    nameHi: 'उच्च मंगल (हथेली के बाहरी मध्य भाग में)',
    zodiacEn: 'Scorpio (Defensive Tenacity)',
    zodiacHi: 'वृश्चिक राशि (धैर्य व सहनशक्ति)',
    prominentEn:
      'Remarkable coolness under pressure, moral courage, crisis-management stamina, and refusal to surrender during adversity.',
    prominentHi:
      'संकट काल में अद्भुत मानसिक स्थिरता, नैतिक साहस, सहनशीलता और विपरीत परिस्थितियों में हार न मानने का गुण।',
    balancedEn:
      'Composed resilience and steady patience when facing delays or criticism.',
    balancedHi:
      'धैर्य, संयम और आलोचना या विलंब के समय शांत रहकर कार्य करने की क्षमता।',
    flatEn:
      'Gets easily discouraged under prolonged pressure; structured support systems help sustain momentum.',
    flatHi:
      'लंबे दबाव में शीघ्र थकान या उत्साह में कमी; विश्वसनीय सहयोगियों के साथ कार्य करना श्रेष्ठ रहेगा।',
  },
  venus: {
    nameEn: 'Mount of Venus (Shukra)',
    nameHi: 'शुक्र पर्वत (अंगूठे के आधार पर)',
    zodiacEn: 'Taurus / Libra (Love & Vitality)',
    zodiacHi: 'वृषभ / तुला राशि (प्रेम व जीवनी शक्ति)',
    prominentEn:
      'Abundant physical vitality, warm affection, devotion to family, love of music/beauty/luxury, and magnetic charm.',
    prominentHi:
      'प्रबल जीवनी शक्ति, परिवार व जीवनसाथी के प्रति गहरा स्नेह, संगीत-कला-सौंदर्य प्रेम और आकर्षक व्यक्तित्व।',
    balancedEn:
      'Healthy emotional warmth, balanced lifestyle, and sincere care for loved ones.',
    balancedHi:
      'संतुलित पारिवारिक स्नेह, स्वस्थ जीवनशैली और रिश्तों में मधुरता।',
    flatEn:
      'Cool, detached, or overly austere approach to romance and material comforts; nurturing joy improves vitality.',
    flatHi:
      'संयमी, एकांतप्रिय या भौतिक सुखों के प्रति उदासीन स्वभाव; कला व पारिवारिक उत्सवों से ऊर्जा बढ़ेगी।',
  },
  moon: {
    nameEn: 'Mount of Moon / Luna (Chandra)',
    nameHi: 'चंद्र पर्वत (कनिष्ठा के नीचे हथेली के आधार पर)',
    zodiacEn: 'Cancer (Imagination & Travel)',
    zodiacHi: 'कर्क राशि (कल्पना व यात्रा)',
    prominentEn:
      'Rich imagination, linguistic fluency, love of water/travel/foreign lands, poetic/creative intuition, and prophetic dreams.',
    prominentHi:
      'प्रखर कल्पनाशक्ति, भाषाओं पर पकड़, जल/समुद्र व विदेश यात्रा का प्रेम, काव्य-रचना और सूक्ष्म पूर्वाभास।',
    balancedEn:
      'Calm emotional receptivity, constructive creativity, and pleasant adaptability.',
    balancedHi:
      'शांत मन, रचनात्मक सोच और नए वातावरण में सहजता से घुलने की क्षमता।',
    flatEn:
      'Strictly matter-of-fact and literal mindset with little patience for daydreaming.',
    flatHi:
      'पूर्णतः व्यावहारिक व तथ्य-आधारित सोच; कोरी कल्पनाओं की अपेक्षा प्रत्यक्ष प्रमाण को महत्व।',
  },
  ketu: {
    nameEn: 'Ketu Zone (Manibandha / Base)',
    nameHi: 'केतु क्षेत्र (मणिबंध के ऊपर हथेली का आधार)',
    zodiacEn: 'Karmic Roots & Intuition',
    zodiacHi: 'पूर्व-कर्म व आध्यात्मिक आधार',
    prominentEn:
      'Strong ancestral samskaras, sudden providential turnarounds, spiritual detachment in later life, and deep inner resilience.',
    prominentHi:
      'प्रबल पूर्वजन्म संस्कार, जीवन में आकस्मिक भाग्य-परिवर्तन, आध्यात्मिक वैराग्य और संकट में अदृश्य रक्षा।',
    balancedEn:
      'Steady grounding between material duties and spiritual reflection.',
    balancedHi:
      'सांसारिक कर्तव्यों और आध्यात्मिक चिंतन के बीच संतुलित आधार।',
    flatEn:
      'Minimal sudden upheavals; progress follows steady linear effort.',
    flatHi:
      'जीवन में आकस्मिक उलटफेर कम; प्रगति निरंतर व क्रमिक परिश्रम से होती है।',
  },
};

export function analyzeAllNineMounts(
  mounts?: Array<{ id: string; status: 'Prominent' | 'Balanced' | 'Flat' }>,
): {
  items: MountDetailedAnalysis[];
  radialVsUlnarEn: string;
  radialVsUlnarHi: string;
} {
  const defaultOrder = ['jupiter', 'saturn', 'sun', 'mercury', 'mars_lower', 'mars_upper', 'venus', 'moon', 'ketu'];
  const items: MountDetailedAnalysis[] = defaultOrder.map((id) => {
    const info = MOUNT_KNOWLEDGE[id];
    const st = mounts?.find((m) => m.id === id)?.status ?? 'Balanced';
    return {
      id,
      nameEn: info.nameEn,
      nameHi: info.nameHi,
      zodiacEn: info.zodiacEn,
      zodiacHi: info.zodiacHi,
      statusEn: st,
      statusHi: st === 'Prominent' ? 'उभरा हुआ (प्रबल)' : st === 'Balanced' ? 'संतुलित' : 'दबा हुआ (सामान्य)',
      readingEn: st === 'Prominent' ? info.prominentEn : st === 'Flat' ? info.flatEn : info.balancedEn,
      readingHi: st === 'Prominent' ? info.prominentHi : st === 'Flat' ? info.flatHi : info.balancedHi,
    };
  });

  const radialProm = ['jupiter', 'mars_lower', 'venus'].filter((id) => mounts?.find((m) => m.id === id)?.status === 'Prominent').length;
  const ulnarProm = ['sun', 'mercury', 'mars_upper', 'moon'].filter((id) => mounts?.find((m) => m.id === id)?.status === 'Prominent').length;

  let radialVsUlnarEn =
    'Radial & Ulnar Sides Balanced (Scientific Palmistry): Harmonious blend of outer executive action and inner creative intuition.';
  let radialVsUlnarHi =
    'रेडियल व अलनर संतुलन (वैज्ञानिक हस्तरेखा): बाहरी कर्म-शक्ति (गुरु-शुक्र-मंगल) और आंतरिक रचनात्मक अंतर्ज्ञान (सूर्य-बुध-चंद्र) का उत्तम सामंजस्य।';

  if (radialProm > ulnarProm) {
    radialVsUlnarEn =
      'Radial Side Dominant (Thumb, Jupiter, Lower Mars, Venus): Strong worldly assertion, executive confidence, practical leadership, and intense drive.';
    radialVsUlnarHi =
      'रेडियल पक्ष प्रबल (अंगूठा, गुरु, निम्न मंगल, शुक्र): प्रबल सांसारिक आत्मविश्वास, नेतृत्व शक्ति, व्यावहारिक कार्यकुशलता और प्रत्यक्ष कर्मबल।';
  } else if (ulnarProm > radialProm) {
    radialVsUlnarEn =
      'Ulnar Side Dominant (Sun, Mercury, Upper Mars, Moon): Deeply intuitive, imaginative, perceptive, and gifted in arts, communication, or advisory roles.';
    radialVsUlnarHi =
      'अलनर पक्ष प्रबल (सूर्य, बुध, उच्च मंगल, चंद्र): तीव्र अंतर्ज्ञान, कल्पनाशीलता, कला-संवाद कौशल और गहन परामर्श क्षमता।';
  }

  return { items, radialVsUlnarEn, radialVsUlnarHi };
}

export interface LineDeepBreakdown {
  id: string;
  nameEn: string;
  nameHi: string;
  observedEn: string;
  observedHi: string;
  detailEn: string;
  detailHi: string;
}

export function analyzeAllPalmLinesDeep(
  answers: PalmistryAnswers,
  headOrigin: HeadLineOriginType,
  moneyTriangleDetected: boolean,
  manibandhaCount: number,
  detectedLineStrengths?: Record<string, string>,
): LineDeepBreakdown[] {
  const strEn = (id: string) => detectedLineStrengths?.[id] ?? 'Observed';
  const strHi = (id: string) => {
    const s = detectedLineStrengths?.[id];
    if (!s) return 'चयनित';
    if (s === 'Deep & Clear') return 'गहरी व स्पष्ट';
    if (s === 'Moderate') return 'मध्यम';
    if (s === 'Faint / Broken') return 'हल्की / खंडित';
    return 'फोटो में अस्पष्ट';
  };

  const lifeDetailEn =
    answers.lifeLine === 'deep_long'
      ? 'Deep, unbroken Life Line curving generously around Venus indicates robust vital current (Benham), strong physical recovery, and enduring stamina into mature age.'
      : answers.lifeLine === 'forked_moon'
        ? 'Life Line terminating with a wide fork toward Mount of Moon signals strong restlessness for distant travel, overseas work, or thriving away from birthplace.'
        : answers.lifeLine === 'chained_islands'
          ? 'Chained/islanded segments indicate periods where nervous fatigue or digestive sensitivity lowered vitality — steady sleep, routine, and Sister Line/Square protection stabilize it.'
          : 'Faint/short trace warns against burning energy in bursts; disciplined health habits and Line of Mars support safeguard longevity.';

  const lifeDetailHi =
    answers.lifeLine === 'deep_long'
      ? 'शुक्र को घेरती गहरी व अखंड जीवन रेखा उत्तम रक्त-संचार, प्रबल रोग-प्रतिरोधक क्षमता और दीर्घायु की सूचक है (बेनहम)।'
      : answers.lifeLine === 'forked_moon'
        ? 'चंद्र पर्वत की ओर विभाजित जीवन रेखा जन्मस्थान से दूर प्रवास, विदेश यात्रा और स्थान परिवर्तन से भाग्योदय दर्शाती है।'
        : answers.lifeLine === 'chained_islands'
          ? 'जंजीरदार/द्वीपयुक्त अंश उन वर्षों को दर्शाते हैं जब तनाव या पाचन कमजोरी रही हो; नियमित दिनचर्या व योग से ऊर्जा संतुलित रहती है।'
          : 'हल्की/छोटी रेखा होने पर शारीरिक ऊर्जा को व्यर्थ खर्च न करें; संतुलित आहार व प्राणायाम आवश्यक हैं।';

  const headDetailEn = `${
    headOrigin === 'wide_gap'
      ? 'Wide gap from Life Line: bold, independent, unconventional thinker who resists blind conformity.'
      : headOrigin === 'separated_independent'
        ? 'Separated at origin: self-reliant decision maker with early mental independence.'
        : 'Joined to Life Line at start: conscientious, cautious, respects family traditions before taking risks.'
  } ${
    answers.headLine === 'straight_mars'
      ? 'Straight course toward Upper Mars gives realistic, mathematical, business-like concentration.'
      : answers.headLine === 'writers_fork'
        ? 'Dual Writer’s Fork combines practical logic with creative imagination — ideal for writing, law, strategy, and diplomacy.'
        : answers.headLine === 'sloping_moon'
          ? 'Sloping toward Moon confers vivid imagination, literary/artistic sensibility, and emotional depth.'
          : 'Concise/short Head Line prefers direct action and concrete facts over prolonged overthinking.'
  }`;

  const headDetailHi = `${
    headOrigin === 'wide_gap'
      ? 'जीवन रेखा से बड़ा अंतराल: अत्यंत स्वतंत्र, निडर व लीक से हटकर सोचने वाला व्यक्तित्व।'
      : headOrigin === 'separated_independent'
        ? 'जीवन रेखा से अलग उद्गम: कम आयु से ही आत्मनिर्भर निर्णय क्षमता।'
        : 'जीवन रेखा से जुड़ा प्रारंभ: सतर्क, जिम्मेदार और परिवार की सलाह का सम्मान करने वाली बुद्धि।'
  } ${
    answers.headLine === 'straight_mars'
      ? 'उच्च मंगल की ओर सीधी रेखा गणितीय, व्यावसायिक और तथ्यपरक एकाग्रता देती है।'
      : answers.headLine === 'writers_fork'
        ? 'द्विशाखा (Writer’s Fork) व्यावहारिक तर्क और रचनात्मक कल्पना का दुर्लभ संगम देती है — लेखन, विधि व रणनीति में श्रेष्ठ।'
        : answers.headLine === 'sloping_moon'
          ? 'चंद्र की ओर झुकाव गहरी कल्पनाशक्ति, कलात्मक संवेदनशीलता और साहित्यिक रुचि देता है।'
          : 'संक्षिप्त मस्तिष्क रेखा लंबे विचार-विमर्श के बजाय त्वरित व प्रत्यक्ष कार्य को प्राथमिकता देती है।'
  }`;

  const heartDetailEn =
    answers.heartLine === 'under_jupiter'
      ? 'Terminating high under Jupiter: idealistic, fiercely loyal, proud in love, seeks a partner of high character and mutual respect.'
      : answers.heartLine === 'trident'
        ? 'Trident termination: rare classical formation blending Jupiter’s idealism, Saturn’s stability, and Sun’s warmth for a deeply fulfilling marriage.'
        : answers.heartLine === 'under_saturn'
          ? 'Ending under Saturn: practical, intense, reserved in expression, prioritizes material security and reliability over dramatic romance.'
          : 'Ending between Jupiter & Saturn: balanced emotional devotion paired with sensible real-world judgment.';

  const heartDetailHi =
    answers.heartLine === 'under_jupiter'
      ? 'गुरु पर्वत पर समापन: प्रेम में अत्यंत निष्ठावान, आदर्शवादी और जीवनसाथी से सम्मान व उच्च चरित्र की अपेक्षा।'
      : answers.heartLine === 'trident'
        ? 'हृदय रेखा के अंत में त्रिशूल: अत्यंत शुभ योग जो प्रेम, व्यावहारिक सुरक्षा और पारिवारिक समृद्धि का पूर्ण संतुलन देता है।'
        : answers.heartLine === 'under_saturn'
          ? 'शनि पर्वत पर समापन: शांत, गंभीर व व्यावहारिक प्रेम — भावुक प्रदर्शन की अपेक्षा स्थायित्व व सुरक्षा को महत्व।'
          : 'गुरु और शनि के मध्य समापन: मधुर भावना और व्यावहारिक समझदारी का आदर्श संतुलन।';

  const fateDetailEn =
    answers.fateLine === 'from_wrist_to_saturn'
      ? 'Rising unbroken from Rascette toward Saturn: early career clarity, steady self-discipline, and sustained upward trajectory.'
      : answers.fateLine === 'from_moon'
        ? 'Originating on Mount of Moon: destiny shaped by public goodwill, travel, partnerships, or creative/advisory patronage.'
        : answers.fateLine === 'from_lifeline'
          ? 'Sprouting from Life Line: pure self-made success forged after early family/personal effort.'
          : answers.fateLine === 'starts_after_35'
            ? 'Strengthening above Head Line (~35 yrs): major career authority and financial harvest mature after mid-thirties.'
            : 'Broken/faint segments indicate multiple career pivots and varied income streams rather than one rigid path.';

  const fateDetailHi =
    answers.fateLine === 'from_wrist_to_saturn'
      ? 'मणिबंध से शनि पर्वत तक अखंड भाग्य रेखा: प्रारंभिक आयु से स्पष्ट लक्ष्य, निरंतर कार्य-स्थिरता और क्रमिक उन्नति।'
      : answers.fateLine === 'from_moon'
        ? 'चंद्र पर्वत से उदय: जनसामान्य के सहयोग, यात्रा, साझेदारी अथवा विवाह के उपरांत तीव्र भाग्योदय।'
        : answers.fateLine === 'from_lifeline'
          ? 'जीवन रेखा से प्रस्फुटन: पैतृक सहारे के बजाय स्वयं के कठोर परिश्रम से निर्मित "सेल्फ-मेड" सफलता।'
          : answers.fateLine === 'starts_after_35'
            ? 'मस्तिष्क रेखा के बाद (~३५ वर्ष) प्रबल उदय: जीवन के मध्य भाग में निर्णायक पद, अधिकार और धन संचय।'
            : 'खंडित/हल्की रेखा एक ही ढर्रे के बजाय जीवन में कई कार्यक्षेत्र बदलने और बहु-स्रोतीय आय का संकेत देती है।';

  return [
    {
      id: 'life',
      nameEn: 'Life Line (Jeevan Rekha)',
      nameHi: 'जीवन रेखा',
      observedEn: strEn('life'),
      observedHi: strHi('life'),
      detailEn: lifeDetailEn,
      detailHi: lifeDetailHi,
    },
    {
      id: 'head',
      nameEn: 'Head Line (Mastishka Rekha)',
      nameHi: 'मस्तिष्क रेखा',
      observedEn: strEn('head'),
      observedHi: strHi('head'),
      detailEn: headDetailEn,
      detailHi: headDetailHi,
    },
    {
      id: 'heart',
      nameEn: 'Heart Line (Hridaya Rekha)',
      nameHi: 'हृदय रेखा',
      observedEn: strEn('heart'),
      observedHi: strHi('heart'),
      detailEn: heartDetailEn,
      detailHi: heartDetailHi,
    },
    {
      id: 'fate',
      nameEn: 'Fate Line (Bhagya / Shani Rekha)',
      nameHi: 'भाग्य रेखा (शनि रेखा)',
      observedEn: strEn('fate'),
      observedHi: strHi('fate'),
      detailEn: fateDetailEn,
      detailHi: fateDetailHi,
    },
    {
      id: 'sun_marriage',
      nameEn: 'Sun (Apollo) & Marriage Lines',
      nameHi: 'सूर्य रेखा एवं विवाह रेखा',
      observedEn: `${strEn('sun')} / ${strEn('marriage')}`,
      observedHi: `${strHi('sun')} / ${strHi('marriage')}`,
      detailEn: `${
        answers.sunLine === 'prominent_deep'
          ? 'Prominent Sun Line confirms public recognition, creative/executive prestige, and financial support to Fate.'
          : 'Subtle Sun Line suggests steady behind-the-scenes respect rather than flashy publicity.'
      } ${
        answers.marriageLine === 'single_deep'
          ? 'Single clear Marriage Line denotes loyal, enduring companionship.'
          : answers.marriageLine === 'forked_end'
            ? 'Forked Marriage Line advises clear communication to prevent distance or ego friction.'
            : 'Multiple/curved lines show deep emotional sensitivity and major relationship lessons.'
      }`,
      detailHi: `${
        answers.sunLine === 'prominent_deep'
          ? 'प्रबल सूर्य रेखा सामाजिक यश, राजकीय सम्मान और कार्यक्षेत्र में विशिष्ट पहचान दिलाती है।'
          : 'सूक्ष्म सूर्य रेखा प्रचार की अपेक्षा ठोस कार्य से मिलने वाले सम्मान को दर्शाती है।'
      } ${
        answers.marriageLine === 'single_deep'
          ? 'स्पष्ट एकल विवाह रेखा स्थायी व निष्ठावान दांपत्य का प्रमाण है।'
          : answers.marriageLine === 'forked_end'
            ? 'विवाह रेखा में द्विशाखा वैचारिक मतभेद या कार्यवश दूरी से बचने हेतु संवाद बढ़ाने का संकेत देती है।'
            : 'एकाधिक/झुकी रेखाएँ गहरी भावुकता और संबंधों में परिपक्वता की आवश्यकता दर्शाती हैं।'
      }`,
    },
    {
      id: 'trikona_manibandha',
      nameEn: 'Health (Mercury) Line, Dhan Trikona & Manibandha',
      nameHi: 'स्वास्थ्य (बुध) रेखा, धन त्रिकोण व मणिबंध',
      observedEn: `${moneyTriangleDetected ? 'Closed Dhan Trikona' : 'Open Triangle'} · ${manibandhaCount} Manibandha`,
      observedHi: `${moneyTriangleDetected ? 'पूर्ण धन त्रिकोण' : 'खुला त्रिकोण'} · ${manibandhaCount} मणिबंध`,
      detailEn: `${
        moneyTriangleDetected
          ? 'Closed Money Triangle (Head + Fate + Mercury) strongly locks in savings, property, and financial stability.'
          : 'Open Money Triangle advises automated savings and disciplined budgeting so income converts into lasting assets.'
      } ${manibandhaCount} Manibandha bracelet(s) at the wrist reflect ${manibandhaCount * 28}–${manibandhaCount * 30} years of constitutional vitality cycles (Scientific Palmistry).`,
      detailHi: `${
        moneyTriangleDetected
          ? 'मस्तिष्क, भाग्य व बुध रेखा से बना पूर्ण धन त्रिकोण धन-संचय, अचल संपत्ति और आर्थिक सुरक्षा सुनिश्चित करता है।'
          : 'धन त्रिकोण खुला होने के कारण आय के साथ-साथ बचत को स्थायी निवेश/संपत्ति में लॉक करना लाभकारी रहेगा।'
      } कलाई पर ${manibandhaCount} मणिबंध रेखाएँ पारंपरिक सामुद्रिक शास्त्र में शारीरिक स्फूर्ति व पारिवारिक सुख का प्रतीकात्मक संकेत देती हैं (यह आयु-निर्धारण नहीं है)।`,
    },
  ];
}

export interface MountSignInteraction {
  id: string;
  titleEn: string;
  titleHi: string;
  effectEn: string;
  effectHi: string;
  tone: 'auspicious' | 'caution';
}

/**
 * Cheiro's Language of the Hand & Hast-Rekhayan:
 * Evaluates how specific signs (Star, Cross, Square, Grille, Island, Temple/Flag)
 * interact with prominent Mounts on the palm.
 */
export function analyzeMountSignMatrix(
  mounts: Array<{ id: string; status: string }> | undefined,
  signs: SamudrikaSignId[],
  formations: MinorFormationId[],
): MountSignInteraction[] {
  const results: MountSignInteraction[] = [];
  const isProminent = (id: string) =>
    mounts?.find((m) => m.id === id)?.status === 'Prominent';
  const hasSign = (s: SamudrikaSignId) => signs.includes(s);
  const hasForm = (f: MinorFormationId) => formations.includes(f);

  if (hasSign('star_mount')) {
    if (isProminent('jupiter')) {
      results.push({
        id: 'star_jupiter',
        titleEn: 'Star on Mount of Jupiter (Crown of Ambition)',
        titleHi: 'गुरु पर्वत पर नक्षत्र (Star) चिह्न',
        effectEn: 'Cheiro: Sudden rise to high authority, fulfilled ambition, and honored public standing.',
        effectHi: 'कीरो व हस्त-रेखायन: उच्च पद, मान-प्रतिष्ठा, विवाह में समृद्धि और महत्वाकांक्षा की पूर्ति।',
        tone: 'auspicious',
      });
    }
    if (isProminent('sun')) {
      results.push({
        id: 'star_sun',
        titleEn: 'Star on Mount of Sun (Apollo Brilliance)',
        titleHi: 'सूर्य पर्वत पर नक्षत्र (Star) चिह्न',
        effectEn: 'Cheiro: Exceptional fame, creative/public brilliance, and wealth gained through recognition.',
        effectHi: 'असाधारण यश, कला या प्रशासन में कीर्ति और राज्य-सम्मान से धन लाभ।',
        tone: 'auspicious',
      });
    }
    if (isProminent('saturn') || isProminent('mars_lower') || isProminent('mars_upper')) {
      results.push({
        id: 'star_saturn_mars',
        titleEn: 'Star on Saturn / Mars (High-Intensity Focus)',
        titleHi: 'शनि / मंगल पर्वत पर नक्षत्र सावधानी',
        effectEn: 'Hast-Rekhayan: Brings intense drive and fame through hard trials; avoid reckless haste and cultivate patience.',
        effectHi: 'कठिन संघर्ष के बाद विशेष गौरव देता है, किंतु जल्दबाज़ी व क्रोध से बचाव आवश्यक है।',
        tone: 'caution',
      });
    }
  }

  if (hasSign('grille_mount')) {
    if (isProminent('venus') || isProminent('moon')) {
      results.push({
        id: 'grille_venus_moon',
        titleEn: 'Grille (Jaal) on Venus / Moon',
        titleHi: 'शुक्र / चंद्र पर्वत पर जाल (Grille)',
        effectEn: 'Cheiro & Hast-Rekhayan: Heightened emotional restlessness and over-imagination; steady commitment brings peace.',
        effectHi: 'हस्त-रेखायन: भावनात्मक अस्थिरता व काल्पनिक चिंताएँ; एकनिष्ठ संबंध व ध्यान से मन स्थिर रहता है।',
        tone: 'caution',
      });
    } else {
      results.push({
        id: 'grille_general',
        titleEn: 'Grille (Jaal) Formation on Mount',
        titleHi: 'पर्वत पर जाल (Grille) चिह्न',
        effectEn: 'Disperses the mount’s focus into minor obstacles; structured routine restores clarity.',
        effectHi: 'संबंधित पर्वत के शुभ फल में बिखराव; नियमित दिनचर्या से ऊर्जा केंद्रित होती है।',
        tone: 'caution',
      });
    }
  }

  if (hasSign('square')) {
    results.push({
      id: 'square_protection',
      titleEn: 'Square (Rakshaka Varga) — Classical Shield',
      titleHi: 'चतुर्भुज (रक्षक वर्ग) — सुरक्षा कवच',
      effectEn: 'Cheiro: One of the finest protective marks — shields against accidents, financial ruin, and line breaks.',
      effectHi: 'कीरो: यह रक्षा-कवच संकट, दुर्घटना और आर्थिक हानि से अद्भुत सुरक्षा प्रदान करता है।',
      tone: 'auspicious',
    });
  }

  if (hasSign('triangle')) {
    results.push({
      id: 'triangle_unbeatable',
      titleEn: 'Auspicious Triangle (Aparajita Trikona)',
      titleHi: 'हथेली में त्रिकोण — अपराजित योग',
      effectEn: 'Samudrika & Cheiro: Independent Triangle on mount/center protects against defeat, sharpens strategy, and grants victory over rivals.',
      effectHi: 'हथेली में स्पष्ट त्रिकोण जातक को कठिन परिस्थितियों में भी हारने नहीं देता — रणनीतिक बुद्धि व विजय दिलाता है।',
      tone: 'auspicious',
    });
  }

  if (hasSign('temple_flag')) {
    results.push({
      id: 'temple_flag_yoga',
      titleEn: 'Temple / Flag (Mandir / Pataka) on Mount',
      titleHi: 'मन्दिर / पताका चिह्न (विशिष्ट राजयोग)',
      effectEn: 'Hast-Rekhayan (Dr. K.C. Sen): Marks selfless service, spiritual authority, and lasting public reverence.',
      effectHi: 'हस्त-रेखायन: निस्वार्थ सेवा, उच्च नैतिक चरित्र और समाज में चिरस्थायी सम्मान का सूचक।',
      tone: 'auspicious',
    });
  }

  if (hasSign('cross_saturn') || hasForm('mystic_cross')) {
    if (isProminent('jupiter') && hasForm('mystic_cross')) {
      results.push({
        id: 'cross_jupiter_mystic',
        titleEn: 'Mystic Cross & Jupiter Harmony',
        titleHi: 'गूढ़ विद्या क्रॉस व गुरु संयोग',
        effectEn: 'Cheiro: Cross near Jupiter blesses harmonious partnership; Mystic Cross in Quadrangle grants occult insight.',
        effectHi: 'गुरु क्षेत्र का संयोग सुखद दांपत्य और मध्य भाग का क्रॉस गूढ़ ज्योतिष-ज्ञान देता है।',
        tone: 'auspicious',
      });
    }
    if (hasSign('cross_saturn')) {
      results.push({
        id: 'cross_saturn_caution',
        titleEn: 'Cross on Saturn / Sun Zone',
        titleHi: 'शनि / सूर्य क्षेत्र पर क्रॉस चिह्न',
        effectEn: 'Hast-Rekhayan: Advises avoiding speculative risk, sudden confrontations, and overwork.',
        effectHi: 'सट्टा, जोखिम भरे निवेश और अनावश्यक विवादों से दूर रहने का स्पष्ट संकेत।',
        tone: 'caution',
      });
    }
  }

  if (hasForm('via_lasciva')) {
    results.push({
      id: 'via_lasciva_matrix',
      titleEn: 'Via Lasciva (Moon–Venus Base Arc)',
      titleHi: 'भोग / वासना रेखा (Via Lasciva)',
      effectEn: 'Cheiro: Signals intense sensory drive and sensitivity to stimulants/allergies; thrives with clean habits.',
      effectHi: 'कीरो व हस्त-रेखायन: तीव्र संवेदनशीलता व चंचलता; व्यसनों से दूरी व नियमित विश्राम सर्वोत्तम।',
      tone: 'caution',
    });
  }

  return results;
}

export interface HastRekhayanYogaItem {
  id: string;
  nameEn: string;
  nameHi: string;
  basisEn: string;
  basisHi: string;
  meaningEn: string;
  meaningHi: string;
  tone: 'auspicious' | 'caution';
}

/**
 * Indian Anubhav-Siddha Samudrika Yogas & Travel/Health Caution Markers
 * from Hast-Rekhayan (हस्त-रेखाएँ बोलती हैं) & Cheiro's Language of the Hand.
 */
export function analyzeHastRekhayanYogasAndCautions(params: {
  answers: PalmistryAnswers;
  mounts?: Array<{ id: string; status: string }>;
  signs: SamudrikaSignId[];
  formations: MinorFormationId[];
  fingerKnots: FingerKnotsType;
  manibandhaCount: number;
  moneyTriangleDetected: boolean;
}): {
  yogas: HastRekhayanYogaItem[];
  travelAndCautions: HastRekhayanYogaItem[];
} {
  const { answers, mounts, signs, formations, fingerKnots, manibandhaCount, moneyTriangleDetected } = params;
  const yogas: HastRekhayanYogaItem[] = [];
  const travelAndCautions: HastRekhayanYogaItem[] = [];

  const isProminent = (id: string) => mounts?.find((m) => m.id === id)?.status === 'Prominent';
  const hasSign = (s: SamudrikaSignId) => signs.includes(s);
  const hasForm = (f: MinorFormationId) => formations.includes(f);

  // 1. Bhakti Yoga (भक्ति योग)
  if (
    (answers.heartLine === 'under_jupiter' || answers.heartLine === 'trident' || answers.heartLine === 'between_jupiter_saturn') &&
    (isProminent('jupiter') || isProminent('moon') || hasForm('ring_of_solomon'))
  ) {
    yogas.push({
      id: 'bhakti_yoga',
      nameEn: 'Bhakti Yoga (Devotion & Spiritual Grace)',
      nameHi: 'भक्ति योग',
      basisEn: 'Clear Heart Line reaching Jupiter + Solomon Ring / Prominent Jupiter-Moon',
      basisHi: 'बृहस्पति की ओर स्पष्ट हृदय रेखा व गुरु/चंद्र बल',
      meaningEn: 'Deep spiritual devotion, ethical steadiness, and intuitive foresight.',
      meaningHi: 'हस्त-रेखायन: ईश्वर-भक्ति में निष्ठा, शुद्ध आचरण और अंतर्मन से भविष्य का आभास।',
      tone: 'auspicious',
    });
  }

  // 2. Bhavishya-Vakta Yoga (भविष्य-वक्ता योग)
  if ((isProminent('moon') && isProminent('mercury')) || hasForm('line_of_intuition') || hasForm('mystic_cross')) {
    yogas.push({
      id: 'bhavishya_vakta',
      nameEn: 'Bhavishya-Vakta Yoga (Prophetic & Advisory Insight)',
      nameHi: 'भविष्य-वक्ता योग',
      basisEn: 'Prominent Moon & Mercury / Line of Intuition / Mystic Cross',
      basisHi: 'चंद्र-बुध उभार, अंतर्ज्ञान रेखा या गूढ़ विद्या क्रॉस',
      meaningEn: 'Sharp predictive intelligence, counseling gift, and accurate gut instincts.',
      meaningHi: 'हस्त-रेखायन: चंद्र व बुध के समन्वय से दूरदर्शी बुद्धि, सटीक परामर्श और पूर्वाभास क्षमता।',
      tone: 'auspicious',
    });
  }

  // 3. Yogi / Trikal Gyan Yoga (योगी व त्रिकाल ज्ञान योग)
  if (hasForm('ring_of_solomon') || (isProminent('saturn') && answers.fateLine === 'from_wrist_to_saturn' && answers.sunLine === 'prominent_deep')) {
    yogas.push({
      id: 'yogi_trikal_yoga',
      nameEn: 'Yogi & Trikal-Gyan Yoga (Wisdom & Renown)',
      nameHi: 'योगी व त्रिकाल ज्ञान योग',
      basisEn: 'Ring of Solomon / Unbroken Fate to Saturn + Clear Sun Line',
      basisHi: 'दीक्षा रेखा (बृहस्पति मुद्रिका) अथवा शनि-सूर्य सुयोग',
      meaningEn: 'Classical yoga of philosophical mastery, self-discipline, and respected mentorship.',
      meaningHi: 'हस्त-रेखायन: साधना, आत्मसंयम और ज्ञान के बल पर समाज में विशेष गौरव व प्रतिष्ठा।',
      tone: 'auspicious',
    });
  }

  // 4. Vidya Yoga (विद्या योग)
  if (
    (isProminent('mercury') || isProminent('jupiter') || isProminent('sun')) &&
    (hasSign('triangle') || fingerKnots === 'mental_knot' || fingerKnots === 'both_knots')
  ) {
    yogas.push({
      id: 'vidya_yoga',
      nameEn: 'Vidya Yoga (Scholarly & Analytical Mastery)',
      nameHi: 'विद्या योग',
      basisEn: 'Mercury–Jupiter–Sun support + Triangle / Philosophic Knots',
      basisHi: 'बुध-गुरु-सूर्य उभार एवं त्रिकोण/गाँठ संयोग',
      meaningEn: 'Mastery in specialized knowledge, research, law, sciences, or teaching.',
      meaningHi: 'हस्त-रेखायन: उच्च विद्या, शोध, शास्त्र या तकनीकी विषय में पारंगत होकर प्रतिष्ठा।',
      tone: 'auspicious',
    });
  }

  // 5. Shreshtha Pad Labh / Sampatti aur Sukh (श्रेष्ठ पद लाभ एवं सम्पत्ति-सुख योग)
  if (answers.sunLine === 'prominent_deep' && (answers.heartLine === 'under_jupiter' || answers.heartLine === 'trident')) {
    yogas.push({
      id: 'sampatti_sukh',
      nameEn: 'Shreshtha Pad & Sampatti-Sukh Yoga',
      nameHi: 'श्रेष्ठ पद लाभ एवं सम्पत्ति-सुख योग',
      basisEn: 'Prominent Sun Line + Heart Line reaching Jupiter',
      basisHi: 'प्रबल सूर्य रेखा एवं गुरु क्षेत्र तक हृदय रेखा',
      meaningEn: 'Overcomes rivals with dignity, attains executive/social authority and lasting domestic comfort.',
      meaningHi: 'हस्त-रेखायन: प्रतिस्पर्धियों पर विजय, श्रेष्ठ पद की प्राप्ति और सुख-संपत्ति युक्त जीवन।',
      tone: 'auspicious',
    });
  }

  // 6. Vivah mein Dhan Prapti Yoga (विवाह में धन प्राप्ति योग)
  if (answers.marriageLine === 'single_deep' && (isProminent('jupiter') || answers.mountVenusJupiter === 'both_prominent' || answers.mountVenusJupiter === 'jupiter_dominant')) {
    yogas.push({
      id: 'vivah_dhan_yoga',
      nameEn: 'Vivah Dhan-Prapti & Dampatya Sukh Yoga',
      nameHi: 'विवाह में धन प्राप्ति एवं सुखद दांपत्य योग',
      basisEn: 'Single deep Marriage Line + Prominent Jupiter / Balanced Venus',
      basisHi: 'स्पष्ट परिणय रेखा व गुरु-शुक्र का शुभ संतुलन',
      meaningEn: 'Supportive, prosperous marriage alliance that uplifts financial and social stability.',
      meaningHi: 'हस्त-रेखायन: उत्तम कुल में विवाह, जीवनसाथी का सहयोग और विवाह उपरांत आर्थिक उन्नति।',
      tone: 'auspicious',
    });
  }

  // 7. Bhagyodaya & Parakiya Sampatti Yoga (भाग्योदय व संपत्ति योग)
  if (manibandhaCount >= 3 && answers.fateLine !== 'broken_faint') {
    yogas.push({
      id: 'bhagyodaya_yoga',
      nameEn: 'Bhagyodaya Yoga (Manibandha + Strong Fate)',
      nameHi: 'भाग्योदय योग',
      basisEn: `${manibandhaCount} Manibandha bracelets + Steady Fate Line`,
      basisHi: `${manibandhaCount} मणिबंध वलय एवं पुष्ट भाग्य रेखा`,
      meaningEn: 'Sustained rise in fortune across prime decades with strong constitutional resilience.',
      meaningHi: 'हस्त-रेखायन: मणिबंध व भाग्य रेखा के संयोग से निरंतर सौभाग्य और दीर्घायु सुख।',
      tone: 'auspicious',
    });
  }

  if (moneyTriangleDetected && (hasSign('matsya') || answers.sunLine === 'prominent_deep')) {
    yogas.push({
      id: 'parakiya_sampatti',
      nameEn: 'Ancestral / Windfall Asset Yoga (Dhan Trikona)',
      nameHi: 'संपत्ति व अप्रत्याशित लाभ योग',
      basisEn: 'Closed Money Triangle + Sun / Matsya strength',
      basisHi: 'पूर्ण धन त्रिकोण एवं सूर्य/मत्स्य संयोग',
      meaningEn: 'Favorable for inheritance, real estate accumulation, and multi-source wealth.',
      meaningHi: 'हस्त-रेखायन: अचल संपत्ति, पैतृक सहयोग या निवेश से स्थायी धन संचय।',
      tone: 'auspicious',
    });
  }

  // Travel, Voyages & Health-Safety Caution Markers
  if (answers.lifeLine === 'forked_moon' || answers.fateLine === 'from_moon' || hasSign('shankha')) {
    travelAndCautions.push({
      id: 'foreign_voyages',
      nameEn: 'Overseas Travel & Relocation Lines (Videsh Yatra)',
      nameHi: 'विदेश यात्रा एवं दूरस्थ प्रवास योग',
      basisEn: 'Life Line fork to Moon / Lunar Fate / Shankha',
      basisHi: 'जीवन रेखा से चंद्र की ओर शाखा / चंद्र भाग्य / शंख',
      meaningEn: 'Cheiro: Strong inclination for long-distance or overseas journeys, global work, and coastal/foreign residence.',
      meaningHi: 'कीरो व हस्त-रेखायन: दूरस्थ यात्राएँ, विदेश प्रवास और घर से दूर विशेष भाग्योदय।',
      tone: 'auspicious',
    });
  }

  if (hasForm('line_of_mars')) {
    travelAndCautions.push({
      id: 'mars_guard',
      nameEn: 'Line of Mars (Vitality & Crisis Guard)',
      nameHi: 'मंगल रेखा (आंतरिक रक्षा कवच)',
      basisEn: 'Inner sister line running parallel to Life Line',
      basisHi: 'जीवन रेखा के भीतर समानांतर मंगल रेखा',
      meaningEn: 'Cheiro: Supplements stamina and cushions the body against illness, fatigue, or sudden breaks.',
      meaningHi: 'रोग-प्रतिरोधक शक्ति और संकट के समय अद्भुत शारीरिक व मानसिक सुरक्षा प्रदान करती है।',
      tone: 'auspicious',
    });
  }

  if (answers.lifeLine === 'chained_islands' || hasSign('island_life') || hasSign('cross_saturn') || hasForm('via_lasciva')) {
    travelAndCautions.push({
      id: 'health_travel_caution',
      nameEn: 'Health, Stress & Travel Precaution (Hasta Sanjeevani)',
      nameHi: 'स्वास्थ्य, तनाव एवं यात्रा सावधानी (हस्त संजीवनी)',
      basisEn: hasSign('square') ? 'Chained/Cross marks cushioned by Protective Square' : 'Island / Chained Life / Cross / Via Lasciva',
      basisHi: hasSign('square') ? 'चतुर्भुज रक्षा वर्ग द्वारा संतुलित सावधानी संकेत' : 'द्वीप / श्रृंखलाबद्ध रेखा / क्रॉस / भोग रेखा',
      meaningEn: hasSign('square')
        ? 'Temporary stress periods are indicated, yet the Protective Square shields against lasting harm; keep routine health checks.'
        : 'Indicates periods requiring nervous-system rest, careful driving/travel, and avoiding overexertion or stimulants.',
      meaningHi: hasSign('square')
        ? 'अस्थायी तनाव के बावजूद रक्षक चतुर्भुज सुरक्षा देता है; नियमित स्वास्थ्य जांच व विश्राम रखें।'
        : 'हस्त-संजीवनी संकेत: यात्रा व वाहन में अतिरिक्त सतर्कता, व्यसनों से दूरी और पर्याप्त विश्राम बनाए रखें।',
      tone: 'caution',
    });
  }

  return { yogas, travelAndCautions };
}

export interface VedicKaraLakkhanaInsight {
  id: string;
  titleEn: string;
  titleHi: string;
  sourceEn: string;
  sourceHi: string;
  detailEn: string;
  detailHi: string;
  tone: 'auspicious' | 'caution';
}

const FINGERTIP_CHAKRA_RULES: Record<
  FingertipChakraId,
  { nameEn: string; nameHi: string; effectEn: string; effectHi: string }
> = {
  thumb: {
    nameEn: 'Chakra on Thumb (Angushtha)',
    nameHi: 'अंगूठे पर चक्र चिह्न',
    effectEn: 'Jain Samudrika: Rightful steward of ancestral heritage, strong willpower, and lasting family respect.',
    effectHi: 'भाग्य-परीक्षा: पूर्वजों की संपत्ति व प्रतिष्ठा का अधिकारी, प्रबल इच्छाशक्ति।',
  },
  index: {
    nameEn: 'Chakra on Index (Tarjani)',
    nameHi: 'तर्जनी पर चक्र चिह्न',
    effectEn: 'Kara-Lakkhana & Samudrika: Natural leadership, ethical command, and respect in advisory or administrative roles.',
    effectHi: 'सामुद्रिक शास्त्र: स्वाभाविक नेतृत्व, उच्च पद और समाज में मार्गदर्शक की भूमिका।',
  },
  middle: {
    nameEn: 'Chakra on Middle Finger (Madhyama)',
    nameHi: 'मध्यमा पर चक्र चिह्न',
    effectEn: 'Jain Samudrika: Blessed by divine grace with steady prosperity and resilience against sudden setbacks.',
    effectHi: 'भाग्य-परीक्षा: ईश्वर कृपा से वैभव, धैर्य और विपत्तियों से सुरक्षा।',
  },
  ring: {
    nameEn: 'Chakra on Ring Finger (Anamika)',
    nameHi: 'अनामिका पर चक्र चिह्न',
    effectEn: 'Jain Samudrika: Gains wealth and recognition through supportive friends, partnerships, and diverse skills.',
    effectHi: 'भाग्य-परीक्षा: मित्रों के सहयोग और विविध उपायों से अर्थोपार्जन व यश।',
  },
  little: {
    nameEn: 'Chakra on Little Finger (Kanishtha)',
    nameHi: 'कनिष्ठा पर चक्र चिह्न',
    effectEn: 'Jain Samudrika: Strong commercial acumen, persuasive speech, and profitable business/trade ventures.',
    effectHi: 'भाग्य-परीक्षा: व्यापार, वाणिज्य और संवाद कौशल से विशेष धनलाभ।',
  },
};

/**
 * Pure Vedic Samudrika Shastra & Jain Kara-Lakkhana Synthesis
 * Sources: Brihat Samudrika Shastra, Kara-Lakkhana (61 Prakrit Gathas),
 * Jain Samudrika (Bhagya-Pariksha), and Anga Vidya (Varanasi).
 */
export function analyzeVedicSamudrikaAndKaraLakkhana(params: {
  fingertipChakras: FingertipChakraId[];
  fingerGap: FingerGapType;
  lineDensity: LineDensityType;
  lalaatRekha: LalaatRekhaType;
  signs: SamudrikaSignId[];
  formations: MinorFormationId[];
}): VedicKaraLakkhanaInsight[] {
  const { fingertipChakras, fingerGap, lineDensity, lalaatRekha, signs, formations } = params;
  const insights: VedicKaraLakkhanaInsight[] = [];

  // 1. Fingertip Chakra vs Shankha Matrix
  if (fingertipChakras.length > 0) {
    const summaryEn =
      fingertipChakras.length === 5
        ? 'All 5 Chakras (Sarva-Guna Sampanna): Exceptional versatility, leadership, and enduring capability across life.'
        : `${fingertipChakras.length} Chakra(s) active: ${fingertipChakras.map((id) => FINGERTIP_CHAKRA_RULES[id].effectEn).join(' ')}`;
    const summaryHi =
      fingertipChakras.length === 5
        ? 'सभी ५ उँगलियों में चक्र (सर्वगुण-संपन्न योग): असाधारण क्षमता, नेतृत्व और बहुमुखी सफलता।'
        : `${fingertipChakras.length} चक्र चिह्न: ${fingertipChakras.map((id) => FINGERTIP_CHAKRA_RULES[id].effectHi).join(' ')}`;

    insights.push({
      id: 'fingertip_chakras',
      titleEn: `Fingertip Chakras (${fingertipChakras.length}/5)`,
      titleHi: `अङ्गुलि चक्र विचार (${fingertipChakras.length}/५)`,
      sourceEn: 'Kara-Lakkhana & Bhagya-Pariksha',
      sourceHi: 'कर-लक्खणं व भाग्य-परीक्षा',
      detailEn: summaryEn,
      detailHi: summaryHi,
      tone: 'auspicious',
    });
  } else {
    insights.push({
      id: 'fingertip_shankha',
      titleEn: 'Shankha (Loop) Predominance on Fingertips',
      titleHi: 'अंगुलियों पर शंख (लूप) प्रधानता',
      sourceEn: 'Kara-Lakkhana (v. 44)',
      sourceHi: 'कर-लक्खणं (शंख विचार)',
      detailEn: 'No Whirl/Chakra marked — Shankha (loop) patterns indicate a cooperative, adaptable, and peace-loving temperament.',
      detailHi: 'शंख-प्रधान अंगुलियाँ सहयोगी, विनम्र, संतुलित और शांतिप्रिय स्वभाव की सूचक हैं।',
      tone: 'auspicious',
    });
  }

  // 2. Finger Gaps (Kara-Lakkhana vv. 4-5)
  if (fingerGap === 'tight_no_gap') {
    insights.push({
      id: 'finger_gap_tight',
      titleEn: 'Close-Set Fingers (No Gaps)',
      titleHi: 'सटी हुई उँगलियाँ (बिना छिद्र)',
      sourceEn: 'Kara-Lakkhana (vv. 4–5)',
      sourceHi: 'कर-लक्खणं (गाथा ४-५)',
      detailEn: 'Strong retention of earned wealth, disciplined budgeting, and thoughtful discretion.',
      detailHi: 'अर्जित धन का उत्तम संचय, मितव्ययी स्वभाव और वाणी में संयम।',
      tone: 'auspicious',
    });
  } else if (fingerGap === 'wide_gaps') {
    insights.push({
      id: 'finger_gap_wide',
      titleEn: 'Visible Gaps Between Fingers',
      titleHi: 'उँगलियों के बीच अंतराल (छिद्र)',
      sourceEn: 'Kara-Lakkhana (vv. 4–5)',
      sourceHi: 'कर-लक्खणं (गाथा ४-५)',
      detailEn: 'Generous, free-spirited nature where money flows out easily; lock savings into fixed assets early.',
      detailHi: 'उदार व मुक्त स्वभाव—धन टिकने हेतु नियमित बचत व अचल संपत्ति में निवेश लाभकारी।',
      tone: 'caution',
    });
  }

  // 3. Palm Line Density (Kara-Lakkhana v. 54)
  if (lineDensity === 'few_deep') {
    insights.push({
      id: 'line_density_few',
      titleEn: 'Alpa-Rekha (Few, Deep & Clear Lines)',
      titleHi: 'अल्प-रेखा (कम व स्पष्ट गहरी रेखाएँ)',
      sourceEn: 'Kara-Lakkhana (v. 54)',
      sourceHi: 'कर-लक्खणं (गाथा ५४)',
      detailEn: 'Calm temperament, uncluttered focus, and smooth execution without needless mental friction.',
      detailHi: 'शांत चित्त, स्पष्ट लक्ष्य और अनावश्यक मानसिक उलझनों से मुक्त जीवन।',
      tone: 'auspicious',
    });
  } else if (lineDensity === 'many_fine_network') {
    insights.push({
      id: 'line_density_many',
      titleEn: 'Bahu-Rekha (Dense Fine Line Network)',
      titleHi: 'अति-रेखा (सूक्ष्म रेखाओं का जाल)',
      sourceEn: 'Kara-Lakkhana (v. 54)',
      sourceHi: 'कर-लक्खणं (गाथा ५४)',
      detailEn: 'Highly sensitive, active mind juggling many responsibilities; meditation and prioritizing single tasks restore peace.',
      detailHi: 'अत्यंत संवेदनशील व क्रियाशील मन; ध्यान और प्राथमिकता तय करने से मानसिक शांति मिलती है।',
      tone: 'caution',
    });
  }

  // 4. Lalaat-Rekha (Forehead Lines — Anga Vidya / Kapal-Darshan)
  if (lalaatRekha !== 'not_checked') {
    const lalaatMap: Record<Exclude<LalaatRekhaType, 'not_checked'>, { en: string; hi: string }> = {
      one_clear: {
        en: '1 Clear Lalaat-Rekha: Focused single-minded leadership and self-reliance.',
        hi: '१ स्पष्ट ललाट रेखा: एकाग्र नेतृत्व, स्वावलंबन और दृढ़ निश्चय।',
      },
      two_clear: {
        en: '2 Clear Lalaat-Rekhas: Balanced family harmony, steady livelihood, and respected conduct.',
        hi: '२ स्पष्ट ललाट रेखाएँ: संतुलित पारिवारिक सुख, स्थिर आजीविका और सम्मान।',
      },
      three_clear: {
        en: 'Tri-Rekha on Forehead (3 Clear Lines): Classical Anga Vidya sign of wisdom, longevity, and noble dignity.',
        hi: 'ललाट पर त्रि-रेखा: अङ्गविद्या के अनुसार ज्ञान, दीर्घायु और विशिष्ट प्रतिष्ठा का शुभ लक्षण।',
      },
      four_plus: {
        en: '4+ Forehead Lines: Deep thinker with varied life experiences and strong analytical endurance.',
        hi: '४+ ललाट रेखाएँ: गहन चिंतक, बहु-अनुभवी और सहनशील व्यक्तित्व।',
      },
    };
    insights.push({
      id: 'lalaat_rekha',
      titleEn: 'Lalaat-Rekha (Kapal-Darshan)',
      titleHi: 'ललाट रेखा (कपाल-दर्शन)',
      sourceEn: 'Anga Vidya & Bhagya-Pariksha',
      sourceHi: 'अङ्गविद्या व भाग्य-परीक्षा',
      detailEn: lalaatMap[lalaatRekha].en,
      detailHi: lalaatMap[lalaatRekha].hi,
      tone: 'auspicious',
    });
  }

  // 5. Vedic Anka-Koshthi Rajayoga Signs & Spiritual/Research Lines
  const vedicSigns = signs.filter((s) =>
    ['ankush', 'chhatra', 'kalash', 'veena', 'angushtha_yava', 'matsya', 'trishul', 'swastik', 'padma', 'shankha'].includes(s),
  );
  if (vedicSigns.length > 0 || formations.includes('ring_of_solomon') || formations.includes('mystic_cross')) {
    const partsEn: string[] = [];
    const partsHi: string[] = [];
    if (vedicSigns.length > 0) {
      partsEn.push(`Classical Anka-Koshthi marks observed (${vedicSigns.length}): brings Rajayoga patronage, dharma, and enduring prosperity.`);
      partsHi.push(`हथेली में ${vedicSigns.length} शास्त्रीय अङ्क-कोष्ठी राजचिह्न उपस्थित — यश, धर्म व समृद्धि के प्रबल योग।`);
    }
    if (formations.includes('ring_of_solomon')) {
      partsEn.push('Vrata-Rekha / Gurudev-Smarana (Kara-Lakkhana vv. 40–42): sincere spiritual discipline and reverence for wisdom.');
      partsHi.push('व्रत-रेखा / गुरुदेव-स्मरण (कर-लक्खणं): आध्यात्मिक नियम, गुरु-भक्ति और सात्विक आचरण।');
    }
    if (formations.includes('mystic_cross')) {
      partsEn.push('Margana-Rekha (Research & Seeking, Kara-Lakkhana v. 42): natural aptitude for deep inquiry and scriptural/scientific study.');
      partsHi.push('मार्गण-रेखा (खोज व शोध प्रवृत्ति): गूढ़ शास्त्र, ज्योतिष या विज्ञान के गहन अध्ययन में रुचि।');
    }
    insights.push({
      id: 'vedic_anka_koshthi',
      titleEn: 'Vedic Anka-Koshthi & Vrata/Margana Lines',
      titleHi: 'वैदिक अङ्क-कोष्ठी एवं व्रत/मार्गण रेखा',
      sourceEn: 'Brihat Samudrika & Kara-Lakkhana',
      sourceHi: 'बृहत्सामुद्रिक व कर-लक्खणं',
      detailEn: partsEn.join(' '),
      detailHi: partsHi.join(' '),
      tone: 'auspicious',
    });
  }

  return insights;
}

/**
 * Ghanshyam Das & Radhakrishna Mishra Samudrika Shastra (Khemraj Shrikrishnadas, Mumbai):
 * Evaluates Shashthanguli (6 fingers), Yavamala/Kakapada, Triguna/Panchamahabhuta Prakriti,
 * and Anga-Samudrika (Voice, Gait & Padatala foot-sole marks).
 */
export function analyzeGhanshyamDasSamudrika(params: {
  answers: PalmistryAnswers;
  sixFingers: SixFingerType;
  prakriti: SamudrikaPrakritiType;
  voiceGait: VoiceGaitType;
  padatala: PadatalaSignType;
  signs: SamudrikaSignId[];
}): VedicKaraLakkhanaInsight[] {
  const { answers, sixFingers, prakriti, voiceGait, padatala, signs } = params;
  const results: VedicKaraLakkhanaInsight[] = [];

  // 1. Shashthanguli (Six Fingers), Yavamala & Kakapada
  if (sixFingers === 'six_fingers_shashthanguli') {
    results.push({
      id: 'shashthanguli_yoga',
      titleEn: 'Shashthanguli Yoga (6 Fingers)',
      titleHi: 'षडंगुली योग (छः उँगलियाँ)',
      sourceEn: 'Ghanshyam Das Samudrika',
      sourceHi: 'सामुद्रिकशास्त्रम् (घनश्यामदास)',
      detailEn: 'Classical Samudrika marks 6 fingers as a distinctive sign of sharp resourcefulness, fortunate breakthroughs, and unique distinction.',
      detailHi: 'छः उँगलियों वाले जातक में विशिष्ट कार्य-कुशलता, आकस्मिक सौभाग्य और समाज में अलग पहचान बनाने का योग होता है।',
      tone: 'auspicious',
    });
  }
  if (signs.includes('yavamala')) {
    results.push({
      id: 'yavamala_wrist',
      titleEn: 'Manibandha Yava-Mala (Barley Chain)',
      titleHi: 'पहुँचे की यवमाला (तिलड़ी / दोहरी माला)',
      sourceEn: 'Ghanshyam Das Samudrika',
      sourceHi: 'सामुद्रिकशास्त्रम् (घनश्यामदास)',
      detailEn: 'Barley-chain bracelets at the wrist strengthen wealth retention, lineage honor, and protected vitality.',
      detailHi: 'कलाई पर स्पष्ट यवमाला (एकहरी/तिहरी) धन-समृद्धि, परिवार-प्रतिष्ठा और दीर्घायु सुख बढ़ाती है।',
      tone: 'auspicious',
    });
  }
  if (signs.includes('kakapada')) {
    results.push({
      id: 'kakapada_caution',
      titleEn: 'Kakapada Sign at Thumb Base',
      titleHi: 'अंगूठे के नीचे काकपद चिह्न',
      sourceEn: 'Ghanshyam Das Samudrika',
      sourceHi: 'सामुद्रिकशास्त्रम् (घनश्यामदास)',
      detailEn: 'Advises avoiding impulsive quarrels or speculative lending; charitable discipline protects wealth.',
      detailHi: 'अनावश्यक वाद-विवाद व जोखिम भरे लेन-देन से बचाव रखें; दान-पुण्य से शुभता बनी रहती है।',
      tone: 'caution',
    });
  }

  // 2. Triguna & Panchamahabhuta Prakriti (auto-derived from palm if 'auto_from_palm')
  const resolvedPrakriti: Exclude<SamudrikaPrakritiType, 'auto_from_palm'> =
    prakriti !== 'auto_from_palm'
      ? prakriti
      : answers.handType === 'fire'
        ? 'rajas_pradhan'
        : answers.handType === 'water'
          ? 'sattva_pradhan'
          : answers.handType === 'air'
            ? 'agni_vayu_akasha'
            : 'prithvi_jala';

  const prakritiMap: Record<Exclude<SamudrikaPrakritiType, 'auto_from_palm'>, { en: string; hi: string; titleEn: string; titleHi: string }> = {
    sattva_pradhan: {
      titleEn: 'Sattva-Pradhana Samudrika Prakriti',
      titleHi: 'सत्त्व-प्रधान सामुद्रिक प्रकृति',
      en: 'Calm discernment, truthfulness, steady Lakshmi grace, and natural attraction to wisdom and dharma.',
      hi: 'गंभीर सत्त्वगुण, सत्यनिष्ठा, स्थिर लक्ष्मी कृपा और ज्ञान-धर्म के प्रति स्वाभाविक झुकाव।',
    },
    rajas_pradhan: {
      titleEn: 'Rajas-Pradhana Samudrika Prakriti',
      titleHi: 'राजस-प्रधान सामुद्रिक प्रकृति',
      en: 'Dynamic ambition, executive drive, leadership pride, and strong pursuit of status and material goals.',
      hi: 'तीव्र कर्मशीलता, नेतृत्व व पद की महत्वाकांक्षा और पराक्रम से ऐश्वर्य अर्जन।',
    },
    tamas_pradhan: {
      titleEn: 'Tamas-Pradhana (Grounded Endurance) Prakriti',
      titleHi: 'तमस-प्रधान (दृढ़ सहनशील) प्रकृति',
      en: 'Slow-moving but immense endurance; thrives when daily discipline and early-morning routine prevent inertia.',
      hi: 'धीमी किंतु अडिग सहनशक्ति; प्रातःकालीन नियम और सक्रिय दिनचर्या से श्रेष्ठ उन्नति होती है।',
    },
    prithvi_jala: {
      titleEn: 'Prithvi–Jala Panchamahabhuta Prakriti',
      titleHi: 'पृथ्वी–जल पञ्चमहाभूत प्रकृति',
      en: 'Grounded stability combined with emotional adaptability; strong for real estate, finance, family care, and steady wealth.',
      hi: 'स्थिरता व संवेदनशीलता का संतुलन — भूमि-भवन, व्यापार और पारिवारिक समृद्धि के लिए उत्तम।',
    },
    agni_vayu_akasha: {
      titleEn: 'Agni–Vayu–Akasha Panchamahabhuta Prakriti',
      titleHi: 'अग्नि–वायु–आकाश पञ्चमहाभूत प्रकृति',
      en: 'Fast intellect, expressive communication, creative innovation, and broad vision beyond narrow routines.',
      hi: 'तीव्र बुद्धि, प्रभावी वाणी, नवाचार और व्यापक दूरदर्शी दृष्टिकोण।',
    },
  };

  const pk = prakritiMap[resolvedPrakriti];
  results.push({
    id: `prakriti_${resolvedPrakriti}`,
    titleEn: pk.titleEn,
    titleHi: pk.titleHi,
    sourceEn: 'Ghanshyam Das (32 Lakshanas & Prakriti)',
    sourceHi: 'सामुद्रिकशास्त्रम् (प्रकृति-विवेचन)',
    detailEn: pk.en,
    detailHi: pk.hi,
    tone: 'auspicious',
  });

  // 3. Anga-Samudrika: Voice & Gait (स्वर एवं चाल)
  if (voiceGait !== 'not_checked') {
    const vgMap: Record<Exclude<VoiceGaitType, 'not_checked'>, { titleEn: string; titleHi: string; en: string; hi: string; tone: 'auspicious' | 'caution' }> = {
      gambhir_hans: {
        titleEn: 'Gambhir Voice & Hans/Gaja Gait',
        titleHi: 'गंभीर स्वर एवं हंस/गज तुल्य चाल',
        en: 'Classical Samudrika Rajayoga: Resonant, unhurried voice and dignified gait signify authority, wealth, and steady respect.',
        hi: 'राजयोग लक्षण: गंभीर वाणी व शांत-संतुलित चाल उच्च पद, स्थिर लक्ष्मी और सम्मान की सूचक है।',
        tone: 'auspicious',
      },
      tejasvi_simha: {
        titleEn: 'Commanding Voice & Simha (Lion) Stride',
        titleHi: 'तेजस्वी वाणी एवं सिंह तुल्य चाल',
        en: 'Fearless, decisive presence suited for administration, defense, entrepreneurship, and leadership.',
        hi: 'निडर, प्रभावशाली व्यक्तित्व — प्रशासन, नेतृत्व व स्वतंत्र उद्यम में विशेष सफलता।',
        tone: 'auspicious',
      },
      madhur_mayur: {
        titleEn: 'Melodious Voice & Mayur (Graceful) Gait',
        titleHi: 'मधुर वाणी एवं मयूर तुल्य चाल',
        en: 'Charming, artistic expression favored in teaching, diplomacy, music/media, and harmonious relationships.',
        hi: 'आकर्षक वाणी व सौम्य चाल — कला, शिक्षा, संवाद और मधुर संबंधों में सिद्धि।',
        tone: 'auspicious',
      },
      chanchal_laghu: {
        titleEn: 'Fast/Restless Speech & Hurried Gait',
        titleHi: 'त्वरित वाणी एवं चंचल चाल',
        en: 'High mental speed and restlessness; slowing down speech and breath improves focus and authority.',
        hi: 'तीव्र मानसिक गति; वाणी व निर्णय में थोड़ा ठहराव लाने से प्रभाव और स्थिरता बढ़ती है।',
        tone: 'caution',
      },
    };
    const vg = vgMap[voiceGait];
    results.push({
      id: `voice_gait_${voiceGait}`,
      titleEn: vg.titleEn,
      titleHi: vg.titleHi,
      sourceEn: 'Ghanshyam Das (Saptasara & Chaal)',
      sourceHi: 'सामुद्रिकशास्त्रम् (स्वर व चाल)',
      detailEn: vg.en,
      detailHi: vg.hi,
      tone: vg.tone,
    });
  }

  // 4. Padatala (Foot-Sole) Signs
  if (padatala !== 'not_checked') {
    const padMap: Record<Exclude<PadatalaSignType, 'not_checked'>, { titleEn: string; titleHi: string; en: string; hi: string }> = {
      padma_chakra_dhwaja: {
        titleEn: 'Padatala Padma / Chakra / Dhwaja',
        titleHi: 'पादतल में पद्म / चक्र / ध्वजा चिह्न',
        en: 'Supreme Samudrika foot-sole sign: marks royal patronage, comfort of vehicles/property, and wide travels.',
        hi: 'श्रेष्ठ पादतल चिह्न: वाहन-भवन सुख, दूरस्थ सम्मान और जीवन में ऐश्वर्य की प्राप्ति।',
      },
      matsya_ankush: {
        titleEn: 'Padatala Matsya / Ankush',
        titleHi: 'पादतल में मत्स्य / अंकुश चिह्न',
        en: 'Prosperous journeys, steady income, and protection during long-distance travel.',
        hi: 'शुभ यात्राएँ, आर्थिक स्थिरता और प्रवास में विशेष लाभ।',
      },
      plain_balanced: {
        titleEn: 'Soft, Even & Warm Foot-Sole (Padatala)',
        titleHi: 'कोमल, सम व रक्त-वर्णी पादतल',
        en: 'Healthy circulation, domestic peace, and steady progress through consistent effort.',
        hi: 'उत्तम स्वास्थ्य, पारिवारिक शांति और परिश्रम से क्रमिक उन्नति।',
      },
    };
    const pd = padMap[padatala];
    results.push({
      id: `padatala_${padatala}`,
      titleEn: pd.titleEn,
      titleHi: pd.titleHi,
      sourceEn: 'Ghanshyam Das (Padatala Lakshana)',
      sourceHi: 'सामुद्रिकशास्त्रम् (पादतल लक्षण)',
      detailEn: pd.en,
      detailHi: pd.hi,
      tone: 'auspicious',
    });
  }

  return results;
}

export interface KundaliPalmLifeChecker {
  id: string;
  titleEn: string;
  titleHi: string;
  verdictEn: string;
  verdictHi: string;
  basisEn: string;
  basisHi: string;
  guidanceEn: string;
  guidanceHi: string;
  tone: 'auspicious' | 'balanced' | 'caution';
}

/**
 * Unified Kundali + Palm Life Checkers:
 * 1. Govt Job / High Authority Yoga
 * 2. Wealth, Business & Debt Relief (Dhan Rekha + 2/11/6)
 * 3. Marriage Delay, Manglik & Vivah Rekha Sync
 * 4. Property & House Construction Timing ("Kab Makan Banwayein / Kab Ruken")
 * 5. Sun, Saturn & Rahu-Ketu Karma Audit ("Kyon Kharab Ho Rahe Hain Grah?")
 * 6. Color Therapy & 5 Home Prosperity Rules
 */
export function analyzeKundaliPalmLifeCheckers(params: {
  chart: ChartData;
  answers: PalmistryAnswers;
  mounts?: Array<{ id: string; status: string }>;
  signs: SamudrikaSignId[];
  fingerRatio: FingerRatioType;
  moneyTriangleDetected: boolean;
  fingertipChakras: FingertipChakraId[];
  childrenLines?: ChildrenLinesType;
  formations?: MinorFormationId[];
}): KundaliPalmLifeChecker[] {
  const {
    chart,
    answers,
    mounts,
    signs,
    fingerRatio,
    moneyTriangleDetected,
    fingertipChakras,
    childrenLines = 'two',
    formations = [],
  } = params;

  const isMountProminent = (id: string) => mounts?.find((m) => m.id === id)?.status === 'Prominent';
  const getShadbala = (planet: string) => chart.shadbala?.find((s) => s.planet === planet);
  const getPlanet = (id: string) => chart.planets?.find((p) => p.id === id);

  const sunSb = getShadbala('Sun');
  const moonSb = getShadbala('Moon');
  const jupSb = getShadbala('Jupiter');
  const satSb = getShadbala('Saturn');
  const marSb = getShadbala('Mars');
  const merSb = getShadbala('Mercury');
  const venSb = getShadbala('Venus');

  const sunStrong = (sunSb?.ratio ?? 1) >= 1.0;
  const jupStrong = (jupSb?.ratio ?? 1) >= 1.0;
  const satStrong = (satSb?.ratio ?? 1) >= 1.0;
  const merStrong = (merSb?.ratio ?? 1) >= 1.0;

  const sunPos = getPlanet('Sun');
  const marsPos = getPlanet('Mars');
  const rahuPos = getPlanet('Rahu');
  const ketuPos = getPlanet('Ketu');
  const satPos = getPlanet('Saturn');

  const planetsIn10 = chart.planets?.filter((p) => p.rasiHouseNumber === 10 || p.houseNumber === 10) ?? [];
  const planetsIn4 = chart.planets?.filter((p) => p.rasiHouseNumber === 4 || p.houseNumber === 4) ?? [];
  const planetsIn7 = chart.planets?.filter((p) => p.rasiHouseNumber === 7 || p.houseNumber === 7) ?? [];

  // 1. Govt Job / High Authority Yoga
  const palmGovtSupport =
    answers.sunLine === 'prominent_deep' ||
    isMountProminent('sun') ||
    isMountProminent('jupiter') ||
    fingerRatio === 'index_longer' ||
    signs.includes('ankush') ||
    signs.includes('chhatra');
  const kundaliGovtSupport =
    (sunStrong && jupStrong) ||
    planetsIn10.some((p) => p.id === 'Sun' || p.id === 'Jupiter' || p.id === 'Mars');

  const govtTone: KundaliPalmLifeChecker['tone'] =
    palmGovtSupport && kundaliGovtSupport ? 'auspicious' : palmGovtSupport || kundaliGovtSupport ? 'balanced' : 'caution';

  // 2. Wealth, Business & Debt Relief
  const palmBusinessSupport =
    moneyTriangleDetected ||
    fingertipChakras.includes('little') ||
    isMountProminent('mercury') ||
    signs.includes('m_sign_palm');
  const planetsIn2or11 = chart.planets?.filter((p) => [2, 11].includes(p.rasiHouseNumber)) ?? [];
  const kundaliWealthSupport = merStrong || planetsIn2or11.some((p) => p.id === 'Jupiter' || p.id === 'Venus' || p.id === 'Mercury');

  // 3. Marriage Delay, Manglik & Vivah Rekha Sync
  const marsHouse = marsPos?.rasiHouseNumber ?? 0;
  const isManglik = [1, 4, 7, 8, 12].includes(marsHouse);
  const seventhAfflicted = planetsIn7.some((p) => p.id === 'Saturn' || p.id === 'Rahu' || p.id === 'Ketu');
  const marriagePalmSteady =
    answers.marriageLine === 'single_deep' &&
    (answers.heartLine === 'under_jupiter' || answers.heartLine === 'between_jupiter_saturn' || answers.heartLine === 'trident');
  const loveTrustCaution =
    answers.heartLine === 'drooping_head' ||
    answers.marriageLine === 'forked_end' ||
    answers.marriageLine === 'curved_down' ||
    signs.includes('grille_mount');

  // 4. Property & House Construction Timing ("Kab Makan Banwayein / Kab Ruken")
  const fourthAfflicted = planetsIn4.some((p) => p.id === 'Rahu' || p.id === 'Ketu' || p.id === 'Saturn');
  const nowMs = Date.now();
  const activeMd = chart.vimshottari?.find((d) => d.startMs <= nowMs && nowMs <= d.endMs);
  const activeMdLord = activeMd?.lord ?? '';
  const cautiousConstructionDasha = ['Rahu', 'Ketu', 'Saturn'].includes(activeMdLord) && fourthAfflicted;
  const propertyReady = !cautiousConstructionDasha && ((marSb?.ratio ?? 1) >= 0.95 || moneyTriangleDetected || signs.includes('square'));

  // 5. Sun, Saturn & Rahu-Ketu Karma Audit
  const weakPlanets: string[] = [];
  if (!sunStrong) weakPlanets.push('Sun (Surya)');
  if (!satStrong) weakPlanets.push('Saturn (Shani)');
  if (!merStrong) weakPlanets.push('Mercury (Budh)');
  if ((venSb?.ratio ?? 1) < 1.0) weakPlanets.push('Venus (Shukra)');
  const rahuKetuAxis = rahuPos ? `H${rahuPos.rasiHouseNumber}–H${ketuPos?.rasiHouseNumber ?? ((rahuPos.rasiHouseNumber + 5) % 12) + 1}` : 'Active Axis';

  // 6. Color Therapy matched to Lagna & Weakest Planet
  const lagnaSign = chart.ascendant?.signIndex ?? 0; // 0=Aries..11=Pisces
  const lagnaColorMap: Array<{ en: string; hi: string }> = [
    { en: 'Warm Red, Saffron & Soft Gold (Mars Lagna)', hi: 'हल्का लाल, केसरिया व सुनहरा (मेष लग्न)' },
    { en: 'Cream White, Pastel Pink & Emerald Green (Venus Lagna)', hi: 'क्रीम सफेद, हल्का गुलाबी व हरा (वृषभ लग्न)' },
    { en: 'Emerald Green, Mint & Ivory (Mercury Lagna)', hi: 'हरा, मिंट व हाथीदांत सफेद (मिथुन लग्न)' },
    { en: 'Pearl White, Silver & Soft Cream (Moon Lagna)', hi: 'मोती सफेद, सिल्वर व क्रीम (कर्क लग्न)' },
    { en: 'Saffron, Sunrise Orange & Gold (Sun Lagna)', hi: 'केसरिया, सूर्योदय नारंगी व सुनहरा (सिंह लग्न)' },
    { en: 'Olive Green, Teal & Cream (Mercury Lagna)', hi: 'हरा, हल्का पीला व क्रीम (कन्या लग्न)' },
    { en: 'Ivory White, Sky Blue & Rose Pink (Venus Lagna)', hi: 'सफेद, आसमानी व हल्का गुलाबी (तुला लग्न)' },
    { en: 'Coral Red, Ochre & Cream (Mars Lagna)', hi: 'मूंगा लाल, गेरुआ व क्रीम (वृश्चिक लग्न)' },
    { en: 'Turmeric Yellow, Saffron & Cream (Jupiter Lagna)', hi: 'हल्दी पीला, केसरिया व क्रीम (धनु लग्न)' },
    { en: 'Royal Blue, Slate & Soft Green (Saturn Lagna)', hi: 'नीला, स्लेटी व हल्का हरा (मकर लग्न)' },
    { en: 'Sky Blue, Violet-Tint & Cream (Saturn Lagna)', hi: 'आसमानी, हल्का बैंगनी व क्रीम (कुंभ लग्न)' },
    { en: 'Golden Yellow, Saffron & Pure White (Jupiter Lagna)', hi: 'सुनहरा पीला, केसरिया व शुद्ध सफेद (मीन लग्न)' },
  ];
  const colorRec = lagnaColorMap[lagnaSign % 12];

  return [
    {
      id: 'govt_job_authority',
      titleEn: 'Govt Job & High Authority Yoga (Sun + Jupiter + H10)',
      titleHi: 'सरकारी नौकरी एवं उच्च प्रशासनिक पद योग',
      verdictEn: govtTone === 'auspicious' ? 'Strong Dual Alignment' : govtTone === 'balanced' ? 'Moderate — Needs Focused Prep' : 'Self-Effort / Private Sector Favored',
      verdictHi: govtTone === 'auspicious' ? 'प्रबल योग (कुंडली + हथेली दोनों समर्थ)' : govtTone === 'balanced' ? 'मध्यम योग — निरंतर प्रयास से सिद्धि' : 'निजी/स्वतंत्र क्षेत्र अधिक अनुकूल',
      basisEn: `Kundali Sun ${(sunSb?.ratio ?? 1).toFixed(2)}x, Moon ${(moonSb?.ratio ?? 1).toFixed(2)}x, Jupiter ${(jupSb?.ratio ?? 1).toFixed(2)}x (${planetsIn10.length} planet(s) in H10) · Palm Sun Line: ${answers.sunLine.replace(/_/g, ' ')}`,
      basisHi: `कुंडली सूर्य ${(sunSb?.ratio ?? 1).toFixed(2)}x, चंद्र ${(moonSb?.ratio ?? 1).toFixed(2)}x, गुरु ${(jupSb?.ratio ?? 1).toFixed(2)}x (दशम भाव: ${planetsIn10.length} ग्रह)`,
      guidanceEn:
        govtTone === 'auspicious'
          ? 'Both chart and palm back competitive exams, administration, or public-sector authority. Keep Moon calm (stay hydrated, respect mother, avoid late-night overthinking) alongside Surya Arghya.'
          : 'Strengthen Sun, Jupiter & Moon (focus/memory) via morning discipline, respecting parents/mentors, and consistent exam practice.',
      guidanceHi:
        govtTone === 'auspicious'
          ? 'प्रशासनिक सेवा व प्रतियोगी परीक्षा हेतु उत्तम संयोग। सूर्य अर्घ्य के साथ चंद्रमा को शांत रखें (माता का सम्मान, पर्याप्त जल व शांत मन) जिससे एकाग्रता बनी रहे।'
          : 'सूर्य, गुरु व चंद्र (एकाग्रता/स्मरण शक्ति) को बली करने हेतु प्रातः जल्दी उठें, माता-पिता/गुरु का सम्मान करें और नियमित अभ्यास रखें।',
      tone: govtTone,
    },
    {
      id: 'wealth_debt_business',
      titleEn: 'Dhan Rekha, Business & Debt Relief (2/11th + Mercury)',
      titleHi: 'धन रेखा, व्यापार एवं कर्ज-मुक्ति योग',
      verdictEn: palmBusinessSupport && kundaliWealthSupport ? 'Strong Wealth & Trade Flow' : 'Structured Savings Advised',
      verdictHi: palmBusinessSupport && kundaliWealthSupport ? 'व्यापार व धन-संचय प्रबल' : 'सुनियोजित बचत व कर्ज-अनुशासन आवश्यक',
      basisEn: `Kundali Mercury ${(merSb?.ratio ?? 1).toFixed(2)}x, H2/H11 planets: ${planetsIn2or11.length} · Palm Money Triangle: ${moneyTriangleDetected ? 'Closed' : 'Open'}`,
      basisHi: `बुध बल ${(merSb?.ratio ?? 1).toFixed(2)}x, २/११वें भाव में ${planetsIn2or11.length} ग्रह · धन त्रिकोण: ${moneyTriangleDetected ? 'पूर्ण' : 'खुला'}`,
      guidanceEn: palmBusinessSupport
        ? 'Commercial acumen and multi-source income are well supported; clear existing debt systematically on Tuesdays/Wednesdays and avoid impulsive lending.'
        : 'Keep written budgets, close small recurring debts first, and avoid risky speculation until cash reserves are built.',
      guidanceHi: palmBusinessSupport
        ? 'व्यापार व स्व-उद्यम से आय के उत्तम योग हैं; कर्ज-मुक्ति हेतु मंगलवार/बुधवार को क्रमबद्ध किस्त चुकाएँ व बिना लिखा-पढ़ी उधार न दें।'
        : 'आय-व्यय का लिखित हिसाब रखें, अनावश्यक EMI से बचें और बुध-शुक्र संतुलन हेतु स्वच्छता व मीठी वाणी रखें।',
      tone: palmBusinessSupport && kundaliWealthSupport ? 'auspicious' : 'balanced',
    },
    {
      id: 'marriage_manglik_sync',
      titleEn: 'Marriage Timing, Manglik & Vivah Rekha Sync',
      titleHi: 'विवाह विलंब, मांगलिक एवं विवाह रेखा मिलान',
      verdictEn: isManglik || seventhAfflicted ? 'Patience & Proper Matching Needed' : loveTrustCaution ? 'Verify Trust & Avoid Blind Emotion' : marriagePalmSteady ? 'Harmonious Marriage Flow' : 'Balanced Partnership Path',
      verdictHi: isManglik || seventhAfflicted ? 'धैर्य व कुंडली-मिलान आवश्यक' : loveTrustCaution ? 'प्रेम में विवेक व विश्वास-जाँच आवश्यक' : marriagePalmSteady ? 'सुखद दांपत्य योग' : 'संतुलित वैवाहिक पथ',
      basisEn: `Mars in H${marsHouse || '?'} (${isManglik ? 'Manglik Check' : 'Non-Manglik'}), H7 planets: ${planetsIn7.length} · Palm Marriage: ${answers.marriageLine.replace(/_/g, ' ')}`,
      basisHi: `मंगल भाव ${marsHouse || '?'} (${isManglik ? 'मांगलिक स्थिति' : 'अमांगलिक'}), सप्तम भाव: ${planetsIn7.length} ग्रह`,
      guidanceEn:
        isManglik || seventhAfflicted || loveTrustCaution
          ? 'Verify compatibility and emotional honesty before deep commitment; avoid blind trust on sweet words alone, and worship Maa Parvati / Lord Shiva for relationship harmony.'
          : 'Emotional maturity and clear communication sustain a steady, supportive married life.',
      guidanceHi:
        isManglik || seventhAfflicted || loveTrustCaution
          ? 'प्रेम या विवाह में केवल मीठी बातों पर अंधविश्वास न करें—व्यवहार, कुंडली-मिलान और पारिवारिक पृष्ठभूमि की पूरी परख करें; शिव-पार्वती की आराधना से संबंध सुरक्षित रहते हैं।'
          : 'भावनात्मक परिपक्वता व आपसी संवाद से दांपत्य जीवन सुखमय व स्थायी रहेगा।',
      tone: isManglik || seventhAfflicted || loveTrustCaution ? 'caution' : 'auspicious',
    },
    {
      id: 'property_construction_timing',
      titleEn: 'Property & Construction Timing ("When to Build / Pause")',
      titleHi: 'मकान व प्रॉपर्टी समय परीक्षक (कब बनवाएँ / कब रुकें)',
      verdictEn: propertyReady ? 'Favorable Window (Check Muhurat)' : 'Pause & Verify Before Construction',
      verdictHi: propertyReady ? 'अनुकूल संयोग (शुभ मुहूर्त में आगे बढ़ें)' : 'अभी सावधानी रखें / निर्माण से पहले जाँच करें',
      basisEn: `H4 planets: ${planetsIn4.length} (${fourthAfflicted ? 'Saturn/Rahu/Ketu influence' : 'Clean'}), Mars ${(marSb?.ratio ?? 1).toFixed(2)}x, Dasha: ${activeMdLord || 'N/A'}`,
      basisHi: `चतुर्थ भाव: ${planetsIn4.length} ग्रह (${fourthAfflicted ? 'शनि/राहु/केतु प्रभाव' : 'संतुलित'}), मंगल ${(marSb?.ratio ?? 1).toFixed(2)}x, दशा: ${activeMdLord || '—'}`,
      guidanceEn: propertyReady
        ? 'Property acquisition/construction is supported when paired with a clean Griha-Pravesh / Bhoomi Pujan Muhurta and Vastu check.'
        : 'Fourth-house malefic/Dasha pressure warns against rushing into heavy loans or construction without legal verification, Vastu alignment, and a strict Shubh Muhurta.',
      guidanceHi: propertyReady
        ? 'भूमि/भवन के लिए समय सहायक है—बस शुद्ध भूमि-पूजन/गृह-प्रवेश मुहूर्त और वास्तु दिशा की जाँच अवश्य कर लें।'
        : 'चतुर्थ भाव या दशा में शनि/राहु-केतु का दबाव होने पर जल्दबाजी में बड़ा कर्ज या निर्माण न करें; कागजात, वास्तु और शुभ मुहूर्त की पूरी पुष्टि के बाद ही कदम बढ़ाएँ।',
      tone: propertyReady ? 'auspicious' : 'caution',
    },
    {
      id: 'planet_karma_audit',
      titleEn: 'Sun, Saturn & Rahu–Ketu Karma Audit',
      titleHi: 'सूर्य, शनि व राहु–केतु लाइव प्रभाव (क्यों ख़राब होते हैं ग्रह?)',
      verdictEn: weakPlanets.length === 0 ? 'Core Planets Steady' : `Focus Areas: ${weakPlanets.join(', ')}`,
      verdictHi: weakPlanets.length === 0 ? 'मुख्य ग्रह संतुलित हैं' : `सावधानी आवश्यक: ${weakPlanets.join(', ')}`,
      basisEn: `Rahu–Ketu Axis: ${rahuKetuAxis} · Sun ${sunStrong ? 'Strong' : 'Needs Care'} (${sunPos ? `H${sunPos.rasiHouseNumber}` : '—'}) · Saturn ${satStrong ? 'Strong' : 'Needs Discipline'} (${satPos ? `H${satPos.rasiHouseNumber}` : '—'})`,
      basisHi: `राहु–केतु अक्ष: ${rahuKetuAxis} · सूर्य ${sunStrong ? 'बली' : 'बलवर्धन योग्य'} · शनि ${satStrong ? 'बली' : 'अनुशासन योग्य'}`,
      guidanceEn:
        'Astro Uncle / Karma Rules: (1) Never disrespect parents or teachers (protects Sun/Jupiter), (2) Never waste food on your plate (protects Moon/Annapurna), (3) Pay workers fairly & keep SW/NE clean (calms Saturn/Rahu-Ketu), (4) Avoid shortcuts/deceit.',
      guidanceHi:
        'व्यवहार-आधारित ग्रह सुधार: (१) माता-पिता व गुरु का सम्मान करें (सूर्य-गुरु बल), (२) थाली में अन्न न छोड़ें (चंद्र-अन्नपूर्णा कृपा), (३) कर्मचारियों/सफाईकर्मियों का अपमान न करें व ईशान/नैऋत्य स्वच्छ रखें (शनि-राहु-केतु शांति), (४) शॉर्टकट व झूठ से बचें।',
      tone: weakPlanets.length >= 2 ? 'caution' : 'balanced',
    },
    {
      id: 'color_and_prosperity_guide',
      titleEn: 'Color Therapy & 5 Home Prosperity Habits',
      titleHi: 'रंग-चिकित्सा एवं घर में संपन्नता के ५ नियम',
      verdictEn: colorRec.en,
      verdictHi: colorRec.hi,
      basisEn: 'Matched to your Lagna Sign & Planetary Balance + Classical Vastu/Lakshmi Hygiene',
      basisHi: 'आपके लग्न, ग्रह-संतुलन और वास्तु-लक्ष्मी नियमों पर आधारित',
      guidanceEn:
        'Wear your balancing Lagna colors on important workdays. For home prosperity: keep the main entrance clean & well-lit, maintain a fresh Tulsi/lamp space, avoid clutter under beds/NE corner, keep drinking water in the NE/North, and start mornings calmly.',
      guidanceHi:
        'महत्वपूर्ण कार्यों में अपने लग्न के अनुकूल रंगों का प्रयोग करें। घर में संपन्नता हेतु: मुख्य द्वार स्वच्छ व प्रकाशयुक्त रखें, तुलसी/दीपक का स्थान साफ रखें, ईशान कोण (NE) में भारी कबाड़ न रखें, जल का स्थान उत्तर/ईशान में रखें और प्रातः शांत दिनचर्या अपनाएँ।',
      tone: 'auspicious',
    },
    {
      id: 'retrograde_saturn_effect',
      titleEn: 'Saturn & Retrograde Shani Audit (Vakri Shani)',
      titleHi: 'वक्री शनि व कर्म-फल ऑडिट',
      verdictEn: satPos?.isRetrograde
        ? 'Retrograde Saturn Active — Patience Multiplies Rewards'
        : satStrong
          ? 'Direct & Steady Saturn'
          : 'Saturn Needs Structured Effort',
      verdictHi: satPos?.isRetrograde
        ? 'वक्री शनि सक्रिय — धैर्य व ईमानदारी से बड़ा लाभ'
        : satStrong
          ? 'शनि मार्गी व संतुलित'
          : 'शनि बल हेतु अनुशासन आवश्यक',
      basisEn: `Saturn in H${satPos?.rasiHouseNumber ?? '?'} (${satPos?.isRetrograde ? 'Retrograde' : 'Direct'}), Shadbala ${(satSb?.ratio ?? 1).toFixed(2)}x · Fate Line: ${answers.fateLine.replace(/_/g, ' ')}`,
      basisHi: `शनि भाव ${satPos?.rasiHouseNumber ?? '?'} (${satPos?.isRetrograde ? 'वक्री' : 'मार्गी'}), षड्बल ${(satSb?.ratio ?? 1).toFixed(2)}x · भाग्य रेखा`,
      guidanceEn: satPos?.isRetrograde
        ? 'Retrograde Saturn tests patience early but grants enduring authority after thorough effort. Never take shortcuts, honor commitments, and serve elders/workers.'
        : 'Maintain steady daily routines, avoid procrastination, and light a mustard/sesame oil lamp on Saturday evenings if facing delays.',
      guidanceHi: satPos?.isRetrograde
        ? 'वक्री शनि पहले परीक्षा लेता है और ठोस परिश्रम के बाद स्थायी पद व सम्मान देता है। शॉर्टकट से बचें, वचन निभाएँ और श्रमिकों/बुजुर्गों की सेवा करें।'
        : 'नियमित दिनचर्या रखें, आलस्य त्यागें और कार्यों में विलंब होने पर शनिवार को सरसों/तिल के तेल का दीपक जलाएँ।',
      tone: satPos?.isRetrograde || !satStrong ? 'balanced' : 'auspicious',
    },
    {
      id: 'lifeline_vitality_guard',
      titleEn: 'Life Line Quality & Vitality Guard',
      titleHi: 'जीवन रेखा गुणवत्ता एवं स्वास्थ्य सुरक्षा',
      verdictEn:
        answers.lifeLine === 'deep_long'
          ? 'Strong Vitality Arc'
          : formations.includes('line_of_mars') || signs.includes('square')
            ? 'Protected by Mars Line / Square'
            : 'Preventive Health Care Advised',
      verdictHi:
        answers.lifeLine === 'deep_long'
          ? 'पुष्ट व सुरक्षित जीवन रेखा'
          : formations.includes('line_of_mars') || signs.includes('square')
            ? 'मंगल रेखा / रक्षक वर्ग से सुरक्षित'
            : 'स्वास्थ्य व दिनचर्या पर विशेष ध्यान दें',
      basisEn: `Life Line: ${answers.lifeLine.replace(/_/g, ' ')} · Mars Line: ${formations.includes('line_of_mars') ? 'Present' : 'Not Marked'} · Sun ${(sunSb?.ratio ?? 1).toFixed(2)}x`,
      basisHi: `जीवन रेखा स्थिति · मंगल रक्षा रेखा: ${formations.includes('line_of_mars') ? 'उपस्थित' : 'सामान्य'} · सूर्य बल ${(sunSb?.ratio ?? 1).toFixed(2)}x`,
      guidanceEn:
        answers.lifeLine === 'chained_islands' || answers.lifeLine === 'short_faint'
          ? 'Do not fear short or chained Life Lines—classical texts emphasize routine sleep, pranayama, morning sunlight, and regular medical checkups to build resilience.'
          : 'Sustained physical vitality; maintain balanced diet and daily movement to keep immunity high.',
      guidanceHi:
        answers.lifeLine === 'chained_islands' || answers.lifeLine === 'short_faint'
          ? 'कमजोर या श्रृंखलाबद्ध जीवन रेखा से डरें नहीं—नियमित नींद, प्राणायाम, प्रातः धूप सेवन और समय-समय पर स्वास्थ्य जांच से ऊर्जा व आयुष्य बल बढ़ता है।'
          : 'जीवनी शक्ति उत्तम है; संतुलित आहार व प्रातः व्यायाम से इसे निरंतर बनाए रखें।',
      tone:
        answers.lifeLine === 'chained_islands' || answers.lifeLine === 'short_faint'
          ? formations.includes('line_of_mars') || signs.includes('square')
            ? 'balanced'
            : 'caution'
          : 'auspicious',
    },
    {
      id: 'children_success_sync',
      titleEn: 'Children’s Education & Success Sync (H5 + Santan Rekha)',
      titleHi: 'संतान की शिक्षा, एकाग्रता एवं सफलता योग',
      verdictEn: jupStrong && merStrong ? 'Strong Wisdom & Study Support' : 'Consistent Study Routine & Encouragement Needed',
      verdictHi: jupStrong && merStrong ? 'विद्या व संतान उन्नति प्रबल' : 'एकाग्रता व सकारात्मक मार्गदर्शन आवश्यक',
      basisEn: `Kundali Jupiter ${(jupSb?.ratio ?? 1).toFixed(2)}x, Mercury ${(merSb?.ratio ?? 1).toFixed(2)}x · Palm Children Lines: ${childrenLines}`,
      basisHi: `गुरु बल ${(jupSb?.ratio ?? 1).toFixed(2)}x, बुध बल ${(merSb?.ratio ?? 1).toFixed(2)}x · हथेली संतान रेखा: ${childrenLines}`,
      guidanceEn:
        'Keep study desks facing East or North, minimize harsh criticism, encourage morning revision, and strengthen Mercury/Jupiter through reading and Saraswati/Ganesh remembrance.',
      guidanceHi:
        'पढ़ाई की मेज़ पूर्व या उत्तर दिशा में रखें, बच्चों की तुलना या कठोर आलोचना से बचें, प्रातः स्मरण अभ्यास कराएँ और बुध-गुरु बल हेतु गणेश/सरस्वती वंदना करें।',
      tone: jupStrong && merStrong ? 'auspicious' : 'balanced',
    },
    {
      id: 'jupiter_wisdom_remedy',
      titleEn: 'Jupiter (Brihaspati) Strength & Classical Remedies',
      titleHi: 'बृहस्पति (गुरु) बल एवं ज्ञान-समृद्धि उपाय',
      verdictEn: jupStrong && isMountProminent('jupiter') ? 'Strong Guru Blessing' : 'Guru Remedies Recommended',
      verdictHi: jupStrong && isMountProminent('jupiter') ? 'बृहस्पति व गुरु पर्वत प्रबल' : 'बृहस्पति बलवर्धन उपाय उपयोगी',
      basisEn: `Kundali Jupiter ${(jupSb?.ratio ?? 1).toFixed(2)}x · Jupiter Mount: ${isMountProminent('jupiter') ? 'Prominent' : 'Moderate'} · Solomon Ring: ${formations.includes('ring_of_solomon') ? 'Yes' : 'No'}`,
      basisHi: `कुंडली गुरु ${(jupSb?.ratio ?? 1).toFixed(2)}x · गुरु पर्वत · दीक्षा रेखा: ${formations.includes('ring_of_solomon') ? 'हाँ' : 'नहीं'}`,
      guidanceEn:
        'Respect teachers and elders, apply a light saffron/turmeric tilak on Thursdays, read spiritual/wisdom literature, and donate yellow grains/books to deserving students.',
      guidanceHi:
        'गुरुजनों व बड़ों का सम्मान करें, गुरुवार को केसर/हल्दी का हल्का तिलक लगाएँ, सत्संग/ज्ञान-ग्रंथ पढ़ें और जरूरतमंद विद्यार्थियों को पुस्तक या पीले अन्न का दान करें।',
      tone: jupStrong ? 'auspicious' : 'balanced',
    },
    {
      id: 'family_kutumba_harmony',
      titleEn: 'Family Peace & Household Harmony (H2 + H4 + Moon)',
      titleHi: 'घर के कष्ट निवारण एवं पारिवारिक सामंजस्य',
      verdictEn: !fourthAfflicted && !seventhAfflicted ? 'Peaceful Household Flow' : 'Mindful Speech & Home Calm Advised',
      verdictHi: !fourthAfflicted && !seventhAfflicted ? 'पारिवारिक शांति अनुकूल' : 'वाणी-संयम व गृह-शांति प्रयास आवश्यक',
      basisEn: `H4 planets: ${planetsIn4.length}, H7 planets: ${planetsIn7.length} · Heart Line: ${answers.heartLine.replace(/_/g, ' ')}`,
      basisHi: `चतुर्थ भाव: ${planetsIn4.length} ग्रह, सप्तम भाव: ${planetsIn7.length} ग्रह · हृदय रेखा`,
      guidanceEn:
        'Individual charts interact within a family; calm evening family meals without gadgets, forgiving speech, and evening lamp lighting reduce household stress.',
      guidanceHi:
        'एक व्यक्ति की कुंडली व व्यवहार का असर पूरे परिवार पर पड़ता है; संध्या समय दीपक जलाना, परिवार के साथ शांत भोजन और मधुर संवाद घर के कष्ट दूर करता है।',
      tone: fourthAfflicted || seventhAfflicted ? 'caution' : 'auspicious',
    },
    {
      id: 'resilience_anti_superstition',
      titleEn: 'Tough-Time Resilience & Anti-Superstition Shield',
      titleHi: 'कमज़ोर परिस्थिति में संबल एवं अंधविश्वास-रक्षा',
      verdictEn: ['Rahu', 'Ketu', 'Saturn'].includes(activeMdLord) ? 'Stay Steady — Avoid Fear & Superstition' : 'Grounded Rational Faith',
      verdictHi: ['Rahu', 'Ketu', 'Saturn'].includes(activeMdLord) ? 'धैर्य रखें — टोने-टोटके के भय से बचें' : 'संतुलित व तर्कसंगत आस्था',
      basisEn: `Active Mahadasha: ${activeMdLord || 'Checked via Chart'} · Mystic Cross: ${formations.includes('mystic_cross') ? 'Present' : 'No'}`,
      basisHi: `सक्रिय महादशा: ${activeMdLord || 'कुंडली आधारित'} · गूढ़ विद्या क्रॉस`,
      guidanceEn:
        'During tough Dasha phases, never fall into fear of black magic or costly superstitions. Rely on steady Gayatri/Hanuman/Shiva prayer, disciplined work, clean habits, and practical action.',
      guidanceHi:
        'कठिन परिस्थिति में तंत्र-मंत्र या काले जादू के डर व ठगी में न पड़ें। गायत्री/हनुमान चालीसा/शिव आराधना, शुद्ध आचरण, और निरंतर कर्म से हर कमज़ोर समय पार होता है।',
      tone: ['Rahu', 'Ketu', 'Saturn'].includes(activeMdLord) ? 'caution' : 'auspicious',
    },
    {
      id: 'mars_mangal_remedy',
      titleEn: 'Mars (Mangal) Vitality, Temper & Remedies',
      titleHi: 'मंगल (Mangal) बल, क्रोध-नियंत्रण एवं उपाय',
      verdictEn: (marSb?.ratio ?? 1) >= 1.0 && !isManglik ? 'Balanced Courage & Drive' : 'Channel Mars Energy Constructively',
      verdictHi: (marSb?.ratio ?? 1) >= 1.0 && !isManglik ? 'संतुलित पराक्रम व ऊर्जा' : 'मंगल ऊर्जा का सकारात्मक उपयोग आवश्यक',
      basisEn: `Mars in H${marsHouse || '?'} · Shadbala ${(marSb?.ratio ?? 1).toFixed(2)}x · Mars Mount: ${isMountProminent('mars_lower') || isMountProminent('mars_upper') ? 'Prominent' : 'Moderate'}`,
      basisHi: `मंगल भाव ${marsHouse || '?'} · षड्बल ${(marSb?.ratio ?? 1).toFixed(2)}x · मंगल पर्वत`,
      guidanceEn:
        'Channel Mars into daily exercise/sports rather than anger, maintain respectful bonds with siblings, stay hydrated, and recite Hanuman Chalisa or donate red lentils on Tuesdays.',
      guidanceHi:
        'मंगल की ऊर्जा को क्रोध के बजाय नियमित व्यायाम/खेल में लगाएँ, भाई-बहनों से मधुर संबंध रखें और मंगलवार को हनुमान चालीसा पाठ या मसूर दान करें।',
      tone: (marSb?.ratio ?? 1) < 1.0 || isManglik ? 'balanced' : 'auspicious',
    },
  ];
}
