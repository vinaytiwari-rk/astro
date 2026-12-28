/**
 * classicalRemediesCatalog.ts — Verified Tradition-Level Classical Remedial Reference
 *
 * ZERO author names anywhere in exported strings or UI data.
 * Citations strictly use tradition names:
 *   BPHS, Jaimini, Lal Kitab Tradition, Mantra Shastra, Classical Vedic.
 *
 * SAFETY:
 *   - No ingestion of raw herbs, roots, alum, mercury/parad, or gemstone elixirs.
 *   - No medical cure claims. All entries are traditional cultural/spiritual practices.
 */

import { SIGNS } from './constants';
import type { ChartData, NineGrahaId } from './types';

export type SignElement = 'Fire' | 'Earth' | 'Air' | 'Water';

export interface SignElementRemedyMode {
  element: SignElement;
  signs: number[];
  modalityEn: string;
  modalityHi: string;
  detailEn: string;
  detailHi: string;
  sourceTag: 'Classical Vedic';
}

export const SIGN_ELEMENT_REMEDY_MODES: Record<SignElement, SignElementRemedyMode> = {
  Fire: {
    element: 'Fire',
    signs: [0, 4, 8], // Ar, Le, Sg
    modalityEn: 'Yagya / Fast / Discipline',
    modalityHi: 'यज्ञ / उपवास / अनुशासन',
    detailEn: 'Fire-sign placements respond traditionally to light lamps (deep), fasting (vrata), disciplined routine, and selfless fire/service rituals.',
    detailHi: 'अग्नि तत्व राशि स्थित ग्रहों के लिए दीप प्रज्वलन, व्रत-उपवास, अनुशासित दिनचर्या और सेवा परंपरागत रूप से अनुकूल हैं।',
    sourceTag: 'Classical Vedic',
  },
  Earth: {
    element: 'Earth',
    signs: [1, 5, 9], // Ta, Vi, Cp
    modalityEn: 'Yantra / Metal / Dev Darshana',
    modalityHi: 'यंत्र / धातु / देव दर्शन',
    detailEn: 'Earth-sign placements respond traditionally to consecrated Yantra, grounded metal/stone symbols, temple visits, and tangible charity.',
    detailHi: 'पृथ्वी तत्व राशि स्थित ग्रहों के लिए यंत्र, धातु प्रतीक, देव दर्शन और ठोस व्यावहारिक दान अनुकूल माने जाते हैं।',
    sourceTag: 'Classical Vedic',
  },
  Air: {
    element: 'Air',
    signs: [2, 6, 10], // Ge, Li, Aq
    modalityEn: 'Mantra Japa / Katha / Study',
    modalityHi: 'मंत्र जप / कथा / स्वाध्याय',
    detailEn: 'Air-sign placements respond traditionally to focused mantra japa, reading sacred stories (katha), breathwork, and mindful speech.',
    detailHi: 'वायु तत्व राशि स्थित ग्रहों के लिए मंत्र जप, कथा-श्रवण, प्राणायाम/श्वास और संयमित वाणी श्रेष्ठ मानी जाती है।',
    sourceTag: 'Classical Vedic',
  },
  Water: {
    element: 'Water',
    signs: [3, 7, 11], // Cn, Sc, Pi
    modalityEn: 'Charity / Jal Visarjan / Cleansing',
    modalityHi: 'दान / जल अर्घ्य / शुद्धि स्नान',
    detailEn: 'Water-sign placements respond traditionally to compassionate charity (daan), clean water offerings, calm cleansing baths, and emotional steadiness.',
    detailHi: 'जल तत्व राशि स्थित ग्रहों के लिए करुणामय दान, स्वच्छ जल अर्घ्य, शुद्धि स्नान और शांत चित्त अनुकूल हैं।',
    sourceTag: 'Classical Vedic',
  },
};

export function getSignElementRemedyMode(signIndex: number): SignElementRemedyMode {
  const s = ((signIndex % 12) + 12) % 12;
  if (s === 0 || s === 4 || s === 8) return SIGN_ELEMENT_REMEDY_MODES.Fire;
  if (s === 1 || s === 5 || s === 9) return SIGN_ELEMENT_REMEDY_MODES.Earth;
  if (s === 2 || s === 6 || s === 10) return SIGN_ELEMENT_REMEDY_MODES.Air;
  return SIGN_ELEMENT_REMEDY_MODES.Water;
}

export const MANDALA_DURATION_RULE = {
  standardDays: '40–43',
  lalKitabMinDays: 21,
  en: 'Traditional remedies follow a 40–43 consecutive-day Mandala cycle (minimum 21 days in Lal Kitab tradition). If a day is missed involuntarily, resume calmly without guilt.',
  hi: 'पारंपरिक उपाय 40–43 निरंतर दिनों के मंडल चक्र में किए जाते हैं (लाल किताब परंपरा में न्यूनतम 21 दिन)। किसी दिन अनजाने में चूक हो जाए तो शांत मन से आगे जारी रखें।',
} as const;

export interface DeityTraditionEntry {
  planet: NineGrahaId;
  vishnuAvatarEn: string;
  vishnuAvatarHi: string;
  bphsDeityEn: string;
  bphsDeityHi: string;
  jaiminiDeityEn: string;
  jaiminiDeityHi: string;
  lalKitabDeityEn: string;
  lalKitabDeityHi: string;
}

