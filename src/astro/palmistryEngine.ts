/**
 * Interactive Samudrika Shastra Palmistry Engine
 * AV Astro Vibe — 100% Offline, Zero External API Dependency
 *
 * Implements interactive Q&A-driven palmistry ("puchh puchh kar falkathan"):
 * Evaluates hand shape, life line, heart line, head line, fate line, sun line,
 * mounts of Venus/Jupiter, and marriage lines into comprehensive, unvarnished life predictions.
 */

export interface PalmistryAnswers {
  activeHand: 'right' | 'left';
  handType: 'earth' | 'air' | 'fire' | 'water';
  lifeLine: 'deep_long' | 'short_faint' | 'forked_moon' | 'chained_islands';
  heartLine: 'under_jupiter' | 'under_saturn' | 'between_jupiter_saturn' | 'trident' | 'drooping_head';
  headLine: 'straight_mars' | 'sloping_moon' | 'writers_fork' | 'short';
  fateLine: 'from_wrist_to_saturn' | 'from_moon' | 'from_lifeline' | 'starts_after_35' | 'broken_faint';
  sunLine: 'prominent_deep' | 'upper_palm_only' | 'subtle_absent';
  mountVenusJupiter: 'both_prominent' | 'venus_dominant' | 'jupiter_dominant' | 'flat_moderate';
  marriageLine: 'single_deep' | 'multiple_lines' | 'forked_end' | 'curved_down';
}

export interface PalmistryReport {
  handClassificationEn: string;
  handClassificationHi: string;
  temperamentAndPersonalityEn: string;
  temperamentAndPersonalityHi: string;
  careerAndDestinyEn: string;
  careerAndDestinyHi: string;
  primeDestinyRiseAge: number;
  loveAndMaritalDestinyEn: string;
  loveAndMaritalDestinyHi: string;
  healthAndVitalityIndexEn: string;
  healthAndVitalityIndexHi: string;
  majorTurningPoints: Array<{ age: number; predictionHi: string; predictionEn: string }>;
  classicalRemediesEn: string;
  classicalRemediesHi: string;
  samudrikaYogasIdentifiedHi: string[];
  samudrikaYogasIdentifiedEn: string[];
}

export const DEFAULT_PALMISTRY_ANSWERS: PalmistryAnswers = {
  activeHand: 'right',
  handType: 'earth',
  lifeLine: 'deep_long',
  heartLine: 'between_jupiter_saturn',
  headLine: 'sloping_moon',
  fateLine: 'from_wrist_to_saturn',
  sunLine: 'prominent_deep',
  mountVenusJupiter: 'both_prominent',
  marriageLine: 'single_deep',
};

