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
    healthHi = 'शुक्र पर्वत को घेरती हुई स्पष्ट और गहरी जीवन रेखा सामुद्रिक शास्त्र में उत्तम शारीरिक स्फूर्ति व ऊर्जा का पारंपरिक संकेत मानी जाती है (यह चिकित्सा या आयु-निर्धारण नहीं है)।';
    healthEn = 'A deep, continuous life line curving around the Mount of Venus is a traditional Samudrika indicator of steady constitutional stamina (not a medical or lifespan prediction).';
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
  | 'island_life'
  | 'star_mount'
  | 'grille_mount'
  | 'temple_flag'
  | 'ankush'
  | 'chhatra'
  | 'kalash'
  | 'veena'
  | 'angushtha_yava'
  | 'yavamala'
  | 'kakapada'
  | 'm_sign_palm'
  | 'x_sign_palm';

export type ThumbType = 'firm_balanced' | 'flexible_back' | 'short_impulsive' | 'paddle_will' | 'stiff_practical' | 'clubbed_intense';
export type FingerRatioType = 'index_longer' | 'ring_longer' | 'balanced';
export type CheiroHandType = 'auto' | 'elementary' | 'square' | 'spatulate' | 'philosophic' | 'conic' | 'psychic' | 'mixed';
export type PalmConsistencyType = 'elastic_firm' | 'hard' | 'soft_flabby';
export type NailType =
  | 'smooth_pink'
  | 'broad_short'
  | 'long_narrow'
  | 'fluted_ridged'
  | 'white_spots'
  | 'square_tapering'
  | 'curved_almond'
  | 'bulbous';
export type MinorFormationId =
  | 'line_of_mars'
  | 'girdle_of_venus'
  | 'line_of_intuition'
  | 'ring_of_solomon'
  | 'ring_of_saturn'
  | 'mystic_cross'
  | 'wide_quadrangle'
  | 'narrow_quadrangle'
  | 'via_lasciva';

export const MINOR_FORMATIONS: Array<{
  id: MinorFormationId;
  labelEn: string;
  labelHi: string;
  effectEn: string;
  effectHi: string;
}> = [
  {
    id: 'line_of_mars',
    labelEn: 'Line of Mars (Sister Life Line)',
    labelHi: 'मंगल रेखा (जीवन की रक्षक रेखा)',
    effectEn: 'Runs parallel inside the Life Line: grants surplus vitality, strong immunity, and protection against physical crisis or breaks.',
    effectHi: 'जीवन रेखा के भीतर समानांतर रेखा: अतिरिक्त जीवनी शक्ति, रोग-प्रतिरोधक क्षमता और संकट या रेखा-भंग से रक्षा।',
  },
  {
    id: 'girdle_of_venus',
    labelEn: 'Girdle of Venus',
    labelHi: 'शुक्र मेखला (Girdle of Venus)',
    effectEn: 'Heightens artistic sensitivity, emotional intensity, and intuition; if broken or crossed, indicates nervous restlessness.',
    effectHi: 'अत्यधिक भावुकता, कलात्मक संवेदनशीलता और तीव्र अंतर्दृष्टि; खंडित होने पर मानसिक चंचलता से बचना चाहिए।',
  },
  {
    id: 'line_of_intuition',
    labelEn: 'Line of Intuition',
    labelHi: 'अंतर्ज्ञान रेखा (चंद्र से बुध)',
    effectEn: 'Curved arc from Moon to Mercury: sharp psychological insight, prophetic dreams, and accurate instinctive judgment.',
    effectHi: 'चंद्र से बुध की ओर मुड़ती रेखा: सूक्ष्म मनोवैज्ञानिक समझ, पूर्वाभास और सटीक अंतर्ज्ञान।',
  },
  {
    id: 'ring_of_solomon',
    labelEn: 'Ring of Solomon (Jupiter)',
    labelHi: 'सोलोमन वलय (गुरु मुद्रिका)',
    effectEn: 'Arc below the Index finger: love of wisdom, occult/philosophical depth, teaching authority, and sharp discernment of people.',
    effectHi: 'तर्जनी के नीचे अर्धवलय: गूढ़ शास्त्र-ज्ञान, आध्यात्मिक परिपक्वता और लोगों के स्वभाव की गहरी परख।',
  },
  {
    id: 'ring_of_saturn',
    labelEn: 'Ring of Saturn',
    labelHi: 'शनि वलय (Ring of Saturn)',
    effectEn: 'Arc circling the Middle finger: warns against scattered focus or frequent career shifts; a strong Head/Sun line overcomes it.',
    effectHi: 'मध्यमा के नीचे वलय: एकाग्रता की कमी व बार-बार कार्य बदलने की प्रवृत्ति से सावधानी; मजबूत मस्तिष्क रेखा इसे संतुलित करती है।',
  },
  {
    id: 'mystic_cross',
    labelEn: 'La Croix Mystique (Mystic Cross)',
    labelHi: 'गूढ़ विद्या क्रॉस (Mystic Cross)',
    effectEn: 'Cross in the Quadrangle between Head and Heart lines: natural aptitude for Jyotish, philosophy, research, and spiritual insight.',
    effectHi: 'हृदय व मस्तिष्क रेखा के बीच क्रॉस: ज्योतिष, दर्शन, अनुसंधान और आध्यात्मिक विषयों में असाधारण रुचि व सिद्धि।',
  },
  {
    id: 'wide_quadrangle',
    labelEn: 'Broad & Clear Quadrangle',
    labelHi: 'विशाल व स्पष्ट चतुष्कोण क्षेत्र',
    effectEn: 'Wide, uncrossed space between Heart and Head lines: broad-minded, loyal, fair-minded, and trustworthy character.',
    effectHi: 'हृदय व मस्तिष्क रेखा के बीच खुला स्थान: उदार दृष्टिकोण, निष्ठावान, न्यायप्रिय और विश्वसनीय व्यक्तित्व।',
  },
  {
    id: 'narrow_quadrangle',
    labelEn: 'Narrow Quadrangle',
    labelHi: 'संकरा चतुष्कोण क्षेत्र',
    effectEn: 'Tight space between Head and Heart lines: cautious, calculating, and intensely protective of privacy and beliefs.',
    effectHi: 'हृदय व मस्तिष्क रेखा के बीच कम दूरी: अत्यधिक सतर्क, व्यावहारिक और अपने विचारों को लेकर दृढ़।',
  },
  {
    id: 'via_lasciva',
    labelEn: 'Via Lasciva (Restlessness / Passion Line)',
    labelHi: 'भोग / वासना रेखा (Via Lasciva)',
    effectEn: 'Arc near the base of Moon–Venus (Cheiro): intense vitality and sensory appetite; thrives with disciplined sleep and avoiding stimulants/allergens.',
    effectHi: 'चंद्र-शुक्र के आधार के पास रेखा (कीरो/हस्त-रेखायन): तीव्र जीवन-ऊर्जा और चंचलता; नियमित दिनचर्या व संयम से यह रचनात्मक शक्ति बनती है।',
  },
];

export const NAIL_DIAGNOSTICS: Record<
  NailType,
  { labelEn: string; labelHi: string; healthEn: string; healthHi: string; temperamentEn: string; temperamentHi: string }