export const DEITY_AVATAR_TABLE: Record<NineGrahaId, DeityTraditionEntry> = {
  Sun: {
    planet: 'Sun',
    vishnuAvatarEn: 'Sri Rama',
    vishnuAvatarHi: 'प्रभु श्रीराम',
    bphsDeityEn: 'Agni / Surya Narayana',
    bphsDeityHi: 'अग्नि देव / सूर्य नारायण',
    jaiminiDeityEn: 'Lord Shiva',
    jaiminiDeityHi: 'भगवान शिव',
    lalKitabDeityEn: 'Lord Vishnu / Surya',
    lalKitabDeityHi: 'भगवान विष्णु / सूर्य देव',
  },
  Moon: {
    planet: 'Moon',
    vishnuAvatarEn: 'Sri Krishna',
    vishnuAvatarHi: 'भगवान श्रीकृष्ण',
    bphsDeityEn: 'Varuna / Jala',
    bphsDeityHi: 'वरुण / जल देव',
    jaiminiDeityEn: 'Goddess Gauri / Parvati',
    jaiminiDeityHi: 'माँ गौरी / पार्वती',
    lalKitabDeityEn: 'Lord Shiva',
    lalKitabDeityHi: 'भगवान शिव',
  },
  Mars: {
    planet: 'Mars',
    vishnuAvatarEn: 'Lord Narasimha',
    vishnuAvatarHi: 'भगवान नृसिंह',
    bphsDeityEn: 'Subrahmanya / Skanda',
    bphsDeityHi: 'कार्तिकेय / स्कंद',
    jaiminiDeityEn: 'Lord Skanda / Hanuman',
    jaiminiDeityHi: 'स्कंद / श्री हनुमान',
    lalKitabDeityEn: 'Sri Hanuman Ji',
    lalKitabDeityHi: 'श्री हनुमान जी',
  },
  Mercury: {
    planet: 'Mercury',
    vishnuAvatarEn: 'Lord Buddha',
    vishnuAvatarHi: 'भगवान बुद्ध',
    bphsDeityEn: 'Lord Vishnu',
    bphsDeityHi: 'भगवान श्रीविष्णु',
    jaiminiDeityEn: 'Lord Vishnu',
    jaiminiDeityHi: 'भगवान श्रीविष्णु',
    lalKitabDeityEn: 'Goddess Durga / Ganesha',
    lalKitabDeityHi: 'माँ दुर्गा / श्री गणेश',
  },
  Jupiter: {
    planet: 'Jupiter',
    vishnuAvatarEn: 'Lord Vamana',
    vishnuAvatarHi: 'भगवान वामन',
    bphsDeityEn: 'Indra / Brihaspati',
    bphsDeityHi: 'इंद्र / बृहस्पति देव',
    jaiminiDeityEn: 'Lord Sambasiva',
    jaiminiDeityHi: 'भगवान साम्बशिव',
    lalKitabDeityEn: 'Lord Brahma / Elders & Guru',
    lalKitabDeityHi: 'ब्रह्मा जी / गुरुजन',
  },
  Venus: {
    planet: 'Venus',
    vishnuAvatarEn: 'Lord Parashurama',
    vishnuAvatarHi: 'भगवान परशुराम',
    bphsDeityEn: 'Indrani / Shachi',
    bphsDeityHi: 'इंद्राणी / शची',
    jaiminiDeityEn: 'Goddess Lakshmi',
    jaiminiDeityHi: 'माँ महालक्ष्मी',
    lalKitabDeityEn: 'Goddess Lakshmi',
    lalKitabDeityHi: 'माँ लक्ष्मी',
  },
  Saturn: {
    planet: 'Saturn',
    vishnuAvatarEn: 'Lord Kurma',
    vishnuAvatarHi: 'भगवान कूर्म',
    bphsDeityEn: 'Brahma / Yama',
    bphsDeityHi: 'ब्रह्मा / यम',
    jaiminiDeityEn: 'Lord Narayana',
    jaiminiDeityHi: 'भगवान नारायण',
    lalKitabDeityEn: 'Lord Kaal Bhairava',
    lalKitabDeityHi: 'भगवान काल भैरव',
  },
  Rahu: {
    planet: 'Rahu',
    vishnuAvatarEn: 'Lord Varaha',
    vishnuAvatarHi: 'भगवान वराह',
    bphsDeityEn: 'Goddess Durga',
    bphsDeityHi: 'माँ दुर्गा',
    jaiminiDeityEn: 'Goddess Durga / Bhadrakali',
    jaiminiDeityHi: 'माँ दुर्गा / भद्रकाली',
    lalKitabDeityEn: 'Goddess Saraswati',
    lalKitabDeityHi: 'माँ सरस्वती',
  },
  Ketu: {
    planet: 'Ketu',
    vishnuAvatarEn: 'Lord Matsya',
    vishnuAvatarHi: 'भगवान मत्स्य',
    bphsDeityEn: 'Chitragupta / Brahma',
    bphsDeityHi: 'चित्रगुप्त / ब्रह्मा',
    jaiminiDeityEn: 'Lord Ganapati',
    jaiminiDeityHi: 'श्री गणपति',
    lalKitabDeityEn: 'Lord Ganesha',
    lalKitabDeityHi: 'श्री गणेश',
  },
};

export interface RudrakshaMapping {
  mukhi: string;
  nameEn: string;
  nameHi: string;
  deityEn: string;
  deityHi: string;
  purposeEn: string;
  purposeHi: string;
}