export function computePalmistryReading(answers: PalmistryAnswers): PalmistryReport {
  // 1. Hand Shape & Temperament
  let handClassificationHi = 'पृथ्वी हस्त (Earth Hand: चौकोर हथेली, छोटी दृढ़ अंगुलियां)';
  let handClassificationEn = 'Earth Hand: Square Palm with Sturdy Practical Fingers';
  let temperamentHi = 'आप अत्यंत व्यावहारिक, जमीन से जुड़े, विश्वसनीय और श्रमसाध्य कार्यों में कुशल व्यक्तित्व के धनी हैं। कोरी कल्पनाओं की अपेक्षा ठोस परिणाम आपको अधिक प्रिय हैं।';
  let temperamentEn = 'Grounded, dependable, realistic, and highly practical. You prefer tangible results over abstract theories and possess natural stamina.';

  if (answers.handType === 'air') {
    handClassificationHi = 'वायु हस्त (Air Hand: चौकोर हथेली, लंबी बौद्धिक अंगुलियां)';
    handClassificationEn = 'Air Hand: Square Palm with Long Intellectual Fingers';
    temperamentHi = 'आप तीव्र तार्किक बुद्धि, उत्कृष्ट संवादी क्षमता, विश्लेषण और निरंतर नए विचारों को जन्म देने वाले प्रखर बुद्धिजीवी हैं।';
    temperamentEn = 'Highly communicative, analytical, curious, and mentally agile. You excel in intellectual pursuits, ideas, and human networks.';
  } else if (answers.handType === 'fire') {
    handClassificationHi = 'अग्नि हस्त (Fire Hand: आयताकार हथेली, छोटी ऊर्जावान अंगुलियां)';
    handClassificationEn = 'Fire Hand: Long Rectangular Palm with Short Dynamic Fingers';
    temperamentHi = 'आप अदम्य ऊर्जा, साहसिक महत्वाकांक्षा, नेतृत्व और त्वरित निर्णय लेने वाले कर्मठ व्यक्ति हैं। एकरसता से ऊबना और निरंतर नए लक्ष्य साधना आपका स्वभाव है।';
    temperamentEn = 'Passionate, energetic, ambitious, and decisive. You thrive on excitement, bold initiatives, and dynamic leadership challenges.';
  } else if (answers.handType === 'water') {
    handClassificationHi = 'जल हस्त (Water Hand: आयताकार हथेली, लंबी सुकोमल अंगुलियां)';
    handClassificationEn = 'Water Hand: Long Palm with Slender Intuitive Fingers';
    temperamentHi = 'आप गहरी अंतर्दृष्टि, असीम संवेदनशीलता, कलात्मक सौंदर्यबोध और दूसरों के मनोभावों को बिना कहे समझ लेने वाले संवेदनशील आत्मा हैं।';
    temperamentEn = 'Deeply empathetic, artistic, imaginative, and psychic. You feel things intensely and perceive subtle psychological currents.';
  }

  // 2. Career & Destiny (Fate Line + Sun Line + Head Line)
  let careerHi = '';
  let careerEn = '';
  let primeAge = 28;
  const yogasHi: string[] = [];
  const yogasEn: string[] = [];

  if (answers.fateLine === 'from_wrist_to_saturn') {
    primeAge = 24;
    careerHi = 'मणिबंध से प्रारंभ होकर शनि पर्वत तक जाने वाली अखंड भाग्य रेखा दर्शाती है कि आपको कम आयु से ही स्पष्ट लक्ष्य और भाग्य का प्रबल संबल प्राप्त है। स्वतंत्र व्यवसाय अथवा उच्च प्रशासनिक पद पर आपका प्रभुत्व रहेगा।';
    careerEn = 'Clear fate line running from wrist directly to Saturn mount indicates an early sense of direction, structural stability, and royal career advancement.';
    yogasHi.push('अखंड लक्ष्मी भाग्य योग (Enduring Wealth Line)');
    yogasEn.push('Unbroken Saturn Line');
  } else if (answers.fateLine === 'from_moon') {
    primeAge = 29;
    careerHi = 'चंद्र पर्वत से उदय होने वाली भाग्य रेखा संकेत देती है कि आपका भाग्योदय जनसामान्य के सहयोग, कला, मीडिया, विदेशी संपर्कों अथवा विवाह के उपरांत तीव्र गति से होगा। जनता का स्वाभाविक स्नेह आपको मिलता है।';
    careerEn = 'Fate line originating from the Mount of Moon indicates that destiny flourishes through public favor, international travel, partnerships, or creative patronage.';
    yogasHi.push('चंद्र-प्रभा जनप्रिय योग (Public Acclaim Line)');
    yogasEn.push('Lunar Destiny Line');
  } else if (answers.fateLine === 'from_lifeline') {
    primeAge = 32;
    careerHi = 'जीवन रेखा से प्रस्फुटित होने वाली भाग्य रेखा बताती है कि आपकी सफलता पैतृक संपत्ति से नहीं, बल्कि आपकी स्वयं की अनथक मेहनत, पसीने और आत्मबल से अर्जित "सेल्फ-मेड" साम्राज्य होगी।';
    careerEn = 'Fate line rising from the Life Line marks a self-made individual who carves out wealth and prestige entirely through personal toil and determination.';
    yogasHi.push('स्वावलंबन कीर्ति योग (Self-Made Wealth Line)');
    yogasEn.push('Self-Created Destiny Line');
  } else if (answers.fateLine === 'starts_after_35') {
    primeAge = 36;
    careerHi = '३५ वर्ष की आयु तक जीवन में कड़ा संघर्ष, अनुभव और परीक्षण रहेगा। ३६वें वर्ष में मस्तिष्क रेखा को पार करते ही भाग्य का स्वर्णिम द्वार खुलेगा और अकूत धन-संपत्ति का संचय होगा।';
    careerEn = 'The golden phase of prosperity unfolds definitively past age 35, converting hard-earned life wisdom into exponential financial abundance.';
    yogasHi.push('उत्तरार्ध कनक योग (Late Flowering Abundance)');
    yogasEn.push('Mature Destiny Surge');
  } else {
    primeAge = 30;
    careerHi = 'भाग्य रेखा में रुकावटें संकेत देती हैं कि आपका कॅरियर एक सीधे ढर्रे पर नहीं चलेगा। आप जीवन में कई बार कार्यक्षेत्र बदलेंगे और एकाधिक स्रोतों से धन अर्जित करेंगे।';
    careerEn = 'A versatile destiny that reinvents itself across distinct phases, prospering through adaptive independent enterprise rather than routine jobs.';
  }

  // Sun Line addition
  if (answers.sunLine === 'prominent_deep') {
    careerHi += ' अनामिका के नीचे गहरी सूर्य रेखा आपको राज्य सम्मान, उच्च सामाजिक प्रतिष्ठा और अपने क्षेत्र में निर्विवाद नाम प्रदान करेगी।';
    careerEn += ' Prominent Sun line confirms royal honors, executive prestige, and enduring public recognition in your profession.';
    yogasHi.push('सूर्य कीर्ति योग (Apollo Fame Mark)');
    yogasEn.push('Prominent Sun Line of Fame');
  }

  // 3. Love & Marital Destiny (Heart Line + Marriage Line)
  let loveHi = '';
  let loveEn = '';

  if (answers.heartLine === 'under_jupiter') {
    loveHi = 'हृदय रेखा का गुरु पर्वत तक पहुंचना दर्शाता है कि आप प्रेम में अत्यंत निष्ठावान, आदर्शवादी और जीवनसाथी को हृदय से पूजने वाले व्यक्ति हैं। आपका दांपत्य पारस्परिक सम्मान पर आधारित होगा।';
    loveEn = 'Heart line terminating under Jupiter mount reflects idealistic fidelity, high romantic nobility, and unwavering loyalty in relationships.';
    yogasHi.push('बृहस्पति पवित्र प्रेम योग (Nobility in Love)');
    yogasEn.push('Jovian Heart Arc');
  } else if (answers.heartLine === 'under_saturn') {
    loveHi = 'शनि पर्वत पर समाप्त होने वाली हृदय रेखा दर्शाती है कि आप प्रेम में अति-भावुकता के स्थान पर व्यावहारिक सुरक्षा, भौतिक सुख और आत्मनिर्भरता को प्राथमिकता देते हैं।';
    loveEn = 'Heart line ending under Saturn denotes a practical, self-contained, and pragmatic approach to romance prioritizing financial stability.';
  } else if (answers.heartLine === 'trident') {
    loveHi = 'हृदय रेखा के अंत में त्रिशूल का शुभ चिन्ह अत्यंत दुर्लभ है! यह भावुकता, ज्ञान और भौतिक समृद्धि का संपूर्ण संतुलन देता है। आपका जीवनसाथी अत्यंत गुणवान, सुसंस्कृत और भाग्यवान होगा।';
    loveEn = 'A trident formation at the terminal of the heart line is exceptionally auspicious, balancing emotion, discernment, and profound domestic prosperity.';
    yogasHi.push('शिव-शक्ति त्रिशूल हृदय योग (Sacred Trident of Harmony)');
    yogasEn.push('Trident Heart Mark');
  } else {
    loveHi = 'हृदय रेखा का गुरु और शनि के मध्य समाप्त होना एक आदर्श संतुलित दांपत्य देता है, जिसमें प्रेम की मिठास और सांसारिक जिम्मेदारी दोनों का सुंदर समन्वय होता है।';
    loveEn = 'Heart line terminating between Jupiter and Saturn creates an ideal equilibrium between deep emotional devotion and mature life realism.';
  }

  if (answers.marriageLine === 'single_deep') {
    loveHi += ' कनिष्ठा के नीचे एक ही स्पष्ट गहरी रेखा आजीवन एकनिष्ठ, स्थायी और सुखद दांपत्य जीवन का स्पष्ट प्रमाण है।';
    loveEn += ' A single, deep marriage line signifies lifelong emotional companionship and steadfast domestic harmony.';
  } else if (answers.marriageLine === 'forked_end') {
    loveHi += ' विवाह रेखा के अंत में द्विशाखा विचारों के मतभेद अथवा व्यावसायिक यात्राओं के कारण समय-समय पर दूरी की ओर संकेत करती है; संवाद बनाए रखना आवश्यक है।';
    loveEn += ' A forked marriage line cautions against petty ego disputes or forced physical separations due to professional travel.';
  }

  // 4. Health & Vitality (Life Line + Mounts)
  let healthHi = '';
  let healthEn = '';

  if (answers.lifeLine === 'deep_long') {
    healthHi = 'शुक्र पर्वत को घेरती हुई स्पष्ट, अटूट और गहरी जीवन रेखा असीम जीवन ऊर्जा, उत्कृष्ट रोग प्रतिरोधक क्षमता और दीर्घायु (८० से ९०+ वर्ष) का वरदान देती है।';
    healthEn = 'A deep, continuous life line curving generously around the Mount of Venus bestows exceptional vitality, robust immunity, and a full long lifespan.';
    yogasHi.push('दीर्घायु अमृत रेखा (Long Life Vitality Mark)');
    yogasEn.push('Unbroken Vitality Arc');
  } else if (answers.lifeLine === 'forked_moon') {
    healthHi = 'जीवन रेखा का अंत में चंद्र पर्वत की ओर मुड़ना सुदूर देशों की यात्रा, विदेश में निवास और जीवन के उत्तरार्ध में स्थान परिवर्तन से उत्तम स्वास्थ्य व संपन्नता का योग बनाता है।';
    healthEn = 'Life line branching towards Mount of Moon indicates extensive foreign travel, overseas resettlement, and rejuvenated health in later decades.';
    yogasHi.push('वैदेशिक भाग्योदय योग (Foreign Settlement Branch)');
    yogasEn.push('Voyager Line of Moon');
  } else {
    healthHi = 'जीवन रेखा में सूक्ष्म रुकावटें संकेत देती हैं कि आपको मानसिक तनाव, अनिद्रा और खान-पान की अनियमितता से बचना होगा। नियमित योग और ध्यान आपके लिए अनिवार्य औषधि हैं।';
    healthEn = 'Sensitive vitality reserves suggest that stress management, disciplined sleep, and wholesome nutrition are vital for maintaining peak stamina.';
  }

  // 5. Major Turning Points
  const majorTurningPoints = [
    {
      age: 21,
      predictionHi: 'शिक्षा पूर्ण होने अथवा प्रथम महत्वपूर्ण व्यक्तिगत व व्यावसायिक दिशा का निर्धारण।',
      predictionEn: 'Completion of foundation education and establishing decisive career direction.',
    },
    {
      age: primeAge,
      predictionHi: `आयु ${primeAge} वर्ष: आपके जीवन का सबसे बड़ा भाग्योदय पड़ाव — पदोन्नति, नया उद्यम अथवा विवाह का शुभ संयोग।`,
      predictionEn: `Age ${primeAge}: Prime career breakthrough, financial leap, or sacred marital milestone.`,
    },
    {
      age: 38,
      predictionHi: 'स्थाई अचल संपत्ति (मकान, भूमि अथवा वाहन) का विशाल लाभ और सामाजिक प्रतिष्ठा में भारी वृद्धि।',
      predictionEn: 'Acquisition of permanent real estate, property expansion, and elevated social eminence.',
    },
    {
      age: 50,
      predictionHi: 'जीवन के उत्तरार्ध का स्वर्णिम काल — आध्यात्मिक गहराई, बच्चों की सफलता और संस्थागत नेतृत्व।',
      predictionEn: 'Golden mature era marked by spiritual depth, progeny success, and institutional leadership.',
    },
  ];

  // 6. Classical Samudrika Remedies
  let remediesHi = 'सामुद्रिक शास्त्र अनुसार: प्रतिदिन प्रातः सूर्योदय के दर्शन करें, कनिष्ठिका में चांदी या तांबे का छल्ला धारण करें, तथा पक्षियों को नियमित जल-अन्न दें।';
  let remediesEn = 'Classical Samudrika prescription: Gaze at the morning dawn for optic vitality, wear a solid silver or copper band, and provide clean water and grain for birds daily.';

  if (answers.mountVenusJupiter === 'venus_dominant') {
    remediesHi += ' शुक्र पर्वत की अनुकूलता हेतु शुक्रवार को सुगंधित इत्र का प्रयोग करें और माता लक्ष्मी का ध्यान करें।';
    remediesEn += ' To harmonize elevated Venus, use natural floral fragrances on Fridays and honor feminine divinity.';
  } else if (answers.mountVenusJupiter === 'jupiter_dominant') {
    remediesHi += ' गुरु पर्वत के बल हेतु माथे पर केसर का तिलक लगाएं और गुरुवार को पीले फल या चने की दाल दान करें।';
    remediesEn += ' To harness dominant Jupiter, apply a saffron tilak and share yellow fruits or lentils on Thursdays.';
  }

  return {
    handClassificationEn,
    handClassificationHi,
    temperamentAndPersonalityEn: temperamentEn,
    temperamentAndPersonalityHi: temperamentHi,
    careerAndDestinyEn: careerEn,
    careerAndDestinyHi: careerHi,
    primeDestinyRiseAge: primeAge,
    loveAndMaritalDestinyEn: loveEn,
    loveAndMaritalDestinyHi: loveHi,
    healthAndVitalityIndexEn: healthEn,
    healthAndVitalityIndexHi: healthHi,
    majorTurningPoints,
    classicalRemediesEn: remediesEn,
    classicalRemediesHi: remediesHi,
    samudrikaYogasIdentifiedHi: yogasHi,
    samudrikaYogasIdentifiedEn: yogasEn,
  };
}