> = {
  smooth_pink: {
    labelEn: 'Smooth, Pliable & Pink',
    labelHi: 'चिकने, लचीले व गुलाबी नाखून',
    healthEn: 'Balanced circulation, steady nervous system, and good constitutional resilience.',
    healthHi: 'उत्तम रक्त संचार, संतुलित स्नायु तंत्र और स्वस्थ शारीरिक संरचना।',
    temperamentEn: 'Calm, even-tempered, and physically adaptable.',
    temperamentHi: 'शांत, संतुलित स्वभाव व अच्छी सहनशक्ति।',
  },
  broad_short: {
    labelEn: 'Broad & Short',
    labelHi: 'चौड़े व छोटे नाखून',
    healthEn: 'Classical indicator to monitor heart/blood-pressure health and avoid chronic stress.',
    healthHi: 'शास्त्रीय मतानुसार हृदय व रक्तचाप के प्रति सजग रहें तथा अत्यधिक तनाव से बचें।',
    temperamentEn: 'Critical, investigative, argumentative when provoked, and sharp-minded.',
    temperamentHi: 'खोजी, तर्कशील, विश्लेषणात्मक और स्पष्टवादी स्वभाव।',
  },
  long_narrow: {
    labelEn: 'Long & Narrow',
    labelHi: 'लंबे व पतले नाखून',
    healthEn: 'Runs on nervous energy rather than heavy muscular stamina; protect spine, chest, and sleep.',
    healthHi: 'शारीरिक बल की अपेक्षा मानसिक/स्नायु ऊर्जा अधिक; रीढ़, छाती व नींद की नियमित देखभाल करें।',
    temperamentEn: 'Refined, idealistic, sensitive, and imaginative.',
    temperamentHi: 'संवेदनशील, कलाप्रिय और कल्पनाशील प्रकृति।',
  },
  fluted_ridged: {
    labelEn: 'Fluted / Vertically Ridged',
    labelHi: 'धारियों वाले (लकीरदार) नाखून',
    healthEn: 'Indicates nervous exhaustion or mineral/absorption strain; prioritize rest and restorative nutrition.',
    healthHi: 'स्नायु थकान या पाचन-अवशोषण कमजोरी का संकेत; विश्राम और पौष्टिक आहार आवश्यक।',
    temperamentEn: 'High-strung perfectionist who carries mental tension.',
    temperamentHi: 'अत्यधिक सोचने वाला और कार्य के प्रति संवेदनशील स्वभाव।',
  },
  white_spots: {
    labelEn: 'White Flecks / Spots',
    labelHi: 'नाखूनों पर सफेद धब्बे',
    healthEn: 'Traditional warning of temporary nervous fatigue or trace mineral imbalance.',
    healthHi: 'अस्थायी स्नायु थकान या सूक्ष्म पोषक तत्वों (Zinc/Calcium) की कमी का संकेत।',
    temperamentEn: 'Mentally overactive during busy phases.',
    temperamentHi: 'व्यस्त समय में अत्यधिक मानसिक सक्रियता।',
  },
  square_tapering: {
    labelEn: 'Square-Ended Tapering at Base',
    labelHi: 'आधार पर संकरे चौकोर नाखून',
    healthEn: 'Often paired with delicate heart/circulatory constitution; steady aerobic routine helps.',
    healthHi: 'हृदय व रक्त संचार की कोमल प्रकृति का संकेत; नियमित प्राणायाम व टहलना लाभकारी।',
    temperamentEn: 'Methodical, orderly, and careful in expression.',
    temperamentHi: 'व्यवस्थित, सटीक और मितभाषी व्यक्तित्व।',
  },
  curved_almond: {
    labelEn: 'Curved / Almond-Shaped',
    labelHi: 'मुड़े हुए / बादाम के आकार के नाखून',
    healthEn: 'Sensitivity of throat, sinuses, and bronchial system; guard against cold/damp exposure.',
    healthHi: 'गले, साइनस व श्वसन तंत्र की संवेदनशीलता; ठंड व मौसम परिवर्तन से बचाव रखें।',
    temperamentEn: 'Warm, expressive, yet susceptible to mood shifts.',
    temperamentHi: 'मिलनसार, भावुक किंतु मौसम व माहौल से शीघ्र प्रभावित।',
  },
  bulbous: {
    labelEn: 'Bulbous / Clubbed Tips',
    labelHi: 'उभरे हुए गोलाकार नाखून',
    healthEn: 'Important classical marker to monitor respiratory/oxygenation and circulatory health medically.',
    healthHi: 'श्वसन व रक्त संचार प्रणाली की नियमित चिकित्सकीय जांच कराना उचित रहता है।',
    temperamentEn: 'Enduring and determined despite physical sensitivity.',
    temperamentHi: 'सहनशील व दृढ़ निश्चयी स्वभाव।',
  },
};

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
  {
    id: 'star_mount',
    labelEn: 'Star (Nakshatra) on Mount',
    labelHi: 'पर्वत पर नक्षत्र (Star) चिह्न',
    effectEn: 'Cheiro & Hast-Rekhayan: Sudden brilliance, fame, or peak recognition on Jupiter/Sun; demands humility on Saturn/Mars.',
    effectHi: 'नक्षत्र चिह्न: गुरु या सूर्य पर्वत पर आकस्मिक यश व उच्च पद; शनि/मंगल पर होने पर धैर्य व संयम आवश्यक।',
    isAuspicious: true,
  },
  {
    id: 'grille_mount',
    labelEn: 'Grille (Jaal) on Mount',
    labelHi: 'पर्वत पर जाल (Grille) चिह्न',
    effectEn: 'Grid of crossing lines: disperses the mount’s energy into restlessness, overthinking, or scattered focus until channeled.',
    effectHi: 'जाल चिह्न: संबंधित पर्वत की ऊर्जा को बिखेरता है—अति-विचार या चंचलता से बचने हेतु एकाग्रता आवश्यक।',
    isAuspicious: false,
  },
  {
    id: 'temple_flag',
    labelEn: 'Temple / Flag (Mandir / Pataka)',
    labelHi: 'मन्दिर / पताका चिह्न',
    effectEn: 'Classical Samudrika & Hast-Rekhayan Rajayoga: Spiritual renown, ethical leadership, and enduring social honor.',
    effectHi: 'मन्दिर/पताका योग (हस्त-रेखायन): आध्यात्मिक ख्याति, निस्वार्थ सेवा से यश और स्थायी सम्मान।',
    isAuspicious: true,
  },
  {
    id: 'ankush',
    labelEn: 'Elephant Goad (Ankush)',
    labelHi: 'अंकुश चिह्न',
    effectEn: 'Brihat Samudrika Rajachinha: Executive authority, disciplined command, and wealth through leadership.',
    effectHi: 'बृहत्सामुद्रिक राजचिह्न: प्रशासनिक अधिकार, अनुशासित नेतृत्व और राज्य-तुल्य सम्मान।',
    isAuspicious: true,
  },
  {
    id: 'chhatra',
    labelEn: 'Royal Umbrella (Chhatra)',
    labelHi: 'छत्र चिह्न',
    effectEn: 'Brihat Samudrika: Protects family lineage, brings high patronage, and elevates status in society.',
    effectHi: 'बृहत्सामुद्रिक छत्र योग: उच्च पद, राजकीय संरक्षण और वंश-गौरव में वृद्धि।',
    isAuspicious: true,
  },
  {
    id: 'kalash',
    labelEn: 'Sacred Pitcher (Kalash)',
    labelHi: 'कलश चिह्न',
    effectEn: 'Jain Samudrika (Bhagya-Pariksha): Keeper of treasures, pious charity, and steady abundance.',
    effectHi: 'सामुद्रिक कलश योग: निधि-संपत्ति, धर्म-कर्म और स्थायी आर्थिक समृद्धि।',
    isAuspicious: true,
  },
  {
    id: 'veena',
    labelEn: 'Sacred Lute (Veena)',
    labelHi: 'वीणा चिह्न',
    effectEn: 'Brihat Samudrika: Mastery of arts, eloquence, music/literature, and refined cultural fame.',
    effectHi: 'बृहत्सामुद्रिक वीणा योग: वाक्-सिद्धि, संगीत/साहित्य में प्रवीणता और कलात्मक कीर्ति।',
    isAuspicious: true,
  },
  {
    id: 'angushtha_yava',
    labelEn: 'Barley Grain on Thumb (Angushtha Yava)',
    labelHi: 'अंगुष्ठ यव (अंगूठे के जोड़ पर जौ चिह्न)',
    effectEn: 'Brihat Samudrika & Kara-Lakkhana: Famous Yava yoga granting scholarly renown, family prosperity, and lasting comfort.',
    effectHi: 'बृहत्सामुद्रिक व कर-लक्खणं: प्रसिद्ध यव योग — यश, विद्या, वंश-सुख और ऐश्वर्य प्रदान करता है।',
    isAuspicious: true,
  },
  {
    id: 'yavamala',
    labelEn: 'Wrist Yava-Mala (Barley Chain)',
    labelHi: 'मणिबंध यवमाला (तिलड़ी / दोहरी-तिहरी माला)',
    effectEn: 'Ghanshyam Das Samudrika: Clear barley-chain bracelets at the wrist signify enduring wealth, lineage honor, and protected vitality.',
    effectHi: 'सामुद्रिकशास्त्रम् (घनश्यामदास): मणिबंध पर दोहरी-तिहरी यवमाला धन-धान्य, वंश-प्रतिष्ठा और दीर्घायु की सूचक है।',
    isAuspicious: true,
  },
  {
    id: 'kakapada',
    labelEn: 'Kakapada (Crow-Foot at Thumb Base)',
    labelHi: 'अंगूठे के नीचे काकपद चिह्न',
    effectEn: 'Ghanshyam Das & Kara-Lakkhana: Advises caution against sudden disputes or scattered energy; steady mantra/charity stabilizes results.',
    effectHi: 'अंगूठे के मूल में काकपद: अनावश्यक विवाद व धन-क्षय से सावधानी; दान व संयम से शुभ फल मिलता है।',
    isAuspicious: false,
  },
  {
    id: 'm_sign_palm',
    labelEn: '‘M’ Sign on Palm (Heart+Head+Fate+Life)',
    labelHi: 'हथेली में ‘M’ का निशान',
    effectEn: 'Formed when Life, Head, Fate, and Heart lines connect cleanly: signals strong intuition, leadership, and steady rise after age 35 through self-discipline.',
    effectHi: 'जीवन, मस्तिष्क, भाग्य व हृदय रेखाओं के जुड़ने से बना ‘M’ चिह्न: तीव्र अंतर्ज्ञान, नेतृत्व और ३५ वर्ष के बाद विशेष भाग्योदय।',
    isAuspicious: true,
  },
  {
    id: 'x_sign_palm',
    labelEn: '‘X’ Sign Under Index / Quadrangle',
    labelHi: 'हथेली में ‘X’ चिह्न (गुरु क्षेत्र / मध्य)',
    effectEn: 'Under Jupiter Mount: devoted marriage & leadership; in the Quadrangle (Mystic Cross): sharp intuition, research depth, and spiritual protection.',
    effectHi: 'गुरु पर्वत के नीचे सुखद दांपत्य व नेतृत्व; हथेली के मध्य (गूढ़ क्रॉस) में होने पर तीव्र अंतर्ज्ञान व शोध-शक्ति।',
    isAuspicious: true,
  },
];