export const RUDRAKSHA_BY_PLANET: Record<NineGrahaId, RudrakshaMapping> = {
  Sun: {
    mukhi: '1 / 12 Mukhi',
    nameEn: '1 Mukhi or 12 Mukhi Rudraksha',
    nameHi: 'एकमुखी या द्वादशमुखी रुद्राक्ष',
    deityEn: 'Lord Shiva / Surya',
    deityHi: 'भगवान शिव / सूर्य देव',
    purposeEn: 'Focus, leadership clarity, and self-discipline.',
    purposeHi: 'एकाग्रता, नेतृत्व स्पष्टता और आत्म-अनुशासन।',
  },
  Moon: {
    mukhi: '2 Mukhi',
    nameEn: '2 Mukhi Rudraksha',
    nameHi: 'द्विमुखी रुद्राक्ष',
    deityEn: 'Ardhanarishvara',
    deityHi: 'अर्धनारीश्वर',
    purposeEn: 'Emotional balance, inner calm, and relationship harmony.',
    purposeHi: 'भावनात्मक संतुलन, मानसिक शांति और संबंध सामंजस्य।',
  },
  Mars: {
    mukhi: '3 Mukhi',
    nameEn: '3 Mukhi Rudraksha',
    nameHi: 'त्रिमुखी रुद्राक्ष',
    deityEn: 'Agni Deva',
    deityHi: 'अग्नि देव',
    purposeEn: 'Courage, steady energy, and constructive drive.',
    purposeHi: 'साहस, स्थिर ऊर्जा और सकारात्मक कार्यशक्ति।',
  },
  Mercury: {
    mukhi: '4 Mukhi',
    nameEn: '4 Mukhi Rudraksha',
    nameHi: 'चतुर्मुखी रुद्राक्ष',
    deityEn: 'Lord Brahma',
    deityHi: 'भगवान ब्रह्मा',
    purposeEn: 'Learning, clear speech, memory, and analytical work.',
    purposeHi: 'अध्ययन, स्पष्ट वाणी, स्मरण शक्ति और विश्लेषण।',
  },
  Jupiter: {
    mukhi: '5 Mukhi',
    nameEn: '5 Mukhi Rudraksha',
    nameHi: 'पंचमुखी रुद्राक्ष',
    deityEn: 'Kalagni Rudra',
    deityHi: 'कालाग्नि रुद्र',
    purposeEn: 'Wisdom, calm contemplation, and ethical steadiness (safest universal Rudraksha).',
    purposeHi: 'विवेक, शांत चिंतन और नैतिक स्थिरता (सर्वाधिक सौम्य व सार्वभौमिक रुद्राक्ष)।',
  },
  Venus: {
    mukhi: '6 Mukhi',
    nameEn: '6 Mukhi Rudraksha',
    nameHi: 'षण्मुखी रुद्राक्ष',
    deityEn: 'Lord Kartikeya',
    deityHi: 'भगवान कार्तिकेय',
    purposeEn: 'Grace, artistic balance, and restraint in desires.',
    purposeHi: 'सौम्यता, कलात्मक संतुलन और इच्छाओं में संयम।',
  },
  Saturn: {
    mukhi: '7 Mukhi',
    nameEn: '7 Mukhi Rudraksha',
    nameHi: 'सप्तमुखी रुद्राक्ष',
    deityEn: 'Goddess Mahalakshmi / Saptarshi',
    deityHi: 'माँ महालक्ष्मी / सप्तर्षि',
    purposeEn: 'Patience during slow cycles, steady livelihood, and perseverance.',
    purposeHi: 'धीमे समय में धैर्य, स्थायी आजीविका और निरंतर प्रयास।',
  },
  Rahu: {
    mukhi: '8 Mukhi',
    nameEn: '8 Mukhi Rudraksha',
    nameHi: 'अष्टमुखी रुद्राक्ष',
    deityEn: 'Lord Ganesha',
    deityHi: 'श्री गणेश',
    purposeEn: 'Removing mental confusion, grounding, and obstacle resolution.',
    purposeHi: 'भ्रम निवारण, स्थिरता और बाधा समाधान।',
  },
  Ketu: {
    mukhi: '9 Mukhi',
    nameEn: '9 Mukhi Rudraksha',
    nameHi: 'नवमुखी रुद्राक्ष',
    deityEn: 'Goddess Durga (Navadurga)',
    deityHi: 'माँ नवदुर्गा',
    purposeEn: 'Spiritual depth, fearlessness, and calm detachment.',
    purposeHi: 'आध्यात्मिक गहराई, निर्भयता और शांत वैराग्य।',
  },
};

export interface MalaYantraMapping {
  malaEn: string;
  malaHi: string;
  yantraEn: string;
  yantraHi: string;
  traditionalJapaCount: number;
}

