/**
 * Classical Graphology, Signature Analysis & Graphotherapy Engine
 * AV Astro Vibe — 100% Offline, Zero External API Dependency
 *
 * Grounded in Bart Baggett (Quick Reference), D. John Antony (Personality Profile Through
 * Handwriting Analysis), Charles Storey (Manual of Graphology), and Sheila Lowe (Graphotherapy).
 */

import type { ChartData } from './types';

export type BaselineType =
  | 'straight_stable'
  | 'ascending_optimistic'
  | 'descending_fatigued'
  | 'convex_quitter'
  | 'concave_resilient'
  | 'erratic_moody';

export type SlantType =
  | 'vertical_ab'
  | 'moderate_right_cd'
  | 'strong_right_de'
  | 'leftward_fa'
  | 'variable_mixed';

export type WritingSizeType = 'large' | 'medium' | 'small' | 'microscopic' | 'mixed';
export type PenPressureType = 'heavy' | 'medium_healthy' | 'light' | 'uneven';
export type MarginType =
  | 'balanced_all_around'
  | 'wide_left'
  | 'narrow_left'
  | 'crushed_right'
  | 'no_margins';
export type SpacingType = 'balanced' | 'wide_words' | 'narrow_cramped' | 'wide_letters';
export type ZoneDominanceType =
  | 'balanced_zones'
  | 'upper_dominant'
  | 'middle_dominant'
  | 'lower_dominant';
export type ConnectingStrokeType =
  | 'garlands'
  | 'arcades'
  | 'angles'
  | 'threading'
  | 'wavyline'
  | 'print_cursive_mix';

export type LetterTraitId =
  | 'high_t_bar'
  | 'low_t_bar'
  | 'downward_t_bar'
  | 'close_i_dots'
  | 'flying_i_dots'
  | 'circle_i_dots'
  | 'needle_m_n'
  | 'rounded_m_n'
  | 'open_o_a'
  | 'double_loop_o'
  | 'full_lower_y_g'
  | 'retracted_y_g'
  | 'upper_retraced'
  | 'lower_cradle';

export type SignatureStyleType =
  | 'matches_writing'
  | 'larger_than_writing'
  | 'smaller_than_writing'
  | 'ascending_sig'
  | 'descending_sig'
  | 'illegible_sig'
  | 'legible_sig';

export type SignatureExtraId =
  | 'underscored'
  | 'overscored'
  | 'strikethrough_slash'
  | 'end_period'
  | 'large_capitals'
  | 'creative_flourish';

export type LetterWidthType = 'normal' | 'wide' | 'narrow' | 'alternating';
export type LineSpacingType = 'normal' | 'crowded_tangled' | 'far_apart' | 'irregular';
export type WordEndingType = 'steady' | 'decreasing' | 'increasing' | 'widening' | 'narrowing';
export type WritingSpeedType = 'average_calm' | 'fast_mind' | 'slow_deliberate';
export type WritingPositionType =
  | 'seated_desk'
  | 'standing_unsupported'
  | 'lying_reclined'
  | 'hurried_on_lap';
export type WritingInstrumentType =
  | 'ballpoint'
  | 'gel_roller'
  | 'fountain_nib'
  | 'marker_felt';
export type MovementType =
  | 'forearm_smooth'
  | 'wrist_inclined'
  | 'finger_restricted'
  | 'shoulder_broad';
export type TallShortRatioType =
  | 'normal_copybook'
  | 'high_tall_ratio'
  | 'low_compact_ratio';

export interface GraphologyInput {
  sampleType: 'handwriting' | 'signature';
  baseline: BaselineType;
  slant: SlantType;
  size: WritingSizeType;
  pressure: PenPressureType;
  margin: MarginType;
  spacing: SpacingType;
  dominantZone: ZoneDominanceType;
  connectingStrokes: ConnectingStrokeType;
  letterTraits: LetterTraitId[];
  signatureStyle: SignatureStyleType;
  signatureExtras: SignatureExtraId[];
  letterWidth?: LetterWidthType;
  lineSpacing?: LineSpacingType;
  wordEnding?: WordEndingType;
  writingSpeed?: WritingSpeedType;
  writingPosition?: WritingPositionType;
  writingInstrument?: WritingInstrumentType;
  movementType?: MovementType;
  tallShortRatio?: TallShortRatioType;
  penLiftsQuality?: PenLiftsQualityType;
}

export type PenLiftsQualityType =
  | 'natural_fluent'
  | 'frequent_lifts_hesitation'
  | 'patching_retouching'
  | 'tremor_slow_drawn';

export const DEFAULT_GRAPHOLOGY_INPUT: GraphologyInput = {
  sampleType: 'handwriting',
  baseline: 'straight_stable',
  slant: 'moderate_right_cd',
  size: 'medium',
  pressure: 'medium_healthy',
  margin: 'balanced_all_around',
  spacing: 'balanced',
  dominantZone: 'balanced_zones',
  connectingStrokes: 'garlands',
  letterTraits: ['high_t_bar', 'close_i_dots'],
  signatureStyle: 'matches_writing',
  signatureExtras: ['underscored'],
  letterWidth: 'normal',
  lineSpacing: 'normal',
  wordEnding: 'steady',
  writingSpeed: 'average_calm',
  writingPosition: 'seated_desk',
  writingInstrument: 'ballpoint',
  movementType: 'forearm_smooth',
  tallShortRatio: 'normal_copybook',
  penLiftsQuality: 'natural_fluent',
};

export interface GraphologyDomain {
  id: string;
  titleEn: string;
  titleHi: string;
  basisEn: string;
  basisHi: string;
  analysisEn: string;
  analysisHi: string;
}

export interface GraphotherapyExercise {
  id: string;
  titleEn: string;
  titleHi: string;
  targetTraitEn: string;
  targetTraitHi: string;
  practiceEn: string;
  practiceHi: string;
  durationEn: string;
  durationHi: string;
}

export interface KundaliGraphologySyncItem {
  planet: string;
  planetHi: string;
  shadbalaRatio: number;
  graphologyLinkEn: string;
  graphologyLinkHi: string;
  statusEn: string;
  statusHi: string;
}

export interface GraphologyThreeSections {
  generalSignsEn: string;
  generalSignsHi: string;
  particularSignsEn: string;
  particularSignsHi: string;
  resultantsEn: string[];
  resultantsHi: string[];
}

export interface GraphologyForensicContext {
  postureAndToolNoteEn: string;
  postureAndToolNoteHi: string;
  classVsIndividualEn: string;
  classVsIndividualHi: string;
  movementAnd5SEn: string;
  movementAnd5SHi: string;
  penLiftAndSegmentationEn: string;
  penLiftAndSegmentationHi: string;
  umbrellaLanesEn: string;
  umbrellaLanesHi: string;
  reproductionNoticeEn: string;
  reproductionNoticeHi: string;
  lineQualityCaveatEn: string;
  lineQualityCaveatHi: string;
}

export interface GraphologyReport {
  archetypeEn: string;
  archetypeHi: string;
  emotionalGaugeEn: string;
  emotionalGaugeHi: string;
  domains: GraphologyDomain[];
  letterInsightsEn: string[];
  letterInsightsHi: string[];
  signatureVerdictEn: string;
  signatureVerdictHi: string;
  graphotherapyPlan: GraphotherapyExercise[];
  threeSections: GraphologyThreeSections;
  forensicContext: GraphologyForensicContext;
}

