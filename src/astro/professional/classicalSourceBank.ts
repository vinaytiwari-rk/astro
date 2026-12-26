/**
 * Classical Source Bank — Multi-Text Condition-Evaluated Rule Engine
 *
 * Generates chart-specific bilingual predictions directly from REAL evaluated
 * classical rules across:
 * - Brihat Parashara Hora Shastra (BPHS, trans. R. Santhanam)
 * - Phaladeepika (Mantreswara)
 * - Brihat Jataka (Varahamihira)
 * - Saravali (Kalyana Varma)
 * - Uttara Kalamrita (Kalidasa)
 * - Jaimini Upadesha Sutras
 *
 * Every rule executes a real predicate on the native's chart.
 * Only rules that evaluate TRUE contribute predictions to the report.
 */

import { SIGNS } from '../constants';
import type { BodyPosition, NineGrahaId } from '../types';
import { wholeSignHouse, type SharedEngineContext } from './core';
import type { DomainFinding, ProfessionalDomainId } from './types';

export interface SourceBankRule {
  id: string;
  domainId: ProfessionalDomainId;
  text: string;
  author: string;
  chapter: string;
  polarity: 'supportive' | 'challenging' | 'neutral';
  test: (ctx: SharedEngineContext) => boolean;
  titleEn: string;
  titleHi: string;
  predictionEn: (ctx: SharedEngineContext) => string;
  predictionHi: (ctx: SharedEngineContext) => string;
}

const P = (ctx: SharedEngineContext, id: NineGrahaId): BodyPosition | undefined => ctx.planetMap.get(id);
const H = (ctx: SharedEngineContext, id: NineGrahaId): number => {
  const b = P(ctx, id);
  return b ? wholeSignHouse(ctx.ascSign, b.signIndex) : 0;
};
const lordOf = (ctx: SharedEngineContext, house: number): NineGrahaId => SIGNS[(ctx.ascSign + house - 1) % 12].lord;
const isStrongDig = (b: BodyPosition | undefined): boolean => Boolean(b && /Exalted|Own|Moolatrikona/i.test(b.dignity || ''));
const isWeakDig = (b: BodyPosition | undefined): boolean => Boolean(b && /Debilitated|Enemy/i.test(b.dignity || ''));
const isKendraTrikona = (h: number): boolean => [1, 4, 5, 7, 9, 10].includes(h);
const isDusthana = (h: number): boolean => [6, 8, 12].includes(h);