export const MALA_YANTRA_BY_PLANET: Record<NineGrahaId, MalaYantraMapping> = {
  Sun: {
    malaEn: 'Red Sandalwood (Rakta Chandan) or Rudraksha',
    malaHi: 'रक्त चंदन अथवा रुद्राक्ष माला',
    yantraEn: 'Surya Yantra (Copper)',
    yantraHi: 'सूर्य यंत्र (तांबा)',
    traditionalJapaCount: 7000,
  },
  Moon: {
    malaEn: 'Pearl (Moti) or Crystal (Sphatik)',
    malaHi: 'मोती अथवा स्फटिक माला',
    yantraEn: 'Chandra Yantra (Silver)',
    yantraHi: 'चंद्र यंत्र (चांदी)',
    traditionalJapaCount: 11000,
  },
  Mars: {
    malaEn: 'Red Coral (Moonga) or Red Sandalwood',
    malaHi: 'मूंगा अथवा रक्त चंदन माला',
    yantraEn: 'Mangal Yantra (Copper)',
    yantraHi: 'मंगल यंत्र (तांबा)',
    traditionalJapaCount: 10000,
  },
  Mercury: {
    malaEn: 'Tulsi or Green Sandalwood / Emerald beads',
    malaHi: 'तुलसी अथवा हरित चंदन माला',
    yantraEn: 'Budh Yantra (Brass / Copper)',
    yantraHi: 'बुध यंत्र (पीतल / तांबा)',
    traditionalJapaCount: 9000,
  },
  Jupiter: {
    malaEn: 'Turmeric (Haldi) or Yellow Sandalwood',
    malaHi: 'हल्दी अथवा पीत चंदन माला',
    yantraEn: 'Guru Yantra (Brass / Gold-plated)',
    yantraHi: 'गुरु यंत्र (पीतल)',
    traditionalJapaCount: 19000,
  },
  Venus: {
    malaEn: 'Crystal (Sphatik) or Kamal Gatta',
    malaHi: 'स्फटिक अथवा कमलगट्टा माला',
    yantraEn: 'Shukra Yantra (Silver)',
    yantraHi: 'शुक्र यंत्र (चांदी)',
    traditionalJapaCount: 16000,
  },
  Saturn: {
    malaEn: 'Rudraksha or Blue/Black Hakik',
    malaHi: 'रुद्राक्ष अथवा काला हकीक माला',
    yantraEn: 'Shani Yantra (Iron / Steel)',
    yantraHi: 'शनि यंत्र (लोहा / स्टील)',
    traditionalJapaCount: 24000,
  },
  Rahu: {
    malaEn: 'Gomedh / Sandalwood / Rudraksha',
    malaHi: 'चंदन अथवा रुद्राक्ष माला',
    yantraEn: 'Rahu Yantra (Mixed metal / Panchdhatu)',
    yantraHi: 'राहु यंत्र (पंचधातु)',
    traditionalJapaCount: 18000,
  },
  Ketu: {
    malaEn: 'Rudraksha or Tulsi / Wood beads',
    malaHi: 'रुद्राक्ष अथवा तुलसी माला',
    yantraEn: 'Ketu Yantra (Mixed metal / Panchdhatu)',
    yantraHi: 'केतु यंत्र (पंचधातु)',
    traditionalJapaCount: 18000,
  },
};

export interface DhatuStoneRootEntry {
  planet: NineGrahaId;
  metalEn: string;
  metalHi: string;
  stoneEn: string;
  stoneHi: string;
  uparatnaEn: string;
  uparatnaHi: string;
  fingerEn: string;
  fingerHi: string;
  rootEn: string;
  rootHi: string;
  threadColorEn: string;
  threadColorHi: string;
}