export type SamudrikaSignId =
  | 'matsya'
  | 'trishul'
  | 'swastik'
  | 'padma'
  | 'shankha'
  | 'square'
  | 'triangle'
  | 'til_jupiter'
  | 'cross_saturn'
  | 'island_life';

export type ThumbType = 'firm_balanced' | 'flexible_back' | 'short_impulsive';
export type FingerRatioType = 'index_longer' | 'ring_longer' | 'balanced';

export const SAMUDRIKA_SIGNS: Array<{
  id: SamudrikaSignId;
  labelEn: string;
  labelHi: string;
  effectEn: string;
  effectHi: string;
  isAuspicious: boolean;
}> = [
  {
    id: 'matsya',
    labelEn: 'Fish Sign (Matsya)',
    labelHi: 'मत्स्य (मछली) चिह्न',
    effectEn: 'Classical Matsya Yoga: Sudden wealth, spiritual grace, overseas fortune & protection in later life.',
    effectHi: 'मत्स्य योग: आकस्मिक धन लाभ, विदेश यात्रा, आध्यात्मिक कृपा व जीवन के उत्तरार्ध में अखंड समृद्धि।',
    isAuspicious: true,
  },
  {
    id: 'trishul',
    labelEn: 'Trident (Trishul)',
    labelHi: 'त्रिशूल चिह्न',
    effectEn: 'Trishul Yoga: Threefold blessings of wealth, authority, and fame; immense Shiva/Guru protection.',
    effectHi: 'त्रिशूल योग: धन, पद-प्रतिष्ठा और यश की त्रिविध सिद्धि तथा ईश्वरीय रक्षा।',
    isAuspicious: true,
  },
  {
    id: 'swastik',
    labelEn: 'Swastik',
    labelHi: 'स्वास्तिक चिह्न',
    effectEn: 'Mangala Swastik: High integrity, scholarly respect, and auspicious family lineage.',
    effectHi: 'मंगल स्वास्तिक: उच्च मान-सम्मान, शास्त्र-ज्ञान व कुलीन समृद्धि।',
    isAuspicious: true,
  },
  {
    id: 'padma',
    labelEn: 'Lotus (Padma)',
    labelHi: 'कमल (पद्म) चिह्न',
    effectEn: 'Padma Lakshmi Yoga: Royal leadership, artistic/teaching mastery, and enduring prosperity.',
    effectHi: 'पद्म लक्ष्मी योग: राजतुल्य सम्मान, ज्ञान-नेतृत्व और स्थायी ऐश्वर्य।',
    isAuspicious: true,
  },
  {
    id: 'shankha',
    labelEn: 'Conch (Shankha)',
    labelHi: 'शंख चिह्न',
    effectEn: 'Shankha Yoga: Eloquence, travel over oceans, and victory over rivals.',
    effectHi: 'शंख योग: प्रभावी वाणी, दूरस्थ यात्राएं और प्रतिस्पर्धियों पर विजय।',
    isAuspicious: true,
  },
  {
    id: 'square',
    labelEn: 'Protective Square',
    labelHi: 'चतुर्भुज (रक्षा वर्ग)',
    effectEn: 'Rakshaka Varga: Shields against accidents, financial ruin, and breaks on major lines.',
    effectHi: 'रक्षक वर्ग: दुर्घटना, आर्थिक हानि और रेखा-दोषों से अद्भुत बचाव।',
    isAuspicious: true,
  },
  {
    id: 'triangle',
    labelEn: 'Triangle (Trikona)',
    labelHi: 'त्रिभुज (त्रिकोण)',
    effectEn: 'Vidya & Dhan Trikona: Scientific intellect, strategic thinking, and ancestral property.',
    effectHi: 'विद्या व धन त्रिकोण: वैज्ञानिक/रणनीतिक बुद्धि और पैतृक या अचल संपत्ति।',
    isAuspicious: true,
  },
  {
    id: 'til_jupiter',
    labelEn: 'Mole on Palm / Mount',
    labelHi: 'हथेली/पर्वत पर तिल',
    effectEn: 'Samudrika Til Caution: Demands patience with ego, marriage delays, or sudden expenses depending on mount.',
    effectHi: 'तिल विचार: संबंधित पर्वत (गुरु/शुक्र/शनि) के फल में संघर्ष या विलंब; दान-उपाय से शांति।',
    isAuspicious: false,
  },
  {
    id: 'cross_saturn',
    labelEn: 'Cross on Saturn / Sun',
    labelHi: 'शनि/सूर्य पर्वत पर क्रॉस',
    effectEn: 'Karmic Cross: Advises caution against risky speculation, legal disputes, or overwork.',
    effectHi: 'क्रॉस चिह्न: जोखिम भरे निवेश, विवाद और अत्यधिक तनाव से सावधानी आवश्यक।',
    isAuspicious: false,
  },
  {
    id: 'island_life',
    labelEn: 'Island / Yava on Line',
    labelHi: 'रेखा पर द्वीप/यव चिह्न',
    effectEn: 'Energy Dip Zone: Indicates temporary fatigue or transition; Yava on thumb joint (Angushtha Yava) gives wealth.',
    effectHi: 'द्वीप/यव: रेखा पर द्वीप अस्थायी तनाव देता है, किंतु अंगूठे के जोड़ पर यव चिह्न अपार धनदायक होता है।',
    isAuspicious: false,
  },
];