export const LETTER_TRAIT_LABELS: Record<LetterTraitId, { en: string; hi: string; effectEn: string; effectHi: string }> = {
  high_t_bar: {
    en: 'High / Long t-bar',
    hi: 'ऊँची व लंबी t-बार',
    effectEn: 'Strong self-esteem, ambitious goals, and proactive leadership.',
    effectHi: 'उच्च आत्मविश्वास, बड़े लक्ष्य और नेतृत्व क्षमता।',
  },
  low_t_bar: {
    en: 'Low / Short t-bar',
    hi: 'नीची / छोटी t-बार',
    effectEn: 'Caution, self-doubt, or playing it safe below true potential.',
    effectHi: 'संकोच, आत्म-संदेह या अपनी क्षमता से कम लक्ष्य तय करना।',
  },
  downward_t_bar: {
    en: 'Down-Slanted t-bar',
    hi: 'नीचे झुकी t-बार',
    effectEn: 'Dominant control; blunt ending leads firmly, sharp ending risks sarcasm.',
    effectHi: 'नियंत्रण की प्रवृत्ति; संतुलित होने पर अच्छा नेतृत्व, अधिक तीखी होने पर कठोरता।',
  },
  close_i_dots: {
    en: 'Close & Precise i/j Dots',
    hi: 'पास व सटीक i/j बिंदु',
    effectEn: 'Attentive to details, methodical memory, and careful observation.',
    effectHi: 'सूक्ष्म विवरणों पर ध्यान, अच्छी स्मरण शक्ति और सतर्कता।',
  },
  flying_i_dots: {
    en: 'High / Right-Flying i-dots',
    hi: 'ऊँचे / आगे उड़ते i-बिंदु',
    effectEn: 'Imaginative, quick-minded, and impatient with slow routines.',
    effectHi: 'कल्पनाशील, तीव्र विचार और धीमी गति से अधीर।',
  },
  circle_i_dots: {
    en: 'Circle / Bubble i-dots',
    hi: 'गोल (Circle) i-बिंदु',
    effectEn: 'Artistic flair, individuality, and desire for creative attention.',
    effectHi: 'कलात्मकता, विशिष्ट पहचान और रचनात्मक आकर्षण की चाह।',
  },
  needle_m_n: {
    en: 'Needle-Point m & n',
    hi: 'नुकीले (Needle) m व n',
    effectEn: 'Comprehensive, lightning-fast thinker who grasps concepts instantly.',
    effectHi: 'तीव्र विश्लेषक बुद्धि — किसी भी स्थिति को तुरंत समझने की क्षमता।',
  },
  rounded_m_n: {
    en: 'Rounded m & n',
    hi: 'गोलाकार (Rounded) m व n',
    effectEn: 'Cumulative, step-by-step learner who builds solid factual mastery.',
    effectHi: 'क्रमबद्ध व ठोस सीखने की शैली — तथ्यों को गहराई से समझना।',
  },
  open_o_a: {
    en: 'Open Top o & a',
    hi: 'ऊपर से खुले o व a',
    effectEn: 'Talkative, candid, and naturally expressive in conversation.',
    effectHi: 'स्पष्टवादी, मिलनसार और संवाद में सहज अभिव्यक्ति।',
  },
  double_loop_o: {
    en: 'Double-Loop / Knotted o & a',
    hi: 'दोहरी गाँठ वाले o व a',
    effectEn: 'Secretive, diplomatic, or guarded with inner motives (Baggett).',
    effectHi: 'गोपनीय स्वभाव — मन की बात या रणनीति को सहज साझा न करना।',
  },
  full_lower_y_g: {
    en: 'Full Balanced y / g Loops',
    hi: 'पुष्ट व संतुलित y / g लूप',
    effectEn: 'Healthy physical vitality, material follow-through, and grounded warmth.',
    effectHi: 'उत्तम शारीरिक ऊर्जा, व्यावहारिक निष्पादन और आर्थिक-भौतिक संतुलन।',
  },
  retracted_y_g: {
    en: 'Straight / Retracted y / g',
    hi: 'सीधे / सिकुड़े y / g',
    effectEn: 'Selective trust, self-reliant loner tendency, or restrained expression.',
    effectHi: 'चुनिंदा लोगों पर विश्वास, एकांतप्रियता और संयत अभिव्यक्ति।',
  },
  upper_retraced: {
    en: 'Retraced Upper Strokes (l / t / h)',
    hi: 'दोहराए गए ऊपरी अक्षर (l / t / h)',
    effectEn: 'Squeezes out daydreaming to stay focused on practical execution (Quigley).',
    effectHi: 'अतिरिक्त कल्पना छोड़कर केवल व्यावहारिक कार्य पूरा करने पर ध्यान।',
  },
  lower_cradle: {
    en: 'Cradle Lower Strokes (g / y)',
    hi: 'पालने जैसा निचला घुमाव (Cradle g / y)',
    effectEn: 'Avoids aggression and direct confrontation; seeks peaceful compromise (Quigley).',
    effectHi: 'टकराव और आक्रामकता से बचाव; शांतिपूर्ण समाधान की प्रवृत्ति।',
  },
};