export const DHATU_STONE_ROOT_BY_PLANET: Record<NineGrahaId, DhatuStoneRootEntry> = {
  Sun: {
    planet: 'Sun',
    metalEn: 'Copper or Gold',
    metalHi: 'तांबा अथवा सोना',
    stoneEn: 'Ruby (Manikya)',
    stoneHi: 'माणिक्य (Ruby)',
    uparatnaEn: 'Red Garnet / Sunstone',
    uparatnaHi: 'लाल गार्नेट / सनस्टोन',
    fingerEn: 'Ring finger (right hand), Sunday morning',
    fingerHi: 'अनामिका (दायाँ हाथ), रविवार प्रातः',
    rootEn: 'Belpatra (Bael) root (external only — never ingest)',
    rootHi: 'बेलपत्र की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Red / Saffron thread',
    threadColorHi: 'लाल / केसरिया धागा',
  },
  Moon: {
    planet: 'Moon',
    metalEn: 'Silver',
    metalHi: 'चांदी',
    stoneEn: 'Natural Pearl (Moti)',
    stoneHi: 'प्राकृतिक मोती (Pearl)',
    uparatnaEn: 'Moonstone (Chandrakant)',
    uparatnaHi: 'मूनस्टोन (चंद्रकांत)',
    fingerEn: 'Little finger (right hand), Monday morning',
    fingerHi: 'कनिष्ठा (दायाँ हाथ), सोमवार प्रातः',
    rootEn: 'Khirni root (external only — never ingest)',
    rootHi: 'खिरनी की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'White thread',
    threadColorHi: 'सफ़ेद धागा',
  },
  Mars: {
    planet: 'Mars',
    metalEn: 'Copper or Gold',
    metalHi: 'तांबा अथवा सोना',
    stoneEn: 'Red Coral (Moonga)',
    stoneHi: 'लाल मूंगा (Coral)',
    uparatnaEn: 'Carnelian / Red Jasper',
    uparatnaHi: 'कार्नेलियन / लाल जैस्पर',
    fingerEn: 'Ring finger (right hand), Tuesday morning',
    fingerHi: 'अनामिका (दायाँ हाथ), मंगलवार प्रातः',
    rootEn: 'Anantmool root (external only — never ingest)',
    rootHi: 'अनंतमूल की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Red thread',
    threadColorHi: 'लाल धागा',
  },
  Mercury: {
    planet: 'Mercury',
    metalEn: 'Gold, Silver, or Brass',
    metalHi: 'सोना, चांदी अथवा पीतल',
    stoneEn: 'Emerald (Panna)',
    stoneHi: 'पन्ना (Emerald)',
    uparatnaEn: 'Peridot / Green Onyx',
    uparatnaHi: 'पेरिडॉट / हरा ओनिक्स',
    fingerEn: 'Little finger (right hand), Wednesday morning',
    fingerHi: 'कनिष्ठा (दायाँ हाथ), बुधवार प्रातः',
    rootEn: 'Vidhara root (external only — never ingest)',
    rootHi: 'विधारा की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Green thread',
    threadColorHi: 'हरा धागा',
  },
  Jupiter: {
    planet: 'Jupiter',
    metalEn: 'Gold or Brass',
    metalHi: 'सोना अथवा पीतल',
    stoneEn: 'Yellow Sapphire (Pukhraj)',
    stoneHi: 'पुखराज (Yellow Sapphire)',
    uparatnaEn: 'Citrine / Yellow Topaz',
    uparatnaHi: 'सुनहला (सिट्रीन) / पुखराज उपरत्न',
    fingerEn: 'Index finger (right hand), Thursday morning',
    fingerHi: 'तर्जनी (दायाँ हाथ), गुरुवार प्रातः',
    rootEn: 'Banana root / Bharangi (external only — never ingest)',
    rootHi: 'केले की जड़ / भारंगी (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Yellow thread',
    threadColorHi: 'पीला धागा',
  },
  Venus: {
    planet: 'Venus',
    metalEn: 'Silver or Platinum',
    metalHi: 'चांदी अथवा प्लैटिनम',
    stoneEn: 'Diamond (Heera) or White Opal',
    stoneHi: 'हीरा अथवा श्वेत ओपल',
    uparatnaEn: 'White Zircon / Clear Quartz',
    uparatnaHi: 'सफ़ेद ज़िरकॉन / स्फटिक',
    fingerEn: 'Middle or ring finger / thumb (silver), Friday',
    fingerHi: 'मध्यमा/अनामिका या अंगूठा (चांदी), शुक्रवार',
    rootEn: 'Sarponkha / Arandi root (external only — never ingest)',
    rootHi: 'सरपोंखा / अरंडी की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'White thread',
    threadColorHi: 'सफ़ेद धागा',
  },
  Saturn: {
    planet: 'Saturn',
    metalEn: 'Iron (horse-shoe ring) or Silver',
    metalHi: 'लोहा (घोड़े की नाल) अथवा चांदी',
    stoneEn: 'Blue Sapphire (Neelam — 3-day trial first)',
    stoneHi: 'नीलम (3-दिन परीक्षण आवश्यक)',
    uparatnaEn: 'Amethyst / Iolite (Neeli)',
    uparatnaHi: 'जमुनिया (एमेथिस्ट) / नीली',
    fingerEn: 'Middle finger (right hand), Saturday evening',
    fingerHi: 'मध्यमा (दायाँ हाथ), शनिवार संध्या',
    rootEn: 'Shami / Bichchha root (external only — never ingest)',
    rootHi: 'शमी की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Black / Dark Blue thread',
    threadColorHi: 'काला / गहरा नीला धागा',
  },
  Rahu: {
    planet: 'Rahu',
    metalEn: 'Silver or Mixed Metal (Panchdhatu)',
    metalHi: 'चांदी अथवा पंचधातु',
    stoneEn: 'Hessonite (Gomedh — only after careful check)',
    stoneHi: 'गोमेद (सावधानीपूर्वक परीक्षण के बाद ही)',
    uparatnaEn: 'Orange Zircon / Agate',
    uparatnaHi: 'नारंगी ज़िरकॉन / हकीक',
    fingerEn: 'Middle finger, Saturday evening',
    fingerHi: 'मध्यमा, शनिवार संध्या',
    rootEn: 'White sandalwood piece (external only — never ingest)',
    rootHi: 'श्वेत चंदन का टुकड़ा (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Blue / Slate grey thread',
    threadColorHi: 'नीला / स्लेटी धागा',
  },
  Ketu: {
    planet: 'Ketu',
    metalEn: 'Silver or Mixed Metal (Panchdhatu)',
    metalHi: 'चांदी अथवा पंचधातु',
    stoneEn: 'Cat’s Eye (Lehsunia — only after careful check)',
    stoneHi: 'लहसुनिया (सावधानीपूर्वक परीक्षण के बाद ही)',
    uparatnaEn: 'Tiger’s Eye / Smoky Quartz',
    uparatnaHi: 'टाइगर आई / स्मोकी क्वार्ट्ज़',
    fingerEn: 'Middle or little finger, Tuesday/Thursday',
    fingerHi: 'मध्यमा या कनिष्ठा, मंगलवार/गुरुवार',
    rootEn: 'Ashwagandha root piece (external only — never ingest)',
    rootHi: 'अश्वगंधा की जड़ (केवल बाहरी धारण — सेवन न करें)',
    threadColorEn: 'Sky blue / earthy brown thread',
    threadColorHi: 'आसमानी / भूरा धागा',
  },
};

export interface PlanetaryVrataGuide {
  planet: NineGrahaId;
  dayEn: string;
  dayHi: string;
  fastCountEn: string;
  fastCountHi: string;
  charityItemsEn: string;
  charityItemsHi: string;
}