export interface ExtendedSamudrikaInput {
  signs: SamudrikaSignId[];
  thumbType: ThumbType;
  fingerRatio: FingerRatioType;
}

export interface ExtendedSamudrikaReport extends PalmistryReport {
  thumbAndFingersEn: string;
  thumbAndFingersHi: string;
  signsSummaryEn: string[];
  signsSummaryHi: string[];
}

export function computeComprehensiveSamudrikaReading(
  answers: PalmistryAnswers,
  extended?: ExtendedSamudrikaInput,
): ExtendedSamudrikaReport {
  const base = computePalmistryReading(answers);
  const signs = extended?.signs ?? [];
  const thumb = extended?.thumbType ?? 'firm_balanced';
  const finger = extended?.fingerRatio ?? 'balanced';

  const thumbHi =
    thumb === 'firm_balanced'
      ? 'संतुलित व दृढ़ अंगूठा: इच्छाशक्ति (प्रथम पोर) और तर्कशक्ति (द्वितीय पोर) का श्रेष्ठ संतुलन — आप जो ठानते हैं उसे योजनाबद्ध ढंग से पूर्ण करते हैं।'
      : thumb === 'flexible_back'
        ? 'लचीला अंगूठा: उदार, मिलनसार और परिस्थितियों के अनुसार तुरंत ढल जाने वाला स्वभाव; कला व जनसंपर्क में सफल।'
        : 'छोटा/तीव्र अंगूठा: त्वरित प्रतिक्रिया व भावनात्मक निर्णय; बड़े फैसलों में धैर्य लाभदायक।';

  const thumbEn =
    thumb === 'firm_balanced'
      ? 'Balanced Firm Thumb: Strong harmony between Willpower (1st phalange) and Logic (2nd phalange), giving steady execution.'
      : thumb === 'flexible_back'
        ? 'Supple Back-Bending Thumb: Adaptable, generous, and socially versatile temperament.'
        : 'Short Decisive Thumb: Quick instinct and emotional drive; deliberate pausing improves outcomes.';

  const fingerHi =
    finger === 'index_longer'
      ? 'तर्जनी (गुरु उँगली) लंबी: जन्मजात नेतृत्व, प्रशासनिक अधिकार और स्वाभिमान।'
      : finger === 'ring_longer'
        ? 'अनामिका (सूर्य उँगली) लंबी: रचनात्मकता, जोखिम लेने का साहस, यश व कलात्मक आकर्षण।'
        : 'संतुलित उँगलियाँ: व्यावहारिक बुद्धि व भावनात्मक स्थिरता का उत्तम मेल।';

  const fingerEn =
    finger === 'index_longer'
      ? 'Longer Index (Jupiter) Finger: Natural leadership, executive authority, and self-respect.'
      : finger === 'ring_longer'
        ? 'Longer Ring (Apollo) Finger: Creative flair, calculated risk-taking, and public charisma.'
        : 'Balanced Finger Proportions: Even blend of leadership, creativity, and practical judgment.';

  const signsSummaryEn: string[] = [];
  const signsSummaryHi: string[] = [];
  const extraYogasEn = [...base.samudrikaYogasIdentifiedEn];
  const extraYogasHi = [...base.samudrikaYogasIdentifiedHi];

  for (const sId of signs) {
    const meta = SAMUDRIKA_SIGNS.find((s) => s.id === sId);
    if (!meta) continue;
    signsSummaryEn.push(`${meta.labelEn}: ${meta.effectEn}`);
    signsSummaryHi.push(`${meta.labelHi}: ${meta.effectHi}`);
    if (meta.isAuspicious) {
      extraYogasEn.push(meta.labelEn);
      extraYogasHi.push(meta.labelHi);
    }
  }

  return {
    ...base,
    samudrikaYogasIdentifiedEn: extraYogasEn,
    samudrikaYogasIdentifiedHi: extraYogasHi,
    thumbAndFingersEn: `${thumbEn} ${fingerEn}`,
    thumbAndFingersHi: `${thumbHi} ${fingerHi}`,
    signsSummaryEn,
    signsSummaryHi,
  };
}

