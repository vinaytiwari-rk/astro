/**
 * Dynamic Chart-Driven Bilingual Prediction Generator for All 18 Domains
 *
 * Writes fluent, concrete, human-readable astrological readings — NOT word-salad
 * adjective concatenation and NOT raw H4/SAV/Shadbala jargon.
 *
 * Every output is dynamically derived from the native's actual:
 * - Sign elements (Fire / Earth / Air / Water) & modalities
 * - Planet placements, house lordships, dignities, and Shadbala
 * - Divisional chart context & LifeContextProfile flags
 */

import { SIGNS } from '../constants';
import type { BodyPosition } from '../types';
import {
  PLANET_HI,
  SIGN_HI,
  wholeSignHouse,
  type SharedEngineContext,
} from './core';
import type { DomainContextEvaluation } from './lifeContext';
import type { DomainFinding, ProfessionalDomainId, VedicDomainAnalysis } from './types';

// Concrete, natural hobbies mapped dynamically by planet + sign element
const HOBBY_BY_PLANET_ELEM_EN: Record<string, Record<string, string>> = {
  Venus: {
    Fire: 'performing arts, bold visual design, cinema, fashion styling, photography, and live music events',
    Earth: 'cooking, gardening, interior decor, pottery, fine dining, crafting, and collecting timeless objects',
    Air: 'graphic design, songwriting, social hosting, curation, modern art, and creative conversation',
    Water: 'melodic music, poetry, painting, romantic fiction, aesthetics, and calming creative retreats',
  },
  Mars: {
    Fire: 'competitive sports, gym training, trekking, martial arts, adventure travel, and high-energy challenges',
    Earth: 'weightlifting, cycling, carpentry, gardening, mechanical tinkering, and hands-on DIY building',
    Air: 'fast-paced games like badminton/table tennis, debating, drone/tech hobbies, and group fitness',
    Water: 'swimming, water sports, endurance training, cooking with bold spices, and solitary physical focus',
  },
  Mercury: {
    Fire: 'public speaking, stand-up/storytelling, strategy games, blogging, and quick-fire quizzes',
    Earth: 'puzzles, chess, spreadsheet/financial modeling, coding, organizing, and practical reading',
    Air: 'writing, podcasts, languages, debating, social media creation, and tech/gadget exploration',
    Water: 'creative writing, journaling, psychology books, detective fiction, and empathetic storytelling',
  },
  Jupiter: {
    Fire: 'philosophy, motivational reading, cultural travel, mentoring, and exploring big ideas',
    Earth: 'history, economics, heritage architecture, nature walks, and slow purposeful travel',
    Air: 'book clubs, lectures, cross-cultural friendships, comparative religion, and lifelong learning',
    Water: 'mythology, meditation, pilgrimage/sacred travel, devotional music, and quiet reflection',
  },
  Moon: {
    Fire: 'hosting warm gatherings, spontaneous road trips, expressive hobbies, and uplifting stories',
    Earth: 'home cooking, baking, comfort rituals, caring for plants/pets, and quiet nature time',
    Air: 'travel journaling, people-watching, light reading, cafés, and sharing ideas with close friends',
    Water: 'stargazing, coastal walks, photography, music for mood, films, and heartfelt journaling',
  },
};

const HOBBY_BY_PLANET_ELEM_HI: Record<string, Record<string, string>> = {
  Venus: {
    Fire: 'संगीत, फोटोग्राफी, सिनेमा, फैशन, मंच-कला और आकर्षक डिज़ाइन',
    Earth: 'पाक-कला, बागवानी, गृह-सज्जा, हस्तकला और सुंदर वस्तुओं का संग्रह',
    Air: 'ग्राफिक डिज़ाइन, गीत-लेखन, सामाजिक आयोजनों और आधुनिक कला',
    Water: 'मधुर संगीत, कविता, चित्रकला, कथा-साहित्य और सुकून भरे रचनात्मक कार्य',
  },
  Mars: {
    Fire: 'खेलकूद, जिम, ट्रैकिंग, मार्शल आर्ट और साहसिक यात्राएँ',
    Earth: 'व्यायाम, साइक्लिंग, तकनीकी/DIY निर्माण, बागवानी और श्रमसाध्य शौक',
    Air: 'बैडमिंटन/तेज़ खेल, वाद-विवाद, ड्रोन/तकनीक और समूह फिटनेस',
    Water: 'तैराकी, धीरज वाले व्यायाम और एकांत शारीरिक अभ्यास',
  },
  Mercury: {
    Fire: 'भाषण, किस्सागोई, रणनीति खेल, ब्लॉगिंग और क्विज़',
    Earth: 'शतरंज, पहेलियाँ, कोडिंग, वित्त/डेटा विश्लेषण और व्यावहारिक पठन',
    Air: 'लेखन, पॉडकास्ट, नई भाषाएँ, तकनीक व गैजेट्स की खोज',
    Water: 'रचनात्मक लेखन, डायरी-लेखन, मनोविज्ञान की किताबें और रहस्य-कथाएँ',
  },
  Jupiter: {
    Fire: 'दर्शन, प्रेरक पुस्तकें, सांस्कृतिक यात्राएँ और मार्गदर्शन',
    Earth: 'इतिहास, अर्थशास्त्र, प्रकृति-भ्रमण और ऐतिहासिक स्थलों की सैर',
    Air: 'पुस्तक-चर्चा, व्याख्यान, विविध संस्कृतियों से संवाद और आजीवन सीखना',
    Water: 'पौराणिक कथाएँ, ध्यान, तीर्थयात्रा, भजन/आध्यात्मिक संगीत और चिंतन',
  },
  Moon: {
    Fire: 'अपनों के साथ उत्सव, अचानक यात्राएँ और उत्साहवर्धक कहानियाँ',
    Earth: 'खाना बनाना, बेकिंग, पौधों/पालतू पशुओं की देखभाल और प्रकृति के साथ समय',
    Air: 'यात्रा-डायरी, हल्का पठन, मित्रों से संवाद और कैफ़े-भ्रमण',
    Water: 'रात का आकाश देखना, समुद्र/नदी किनारे टहलना, फिल्म और भावनात्मक लेखन',
  },
};