export type FingerGapType = 'tight_no_gap' | 'moderate_gap' | 'wide_gaps';
export type LineDensityType = 'balanced_clear' | 'few_deep' | 'many_fine_network';
export type LalaatRekhaType = 'not_checked' | 'one_clear' | 'two_clear' | 'three_clear' | 'four_plus';
export type FingertipChakraId = 'thumb' | 'index' | 'middle' | 'ring' | 'little';
export type SixFingerType = 'standard_five' | 'six_fingers_shashthanguli';
export type SamudrikaPrakritiType =
  | 'auto_from_palm'
  | 'sattva_pradhan'
  | 'rajas_pradhan'
  | 'tamas_pradhan'
  | 'prithvi_jala'
  | 'agni_vayu_akasha';
export type VoiceGaitType =
  | 'not_checked'
  | 'gambhir_hans'
  | 'tejasvi_simha'
  | 'madhur_mayur'
  | 'chanchal_laghu';
export type PadatalaSignType =
  | 'not_checked'
  | 'padma_chakra_dhwaja'
  | 'matsya_ankush'
  | 'plain_balanced';

export type HandColorType = 'pink' | 'white_pale' | 'red_ruddy' | 'yellow_bilious';
export type FingerKnotsType = 'smooth' | 'mental_knot' | 'material_knot' | 'both_knots';
export type HeadLineOriginType = 'joined_life' | 'separated_independent' | 'wide_gap';
export type ChildrenLinesType = 'none' | 'one' | 'two' | 'three_plus';

export interface PalmLifeDomainPrediction {
  id: string;
  titleEn: string;
  titleHi: string;
  palmBasisEn: string;
  palmBasisHi: string;
  predictionEn: string;
  predictionHi: string;
}

export interface ExtendedSamudrikaInput {
  signs: SamudrikaSignId[];
  thumbType: ThumbType;
  fingerRatio: FingerRatioType;
  cheiroHandType?: CheiroHandType;
  palmConsistency?: PalmConsistencyType;
  nailType?: NailType;
  minorFormations?: MinorFormationId[];
  handColor?: HandColorType;
  fingerKnots?: FingerKnotsType;
  headLineOrigin?: HeadLineOriginType;
  childrenLines?: ChildrenLinesType;
  moneyTriangleDetected?: boolean;
  manibandhaCount?: number;
}

export interface ExtendedSamudrikaReport extends PalmistryReport {
  thumbAndFingersEn: string;
  thumbAndFingersHi: string;
  signsSummaryEn: string[];
  signsSummaryHi: string[];
  cheiroHandAnalysisEn: string;
  cheiroHandAnalysisHi: string;
  nailHealthEn: string;
  nailHealthHi: string;
  minorFormationsSummaryEn: string[];
  minorFormationsSummaryHi: string[];
  professionsEn: string[];
  professionsHi: string[];
  astroPalmistryEn: string;
  astroPalmistryHi: string;
  sevenYearTimeline: Array<{ ageBand: string; focusEn: string; focusHi: string }>;
  lifeDomains: PalmLifeDomainPrediction[];
}

function getThumbText(thumb: ThumbType): { en: string; hi: string } {
  switch (thumb) {
    case 'flexible_back':
      return {
        hi: 'लचीला अंगूठा: उदार, मिलनसार, कलाप्रिय और परिस्थितियों के अनुसार तुरंत ढल जाने वाला स्वभाव; जनसंपर्क में सफल।',
        en: 'Flexible Back-Bending Thumb: Adaptable, generous, expressive, and socially versatile temperament.',
      };
    case 'short_impulsive':
      return {
        hi: 'छोटा/तीव्र अंगूठा: हृदय-प्रधान त्वरित निर्णय और भावुकता; बड़े निर्णयों में तर्क (द्वितीय पोर) का सहारा लेना लाभकारी।',
        en: 'Short Decisive Thumb: Governed more by heart and quick instinct than cold calculation; pausing improves major decisions.',
      };
    case 'paddle_will':
      return {
        hi: 'पैडल-आकार (मजबूत इच्छा-पोर) अंगूठा: असाधारण संकल्प शक्ति व नेतृत्व; अपनी बात पर अडिग रहने की प्रवृत्ति — अति-हठ से बचें।',
        en: 'Paddle-Shaped Will Thumb: Exceptional determination and leadership force; guard against stubbornness under opposition.',
      };
    case 'stiff_practical':
      return {
        hi: 'सीधा व दृढ़ अंगूठा: सतर्क, मितव्ययी, व्यावहारिक, विश्वसनीय और लक्ष्य के प्रति शांत किंतु अडिग समर्पण।',
        en: 'Stiff Practical Thumb: Cautious, economical, dependable, steady, and grounded in common sense.',
      };
    case 'clubbed_intense':
      return {
        hi: 'गदाकार (मोटा प्रथम पोर) अंगूठा: प्रबल आवेग व तीव्र स्वभाव; योग, प्राणायाम और संयम से यह ऊर्जा महान सफलता देती है।',
        en: 'Clubbed / Heavy-Tipped Thumb: Intense willpower and fiery temperament; channeling energy through discipline prevents impulsive clashes.',
      };
    case 'firm_balanced':
    default:
      return {
        hi: 'संतुलित व दृढ़ अंगूठा: इच्छाशक्ति (प्रथम पोर) और तर्कशक्ति (द्वितीय पोर) का श्रेष्ठ संतुलन — जो ठानते हैं उसे योजनाबद्ध ढंग से पूर्ण करते हैं।',
        en: 'Balanced Strong Thumb: Equal harmony between Willpower (1st phalange) and Logic (2nd phalange), giving diplomatic yet firm execution.',
      };
  }
}