export interface KundaliPalmSyncItem {
  planet: string;
  planetHi: string;
  mountScore: number;
  shadbalaRatio: number;
  alignmentStatus: 'Amplified (Both Strong)' | 'Earned Through Karma' | 'Latent Kundali Potential' | 'Needs Balance';
  alignmentStatusHi: string;
  noteEn: string;
  noteHi: string;
}

export function computeKundaliPalmistrySync(
  mounts: Array<{ id: string; planetEn: string; planetHi: string; score: number }>,
  chart: { shadbala?: Array<{ planet: string; ratio: number; isStrong: boolean }> },
): KundaliPalmSyncItem[] {
  const planetPairs: Array<{ mountId: string; planet: string; planetHi: string }> = [
    { mountId: 'jupiter', planet: 'Jupiter', planetHi: 'बृहस्पति' },
    { mountId: 'saturn', planet: 'Saturn', planetHi: 'शनि' },
    { mountId: 'sun', planet: 'Sun', planetHi: 'सूर्य' },
    { mountId: 'mercury', planet: 'Mercury', planetHi: 'बुध' },
    { mountId: 'mars_upper', planet: 'Mars', planetHi: 'मंगल' },
    { mountId: 'venus', planet: 'Venus', planetHi: 'शुक्र' },
    { mountId: 'moon', planet: 'Moon', planetHi: 'चंद्र' },
  ];

  return planetPairs.map((pair) => {
    const mountScore = mounts.find((m) => m.id === pair.mountId)?.score ?? 58;
    const sb = chart.shadbala?.find((s) => s.planet === pair.planet);
    const ratio = sb ? Number(sb.ratio.toFixed(2)) : 1.0;
    const kundaliStrong = ratio >= 1.0;
    const palmStrong = mountScore >= 65;

    let alignmentStatus: KundaliPalmSyncItem['alignmentStatus'] = 'Needs Balance';
    let alignmentStatusHi = 'संतुलन आवश्यक';
    let noteEn = `Both ${pair.planet} in Kundali (${ratio}x) and Palm Mount (${mountScore}/100) call for steady remedial discipline.`;
    let noteHi = `कुंडली (${ratio}x) व हथेली पर्वत (${mountScore}/100) दोनों में ${pair.planetHi} हेतु नियमित उपाय लाभकारी।`;

    if (kundaliStrong && palmStrong) {
      alignmentStatus = 'Amplified (Both Strong)';
      alignmentStatusHi = 'अति बली (कुंडली + हथेली दोनों श्रेष्ठ)';
      noteEn = `${pair.planet} is strong in both Janam Kundli (${ratio}x Shadbala) and Palm Mount (${mountScore}/100) — high-confidence Yoga activation.`;
      noteHi = `जन्म कुंडली (${ratio}x षड्बल) और हथेली पर्वत (${mountScore}/100) दोनों में ${pair.planetHi} प्रबल — पूर्ण राजयोग फल।`;
    } else if (!kundaliStrong && palmStrong) {
      alignmentStatus = 'Earned Through Karma';
      alignmentStatusHi = 'पुरुषार्थ से अर्जित बल';
      noteEn = `Palm Mount (${mountScore}/100) has grown stronger than natal ${pair.planet} (${ratio}x) — self-effort is actively upgrading your destiny.`;
      noteHi = `हथेली पर ${pair.planetHi} पर्वत (${mountScore}/100) कुंडली (${ratio}x) से अधिक विकसित है — आपके कर्म से भाग्य सुधरा है।`;
    } else if (kundaliStrong && !palmStrong) {
      alignmentStatus = 'Latent Kundali Potential';
      alignmentStatusHi = 'सुप्त कुंडली शक्ति';
      noteEn = `Strong natal ${pair.planet} (${ratio}x) is waiting for practical action to awaken its full potential on the palm (${mountScore}/100).`;
      noteHi = `कुंडली में ${pair.planetHi} बली (${ratio}x) है, किंतु हथेली पर उभार मध्यम (${mountScore}/100) — सक्रिय प्रयास से लाभ बढ़ेगा।`;
    }

    return {
      planet: pair.planet,
      planetHi: pair.planetHi,
      mountScore,
      shadbalaRatio: ratio,
      alignmentStatus,
      alignmentStatusHi,
      noteEn,
      noteHi,
    };
  });
}