const CAREER_FIELD_EN: Record<string, string> = {
  Sun: 'administration, government service, leadership, management, or policy',
  Moon: 'public service, hospitality, healthcare/caregiving, food, or creative communication',
  Mars: 'engineering, defense, police, construction, real estate, sports, or technical operations',
  Mercury: 'business, software/IT, writing, accounting, teaching, media, or data analytics',
  Jupiter: 'education, law, banking, advisory, research, publishing, or mentoring',
  Venus: 'arts, design, fashion, media, architecture, hospitality, or diplomacy',
  Saturn: 'operations, manufacturing, judiciary, infrastructure, logistics, or structured administration',
  Rahu: 'technology, digital platforms, foreign trade, aviation, or unconventional entrepreneurship',
  Ketu: 'deep research, analytics, coding, healing arts, or specialist advisory work',
};
const CAREER_FIELD_HI: Record<string, string> = {
  Sun: 'प्रशासन, सरकारी सेवा, नेतृत्व, प्रबंधन या नीति-निर्माण',
  Moon: 'जन-सेवा, आतिथ्य, देखभाल, खानपान या रचनात्मक संवाद',
  Mars: 'इंजीनियरिंग, रक्षा, पुलिस, निर्माण, संपत्ति, खेल या तकनीकी कार्य',
  Mercury: 'व्यापार, सॉफ्टवेयर/IT, लेखन, लेखा, शिक्षण, मीडिया या डेटा विश्लेषण',
  Jupiter: 'शिक्षा, कानून, बैंकिंग, परामर्श, शोध या मार्गदर्शन',
  Venus: 'कला, डिज़ाइन, फैशन, मीडिया, वास्तुकला, आतिथ्य या कूटनीति',
  Saturn: 'उद्योग, प्रबंधन, न्यायपालिका, बुनियादी ढाँचा, लॉजिस्टिक्स या स्थायी सेवा',
  Rahu: 'प्रौद्योगिकी, डिजिटल क्षेत्र, विदेशी व्यापार, विमानन या नवाचारी उद्यम',
  Ketu: 'गहन शोध, कोडिंग, विश्लेषण, उपचार सहायता या एकांत विशेषज्ञता',
};

const ELEM_STYLE_EN: Record<string, string> = {
  Fire: 'warm, expressive, direct, and energetic',
  Earth: 'practical, calm, dependable, and grounded',
  Air: 'curious, talkative, open-minded, and thoughtful',
  Water: 'empathetic, intuitive, caring, and deeply feeling',
};
const ELEM_STYLE_HI: Record<string, string> = {
  Fire: 'ऊर्जावान, स्पष्टवादी, जोशीले और पहल करने वाले',
  Earth: 'व्यावहारिक, शांत, भरोसेमंद और स्थिर',
  Air: 'जिज्ञासु, संवाद-कुशल, खुले विचारों वाले और चिंतनशील',
  Water: 'संवेदनशील, सहज, स्नेही और गहरे भावुक',
};

const PLANET_TRAIT_EN: Record<string, string> = {
  Sun: 'proud, principled, and independent',
  Moon: 'gentle, adaptive, and emotionally perceptive',
  Mars: 'bold, candid, and quick to act',
  Mercury: 'clever, observant, and articulate',
  Jupiter: 'kind, ethical, and protective',
  Venus: 'charming, diplomatic, and comfort-loving',
  Saturn: 'serious, disciplined, and duty-focused',
  Rahu: 'ambitious, curious, and unconventional',
  Ketu: 'quiet, reflective, and detached from noise',
};
const PLANET_TRAIT_HI: Record<string, string> = {
  Sun: 'स्वाभिमानी, सिद्धांतवादी और स्वतंत्र',
  Moon: 'सौम्य, अनुकूलनशील और भावुक',
  Mars: 'साहसी, स्पष्टवादी और सक्रिय',
  Mercury: 'बुद्धिमान, सजग और वाक्पटु',
  Jupiter: 'दयालु, नैतिक और मार्गदर्शक',
  Venus: 'आकर्षक, सौम्य और कलाप्रिय',
  Saturn: 'गंभीर, अनुशासित और कर्तव्यनिष्ठ',
  Rahu: 'महत्वाकांक्षी, जिज्ञासु और अलग सोच वाले',
  Ketu: 'शांत, चिंतनशील और अनावश्यक दिखावे से दूर',
};

interface PInfo {
  body: BodyPosition | undefined;
  id: string;
  signName: string;
  signHi: string;
  element: string;
  house: number;
  dignity: string;
  styleEn: string;
  styleHi: string;
  traitEn: string;
  traitHi: string;
  careerEn: string;
  careerHi: string;
  isStrong: boolean;
  isStrained: boolean;
}

function pInfo(ctx: SharedEngineContext, id: string): PInfo {
  const b = ctx.planetMap.get(id);
  const sIdx = b?.signIndex ?? 0;
  const s = SIGNS[sIdx];
  const h = b ? wholeSignHouse(ctx.ascSign, sIdx) : 1;
  const dignity = b?.dignity || 'Neutral';
  const ratio = ctx.shadbalaMap.get(id);
  const isStrong = /Exalted|Own|Moolatrikona/i.test(dignity) || (typeof ratio === 'number' && ratio >= 1.15);
  const isStrained = /Debilitated|Enemy/i.test(dignity) || (typeof ratio === 'number' && ratio < 0.85);
  return {
    body: b,
    id,
    signName: s.name,
    signHi: SIGN_HI[sIdx],
    element: s.element,
    house: h,
    dignity,
    styleEn: ELEM_STYLE_EN[s.element] || 'balanced',
    styleHi: ELEM_STYLE_HI[s.element] || 'संतुलित',
    traitEn: PLANET_TRAIT_EN[id] || 'balanced',
    traitHi: PLANET_TRAIT_HI[id] || 'संतुलित',
    careerEn: CAREER_FIELD_EN[id] || 'diverse roles',
    careerHi: CAREER_FIELD_HI[id] || 'विविध क्षेत्र',
    isStrong,
    isStrained,
  };
}

function mkPred(
  id: string,
  titleEn: string,
  titleHi: string,
  findingEn: string,
  findingHi: string,
  whyEn: string,
  whyHi: string,
  polarity: DomainFinding['polarity'] = 'neutral',
  indicatorType: DomainFinding['indicatorType'] = 'direct',
  method: DomainFinding['method'] = 'Parashari',
): DomainFinding {
  return { id, titleEn, titleHi, findingEn, findingHi, whyEn, whyHi, method, indicatorType, polarity, sourceIds: [] };
}