function getCheiroHandDetails(
  cheiro: CheiroHandType,
  baseHand: PalmistryAnswers['handType'],
  consistency: PalmConsistencyType,
): { en: string; hi: string } {
  const effective: Exclude<CheiroHandType, 'auto'> =
    cheiro !== 'auto'
      ? cheiro
      : baseHand === 'earth'
        ? 'square'
        : baseHand === 'air'
          ? 'philosophic'
          : baseHand === 'fire'
            ? 'spatulate'
            : 'psychic';

  const consEn =
    consistency === 'hard'
      ? 'Hard consistency shows tireless physical drive and love of direct action.'
      : consistency === 'soft_flabby'
        ? 'Soft consistency indicates comfort-loving ease; structured routine unlocks dormant talent.'
        : 'Elastic, firm consistency confirms active energy, balanced nerves, and constructive execution.';
  const consHi =
    consistency === 'hard'
      ? 'कठोर हथेली अदम्य परिश्रम व प्रत्यक्ष कर्मशक्ति दर्शाती है।'
      : consistency === 'soft_flabby'
        ? 'कोमल हथेली सुख-सुविधा की चाह दर्शाती है; नियमित अनुशासन से सुप्त प्रतिभा जाग्रत होगी।'
        : 'लचीली व सुगठित हथेली सक्रिय ऊर्जा, संतुलित स्नायु तंत्र और सफल क्रियान्वयन का प्रमाण है।';

  const map: Record<Exclude<CheiroHandType, 'auto'>, { en: string; hi: string }> = {
    elementary: {
      en: `Elementary Hand: Grounded, straightforward, endurance-focused nature valuing security, tradition, and concrete work. ${consEn}`,
      hi: `प्रारंभिक (Elementary) हस्त: सरल, सीधा, सहनशील व सुरक्षा-प्रिय स्वभाव जो ठोस परिश्रम को महत्व देता है। ${consHi}`,
    },
    square: {
      en: `Square (Useful) Hand: Methodical, logical, law-abiding, and organized; excels in administration, science, engineering, and structured business. ${consEn}`,
      hi: `वर्गाकार (Square / उपयोगी) हस्त: व्यवस्थित, तर्कशील, नियमनिष्ठ व व्यावहारिक; प्रशासन, विज्ञान, इंजीनियरिंग व व्यापार में श्रेष्ठ। ${consHi}`,
    },
    spatulate: {
      en: `Spatulate (Active) Hand: Independent, inventive, restless energy; thrives on original ventures, travel, exploration, and breaking old molds. ${consEn}`,
      hi: `चपटाकार (Spatulate / कर्मशील) हस्त: स्वतंत्र, आविष्कारशील व साहसी ऊर्जा; नए प्रयोग, यात्रा और स्व-निर्मित उद्यम में सफलता। ${consHi}`,
    },
    philosophic: {
      en: `Philosophic (Knotty) Hand: Analytical, scholarly, truth-seeking mind that probes deeper motives; suited to research, law, philosophy, and advisory roles. ${consEn}`,
      hi: `दार्शनिक (Philosophic / ग्रंथियुक्त) हस्त: गहन विश्लेषक, जिज्ञासु व सत्य-अन्वेषी बुद्धि; शोध, न्याय, दर्शन व परामर्श में उत्कृष्ट। ${consHi}`,
    },
    conic: {
      en: `Conic (Artistic) Hand: Graceful, instinctive, aesthetic, and socially charming; responds strongly to beauty, music, culture, and public warmth. ${consEn}`,
      hi: `शंक्वाकार (Conic / कलात्मक) हस्त: सौंदर्यबोध, सहज अंतर्ज्ञान व आकर्षक व्यक्तित्व; कला, संगीत, जनसंपर्क व रचनात्मक क्षेत्र में सफलता। ${consHi}`,
    },
    psychic: {
      en: `Psychic (Idealistic) Hand: Purely intuitive, visionary, and spiritually sensitive; thrives in healing, literature, spiritual counseling, and serene environments. ${consEn}`,
      hi: `आदर्शवादी (Psychic) हस्त: सूक्ष्म अंतर्दृष्टि, आध्यात्मिक संवेदनशीलता व उच्च आदर्श; लेखन, चिकित्सा-सेवा व आध्यात्मिक मार्गदर्शन में श्रेष्ठ। ${consHi}`,
    },
    mixed: {
      en: `Mixed Hand: Versatile, adaptable mind combining varied finger traits; capable of handling multiple roles, media, commerce, and diplomacy. ${consEn}`,
      hi: `मिश्रित (Mixed) हस्त: बहुमुखी प्रतिभा व तीव्र अनुकूलन क्षमता; एक साथ अनेक क्षेत्रों, मीडिया, व्यापार व संवाद में कुशल। ${consHi}`,
    },
  };

  return map[effective];
}

function deriveProfessions(
  answers: PalmistryAnswers,
  finger: FingerRatioType,
  cheiro: CheiroHandType,
  formations: MinorFormationId[],
): { en: string[]; hi: string[] } {
  const en: string[] = [];
  const hi: string[] = [];

  if (answers.headLine === 'straight_mars' || cheiro === 'square' || answers.handType === 'earth') {
    en.push('Finance, Accounting, Operations & Engineering');
    hi.push('वित्त, लेखा, प्रबंधन व इंजीनियरिंग');
  }
  if (finger === 'index_longer' || answers.mountVenusJupiter === 'jupiter_dominant' || answers.mountVenusJupiter === 'both_prominent') {
    en.push('Law, Governance, Executive Leadership & Teaching');
    hi.push('विधि (कानून), प्रशासन, उच्च नेतृत्व व शिक्षण');
  }
  if (answers.headLine === 'sloping_moon' || answers.headLine === 'writers_fork' || cheiro === 'conic' || answers.handType === 'water') {
    en.push('Writing, Media, Design, Arts & Architecture');
    hi.push('लेखन, मीडिया, डिज़ाइन, कला व वास्तुकला');
  }
  if (answers.fateLine === 'from_moon' || answers.sunLine === 'prominent_deep' || finger === 'ring_longer') {
    en.push('Public Relations, Hospitality, Cinema/Stage & Brand Leadership');
    hi.push('जनसंपर्क, आतिथ्य, मंच/कला व लोक-प्रतिष्ठा के कार्य');
  }
  if (formations.includes('line_of_intuition') || formations.includes('mystic_cross') || formations.includes('ring_of_solomon')) {
    en.push('Jyotish, Psychology, Medical Diagnostics & Research Advisory');
    hi.push('ज्योतिष, मनोविज्ञान, चिकित्सा-परामर्श व गहन अनुसंधान');
  }
  if (answers.fateLine === 'from_lifeline' || cheiro === 'spatulate' || answers.handType === 'fire') {
    en.push('Independent Entrepreneurship, Venture Building & Defense/Action Roles');
    hi.push('स्वतंत्र व्यवसाय, स्टार्टअप उद्यम व साहसिक नेतृत्व');
  }

  if (en.length === 0) {
    en.push('Balanced Commerce, Advisory & Skilled Management');
    hi.push('संतुलित व्यापार, परामर्श व कौशल प्रबंधन');
  }
  return { en: Array.from(new Set(en)), hi: Array.from(new Set(hi)) };
}