export interface DualHandComparisonResult {
  harmonyScore: number; // 0..100
  verdictEn: string;
  verdictHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
}

export function computeDualHandComparison(
  leftLines: Array<{ id: string; labelEn: string; labelHi: string; confidence: number }>,
  rightLines: Array<{ id: string; labelEn: string; labelHi: string; confidence: number }>,
): DualHandComparisonResult {
  const highlightsEn: string[] = [];
  const highlightsHi: string[] = [];
  let diffSum = 0;
  let compared = 0;

  for (const r of rightLines) {
    const l = leftLines.find((x) => x.id === r.id);
    if (!l) continue;
    compared++;
    const delta = r.confidence - l.confidence;
    diffSum += Math.abs(delta);
    if (delta >= 12) {
      highlightsEn.push(`${r.labelEn}: Stronger on Right Hand (+${delta}%) — self-made improvement over birth potential.`);
      highlightsHi.push(`${r.labelHi}: दाएं हाथ में अधिक प्रबल (+${delta}%) — कर्म और प्रयास से उन्नति।`);
    } else if (delta <= -12) {
      highlightsEn.push(`${r.labelEn}: Stronger on Left Hand (${delta}%) — untapped innate talent needs conscious focus.`);
      highlightsHi.push(`${r.labelHi}: बाएं हाथ में अधिक प्रबल (${delta}%) — जन्मजात प्रतिभा को जाग्रत करना शेष।`);
    }
  }

  const avgDiff = compared > 0 ? diffSum / compared : 10;
  const harmonyScore = Math.max(40, Math.min(98, Math.round(100 - avgDiff * 1.1)));
  const rightAvg = rightLines.reduce((s, x) => s + x.confidence, 0) / Math.max(1, rightLines.length);
  const leftAvg = leftLines.reduce((s, x) => s + x.confidence, 0) / Math.max(1, leftLines.length);

  const verdictEn =
    rightAvg >= leftAvg + 4
      ? 'Karma Exceeds Prarabdha: Your active Right Hand lines are stronger than your Left Hand — disciplined effort is elevating your life trajectory.'
      : leftAvg >= rightAvg + 4
        ? 'Rich Innate Prarabdha: Your Left Hand carries deep hereditary gifts; conscious focus and routine will unlock them in your active life.'
        : 'Balanced Destiny & Karma: Your Left (Innate) and Right (Active) palms operate in close Samudrika harmony.';

  const verdictHi =
    rightAvg >= leftAvg + 4
      ? 'पुरुषार्थ से भाग्योदय: आपका दायां (कर्म) हाथ बाएं (प्रारब्ध) से अधिक बली है — आपके स्वयं के प्रयासों ने भाग्य को ऊँचा उठाया है।'
      : leftAvg >= rightAvg + 4
        ? 'समृद्ध जन्मजात प्रारब्ध: बाएं हाथ में गहरे शुभ योग हैं; निरंतर एकाग्रता से वे वर्तमान जीवन में फलित होंगे।'
        : 'संतुलित प्रारब्ध व कर्म: आपके दोनों हाथों में उत्तम सामंजस्य है।';

  return {
    harmonyScore,
    verdictEn,
    verdictHi,
    highlightsEn,
    highlightsHi,
  };
}

