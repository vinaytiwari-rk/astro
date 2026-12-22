/**
 * Classical Western (Benham, Cheiro, Psychos) + Vedic (Samudrika, Astro-Palmistry, Hasta Sanjivan)
 * Deep Palmistry Knowledge & Synthesis Rules
 */

import type {
  CheiroHandType,
  ChildrenLinesType,
  FingerKnotsType,
  FingerRatioType,
  HandColorType,
  HeadLineOriginType,
  PalmConsistencyType,
  PalmistryAnswers,
  ThumbType,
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
      } कलाई पर ${manibandhaCount} मणिबंध रेखाएँ (${manibandhaCount * 28}–${manibandhaCount * 30} वर्ष के जीवन-चक्र) शारीरिक बल व पारिवारिक सुख दर्शाती हैं।`,
    },
  ];
}