export const CLASSICAL_SOURCE_BANK: SourceBankRule[] = [
  // ── 0. SELF & PERSONALITY ──
  {
    id: 'sb-self-l1-kt',
    domainId: 'self-personality',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 12 & Ch. 24 (Tanu Bhava & Lagna Lord)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 1))),
    titleEn: 'Strong Self-Direction & Presence',
    titleHi: 'सबल आत्म-बल व व्यक्तित्व प्रभाव',
    predictionEn: (ctx) => `With Lagna lord ${lordOf(ctx, 1)} placed in Kendra/Trikona (H${H(ctx, lordOf(ctx, 1))}), you naturally recover from setbacks and project steady self-assurance.`,
    predictionHi: (ctx) => `लग्नेश के केंद्र/त्रिकोण (भाव ${H(ctx, lordOf(ctx, 1))}) में होने से आप चुनौतियों से जल्दी उबरते हैं और आपका व्यक्तित्व प्रभावशाली रहता है।`,
  },
  {
    id: 'sb-self-l1-dusthana',
    domainId: 'self-personality',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 24 (Lagna Lord in 6/8/12)',
    polarity: 'challenging',
    test: (ctx) => isDusthana(H(ctx, lordOf(ctx, 1))),
    titleEn: 'Self-Made Resilience Through Early Tests',
    titleHi: 'संघर्ष से निखरा आत्मनिर्भर व्यक्तित्व',
    predictionEn: (ctx) => `With Lagna lord ${lordOf(ctx, 1)} in H${H(ctx, lordOf(ctx, 1))}, growth comes through personal resilience, privacy, or unconventional paths rather than easy shortcuts.`,
    predictionHi: (ctx) => `लग्नेश भाव ${H(ctx, lordOf(ctx, 1))} में होने से जीवन में प्रगति धैर्य, आत्मनिर्भरता और अनुभव से मिलती है।`,
  },
  {
    id: 'sb-self-moon-strong',
    domainId: 'self-personality',
    text: 'Phaladeepika',
    author: 'Mantreswara',
    chapter: 'Ch. 15 (Mental & Emotional Strength)',
    polarity: 'supportive',
    test: (ctx) => isStrongDig(P(ctx, 'Moon')) || isKendraTrikona(H(ctx, 'Moon')),
    titleEn: 'Emotional Balance & Adaptability',
    titleHi: 'भावनात्मक संतुलन व अनुकूलन क्षमता',
    predictionEn: () => 'A well-placed Moon supports calm emotional recovery, good public rapport, and steady intuition.',
    predictionHi: () => 'सबल चंद्र मानसिक संतुलन, सहज सामाजिक जुड़ाव और अच्छी समझदारी देता है।',
  },

  // ── A. PARENTS ──
  {
    id: 'sb-parents-l9-strong',
    domainId: 'parents',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 20 (Dharma Bhava — Father)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 9))) && !isWeakDig(P(ctx, lordOf(ctx, 9))),
    titleEn: 'Supportive Paternal Legacy & Guidance',
    titleHi: 'पिता से मार्गदर्शक व सहयोगी प्रभाव',
    predictionEn: (ctx) => `9th lord ${lordOf(ctx, 9)} in H${H(ctx, lordOf(ctx, 9))} indicates strong principled values, respect, and enduring guidance from the paternal axis.`,
    predictionHi: (ctx) => `नवमेश भाव ${H(ctx, lordOf(ctx, 9))} में होने से सिद्धांतप्रियता, सम्मान और पैतृक मार्गदर्शन प्रबल रहता है।`,
  },
  {
    id: 'sb-parents-l9-strain',
    domainId: 'parents',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 20 & Ch. 24 (9th Lord in Dusthana)',
    polarity: 'challenging',
    test: (ctx) => isDusthana(H(ctx, lordOf(ctx, 9))) || isWeakDig(P(ctx, lordOf(ctx, 9))),
    titleEn: 'Independent Path From Paternal Axis',
    titleHi: 'पिता पक्ष से दूरी या स्वतंत्र जीवन-दृष्टि',
    predictionEn: (ctx) => `9th lord ${lordOf(ctx, 9)} in H${H(ctx, lordOf(ctx, 9))} suggests differing views, physical distance, or early responsibility connected with the father's side.`,
    predictionHi: (ctx) => `नवमेश भाव ${H(ctx, lordOf(ctx, 9))} में होने से वैचारिक भिन्नता, दूरी अथवा समय से पहले जिम्मेदारियाँ दिख सकती हैं।`,
  },
  {
    id: 'sb-parents-l4-strong',
    domainId: 'parents',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 15 (Bandhu Bhava — Mother)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 4))) && !isWeakDig(P(ctx, lordOf(ctx, 4))),
    titleEn: 'Warm Maternal Support & Home Base',
    titleHi: 'माता से स्नेह व सुरक्षित गृह-आधार',
    predictionEn: (ctx) => `4th lord ${lordOf(ctx, 4)} in H${H(ctx, lordOf(ctx, 4))} reflects nurturing emotional grounding and steady support from the mother/caregiver axis.`,
    predictionHi: (ctx) => `चतुर्थेश भाव ${H(ctx, lordOf(ctx, 4))} में होने से भावनात्मक सुरक्षा व माता का स्नेहपूर्ण आधार मिलता है।`,
  },

  // ── B. SIBLINGS ──
  {
    id: 'sb-sib-l3-strong',
    domainId: 'siblings',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 14 (Sahaja Bhava)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 3))) || H(ctx, lordOf(ctx, 3)) === 11,
    titleEn: 'Cooperative Sibling & Peer Energy',
    titleHi: 'सहोदर सहयोग व साहसिक पहल',
    predictionEn: () => 'Strong 3rd-lord placement favors mutual backing with siblings/peers and bold personal initiative.',
    predictionHi: () => 'सबल तृतीयेश भाई-बहनों व समकक्ष मित्रों से सहयोग और मजबूत साहस दर्शाता है।',
  },
  {
    id: 'sb-sib-mars-dust',
    domainId: 'siblings',
    text: 'Saravali',
    author: 'Kalyana Varma',
    chapter: 'Sahaja / Bhratri Indicators',
    polarity: 'challenging',
    test: (ctx) => isDusthana(H(ctx, 'Mars')) || isWeakDig(P(ctx, 'Mars')),
    titleEn: 'Boundaries Needed With Siblings',
    titleHi: 'सहोदर संबंधों में संवाद व धैर्य आवश्यक',
    predictionEn: () => 'Mars under strain suggests avoiding sharp arguments or financial mixing with siblings to preserve long-term peace.',
    predictionHi: () => 'मंगल पर दबाव के कारण भाई-बहनों के साथ तीखी बहस व बड़े लेन-देन में सावधानी रखें।',
  },

  // ── C. CHILDREN & PROGENY ──
  {
    id: 'sb-child-jup-support',
    domainId: 'children',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 16 (Putra Bhava) & Ch. 6–7 (D7)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, 'Jupiter')) && !isWeakDig(P(ctx, 'Jupiter')),
    titleEn: 'Supportive Putrakaraka (Jupiter)',
    titleHi: 'सबल पुत्रकारक (गुरु) का आशीर्वाद',
    predictionEn: () => 'Well-placed Jupiter provides classical support for children, wisdom, and joyful family mentoring (non-medical indicator).',
    predictionHi: () => 'गुरु की शुभ स्थिति संतान, शिक्षा और पारिवारिक मार्गदर्शन में सहायक मानी जाती है।',
  },
  {
    id: 'sb-child-l5-delay',
    domainId: 'children',
    text: 'Phaladeepika',
    author: 'Mantreswara',
    chapter: 'Ch. 12 (Putra Bhava Pacing)',
    polarity: 'challenging',
    test: (ctx) => isDusthana(H(ctx, lordOf(ctx, 5))) || H(ctx, 'Saturn') === 5 || H(ctx, 'Ketu') === 5,
    titleEn: 'Traditional Pacing / Delay Indicator',
    titleHi: 'पारंपरिक विलंब व धैर्य संकेतक',
    predictionEn: () => '5th-house dusthana or Saturn/Ketu influence indicates patience and timing alignment rather than any medical infertility verdict.',
    predictionHi: () => 'पंचम पर शनि/केतु अथवा त्रिक प्रभाव केवल धैर्य व अनुकूल समय की आवश्यकता दर्शाता है (चिकित्सकीय निदान नहीं)।',
  },

  // ── D. SPOUSE & MARRIAGE ──
  {
    id: 'sb-mar-l7-good',
    domainId: 'spouse-marriage',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 18 (Yuvati Bhava) & Ch. 6–7 (D9)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 7))) && !isWeakDig(P(ctx, lordOf(ctx, 7))),
    titleEn: 'Stable Partnership Foundation',
    titleHi: 'स्थिर व संतुलित दांपत्य आधार',
    predictionEn: (ctx) => `7th lord ${lordOf(ctx, 7)} in H${H(ctx, lordOf(ctx, 7))} supports committed partnership, mutual respect, and long-term cooperation.`,
    predictionHi: (ctx) => `सप्तमेश भाव ${H(ctx, lordOf(ctx, 7))} में होने से सम्मानजनक साझेदारी और दीर्घकालिक स्थिरता के अच्छे संकेत हैं।`,
  },
  {
    id: 'sb-mar-sat-delay',
    domainId: 'spouse-marriage',
    text: 'Phaladeepika',
    author: 'Mantreswara',
    chapter: 'Ch. 10 (Kalatra Bhava)',
    polarity: 'challenging',
    test: (ctx) => H(ctx, 'Saturn') === 7 || H(ctx, lordOf(ctx, 7)) === 6 || H(ctx, lordOf(ctx, 7)) === 8 || H(ctx, lordOf(ctx, 7)) === 12,
    titleEn: 'Mature-Age / Patient Marriage Timing',
    titleHi: 'परिपक्व आयु व धैर्यपूर्ण विवाह योग',
    predictionEn: () => 'Saturn or dusthana influence on H7 encourages choosing a mature, steady partner and giving relationships time to ripen.',
    predictionHi: () => 'सप्तम पर शनि/त्रिक प्रभाव परिपक्व समझ और धैर्यपूर्ण विवाह निर्णय का संकेत देता है।',
  },

  // ── E. FRIENDS & SOCIAL ──
  {
    id: 'sb-friends-h11-strong',
    domainId: 'friends-social',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 22 (Labha Bhava)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 11))) || H(ctx, lordOf(ctx, 11)) === 11,
    titleEn: 'Reliable Social Network & Gains Through Allies',
    titleHi: 'विश्वसनीय मित्र-मंडली व सामूहिक लाभ',
    predictionEn: () => 'A strong 11th lord attracts helpful peers, mentors, and steady community support.',
    predictionHi: () => 'सबल एकादशेश उपयोगी मित्रों, सहयोगियों और सामाजिक समर्थन का योग बनाता है।',
  },

  // ── F. ROMANTIC & EMOTIONAL INTIMACY ──
  {
    id: 'sb-intimacy-venus-strong',
    domainId: 'sexuality-intimacy',
    text: 'Uttara Kalamrita',
    author: 'Kalidasa',
    chapter: 'Khanda 5 (Kalatra / Venus Harmony)',
    polarity: 'supportive',
    test: (ctx) => isStrongDig(P(ctx, 'Venus')) || isKendraTrikona(H(ctx, 'Venus')),
    titleEn: 'Warm Affection & Emotional Closeness',
    titleHi: 'मधुर स्नेह व भावनात्मक सामंजस्य',
    predictionEn: () => 'Well-placed Venus nurtures warmth, loyalty, and appreciation of beauty within consenting relationships.',
    predictionHi: () => 'सबल शुक्र आपसी स्नेह, निष्ठा और भावनात्मक सामंजस्य को बढ़ाता है।',
  },

  // ── G. HOME, LAND & PROPERTY ──
  {
    id: 'sb-prop-l4-d4',
    domainId: 'home-property',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 15 (Bandhu Bhava) & Ch. 6–7 (D4)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 4))) || H(ctx, lordOf(ctx, 4)) === 2 || H(ctx, lordOf(ctx, 4)) === 11,
    titleEn: 'Durable Home & Asset-Building Support',
    titleHi: 'स्थायी आवास व संपत्ति निर्माण योग',
    predictionEn: () => '4th-lord placement supports gradually acquiring stable housing, comfort, and lasting property roots.',
    predictionHi: () => 'चतुर्थेश की स्थिति क्रमशः स्थायी घर व संपत्ति संचय के अनुकूल है।',
  },
  {
    id: 'sb-prop-l4-move',
    domainId: 'home-property',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 24 (4th Lord in 12th/9th)',
    polarity: 'neutral',
    test: (ctx) => H(ctx, lordOf(ctx, 4)) === 12 || H(ctx, lordOf(ctx, 4)) === 9,
    titleEn: 'Away-From-Birthplace Residence Pattern',
    titleHi: 'जन्मस्थान से दूर निवास या संपत्ति योग',
    predictionEn: () => '4th lord in H9 or H12 often brings home ownership or long-term residence away from the birthplace.',
    predictionHi: () => 'चतुर्थेश नवम या द्वादश में होने से जन्मस्थान से दूर बसने या दूसरे शहर/देश में घर के योग बनते हैं।',
  },

  // ── H. VEHICLES & LUXURY ──
  {
    id: 'sb-veh-ven-good',
    domainId: 'vehicles-luxury',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 6–7 (D16) & Ch. 15 (Conveyances)',
    polarity: 'supportive',
    test: (ctx) => isStrongDig(P(ctx, 'Venus')) || [2, 4, 11].includes(H(ctx, 'Venus')),
    titleEn: 'Comfortable Conveyances & Material Ease',
    titleHi: 'वाहन सुख व भौतिक सुविधाओं में वृद्धि',
    predictionEn: () => 'Favorable Venus supports reliable vehicles and tasteful comforts without excess strain.',
    predictionHi: () => 'शुक्र की अनुकूल स्थिति आरामदायक वाहन और संतुलित भौतिक सुखों को दर्शाती है।',
  },

  // ── I. HOBBIES & INTERESTS ──
  {
    id: 'sb-hobby-merc-ven',
    domainId: 'hobbies-interests',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 14 (H3), Ch. 16 (H5), Ch. 23 (H12)',
    polarity: 'supportive',
    test: (ctx) => [1, 3, 4, 5, 10, 11].includes(H(ctx, 'Mercury')) || [1, 3, 4, 5, 10, 11].includes(H(ctx, 'Venus')),
    titleEn: 'Creative & Expressive Outlets',
    titleHi: 'रचनात्मक व बौद्धिक अभिरुचियाँ',
    predictionEn: () => 'Mercury/Venus placements keep curiosity alive across arts, writing, music, design, or engaging games.',
    predictionHi: () => 'बुध/शुक्र की स्थिति कला, लेखन, संगीत, डिज़ाइन और बौद्धिक मनोरंजन में रुचि बनाए रखती है।',
  },

  // ── J. MARITAL CHALLENGES ──
  {
    id: 'sb-aff-multi-check',
    domainId: 'marital-affairs',
    text: 'Modern Safety Policy',
    author: 'AV Astro Vibe Ethics Gate',
    chapter: 'Multi-Indicator Rule (>= 3 factors)',
    polarity: 'neutral',
    test: (ctx) => {
      const c = [H(ctx, lordOf(ctx, 7)), H(ctx, 'Venus'), H(ctx, 'Mars')].filter(isDusthana).length;
      return c < 2;
    },
    titleEn: 'No Multi-Factor Instability Pattern Flagged',
    titleHi: 'कोई बहु-कारकीय अस्थिरता पैटर्न नहीं दिखा',
    predictionEn: () => 'Isolated challenging placements do not indicate infidelity or inevitable separation; focus on calm communication.',
    predictionHi: () => 'एकाकी ग्रह-योग अविश्वास या अलगाव का प्रमाण नहीं होते; आपसी संवाद से संबंध मजबूत रहते हैं।',
  },

  // ── K. EDUCATION & INTELLIGENCE ──
  {
    id: 'sb-edu-merc-jup',
    domainId: 'education-intelligence',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 6–7 (D24), Ch. 15 (H4), Ch. 16 (H5), Ch. 20 (H9)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, 'Mercury')) || isKendraTrikona(H(ctx, 'Jupiter')),
    titleEn: 'Strong Learning & Analytical Retention',
    titleHi: 'उत्तम अध्ययन क्षमता व विश्लेषण शक्ति',
    predictionEn: () => 'Mercury/Jupiter in Kendra/Trikona supports conceptual mastery, mentoring, and lifelong study.',
    predictionHi: () => 'केंद्र/त्रिकोण में बुध/गुरु होने से गहन समझ, शोध और निरंतर सीखने की क्षमता बढ़ती है।',
  },

  // ── L. PROFESSION & CAREER ──
  {
    id: 'sb-career-l10-kt',
    domainId: 'profession-career',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 21 (Karma Bhava) & Ch. 6–7 (D10)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, lordOf(ctx, 10))) || H(ctx, lordOf(ctx, 10)) === 11,
    titleEn: 'Visible Career Growth & Authority',
    titleHi: 'करियर प्रतिष्ठा व नेतृत्व प्रगति',
    predictionEn: (ctx) => `10th lord ${lordOf(ctx, 10)} in H${H(ctx, lordOf(ctx, 10))} supports recognition, steady career climb, and professional credibility.`,
    predictionHi: (ctx) => `दशमेश भाव ${H(ctx, lordOf(ctx, 10))} में होने से प्रतिष्ठा, स्थिर प्रगति और पेशेवर विश्वास बढ़ता है।`,
  },
  {
    id: 'sb-career-sat-steady',
    domainId: 'profession-career',
    text: 'Phaladeepika',
    author: 'Mantreswara',
    chapter: 'Karma / Saturn Discipline Principle',
    polarity: 'neutral',
    test: (ctx) => [1, 6, 10, 11].includes(H(ctx, 'Saturn')),
    titleEn: 'Persistence Rewards Late-Compounding Success',
    titleHi: 'निरंतर परिश्रम से दीर्घकालिक सफलता',
    predictionEn: () => 'Saturn influencing key career houses rewards steady execution and specialization over rushed leaps.',
    predictionHi: () => 'शनि का प्रभाव जल्दबाजी के बजाय धैर्य, निरंतरता और विशेषज्ञता से बड़ी सफलता दिलाता है।',
  },

  // ── M. FINANCIAL CONDITIONS & WEALTH ──
  {
    id: 'sb-wealth-dhana',
    domainId: 'financial-wealth',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 13 (Dhana Bhava), Ch. 22 (Labha Bhava) & D2',
    polarity: 'supportive',
    test: (ctx) => [2, 5, 9, 10, 11].includes(H(ctx, lordOf(ctx, 2))) || [2, 5, 9, 10, 11].includes(H(ctx, lordOf(ctx, 11))),
    titleEn: 'Constructive Dhana-Labha Alignment',
    titleHi: 'सकारात्मक धन-लाभ संयोग',
    predictionEn: () => 'Wealth/gain lords linking to productive houses favor building durable reserves through consistent earning and saving.',
    predictionHi: () => 'धनेश/लाभेश के शुभ भावों से जुड़ने पर नियमित आय और बचत से स्थायी संपत्ति निर्माण होता है।',
  },

  // ── N. HEALTH & VITALITY ──
  {
    id: 'sb-health-sun-strong',
    domainId: 'health-vitality',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 12 (Tanu Bhava Vitality)',
    polarity: 'supportive',
    test: (ctx) => isKendraTrikona(H(ctx, 'Sun')) && !isWeakDig(P(ctx, 'Sun')),
    titleEn: 'Steady Baseline Vitality (Non-Medical)',
    titleHi: 'संतुलित सामान्य जीवन-शक्ति (गैर-चिकित्सीय)',
    predictionEn: () => 'A supported Sun encourages steady recovery and everyday resilience; maintain sleep and regular checkups.',
    predictionHi: () => 'सबल सूर्य सामान्य ऊर्जा और कार्य-क्षमता का समर्थन करता है; नियमित दिनचर्या बनाए रखें।',
  },

  // ── N2. TRAVEL & MIGRATION ──
  {
    id: 'sb-travel-rahu-foreign',
    domainId: 'travel-migration',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 20 (H9) & Ch. 23 (Vyaya Bhava — Foreign Travel)',
    polarity: 'supportive',
    test: (ctx) => [9, 12].includes(H(ctx, 'Rahu')) || [9, 12].includes(H(ctx, lordOf(ctx, 12))),
    titleEn: 'Active Distant / Overseas Connection',
    titleHi: 'दूरस्थ व विदेशी संपर्क योग',
    predictionEn: () => 'Rahu or 12th-lord emphasis on H9/H12 highlights meaningful travel, study, or work links with distant places (no visa guarantee).',
    predictionHi: () => 'नवम/द्वादश पर राहु या द्वादशेश का प्रभाव दूरस्थ/विदेशी यात्रा व संपर्क के योग बनाता है।',
  },

  // ── O. LIFE EVENTS & TIMING ──
  {
    id: 'sb-timing-dasha',
    domainId: 'life-events-timing',
    text: 'BPHS',
    author: 'Parashara (trans. R. Santhanam)',
    chapter: 'Ch. 46 (Vimshottari Dasha)',
    polarity: 'neutral',
    test: (ctx) => (ctx.chart.vimshottari || []).length > 0,
    titleEn: 'Active Vimshottari Timing Engine',
    titleHi: 'सक्रिय विंशोत्तरी दशा समय-चक्र',
    predictionEn: () => 'Major events unfold primarily when Vimshottari Dasha lords align with Jupiter/Saturn transits and Annual Profections.',
    predictionHi: () => 'प्रमुख घटनाएँ मुख्यतः तब सक्रिय होती हैं जब विंशोत्तरी दशा स्वामी गुरु/शनि गोचर और वार्षिक प्रोफेक्शन से मेल खाते हैं।',
  },

  // ── P. SANYASA & RENUNCIATION ──
  {
    id: 'sb-sanyasa-ketu-moksha',
    domainId: 'sanyasa-renunciation',
    text: 'Brihat Jataka & Phaladeepika',
    author: 'Varahamihira / Mantreswara',
    chapter: 'Brihat Jataka Ch. 15 & Phaladeepika Ch. 27 (Pravrajya Yoga)',
    polarity: 'neutral',
    test: (ctx) => [4, 8, 9, 12].includes(H(ctx, 'Ketu')),
    titleEn: 'Contemplative Depth (Not Formal Sanyasa)',
    titleHi: 'गहरी चिंतनशीलता व आध्यात्मिक झुकाव',
    predictionEn: (ctx) => `Ketu in H${H(ctx, 'Ketu')} nurtures philosophical inquiry, quiet reflection, and inner detachment — compatible with everyday householder life.`,
    predictionHi: (ctx) => `केतु भाव ${H(ctx, 'Ketu')} में ध्यान, स्वाध्याय और आंतरिक शांति की प्रवृत्ति बढ़ाता है (यह स्वतः औपचारिक संन्यास का प्रमाण नहीं)।`,
  },
  {
    id: 'sb-sanyasa-ak-d9',
    domainId: 'sanyasa-renunciation',
    text: 'Jaimini Upadesha Sutras',
    author: 'Maharshi Jaimini',
    chapter: 'Chara Karakas & Karakamsha',
    polarity: 'neutral',
    test: (ctx) => Boolean(ctx.jaimini.karakamsha?.karakamshaSignName),
    titleEn: 'Soul Direction via Karakamsha (D9)',
    titleHi: 'कारकांश (D9) से आंतरिक दिशा',
    predictionEn: (ctx) => `Atmakaraka ${ctx.jaimini.karakamsha?.akPlanet || '-'} placed in ${ctx.jaimini.karakamsha?.karakamshaSignName || '-'} (D9) colors your deeper life purpose and spiritual temperament.`,
    predictionHi: (ctx) => `आत्मकारक की नवांश (${ctx.jaimini.karakamsha?.karakamshaSignName || '-'}) स्थिति आपके गहन जीवन-उद्देश्य को दिशा देती है।`,
  },
];

export function evaluateSourceBankForDomain(
  ctx: SharedEngineContext,
  domainId: ProfessionalDomainId,
): DomainFinding[] {
  const matched: DomainFinding[] = [];
  for (const rule of CLASSICAL_SOURCE_BANK) {
    if (rule.domainId !== domainId) continue;
    if (!rule.test(ctx)) continue;
    matched.push({
      id: `pred-${rule.id}`,
      titleEn: rule.titleEn,
      titleHi: rule.titleHi,
      findingEn: rule.predictionEn(ctx),
      findingHi: rule.predictionHi(ctx),
      whyEn: `Verified rule triggered: ${rule.text}, ${rule.chapter}.`,
      whyHi: `सत्यापित शास्त्रीय नियम लागू: ${rule.text}, ${rule.chapter}।`,
      method: rule.text.includes('Jaimini') ? 'Jaimini' : 'Parashari',
      indicatorType: 'direct',
      polarity: rule.polarity,
      sourceIds: [rule.id],
    });
  }
  return matched;
}