export function computeGraphologyReading(input: GraphologyInput): GraphologyReport {
  const slantMap: Record<SlantType, { gaugeEn: string; gaugeHi: string; socialEn: string; socialHi: string }> = {
    vertical_ab: {
      gaugeEn: 'AB Gauge — Head Over Heart (Objective, Self-Contained & Calm)',
      gaugeHi: 'AB पैमाना — भावनाओं से अधिक तर्क-प्रधान (निष्पक्ष व शांत)',
      socialEn: 'Makes decisions with logic and stays composed under pressure without wearing emotions on the sleeve.',
      socialHi: 'निर्णयों में तर्क को प्राथमिकता देते हैं और दबाव में भी भावनात्मक संतुलन बनाए रखते हैं।',
    },
    moderate_right_cd: {
      gaugeEn: 'CD Gauge — Balanced Ambivert (Warm, Empathetic & Grounded)',
      gaugeHi: 'CD पैमाना — संतुलित उभयमुखी (सहानुभूतिपूर्ण व व्यावहारिक)',
      socialEn: 'Relates warmly to people while keeping steady logical boundaries.',
      socialHi: 'लोगों से सहज जुड़ाव रखते हुए भी व्यावहारिक सीमाएँ बनाए रखते हैं।',
    },
    strong_right_de: {
      gaugeEn: 'DE / E+ Gauge — Heart-Led Extrovert (Expressive, Passionate & Responsive)',
      gaugeHi: 'DE / E+ पैमाना — हृदय-प्रधान बहिर्मुखी (भावुक व उत्साही)',
      socialEn: 'Highly expressive, spontaneous, and people-oriented; benefits from pausing before reactive decisions.',
      socialHi: 'अत्यंत भावुक, उत्साही और सामाजिक; त्वरित प्रतिक्रिया से पहले थोड़ा ठहरना लाभकारी रहता है।',
    },
    leftward_fa: {
      gaugeEn: 'FA Gauge — Reserved & Self-Protective (Observant & Independent)',
      gaugeHi: 'FA पैमाना — अंतर्मुखी व आत्म-संरक्षक (सतर्क व स्वतंत्र)',
      socialEn: 'Keeps feelings private, observes carefully before trusting, and values personal autonomy.',
      socialHi: 'अपनी भावनाएँ निजी रखते हैं, परखकर विश्वास करते हैं और स्वतंत्रता को महत्व देते हैं।',
    },
    variable_mixed: {
      gaugeEn: 'Variable Slant — Situational Mood & Conflict Sensitivity',
      gaugeHi: 'परिवर्तनशील झुकाव — मनःस्थिति में उतार-चढ़ाव',
      socialEn: 'Alternates between wanting closeness and pulling back; grounding routines stabilize emotional rhythm.',
      socialHi: 'कभी निकटता तो कभी दूरी का भाव रहता है; नियमित दिनचर्या से मन स्थिर रहता है।',
    },
  };

  const baseMap: Record<BaselineType, { en: string; hi: string }> = {
    straight_stable: {
      en: 'Straight Baseline: Emotional steadiness, reliability, and consistent follow-through.',
      hi: 'सीधी आधार-रेखा: मानसिक स्थिरता, विश्वसनीयता और निरंतर कार्य-क्षमता।',
    },
    ascending_optimistic: {
      en: 'Ascending Baseline: Optimism, rising ambition, and resilient forward drive.',
      hi: 'ऊपर उठती आधार-रेखा: आशावाद, उत्साह और आगे बढ़ने की प्रबल ऊर्जा।',
    },
    descending_fatigued: {
      en: 'Descending Baseline: Physical/mental fatigue, temporary discouragement, or overload.',
      hi: 'नीचे गिरती आधार-रेखा: मानसिक/शारीरिक थकान या अधिक कार्यभार का संकेत।',
    },
    convex_quitter: {
      en: 'Convex Baseline (Rises then Drops): Strong initial enthusiasm that fades mid-project.',
      hi: 'उत्तल आधार-रेखा: प्रारंभ में तेज उत्साह किंतु मध्य में ऊर्जा कम होना।',
    },
    concave_resilient: {
      en: 'Concave Baseline (Dips then Rises): Starts cautiously but rallies strongly to finish goals.',
      hi: 'अवतल आधार-रेखा: धीमी शुरुआत के बाद दृढ़ता से लक्ष्य पूरा करना।',
    },
    erratic_moody: {
      en: 'Wavy / Erratic Baseline: Fluctuating moods and scattered focus needing calm structure.',
      hi: 'लहराती आधार-रेखा: चंचल मन और अस्थिर एकाग्रता — व्यवस्थित दिनचर्या आवश्यक।',
    },
  };

  const pressureText =
    input.pressure === 'heavy'
      ? {
          en: 'Heavy Pressure: Deep emotional intensity, strong physical vitality, and lasting memory of experiences.',
          hi: 'गहरा दबाव: तीव्र जीवन-ऊर्जा, गहरी भावनाएँ और दृढ़ संकल्प।',
        }
      : input.pressure === 'light'
        ? {
            en: 'Light Pressure: Quick mental agility, sensitivity to atmosphere, and diplomatic adaptability without holding grudges.',
            hi: 'हल्का दबाव: तीव्र मानसिक गति, संवेदनशीलता और तनाव न पालने की क्षमता।',
          }
        : input.pressure === 'uneven'
          ? {
              en: 'Uneven Pressure: Variable energy levels and stress peaks; rhythmic breathing helps balance.',
              hi: 'असमान दबाव: ऊर्जा में उतार-चढ़ाव व तनाव के दौर — संतुलित विश्राम उपयोगी।',
            }
          : {
              en: 'Healthy Medium Pressure: Balanced stamina, steady nerves, and sustainable daily energy.',
              hi: 'संतुलित मध्यम दबाव: उत्तम सहनशक्ति और स्थिर स्नायु-ऊर्जा।',
            };

  const zoneText =
    input.dominantZone === 'upper_dominant'
      ? {
          en: 'Upper-Zone Dominant: Driven by intellect, ethics, ideals, and abstract vision.',
          hi: 'ऊपरी क्षेत्र प्रधान: बुद्धि, आदर्श, दर्शन और उच्च विचारों से प्रेरित।',
        }
      : input.dominantZone === 'lower_dominant'
        ? {
            en: 'Lower-Zone Dominant: Driven by practical results, physical energy, business, and material security.',
            hi: 'निचला क्षेत्र प्रधान: व्यावहारिक परिणाम, भौतिक सुरक्षा, उद्यम और क्रियाशीलता।',
          }
        : input.dominantZone === 'middle_dominant'
          ? {
              en: 'Middle-Zone Dominant: Focused on everyday relationships, social comfort, and immediate tasks.',
              hi: 'मध्य क्षेत्र प्रधान: दैनिक व्यवहार, सामाजिक संबंधों और वर्तमान कार्यों पर केंद्रित।',
            }
          : {
              en: 'Balanced Three Zones: Healthy harmony between ideals (Upper), daily ego (Middle), and execution (Lower).',
              hi: 'संतुलित त्रि-क्षेत्र: विचार (ऊपरी), व्यवहार (मध्य) और कर्म-ऊर्जा (निचला) में उत्तम तालमेल।',
            };

  const strokeText: Record<ConnectingStrokeType, { en: string; hi: string }> = {
    garlands: {
      en: 'Garland Connectors (U-shaped): Warm, receptive, cooperative, and easy to work with.',
      hi: 'गार्लैंड (U-आकार जोड़): मिलनसार, सहयोगी और सहज स्वभाव।',
    },
    arcades: {
      en: 'Arcade Connectors (Arch-shaped): Formal, dignified, protective of privacy, and aesthetically inclined.',
      hi: 'आर्केड (मेहराब जोड़): मर्यादित, गंभीर, सौंदर्यप्रिय और निजता पसंद।',
    },
    angles: {
      en: 'Angular Connectors: Analytical, competitive, driven, and decisive.',
      hi: 'कोणीय (Angular) जोड़: विश्लेषक, महत्वाकांक्षी, दृढ़ और निर्णायक।',
    },
    threading: {
      en: 'Threaded Connectors: Fast-thinking, diplomatic, adaptable, though sometimes impatient with routine.',
      hi: 'थ्रेडिंग (लहरदार जोड़): अत्यंत तेज सोच, कूटनीतिक और बहुमुखी।',
    },
    wavyline: {
      en: 'Wavyline Connectors (Mixed Amalgam): Mental maturity, versatility, and resourceful adaptation across changing situations (Quigley).',
      hi: 'वेवीलाइन (मिश्रित जोड़): मानसिक परिपक्वता, बहुमुखी अनुकूलन और परिस्थिति के अनुसार लचीलापन।',
    },
    print_cursive_mix: {
      en: 'Print–Cursive Hybrid: Efficient, independent thinker who blends logic with creativity.',
      hi: 'प्रिंट-कर्सिव मिश्रित: स्वतंत्र चिंतक जो तर्क और रचनात्मकता का संतुलन रखता है।',
    },
  };

  const marginText: Record<MarginType, { en: string; hi: string }> = {
    balanced_all_around: {
      en: 'Balanced Margins: Organized spatial judgment, aesthetic sense, and healthy work-life boundaries.',
      hi: 'संतुलित हाशिया: व्यवस्थित कार्यशैली, सौंदर्यबोध और समय-धन का संतुलन।',
    },
    wide_left: {
      en: 'Wide Left Margin: Forward-looking, refined taste, and optimistic openness.',
      hi: 'चौड़ा बायाँ हाशिया: भविष्य-उन्मुख सोच, सुरुचि और खुला दृष्टिकोण।',
    },
    narrow_left: {
      en: 'Narrow Left Margin: Budget-conscious, grounded in heritage/security, and cautious.',
      hi: 'संकरा बायाँ हाशिया: मितव्ययी, पारिवारिक जड़ों से जुड़ा और सतर्क स्वभाव।',
    },
    crushed_right: {
      en: 'Crushed Right Margin: Impulsive eagerness to reach goals without slowing down.',
      hi: 'दायाँ किनारा सटा हुआ: लक्ष्य तक पहुँचने की तीव्र जल्दबाज़ी व उत्साह।',
    },
    no_margins: {
      en: 'No Margins: Intense immersion in work or frugal use of every resource; schedule deliberate rest.',
      hi: 'बिना हाशिया: कार्य में अत्यधिक व्यस्तता या संसाधनों का कड़ा संरक्षण — विश्राम आवश्यक।',
    },
  };

  const sigVerdictMap: Record<SignatureStyleType, { en: string; hi: string }> = {
    matches_writing: {
      en: 'Signature Matches Writing: Authentic alignment — your public persona matches your private self.',
      hi: 'हस्ताक्षर व लिखावट एक समान: प्रामाणिक व्यक्तित्व — आपका बाहरी व आंतरिक स्वरूप एक जैसा है।',
    },
    larger_than_writing: {
      en: 'Larger Signature: Strong public confidence, leadership ambition, and desire to project authority.',
      hi: 'बड़ा हस्ताक्षर: प्रबल आत्मविश्वास, महत्वाकांक्षा और सामाजिक प्रभाव की क्षमता।',
    },
    smaller_than_writing: {
      en: 'Smaller Signature: Modest, unpretentious public manner despite deeper private capabilities.',
      hi: 'छोटा हस्ताक्षर: विनम्र व सादगीपूर्ण सार्वजनिक छवि।',
    },
    ascending_sig: {
      en: 'Ascending Signature: Upward drive, optimism, and entrepreneurial energy.',
      hi: 'ऊपर उठता हस्ताक्षर: प्रगतिशील सोच, उत्साह और उद्यमी ऊर्जा।',
    },
    descending_sig: {
      en: 'Descending Signature: Advises checking stress/fatigue; strengthen baseline upward.',
      hi: 'नीचे जाता हस्ताक्षर: थकान या तनाव से बचाव हेतु मानसिक विश्राम व आशावाद बढ़ाएँ।',
    },
    illegible_sig: {
      en: 'Illegible / Stylized Signature: Fast-moving, protective of private life, values speed over explanation.',
      hi: 'अस्पष्ट/शैलीगत हस्ताक्षर: तेज कार्य-गति और निजता की सुरक्षा।',
    },
    legible_sig: {
      en: 'Clear Legible Signature: Straightforward, accountable, and comfortable being known openly.',
      hi: 'स्पष्ट पठनीय हस्ताक्षर: पारदर्शी, भरोसेमंद और स्पष्ट उत्तरदायित्व।',
    },
  };

  const extrasNotesEn: string[] = [];
  const extrasNotesHi: string[] = [];
  if (input.signatureExtras.includes('underscored')) {
    extrasNotesEn.push('Underscore shows self-reliance and leadership confidence.');
    extrasNotesHi.push('नीचे की रेखा आत्मनिर्भरता व नेतृत्व-विश्वास दर्शाती है।');
  }
  if (input.signatureExtras.includes('strikethrough_slash')) {
    extrasNotesEn.push('Slash/strikethrough through the name signals self-criticism — Graphotherapy recommends removing it.');
    extrasNotesHi.push('नाम को काटती रेखा आत्म-आलोचना का संकेत है — ग्राफोथेरेपी में इसे हटाना अत्यंत लाभकारी है।');
  }
  if (input.signatureExtras.includes('end_period')) {
    extrasNotesEn.push('Period after signature indicates finality and firm boundaries.');
    extrasNotesHi.push('हस्ताक्षर के बाद बिंदु निर्णायक और स्पष्ट सीमाओं का प्रतीक है।');
  }
  if (input.signatureExtras.includes('large_capitals')) {
    extrasNotesEn.push('Tall capitals reflect healthy pride and leadership presence.');
    extrasNotesHi.push('बड़े शुरुआती अक्षर स्वाभिमान व प्रभावशाली उपस्थिति दिखाते हैं।');
  }

  const sl = slantMap[input.slant];
  const bs = baseMap[input.baseline];
  const st = strokeText[input.connectingStrokes];
  const mg = marginText[input.margin];
  const sg = sigVerdictMap[input.signatureStyle];

  const letterInsightsEn = input.letterTraits.map((id) => `${LETTER_TRAIT_LABELS[id].en}: ${LETTER_TRAIT_LABELS[id].effectEn}`);
  const letterInsightsHi = input.letterTraits.map((id) => `${LETTER_TRAIT_LABELS[id].hi}: ${LETTER_TRAIT_LABELS[id].effectHi}`);

  const domains: GraphologyDomain[] = [
    {
      id: 'intellect',
      titleEn: '1. Intellect, Focus & Decision Style',
      titleHi: '१. बुद्धि, एकाग्रता एवं निर्णय शैली',
      basisEn: `${input.size} size · ${input.dominantZone.replace(/_/g, ' ')} · ${input.connectingStrokes}`,
      basisHi: `आकार व क्षेत्र · जोड़ शैली`,
      analysisEn: `${zoneText.en} ${st.en} ${input.size === 'small' || input.size === 'microscopic' ? 'Small writing indicates strong concentration and analytical depth.' : input.size === 'large' ? 'Large writing indicates big-picture vision and expressive confidence.' : 'Medium size indicates balanced adaptability.'}`,
      analysisHi: `${zoneText.hi} ${st.hi} ${input.size === 'small' || input.size === 'microscopic' ? 'छोटी लिखावट गहन एकाग्रता व सूक्ष्म अध्ययन की क्षमता दिखाती है।' : input.size === 'large' ? 'बड़ी लिखावट व्यापक दृष्टि व आत्मविश्वास दिखाती है।' : 'मध्यम आकार व्यावहारिक संतुलन दर्शाता है।'}`,
    },
    {
      id: 'emotions',
      titleEn: '2. Emotional Gauge & Relationships',
      titleHi: '२. भावनात्मक पैमाना एवं संबंध',
      basisEn: `${sl.gaugeEn} · Spacing: ${input.spacing.replace(/_/g, ' ')}`,
      basisHi: `${sl.gaugeHi}`,
      analysisEn: `${sl.socialEn} ${input.spacing === 'wide_words' ? 'Wide word spacing shows a strong need for personal freedom and selective trust.' : input.spacing === 'narrow_cramped' ? 'Narrow spacing shows a desire for closeness alongside occasional tension.' : 'Balanced spacing reflects healthy social boundaries.'}`,
      analysisHi: `${sl.socialHi} ${input.spacing === 'wide_words' ? 'शब्दों के बीच अधिक दूरी व्यक्तिगत स्वतंत्रता की आवश्यकता दर्शाती है।' : input.spacing === 'narrow_cramped' ? 'संकरी दूरी निकटता की चाह और कभी-कभी मानसिक दबाव दिखाती है।' : 'संतुलित दूरी स्वस्थ सामाजिक सीमाएँ दिखाती है।'}`,
    },
    {
      id: 'vitality_work',
      titleEn: '3. Vitality, Drive & Financial Execution',
      titleHi: '३. कार्य-ऊर्जा, संकल्प एवं आर्थिक निष्पादन',
      basisEn: `${input.pressure} pressure · ${input.margin.replace(/_/g, ' ')}`,
      basisHi: `दबाव व हाशिया`,
      analysisEn: `${pressureText.en} ${mg.en}`,
      analysisHi: `${pressureText.hi} ${mg.hi}`,
    },
    {
      id: 'signature',
      titleEn: '4. Public Persona vs. Private Self (Signature)',
      titleHi: '४. सामाजिक छवि बनाम आंतरिक स्वभाव (हस्ताक्षर)',
      basisEn: input.signatureStyle.replace(/_/g, ' '),
      basisHi: 'हस्ताक्षर विश्लेषण',
      analysisEn: `${sg.en} ${extrasNotesEn.join(' ')}${(input.signatureStyle === 'illegible_sig' || input.signatureStyle === 'larger_than_writing') && (input.baseline === 'descending_fatigued' || input.slant === 'leftward_fa') ? ' Public-vs-Private Gap: Your signature projects a sharply bolder or more guarded image than your everyday handwriting.' : ''}`.trim(),
      analysisHi: `${sg.hi} ${extrasNotesHi.join(' ')}${(input.signatureStyle === 'illegible_sig' || input.signatureStyle === 'larger_than_writing') && (input.baseline === 'descending_fatigued' || input.slant === 'leftward_fa') ? ' बाहरी-आंतरिक अंतर: आपका हस्ताक्षर सामान्य लिखावट की तुलना में काफी भिन्न व अधिक सुरक्षित/प्रभावशाली छवि दर्शाता है।' : ''}`.trim(),
    },
    {
      id: 'communication',
      titleEn: '5. Communication, Trust & Diplomacy',
      titleHi: '५. संवाद, विश्वास एवं कूटनीति',
      basisEn: `${input.letterTraits.length} letter trait(s)`,
      basisHi: 'अक्षर-संरचना विश्लेषण',
      analysisEn: letterInsightsEn.length > 0 ? letterInsightsEn.slice(0, 3).join(' ') : 'Balanced, straightforward communication without extreme defensive loops.',
      analysisHi: letterInsightsHi.length > 0 ? letterInsightsHi.slice(0, 3).join(' ') : 'सरल, स्पष्ट और संतुलित संवाद शैली।',
    },
    {
      id: 'stress_balance',
      titleEn: '6. Resilience & Stress Signals',
      titleHi: '६. मानसिक संतुलन एवं तनाव-संकेत',
      basisEn: input.baseline.replace(/_/g, ' '),
      basisHi: 'आधार-रेखा विश्लेषण',
      analysisEn: `${bs.en} Note: Sudden handwriting changes, uneven pressure, or tremor can reflect temporary physical fatigue, medication, or nervous strain rather than fixed traits.${input.baseline === 'descending_fatigued' && (input.size === 'small' || input.size === 'microscopic') && (input.pressure === 'uneven' || input.signatureStyle === 'descending_sig') ? ' Emotional Care Note: Shrinking size with descending baseline/uneven pressure indicates heavy emotional exhaustion — prioritize rest and share openly with trusted family or a counselor.' : ''}`,
      analysisHi: `${bs.hi} (नोट: लिखावट में अचानक गिरावट, कंपन या असमान दबाव स्थायी स्वभाव के बजाय अस्थायी थकान या शारीरिक/मानसिक तनाव का संकेत हो सकता है।)${input.baseline === 'descending_fatigued' && (input.size === 'small' || input.size === 'microscopic') && (input.pressure === 'uneven' || input.signatureStyle === 'descending_sig') ? ' भावनात्मक देखभाल सुझाव: सिकुड़ते अक्षर व गिरती रेखा मानसिक थकान दर्शाते हैं — पर्याप्त विश्राम लें और परिवार या परामर्शदाता से संवाद करें।' : ''}`,
    },
  ];

  // Tailored 21-66 Day Graphotherapy Action Plan (Sheila Lowe & John Antony)
  const graphotherapyPlan: GraphotherapyExercise[] = [];
  if (input.letterTraits.includes('low_t_bar') || input.signatureStyle === 'smaller_than_writing') {
    graphotherapyPlan.push({
      id: 'gt_t_bar',
      titleEn: 'Raise & Firm the t-Bar',
      titleHi: 't-बार को ऊँचा व सीधा लिखें',
      targetTraitEn: 'Self-Esteem & Goal Ambition',
      targetTraitHi: 'आत्मविश्वास व उच्च लक्ष्य',
      practiceEn: 'Practice crossing every "t" cleanly in the upper third of the stem with a steady rightward horizontal stroke.',
      practiceHi: 'हर "t" की आड़ी रेखा को तने के ऊपरी तीसरे भाग पर सीधा और स्पष्ट दाईं ओर खींचें।',
      durationEn: '10 mins morning & night · 21–66 days',
      durationHi: 'सुबह-शाम १० मिनट · २१–६६ दिन',
    });
  }
  if (input.baseline === 'descending_fatigued' || input.baseline === 'erratic_moody' || input.signatureStyle === 'descending_sig') {
    graphotherapyPlan.push({
      id: 'gt_baseline',
      titleEn: 'Slightly Ascending Straight Baseline',
      titleHi: 'हल्की ऊपर उठती सीधी आधार-रेखा',
      targetTraitEn: 'Optimism & Emotional Steadiness',
      targetTraitHi: 'आशावाद व मानसिक स्थिरता',
      practiceEn: 'Write 10 lines daily on unruled paper keeping sentences level or gently rising (+2° to +5°) toward the right.',
      practiceHi: 'बिना लाइन वाले कागज़ पर रोज़ १० पंक्तियाँ बिल्कुल सीधी या हल्की (+२° से +५°) ऊपर उठती हुई लिखें।',
      durationEn: '10 mins daily · 30–66 days',
      durationHi: 'प्रतिदिन १० मिनट · ३०–६६ दिन',
    });
  }
  if (input.signatureExtras.includes('strikethrough_slash')) {
    graphotherapyPlan.push({
      id: 'gt_signature_clean',
      titleEn: 'Remove Name Slash — Add Clean Underscore',
      titleHi: 'हस्ताक्षर काटना बंद करें — नीचे सीधी रेखा जोड़ें',
      targetTraitEn: 'Self-Acceptance & Authority',
      targetTraitHi: 'आत्म-स्वीकृति व प्रतिष्ठा',
      practiceEn: 'Write your full legible signature cleanly without any line cutting through letters, and add one smooth underline beneath it.',
      practiceHi: 'हस्ताक्षर के किसी अक्षर को बिना काटे स्पष्ट लिखें और उसके नीचे एक साफ आधार-रेखा खींचें।',
      durationEn: '20 signatures daily · 21 days',
      durationHi: 'प्रतिदिन २० हस्ताक्षर · २१ दिन',
    });
  }
  if (input.connectingStrokes === 'angles' || input.slant === 'variable_mixed') {
    graphotherapyPlan.push({
      id: 'gt_garlands',
      titleEn: 'Soft Garland Loop Exercise',
      titleHi: 'कोमल गार्लैंड (U-आकार) अभ्यास',
      targetTraitEn: 'Calm Relationships & Stress Release',
      targetTraitHi: 'तनाव मुक्ति व मधुर संबंध',
      practiceEn: 'Draw continuous smooth U-shaped garlands ("mmmm / uuuu") to calm sharp nervous tension and soften communication.',
      practiceHi: 'लगातार कोमल U-आकार (gargland) अक्षर लिखने का अभ्यास करें ताकि मानसिक तनाव और कठोरता कम हो।',
      durationEn: '5–10 mins evening · 21–45 days',
      durationHi: 'शाम ५–१० मिनट · २१–४५ दिन',
    });
  }
  if (graphotherapyPlan.length === 0) {
    graphotherapyPlan.push({
      id: 'gt_maintenance',
      titleEn: 'Balanced Rhythm & Precision Maintenance',
      titleHi: 'संतुलित लय व स्पष्टता अभ्यास',
      targetTraitEn: 'Sustained Focus & Executive Clarity',
      targetTraitHi: 'निरंतर एकाग्रता व स्पष्टता',
      practiceEn: 'Write a 1-paragraph daily gratitude journal with even margins, clean i-dots, and a slightly ascending legible signature.',
      practiceHi: 'संतुलित हाशिया, सटीक i-बिंदु और स्पष्ट हस्ताक्षर के साथ प्रतिदिन १ पैराग्राफ आभार-लेखन करें।',
      durationEn: '10 mins daily · Habit Anchor',
      durationHi: 'प्रतिदिन १० मिनट · नियमित अभ्यास',
    });
  }

  // Three Classical Sections: General Signs, Particular Signs, and Resultants
  const letterWidth = input.letterWidth ?? 'normal';
  const lineSpacing = input.lineSpacing ?? 'normal';
  const wordEnding = input.wordEnding ?? 'steady';
  const writingSpeed = input.writingSpeed ?? 'average_calm';

  const speedTextEn =
    writingSpeed === 'fast_mind'
      ? 'Fast Writing Speed: Quick-thinking, spontaneous mind that races ahead of routine details.'
      : writingSpeed === 'slow_deliberate'
        ? 'Slow/Deliberate Speed: Careful, methodical pace valuing accuracy, caution, and composure.'
        : 'Average/Balanced Speed: Calm, steady mental tempo with harmonious clarity.';
  const speedTextHi =
    writingSpeed === 'fast_mind'
      ? 'तेज लेखन गति: तीव्र विचार-प्रवाह, त्वरित समझ और स्वतःस्फूर्त ऊर्जा।'
      : writingSpeed === 'slow_deliberate'
        ? 'धीमी/सचेत लेखन गति: सतर्क, क्रमबद्ध और सटीकता को प्राथमिकता देने वाला मन।'
        : 'मध्यम लेखन गति: शांत, संतुलित और स्पष्ट मानसिक लय।';

  const slantDimensionEn =
    input.slant === 'leftward_fa'
      ? 'Reclined (Left) Slant: Oriented toward Past, Mother influence, Caution, Self-absorption & Introversion.'
      : input.slant === 'vertical_ab'
        ? 'Vertical (90°) Slant: Anchored in Present, Independence, Inner Strength, Self-reliance & Self-control.'
        : input.slant === 'moderate_right_cd' || input.slant === 'strong_right_de'
          ? 'Inclined (Right) Slant: Oriented toward Future, Goals/Father influence, Courage, Compassion & Expansion.'
          : 'Mixed Slant: Shifting emotional orientation between Past caution and Future expansion.';
  const slantDimensionHi =
    input.slant === 'leftward_fa'
      ? 'बायाँ झुकाव (Reclined): अतीत, मातृ-प्रभाव, सतर्कता और अंतर्मुखी आत्म-चिंतन का सूचक।'
      : input.slant === 'vertical_ab'
        ? 'सीधा झुकाव (90° Vertical): वर्तमान में स्थिरता, आत्मनिर्भरता, आंतरिक बल और आत्म-नियंत्रण।'
        : input.slant === 'moderate_right_cd' || input.slant === 'strong_right_de'
          ? 'दायाँ झुकाव (Inclined): भविष्य-उन्मुख लक्ष्य, साहस, करुणा, बहिर्मुखी विस्तार।'
          : 'मिश्रित झुकाव: भावनात्मक और तार्किक प्रतिक्रियाओं में बदलाव।';

  const lineSpaceEn =
    lineSpacing === 'crowded_tangled'
      ? 'Crowded/Tangled Lines: Lively, creative energy that needs clearer mental boundaries to avoid jumbled priorities.'
      : lineSpacing === 'far_apart'
        ? 'Far-Apart Lines: Deliberate psychological distance, caution, and guardedness against closeness.'
        : lineSpacing === 'irregular'
          ? 'Irregular Line Spacing: Fluctuating organization and inner restlessness.'
          : 'Normal Line Spacing: Clear, orderly thinking and harmonious interaction with environment.';
  const lineSpaceHi =
    lineSpacing === 'crowded_tangled'
      ? 'सटी/उलझी पंक्तियाँ: रचनात्मक व ऊर्जावान मन, किंतु प्राथमिकताओं में स्पष्टता आवश्यक।'
      : lineSpacing === 'far_apart'
        ? 'अधिक दूर पंक्तियाँ: सामाजिक व मानसिक दूरी, सतर्कता और गोपनीयता।'
        : lineSpacing === 'irregular'
          ? 'असमान पंक्ति-दूरी: अस्थिर व्यवस्था और आंतरिक चंचलता।'
          : 'सामान्य पंक्ति-दूरी: व्यवस्थित विचार और वातावरण से संतुलित तालमेल।';

  const wordEndMap: Record<WordEndingType, { en: string; hi: string }> = {
    steady: { en: 'Steady word endings: consistent follow-through.', hi: 'स्थिर शब्द-अंत: निरंतर व विश्वसनीय कार्य-शैली।' },
    decreasing: { en: 'Decreasing word endings: diplomatic adaptation, tact, or waning effort.', hi: 'छोटे होते शब्द-अंत: कूटनीतिक समायोजन या कार्य के अंत में ऊर्जा घटना।' },
    increasing: { en: 'Increasing word endings: rising self-assertion and urge for influence.', hi: 'बड़े होते शब्द-अंत: बढ़ता आत्म-प्रभाव और मुखरता।' },
    widening: { en: 'Widening word endings: generous spontaneity, watch stamina/consistency.', hi: 'चौड़े होते शब्द-अंत: मुक्त सहजता, निरंतरता बनाए रखें।' },
    narrowing: { en: 'Narrowing word endings: caution and restraint learned through experience.', hi: 'संकुचित होते शब्द-अंत: अनुभव से प्राप्त सतर्कता व संयम।' },
  };

  const resultantsEn: string[] = [];
  const resultantsHi: string[] = [];
  if (letterWidth === 'wide' && (input.slant === 'moderate_right_cd' || input.slant === 'strong_right_de')) {
    resultantsEn.push('Wide Letters + Right Slant: Strong determination, ambition, and open engagement with the world.');
    resultantsHi.push('चौड़े अक्षर + दायाँ झुकाव: प्रबल दृढ़-संकल्प, महत्वाकांक्षा और बाहरी जगत से सक्रिय जुड़ाव।');
  }
  if (letterWidth === 'narrow' && input.spacing === 'narrow_cramped') {
    resultantsEn.push('Narrow Letters + Cramped Word Spacing: Fearful/dependent need for closeness; practice personal space.');
    resultantsHi.push('संकुचित अक्षर + सटी शब्द-दूरी: असुरक्षा या अत्यधिक निकटता की चाह — आत्म-विश्वास व संतुलन बढ़ाएँ।');
  }
  if (letterWidth === 'wide' && input.spacing === 'wide_words') {
    resultantsEn.push('Wide Letters + Wide Word Spacing: High need for recognition and dramatic presence.');
    resultantsHi.push('चौड़े अक्षर + अधिक शब्द-दूरी: विशेष पहचान और ध्यान आकर्षित करने की प्रबल प्रवृत्ति।');
  }
  if (letterWidth === 'narrow' && input.spacing === 'wide_letters') {
    resultantsEn.push('Secondary Width (Narrow Letters + Wide Letter Spacing): Striving for order, forced concentration & formalistic clarity.');
    resultantsHi.push('द्वितीयक चौड़ाई (संकुचित अक्षर + खुली अक्षर-दूरी): व्यवस्थित अनुशासन और सचेत एकाग्रता।');
  }
  if (resultantsEn.length === 0) {
    resultantsEn.push('Balanced General & Particular Resultant: Social maturity, objective judgment, and inner organization.');
    resultantsHi.push('संतुलित संयुक्त परिणाम (Resultant): सामाजिक परिपक्वता, निष्पक्ष निर्णय और आंतरिक व्यवस्था।');
  }

  const writingPosition = input.writingPosition ?? 'seated_desk';
  const writingInstrument = input.writingInstrument ?? 'ballpoint';

  const postureNoteEn =
    writingPosition === 'seated_desk'
      ? 'Seated Desk Posture: Standard reference baseline; letter size, spacing, fluency, and pen pressure reflect natural baseline habits.'
      : 'Non-Standard Posture (Standing / Lying / Lap — Kumari et al. 2024): Empirical forensic studies show body posture has minimal effect on slant or baseline alignment, but significantly alters letter size, spacing, fluency, and pen pressure. Treat those 4 traits as posture-influenced.';
  const postureNoteHi =
    writingPosition === 'seated_desk'
      ? 'सामान्य मेज़-कुर्सी मुद्रा: अक्षर आकार, दूरी, प्रवाह और दबाव सामान्य मानक के अनुरूप हैं।'
      : 'असामान्य लेखन मुद्रा (खड़े होकर / लेटकर / गोद में — Kumari et al. 2024): शोध के अनुसार लेखन मुद्रा से झुकाव (Slant) व आधार-रेखा अधिक नहीं बदलती, किंतु अक्षर आकार, दूरी, प्रवाह और पेन दबाव पर सीधा प्रभाव पड़ता है।';

  const instrumentNoteEn =
    writingInstrument === 'marker_felt'
      ? 'Marker / Felt-Tip Pen: Simplifies pictorial details and masks subtle pen-pressure depth (Mayther / Regula Forensics).'
      : writingInstrument === 'fountain_nib'
        ? 'Fountain / Nib Pen: Highlights upstroke vs. downstroke shading and rhythm fluidity.'
        : writingInstrument === 'gel_roller'
          ? 'Gel / Rollerball Pen: Smooth ink flow reduces friction and may lighten apparent pressure.'
          : 'Ballpoint Pen: Preserves true neuromuscular pressure indentations and stroke transitions.';
  const instrumentNoteHi =
    writingInstrument === 'marker_felt'
      ? 'मार्कर / फेल्ट-टिप पेन: सूक्ष्म दबाव और आकृतिगत बारीकियाँ छिप सकती हैं।'
      : writingInstrument === 'fountain_nib'
        ? 'फाउंटेन / निब पेन: ऊपर व नीचे के स्ट्रोक्स में दबाव का अंतर स्पष्ट दिखता है।'
        : writingInstrument === 'gel_roller'
          ? 'जेल / रोलर पेन: सहज स्याही प्रवाह के कारण दबाव वास्तविक से हल्का प्रतीत हो सकता है।'
          : 'बॉलपॉइंट पेन: वास्तविक पेन दबाव और स्ट्रोक्स की स्पष्ट पहचान देता है।';

  const movementType = input.movementType ?? 'forearm_smooth';
  const tallShortRatio = input.tallShortRatio ?? 'normal_copybook';
  const movementMap: Record<MovementType, { en: string; hi: string }> = {
    forearm_smooth: {
      en: 'Forearm/Elbow Movement: Smooth, rapid execution with clear-cut strokes and lateral freedom.',
      hi: 'कोहनी/अग्रबाहु गति (Forearm): सहज, तीव्र और स्पष्ट स्ट्रोक्स।',
    },
    wrist_inclined: {
      en: 'Wrist Movement: Inclined, agile strokes with compact spacing.',
      hi: 'कलाई गति (Wrist): झुके हुए, तेज और संक्षिप्त अक्षर।',
    },
    finger_restricted: {
      en: 'Finger Movement: Vertical, tight motion with frequent stops/re-adjustments.',
      hi: 'उँगली गति (Finger): सीधी व सीमित गति जिसमें बीच-बीच में ठहराव दिखता है।',
    },
    shoulder_broad: {
      en: 'Full-Arm/Shoulder Movement: Broad, detached strokes suited to wide surfaces.',
      hi: 'कंधे की पूर्ण गति: बड़े व खुले स्ट्रोक्स।',
    },
  };
  const ratioMap: Record<TallShortRatioType, { en: string; hi: string }> = {
    normal_copybook: {
      en: 'Normal Tall-to-Short Ratio: Balanced proportion between middle-zone and loop letters.',
      hi: 'संतुलित लंबाई अनुपात (Ratio): मध्य व ऊपरी-निचले अक्षरों में सामान्य संतुलन।',
    },
    high_tall_ratio: {
      en: 'High Tall-to-Short Ratio: Extended loops/stems reflect ambitious reach (stable personal habit).',
      hi: 'उच्च लंबाई अनुपात: ऊँचे लूप्स व बड़े लक्ष्य (स्थिर व्यक्तिगत अभ्यास)।',
    },
    low_compact_ratio: {
      en: 'Low/Compact Ratio: Short extensions keep focus grounded in practical everyday reality.',
      hi: 'संकुचित अनुपात: व्यावहारिक व यथार्थवादी दृष्टिकोण।',
    },
  };

  return {
    archetypeEn: `${slantMap[input.slant].gaugeEn.split('—')[0].trim()} · ${input.connectingStrokes.replace(/_/g, ' ')}`,
    archetypeHi: `${slantMap[input.slant].gaugeHi.split('—')[0].trim()}`,
    emotionalGaugeEn: sl.gaugeEn,
    emotionalGaugeHi: sl.gaugeHi,
    domains,
    letterInsightsEn,
    letterInsightsHi,
    signatureVerdictEn: `${sg.en}${extrasNotesEn.length ? ' ' + extrasNotesEn.join(' ') : ''}`,
    signatureVerdictHi: `${sg.hi}${extrasNotesHi.length ? ' ' + extrasNotesHi.join(' ') : ''}`,
    graphotherapyPlan,
    threeSections: {
      generalSignsEn: `${slantDimensionEn} ${lineSpaceEn} ${speedTextEn} Width: ${letterWidth}.`,
      generalSignsHi: `${slantDimensionHi} ${lineSpaceHi} ${speedTextHi} अक्षर चौड़ाई: ${letterWidth}।`,
      particularSignsEn: `${wordEndMap[wordEnding].en} ${letterInsightsEn.slice(0, 2).join(' ')}`.trim(),
      particularSignsHi: `${wordEndMap[wordEnding].hi} ${letterInsightsHi.slice(0, 2).join(' ')}`.trim(),
      resultantsEn,
      resultantsHi,
    },
    forensicContext: {
      postureAndToolNoteEn: `${postureNoteEn} ${instrumentNoteEn}`,
      postureAndToolNoteHi: `${postureNoteHi} ${instrumentNoteHi}`,
      classVsIndividualEn: `Class Features (shared script/copybook baseline: ${input.size} size, ${input.slant.replace(/_/g, ' ')}) vs. Individual Habits (${input.letterTraits.length} specific letter formations + ${input.connectingStrokes.replace(/_/g, ' ')} connections) assessed under F–V–C–R (Features, Variation, Comparability, Reasoning).`,
      classVsIndividualHi: `सामान्य वर्ग लक्षण (Class Features: आकार व झुकाव) बनाम व्यक्तिगत अभ्यास (Individual Habits: ${input.letterTraits.length} अक्षर-संरचना व जोड़) का F–V–C–R नियम से मूल्यांकन।`,
      movementAnd5SEn: `${movementMap[movementType].en} 5S Profile: Speed (${writingSpeed.replace(/_/g, ' ')}), Slant (${input.slant.replace(/_/g, ' ')}), Shading/Pressure (${input.pressure.replace(/_/g, ' ')}), Spacing (${input.spacing.replace(/_/g, ' ')}). ${ratioMap[tallShortRatio].en}`,
      movementAnd5SHi: `${movementMap[movementType].hi} 5S प्रोफ़ाइल: गति, झुकाव, दबाव व दूरी का समन्वित विश्लेषण। ${ratioMap[tallShortRatio].hi}`,
      penLiftAndSegmentationEn: (() => {
        const pl = input.penLiftsQuality ?? 'natural_fluent';
        if (pl === 'frequent_lifts_hesitation') {
          return 'Frequent Mid-Word Pen Lifts & Hesitation: Interrupted word segmentation (Frits Cohen) — may indicate careful pacing, unfamiliar script, or motor fatigue.';
        }
        if (pl === 'patching_retouching') {
          return 'Patching / Retouching & Blunt Starts/Stops: Visible stroke corrections warrant careful original-document inspection for possible simulation or deliberate overwriting (ASB 011 / 070).';
        }
        if (pl === 'tremor_slow_drawn') {
          return 'Slow / Wavy / Tremulous Line Quality: Drawn or shaky execution can reflect physical tremor, awkward writing surface, or traced copying rather than fluent rhythmic writing.';
        }
        return 'Fluent Segmentation & Natural Pen Lifts: Smooth rhythm with natural pen lifts between words/syllables (good line quality).';
      })(),
      penLiftAndSegmentationHi: (() => {
        const pl = input.penLiftsQuality ?? 'natural_fluent';
        if (pl === 'frequent_lifts_hesitation') {
          return 'शब्दों के बीच बार-बार पेन उठाना व ठहराव: खंडित गति (Segmentation) — सतर्क लेखन, अपरिचित भाषा या थकान का संकेत।';
        }
        if (pl === 'patching_retouching') {
          return 'पैचिंग / ओवरराइटिंग व अचानक ठहराव: अक्षरों पर दोबारा कलम चलाना — मूल दस्तावेज़ पर नकल या संशोधन की जाँच आवश्यक।';
        }
        if (pl === 'tremor_slow_drawn') {
          return 'धीमी / लहराती / कंपनयुक्त रेखा: शारीरिक कंपन, असमतल सतह या ट्रेसिंग (नकल) के कारण धीमा प्रवाह।';
        }
        return 'सहज सेगमेंटेशन व प्राकृतिक पेन-लिफ्ट: शब्दों के बीच स्वाभाविक प्रवाह व उत्तम लाइन क्वालिटी।';
      })(),
      umbrellaLanesEn: 'Three Scientific Branches (Cohen / Martin — ANSI/ASB 011 & 070): (1) Script-Psychology (personality & Graphotherapy), (2) Forensic Document Comparison (authorship, simulation & tracing), (3) Brain-to-Script Research (motor fluency & stress indicators).',
      umbrellaLanesHi: 'हस्तलेखन विज्ञान की ३ शाखाएँ (Cohen / Martin): (१) स्क्रिप्ट-मनोविज्ञान व ग्राफोथेरेपी, (२) फोरेंसिक दस्तावेज़ तुलना (हस्ताक्षर प्रामाणिकता व नकल-पहचान), (३) मस्तिष्क-से-लेखन (मोटर प्रवाह व मानसिक तनाव)।',
      reproductionNoticeEn: 'Original vs. Photo Limitation: Digital photos/scans capture geometry and proportions, whereas physical paper indentation, ink luminescence, and microscopic stroke sequence require inspecting the original document.',
      reproductionNoticeHi: 'मूल कागज़ बनाम फोटो सीमा: कैमरा फोटो आकार व झुकाव मापता है, जबकि कागज़ पर भौतिक दबाव-निशान (indentation) व स्याही-क्रम केवल मूल दस्तावेज़ से जाँचे जा सकते हैं।',
      lineQualityCaveatEn: 'ACE-V & ASB 070:2022 Principle: Natural variation exists across repetitions; tremor, slowness, or pen lifts reflect motor/environmental factors and are never standalone proof of forgery or medical diagnosis.',
      lineQualityCaveatHi: 'ACE-V व ASB 070 सिद्धांत: प्रत्येक व्यक्ति की लिखावट में स्वाभाविक भिन्नता होती है; कंपन या धीमी गति अकेले किसी रोग या जालसाज़ी का प्रमाण नहीं होती।',
    },
  };
}