export const PLANETARY_VRATA_GUIDE: Record<NineGrahaId, PlanetaryVrataGuide> = {
  Sun: {
    planet: 'Sun',
    dayEn: 'Sunday (Shukla Paksha)',
    dayHi: 'रविवार (शुक्ल पक्ष)',
    fastCountEn: '12 to 30 Sundays',
    fastCountHi: '12 से 30 रविवार',
    charityItemsEn: 'Wheat, jaggery, copper, saffron-colored cloth',
    charityItemsHi: 'गेहूँ, गुड़, तांबा, केसरिया वस्त्र',
  },
  Moon: {
    planet: 'Moon',
    dayEn: 'Monday (Shukla Paksha)',
    dayHi: 'सोमवार (शुक्ल पक्ष)',
    fastCountEn: '10 to 54 Mondays',
    fastCountHi: '10 से 54 सोमवार',
    charityItemsEn: 'Rice, milk, curd, clean drinking water, white cloth',
    charityItemsHi: 'चावल, दूध, दही, स्वच्छ जल, श्वेत वस्त्र',
  },
  Mars: {
    planet: 'Mars',
    dayEn: 'Tuesday',
    dayHi: 'मंगलवार',
    fastCountEn: '21 or 45 Tuesdays',
    fastCountHi: '21 या 45 मंगलवार',
    charityItemsEn: 'Red lentils (masoor), jaggery, red cloth',
    charityItemsHi: 'मसूर दाल, गुड़, लाल वस्त्र',
  },
  Mercury: {
    planet: 'Mercury',
    dayEn: 'Wednesday',
    dayHi: 'बुधवार',
    fastCountEn: '21 or 45 Wednesdays',
    fastCountHi: '21 या 45 बुधवार',
    charityItemsEn: 'Whole green moong, stationery, books, green fodder',
    charityItemsHi: 'साबुत हरी मूंग, कॉपी-पेन, पुस्तकें, हरा चारा',
  },
  Jupiter: {
    planet: 'Jupiter',
    dayEn: 'Thursday (Shukla Paksha)',
    dayHi: 'गुरुवार (शुक्ल पक्ष)',
    fastCountEn: '16 Thursdays',
    fastCountHi: '16 गुरुवार',
    charityItemsEn: 'Chana dal, turmeric, bananas, educational support',
    charityItemsHi: 'चना दाल, हल्दी, केले, शिक्षण सहायता',
  },
  Venus: {
    planet: 'Venus',
    dayEn: 'Friday (Shukla Paksha)',
    dayHi: 'शुक्रवार (शुक्ल पक्ष)',
    fastCountEn: '21 or 31 Fridays',
    fastCountHi: '21 या 31 शुक्रवार',
    charityItemsEn: 'Rice, curd, white sweets, clean clothing',
    charityItemsHi: 'चावल, दही, श्वेत मिठाई, स्वच्छ वस्त्र',
  },
  Saturn: {
    planet: 'Saturn',
    dayEn: 'Saturday',
    dayHi: 'शनिवार',
    fastCountEn: '19, 33, or 51 Saturdays',
    fastCountHi: '19, 33 या 51 शनिवार',
    charityItemsEn: 'Black sesame, mustard oil, black urad, meals to laborers',
    charityItemsHi: 'काले तिल, सरसों तेल, काली उड़द, श्रमिकों को भोजन',
  },
  Rahu: {
    planet: 'Rahu',
    dayEn: 'Saturday',
    dayHi: 'शनिवार',
    fastCountEn: '18 Saturdays',
    fastCountHi: '18 शनिवार',
    charityItemsEn: 'Dark blankets, grains, food to stray animals',
    charityItemsHi: 'गहरे रंग का कंबल, अनाज, श्वान/पशु भोजन',
  },
  Ketu: {
    planet: 'Ketu',
    dayEn: 'Thursday or Tuesday',
    dayHi: 'गुरुवार या मंगलवार',
    fastCountEn: '18 observances',
    fastCountHi: '18 बार',
    charityItemsEn: 'Warm blankets, sesame, meals to needy families',
    charityItemsHi: 'कंबल, तिल, जरूरतमंदों को भोजन',
  },
};

export const GEMSTONE_COMPATIBILITY_RULES = {
  groupA: {
    labelEn: 'Group A (Deva / Friendly Set)',
    labelHi: 'समूह A (देव वर्ग)',
    stonesEn: 'Ruby (Sun), Pearl (Moon), Red Coral (Mars), Yellow Sapphire (Jupiter)',
    stonesHi: 'माणिक्य (सूर्य), मोती (चंद्र), मूंगा (मंगल), पुखराज (गुरु)',
  },
  groupB: {
    labelEn: 'Group B (Shani / Asura Set)',
    labelHi: 'समूह B (शनि वर्ग)',
    stonesEn: 'Blue Sapphire (Saturn), Hessonite / Gomedh (Rahu), Cat’s Eye (Ketu)',
    stonesHi: 'नीलम (शनि), गोमेद (राहु), लहसुनिया (केतु)',
  },
  noteEn: 'Traditional rule: Avoid pairing Group A and Group B stones blindly on the same hand without checking Lagna lordship and Dasha. Test Blue Sapphire gently for 3 days before permanent mounting. Review natural stones roughly every 3 years (Diamond exempt).',
  noteHi: 'पारंपरिक नियम: बिना लग्नेश व दशा परीक्षण के समूह A और समूह B के रत्न एक साथ धारण न करें। नीलम को स्थायी रूप से पहनने से पूर्व 3 दिन का साधारण परीक्षण रखें। प्राकृतिक रत्नों की लगभग हर 3 वर्ष में समीक्षा करें (हीरा अपवाद)।',
} as const;

export interface SixFactorAfflictionResult {
  isCombustStrict: boolean;
  inDusthanaUnaspected: boolean;
  debilitatedNoCancel: boolean;
  conjunctMaleficUnaspected: boolean;
  conjunctDusthanaLordUnaspected: boolean;
  exaltedAndRetrograde: boolean;
  afflictionCount: number;
  summaryEn: string[];
  summaryHi: string[];
}

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function hasParashariAspect(fromPlanetId: NineGrahaId, fromSign: number, targetSign: number): boolean {
  const diff = houseBetween(fromSign, targetSign);
  if (diff === 7) return true;
  if (fromPlanetId === 'Jupiter' && (diff === 5 || diff === 9)) return true;
  if (fromPlanetId === 'Mars' && (diff === 4 || diff === 8)) return true;
  if (fromPlanetId === 'Saturn' && (diff === 3 || diff === 10)) return true;
  if ((fromPlanetId === 'Rahu' || fromPlanetId === 'Ketu') && (diff === 5 || diff === 9)) return true;
  return false;
}