export function computeComprehensiveSamudrikaReading(
  answers: PalmistryAnswers,
  extended?: ExtendedSamudrikaInput,
): ExtendedSamudrikaReport {
  const base = computePalmistryReading(answers);
  const signs = extended?.signs ?? [];
  const thumb = extended?.thumbType ?? 'firm_balanced';
  const finger = extended?.fingerRatio ?? 'balanced';
  const cheiro = extended?.cheiroHandType ?? 'auto';
  const consistency = extended?.palmConsistency ?? 'elastic_firm';
  const nailType = extended?.nailType ?? 'smooth_pink';
  const formations = extended?.minorFormations ?? [];
  const handColor = extended?.handColor ?? 'pink';
  const fingerKnots = extended?.fingerKnots ?? 'smooth';
  const headOrigin = extended?.headLineOrigin ?? 'joined_life';
  const childrenLines = extended?.childrenLines ?? 'two';
  const hasMoneyTri = extended?.moneyTriangleDetected ?? false;
  const manibandha = extended?.manibandhaCount ?? 3;

  const thumbMeta = getThumbText(thumb);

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

  const cheiroMeta = getCheiroHandDetails(cheiro, answers.handType, consistency);
  const nailMeta = NAIL_DIAGNOSTICS[nailType];
  const profMeta = deriveProfessions(answers, finger, cheiro, formations);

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

  const minorFormationsSummaryEn: string[] = [];
  const minorFormationsSummaryHi: string[] = [];
  for (const fId of formations) {
    const meta = MINOR_FORMATIONS.find((f) => f.id === fId);
    if (!meta) continue;
    minorFormationsSummaryEn.push(`${meta.labelEn}: ${meta.effectEn}`);
    minorFormationsSummaryHi.push(`${meta.labelHi}: ${meta.effectHi}`);
    if (fId === 'line_of_mars' || fId === 'ring_of_solomon' || fId === 'mystic_cross' || fId === 'line_of_intuition') {
      extraYogasEn.push(meta.labelEn);
      extraYogasHi.push(meta.labelHi);
    }
  }

  // Astro-Palmistry (Mihiracharya) Polarity & 4 Worlds Synthesis
  const isRight = answers.activeHand === 'right';
  const astroPalmistryEn = `${
    isRight
      ? 'Active Right Hand (Positive / Electric Zodiac Polarity): Reflects conscious karma, Sun/Mars action, and outward worldly execution.'
      : 'Receptive Left Hand (Negative / Magnetic Zodiac Polarity): Reflects innate Moon/Venus blueprint, subconscious tendencies, and hereditary traits.'
  } Four Worlds Focus: ${
    finger !== 'balanced'
      ? 'Mental World (Fingers) leads intellectual/ambitious direction;'
      : 'Practical World (Upper Mounts) balances execution;'
  } ${
    answers.mountVenusJupiter === 'venus_dominant' || answers.headLine === 'sloping_moon'
      ? 'Emotional World (Venus & Moon) strongly colors creativity and relationships.'
      : 'Inspirational World (Mars & Head Line) drives resilience.'
  }`;

  const astroPalmistryHi = `${
    isRight
      ? 'दायां हाथ (सक्रिय / धनात्मक सूर्य-मंगल ध्रुव): यह वर्तमान पुरुषार्थ, बाह्य कर्म और अर्जित फल को दर्शाता है।'
      : 'बायां हाथ (जन्मजात / ऋणात्मक चंद्र-शुक्र ध्रुव): यह अवचेतन मन, संचित प्रारब्ध और जन्मजात गुणों को दर्शाता है।'
  } चतुर्विद हस्त-लोक: ${
    finger !== 'balanced'
      ? 'मानसिक लोक (उँगलियाँ) आपकी महत्वाकांक्षा व बुद्धि को दिशा दे रहा है,'
      : 'व्यावहारिक लोक (ऊपरी पर्वत) कार्य-संतुलन बना रहा है,'
  } ${
    answers.mountVenusJupiter === 'venus_dominant' || answers.headLine === 'sloping_moon'
      ? 'तथा भावनात्मक लोक (शुक्र-चंद्र) संबंधों व रचनात्मकता को गहरा कर रहा है।'
      : 'तथा उत्साह लोक (मंगल व मस्तिष्क रेखा) संकटों से जूझने की शक्ति दे रहा है।'
  }`;

  // Classical Benham Age Scale (4, 6, 12, 18, 24, 30, 36, 43, 51, 60, 70+ Yrs) & Scientific Palmistry Intersections
  const sevenYearTimeline: Array<{ ageBand: string; focusEn: string; focusHi: string }> = [
    {
      ageBand: '4–18 Yrs (Childhood & Education)',
      focusEn:
        headOrigin === 'separated_independent' || headOrigin === 'wide_gap'
          ? 'Head Line separated early from Life Line: independent, self-directed thinking from youth; restless under rigid schooling.'
          : 'Head & Life Lines joined in youth: strong family guidance, cautious learning, and steady academic grounding.',
      focusHi:
        headOrigin === 'separated_independent' || headOrigin === 'wide_gap'
          ? 'मस्तिष्क रेखा का जीवन रेखा से अलग प्रारंभ: कम आयु से ही स्वतंत्र विचार व आत्मनिर्भर निर्णय क्षमता।'
          : 'मस्तिष्क व जीवन रेखा का जुड़ाव: बाल्यावस्था में परिवार का प्रभाव, अनुशासित शिक्षा और सतर्क स्वभाव।',
    },
    {
      ageBand: '18–30 Yrs (Career Start & Self-Direction)',
      focusEn:
        answers.fateLine === 'from_wrist_to_saturn' || answers.fateLine === 'from_moon'
          ? `Fate Line active early (18–30 segment): clear career direction and public/partner support around age ${base.primeDestinyRiseAge}.`
          : answers.fateLine === 'from_lifeline'
            ? 'Fate rising from Life Line (~24–30 yrs): self-made struggle turning into solid personal achievement.'
            : 'Foundation & experimentation years before the major career pivot at age 35–36.',
      focusHi:
        answers.fateLine === 'from_wrist_to_saturn' || answers.fateLine === 'from_moon'
          ? `१८–३० वर्ष के बीच सक्रिय भाग्य रेखा: ${base.primeDestinyRiseAge} वर्ष के आसपास स्पष्ट कॅरियर दिशा व उन्नति।`
          : answers.fateLine === 'from_lifeline'
            ? 'जीवन रेखा से निकलती भाग्य रेखा (~२४–३० वर्ष): प्रारंभिक परिश्रम के बाद स्व-निर्मित सफलता।'
            : '३५–३६ वर्ष के बड़े मोड़ से पहले अनुभव संचय और कार्यक्षेत्र की नींव रखने का काल।',
    },
    {
      ageBand: '30–43 Yrs (Midpoint 36 — Head × Fate Intersection)',
      focusEn:
        'Benham midpoint (36 yrs) & Head–Fate intersection (~35 yrs): major mental clarity, career expansion, property/asset decisions, and peak productivity.',
      focusHi:
        'बेनहम मध्य-बिंदु (३६ वर्ष) व मस्तिष्क×भाग्य संगम (~३५ वर्ष): बौद्धिक परिपक्वता, कार्य विस्तार, संपत्ति निर्माण व निर्णायक उत्थान।',
    },
    {
      ageBand: '43–51 Yrs (Heart × Fate Intersection)',
      focusEn:
        'Heart Line meets Fate Line (~50–51 yrs): emotional maturity, reputation consolidation, and balance between personal bonds and public standing.',
      focusHi:
        'हृदय×भाग्य संगम (~५०–५१ वर्ष): पारिवारिक-भावनात्मक स्थिरता, सामाजिक प्रतिष्ठा और कार्यफल की परिपक्वता।',
    },
    {
      ageBand: '51–70+ Yrs (Mounts & Manibandha Horizon)',
      focusEn:
        signs.includes('matsya') || formations.includes('line_of_mars')
          ? `Post-51 phase protected by Matsya/Mars support & ${manibandha} Manibandha ring(s) — enduring dignity, wisdom, and vitality.`
          : `Upper Sun/Saturn mount zone & ${manibandha} Manibandha ring(s) (each clear bracelet ~28–30 yrs): harvest of lifelong karma.`,
      focusHi:
        signs.includes('matsya') || formations.includes('line_of_mars')
          ? `५१ वर्ष के बाद मत्स्य/मंगल रक्षा व ${manibandha} मणिबंध वलय — सम्मान, ज्ञान और उत्तम जीवनी शक्ति।`
          : `सूर्य-शनि पर्वत व ${manibandha} मणिबंध वलय (प्रत्येक स्पष्ट वलय ~२८–३० वर्ष) — जीवनभर के कर्मों का स्थिर सुख।`,
    },
  ];

  // Comprehensive 12-Domain Life Predictions (Benham + Cheiro + Psychos + Vedic Samudrika)
  const colorMapEn: Record<HandColorType, string> = {
    pink: 'Pink palm color confirms healthy arterial flow, optimism, warmth, and balanced stamina.',
    white_pale: 'Pale/white palm indicates reserved energy, detachment, lower circulation, and contemplative nature (Benham).',
    red_ruddy: 'Ruddy/red palm reveals intense energy, strong blood pressure, passion, and quick temper under provocation.',
    yellow_bilious: 'Yellowish/bilious tint signals liver/digestive sensitivity and a cautious, sometimes critical outlook (Benham).',
  };
  const colorMapHi: Record<HandColorType, string> = {
    pink: 'गुलाबी हथेली उत्तम रक्त-प्रवाह, आशावाद, स्फूर्ति और संतुलित स्वास्थ्य का प्रमाण है (बेनहम)।',
    white_pale: 'सफेद/फीकी हथेली शांत, अंतर्मुखी स्वभाव, कम रक्त-ऊष्मा और एकांतप्रियता दर्शाती है (बेनहम)।',
    red_ruddy: 'लालिमायुक्त हथेली तीव्र ऊर्जा, उच्च रक्तचाप प्रवृत्ति, साहस और शीघ्र क्रोध का संकेत है।',
    yellow_bilious: 'पीली/पित्त-प्रधान हथेली यकृत/पाचन संवेदनशीलता और गहन आलोचनात्मक दृष्टि दर्शाती है (बेनहम)।',
  };

  const knotMapEn: Record<FingerKnotsType, string> = {
    smooth: 'Smooth fingers: intuitive, quick-grasping, artistic, acts on first impression rather than slow analysis.',
    mental_knot: '1st (Mental) Knot developed: philosophical, questioning mind; verifies facts before accepting ideas.',
    material_knot: '2nd (Material) Knot developed: neat, systematic, practical organizer in home, money, and work.',
    both_knots: 'Both Knots developed: deep researcher, strategist, scientist/lawyer temperament; never acts impulsively.',
  };
  const knotMapHi: Record<FingerKnotsType, string> = {
    smooth: 'चिकनी उँगलियाँ: तीव्र अंतर्ज्ञान, कलात्मक समझ और पहली ही दृष्टि में बात पकड़ लेने की क्षमता।',
    mental_knot: 'प्रथम (मानसिक) गाँठ विकसित: दार्शनिक, खोजी व तर्कशील बुद्धि — बिना परख के कुछ स्वीकार नहीं करते।',
    material_knot: 'द्वितीय (भौतिक) गाँठ विकसित: घर, धन व कार्यस्थल में अत्यंत व्यवस्थित और व्यावहारिक।',
    both_knots: 'दोनों गाँठें विकसित: गहन शोधकर्ता, रणनीतिकार व विधि/विज्ञान विशेषज्ञ प्रकृति; बिना विचारे कदम नहीं उठाते।',
  };

  const headOriginEn =
    headOrigin === 'wide_gap'
      ? 'Wide gap between Head & Life Lines: bold, unconventional, impulsive independence — avoid hasty risks.'
      : headOrigin === 'separated_independent'
        ? 'Head Line separated from Life Line: self-reliant, confident thinker who makes decisions independently.'
        : 'Head & Life Lines joined at start: cautious, conscientious, respects family counsel before major leaps.';
  const headOriginHi =
    headOrigin === 'wide_gap'
      ? 'मस्तिष्क व जीवन रेखा में बड़ा अंतराल: अत्यंत स्वतंत्र, साहसी किंतु जल्दबाज़ी से बचने की आवश्यकता।'
      : headOrigin === 'separated_independent'
        ? 'मस्तिष्क व जीवन रेखा का अलग होना: आत्मनिर्भर, निडर और स्वतंत्र निर्णय लेने वाला व्यक्तित्व।'
        : 'मस्तिष्क व जीवन रेखा का जुड़ा प्रारंभ: सतर्क, परिवार का सम्मान करने वाला और सोच-समझकर चलने वाला स्वभाव।';

  const childrenEn =
    childrenLines === 'none'
      ? 'Faint/absent vertical Children Lines on Mercury: focus on nurturing creative/mentorship legacy or late-blooming family joy; examine Venus warmth & Kundali 5th house.'
      : childrenLines === 'one'
        ? 'Single clear Children Line above Marriage Line: strong bond with one prominent child or focused parental devotion.'
        : childrenLines === 'two'
          ? 'Two clear Children Lines on Mount of Mercury: auspicious indication of two supportive children / balanced family joy.'
          : 'Three or more Children Lines on Mercury: vibrant family circle, lively household, and multiple generational blessings.';
  const childrenHi =
    childrenLines === 'none'
      ? 'बुध पर्वत पर संतान रेखा हल्की/अस्पष्ट: संतान सुख हेतु शुक्र पर्वत व कुंडली के पंचम भाव का समन्वय देखना उचित रहेगा।'
      : childrenLines === 'one'
        ? 'विवाह रेखा के ऊपर एक स्पष्ट संतान रेखा: एक प्रमुख/योग्य संतान से गहरा लगाव व सहयोग।'
        : childrenLines === 'two'
          ? 'बुध पर्वत पर दो स्पष्ट संतान रेखाएँ: दो गुणवान संतानों व संतुलित पारिवारिक सुख का शुभ संकेत।'
          : 'तीन या अधिक संतान रेखाएँ: भरा-पूरा परिवार और संतान पक्ष से निरंतर प्रसन्नता का योग।';

  const lifeDomains: PalmLifeDomainPrediction[] = [
    {
      id: 'nature',
      titleEn: '1. Nature, Temperament & Blood Vitality',
      titleHi: '१. स्वभाव, मानसिकता व रक्त-ऊर्जा',
      palmBasisEn: `${cheiro.toUpperCase()} Hand · ${consistency.replace('_', ' ')} · ${handColor.replace('_', ' ')} color`,
      palmBasisHi: `${cheiro === 'auto' ? answers.handType : cheiro} हस्त · ${consistency === 'hard' ? 'कठोर' : consistency === 'soft_flabby' ? 'कोमल' : 'लचीली'} बनावट · ${handColor === 'pink' ? 'गुलाबी' : handColor === 'white_pale' ? 'सफेद' : handColor === 'red_ruddy' ? 'लाल' : 'पीला'} रंग`,
      predictionEn: `${cheiroMeta.en} ${colorMapEn[handColor]}`,
      predictionHi: `${cheiroMeta.hi} ${colorMapHi[handColor]}`,
    },
    {
      id: 'intellect',
      titleEn: '2. Intellect, Education & Decision Style',
      titleHi: '२. बुद्धि, शिक्षा व निर्णय शैली',
      palmBasisEn: `Head Line (${answers.headLine.replace('_', ' ')}) · Origin (${headOrigin.replace('_', ' ')}) · Knots (${fingerKnots.replace('_', ' ')})`,
      palmBasisHi: `मस्तिष्क रेखा (${answers.headLine}) · उद्गम (${headOrigin}) · उँगली गाँठ (${fingerKnots})`,
      predictionEn: `${headOriginEn} ${knotMapEn[fingerKnots]}`,
      predictionHi: `${headOriginHi} ${knotMapHi[fingerKnots]}`,
    },
    {
      id: 'willpower',
      titleEn: '3. Willpower, Logic & Self-Control',
      titleHi: '३. इच्छाशक्ति, तर्क व आत्मबल',
      palmBasisEn: `Thumb (${thumb.replace('_', ' ')}) · Finger Ratio (${finger.replace('_', ' ')})`,
      palmBasisHi: `अंगूठा (${thumb}) · तर्जनी-अनामिका अनुपात (${finger})`,
      predictionEn: `${thumbMeta.en} ${fingerEn}`,
      predictionHi: `${thumbMeta.hi} ${fingerEn}`,
    },
    {
      id: 'career',
      titleEn: '4. Career, Job vs. Business & Authority',
      titleHi: '४. आजीविका, नौकरी बनाम व्यापार व पद',
      palmBasisEn: `Fate (${answers.fateLine.replace(/_/g, ' ')}) · Sun (${answers.sunLine.replace(/_/g, ' ')})`,
      palmBasisHi: `भाग्य रेखा (${answers.fateLine}) · सूर्य रेखा (${answers.sunLine})`,
      predictionEn: `${base.careerAndDestinyEn} ${
        cheiro === 'square' || fingerKnots === 'both_knots'
          ? 'Structured execution suits management, law, engineering, or organized enterprise.'
          : cheiro === 'spatulate' || headOrigin === 'wide_gap'
            ? 'Independent entrepreneurial ventures or dynamic leadership suit you far better than routine desk work.'
            : 'Creative, advisory, or people-facing roles amplify your natural charisma.'
      } Best-suited fields: ${profMeta.en.join('; ')}.`,
      predictionHi: `${base.careerAndDestinyHi} ${
        cheiro === 'square' || fingerKnots === 'both_knots'
          ? 'आपकी व्यवस्थित कार्यशैली प्रबंधन, विधि, प्रशासन या संगठित व्यापार में बड़ी सफलता दिलाती है।'
          : cheiro === 'spatulate' || headOrigin === 'wide_gap'
            ? 'बँधी-बँधाई नौकरी की अपेक्षा स्वतंत्र उद्यम, व्यवसाय या नेतृत्व वाले कार्य आपके लिए अधिक फलदायी हैं।'
            : 'रचनात्मक, परामर्श और जनसंपर्क वाले कार्यों में आपकी प्रतिभा तेजी से चमकती है।'
      } उपयुक्त क्षेत्र: ${profMeta.hi.join(', ')}।`,
    },
    {
      id: 'wealth',
      titleEn: '5. Wealth, Property & Financial Flow',
      titleHi: '५. धन, अचल संपत्ति व आर्थिक प्रवाह',
      palmBasisEn: `${hasMoneyTri ? 'Dhan Trikona (Money Triangle) Present' : 'Open Money Triangle'} · ${signs.includes('matsya') ? 'Matsya Sign' : `Manibandha (${manibandha})`} · Sun (${answers.sunLine})`,
      palmBasisHi: `${hasMoneyTri ? 'धन त्रिकोण उपस्थित' : 'खुला धन त्रिकोण'} · ${signs.includes('matsya') ? 'मत्स्य चिह्न' : `मणिबंध (${manibandha})`} · सूर्य रेखा`,
      predictionEn: hasMoneyTri
        ? 'Closed Money Triangle (Head + Fate + Mercury) confirms strong wealth retention, real-estate/asset building, and steady accumulation after prime age ' + base.primeDestinyRiseAge + '.'
        : 'Income flows through active effort and Fate/Sun strength, but an open Money Triangle advises structured savings, SIP/asset lock-ins, and avoiding impulsive expenses.',
      predictionHi: hasMoneyTri
        ? `हथेली में पूर्ण धन त्रिकोण (मस्तिष्क + भाग्य + बुध रेखा) ${base.primeDestinyRiseAge} वर्ष के उपरांत स्थायी धन संचय, भूमि-भवन और आर्थिक सुदृढ़ता की पुष्टि करता है।`
        : 'आजीविका से आय निरंतर बनी रहेगी, किंतु धन त्रिकोण खुला होने के कारण बचत व निवेश को सुनियोजित (लॉक) रखना आवश्यक है।',
    },
    {
      id: 'marriage',
      titleEn: '6. Love, Marriage & Partner Nature',
      titleHi: '६. प्रेम, विवाह व जीवनसाथी का स्वभाव',
      palmBasisEn: `Heart (${answers.heartLine.replace(/_/g, ' ')}) · Marriage (${answers.marriageLine.replace(/_/g, ' ')}) · ${formations.includes('girdle_of_venus') ? 'Girdle of Venus' : answers.mountVenusJupiter}`,
      palmBasisHi: `हृदय रेखा (${answers.heartLine}) · विवाह रेखा (${answers.marriageLine}) · ${formations.includes('girdle_of_venus') ? 'शुक्र मेखला' : answers.mountVenusJupiter}`,
      predictionEn: `${base.loveAndMaritalDestinyEn} ${
        formations.includes('wide_quadrangle')
          ? 'A broad Quadrangle grants generosity, loyalty, and forgiveness in partnership.'
          : formations.includes('narrow_quadrangle')
            ? 'A narrow Quadrangle indicates high personal standards and guardedness — conscious openness deepens intimacy.'
            : 'Balanced emotional-practical rhythm sustains long-term harmony.'
      }`,
      predictionHi: `${base.loveAndMaritalDestinyHi} ${
        formations.includes('wide_quadrangle')
          ? 'हथेली का विशाल चतुष्कोण दांपत्य में उदारता, विश्वास और क्षमाशीलता प्रदान करता है।'
          : formations.includes('narrow_quadrangle')
            ? 'संकरा चतुष्कोण अपेक्षाकृत संकोच व सतर्कता देता है; जीवनसाथी से खुलकर संवाद संबंध को मधुर रखेगा।'
            : 'भावना और व्यवहार का संतुलन वैवाहिक सुख को दीर्घकाल तक बनाए रखता है।'
      }`,
    },
    {
      id: 'children',
      titleEn: '7. Children, Parents & Family Roots',
      titleHi: '७. संतान, माता-पिता व पारिवारिक सुख',
      palmBasisEn: `Children Lines (${childrenLines}) · Venus/Jupiter (${answers.mountVenusJupiter.replace(/_/g, ' ')}) · Manibandha (${manibandha})`,
      palmBasisHi: `संतान रेखाएँ (${childrenLines}) · शुक्र/गुरु पर्वत · मणिबंध (${manibandha})`,
      predictionEn: childrenEn,
      predictionHi: childrenHi,
    },
    {
      id: 'health',
      titleEn: '8. Health, Medical Palmistry & Longevity',
      titleHi: '८. स्वास्थ्य, रोग-प्रवृत्ति व आयु-बल',
      palmBasisEn: `Life (${answers.lifeLine.replace(/_/g, ' ')}) · Nails (${nailMeta.labelEn}) · ${formations.includes('line_of_mars') ? 'Line of Mars Shield' : `Color (${handColor})`}`,
      palmBasisHi: `जीवन रेखा (${answers.lifeLine}) · नाखून (${nailMeta.labelHi}) · ${formations.includes('line_of_mars') ? 'मंगल रक्षक रेखा' : `रंग (${handColor})`}`,
      predictionEn: `${base.healthAndVitalityIndexEn} ${nailMeta.healthEn}${formations.includes('line_of_mars') ? ' Line of Mars acts as a vital protective shield during physical stress.' : ''}`,
      predictionHi: `${base.healthAndVitalityIndexHi} ${nailMeta.healthHi}${formations.includes('line_of_mars') ? ' मंगल रेखा संकट काल में शारीरिक रक्षा कवच का कार्य करती है।' : ''}`,
    },
    {
      id: 'travel',
      titleEn: '9. Foreign Travel, Relocation & Pilgrimage',
      titleHi: '९. विदेश यात्रा, प्रवास व तीर्थ योग',
      palmBasisEn: `${answers.lifeLine === 'forked_moon' ? 'Life Line Fork to Moon' : 'Life Line curve'} · ${answers.fateLine === 'from_moon' ? 'Fate from Moon' : 'Moon Mount'}`,
      palmBasisHi: `${answers.lifeLine === 'forked_moon' ? 'जीवन रेखा का चंद्र की ओर विभाजन' : 'जीवन रेखा'} · ${answers.fateLine === 'from_moon' ? 'चंद्र से भाग्य रेखा' : 'चंद्र पर्वत'}`,
      predictionEn:
        answers.lifeLine === 'forked_moon' || answers.fateLine === 'from_moon' || signs.includes('shankha') || signs.includes('matsya')
          ? 'Strong Moon/Travel signature: high likelihood of long-distance journeys, overseas work/settlement, or prosperity away from birthplace.'
          : 'Moderate travel indications: short work journeys and pilgrimages; permanent relocation succeeds best when planned during strong Fate/Moon periods.',
      predictionHi:
        answers.lifeLine === 'forked_moon' || answers.fateLine === 'from_moon' || signs.includes('shankha') || signs.includes('matsya')
          ? 'प्रबल विदेश व दूरस्थ यात्रा योग: जन्मस्थान से दूर कार्य, विदेश प्रवास या अंतर्राष्ट्रीय संपर्कों से भाग्योदय होगा।'
          : 'मध्यम यात्रा योग: कार्य-निमित्त यात्राएं व तीर्थ दर्शन होंगे; स्थायी प्रवास से पूर्व सोच-विचार लाभकारी रहेगा।',
    },
    {
      id: 'spirituality',
      titleEn: '10. Intuition, Occult & Protective Signs',
      titleHi: '१०. अंतर्ज्ञान, गूढ़ विद्या व दैवीय रक्षा',
      palmBasisEn: `${formations.length > 0 ? formations.join(', ') : 'Standard palm'} · ${signs.length > 0 ? signs.join(', ') : 'No rare signs marked'}`,
      palmBasisHi: `${formations.length > 0 ? formations.join(', ') : 'सामान्य रेखाएँ'} · ${signs.length > 0 ? signs.join(', ') : 'अतिरिक्त चिह्न चयनित नहीं'}`,
      predictionEn:
        minorFormationsSummaryEn.length > 0 || signsSummaryEn.length > 0
          ? [...minorFormationsSummaryEn, ...signsSummaryEn].join(' | ')
          : 'Clear practical path without heavy karmic cross-cuts; cultivating quiet meditation strengthens intuition.',
      predictionHi:
        minorFormationsSummaryHi.length > 0 || signsSummaryHi.length > 0
          ? [...minorFormationsSummaryHi, ...signsSummaryHi].join(' | ')
          : 'हथेली में अनावश्यक बाधा-चिह्न नहीं हैं; नियमित ध्यान व सात्विक दिनचर्या से अंतर्ज्ञान जागृत होगा।',
    },
    {
      id: 'astropalm',
      titleEn: '11. Astro-Palmistry Polarity & Four Worlds',
      titleHi: '११. एस्ट्रो-पामिस्ट्री: ध्रुव व चतुर्विद लोक',
      palmBasisEn: `${isRight ? 'Active Right Hand (Positive)' : 'Receptive Left Hand (Negative)'} · ${answers.mountVenusJupiter.replace(/_/g, ' ')}`,
      palmBasisHi: `${isRight ? 'दायां हाथ (धनात्मक कर्म)' : 'बायां हाथ (ऋणात्मक प्रारब्ध)'} · पर्वत स्थिति`,
      predictionEn: astroPalmistryEn,
      predictionHi: astroPalmistryHi,
    },
    {
      id: 'timeline',
      titleEn: '12. Exact Age-by-Age Turning Points (4–70+ Yrs)',
      titleHi: '१२. आयु-वार जीवन घटनाएँ (४ से ७०+ वर्ष)',
      palmBasisEn: `Benham Scale (Midpoint 36, Head×Fate 35, Heart×Fate 50, Manibandha ${manibandha})`,
      palmBasisHi: `बेनहम आयु-चक्र (मध्य ३६, मस्तिष्क×भाग्य ३५, हृदय×भाग्य ५०, मणिबंध ${manibandha})`,
      predictionEn: sevenYearTimeline.map((t) => `${t.ageBand}: ${t.focusEn}`).join(' '),
      predictionHi: sevenYearTimeline.map((t) => `${t.ageBand}: ${t.focusHi}`).join(' '),
    },
  ];

  // Dynamic Prime Destiny Rise Age (synthesized from Fate + Sun + Head Origin + Mounts + Thumb)
  let computedPrimeAge =
    answers.fateLine === 'from_wrist_to_saturn' ? 25 :
    answers.fateLine === 'from_moon' ? 28 :
    answers.fateLine === 'from_lifeline' ? 31 :
    answers.fateLine === 'starts_after_35' ? 36 : 33;

  if (headOrigin === 'joined_life' && fingerKnots !== 'smooth') computedPrimeAge += 2;
  else if (headOrigin === 'separated_independent' || headOrigin === 'wide_gap') computedPrimeAge -= 1;
  if (answers.sunLine === 'prominent_deep') computedPrimeAge -= 1;
  else if (answers.sunLine === 'subtle_absent') computedPrimeAge += 2;
  if (answers.mountVenusJupiter === 'jupiter_dominant' || answers.mountVenusJupiter === 'both_prominent') computedPrimeAge -= 1;
  if (thumb === 'short_impulsive' || consistency === 'soft_flabby') computedPrimeAge += 2;
  computedPrimeAge = Math.max(22, Math.min(42, computedPrimeAge));

  const dynamicTurningPoints = [
    {
      age: headOrigin === 'separated_independent' || headOrigin === 'wide_gap' ? 19 : 22,
      predictionHi:
        headOrigin === 'separated_independent' || headOrigin === 'wide_gap'
          ? '१९–२० वर्ष: जीवन रेखा से अलग मस्तिष्क रेखा के कारण कम आयु में ही स्वतंत्र विचार, स्व-निर्णय और अलग राह चुनने का मोड़।'
          : '२१–२२ वर्ष: मस्तिष्क व जीवन रेखा के जुड़ाव से पारिवारिक मार्गदर्शन में शिक्षा पूर्ण होकर कॅरियर की नींव पड़ती है।',
      predictionEn:
        headOrigin === 'separated_independent' || headOrigin === 'wide_gap'
          ? 'Age 19–20: Independent Head Line origin triggers early self-reliance and choosing your own distinct path.'
          : 'Age 21–22: Joined Head-Life origin brings steady education completion and family-backed career foundation.',
    },
    {
      age: computedPrimeAge,
      predictionHi: `आयु ${computedPrimeAge} वर्ष: हथेली की भाग्य रेखा, सूर्य रेखा व पर्वत बल के समन्वय से मुख्य भाग्योदय — पदोन्नति, स्वतंत्र कार्य या बड़ा आर्थिक उछाल।`,
      predictionEn: `Age ${computedPrimeAge}: Combined Fate, Sun & Mount convergence triggers your primary career breakthrough or major financial leap.`,
    },
    {
      age: answers.fateLine === 'starts_after_35' ? 36 : 35,
      predictionHi: 'आयु ३५–३६ वर्ष (बेनहम मध्य-बिंदु व मस्तिष्क×भाग्य संगम): बौद्धिक परिपक्वता, बड़ा कार्य-परिवर्तन और अचल संपत्ति/मकान का प्रबल योग।',
      predictionEn: 'Age 35–36 (Benham Midpoint & Head×Fate intersection): Major intellectual clarity, strategic expansion, and real-estate/asset consolidation.',
    },
    {
      age: 50,
      predictionHi: `आयु ५०–५१ वर्ष (हृदय×भाग्य संगम): सामाजिक प्रतिष्ठा की पूर्णता, संतान की उन्नति और ${manibandha} मणिबंध वलयों के अनुसार स्थिर उत्तरायण सुख।`,
      predictionEn: `Age 50–51 (Heart×Fate intersection): Consolidation of social eminence, family maturity, and enduring stability across ${manibandha} Manibandha cycles.`,
    },
  ];

  // Matched Remedies (adding nail/formation-specific Yogic Mudra & lifestyle remedies)
  let remediesEn = base.classicalRemediesEn;
  let remediesHi = base.classicalRemediesHi;
  if (nailType === 'fluted_ridged' || nailType === 'white_spots' || formations.includes('girdle_of_venus')) {
    remediesEn += ' Prana & Gyan Mudra (15 mins daily) calms nervous strain shown by nails/Girdle of Venus.';
    remediesHi += ' नाखूनों व शुक्र मेखला की स्नायु संवेदनशीलता हेतु प्रतिदिन १५ मिनट ज्ञान/प्राण मुद्रा व प्राणायाम करें।';
  }
  if (formations.includes('ring_of_saturn') || signs.includes('cross_saturn')) {
    remediesEn += ' Shani Mudra (Middle finger + Thumb) & Saturday charity stabilize focus.';
    remediesHi += ' शनि वलय/क्रॉस के संतुलन हेतु शनि मुद्रा (मध्यमा+अंगूठा) और शनिवार को तिल/अन्न दान करें।';
  }

  return {
    ...base,
    primeDestinyRiseAge: computedPrimeAge,
    majorTurningPoints: dynamicTurningPoints,
    samudrikaYogasIdentifiedEn: extraYogasEn,
    samudrikaYogasIdentifiedHi: extraYogasHi,
    thumbAndFingersEn: `${thumbMeta.en} ${fingerEn}`,
    thumbAndFingersHi: `${thumbMeta.hi} ${fingerHi}`,
    signsSummaryEn,
    signsSummaryHi,
    cheiroHandAnalysisEn: cheiroMeta.en,
    cheiroHandAnalysisHi: cheiroMeta.hi,
    nailHealthEn: `${nailMeta.labelEn}: ${nailMeta.healthEn} (${nailMeta.temperamentEn})`,
    nailHealthHi: `${nailMeta.labelHi}: ${nailMeta.healthHi} (${nailMeta.temperamentHi})`,
    minorFormationsSummaryEn,
    minorFormationsSummaryHi,
    professionsEn: profMeta.en,
    professionsHi: profMeta.hi,
    astroPalmistryEn,
    astroPalmistryHi,
    sevenYearTimeline,
    lifeDomains,
    classicalRemediesEn: remediesEn,
    classicalRemediesHi: remediesHi,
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
    const mountStateEn = mountScore >= 70 ? 'Prominent' : mountScore >= 50 ? 'Balanced' : 'Flat';
    const mountStateHi = mountScore >= 70 ? 'उभरा हुआ' : mountScore >= 50 ? 'संतुलित' : 'दबा हुआ';
    const sb = chart.shadbala?.find((s) => s.planet === pair.planet);
    const ratio = sb ? Number(sb.ratio.toFixed(2)) : 1.0;
    const kundaliStrong = ratio >= 1.0;
    const palmStrong = mountScore >= 65;

    let alignmentStatus: KundaliPalmSyncItem['alignmentStatus'] = 'Needs Balance';
    let alignmentStatusHi = 'संतुलन आवश्यक';
    let noteEn = `Both ${pair.planet} in Kundali (${ratio}x Shadbala) and Palm Mount (${mountStateEn}) call for steady remedial discipline.`;
    let noteHi = `कुंडली (${ratio}x षड्बल) व हथेली पर्वत (${mountStateHi}) दोनों में ${pair.planetHi} हेतु नियमित उपाय लाभकारी।`;

    if (kundaliStrong && palmStrong) {
      alignmentStatus = 'Amplified (Both Strong)';
      alignmentStatusHi = 'अति बली (कुंडली + हथेली दोनों श्रेष्ठ)';
      noteEn = `${pair.planet} is strong in both Janam Kundli (${ratio}x Shadbala) and Palm Mount (${mountStateEn}) — clear Yoga activation.`;
      noteHi = `जन्म कुंडली (${ratio}x षड्बल) और हथेली पर्वत (${mountStateHi}) दोनों में ${pair.planetHi} प्रबल — पूर्ण राजयोग फल।`;
    } else if (!kundaliStrong && palmStrong) {
      alignmentStatus = 'Earned Through Karma';
      alignmentStatusHi = 'पुरुषार्थ से अर्जित बल';
      noteEn = `Palm Mount (${mountStateEn}) has grown stronger than natal ${pair.planet} (${ratio}x) — self-effort is actively upgrading your destiny.`;
      noteHi = `हथेली पर ${pair.planetHi} पर्वत (${mountStateHi}) कुंडली (${ratio}x) से अधिक विकसित है — आपके कर्म से भाग्य सुधरा है।`;
    } else if (kundaliStrong && !palmStrong) {
      alignmentStatus = 'Latent Kundali Potential';
      alignmentStatusHi = 'सुप्त कुंडली शक्ति';
      noteEn = `Strong natal ${pair.planet} (${ratio}x) is waiting for practical action to awaken its full potential on the palm (${mountStateEn}).`;
      noteHi = `कुंडली में ${pair.planetHi} बली (${ratio}x) है, किंतु हथेली पर उभार ${mountStateHi} है — सक्रिय प्रयास से लाभ बढ़ेगा।`;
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