export function computeKundaliGraphologySync(
  chart: ChartData,
  input: GraphologyInput,
): KundaliGraphologySyncItem[] {
  const getRatio = (planet: string) => {
    const sb = chart.shadbala?.find((s) => s.planet === planet);
    return sb ? Number(sb.ratio.toFixed(2)) : 1.0;
  };

  const pairs = [
    {
      planet: 'Mercury',
      planetHi: 'बुध (लेखन व बुद्धि)',
      linkEn: `Writing Size (${input.size}) & Connectors (${input.connectingStrokes.replace(/_/g, ' ')})`,
      linkHi: `लेखन आकार (${input.size}) व अक्षर-जोड़`,
      graphStrong: input.size === 'small' || input.size === 'medium' || input.letterTraits.includes('close_i_dots'),
    },
    {
      planet: 'Sun',
      planetHi: 'सूर्य (आत्मबल व नेतृत्व)',
      linkEn: `Signature (${input.signatureStyle.replace(/_/g, ' ')}) & t-bar height`,
      linkHi: `हस्ताक्षर व t-बार की ऊँचाई`,
      graphStrong: input.letterTraits.includes('high_t_bar') || input.signatureStyle === 'larger_than_writing' || input.signatureExtras.includes('underscored'),
    },
    {
      planet: 'Moon',
      planetHi: 'चंद्र (भावना व लय)',
      linkEn: `Baseline (${input.baseline.replace(/_/g, ' ')}) & Slant (${input.slant.replace(/_/g, ' ')})`,
      linkHi: `आधार-रेखा व झुकाव (Slant)`,
      graphStrong: input.baseline === 'straight_stable' || input.baseline === 'ascending_optimistic',
    },
    {
      planet: 'Mars',
      planetHi: 'मंगल (दबाव व संकल्प)',
      linkEn: `Pen Pressure (${input.pressure}) & Lower Zone`,
      linkHi: `पेन दबाव व निचला क्षेत्र`,
      graphStrong: input.pressure === 'heavy' || input.pressure === 'medium_healthy',
    },
    {
      planet: 'Saturn',
      planetHi: 'शनि (व्यवस्था व अनुशासन)',
      linkEn: `Margins (${input.margin.replace(/_/g, ' ')}) & Spacing`,
      linkHi: `हाशिया व शब्द-दूरी`,
      graphStrong: input.margin === 'balanced_all_around' || input.spacing === 'balanced',
    },
  ];

  return pairs.map((p) => {
    const ratio = getRatio(p.planet);
    const kundaliStrong = ratio >= 1.0;
    const statusEn =
      kundaliStrong && p.graphStrong
        ? 'Amplified (Kundali + Handwriting Aligned)'
        : !kundaliStrong && p.graphStrong
          ? 'Graphotherapy Active (Upgrading Habit)'
          : kundaliStrong && !p.graphStrong
            ? 'Latent Potential — Apply Graphotherapy'
            : 'Needs Structured Practice';
    const statusHi =
      kundaliStrong && p.graphStrong
        ? 'अति बली (कुंडली + लिखावट दोनों श्रेष्ठ)'
        : !kundaliStrong && p.graphStrong
          ? 'लेखन अभ्यास से ग्रह-बल जाग्रत'
          : kundaliStrong && !p.graphStrong
            ? 'सुप्त कुंडली बल — ग्राफोथेरेपी लाभकारी'
            : 'नियमित लेखन अभ्यास आवश्यक';

    return {
      planet: p.planet,
      planetHi: p.planetHi,
      shadbalaRatio: ratio,
      graphologyLinkEn: p.linkEn,
      graphologyLinkHi: p.linkHi,
      statusEn,
      statusHi,
    };
  });
}