export function buildRichDomainPredictions(
  ctx: SharedEngineContext,
  domainId: ProfessionalDomainId,
  houses: VedicDomainAnalysis['housesEvaluated'],
  contextEval: DomainContextEvaluation,
): { findings: DomainFinding[]; summaryEn: string; summaryHi: string } {
  const f = contextEval.flags;
  const h1 = houses[0];
  const h2 = houses[1];
  const h3 = houses[2];

  const sun = pInfo(ctx, 'Sun');
  const moon = pInfo(ctx, 'Moon');
  const mars = pInfo(ctx, 'Mars');
  const merc = pInfo(ctx, 'Mercury');
  const jup = pInfo(ctx, 'Jupiter');
  const ven = pInfo(ctx, 'Venus');
  const sat = pInfo(ctx, 'Saturn');
  const rahu = pInfo(ctx, 'Rahu');
  const ketu = pInfo(ctx, 'Ketu');

  switch (domainId) {
    case 'hobbies-interests': {
      const venH = HOBBY_BY_PLANET_ELEM_EN.Venus[ven.element];
      const marH = HOBBY_BY_PLANET_ELEM_EN.Mars[mars.element];
      const jupH = HOBBY_BY_PLANET_ELEM_EN.Jupiter[jup.element];
      const merH = HOBBY_BY_PLANET_ELEM_EN.Mercury[merc.element];
      const mooH = HOBBY_BY_PLANET_ELEM_EN.Moon[moon.element];

      const venHi = HOBBY_BY_PLANET_ELEM_HI.Venus[ven.element];
      const marHi = HOBBY_BY_PLANET_ELEM_HI.Mars[mars.element];
      const jupHi = HOBBY_BY_PLANET_ELEM_HI.Jupiter[jup.element];
      const merHi = HOBBY_BY_PLANET_ELEM_HI.Mercury[merc.element];
      const mooHi = HOBBY_BY_PLANET_ELEM_HI.Moon[moon.element];

      return {
        summaryEn: `You are most likely to enjoy ${venH.split(',')[0]}, ${marH.split(',')[0]}, and ${merH.split(',')[0]}. Your chart balances creative flair, active energy, and curious learning — you recharge best when you mix hands-on hobbies with quiet time to read or reflect.`,
        summaryHi: `आपकी रुचि स्वाभाविक रूप से ${venHi.split(',')[0]}, ${marHi.split(',')[0]} और ${merHi.split(',')[0]} जैसे शौकों में अधिक दिखती है। आप सक्रिय गतिविधियों और शांत चिंतन/पठन दोनों का संतुलन पसंद करते हैं।`,
        findings: [
          mkPred('pred-hobby-art', 'Arts, Music & Creative Taste', 'कला, संगीत व रचनात्मक शौक',
            `You naturally gravitate toward ${venH}.`,
            `आप स्वाभाविक रूप से ${venHi} की ओर आकर्षित होते हैं।`,
            `Venus in ${ven.signName} (${ven.element} sign) in H${ven.house}.`,
            `शुक्र ${ven.signHi} (${ven.element} तत्व) में स्थित है।`, 'supportive'),
          mkPred('pred-hobby-active', 'Sports, Fitness & Active Pursuits', 'खेल, फिटनेस व सक्रिय गतिविधियाँ',
            `For energy and stress relief, your chart favors ${marH}.`,
            `ऊर्जा व तनाव-मुक्ति के लिए ${marHi} आपके अनुकूल दिखते हैं।`,
            `Mars in ${mars.signName} (${mars.element} sign) in H${mars.house}.`,
            `मंगल ${mars.signHi} (${mars.element} तत्व) में स्थित है।`, 'supportive'),
          mkPred('pred-hobby-mind', 'Reading, Travel & Everyday Relaxation', 'पठन, यात्रा व दैनिक मनोरंजन',
            `Your mind lights up with ${merH}. For deeper joy and travel, you lean toward ${jupH}. At home, you unwind through ${mooH}.`,
            `आपका मन ${merHi} से प्रसन्न होता है। गहरे आनंद व यात्रा के लिए ${jupHi} और घर पर आराम के लिए ${mooHi} पसंद आते हैं।`,
            `Mercury (${merc.signName}), Jupiter (${jup.signName}), Moon (${moon.signName}).`,
            `बुध (${merc.signHi}), गुरु (${jup.signHi}) व चंद्र (${moon.signHi}) से।`),
        ],
      };
    }

    case 'self-personality': {
      const l1 = pInfo(ctx, h1?.lord || 'Sun');
      return {
        summaryEn: `At heart you are ${l1.styleEn}, with a ${moon.styleEn} emotional side. People first notice your ${l1.traitEn} presence, while close friends see someone who thinks carefully and values honesty over drama.`,
        summaryHi: `मूल रूप से आप ${l1.styleHi} हैं और भावनात्मक स्तर पर ${moon.styleHi} स्वभाव रखते हैं। लोग सबसे पहले आपकी ${l1.traitHi} उपस्थिति को नोटिस करते हैं।`,
        findings: [
          mkPred('pred-self-temperament', 'Your Natural Personality', 'आपका स्वाभाविक व्यक्तित्व',
            `With ${h1?.signEn} rising, you come across as ${l1.traitEn} and ${l1.styleEn}. You prefer taking steady, meaningful action rather than rushing blindly.`,
            `${h1?.signHi} लग्न के कारण आप ${l1.traitHi} और ${l1.styleHi} प्रतीत होते हैं। आप जल्दबाजी के बजाय सोच-समझकर कदम उठाना पसंद करते हैं।`,
            `Lagna ${h1?.signEn}, Lagna lord ${h1?.lord} in ${l1.signName} H${l1.house}.`,
            `लग्न ${h1?.signHi} और लग्नेश की ${l1.signHi} स्थिति से।`, l1.isStrong ? 'supportive' : 'mixed'),
          mkPred('pred-self-mind', 'How You Think, Feel & Decide', 'सोचने, महसूस करने व निर्णय लेने का तरीका',
            `Emotionally you are ${moon.styleEn}. Mentally you think in a ${merc.styleEn} way — your best decisions come when you give yourself a little time to check both facts and gut feeling.`,
            `भावनात्मक रूप से आप ${moon.styleHi} हैं और मानसिक स्तर पर ${merc.styleHi} सोचते हैं। तथ्य और अंतर्मन दोनों को मिलाकर लिए गए निर्णय सबसे सही साबित होते हैं।`,
            `Moon in ${moon.signName} H${moon.house} + Mercury in ${merc.signName} H${merc.house}.`,
            `चंद्र (${moon.signHi}) व बुध (${merc.signHi}) से।`),
          mkPred('pred-self-discipline', 'Habits, Self-Control & Inner Tension', 'आदतें, अनुशासन व आंतरिक द्वंद्व',
            `Saturn gives you a ${sat.isStrong ? 'naturally steady, patient work ethic' : sat.isStrained ? 'start-stop rhythm that thrives with clear routines' : 'balanced sense of responsibility'}. Sometimes duty (${sun.signName}) pulls against emotional comfort (${moon.signName}).`,
            `शनि आपको ${sat.isStrong ? 'स्वाभाविक धैर्य व निरंतरता' : sat.isStrained ? 'नियमित दिनचर्या की आवश्यकता' : 'संतुलित उत्तरदायित्व-बोध'} देता है। कभी-कभी कर्तव्य और भावना में खींचतान महसूस हो सकती है।`,
            `Saturn H${sat.house} (${sat.dignity}) + Sun/Moon axis.`,
            `शनि व सूर्य-चंद्र संतुलन से।`, 'mixed'),
        ],
      };
    }

    case 'parents': {
      const fLord = pInfo(ctx, h2?.lord || 'Sun');
      const mLord = pInfo(ctx, h1?.lord || 'Moon');
      const findings: DomainFinding[] = [];

      if (f.fatherDeceased || f.bothParentsDeceased) {
        findings.push(mkPred('pred-father-history', 'Father — Family Memory & Legacy', 'पिता — पारिवारिक स्मृति व विरासत',
          `Present-tense predictions, lifespan, and health notes for your father are turned off as reported. Symbolically, your chart carries a lasting imprint of a ${sun.traitEn}, ${sun.styleEn} paternal influence with ${fLord.careerEn} themes.`,
          `पिता के दिवंगत होने के कारण वर्तमान भविष्यवाणी व स्वास्थ्य चेतावनियाँ बंद हैं। प्रतीकात्मक रूप से कुंडली में ${sun.traitHi} व ${sun.styleHi} पितृ-संस्कार का स्थायी प्रभाव दिखता है।`,
          `User-reported deceased status + symbolic Sun/H9.`, `उपयोगकर्ता तथ्य + प्रतीकात्मक सूर्य/नवम भाव।`));
      } else {
        findings.push(mkPred('pred-father-live', 'Father — Nature, Work & Relationship With You', 'पिता — स्वभाव, कार्यक्षेत्र व आपसी संबंध',
          `Your father comes across as ${sun.traitEn} and ${sun.styleEn}. His work or background often aligns with ${fLord.careerEn}. Your bond tends to be ${h2?.strengthTier === 'strong' ? 'warm, proud, and supportive' : h2?.strengthTier === 'strained' ? 'marked by strong opinions on both sides — mutual patience keeps it close' : 'respectful, with healthy personal space'}.`,
          `आपके पिता स्वभाव से ${sun.traitHi} और ${sun.styleHi} प्रतीत होते हैं। उनका कार्यक्षेत्र ${fLord.careerHi} से जुड़ा हो सकता है। आपसी संबंध ${h2?.strengthTier === 'strong' ? 'स्नेहपूर्ण व सहयोगी' : h2?.strengthTier === 'strained' ? 'विचार-भिन्नता वाले जहाँ धैर्य से निकटता बढ़ती है' : 'सम्मानजनक व संतुलित'} हैं।`,
          `Sun in ${sun.signName} H${sun.house} + H9 lord ${h2?.lord} in ${fLord.signName} H${fLord.house}.`,
          `सूर्य व नवम भाव/नवमेश से।`, h2?.strengthTier === 'strong' ? 'supportive' : h2?.strengthTier === 'strained' ? 'challenging' : 'mixed'));
      }

      if (f.motherDeceased || f.bothParentsDeceased) {
        findings.push(mkPred('pred-mother-history', 'Mother — Family Memory & Emotional Roots', 'माता — पारिवारिक स्मृति व भावनात्मक जड़ें',
          `Present-tense predictions, lifespan, and health notes for your mother are turned off as reported. Symbolically, your chart retains a ${moon.styleEn} emotional foundation and nurturing family values.`,
          `माता के दिवंगत होने के कारण वर्तमान भविष्यवाणी व स्वास्थ्य चेतावनियाँ बंद हैं। प्रतीकात्मक रूप से कुंडली में ${moon.styleHi} भावनात्मक विरासत दिखाई देती है।`,
          `User-reported deceased status + symbolic Moon/H4.`, `उपयोगकर्ता तथ्य + प्रतीकात्मक चंद्र/चतुर्थ भाव।`));
      } else {
        findings.push(mkPred('pred-mother-live', 'Mother — Nature, Role & Bonding', 'माता — स्वभाव, भूमिका व जुड़ाव',
          `Your mother reads as ${moon.traitEn} and ${moon.styleEn}. Alongside family care, she may have aptitude for ${mLord.careerEn}. Your bond is typically ${h1?.strengthTier === 'strong' ? 'deeply affectionate and emotionally comforting' : h1?.strengthTier === 'strained' ? 'deep yet occasionally tested by duties or distance' : 'steady, caring, and protective'}.`,
          `आपकी माता स्वभाव से ${moon.traitHi} और ${moon.styleHi} दिखती हैं। परिवार के साथ उनकी प्रवृत्ति ${mLord.careerHi} की ओर भी हो सकती है। आपका जुड़ाव ${h1?.strengthTier === 'strong' ? 'गहरा व आत्मीय' : h1?.strengthTier === 'strained' ? 'संवेदनशील जहाँ खुला संवाद लाभकारी है' : 'स्थिर व सुरक्षात्मक'} रहता है।`,
          `Moon in ${moon.signName} H${moon.house} + H4 lord ${h1?.lord} in ${mLord.signName} H${mLord.house}.`,
          `चंद्र व चतुर्थ भाव/चतुर्थेश से।`, h1?.strengthTier === 'strong' ? 'supportive' : h1?.strengthTier === 'strained' ? 'challenging' : 'mixed'));
      }

      findings.push(mkPred('pred-extended-family', 'Grandparents & Extended Family (Indirect Cues)', 'दादा-दादी, नाना-नानी व रिश्तेदार (अप्रत्यक्ष संकेत)',
        `Extended family looks shaped by ${jup.styleEn} traditions on the father's side and ${moon.styleEn} warmth on the mother's side. Keep in mind that derived houses give broad impressions, not guaranteed biography.`,
        `पैतृक पक्ष में ${jup.styleHi} संस्कार और मातृ पक्ष में ${moon.styleHi} अपनापन झलकता है। (ये व्युत्पन्न भाव के अप्रत्यक्ष संकेत हैं।)`,
        `Derived houses (Bhavat-Bhavam) from H9 and H4.`, `नवम व चतुर्थ से व्युत्पन्न भाव।`, 'neutral', 'derived_house'));

      return {
        summaryEn: f.bothParentsDeceased
          ? `Both parents are reported deceased — this reading honors family legacy, upbringing values, and emotional roots without present-tense warnings.`
          : `Your father reads as ${sun.traitEn} (${fLord.careerEn.split(',')[0]}-leaning); your mother reads as ${moon.traitEn} and ${moon.styleEn}. Family ties respond best to mutual respect and calm communication.`,
        summaryHi: f.bothParentsDeceased
          ? `दोनों माता-पिता दिवंगत हैं — यह विश्लेषण पारिवारिक विरासत, संस्कार और भावनात्मक जड़ों पर केंद्रित है।`
          : `पिता ${sun.traitHi} स्वभाव के व माता ${moon.traitHi}, ${moon.styleHi} प्रकृति की दिखती हैं। आपसी सम्मान से पारिवारिक संबंध और मधुर बनते हैं।`,
        findings,
      };
    }

    case 'siblings': {
      const l3 = pInfo(ctx, h1?.lord || 'Mars');
      const l11 = pInfo(ctx, h2?.lord || 'Jupiter');
      if (f.isOnlyChild) {
        return {
          summaryEn: `Since you are an only child, sibling predictions are turned off. Your 3rd house highlights ${mars.styleEn} personal courage, self-reliance, and strong friendships.`,
          summaryHi: `इकलौती संतान होने के कारण भाई-बहन भविष्यवाणियाँ बंद हैं। तृतीय भाव आपके ${mars.styleHi} साहस व आत्मनिर्भरता को दर्शाता है।`,
          findings: [mkPred('pred-sib-only', 'Personal Courage & Peer Allies', 'साहस व समकक्ष मित्रता',
            `You rely on your own grit and ${l3.styleEn} communication to get things done.`,
            `आप अपने साहस और ${l3.styleHi} संवाद-शैली से आगे बढ़ते हैं।`, `H3 lord ${h1?.lord}.`, `तृतीयेश से।`)],
        };
      }
      return {
        summaryEn: `Younger siblings tend to be ${mars.styleEn} and spirited, while elder siblings or close peers lean ${jup.styleEn} and guiding. Exact sibling count or gender cannot be guaranteed from a chart.`,
        summaryHi: `छोटे भाई-बहन ${mars.styleHi} व बड़े भाई-बहन/समकक्ष सहयोगी ${jup.styleHi} प्रकृति के दिखते हैं। सटीक संख्या या लिंग की गारंटी नहीं है।`,
        findings: [
          mkPred('pred-sib-younger', 'Younger Siblings & Bonding', 'छोटे भाई-बहन व आपसी रिश्ता',
            `Dynamic is ${l3.styleEn} — keeping conversations open prevents friendly rivalry from turning into friction.`,
            `आपसी संबंध ${l3.styleHi} रहते हैं; स्पष्ट संवाद से तालमेल उत्तम रहता है।`, `H3 + Mars (${mars.signName}).`, `तृतीय भाव व मंगल से।`),
          mkPred('pred-sib-elder', 'Elder Siblings & Work Leanings', 'बड़े भाई-बहन व कार्य-प्रवृत्ति',
            `Elder-sibling energy points toward ${l11.careerEn} with helpful, practical advice when you need it.`,
            `बड़े भाई-बहन का झुकाव ${l11.careerHi} की ओर व स्वभाव सहयोगी हो सकता है।`, `H11 + Jupiter (${jup.signName}).`, `एकादश भाव व गुरु से।`),
        ],
      };
    }

    case 'children': {
      const l5 = pInfo(ctx, h1?.lord || 'Jupiter');
      if (f.isSanyasiOrMonastic) {
        return {
          summaryEn: `In a renunciate/monastic life, traditional childbirth expectations are turned off. Your 5th house strongly favors teaching, guiding younger minds, and lasting mentorship.`,
          summaryHi: `संन्यास/मठवासी जीवन में संतान अपेक्षाएँ निलंबित हैं। पंचम भाव शिक्षण व शिष्य-मार्गदर्शन में प्रबल है।`,
          findings: [mkPred('pred-child-guru', 'Mentorship & Teaching Legacy', 'शिक्षण व शिष्य-परंपरा',
            `Your wisdom comes across as ${jup.traitEn} — ideal for mentoring seekers or students.`,
            `आपका मार्गदर्शन ${jup.traitHi} होता है।`, `H5 + Jupiter.`, `पंचम भाव व गुरु से।`, 'supportive')],
        };
      }
      return {
        summaryEn: `Traditional Santan Yog looks ${h1?.strengthTier === 'strong' ? 'encouraging and supportive' : h1?.strengthTier === 'strained' ? 'patiently paced — delays are possible, never a medical verdict' : 'balanced and responsive to favorable timing'}. As a parent/mentor, you are ${jup.traitEn} and ${l5.styleEn}.`,
        summaryHi: `पारंपरिक संतान योग ${h1?.strengthTier === 'strong' ? 'सहायक व शुभ' : h1?.strengthTier === 'strained' ? 'धैर्य व विलंब संकेतों वाला (चिकित्सकीय निदान नहीं)' : 'संतुलित व अनुकूल दशा पर निर्भर'} है।`,
        findings: [
          mkPred('pred-child-yog', 'Progeny Support & Timing Outlook', 'संतान योग व समय-दृष्टिकोण',
            `${h1?.strengthTier === 'strong' ? 'Chart factors show warm support for children and joyful bonding.' : h1?.strengthTier === 'strained' ? 'Traditional pacing factors suggest patience; this is strictly astrology, never an infertility diagnosis or IVF claim.' : 'Support activates during favorable 5th-house, Jupiter, or D7 Dasha periods.'}`,
            `${h1?.strengthTier === 'strong' ? 'संतान व उनके साथ मधुर संबंधों के अच्छे संकेत हैं।' : h1?.strengthTier === 'strained' ? 'धैर्य व समय-संयोजन महत्वपूर्ण है; यह चिकित्सकीय निदान नहीं है।' : 'पंचम भाव, गुरु या D7 से जुड़ी दशा में सकारात्मक प्रगति होती है।'}`,
            `H5 (${h1?.signEn}) + Jupiter (${jup.signName}) + D7.`, `पंचम भाव, गुरु व D7 से।`),
        ],
      };
    }

    case 'spouse-marriage': {
      const l7 = pInfo(ctx, h1?.lord || 'Venus');
      if (f.isSanyasiOrMonastic) {
        return {
          summaryEn: `In a celibate/renunciate lifestyle, marriage predictions are turned off. Your 7th house reflects dignified public relations and community trust.`,
          summaryHi: `ब्रह्मचर्य/संन्यास जीवन में विवाह भविष्यवाणी बंद है। सप्तम भाव जन-संवाद व सम्मान को दर्शाता है।`,
          findings: [mkPred('pred-mar-public', 'Public Trust & Community Ties', 'जन-संवाद व सम्मान',
            `People experience you as ${l7.styleEn} and respectful.`, `लोग आपको ${l7.styleHi} अनुभव करते हैं।`, `H7.`, `सप्तम भाव से।`)],
        };
      }
      return {
        summaryEn: `A compatible partner is likely ${l7.traitEn} and ${l7.styleEn}, with work leaning toward ${l7.careerEn}. Love grows best through ${ven.styleEn} affection and honest communication.`,
        summaryHi: `अनुकूल जीवनसाथी ${l7.traitHi} व ${l7.styleHi} स्वभाव के हो सकते हैं, जिनका कार्यक्षेत्र ${l7.careerHi} की ओर झुक सकता है।`,
        findings: [
          mkPred('pred-spouse-nature', 'Partner Personality & Vibe', 'जीवनसाथी का स्वभाव',
            `Expect someone ${l7.traitEn} who brings ${l7.styleEn} balance into your daily life.`,
            `जीवनसाथी ${l7.traitHi} और ${l7.styleHi} संतुलन लाने वाले हो सकते हैं।`,
            `H7 (${h1?.signEn}) lord ${h1?.lord} + Venus (${ven.signName}).`, `सप्तम भाव व शुक्र से।`, 'supportive'),
          mkPred('pred-spouse-career', 'Possible Profession & Approach to Love', 'संभावित कार्यक्षेत्र व विवाह प्रवृत्ति',
            `Career clues lean toward ${l7.careerEn}. Marriage tends toward ${ven.house === 5 || ven.house === 7 || ven.house === 11 ? 'personal choice/romantic affinity mixed with mutual respect' : 'a thoughtful mix of family values and emotional comfort'}.`,
            `कार्यक्षेत्र संकेत: ${l7.careerHi}। विवाह प्रवृत्ति: ${ven.house === 5 || ven.house === 7 || ven.house === 11 ? 'प्रेम/स्वयं-चयन व आपसी समझ' : 'पारिवारिक सहमति व सम्मान'}।`,
            `7th lord H${l7.house} + Venus H${ven.house}.`, `सप्तमेश व शुक्र स्थिति से।`),
        ],
      };
    }

    case 'profession-career': {
      const l10 = pInfo(ctx, h1?.lord || 'Saturn');
      const leanEn = h2?.strengthTier === 'strong' && h1?.strengthTier !== 'strong'
        ? 'You thrive in structured employment or specialist roles with clear goals.'
        : h1?.strengthTier === 'strong'
          ? 'You have strong drive for leadership, authority, or running your own venture.'
          : 'A blend of steady expertise and independent side initiatives fits you best.';
      const leanHi = h2?.strengthTier === 'strong' && h1?.strengthTier !== 'strong'
        ? 'स्पष्ट लक्ष्यों वाली नियमित नौकरी या विशेषज्ञ भूमिका आपके अनुकूल है।'
        : h1?.strengthTier === 'strong'
          ? 'नेतृत्व, अधिकार अथवा स्वतंत्र उद्यम की अच्छी क्षमता है।'
          : 'स्थायी नौकरी व स्वतंत्र पहल का संतुलन सबसे उपयुक्त रहता है।';
      return {
        summaryEn: `Your strongest career fit points toward ${l10.careerEn}. ${leanEn} Progress compounds steadily with patience and skill depth.`,
        summaryHi: `आपके लिए प्रमुख कार्यक्षेत्र ${l10.careerHi} हैं। ${leanHi}`,
        findings: [
          mkPred('pred-career-field', 'Best-Fit Career Fields', 'उपयुक्त करियर क्षेत्र',
            `Look seriously at ${l10.careerEn}. You stand out when combining ${l10.styleEn} communication with Saturn-style consistency.`,
            `${l10.careerHi} में श्रेष्ठ अवसर बनते हैं। निरंतरता और ${l10.styleHi} शैली आपकी सबसे बड़ी ताकत है।`,
            `H10 lord ${h1?.lord} in ${l10.signName} + Saturn + D10.`, `दशमेश, शनि व D10 से।`, 'supportive'),
          mkPred('pred-career-mode', 'Job vs Business Outlook', 'नौकरी बनाम व्यवसाय',
            leanEn, leanHi, `H10 (${h1?.strengthTier}) vs H6 (${h2?.strengthTier}).`, `दशम बनाम षष्ठ भाव बल से।`),
        ],
      };
    }

    case 'financial-wealth': {
      const l2 = pInfo(ctx, h1?.lord || 'Jupiter');
      const l11 = pInfo(ctx, h2?.lord || 'Saturn');
      return {
        summaryEn: `Money flows best through ${l11.careerEn}. Savings grow steadily when you stay disciplined and avoid rushed bets — think long-term compounding over quick windfalls.`,
        summaryHi: `धन-प्रवाह मुख्य रूप से ${l11.careerHi} से जुड़ता है। जल्दबाजी के जोखिम से बचकर अनुशासित बचत करने से संपत्ति धीरे-धीरे मजबूत होती है।`,
        findings: [
          mkPred('pred-wealth-income', 'Earning & Saving Pattern', 'आय व बचत की प्रवृत्ति',
            `Income strengthens via ${l11.careerEn}. With ${l2.signName} coloring your 2nd lord, a ${l2.styleEn} budget protects your peace of mind.`,
            `आय ${l11.careerHi} से बढ़ती है। ${l2.styleHi} बजट-अनुशासन आपकी आर्थिक सुरक्षा बढ़ाता है।`,
            `H11 lord ${h2?.lord} + H2 lord ${h1?.lord}.`, `एकादश व द्वितीय भाव से।`),
        ],
      };
    }

    case 'education-intelligence': {
      const l9 = pInfo(ctx, h3?.lord || 'Jupiter');
      return {
        summaryEn: `You learn best in a ${merc.styleEn} way — practical examples, discussions, and clear structure beat rote memorization. Higher studies align well with ${l9.careerEn}.`,
        summaryHi: `आपकी सीखने की शैली ${merc.styleHi} है — रटने के बजाय व्यावहारिक उदाहरण व समझना अधिक प्रभावी रहता है। उच्च अध्ययन के लिए ${l9.careerHi} अनुकूल हैं।`,
        findings: [
          mkPred('pred-edu-stream', 'Strongest Study Subjects', 'अनुकूल अध्ययन विषय',
            `Strong aptitude shows up in ${merc.careerEn} and ${l9.careerEn}.`,
            `${merc.careerHi} तथा ${l9.careerHi} में आपकी पकड़ अधिक मजबूत दिखती है।`,
            `Mercury (${merc.signName}) + H9 lord (${l9.signName}) + D24.`, `बुध, नवमेश व D24 से।`, 'supportive'),
        ],
      };
    }

    case 'home-property': {
      const l4 = pInfo(ctx, h1?.lord || 'Mars');
      return {
        summaryEn: l4.house === 12 || l4.house === 9
          ? `Your chart strongly hints at living away from your birthplace or owning property in another city/country.`
          : `Steady planning favors owning a comfortable, grounded home over time rather than rushing into debt.`,
        summaryHi: l4.house === 12 || l4.house === 9
          ? `आपकी कुंडली जन्मस्थान से दूर बसने या दूसरे शहर/देश में संपत्ति बनाने के संकेत देती है।`
          : `नियोजित बचत व धैर्य के साथ आरामदायक घर और संपत्ति बनने के अच्छे संकेत हैं।`,
        findings: [
          mkPred('pred-prop-own', 'Home & Land Outlook', 'मकान व भूमि दृष्टिकोण',
            `Property decisions work best when calm and well-verified (Mars in ${mars.signName}, 4th lord in H${l4.house}).`,
            `संपत्ति निर्णय पूरी जाँच व धैर्य से लें (मंगल ${mars.signHi}, चतुर्थेश भाव ${l4.house})।`,
            `H4 lord + Mars + D4.`, `चतुर्थेश, मंगल व D4 से।`),
        ],
      };
    }

    case 'vehicles-luxury':
      return {
        summaryEn: `You enjoy ${ven.styleEn} comfort and prefer reliable, good-looking vehicles and living spaces over flashy show-offs.`,
        summaryHi: `आप ${ven.styleHi} सुख-सुविधाएँ पसंद करते हैं और दिखावे से अधिक टिकाऊ व आरामदायक वाहन/आवास को प्राथमिकता देते हैं।`,
        findings: [
          mkPred('pred-veh-comfort', 'Comfort & Vehicle Preference', 'वाहन व सुख प्राथमिकता',
            `Balance upgrades with savings so comfort never creates unnecessary debt.`,
            `बचत और खर्च का संतुलन रखकर वाहन/सुख अपग्रेड करना सबसे बेहतर रहता है।`,
            `Venus (${ven.signName}) + H4 + D16.`, `शुक्र, चतुर्थ व D16 से।`),
        ],
      };

    case 'friends-social':
      return {
        summaryEn: `You click best with ${jup.styleEn} and ${merc.styleEn} people — loyal friends who enjoy honest talks and shared curiosity over shallow small talk.`,
        summaryHi: `आपकी दोस्ती ${jup.styleHi} और ${merc.styleHi} लोगों के साथ सबसे अधिक जमती है, जो ईमानदार संवाद को महत्व देते हैं।`,
        findings: [
          mkPred('pred-friend-net', 'Your Social Vibe', 'आपकी सामाजिक प्रकृति',
            `A smaller circle of trustworthy, thoughtful friends suits you better than chasing huge crowds.`,
            `भीड़ के बजाय कुछ विश्वसनीय और समझदार मित्रों की मंडली आपको अधिक संतुष्टि देती है।`,
            `H11 (${h1?.signEn}) + Jupiter/Mercury.`, `एकादश भाव व गुरु/बुध से।`),
        ],
      };

    case 'sexuality-intimacy':
      return {
        summaryEn: `In close relationships you value ${moon.styleEn} trust paired with ${ven.styleEn} affection. Emotional safety matters just as much as chemistry (non-invasive; never infers sexual orientation).`,
        summaryHi: `निकट संबंधों में आपके लिए ${moon.styleHi} विश्वास और ${ven.styleHi} स्नेह दोनों अत्यंत महत्वपूर्ण हैं। (यौन अभिविन्यास का अनुमान नहीं लगाया जाता।)`,
        findings: [
          mkPred('pred-intimacy-style', 'Love & Emotional Closeness', 'प्रेम व भावनात्मक निकटता',
            `You open up gradually and stay deeply loyal once real trust is built.`,
            `आप धीरे-धीरे खुलते हैं और सच्चा विश्वास बनने पर अत्यंत निष्ठावान रहते हैं।`,
            `Venus (${ven.signName}) + Moon (${moon.signName}).`, `शुक्र व चंद्र से।`, 'supportive'),
        ],
      };

    case 'marital-affairs': {
      const strainedCount = houses.filter((h) => h.strengthTier === 'strained').length;
      return {
        summaryEn: strainedCount >= 3
          ? `Multiple tension indicators suggest giving extra attention to honest talk, quality time, and emotional boundaries — never an accusation of infidelity.`
          : `No major multi-factor instability pattern is flagged. Steady kindness and open communication keep relationships strong.`,
        summaryHi: strainedCount >= 3
          ? `कई दबाव संकेतों के कारण खुलकर संवाद, समय देना और पारदर्शिता बनाए रखना लाभकारी है (यह अविश्वास का आरोप नहीं है)।`
          : `कोई बड़ा बहु-संकेत अस्थिरता पैटर्न नहीं दिखा। आपसी सम्मान व संवाद से रिश्ता मजबूत रहता है।`,
        findings: [
          mkPred('pred-affairs-gate', 'Stability & Trust Check', 'स्थिरता व विश्वास संकेत',
            strainedCount >= 3
              ? `During stressful periods, talk early instead of letting small misunderstandings pile up.`
              : `Normal challenging aspects alone never indicate betrayal.`,
            strainedCount >= 3
              ? `तनावपूर्ण समय में गलतफहमियाँ जमा होने से पहले खुलकर बात करें।`
              : `एकाकी ग्रह-योग धोखे या अलगाव का प्रमाण नहीं होते।`,
            `Multi-indicator gate (${strainedCount}/4 strained houses).`, `बहु-संकेत मानक।`,
            strainedCount >= 3 ? 'challenging' : 'supportive'),
        ],
      };
    }

    case 'health-vitality':
      return {
        summaryEn: `Your baseline energy feels ${h1?.strengthTier === 'strong' ? 'naturally resilient' : 'best when paced with good sleep, hydration, and regular breaks'}. (Non-medical — never diagnoses illness or lifespan.)`,
        summaryHi: `आपकी सामान्य ऊर्जा ${h1?.strengthTier === 'strong' ? 'स्वाभाविक रूप से अच्छी' : 'नियमित नींद, विश्राम व संतुलित दिनचर्या से उत्तम'} रहती है। (यह चिकित्सकीय निदान नहीं है।)`,
        findings: [
          mkPred('pred-health-vital', 'Energy & Daily Wellness', 'ऊर्जा व दैनिक स्वास्थ्य सावधानी',
            `Protect sleep and stress balance especially during busy work streaks; keep routine checkups with qualified doctors.`,
            `व्यस्त समय में नींद व तनाव का ध्यान रखें और नियमित स्वास्थ्य जाँच कराते रहें।`,
            `H1 + Sun/Moon vitality.`, `लग्न व सूर्य/चंद्र से।`),
        ],
      };
    case 'travel-migration':
      return {
        summaryEn: rahu.house === 12 || rahu.house === 9 || h3?.strengthTier === 'strong'
          ? `Your chart favors meaningful travel, distant cities, or international connections — especially for work, study, or broadening your worldview. (No visa guarantees.)`
          : `You enjoy purposeful travel for family, work, or spiritual peace while keeping a steady home base.`,
        summaryHi: rahu.house === 12 || rahu.house === 9 || h3?.strengthTier === 'strong'
          ? `आपकी कुंडली कार्य, शिक्षा या अनुभव-विस्तार के लिए दूरस्थ शहर या विदेश से सक्रिय जुड़ाव दर्शाती है। (वीज़ा गारंटी नहीं।)`
          : `आप स्थिर घर के आधार के साथ सार्थक व उद्देश्यपूर्ण यात्राएँ पसंद करते हैं।`,
        findings: [
          mkPred('pred-travel-foreign', 'Travel & Relocation Outlook', 'यात्रा व स्थानांतरण दृष्टिकोण',
            `Long trips open up during periods connected with Rahu, Moon, or your 12th/9th lords.`,
            `राहु, चंद्र अथवा नवम/द्वादशेश की दशा में लंबी यात्राओं के योग अधिक सक्रिय होते हैं।`,
            `H3/H9/H12 + Rahu H${rahu.house}.`, `भाव 3/9/12 व राहु से।`),
        ],
      };

    case 'sanyasa-renunciation': {
      const mokshaKetu = [4, 8, 9, 12].includes(ketu.house);
      return {
        summaryEn: mokshaKetu
          ? `You have genuine contemplative depth and enjoy quiet reflection — spiritual practice fits naturally alongside everyday life (never declares formal Sanyasa on its own).`
          : `You are best suited to a balanced path where spirituality enriches family, work, and daily duties.`,
        summaryHi: mokshaKetu
          ? `आपमें गहरी चिंतनशीलता और एकांत-प्रियता है — आध्यात्मिक अभ्यास आपके दैनिक जीवन को समृद्ध करता है (स्वतः संन्यास की घोषणा नहीं)।`
          : `संतुलित जीवन-मार्ग आपके अनुकूल है जहाँ अध्यात्म और दैनिक कर्तव्य साथ-साथ चलते हैं।`,
        findings: [
          mkPred('pred-sanyasa-stage', 'Spiritual Path vs Renunciation', 'आध्यात्मिक मार्ग बनाम संन्यास',
            `Inner peace, meditation, or simple living are distinct from formal monastic vows — follow your own lived calling.`,
            `आंतरिक शांति, ध्यान और सादा जीवन औपचारिक संन्यास से अलग अवस्थाएँ हैं।`,
            `Ketu H${ketu.house} + Moksha Trikona + D20.`, `केतु, मोक्ष त्रिकोण व D20 से।`),
        ],
      };
    }

    case 'life-events-timing':
      return {
        summaryEn: `Your biggest life shifts happen when your Vedic Dasha and Western Profection point to the same area of life — use those converging windows to take thoughtful steps forward.`,
        summaryHi: `जीवन के बड़े बदलाव तब सबसे अधिक प्रभावी होते हैं जब वैदिक दशा और वेस्टर्न प्रोफेक्शन एक ही जीवन क्षेत्र को सक्रिय करते हैं।`,
        findings: [
          mkPred('pred-timing-rule', 'When Big Changes Trigger', 'बड़े बदलाव कब सक्रिय होते हैं',
            `Watch the active Dasha and Profected House together; single short transits usually bring passing moods rather than major life turns.`,
            `सक्रिय दशा व वर्ष-स्वामी को साथ देखें; अकेला छोटा गोचर प्रायः अस्थायी प्रभाव ही देता है।`,
            `Vimshottari + Chara + Annual Profection.`, `वैदिक व वेस्टर्न समय-चक्र से।`, 'neutral', 'timing', 'Cross-Method'),
        ],
      };

    default:
      return { summaryEn: '', summaryHi: '', findings: [] };
  }
}