/**
 * Evaluates the classical 6-factor planetary affliction checklist.
 * Strictly deterministic from chart geometry — zero guesswork.
 */
export function evaluateSixFactorAffliction(
  chart: ChartData,
  planetId: NineGrahaId,
): SixFactorAfflictionResult {
  const pos = chart.planets.find((p) => p.id === planetId);
  if (!pos) {
    return {
      isCombustStrict: false,
      inDusthanaUnaspected: false,
      debilitatedNoCancel: false,
      conjunctMaleficUnaspected: false,
      conjunctDusthanaLordUnaspected: false,
      exaltedAndRetrograde: false,
      afflictionCount: 0,
      summaryEn: [],
      summaryHi: [],
    };
  }

  const lagnaSign = chart.ascendant.signIndex;
  const sun = chart.planets.find((p) => p.id === 'Sun');
  const natalHouse = houseBetween(lagnaSign, pos.signIndex);

  const naturalBenefics = new Set<NineGrahaId>(['Jupiter', 'Venus', 'Mercury', 'Moon']);
  const naturalMalefics = new Set<NineGrahaId>(['Saturn', 'Mars', 'Rahu', 'Ketu']);

  const dusthanaLords = new Set<NineGrahaId>([
    SIGNS[mod12(lagnaSign + 5)].lord,
    SIGNS[mod12(lagnaSign + 7)].lord,
    SIGNS[mod12(lagnaSign + 11)].lord,
  ]);

  const hasBeneficAspect = chart.planets.some(
    (other) =>
      other.id !== planetId &&
      naturalBenefics.has(other.id as NineGrahaId) &&
      (other.signIndex === pos.signIndex ||
        hasParashariAspect(other.id as NineGrahaId, other.signIndex, pos.signIndex)),
  );

  // 1. Strict Combustion (within 3° of Sun, or flagged combust)
  let angularDiffSun = 180;
  if (sun && planetId !== 'Sun' && planetId !== 'Rahu' && planetId !== 'Ketu') {
    const raw = Math.abs(pos.longitude - sun.longitude) % 360;
    angularDiffSun = raw > 180 ? 360 - raw : raw;
  }
  const isCombustStrict = Boolean(pos.isCombust) || (planetId !== 'Sun' && planetId !== 'Rahu' && planetId !== 'Ketu' && angularDiffSun <= 3);

  // 2. Placed in H6/H8/H12 without benefic aspect
  const inDusthanaUnaspected = [6, 8, 12].includes(natalHouse) && !hasBeneficAspect;

  // 3. Debilitated without basic cancellation (Neecha lord in Kendra from Lagna or Moon, or exalted)
  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? lagnaSign;
  const debilSignLord = SIGNS[pos.signIndex].lord;
  const debilLordPos = chart.planets.find((p) => p.id === debilSignLord);
  const basicCancel =
    Boolean(debilLordPos) &&
    ([1, 4, 7, 10].includes(houseBetween(lagnaSign, debilLordPos!.signIndex)) ||
      [1, 4, 7, 10].includes(houseBetween(moonSign, debilLordPos!.signIndex)) ||
      debilLordPos!.dignity === 'Exalted');
  const debilitatedNoCancel = pos.dignity === 'Debilitated' && !basicCancel;

  // 4. Conjoined natural malefic without benefic aspect
  const conjunctMaleficUnaspected =
    chart.planets.some(
      (other) =>
        other.id !== planetId &&
        other.signIndex === pos.signIndex &&
        naturalMalefics.has(other.id as NineGrahaId),
    ) && !hasBeneficAspect;

  // 5. Conjoined 6/8/12 lord without benefic aspect
  const conjunctDusthanaLordUnaspected =
    chart.planets.some(
      (other) =>
        other.id !== planetId &&
        other.signIndex === pos.signIndex &&
        dusthanaLords.has(other.id as NineGrahaId),
    ) && !hasBeneficAspect;

  // 6. Exalted & retrograde
  const exaltedAndRetrograde = pos.dignity === 'Exalted' && Boolean(pos.isRetrograde);

  const summaryEn: string[] = [];
  const summaryHi: string[] = [];

  if (isCombustStrict) {
    summaryEn.push(angularDiffSun <= 3 ? `Combust within ${angularDiffSun.toFixed(1)}° of Sun` : 'Combust near Sun');
    summaryHi.push(angularDiffSun <= 3 ? `सूर्य से ${angularDiffSun.toFixed(1)}° के भीतर अस्त` : 'सूर्य से अस्त');
  }
  if (inDusthanaUnaspected) {
    summaryEn.push(`In Dusthana H${natalHouse} without benefic aspect`);
    summaryHi.push(`शुभ दृष्टि रहित दुःस्थान भाव ${natalHouse} में स्थित`);
  }
  if (debilitatedNoCancel) {
    summaryEn.push('Debilitated without basic cancellation');
    summaryHi.push('नीच भंग के बिना नीच राशिगत');
  }
  if (conjunctMaleficUnaspected) {
    summaryEn.push('Conjoined malefic without benefic aspect');
    summaryHi.push('शुभ दृष्टि रहित क्रूर ग्रह युति');
  }
  if (conjunctDusthanaLordUnaspected) {
    summaryEn.push('Conjoined 6/8/12 lord without benefic aspect');
    summaryHi.push('शुभ दृष्टि रहित 6/8/12 भावेश युति');
  }
  if (exaltedAndRetrograde) {
    summaryEn.push('Exalted & retrograde (mixed intensity)');
    summaryHi.push('उच्च एवं वक्री (मिश्रित तीव्रता)');
  }

  return {
    isCombustStrict,
    inDusthanaUnaspected,
    debilitatedNoCancel,
    conjunctMaleficUnaspected,
    conjunctDusthanaLordUnaspected,
    exaltedAndRetrograde,
    afflictionCount: summaryEn.length,
    summaryEn,
    summaryHi,
  };
}