export function computeMinorLinesSummary(params: {
  moneyTriangleDetected: boolean;
  manibandhaCount: number;
  healthStrength?: string;
  travelStrength?: string;
}) {
  const moneyEn = params.moneyTriangleDetected
    ? 'Dhan Trikona (Money Triangle) Detected: Strong wealth retention, asset accumulation & steady savings flow.'
    : 'Money Triangle Open/Faint: Focus on structured savings & avoid impulsive financial leaks.';
  const moneyHi = params.moneyTriangleDetected
    ? 'धन त्रिकोण (Money Triangle) उपस्थित: धन संचय, अचल संपत्ति और स्थिर आर्थिक समृद्धि का प्रबल योग।'
    : 'धन त्रिकोण अपूर्ण/हल्का: आय के साथ-साथ सुनियोजित बचत पर विशेष ध्यान दें।';

  const manibandhaEn = `${params.manibandhaCount} Manibandha (Wrist Bracelet${params.manibandhaCount > 1 ? 's' : ''}): ${
    params.manibandhaCount >= 3
      ? 'Classical Tri-Rekha Manibandha indicating longevity, prosperity & domestic happiness.'
      : 'Moderate vitality bracelets; balanced routine strengthens stamina.'
  }`;
  const manibandhaHi = `${params.manibandhaCount} मणिबंध रेखाएँ: ${
    params.manibandhaCount >= 3
      ? 'उत्तम त्रि-मणिबंध योग — दीर्घायु, सुख-समृद्धि व पारिवारिक उन्नति।'
      : 'मध्यम मणिबंध — नियमित योग व दिनचर्या से बल बढ़ेगा।'
  }`;

  return {
    moneyEn,
    moneyHi,
    manibandhaEn,
    manibandhaHi,
  };
}