export interface NoDonateWarning {
  id: string;
  triggerLabelEn: string;
  triggerLabelHi: string;
  warningEn: string;
  warningHi: string;
  sourceTag: 'Lal Kitab Tradition';
}

/**
 * Dynamically detects chart-specific Lal Kitab "DO NOT DONATE" cautions.
 * Fires strictly from the native's actual D1 placements.
 */
export function evaluateNoDonateWarnings(chart: ChartData): NoDonateWarning[] {
  const lagnaSign = chart.ascendant.signIndex;
  const houseOf = (id: NineGrahaId): number | null => {
    const p = chart.planets.find((pl) => pl.id === id);
    return p ? houseBetween(lagnaSign, p.signIndex) : null;
  };

  const warnings: NoDonateWarning[] = [];
  const moonH = houseOf('Moon');
  const saturnH = houseOf('Saturn');
  const jupiterH = houseOf('Jupiter');
  const sunH = houseOf('Sun');
  const venusH = houseOf('Venus');

  if (moonH === 6) {
    warnings.push({
      id: 'moon-h6',
      triggerLabelEn: 'Moon in H6',
      triggerLabelHi: 'चंद्र भाव 6 में',
      warningEn: 'Traditional caution: Avoid donating milk or clean water to strangers as a remedy, and avoid digging wells or water tanks for charity.',
      warningHi: 'पारंपरिक सावधानी: उपाय स्वरूप दूध या जल का दान तथा सार्वजनिक कुआँ/जल स्थान बनवाने से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (saturnH === 8) {
    warnings.push({
      id: 'saturn-h8',
      triggerLabelEn: 'Saturn in H8',
      triggerLabelHi: 'शनि भाव 8 में',
      warningEn: 'Traditional caution: Avoid building or financing free inns/guest houses (dharamshala) purely as a Saturn remedy.',
      warningHi: 'पारंपरिक सावधानी: शनि उपाय के रूप में धर्मशाला या मुफ्त सराय बनवाने से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (jupiterH === 7) {
    warnings.push({
      id: 'jupiter-h7',
      triggerLabelEn: 'Jupiter in H7',
      triggerLabelHi: 'गुरु भाव 7 में',
      warningEn: 'Traditional caution: Avoid donating new yellow clothes or valuables directly to priests as a routine remedy.',
      warningHi: 'पारंपरिक सावधानी: नियमित उपाय के रूप में पुजारियों को वस्त्र दान करने से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (sunH === 7 || sunH === 8) {
    warnings.push({
      id: `sun-h${sunH}`,
      triggerLabelEn: `Sun in H${sunH}`,
      triggerLabelHi: `सूर्य भाव ${sunH} में`,
      warningEn: 'Traditional caution: Avoid ritual charity strictly at dawn or dusk (prefer daytime hours after sunrise).',
      warningHi: 'पारंपरिक सावधानी: सूर्योदय पूर्व या संध्या समय (उषा/गोधूलि) दान करने से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (saturnH === 1 && jupiterH === 7) {
    warnings.push({
      id: 'saturn-h1-jupiter-h7',
      triggerLabelEn: 'Saturn in H1 + Jupiter in H7',
      triggerLabelHi: 'शनि भाव 1 + गुरु भाव 7',
      warningEn: 'Traditional caution: Avoid donating copper or bronze vessels unnecessarily.',
      warningHi: 'पारंपरिक सावधानी: तांबे या कांसे के बर्तनों के अनावश्यक दान से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (jupiterH === 10 && moonH === 4) {
    warnings.push({
      id: 'jupiter-h10-moon-h4',
      triggerLabelEn: 'Jupiter in H10 + Moon in H4',
      triggerLabelHi: 'गुरु भाव 10 + चंद्र भाव 4',
      warningEn: 'Traditional caution: Avoid leading public temple or hall construction donations as a remedial shortcut.',
      warningHi: 'पारंपरिक सावधानी: उपाय के रूप में सार्वजनिक मंदिर/भवन निर्माण में दान से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (venusH === 9) {
    warnings.push({
      id: 'venus-h9',
      triggerLabelEn: 'Venus in H9',
      triggerLabelHi: 'शुक्र भाव 9 में',
      warningEn: 'Traditional caution: Avoid gifting white sweets, ghee, or cotton carelessly to strangers; keep charity humble and private.',
      warningHi: 'पारंपरिक सावधानी: श्वेत मिठाई, घी या रुई का प्रदर्शनकारी दान न करें; दान सादगी व गोपनीयता से करें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }
  if (moonH === 12) {
    warnings.push({
      id: 'moon-h12',
      triggerLabelEn: 'Moon in H12',
      triggerLabelHi: 'चंद्र भाव 12 में',
      warningEn: 'Traditional caution: Avoid donating milk or water strictly at night.',
      warningHi: 'पारंपरिक सावधानी: रात्रि समय दूध या जल का दान करने से बचें।',
      sourceTag: 'Lal Kitab Tradition',
    });
  }

  return warnings;
}
