import { NAKSHATRAS } from './constants';
import { calculateChart } from './calculator';
import { scanLocalDayCandidateWindows, scanLocalDayCandidateWindowsBatch, type MuhurtaCandidateEvaluation, type MuhurtaDayScan } from './muhurtaCandidateEngine';
import { buildMuhurtaRuleContext } from './muhurtaRuleEvaluator';
import { DEFAULT_SETTINGS } from '../data/cities';
import type { ChartData } from './types';

export type MuhurtaCategoryGroup =
  | 'sanskaras'
  | 'vivah_family'
  | 'vastu_construction'
  | 'business_assets'
  | 'politics_governance'
  | 'cinema_media_tech'
  | 'education_career_travel'
  | 'agriculture_health';

export type MuhurtaPurpose =
  // 16 Shodasha Sanskaras & Family
  | 'garbhadhana'
  | 'pumsavana'
  | 'simantonnayana'
  | 'jatakarma'
  | 'namkaran'
  | 'nishkramana'
  | 'annaprashana'
  | 'mundan'
  | 'karnavedha'
  | 'vidyarambha'
  | 'upanayana'
  | 'vedarambha'
  | 'keshanta'
  | 'samavartana'
  | 'marriage'
  | 'antyeshti'
  | 'sagaai'
  | 'vadhu_pravesh'
  // Vastu & Real Estate
  | 'bhoomi_pujan'
  | 'kupa_khanan'
  | 'dwar_sthapana'
  | 'griha_pravesh'
  | 'dev_pratishtha'
  | 'property'
  // Business, Finance & Assets
  | 'business'
  | 'company_registration'
  | 'bahikhata'
  | 'investment'
  | 'karz_mukti'
  | 'vehicle'
  | 'suvarna_ratna'
  // Governance, Politics & Elections
  | 'election_nomination'
  | 'oath_taking'
  | 'campaign_yatra'
  // Entertainment, Cinema & Digital Media
  | 'film_mahurat'
  | 'media_tech_launch'
  // Career, Education & Travel
  | 'job_joining'
  | 'kala_arambha'
  | 'travel'
  // Agriculture & Health
  | 'agriculture_plowing'
  | 'agriculture_harvest'
  | 'surgery'
  | 'medicine_start';

export interface AuspiciousWindow {
  startTime: string;
  endTime: string;
  muhurtaType: string;
  quality: 'Excellent' | 'Good' | 'Fair';
  lagna?: string;
  choghadiya?: string;
  hora?: string;
  isNight?: boolean;
}

export interface MuhurtaDayResult {
  date: string; // YYYY-MM-DD
  dayOfWeek: string;
  tithiName: string;
  tithiPaksha: 'Shukla' | 'Krishna';
  nakshatraName: string;
  yogaName: string;
  score: number; // 0..100
  verdict: 'Highly Auspicious' | 'Auspicious' | 'Moderate' | 'Avoid';
  verdictHi: string;
  rahuKalam: string;
  abhijitMuhurta: string;
  windows: AuspiciousWindow[];
  strengthsEn: string[];
  strengthsHi: string[];
  cautionsEn: string[];
  cautionsHi: string[];
}

export interface MuhurtaRuleSummary {
  category: MuhurtaCategoryGroup;
  rulingPlanetsEn: string;
  rulingPlanetsHi: string;
  favLagnasEn: string;
  favLagnasHi: string;
  keyExclusionsEn: string;
  keyExclusionsHi: string;
  ritualNoteEn: string;
  ritualNoteHi: string;
}

export interface MuhurtaReport {
  purpose: MuhurtaPurpose;
  purposeLabelEn: string;
  purposeLabelHi: string;
  startDate: string;
  endDate: string;
  scannedDays: number;
  bestDates: MuhurtaDayResult[];
  allResults: MuhurtaDayResult[];
  ruleSummary: MuhurtaRuleSummary;
}

export interface MuhurtaQuery {
  purpose: MuhurtaPurpose;
  startDate: string;
  endDate?: string;
  daysToScan?: number;
  latitude: number;
  longitude: number;
  timezone: string;
  natalMoonNakshatraIndex?: number;
  natalMoonSignIndex?: number;
}

interface PurposeDef {
  category: MuhurtaCategoryGroup;
  labelEn: string;
  labelHi: string;
  favTithis: number[];
  avoidTithis: number[];
  favNakshatras: number[]; // indices 0..26
  favVaras: number[]; // 0=Sun..6=Sat
  avoidKharmas?: boolean;
  avoidGuruShukraAst?: boolean;
  avoidBudhVakriAst?: boolean;
  preferUttarayana?: boolean;
  dishaShoolCheck?: boolean;
  rulingPlanetsEn: string;
  rulingPlanetsHi: string;
  favLagnasEn: string;
  favLagnasHi: string;
  keyExclusionsEn: string;
  keyExclusionsHi: string;
  ritualNoteEn: string;
  ritualNoteHi: string;
}

// 0 Ashwini, 3 Rohini, 4 Mrigashira, 6 Punarvasu, 7 Pushya, 11 U.Phalguni, 12 Hasta,
// 13 Chitra, 14 Swati, 16 Anuradha, 18 Mula, 20 U.Ashadha, 21 Shravana, 22 Dhanishta,
// 23 Shatabhisha, 25 U.Bhadrapada, 26 Revati
export const PURPOSE_META: Record<MuhurtaPurpose, PurposeDef> = {
  // === 1. SHODASHA SANSKARAS (16 RITES OF PASSAGE) ===
  garbhadhana: {
    category: 'sanskaras',
    labelEn: '1. Garbhadhana (Conception)',
    labelHi: '१. गर्भाधान संस्कार',
    favTithis: [2, 3, 5, 7, 10, 12, 13],
    avoidTithis: [4, 8, 9, 14, 15, 30],
    favNakshatras: [3, 4, 11, 12, 14, 16, 20, 21, 25, 26],
    favVaras: [1, 3, 4, 5],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Moon, Jupiter & Venus (5th & 9th Houses)',
    rulingPlanetsHi: 'चंद्र, गुरु व शुक्र (पंचम व नवम भाव)',
    favLagnasEn: 'Even Signs (Taurus, Cancer, Virgo, Scorpio, Capricorn, Pisces) with benefic Kendras',
    favLagnasHi: 'सम लग्न (वृषभ, कर्क, कन्या, मकर, मीन) एवं शुभ केंद्र',
    keyExclusionsEn: 'Avoid Parva/Amavasya, Rikta Tithis (4/9/14), and Guru/Shukra Ast',
    keyExclusionsHi: 'अमावस्या, पूर्णिमा, अष्टमी, चतुर्दशी व गुरु-शुक्र अस्त वर्जित',
    ritualNoteEn: 'Pre-Natal Sanskara #1: Sacred prayer and sankalpa for a healthy, virtuous child; avoid first 4–10 days post-cycle & odd harsh stars.',
    ritualNoteHi: 'संस्कार १: स्वस्थ, तेजस्वी व सद्गुणी संतान हेतु संकल्प व गर्भाधान विधि।',
  },
  pumsavana: {
    category: 'sanskaras',
    labelEn: '2. Pumsavana (Fetal Protection)',
    labelHi: '२. पुंसवन संस्कार (गर्भ रक्षा)',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 21, 26],
    favVaras: [0, 2, 4],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Moon, Jupiter & Mars (Vitality & Protection)',
    rulingPlanetsHi: 'चंद्र, गुरु व मंगल (प्राण शक्ति व गर्भ रक्षा)',
    favLagnasEn: 'Dual or Fixed Lagna with strong 5th Lord & unafflicted Moon',
    favLagnasHi: 'द्विस्वभाव या स्थिर लग्न, बली पंचमेश व शुभ चंद्र',
    keyExclusionsEn: 'Performed in 2nd or 3rd month of pregnancy; avoid Bhadra & Rikta Tithis',
    keyExclusionsHi: 'गर्भ के द्वितीय/तृतीय माह में करें; भद्रा व रिक्ता तिथि टालें',
    ritualNoteEn: 'Pre-Natal Sanskara #2: Performed during the 2nd–3rd month of pregnancy for fetal vitality and safe gestation.',
    ritualNoteHi: 'संस्कार २: गर्भ के २-३ मास में शिशु के सुरक्षित विकास व आरोग्य हेतु किया जाता है।',
  },
  simantonnayana: {
    category: 'sanskaras',
    labelEn: '3. Simantonnayana (Baby Shower)',
    labelHi: '३. सीमन्तोन्नयन (गोद भराई)',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 6, 7, 12, 21, 26],
    favVaras: [1, 3, 4, 5],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Moon & Venus (Mother’s Peace & Joy)',
    rulingPlanetsHi: 'चंद्र व शुक्र (माता का मानसिक सुख व शांति)',
    favLagnasEn: 'Taurus, Cancer, Leo, Libra or Sagittarius with Moon in Kendra',
    favLagnasHi: 'वृषभ, कर्क, तुला, धनु लग्न व केंद्र में चंद्रमा',
    keyExclusionsEn: 'Observed in 4th, 6th, or 8th month; avoid eclipses & Gandanta',
    keyExclusionsHi: 'गर्भ के ४, ६ या ८वें माह में; ग्रहण व गंडांत नक्षत्र वर्जित',
    ritualNoteEn: 'Pre-Natal Sanskara #3: Traditional hair-parting & blessings between 4th–8th month for maternal calmness.',
    ritualNoteHi: 'संस्कार ३: गर्भावस्था के ४ से ८ माह में गर्भवती माता के आनंद व मानसिक शांति हेतु।',
  },
  jatakarma: {
    category: 'sanskaras',
    labelEn: '4. Jatakarma (Birth Rites)',
    labelHi: '४. जातकर्म संस्कार (जन्म विधि)',
    favTithis: [1, 2, 3, 5, 7, 10, 11, 12, 13, 15],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 25, 26],
    favVaras: [1, 3, 4, 5, 0],
    rulingPlanetsEn: 'Mercury & Jupiter (Intellect — Medha Janana)',
    rulingPlanetsHi: 'बुध व गुरु (मेधा-जनन एवं आयुष्य प्रार्थना)',
    favLagnasEn: 'Performed immediately post-birth; note birth Nakshatra for Shanti if Gandanta/Mula',
    favLagnasHi: 'जन्म के तुरंत बाद; गंडमूल नक्षत्र होने पर सत्ताईसा/मूल शांति नियम देखें',
    keyExclusionsEn: 'No delay for Jatakarma itself; screen Janma Nakshatra dosha for later rites',
    keyExclusionsHi: 'जन्म के तुरंत बाद किया जाता है; आगे के संस्कारों हेतु नक्षत्र शुद्धि देखें',
    ritualNoteEn: 'Childhood Sanskara #4: Welcoming newborn with Vedic mantras and touching honey/ghee (Medha Janana).',
    ritualNoteHi: 'संस्कार ४: नवजात शिशु के स्वागत, वेद मंत्र श्रवण व मधु-घृत प्राशन विधि।',
  },
  namkaran: {
    category: 'sanskaras',
    labelEn: '5. Namakarana (Naming Ceremony)',
    labelHi: '५. नामकरण संस्कार',
    favTithis: [1, 2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26],
    favVaras: [1, 3, 4, 5],
    rulingPlanetsEn: 'Moon & Mercury (Speech, Identity & Fame)',
    rulingPlanetsHi: 'चंद्र व बुध (वाणी, नाम व यश)',
    favLagnasEn: 'Dual or Fixed daytime Lagna with benefics in Kendras/Trikonas',
    favLagnasHi: 'द्विस्वभाव/स्थिर लग्न, केंद्र में शुभ ग्रह व मजबूत चंद्र-बुध',
    keyExclusionsEn: 'Traditional 11th/12th/101st day post-birth; avoid Rikta (4/9/14), Amavasya & Bhadra',
    keyExclusionsHi: 'जन्म से ११, १२ या १०१वें दिन; रिक्ता तिथि, अमावस्या व भद्रा वर्जित',
    ritualNoteEn: 'Childhood Sanskara #5: Select formal name beginning with the Janma Nakshatra Pada Akshara during clean daytime Tithi.',
    ritualNoteHi: 'संस्कार ५: जन्म नक्षत्र पाद के नामाक्षर अनुसार शुभ नामकरण विधि।',
  },
  nishkramana: {
    category: 'sanskaras',
    labelEn: '6. Nishkramana (First Outing)',
    labelHi: '६. निष्क्रमण संस्कार (प्रथम बाहर भ्रमण)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 14, 16, 21, 26],
    favVaras: [0, 1, 3, 4, 5],
    rulingPlanetsEn: 'Sun & Moon (Vitality & Nature Harmony)',
    rulingPlanetsHi: 'सूर्य व चंद्र (सूर्य-चंद्र दर्शन व आरोग्य)',
    favLagnasEn: 'Daytime Shukla Paksha Sun/Jupiter signs for first sunlight darshan',
    favLagnasHi: 'शुक्ल पक्ष के दिन के समय में शुभ सूर्य/गुरु लग्न',
    keyExclusionsEn: 'Performed in 3rd or 4th month; avoid fierce/Tikshna stars & Disha Shool direction',
    keyExclusionsHi: 'तीसरे या चौथे माह में; क्रूर नक्षत्र, वर्षा/आंधी व दिशा शूल टालें',
    ritualNoteEn: 'Childhood Sanskara #6: Infant is taken outdoors for the first time around month 3–4 to behold Sun and Moon.',
    ritualNoteHi: 'संस्कार ६: तीसरे-चौथे माह में शिशु को प्रथम बार घर से बाहर सूर्य-चंद्र दर्शन कराना।',
  },
  annaprashana: {
    category: 'sanskaras',
    labelEn: '7. Annaprashana (First Solid Food)',
    labelHi: '७. अन्नप्राशन संस्कार (प्रथम अन्न)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26],
    favVaras: [1, 3, 4, 5],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Moon & 2nd House Lord (Digestion & Nourishment)',
    rulingPlanetsHi: 'चंद्रमा व द्वितीयेश (पाचन, अन्न व पोषण)',
    favLagnasEn: '2nd house & Moon unafflicted; avoid 10th house malefics',
    favLagnasHi: 'द्वितीय भाव व चंद्र दोष-रहित; मीन, कन्या या धनु लग्न उत्तम',
    keyExclusionsEn: 'Even months (6,8,10,12) for boys, odd months (5,7,9,11) for girls; avoid Ardra/Ashlesha/Jyeshtha/Mula, Vyatipata/Vaidhriti',
    keyExclusionsHi: 'बालक हेतु सम मास (६,८,१०,१२), बालिका हेतु विषम मास (५,७,९,११); तीक्ष्ण/उग्र नक्षत्र व व्यतीपात/वैधृति वर्जित',
    ritualNoteEn: 'Childhood Sanskara #7: First feeding of sweet rice (Kheer/Payasam) around month 5–12.',
    ritualNoteHi: 'संस्कार ७: प्रथम बार शिशु को खीर या पके हुए अन्न का प्राशन कराना।',
  },
  mundan: {
    category: 'sanskaras',
    labelEn: '8. Chudakarana / Mundan (First Haircut)',
    labelHi: '८. चूड़ाकर्म / मुंडन संस्कार',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 6, 8, 9, 14, 30],
    favNakshatras: [0, 4, 6, 7, 12, 13, 14, 21, 22, 26],
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    preferUttarayana: true,
    rulingPlanetsEn: 'Jupiter, Moon & Mercury (Head/Mind Clarity)',
    rulingPlanetsHi: 'गुरु, चंद्र व बुध (मस्तिष्क शुद्धि व तेज)',
    favLagnasEn: 'Shukla Paksha Chara or Dwishwabhava Lagnas during Uttarayana',
    favLagnasHi: 'उत्तरायण शुक्ल पक्ष में चर व द्विस्वभाव लग्न',
    keyExclusionsEn: 'Odd years (1st, 3rd, 5th, 7th); avoid Saturday/Tuesday, Guru/Shukra Ast & Chaturmas',
    keyExclusionsHi: 'विषम वर्ष (१, ३, ५, ७); शनिवार/मंगलवार, खरमास व गुरु-शुक्र अस्त वर्जित',
    ritualNoteEn: 'Childhood Sanskara #8: First ceremonial head shave for hygiene, vitality, and mental clarity.',
    ritualNoteHi: 'संस्कार ८: बाल्यकाल में प्रथम केश मुंडन — आरोग्य, बल व बुद्धि शुद्धता हेतु।',
  },
  karnavedha: {
    category: 'sanskaras',
    labelEn: '9. Karnavedha (Ear Piercing)',
    labelHi: '९. कर्णवेध संस्कार (कान छेदन)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 4, 6, 7, 12, 13, 14, 21, 22, 26],
    favVaras: [1, 3, 4, 5],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Jupiter, Venus & Mercury (Acupressure & Ornaments)',
    rulingPlanetsHi: 'गुरु, शुक्र व बुध (स्वास्थ्य व अलंकरण)',
    favLagnasEn: 'Taurus, Gemini, Virgo, Libra, Sagittarius, Pisces with clean Lagna lord',
    favLagnasHi: 'गुरु व शुक्र के शुभ लग्न; सुबह के समय सर्वोत्तम',
    keyExclusionsEn: 'Usually 1st, 3rd, or 5th year; avoid Kharmas, Guru/Shukra Ast & Tuesday/Saturday',
    keyExclusionsHi: 'प्रथम/तृतीय/पंचम वर्ष में; खरमास, मंगलवार व शनिवार वर्जित',
    ritualNoteEn: 'Childhood Sanskara #9: Ceremonial ear piercing in morning hours for immune health and traditional adornment.',
    ritualNoteHi: 'संस्कार ९: शिशु के आरोग्य व परंपरा अनुसार प्रातःकाल कर्णवेध विधि।',
  },
  vidyarambha: {
    category: 'education_career_travel',
    labelEn: '10. Vidyarambha / Akshararambha',
    labelHi: '१०. विद्यारम्भ / अक्षरारम्भ संस्कार',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 15, 30],
    favNakshatras: [0, 6, 7, 12, 13, 14, 21, 26],
    favVaras: [0, 1, 3, 4, 5],
    avoidGuruShukraAst: true,
    preferUttarayana: true,
    rulingPlanetsEn: 'Mercury (Writing/Math) & Jupiter (Wisdom/Saraswati)',
    rulingPlanetsHi: 'बुध (लेखन/गणित) व गुरु (विद्या व माँ सरस्वती)',
    favLagnasEn: 'Gemini, Virgo, Sagittarius, Pisces (Dual signs) with 5th house strong',
    favLagnasHi: 'मिथुन, कन्या, धनु या मीन लग्न, मजबूत पंचम भाव',
    keyExclusionsEn: 'Often around age 5 on Vasant Panchami or Vijayadashami; avoid Budh Vakri, Pratipada/Rikta/Ashtami',
    keyExclusionsHi: 'वसंत पंचमी व विजयादशमी स्वयं सिद्ध हैं; बुध वक्री, प्रतिपदा व अष्टमी टालें',
    ritualNoteEn: 'Educational Sanskara #10: Introducing child to writing first sacred letters and numbers with blessings.',
    ritualNoteHi: 'संस्कार १०: लगभग ५ वर्ष की आयु में ॐ व वर्णमाला लेखन का शुभारंभ।',
  },
  upanayana: {
    category: 'sanskaras',
    labelEn: '11. Upanayana (Sacred Thread)',
    labelHi: '११. उपनयन / यज्ञोपवीत संस्कार',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 6, 8, 9, 14, 15, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 25, 26],
    favVaras: [0, 1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    preferUttarayana: true,
    rulingPlanetsEn: 'Jupiter (Guru) & Sun (Gayatri / Brilliance)',
    rulingPlanetsHi: 'गुरु व सूर्य (गायत्री दीक्षा व ब्रह्मतेज)',
    favLagnasEn: 'Jupiter/Mercury/Venus signs during Uttarayana morning hours',
    favLagnasHi: 'उत्तरायण काल (माघ से आषाढ़) में प्रातःकाल शुभ लग्न',
    keyExclusionsEn: 'Strictly observed in Uttarayana (Magha–Ashadha); avoid Dakshinayana, Guru/Sun/Venus Ast & Kharmas',
    keyExclusionsHi: 'मुख्यतः उत्तरायण में ही करें; दक्षिणायन, खरमास तथा गुरु/सूर्य अस्त वर्जित',
    ritualNoteEn: 'Educational Sanskara #11: Yajnopavita ceremony initiating Gayatri mantra & structured Vedic learning (check child + father Tarabala).',
    ritualNoteHi: 'संस्कार ११: गायत्री उपदेश, यज्ञोपवीत धारण एवं गुरु के सान्निध्य में विद्या प्रारंभ।',
  },
  vedarambha: {
    category: 'education_career_travel',
    labelEn: '12. Vedarambha (Vedic Study Start)',
    labelHi: '१२. वेदारम्भ संस्कार',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [1, 4, 8, 9, 14, 30],
    favNakshatras: [0, 6, 7, 12, 13, 14, 16, 21, 26],
    favVaras: [1, 3, 4, 5],
    avoidGuruShukraAst: true,
    preferUttarayana: true,
    rulingPlanetsEn: 'Jupiter & Mercury (Scriptural Memory & Articulation)',
    rulingPlanetsHi: 'गुरु व बुध (वेद पाठ, स्मरण व उच्चारण)',
    favLagnasEn: 'Dual signs (Gemini, Virgo, Sagittarius, Pisces) with unafflicted 2nd/5th/9th houses',
    favLagnasHi: 'द्विस्वभाव लग्न व बली द्वितीय/पंचम/नवम भाव',
    keyExclusionsEn: 'Follows Upanayana; avoid Anadhyaya days (Pratipada, Ashtami, Chaturdashi, Amavasya)',
    keyExclusionsHi: 'उपनयन उपरांत; अनध्याय तिथि (प्रतिपदा, अष्टमी, अमावस्या) वर्जित',
    ritualNoteEn: 'Educational Sanskara #12: Formal commencement of Vedic and classical shastra recitation.',
    ritualNoteHi: 'संस्कार १२: उपनयन पश्चात् वेद व शास्त्रों के विधिवत अध्ययन का आरंभ।',
  },
  keshanta: {
    category: 'sanskaras',
    labelEn: '13. Keshanta / Godana (Coming of Age)',
    labelHi: '१३. केशान्त / गोदान संस्कार',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 4, 6, 7, 12, 13, 14, 21, 22, 26],
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Sun, Jupiter & Venus (Maturity & Dharma)',
    rulingPlanetsHi: 'सूर्य, गुरु व शुक्र (युवावस्था व संयम)',
    favLagnasEn: 'Uttarayana daytime benefic Lagnas matching Mundan Nakshatra rules',
    favLagnasHi: 'उत्तरायण शुक्ल पक्ष के सौम्य व शुभ लग्न',
    keyExclusionsEn: 'Age ~16; avoid Tuesday/Saturday, Dakshinayana & Rikta Tithis',
    keyExclusionsHi: 'लगभग १६ वर्ष की आयु में; मंगलवार/शनिवार व रिक्ता तिथि टालें',
    ritualNoteEn: 'Educational Sanskara #13: First beard shave (Keshanta) and sacred cow-charity (Godana) marking transition to adulthood.',
    ritualNoteHi: 'संस्कार १३: १६वें वर्ष में ब्रह्मचर्य की पूर्णता व युवावस्था प्रवेश पर केशान्त व गोदान।',
  },
  samavartana: {
    category: 'education_career_travel',
    labelEn: '14. Samavartana (Graduation)',
    labelHi: '१४. समावर्तन संस्कार (दीक्षांत)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 14, 16, 20, 21, 26],
    favVaras: [1, 3, 4, 5],
    preferUttarayana: true,
    rulingPlanetsEn: 'Jupiter (Guru Blessings) & 9th/10th Lords',
    rulingPlanetsHi: 'गुरु (आचार्य आशीर्वाद) व नवम-दशमेश',
    favLagnasEn: 'Chara or Fixed signs with strong 9th & 10th houses',
    favLagnasHi: 'चर व स्थिर लग्न, बली नवम व दशम भाव',
    keyExclusionsEn: 'Avoid Guru Ast, Kharmas & Bhadra Vishti',
    keyExclusionsHi: 'गुरु अस्त, खरमास व भद्रा विष्टि करण वर्जित',
    ritualNoteEn: 'Educational Sanskara #14: Completion of formal study (Snataka graduation) & returning home from Gurukula.',
    ritualNoteHi: 'संस्कार १४: गुरुकुल/शिक्षा पूर्ण कर स्नातक उपाधि व गृहस्थ जीवन की ओर प्रस्थान।',
  },
  marriage: {
    category: 'vivah_family',
    labelEn: '15. Vivah Muhurat (Marriage)',
    labelHi: '१५. विवाह मुहूर्त (पाणिग्रहण)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], // Rohini, Mrigashira, Magha, U.Phalguni, Hasta, Swati, Anuradha, Mula, U.Ashadha, U.Bhadra, Revati
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Venus, Jupiter & 7th/8th Houses (Shuddha Ashtama)',
    rulingPlanetsHi: 'शुक्र, गुरु एवं सप्तम/अष्टम भाव (शुद्ध अष्टम लग्न)',
    favLagnasEn: 'Taurus, Gemini, Virgo, Libra, Sagittarius, Aquarius with H7 & H8 clean of malefics',
    favLagnasHi: 'वृषभ, मिथुन, कन्या, तुला, धनु, कुंभ लग्न — ७वें व ८वें भाव पाप-मुक्त',
    keyExclusionsEn: 'Chaturmas (Ashadha–Kartika), Kharmas (Sun Sagittarius/Pisces), Guru/Shukra Ast, Latta/Jamitra/Kartari Doshas',
    keyExclusionsHi: 'चातुर्मास (आषाढ़-कार्तिक), खरमास, गुरु/शुक्र अस्त व भद्रा वर्जित',
    ritualNoteEn: 'Adult Sanskara #15: Calculated around Panigrahana/Saptapadi after Ashtakoot Gun Milan & Shuddha Ashtama Lagna.',
    ritualNoteHi: 'संस्कार १५: गुण मिलान पश्चात् पाणिग्रहण व सप्तपदी हेतु शुद्ध अष्टम विवाह लग्न।',
  },
  antyeshti: {
    category: 'sanskaras',
    labelEn: '16. Antyeshti & Panchaka Shanti Info',
    labelHi: '१६. अंत्येष्टि एवं पंचक-त्रिपुष्कर शांति नियम',
    favTithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13],
    avoidTithis: [],
    favNakshatras: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 26],
    favVaras: [0, 1, 2, 3, 4, 5, 6],
    rulingPlanetsEn: 'Sun, Moon & Saturn (Tarpan, Pinda & Shanti Vidi)',
    rulingPlanetsHi: 'सूर्य, चंद्र व शनि (तर्पण, पिंडदान व शांति विधान)',
    favLagnasEn: 'Daytime rites as prescribed by Garuda Purana & local Shraddha tradition',
    favLagnasHi: 'गरुड़ पुराण व कुल परंपरा अनुसार दिन के समय अंत्येष्टि व अस्थि संचय',
    keyExclusionsEn: 'Check if passing fell in Dhanishta–Revati Panchaka, Tripuskara, or Dwipuskara (putala vidhi / shanti advised)',
    keyExclusionsHi: 'धनिष्ठा से रेवती पंचक, त्रिपुष्कर या द्विपुष्कर योग होने पर पुतला दाह व शांति विधान देखें',
    ritualNoteEn: 'Final Sanskara #16: Respectful final rites; screens Panchaka & Tripuskara yogas so prescribed Vedic Shanti can be observed.',
    ritualNoteHi: 'संस्कार १६: अंतिम संस्कार एवं त्रिपुष्कर/पंचक शांति नियम मार्गदर्शन।',
  },

  // === 2. FAMILY, ENGAGEMENT & VADHUPRAVESH ===
  sagaai: {
    category: 'vivah_family',
    labelEn: 'Roka / Sagaai / Tilak (Engagement)',
    labelHi: 'सगाई / रोका / तिलक मुहूर्त',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 7, 11, 12, 14, 16, 20, 21, 25, 26],
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Venus, Moon & Mercury (Commitments & Joy)',
    rulingPlanetsHi: 'शुक्र, चंद्र व बुध (वाग्दान व पारिवारिक सौहार्द)',
    favLagnasEn: 'Fixed or Dual signs with benefics in Lagna, 2nd or 7th',
    favLagnasHi: 'स्थिर व द्विस्वभाव लग्न, केंद्र में शुभ ग्रह',
    keyExclusionsEn: 'Avoid Rikta Tithis, Kharmas, Guru/Shukra Ast & Bhadra',
    keyExclusionsHi: 'रिक्ता तिथि, खरमास, भद्रा व गुरु-शुक्र अस्त वर्जित',
    ritualNoteEn: 'Formal engagement (Vagdan / Tilak / Ring exchange) setting harmony between both families.',
    ritualNoteHi: 'वर-वधू के वाग्दान, तिलक व सगाई समारोह हेतु शुभ मुहूर्त।',
  },
  vadhu_pravesh: {
    category: 'vivah_family',
    labelEn: 'Vadhu Pravesh / Gauna',
    labelHi: 'वधू प्रवेश / गौना (द्विरागमन)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 7, 11, 12, 14, 16, 20, 21, 25, 26],
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Venus & Moon (4th & 7th House Bliss)',
    rulingPlanetsHi: 'शुक्र व चंद्र (चतुर्थ व सप्तम भाव गृहलक्ष्मी सुख)',
    favLagnasEn: 'Fixed signs (Taurus, Leo, Aquarius) with Moon strong & free of 6/8/12',
    favLagnasHi: 'स्थिर लग्न (वृषभ, सिंह, कुंभ) — केंद्र में शुभ ग्रह',
    keyExclusionsEn: 'Avoid Moon in H6/8/12, Disha Shool & Tuesday/Saturday',
    keyExclusionsHi: 'मंगलवार/शनिवार, अशुभ चंद्रबल व भद्रा वर्जित',
    ritualNoteEn: 'Bride’s auspicious ceremonial entry into the marital home or Gauna.',
    ritualNoteHi: 'नववधू के गृह प्रवेश एवं द्विरागमन हेतु मांगलिक मुहूर्त।',
  },

  // === 3. REAL ESTATE, VASTU & CONSTRUCTION ===
  griha_pravesh: {
    category: 'vastu_construction',
    labelEn: 'Griha Pravesh (Housewarming)',
    labelHi: 'गृह प्रवेश मुहूर्त (अपूर्व / सपूर्व)',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [3, 4, 11, 13, 16, 20, 25, 26], // Rohini, Mrigashira, U.Phalguni, Chitra, Anuradha, U.Ashadha, U.Bhadra, Revati
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Jupiter, Venus & Mars (4th House Stability & Vastu)',
    rulingPlanetsHi: 'गुरु, शुक्र व मंगल (चतुर्थ भाव व वास्तु स्थिरता)',
    favLagnasEn: 'Fixed Lagnas (Taurus, Leo, Scorpio, Aquarius) or Dual (Sagittarius, Pisces) for lasting residence',
    favLagnasHi: 'स्थिर लग्न (वृषभ, सिंह, वृश्चिक, कुंभ) — परिवार के स्थायी निवास हेतु श्रेष्ठ',
    keyExclusionsEn: 'Avoid Adhik Maas, Chaturmas, Kharmas, Guru/Shukra Ast, Eclipses & Panchak (for new Apoorva home)',
    keyExclusionsHi: 'अधिकमास, चातुर्मास, खरमास, गुरु-शुक्र अस्त, ग्रहण व रिक्ता तिथि वर्जित',
    ritualNoteEn: 'Applies to Apoorva (brand-new), Sapoorva (renovation return), and Dwandwah (rebuilt). Fixed Lagna ensures family stability.',
    ritualNoteHi: 'अपूर्व (नवीन घर), सपूर्व व द्वंद्व गृह प्रवेश हेतु; स्थिर लग्न स्थायी सुख प्रदान करता है।',
  },
  bhoomi_pujan: {
    category: 'vastu_construction',
    labelEn: 'Bhoomi Pujan & Shilanyas',
    labelHi: 'भूमि पूजन एवं शिलान्यास',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
    favVaras: [1, 3, 4, 5, 6],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Mars (Bhumi Karaka), Saturn & Jupiter',
    rulingPlanetsHi: 'मंगल (भूमि कारक), शनि व गुरु',
    favLagnasEn: 'Fixed signs (Taurus, Leo, Scorpio, Aquarius) with Vastu-Chakra corner dig check',
    favLagnasHi: 'स्थिर लग्न — ईशान/आग्नेय कोण नियम अनुसार नींव खोदना',
    keyExclusionsEn: 'Check Bhoomi Shayan / Rahu Mukha direction; avoid Panchak & Bhadra Vishti',
    keyExclusionsHi: 'भूमि शयन, राहु मुख विचार व भद्रा/पंचक दोष त्यागें',
    ritualNoteEn: 'Groundbreaking & foundation stone laying so construction finishes smoothly without obstacles.',
    ritualNoteHi: 'नींव पूजन व शिलान्यास हेतु — निर्माण कार्य निर्विघ्न पूर्ण होने के लिए।',
  },
  kupa_khanan: {
    category: 'vastu_construction',
    labelEn: 'Borewell / Well Digging (Kupa-Khanan)',
    labelHi: 'बोरवेल / कुआँ खुदाई (कूप-खनन)',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 7, 12, 16, 20, 21, 22, 23, 25, 26], // Watery/Sthir stars incl Shatabhisha, Revati, U.Bhadra, Rohini
    favVaras: [1, 3, 4, 5],
    rulingPlanetsEn: 'Moon & Venus (Watery Elements & Underground Flow)',
    rulingPlanetsHi: 'चंद्र व शुक्र (जल तत्व व भूमिगत जल स्रोत)',
    favLagnasEn: 'Watery signs (Cancer, Scorpio, Pisces) or Fixed Earth/Water with benefic in 4th/1st',
    favLagnasHi: 'जलीय लग्न (कर्क, वृश्चिक, मीन) एवं ईशान/उत्तर दिशा में खुदाई',
    keyExclusionsEn: 'Avoid Tuesday/Saturday & fiery Mars stars (Krittika/Bharani); dig in North/NE/East zone',
    keyExclusionsHi: 'मंगलवार/शनिवार व अग्नि नक्षत्र टालें; केवल उत्तर/ईशान/पूर्व में बोरवेल करें',
    ritualNoteEn: 'Traditional Jal-Shastra timing for borewells, wells, and underground water sumps.',
    ritualNoteHi: 'मीठे व प्रचुर जल स्रोत हेतु जलीय नक्षत्र व लग्न में कूप-खनन मुहूर्त।',
  },
  dwar_sthapana: {
    category: 'vastu_construction',
    labelEn: 'Main Door Installation (Dwar-Sthapana)',
    labelHi: 'मुख्य द्वार स्थापना (द्वार-स्थापन)',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 7, 11, 12, 13, 16, 20, 25, 26],
    favVaras: [1, 3, 4, 5],
    avoidKharmas: true,
    rulingPlanetsEn: 'Jupiter, Venus & Mercury (4th/2nd House Prosperity)',
    rulingPlanetsHi: 'गुरु, शुक्र व बुध (द्वार लक्ष्मी व गृह सुरक्षा)',
    favLagnasEn: 'Fixed or Dual Lagnas with benefic aspect on Lagna and 4th house',
    favLagnasHi: 'स्थिर लग्न एवं चौथे भाव में शुभ ग्रह की दृष्टि',
    keyExclusionsEn: 'Avoid Rikta Tithis, Shula/Vyatipata Yoga & Panchak',
    keyExclusionsHi: 'रिक्ता तिथि, पंचक व भद्रा वर्जित',
    ritualNoteEn: 'Installing the main entrance frame aligned with auspicious Vastu Dwara Padas.',
    ritualNoteHi: 'वास्तु पद अनुसार मुख्य प्रवेश द्वार की चौखट स्थापित करने हेतु।',
  },
  dev_pratishtha: {
    category: 'vastu_construction',
    labelEn: 'Deity Installation (Prana Pratishtha)',
    labelHi: 'देव प्राण-प्रतिष्ठा एवं मंदिर स्थापना',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 11, 12, 16, 20, 21, 25, 26],
    favVaras: [0, 1, 3, 4, 5],
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    preferUttarayana: true,
    rulingPlanetsEn: 'Jupiter (Temple/Sanctity) & Sun (Divinity)',
    rulingPlanetsHi: 'गुरु (देवालय/पवित्रता) व सूर्य (दिव्य तेज)',
    favLagnasEn: 'Fixed signs or Sagittarius/Pisces during Uttarayana Shukla Paksha',
    favLagnasHi: 'उत्तरायण शुक्ल पक्ष में स्थिर या धनु/मीन लग्न',
    keyExclusionsEn: 'Strictly avoid Dakshinayana (for public temples), Guru/Shukra Ast & Amavasya',
    keyExclusionsHi: 'दक्षिणायन, गुरु-शुक्र अस्त, मलमास व ग्रहण सूतक वर्जित',
    ritualNoteEn: 'Sacred Prana Pratishtha installation of home Puja altar Vigraha or temple deity.',
    ritualNoteHi: 'मंदिर या गृह पूजा कक्ष में देव मूर्ति प्राण-प्रतिष्ठा हेतु उत्तम मुहूर्त।',
  },
  property: {
    category: 'business_assets',
    labelEn: 'Property / Land Purchase & Registry',
    labelHi: 'भूमि, मकान व फ्लैट क्रय / रजिस्ट्री',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [3, 4, 7, 11, 13, 14, 16, 20, 25],
    favVaras: [4, 5, 3, 1],
    rulingPlanetsEn: 'Mars (Land), Venus (Building) & Jupiter (4th/11th Houses)',
    rulingPlanetsHi: 'मंगल (भूमि), शुक्र (भवन) व गुरु (चतुर्थ-लाभ भाव)',
    favLagnasEn: 'Fixed signs (Taurus, Leo, Scorpio, Aquarius) for lasting title',
    favLagnasHi: 'स्थिर लग्न — संपत्ति के दीर्घकालिक स्वामित्व हेतु',
    keyExclusionsEn: 'Avoid Rikta Tithis (4/9/14), Bhadra Vishti & Parigha Yoga',
    keyExclusionsHi: 'रिक्ता तिथि, भद्रा व विष्टी करण वर्जित',
    ritualNoteEn: 'Signing property deeds, Bayana agreement, or court registry for plots, flats, and commercial land.',
    ritualNoteHi: 'प्लॉट, मकान, दुकान या फ्लैट के अनुबंध व रजिस्ट्री हेतु शुद्ध तिथि।',
  },

  // === 4. BUSINESS, FINANCE & ASSETS ===
  business: {
    category: 'business_assets',
    labelEn: 'Shop / Office Opening (Vyapar Arambha)',
    labelHi: 'नया व्यापार / दुकान व ऑफिस उद्घाटन',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 13, 14, 16, 20, 21, 22, 26],
    favVaras: [1, 3, 4, 5],
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Mercury (Commerce), Jupiter (Expansion) & Venus (2nd/10th/11th Houses)',
    rulingPlanetsHi: 'बुध (व्यापार), गुरु (वृद्धि) व शुक्र (२/१०/११ भाव)',
    favLagnasEn: 'Fixed Lagnas (Taurus, Leo, Scorpio, Aquarius) with strong 10th & 11th houses',
    favLagnasHi: 'स्थिर लग्न तथा मजबूत कर्म (१०वां) व लाभ (११वां) भाव',
    keyExclusionsEn: 'Avoid Rahu Kaal, Yamaganda, Gulika, Vishkumbha/Parigha Yoga & Budh Vakri',
    keyExclusionsHi: 'राहु काल, यमगंड, गुलिक, बुध वक्री व परिघ योग वर्जित',
    ritualNoteEn: 'Shop/office inauguration prefers Fixed Lagna & Pushya/Rohini/Uttara stars for steady growth.',
    ritualNoteHi: 'स्थायी व्यापार वृद्धि हेतु स्थिर लग्न व पुष्य/रोहिणी/हस्त/रेवती नक्षत्र श्रेष्ठ।',
  },
  company_registration: {
    category: 'business_assets',
    labelEn: 'Company Registration & Contracts',
    labelHi: 'कंपनी पंजीकरण व व्यावसायिक अनुबंध',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 13, 14, 16, 21, 26],
    favVaras: [3, 4, 5, 1],
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Mercury (Agreements) & Saturn (Legal Structure)',
    rulingPlanetsHi: 'बुध (अनुबंध/दस्तावेज़) व शनि (कानूनी स्थायित्व)',
    favLagnasEn: 'Gemini, Virgo, Taurus, Libra with Mercury direct & unafflicted 10th',
    favLagnasHi: 'मिथुन, कन्या, वृषभ या तुला लग्न — बुध मार्गी व अ-अस्त हो',
    keyExclusionsEn: 'Strictly avoid Mercury Retrograde/Combust, Bhadra & Rikta Tithis',
    keyExclusionsHi: 'बुध वक्री/अस्त होने पर अनुबंध हस्ताक्षर व कंपनी पंजीकरण टालें',
    ritualNoteEn: 'Incorporation filings, MoUs, partnerships, and high-value commercial agreements.',
    ritualNoteHi: 'फर्म/कंपनी रजिस्ट्रेशन, पार्टनरशिप व बड़े समझौतों पर हस्ताक्षर हेतु।',
  },
  bahikhata: {
    category: 'business_assets',
    labelEn: 'Bahikhata / Accounting Ledger Pujan',
    labelHi: 'बहीखाता / चोपड़ा पूजन मुहूर्त',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 9, 14],
    favNakshatras: [0, 3, 7, 12, 13, 14, 16, 21, 26],
    favVaras: [3, 4, 5, 1],
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Mercury (Accounts) & Jupiter (Wealth Dharma)',
    rulingPlanetsHi: 'बुध (लेखा-जोखा) व गुरु (लक्ष्मी वृद्धि)',
    favLagnasEn: 'Fixed Lagnas (Taurus, Leo, Scorpio) with benefics in 2nd & 11th houses',
    favLagnasHi: 'स्थिर लग्न (वृषभ/सिंह/वृश्चिक) व द्वितीय/एकादश भाव में शुभ ग्रह',
    keyExclusionsEn: 'Avoid Rahu Kaal, Yamaganda & Mercury retrograde',
    keyExclusionsHi: 'राहु काल, यमगंड व बुध वक्री त्यागें',
    ritualNoteEn: 'Opening new fiscal books, ERP ledgers, cashbox worship, and Pushya Nakshatra Bahikhata.',
    ritualNoteHi: 'नवीन वित्तीय वर्ष की बहीखाता, तिजोरी व लेखा आरंभ पूजन हेतु।',
  },
  investment: {
    category: 'business_assets',
    labelEn: 'Investments & Liquidity (Dhana Nivesh)',
    labelHi: 'धन निवेश व वित्तीय कार्य',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 12, 13, 14, 21, 26],
    favVaras: [3, 4, 5],
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Jupiter, Mercury & Venus (2nd, 5th & 11th Houses)',
    rulingPlanetsHi: 'गुरु, बुध व शुक्र (धन, सट्टा/शेयर व लाभ भाव)',
    favLagnasEn: 'Chara/Swift stars (Ashwini, Pushya, Hasta) for liquidity; Fixed stars for FD/Gold',
    favLagnasHi: 'शीघ्र लाभ हेतु क्षिप्र नक्षत्र; दीर्घकालिक निवेश हेतु रोहिणी/पुष्य/उत्तरा',
    keyExclusionsEn: 'Avoid Vishkumbha/Parigha/Vyatipata Yoga & Rahu Kalam',
    keyExclusionsHi: 'राहु काल, भद्रा व विष्कुंभ/परिघ योग में बड़ा निवेश न करें',
    ritualNoteEn: 'Long-term portfolio allocation, capital deployment, and financial commitments.',
    ritualNoteHi: 'म्यूचुअल फंड, बॉन्ड व पूंजी निवेश आरंभ करने हेतु शुभ समय।',
  },
  karz_mukti: {
    category: 'business_assets',
    labelEn: 'Loan Repayment / Debt Clearance',
    labelHi: 'कर्ज मुक्ति / ऋण चुकता (मंगलवार)',
    favTithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 6, 7, 12, 14, 16, 21, 26],
    favVaras: [2, 3], // Tuesday especially famous for first EMI / debt repayment!
    rulingPlanetsEn: 'Mars & Mercury (6th House Clearance — never take loans on Tuesday!)',
    rulingPlanetsHi: 'मंगल व बुध (षष्ठ भाव ऋण शुद्धि — मंगलवार को नया कर्ज न लें, केवल चुकाएँ!)',
    favLagnasEn: 'Chara signs (Aries, Cancer, Libra, Capricorn) for rapid debt clearance',
    favLagnasHi: 'चर लग्न एवं मंगलवार (प्रथम किश्त / कर्ज चुकता करने हेतु सर्वश्रेष्ठ)',
    keyExclusionsEn: 'Never borrow new debt on Tuesday or in Hasta/Vriddhi/Chara; use these days solely to repay!',
    keyExclusionsHi: 'मंगलवार को नया ऋण कभी न लें; यह दिन पुराना कर्ज उतारने हेतु रामबाण है',
    ritualNoteEn: 'Initiating debt repayment / first EMI clearance — classical Rin-Mochaka Mangal rule.',
    ritualNoteHi: 'पहली किश्त या बकाया कर्ज चुकाने का शुभारंभ — शीघ्र ऋण मुक्ति हेतु।',
  },
  vehicle: {
    category: 'business_assets',
    labelEn: 'Vehicle Purchase Dates (Vahan Kraya)',
    labelHi: 'वाहन क्रय मुहूर्त (नई गाड़ी / कार / बाइक)',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 6, 7, 12, 14, 16, 21, 22, 23, 26],
    favVaras: [1, 3, 4, 5, 0],
    rulingPlanetsEn: 'Venus (Vehicle Karaka), Moon & 4th Lord',
    rulingPlanetsHi: 'शुक्र (वाहन कारक), चंद्र व चतुर्थेश',
    favLagnasEn: 'Chara (Aries, Cancer, Libra, Capricorn) or Venus signs with clean 4th & 8th',
    favLagnasHi: 'चर लग्न एवं शुक्र के लग्न (वृषभ/तुला) — चतुर्थ व अष्टम भाव शुद्ध',
    keyExclusionsEn: 'Avoid Saturday/Tuesday (accidents caution), Rikta Tithis & Panchak',
    keyExclusionsHi: 'शनिवार व मंगलवार, रिक्ता तिथि व घातक नक्षत्र टालें',
    ritualNoteEn: 'Taking delivery or booking of cars, two-wheelers, tractors, and commercial fleet.',
    ritualNoteHi: 'नई कार, बाइक, ट्रैक्टर या वाहन की डिलीवरी व पूजा हेतु।',
  },
  suvarna_ratna: {
    category: 'business_assets',
    labelEn: 'Gold / Gemstone Purchase & Wearing',
    labelHi: 'सोना / आभूषण क्रय व रत्न धारण',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 14, 16, 21, 26], // Guru Pushya & Ravi Pushya golden for Suvarna!
    favVaras: [4, 5, 0, 1, 3],
    rulingPlanetsEn: 'Jupiter (Gold), Venus (Jewellery) & Sun',
    rulingPlanetsHi: 'गुरु (स्वर्ण), शुक्र (आभूषण) व सूर्य',
    favLagnasEn: 'Thursday + Pushya (Guru Pushya) or Sunday + Pushya (Ravi Pushya) unmatched for gold',
    favLagnasHi: 'गुरु पुष्य या रवि पुष्य योग, अन्यथा वृषभ/तुला/धनु लग्न',
    keyExclusionsEn: 'Match gemstone weekday to ruling planet (Yellow Sapphire->Thu, Emerald->Wed, Ruby->Sun)',
    keyExclusionsHi: 'रत्न धारण हेतु रत्न के स्वामी ग्रह का वार व शुक्ल पक्ष चुनें',
    ritualNoteEn: 'Buying bullion, wedding jewellery, and energizing Vedic Ratna rings/pendants.',
    ritualNoteHi: 'सोना-चांदी क्रय व विधिपूर्वक वैदिक रत्न धारण हेतु।',
  },

  // === 5. GOVERNANCE, POLITICS & ELECTIONS (RAJYABHISHEKA) ===
  election_nomination: {
    category: 'politics_governance',
    labelEn: 'Election Nomination Filing (Namankan)',
    labelHi: 'चुनाव नामांकन पर्चा दाखिल (राजयोग)',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 13, 16, 20, 21, 25, 26],
    favVaras: [0, 3, 4, 5],
    rulingPlanetsEn: 'Sun (Authority), Jupiter (Wisdom) & Mars (Executive Power)',
    rulingPlanetsHi: 'सूर्य (राजसत्ता), गुरु (नेतृत्व) व मंगल (विजय पराक्रम)',
    favLagnasEn: 'Fixed or Shirshodaya Lagnas (Taurus, Leo, Virgo, Libra, Scorpio, Aquarius) avoiding H6/8/12 Moon',
    favLagnasHi: 'स्थिर या शीर्षोदय लग्न (सिंह, वृश्चिक, कुंभ, वृषभ, कन्या, तुला) — चंद्रमा ६/८/१२ में न हो',
    keyExclusionsEn: 'Strictly avoid Rahu Kaal, Rikta Tithis (4/9/14), Moon in 6/8/12, and Paap-Kartari around Lagna',
    keyExclusionsHi: 'राहु काल, रिक्ता तिथि व लग्न के आसपास पाप-कर्तरी योग सख्ती से टालें',
    ritualNoteEn: 'Rajyabhisheka Political Rule: Time form submission to Returning Officer within Abhijit or Shirshodaya Lagna.',
    ritualNoteHi: 'चुनावी नामांकन पत्र जमा करने हेतु राज्याभिषेक एवं विजय मुहूर्त नियम।',
  },
  oath_taking: {
    category: 'politics_governance',
    labelEn: 'Oath-Taking / Coronation (Shapath Grahan)',
    labelHi: 'शपथ ग्रहण / राज्याभिषेक मुहूर्त',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 13, 16, 20, 21, 25, 26],
    favVaras: [0, 3, 4, 5],
    avoidGuruShukraAst: true,
    rulingPlanetsEn: 'Sun, Jupiter & Mars uncombusted; Benefics in Kendras (1,4,7,10) & Trikonas (5,9)',
    rulingPlanetsHi: 'अ-अस्त सूर्य, गुरु व मंगल; केंद्र (१,४,७,१०) व त्रिकोण (५,९) में शुभ ग्रह',
    favLagnasEn: 'Fixed or Shirshodaya signs (Leo, Taurus, Scorpio, Aquarius, Virgo, Libra) for full-term stability',
    favLagnasHi: 'स्थिर या शीर्षोदय लग्न — शासन के पूर्ण कार्यकाल व स्थायित्व हेतु',
    keyExclusionsEn: 'Avoid malefics in Lagna, Moon in 6th/8th/12th, Rikta Tithis (4/9/14) & Amavasya',
    keyExclusionsHi: 'लग्न में पापी ग्रह, ६/८/१२ में चंद्रमा, रिक्ता तिथि व अमावस्या वर्जित',
    ritualNoteEn: 'Classical Muhurta Chintamani Rajyabhisheka rules for Prime Ministers, Chief Ministers, Mayors & Board Presidents.',
    ritualNoteHi: 'प्रधानमंत्री, मुख्यमंत्री, मंत्रिपरिषद व अध्यक्षीय शपथ ग्रहण हेतु शास्त्रीय राजमुहूर्त।',
  },
  campaign_yatra: {
    category: 'politics_governance',
    labelEn: 'Rally, Manifesto & Rath Yatra Flag-Off',
    labelHi: 'चुनावी रैली, घोषणापत्र व यात्रा शुभारंभ',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 7, 12, 13, 14, 16, 21, 26],
    favVaras: [0, 3, 4, 5],
    dishaShoolCheck: true,
    rulingPlanetsEn: 'Sun, Mercury (Messaging) & Mars (Momentum)',
    rulingPlanetsHi: 'सूर्य, बुध (प्रचार-संपर्क) व मंगल (जनसमर्थन उत्साह)',
    favLagnasEn: 'Shirshodaya signs (Gemini, Leo, Virgo, Libra, Scorpio, Aquarius) + Amrit/Labh Choghadiya',
    favLagnasHi: 'शीर्षोदय लग्न व दिशा शूल रहित शुभ चौघड़िया',
    keyExclusionsEn: 'Check weekday Disha Shool direction before flagging off Yatras or opening party offices',
    keyExclusionsHi: 'रथ यात्रा या जनसंपर्क से पूर्व वार अनुसार दिशा शूल अवश्य जांचें',
    ritualNoteEn: 'Scheduling major public campaigns, party office openings, and announcement launches.',
    ritualNoteHi: 'बड़ी जनसभा, चुनावी घोषणापत्र व जनसंपर्क यात्रा प्रारंभ करने हेतु।',
  },

  // === 6. CINEMA, ENTERTAINMENT & DIGITAL MEDIA / TECH ===
  film_mahurat: {
    category: 'cinema_media_tech',
    labelEn: 'Film Mahurat Shot & OTT/Music Release',
    labelHi: 'फिल्म मुहूर्त शॉट, संगीत व ट्रेलर विमोचन',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 26],
    favVaras: [5, 4, 3, 1], // Friday (Venus) unmatched for Cinema!
    avoidKharmas: true,
    avoidGuruShukraAst: true,
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Venus (Cinema/Glamour), Mercury (Script/Publicity) & Moon (Audience Connect)',
    rulingPlanetsHi: 'शुक्र (सिनेमा/कला), बुध (संवाद/प्रचार) व चंद्र (जनता से जुड़ाव)',
    favLagnasEn: 'Taurus, Libra (Venus), Gemini, Virgo with strong 3rd, 5th, 10th & 11th houses',
    favLagnasHi: 'वृषभ, तुला, मिथुन या कन्या लग्न — ३, ५, १० व ११वें भाव मजबूत',
    keyExclusionsEn: 'Avoid Pitru Paksha, Kharmas, Shukra Ast, Rahu Kaal & Rikta Tithis (4/9/14)',
    keyExclusionsHi: 'पितृपक्ष, खरमास, शुक्र अस्त, राहु काल व रिक्ता तिथि वर्जित',
    ritualNoteEn: 'Ceremonial clapboard Mahurat shot, music recording start, teaser/trailer drop & theatrical release.',
    ritualNoteHi: 'फिल्म क्लैपबोर्ड पूजन, प्रथम गीत रिकॉर्डिंग, ट्रेलर व रिलीज डेट हेतु।',
  },
  media_tech_launch: {
    category: 'cinema_media_tech',
    labelEn: 'YouTube, App, Website & Software Launch',
    labelHi: 'यूट्यूब, ऐप, वेबसाइट व सॉफ्टवेयर लॉन्च',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 26],
    favVaras: [3, 5, 4, 1], // Wednesday (Mercury) classic benchmark for Software/Media/Publishing!
    avoidBudhVakriAst: true,
    rulingPlanetsEn: 'Mercury (Tech/Media), Venus (Design Appeal) & Jupiter (Credibility)',
    rulingPlanetsHi: 'बुध (सॉफ्टवेयर/मीडिया), शुक्र (डिज़ाइन) व गुरु (विश्वसनीयता)',
    favLagnasEn: 'Gemini, Virgo, Taurus, Libra, Sagittarius, Pisces with strong 3rd & 11th houses',
    favLagnasHi: 'मिथुन, कन्या, वृषभ, तुला लग्न — ३रे (प्रसारण) व ११वें (नेटवर्क) भाव बलवान',
    keyExclusionsEn: 'Avoid Mercury Retrograde (Budh Vakri) or Combustion, Bhadra Vishti & Rikta Tithis',
    keyExclusionsHi: 'बुध वक्री या अस्त होने पर नया ऐप/वेबसाइट/चैनल लाइव करने से बचें (तकनीकी त्रुटि से बचाव)',
    ritualNoteEn: 'Going live with a website, mobile app v1.0, YouTube/Podcast channel, book or digital brand.',
    ritualNoteHi: 'वेबसाइट, मोबाइल ऐप v1.0, यूट्यूब चैनल, पॉडकास्ट या पुस्तक विमोचन हेतु।',
  },

  // === 7. CAREER, EDUCATION ARTS & TRAVEL ===
  job_joining: {
    category: 'education_career_travel',
    labelEn: 'Job Joining / Office Assumption (Pad-Grahan)',
    labelHi: 'नौकरी कार्यभार ग्रहण / पद-ग्रहण',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 7, 11, 12, 13, 14, 16, 20, 21, 26],
    favVaras: [1, 3, 4, 5, 0],
    rulingPlanetsEn: 'Sun, Saturn & 10th Lord (Authority & Career Tenure)',
    rulingPlanetsHi: 'सूर्य, शनि व दशमेश (कार्यक्षेत्र व पदोन्नति)',
    favLagnasEn: 'Shirshodaya signs (Leo, Virgo, Libra, Scorpio, Aquarius) or Abhijit Muhurat',
    favLagnasHi: 'शीर्षोदय लग्न या मध्याह्न अभिजित मुहूर्त',
    keyExclusionsEn: 'Avoid Rahu Kaal, Yamaganda & Ashtama Chandra',
    keyExclusionsHi: 'राहु काल, यमगंड व अष्टम चंद्रमा टालें',
    ritualNoteEn: 'First day at a new job, signing employment offer, or assuming departmental leadership.',
    ritualNoteHi: 'नई नौकरी ज्वाइन करने, ऑफर लेटर स्वीकारने या पदभार संभालने हेतु।',
  },
  kala_arambha: {
    category: 'education_career_travel',
    labelEn: 'Arts, Music & Skill Training (Kala Arambha)',
    labelHi: 'कला, संगीत, नृत्य व तकनीकी शिक्षा आरंभ',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 13, 14, 21, 26],
    favVaras: [3, 4, 5, 1],
    rulingPlanetsEn: 'Venus (Music/Arts), Mercury (Skill/Code) & Moon',
    rulingPlanetsHi: 'शुक्र (संगीत/कला), बुध (तकनीक/कौशल) व चंद्र',
    favLagnasEn: 'Gemini, Taurus, Libra, Virgo, Pisces with strong 3rd & 5th houses',
    favLagnasHi: 'मिथुन, वृषभ, तुला या कन्या लग्न — ३रा व ५वां भाव मजबूत',
    keyExclusionsEn: 'Avoid Rikta Tithis, Vishti Karana & Vakri Budh for technical courses',
    keyExclusionsHi: 'रिक्ता तिथि व भद्रा विष्टि करण टालें',
    ritualNoteEn: 'Starting music, dance, painting, coding bootcamp, astrology, or classical skill mastery.',
    ritualNoteHi: 'संगीत, वाद्य यंत्र, चित्रकला, नृत्य व व्यावसायिक प्रशिक्षण प्रारंभ हेतु।',
  },
  travel: {
    category: 'education_career_travel',
    labelEn: 'Travel, Pilgrimage & Overseas (Yatra)',
    labelHi: 'यात्रा, तीर्थ एवं विदेश गमन (दिशा शूल सहित)',
    favTithis: [2, 3, 5, 7, 10, 11, 13],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 14, 16, 21, 26],
    favVaras: [1, 3, 4, 5],
    dishaShoolCheck: true,
    rulingPlanetsEn: 'Moon & Mercury (3rd, 9th & 12th Houses)',
    rulingPlanetsHi: 'चंद्र व बुध (३रा, ९वां व १२वां विदेश भाव)',
    favLagnasEn: 'Chara (Aries, Cancer, Libra, Capricorn) or Chal Choghadiya for smooth movement',
    favLagnasHi: 'चर लग्न व चर/लाभ चौघड़िया; यात्रा दिशा अनुसार दिशा शूल जांचें',
    keyExclusionsEn: 'Avoid Ashtama Chandra, Yogini directional barrier & Disha Shool (East:Mon/Sat, North:Tue/Wed, South:Thu, West:Fri/Sun)',
    keyExclusionsHi: 'अष्टम चंद्र, भद्रा व दिशा शूल (सोम/शनि पूर्व, मंगल/बुध उत्तर, गुरु दक्षिण, शुक्र/रवि पश्चिम)',
    ritualNoteEn: 'Long business journeys, family relocation, Tirtha Yatra, and international flights (Videsh Yatra).',
    ritualNoteHi: 'व्यापारिक यात्रा, तीर्थ यात्रा व विदेश प्रस्थान हेतु शुभ तिथि एवं दिशा सावधानी।',
  },

  // === 8. AGRICULTURE & HEALTH ===
  agriculture_plowing: {
    category: 'agriculture_health',
    labelEn: 'Agriculture: Plowing & Seed Sowing',
    labelHi: 'कृषि: हल-प्रवाह एवं बीज वपन मुहूर्त',
    favTithis: [2, 3, 5, 7, 10, 11, 13, 15],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 25, 26],
    favVaras: [1, 3, 4, 5, 0],
    rulingPlanetsEn: 'Moon (Fertility), Jupiter & Saturn (Earth Crop Yield)',
    rulingPlanetsHi: 'चंद्र (उर्वरता), गुरु व शनि (भूमि उपज)',
    favLagnasEn: 'Taurus, Cancer, Virgo, Pisces Lagnas with benefic Moon & 4th house',
    favLagnasHi: 'वृषभ, कर्क, कन्या, मीन लग्न (भूमि व जल तत्व प्रधान)',
    keyExclusionsEn: 'Avoid Tuesday (fire/pests), Rikta Tithis & Krittika/Ashlesha/Mula (Bhoomi-Shula)',
    keyExclusionsHi: 'मंगलवार, रिक्ता तिथि व भूमि-शूल नक्षत्र त्यागें',
    ritualNoteEn: 'Classical Hal-Pravaha (first plowing), Beej-Vapan (seed sowing), and orchard/tree planting.',
    ritualNoteHi: 'खेत में प्रथम हल चलाने, बीज बोने एवं बागवानी रोपण हेतु कृषि मुहूर्त।',
  },
  agriculture_harvest: {
    category: 'agriculture_health',
    labelEn: 'Agriculture: Harvesting (Nabanna / Katni)',
    labelHi: 'कृषि: फसल कटाई एवं नवान्न ग्रहण',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
    avoidTithis: [4, 9, 14, 30],
    favNakshatras: [0, 3, 4, 7, 11, 12, 14, 16, 20, 21, 22, 26],
    favVaras: [0, 1, 3, 4, 5],
    rulingPlanetsEn: 'Sun, Moon & Jupiter (Abundance & Storage)',
    rulingPlanetsHi: 'सूर्य, चंद्र व गुरु (अन्न भंडार व समृद्धि)',
    favLagnasEn: 'Taurus, Leo, Virgo, Sagittarius for safe grain harvest & storage',
    favLagnasHi: 'वृषभ, कन्या व धनु लग्न — अन्न भंडारण सुरक्षा हेतु',
    keyExclusionsEn: 'Avoid Agni Panchak, Rikta Tithis & Bhadra',
    keyExclusionsHi: 'अग्नि पंचक व भद्रा में फसल भंडारण न करें',
    ritualNoteEn: 'Harvesting ripe crops (Katni) and ceremonial first-grain thanksgiving (Nabanna).',
    ritualNoteHi: 'पकी फसल की कटाई (कटनी) व नवीन अन्न को घर में रखने का शुभ मुहूर्त।',
  },
  surgery: {
    category: 'agriculture_health',
    labelEn: 'Elective Surgery / Procedure Muhurat',
    labelHi: 'शल्य चिकित्सा (सर्जरी) मुहूर्त',
    favTithis: [2, 3, 5, 7, 10, 11],
    avoidTithis: [4, 8, 9, 14, 15, 30],
    favNakshatras: [0, 3, 4, 7, 12, 16, 21, 26], // Ashwini (physicians!), Pushya, Hasta, Anuradha
    favVaras: [1, 2, 4], // Mon, Tue (Mars heals cuts cleanly), Thu
    rulingPlanetsEn: 'Ashwini Devatas (Kumara Physicians), Moon, Jupiter & Mars',
    rulingPlanetsHi: 'अश्विनी कुमार (देव वैद्य), चंद्र, गुरु व मंगल',
    favLagnasEn: 'Fixed or Dual Lagna; NEVER operate when Moon transits that body-part’s natal sign/Rashi!',
    favLagnasHi: 'जहां सर्जरी हो उस अंग की राशि में चंद्रमा होने पर (एवं सप्तम/अष्टम चंद्र) टालें',
    keyExclusionsEn: 'Emergency surgery needs zero delay! For planned surgery avoid Ashtami, Amavasya, Full Moon & Ashtama Chandra',
    keyExclusionsHi: 'आपातकालीन चिकित्सा में प्रतीक्षा न करें! नियोजित सर्जरी में अष्टमी, अमावस्या, पूर्णिमा व अष्टम चंद्र टालें',
    ritualNoteEn: 'Scheduled non-emergency surgical procedures prioritizing Ashwini/Pushya/Hasta healing vibrations.',
    ritualNoteHi: 'नियोजित ऑपरेशन व शल्य चिकित्सा हेतु आरोग्यदायी नक्षत्र (अश्विनी/पुष्य/हस्त)।',
  },
  medicine_start: {
    category: 'agriculture_health',
    labelEn: 'Medicine & Therapy Start (Aushadha Sevana)',
    labelHi: 'औषधि सेवन व आयुर्वेदिक उपचार आरंभ',
    favTithis: [2, 3, 5, 7, 10, 11, 12, 13],
    avoidTithis: [4, 8, 9, 14, 30],
    favNakshatras: [0, 3, 4, 6, 7, 12, 16, 21, 23, 26], // Ashwini, Pushya, Shatabhisha (100 physicians!)
    favVaras: [0, 1, 3, 4, 5],
    rulingPlanetsEn: 'Sun (Prana), Moon (Immunity) & Dhanvantari / Ashwini Stars',
    rulingPlanetsHi: 'सूर्य (प्राण), चंद्र व अश्विनी/शतभिषा नक्षत्र',
    favLagnasEn: 'Lagna unafflicted with benefic in Kendra; Shatabhisha & Ashwini deeply healing',
    favLagnasHi: 'अश्विनी, पुष्य, शतभिषा व रेवती नक्षत्र औषधि प्रारंभ हेतु श्रेष्ठ',
    keyExclusionsEn: 'Avoid starting long-term chronic remedies in Bhadra or Vyatipata Yoga',
    keyExclusionsHi: 'दीर्घकालिक औषधि व रसायन का प्रथम सेवन भद्रा/व्यतीपात में न करें',
    ritualNoteEn: 'Commencing Ayurvedic Rasayana, chronic treatment protocols, Panchakarma & therapeutic healing.',
    ritualNoteHi: 'नई दवा, पंचकर्म, रसायन या दीर्घकालिक स्वास्थ्य चिकित्सा शुरू करने हेतु।',
  },
};

export const MUHURTA_CATEGORY_LABELS: Array<{ id: MuhurtaCategoryGroup; labelEn: string; labelHi: string }> = [
  { id: 'sanskaras', labelEn: '16 Shodasha Sanskaras', labelHi: 'षोडश संस्कार (१६ संस्कार)' },
  { id: 'vivah_family', labelEn: 'Vivah & Family', labelHi: 'विवाह व परिवार' },
  { id: 'vastu_construction', labelEn: 'Vastu & Construction', labelHi: 'वास्तु व निर्माण' },
  { id: 'business_assets', labelEn: 'Business, Finance & Assets', labelHi: 'व्यापार, धन व संपत्ति' },
  { id: 'politics_governance', labelEn: 'Politics & Elections', labelHi: 'राजनीति, चुनाव व शपथ' },
  { id: 'cinema_media_tech', labelEn: 'Cinema, Media & Tech', labelHi: 'फिल्म, मीडिया व ऐप' },
  { id: 'education_career_travel', labelEn: 'Education, Job & Travel', labelHi: 'शिक्षा, नौकरी व यात्रा' },
  { id: 'agriculture_health', labelEn: 'Agriculture & Health', labelHi: 'कृषि एवं स्वास्थ्य' },
];

export const DISHA_SHOOL_BY_WEEKDAY: Array<{ dirEn: string; dirHi: string }> = [
  { dirEn: 'West (Pashchim)', dirHi: 'पश्चिम दिशा' }, // Sun
  { dirEn: 'East (Purva)', dirHi: 'पूर्व दिशा' }, // Mon
  { dirEn: 'North (Uttara)', dirHi: 'उत्तर दिशा' }, // Tue
  { dirEn: 'North (Uttara)', dirHi: 'उत्तर दिशा' }, // Wed
  { dirEn: 'South (Dakshina)', dirHi: 'दक्षिण दिशा' }, // Thu
  { dirEn: 'West (Pashchim)', dirHi: 'पश्चिम दिशा' }, // Fri
  { dirEn: 'East (Purva)', dirHi: 'पूर्व दिशा' }, // Sat
];

export const ABUJHA_UNIVERSAL_MUHURTAS = [
  { nameEn: 'Akshaya Tritiya', nameHi: 'अक्षय तृतीया', tithiEn: 'Vaishakha Shukla 3', bestForEn: 'Marriage, Gold, Business Launch, Griha Pravesh, Property', bestForHi: 'विवाह, स्वर्ण क्रय, व्यवसाय व गृह प्रवेश हेतु स्वयं-सिद्ध' },
  { nameEn: 'Vijayadashami (Dussehra)', nameHi: 'विजयादशमी (दशहरा)', tithiEn: 'Ashwin Shukla 10', bestForEn: 'Vidyarambha, Vehicle, Electronics, Campaigns, New Projects', bestForHi: 'विद्यारम्भ, वाहन, शस्त्र/औजार पूजन व नया कार्य' },
  { nameEn: 'Vasant Panchami', nameHi: 'वसंत पंचमी', tithiEn: 'Magha Shukla 5', bestForEn: 'Akshararambha, Education, Arts/Music, Vivah, Tech Launch', bestForHi: 'अक्षरारम्भ, शिक्षा, संगीत, कला व शुभ विवाह' },
  { nameEn: 'Gudi Padwa / Ugadi', nameHi: 'गुड़ी पड़वा / उगादी', tithiEn: 'Chaitra Shukla 1', bestForEn: 'Property, Housewarming, New Enterprise, Gold', bestForHi: 'संपत्ति, नया घर, नया व्यापार व भूमि क्रय' },
  { nameEn: 'Devutthana Ekadashi', nameHi: 'देवउठनी एकादशी', tithiEn: 'Kartika Shukla 11', bestForEn: 'End of Chaturmas — Restarting Vivah & Sacred Ceremonies', bestForHi: 'चातुर्मास समाप्ति — विवाह व मांगलिक कार्य पुनरारंभ' },
];


const DAYTIME_ONLY_PURPOSES = new Set<MuhurtaPurpose>([
  'pumsavana', 'simantonnayana', 'namkaran', 'nishkramana', 'annaprashana',
  'mundan', 'karnavedha', 'vidyarambha', 'upanayana', 'vedarambha',
  'keshanta', 'samavartana', 'antyeshti', 'bhoomi_pujan',
  'dev_pratishtha', 'griha_pravesh', 'dwar_sthapana', 'kupa_khanan',
  'agriculture_plowing', 'agriculture_harvest',
]);

const VIVAH_LAGNA_SIGNS = new Set([1, 2, 5, 6, 8, 10]); // Taurus, Gemini, Virgo, Libra, Sagittarius, Aquarius
const FIXED_DUAL_LAGNA_SIGNS = new Set([1, 2, 4, 5, 7, 8, 10, 11]);
const MOVABLE_DUAL_LAGNA_SIGNS = new Set([0, 2, 3, 5, 6, 8, 9, 11]);
const STRICT_CEREMONY_PURPOSES = new Set<MuhurtaPurpose>([
  'marriage', 'sagaai', 'vadhu_pravesh', 'griha_pravesh',
  'bhoomi_pujan', 'dev_pratishtha', 'upanayana', 'namkaran',
  'annaprashana', 'mundan', 'pumsavana', 'simantonnayana',
]);

const DAY_DURMUHURTA_SLOTS: Record<number, number[]> = {
  0: [14], 1: [9, 12], 2: [4], 3: [8], 4: [6, 12], 5: [4, 9], 6: [1, 2],
};
const NIGHT_DURMUHURTA_SLOTS: Record<number, number[]> = {
  0: [4], 1: [7], 2: [7], 3: [6], 4: [4], 5: [3], 6: [5],
};
const HORA_ORDER = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'] as const;
const VARA_START_HORA = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as const;
const SIGN_LORDS_12 = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'] as const;
const DAY_CHOGHADIYA_CYCLE = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'] as const;
const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4] as const; // Sun..Sat
const NIGHT_CHOGHADIYA_CYCLE = ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'] as const;
const NIGHT_CHOGHADIYA_START = [0, 2, 4, 6, 1, 3, 5] as const; // Sun..Sat

function getChoghadiyaAtTime(
  varaIdx: number,
  localMin: number,
  sunriseMin: number,
  sunsetMin: number,
  isNight: boolean,
): { name: string; isAuspicious: boolean; isBest: boolean } {
  let name: string;
  if (!isNight) {
    const dinamana = Math.max(60, sunsetMin - sunriseMin);
    const slot = Math.min(7, Math.max(0, Math.floor(((localMin - sunriseMin) / dinamana) * 8)));
    name = DAY_CHOGHADIYA_CYCLE[(DAY_CHOGHADIYA_START[varaIdx] + slot) % 7];
  } else {
    const ratrimana = Math.max(60, (1440 - sunsetMin) + sunriseMin);
    const nightElapsed = localMin >= sunsetMin ? (localMin - sunsetMin) : (localMin + 1440 - sunsetMin);
    const slot = Math.min(7, Math.max(0, Math.floor((nightElapsed / ratrimana) * 8)));
    name = NIGHT_CHOGHADIYA_CYCLE[(NIGHT_CHOGHADIYA_START[varaIdx] + slot) % 7];
  }
  const isBest = name === 'Amrit' || name === 'Shubh';
  const isAuspicious = isBest || name === 'Labh' || name === 'Char';
  return { name, isAuspicious, isBest };
}

function isPanchakaFree(tithiOfPaksha: number, varaIdx: number, nakIdx: number, lagnaSignIdx: number): boolean {
  const rem = (tithiOfPaksha + (varaIdx + 1) + (nakIdx + 1) + (lagnaSignIdx + 1)) % 9;
  return ![1, 2, 4, 6, 8].includes(rem);
}

function parseClockMinutes(clock?: string | null): number | null {
  if (!clock) return null;
  const match = clock.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function parseClockRangeMinutes(range?: string | null): [number, number] | null {
  if (!range) return null;
  const match = range.match(/(\d{1,2}):(\d{2})\s*[-–to]+\s*(\d{1,2}):(\d{2})/i);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return end > start ? [start, end] : null;
}

function getLocalClockMinutes(utcMs: number, offsetMinutes: number): number {
  const localMs = utcMs + offsetMinutes * 60_000;
  const d = new Date(localMs);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

function isWithinRange(minute: number, range: [number, number] | null): boolean {
  return range !== null && minute >= range[0] && minute < range[1];
}

function isDurmuhurtaAtTime(
  varaIdx: number,
  localMin: number,
  sunriseMin: number,
  sunsetMin: number,
  isNight: boolean,
): boolean {
  if (!isNight) {
    const dinamana = Math.max(60, sunsetMin - sunriseMin);
    const slot = Math.floor(((localMin - sunriseMin) / dinamana) * 15) + 1;
    return (DAY_DURMUHURTA_SLOTS[varaIdx] ?? []).includes(slot);
  }
  const ratrimana = Math.max(60, (1440 - sunsetMin) + sunriseMin);
  const nightElapsed = localMin >= sunsetMin ? (localMin - sunsetMin) : (localMin + 1440 - sunsetMin);
  const slot = Math.floor((nightElapsed / ratrimana) * 15) + 1;
  return (NIGHT_DURMUHURTA_SLOTS[varaIdx] ?? []).includes(slot);
}

function getHoraLordAtTime(
  varaIdx: number,
  localMin: number,
  sunriseMin: number,
  sunsetMin: number,
  isNight: boolean,
): string {
  const startLord = VARA_START_HORA[varaIdx] ?? 'Sun';
  const startIdx = HORA_ORDER.indexOf(startLord);
  if (!isNight) {
    const dinamana = Math.max(60, sunsetMin - sunriseMin);
    const horaIdx = Math.min(11, Math.max(0, Math.floor(((localMin - sunriseMin) / dinamana) * 12)));
    return HORA_ORDER[(startIdx + horaIdx) % 7];
  }
  const ratrimana = Math.max(60, (1440 - sunsetMin) + sunriseMin);
  const nightElapsed = localMin >= sunsetMin ? (localMin - sunsetMin) : (localMin + 1440 - sunsetMin);
  const horaIdx = 12 + Math.min(11, Math.max(0, Math.floor((nightElapsed / ratrimana) * 12)));
  return HORA_ORDER[(startIdx + horaIdx) % 7];
}

/** Shared purpose evaluator used by both single-purpose and batch scans. */
function evaluatePurposeCandidate(
  candidate: ChartData,
  query: MuhurtaQuery,
  meta: PurposeDef,
  candidateTimeUtcMs: number,
): MuhurtaCandidateEvaluation {
        const ruleContext = buildMuhurtaRuleContext(candidate, query.purpose, candidateTimeUtcMs);
        const cp = candidate.panchang;
        const offsetMin = candidate.input.utcOffsetMinutes ?? candidate.offsetMinutesUsed ?? 330;
        const localMin = getLocalClockMinutes(candidateTimeUtcMs, offsetMin);
        const sunriseMin = parseClockMinutes(cp.sunriseLocal) ?? 360;
        const sunsetMin = parseClockMinutes(cp.sunsetLocal) ?? 1080;
        const isNight = localMin < sunriseMin || localMin >= sunsetMin;
        const candidateSun = candidate.planets.find((planet) => planet.id === 'Sun');
        const candidateJupiter = candidate.planets.find((planet) => planet.id === 'Jupiter');
        const candidateVenus = candidate.planets.find((planet) => planet.id === 'Venus');
        const candidateMercury = candidate.planets.find((planet) => planet.id === 'Mercury');
        const candidateMoon = candidate.planets.find((planet) => planet.id === 'Moon');
        let candidateScore = 52;
        const reasons: string[] = [];
        const cautions: string[] = [];
        const candidateTithi = cp.tithi.number;
        const candidateTithiOfPaksha = ((candidateTithi - 1) % 15) + 1;
        const candidateAmavasya = candidateTithi === 30 ||
          (cp.tithi.paksha === 'Krishna' && candidateTithiOfPaksha === 15);
        const avoidedTithi = meta.avoidTithis.includes(candidateTithi) ||
          (!candidateAmavasya && meta.avoidTithis.includes(candidateTithiOfPaksha)) ||
          (candidateAmavasya && meta.avoidTithis.includes(30));
        if (avoidedTithi) { candidateScore -= 28; cautions.push(`Avoided tithi: ${cp.tithi.name}`); }
        else if (meta.favTithis.includes(candidateTithi) ||
          (!candidateAmavasya && meta.favTithis.includes(candidateTithiOfPaksha))) {
          candidateScore += 18; reasons.push(`Favorable tithi: ${cp.tithi.name}`);
        }

        const candidateNak = cp.nakshatra.index;
        if (meta.favNakshatras.includes(candidateNak)) {
          candidateScore += 18; reasons.push(`Favorable nakshatra: ${cp.nakshatra.name}`);
        } else if ([0, 18, 8].includes(candidateNak) && query.purpose !== 'antyeshti') {
          candidateScore -= 18; cautions.push(`Gandanta/Kevala nakshatra: ${cp.nakshatra.name}`);
        }

        const candidateVara = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(cp.vara.name);
        if (meta.favVaras.includes(candidateVara)) candidateScore += 12;
        else candidateScore -= 8;

        const candidateSunSign = candidateSun?.signIndex ?? 0;
        const candidateKharmas = candidateSunSign === 8 || candidateSunSign === 11;
        if (meta.avoidKharmas && candidateKharmas) {
          candidateScore -= 22; cautions.push('Kharmas active');
        }
        if (meta.preferUttarayana) {
          if ([9, 10, 11, 0, 1, 2].includes(candidateSunSign)) candidateScore += 8;
          else candidateScore -= 14;
        }

        const guruCombust = !!candidateJupiter?.isCombust;
        const shukraCombust = !!candidateVenus?.isCombust;
        if (meta.avoidGuruShukraAst) {
          if (guruCombust) { candidateScore -= 22; cautions.push('Guru Ast'); }
          if (shukraCombust) { candidateScore -= 20; cautions.push('Shukra Ast'); }
        }
        const budhVakri = !!candidateMercury?.isRetrograde;
        const budhCombust = !!candidateMercury?.isCombust;
        if (meta.avoidBudhVakriAst) {
          if (budhVakri) { candidateScore -= 18; cautions.push('Budh Vakri'); }
          else if (budhCombust) { candidateScore -= 12; cautions.push('Budh Ast'); }
          else candidateScore += 6;
        }

        const vishti = cp.karana.name.toLowerCase().includes('vishti');
        if (vishti) { candidateScore -= 22; cautions.push('Vishti (Bhadra)'); }
        const badYoga = ['Vyatipata', 'Vaidhriti', 'Parigha', 'Atiganda', 'Ganda', 'Shoola', 'Vyaghata'].includes(cp.yoga.name);
        if (badYoga) { candidateScore -= 14; cautions.push(`Avoidable yoga: ${cp.yoga.name}`); }

        if (query.natalMoonNakshatraIndex !== undefined) {
          const tara = ((candidateNak - query.natalMoonNakshatraIndex + 27) % 27) % 9;
          if ([1, 3, 5, 7, 8].includes(tara)) candidateScore += 12;
          else if ([2, 4, 6].includes(tara)) candidateScore -= 14;
        }
        if (query.natalMoonSignIndex !== undefined && candidateMoon) {
          const chandra = ((candidateMoon.signIndex - query.natalMoonSignIndex + 12) % 12) + 1;
          if ([6, 8, 12].includes(chandra)) candidateScore -= 14;
          else candidateScore += 8;
        }

        // Intra-day & nighttime Muhurta Shastra filtering
        const inRahuKaal = !isNight && isWithinRange(localMin, parseClockRangeMinutes(cp.rahuKalam));
        const inYamaganda = !isNight && isWithinRange(localMin, parseClockRangeMinutes(cp.yamaganda));
        const inGulika = !isNight && isWithinRange(localMin, parseClockRangeMinutes(cp.gulikaKalam));
        const inDurmuhurta = isDurmuhurtaAtTime(Math.max(0, candidateVara), localMin, sunriseMin, sunsetMin, isNight);
        if (inRahuKaal) { candidateScore -= 30; cautions.push('Rahu Kalam'); }
        if (inYamaganda && query.purpose !== 'antyeshti') { candidateScore -= 22; cautions.push('Yamaganda'); }
        if (inGulika && query.purpose !== 'antyeshti') { candidateScore -= 20; cautions.push('Gulika Kalam'); }
        if (inDurmuhurta && query.purpose !== 'antyeshti') { candidateScore -= 24; cautions.push('Durmuhurta'); }

        const dayNightExcluded =
          (DAYTIME_ONLY_PURPOSES.has(query.purpose) && isNight) ||
          (query.purpose === 'garbhadhana' && !isNight);
        if (dayNightExcluded) {
          candidateScore -= 30;
          cautions.push(isNight ? 'Daytime-only rite' : 'Nighttime rite');
        }

        // Lagna Shuddhi (Sign suitability + H1/H7/H8 malefics + Moon in H6/H8/H12)
        const lagnaSign = candidate.ascendant.signIndex;
        const isStrict = STRICT_CEREMONY_PURPOSES.has(query.purpose);
        let lagnaSignGood = true;
        if (['marriage', 'sagaai', 'vadhu_pravesh'].includes(query.purpose)) {
          lagnaSignGood = VIVAH_LAGNA_SIGNS.has(lagnaSign);
        } else if (['griha_pravesh', 'bhoomi_pujan', 'property', 'business', 'company_registration', 'dev_pratishtha'].includes(query.purpose)) {
          lagnaSignGood = FIXED_DUAL_LAGNA_SIGNS.has(lagnaSign);
        } else if (['travel', 'campaign_yatra', 'vehicle', 'vidyarambha'].includes(query.purpose)) {
          lagnaSignGood = MOVABLE_DUAL_LAGNA_SIGNS.has(lagnaSign);
        }
        if (lagnaSignGood) {
          candidateScore += 6;
          reasons.push(`${candidate.ascendant.signName} Lagna`);
        } else {
          candidateScore -= 14;
          cautions.push(`Unfavorable Lagna: ${candidate.ascendant.signName}`);
        }

        const maleficIds = new Set(['Mars', 'Saturn', 'Rahu', 'Ketu']);
        const h8Malefic = candidate.planets.some((p) => p.rasiHouseNumber === 8 && maleficIds.has(p.id));
        const h1Malefic = candidate.planets.some((p) => p.rasiHouseNumber === 1 && maleficIds.has(p.id));
        const h7Malefic = ['marriage', 'sagaai'].includes(query.purpose) &&
          candidate.planets.some((p) => p.rasiHouseNumber === 7 && (maleficIds.has(p.id) || p.id === 'Sun'));
        const moonDusthana = query.purpose !== 'antyeshti' &&
          !!candidateMoon && [6, 8, 12].includes(candidateMoon.rasiHouseNumber);

        if (h8Malefic) { candidateScore -= 18; cautions.push('H8 Ashtama malefic'); }
        if (h1Malefic && !['surgery', 'election_nomination'].includes(query.purpose)) {
          candidateScore -= 14; cautions.push('H1 Lagna malefic');
        }
        if (h7Malefic) { candidateScore -= 20; cautions.push('H7 afflicted for marriage'); }
        if (moonDusthana) { candidateScore -= 20; cautions.push(`Moon in H${candidateMoon?.rasiHouseNumber} of Lagna`); }

        // Planetary Hora, Choghadiya, Panchaka Rahita & Kundali Planet Positions
        const varaSafe = Math.max(0, candidateVara);
        const horaLord = getHoraLordAtTime(varaSafe, localMin, sunriseMin, sunsetMin, isNight);
        const beneficHora = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(horaLord) ||
          (['election_nomination', 'oath_taking'].includes(query.purpose) && horaLord === 'Sun');
        if (beneficHora) {
          candidateScore += 6;
          reasons.push(`Hora:${horaLord}`);
        } else if (['Saturn', 'Mars'].includes(horaLord) && !['surgery', 'election_nomination'].includes(query.purpose)) {
          candidateScore -= 8;
          cautions.push(`Malefic Hora: ${horaLord}`);
        }

        const choghadiya = getChoghadiyaAtTime(varaSafe, localMin, sunriseMin, sunsetMin, isNight);
        if (choghadiya.isBest) {
          candidateScore += 8;
          reasons.push(`Choghadiya:${choghadiya.name}`);
        } else if (choghadiya.name === 'Labh' || choghadiya.name === 'Char') {
          candidateScore += 4;
          reasons.push(`Choghadiya:${choghadiya.name}`);
        } else {
          candidateScore -= 14;
          cautions.push(`Inauspicious Choghadiya: ${choghadiya.name}`);
        }

        const lagnaLordId = SIGN_LORDS_12[lagnaSign];
        const lagnaLordPlanet = candidate.planets.find((p) => p.id === lagnaLordId);
        const lagnaLordDusthana = !!lagnaLordPlanet && [6, 8, 12].includes(lagnaLordPlanet.rasiHouseNumber);
        const lagnaLordStrong = !!lagnaLordPlanet && [1, 4, 5, 7, 9, 10, 11].includes(lagnaLordPlanet.rasiHouseNumber) && !lagnaLordPlanet.isCombust;
        if (lagnaLordStrong) {
          candidateScore += 5;
        } else if (lagnaLordDusthana || lagnaLordPlanet?.isCombust) {
          candidateScore -= 10;
          cautions.push(`Lagna Lord ${lagnaLordId} weak/dusthana`);
        }

        const beneficsInKendraTrikona = candidate.planets.filter(
          (p) => ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p.id) &&
            !p.isCombust &&
            [1, 4, 5, 7, 9, 10].includes(p.rasiHouseNumber)
        ).length;
        if (beneficsInKendraTrikona >= 2) candidateScore += 6;
        else if (beneficsInKendraTrikona === 0) candidateScore -= 6;

        const h12Malefic = candidate.planets.some((p) => p.rasiHouseNumber === 12 && maleficIds.has(p.id));
        const h2Malefic = candidate.planets.some((p) => p.rasiHouseNumber === 2 && maleficIds.has(p.id));
        const paapKartari = h12Malefic && h2Malefic;
        if (paapKartari) {
          candidateScore -= 10;
          cautions.push('Paap-Kartari around Lagna');
        }

        const panchakaClean = isPanchakaFree(candidateTithiOfPaksha, varaSafe, candidateNak, lagnaSign);
        if (!panchakaClean && query.purpose !== 'antyeshti') {
          candidateScore -= 10;
          cautions.push('Panchaka Dosha');
        }

        // Strict Excellent gate: only true when Choghadiya + Hora + Lagna + Kundali planets + Panchaka ALL align
        const excellentQualified =
          (choghadiya.isBest || choghadiya.name === 'Labh') &&
          beneficHora &&
          panchakaClean &&
          !lagnaLordDusthana &&
          !paapKartari &&
          beneficsInKendraTrikona >= 1 &&
          !h1Malefic &&
          !h8Malefic &&
          !h7Malefic &&
          !moonDusthana;

        candidateScore = Math.max(10, Math.min(100, candidateScore));
        if (!excellentQualified) {
          candidateScore = Math.min(78, candidateScore);
        }

        const hardExcluded = avoidedTithi ||
          (!!meta.avoidKharmas && candidateKharmas) ||
          (!!meta.avoidGuruShukraAst && (guruCombust || shukraCombust)) ||
          vishti || badYoga ||
          inRahuKaal ||
          (query.purpose !== 'antyeshti' && (inYamaganda || inGulika || inDurmuhurta)) ||
          dayNightExcluded ||
          moonDusthana ||
          h7Malefic ||
          (isStrict && (h8Malefic || !lagnaSignGood || choghadiya.name === 'Kaal' || choghadiya.name === 'Rog'));
        const stateKey = [
          candidateTithi, cp.tithi.paksha, candidateNak, candidateVara, cp.yoga.name,
          ruleContext.values.lagnaSignIndex, ruleContext.values.d9LagnaSignIndex,
          horaLord, choghadiya.name, isNight ? 'N' : 'D',
          inRahuKaal, inYamaganda, inGulika, inDurmuhurta,
          h8Malefic, h7Malefic, h1Malefic, moonDusthana,
          lagnaLordDusthana, paapKartari, panchakaClean,
          cp.karana.name, candidateSunSign, guruCombust, shukraCombust, budhVakri,
          budhCombust, candidateScore,
        ].join('|');
        return {
          eligible: !hardExcluded && candidateScore >= 55,
          score: candidateScore,
          reasons,
          cautions,
          stateKey,
        };
}


export interface MuhurtaPurposeBatchReport {
  purpose: MuhurtaPurpose;
  purposeLabelEn: string;
  purposeLabelHi: string;
  startDate: string;
  endDate: string;
  scannedDays: number;
  days: Record<string, MuhurtaDayScan>;
}

/**
 * Evaluate all requested purpose-specific candidate windows over one shared
 * chart timeline per local date. This is the interval-level batch API; the
 * legacy day-level summary remains available through findAuspiciousMuhurtas.
 */
export function findAuspiciousMuhurtaCandidatesBatch(
  query: Omit<MuhurtaQuery, 'purpose'> & { purposes?: MuhurtaPurpose[] },
): Record<MuhurtaPurpose, MuhurtaPurposeBatchReport> {
  const purposes = query.purposes?.length ? [...new Set(query.purposes)] : Object.keys(PURPOSE_META) as MuhurtaPurpose[];
  const daysToScan = Math.min(90, Math.max(1, query.daysToScan ?? 30));
  const startD = new Date(query.startDate);
  const reports = Object.fromEntries(purposes.map((purpose) => {
    const meta = PURPOSE_META[purpose];
    return [purpose, {
      purpose, purposeLabelEn: meta.labelEn, purposeLabelHi: meta.labelHi,
      startDate: query.startDate,
      endDate: new Date(startD.getTime() + (daysToScan - 1) * 86_400_000).toISOString().slice(0, 10),
      scannedDays: daysToScan, days: {},
    }];
  })) as Record<MuhurtaPurpose, MuhurtaPurposeBatchReport>;

  for (let dayIndex = 0; dayIndex < daysToScan; dayIndex++) {
    const dateIso = new Date(startD.getTime() + dayIndex * 86_400_000).toISOString().slice(0, 10);
    const scans = scanLocalDayCandidateWindowsBatch({
      dateIso,
      latitude: query.latitude,
      longitude: query.longitude,
      timezone: query.timezone,
      city: 'Muhurta Location',
      settings: DEFAULT_SETTINGS,
      sampleStepMinutes: 30,
      boundaryPrecisionMinutes: 2,
      includeNight: true,
      purposes: purposes.map((purpose) => ({
        id: purpose,
        evaluate: (chart, utcMs) => evaluatePurposeCandidate(
          chart, { ...query, purpose }, PURPOSE_META[purpose], utcMs,
        ),
      })),
    });
    for (const purpose of purposes) reports[purpose].days[dateIso] = scans[purpose];
  }
  return reports;
}

function evaluateMuhurtaSingleDay(
  dateStr: string,
  dayOfWeekIdx: number,
  dayName: string,
  query: MuhurtaQuery,
  meta: PurposeDef,
): MuhurtaDayResult {

    const tempChart = calculateChart({
      id: `muhurta-${dateStr}`,
      name: 'Muhurta Query',
      date: dateStr,
      time: '12:00:00',
      timezone: query.timezone,
      latitude: query.latitude,
      longitude: query.longitude,
      city: 'Muhurta Location',
    }, DEFAULT_SETTINGS);
    const panchang = tempChart.panchang;

    const sunP = tempChart.planets.find((p) => p.id === 'Sun');
    const jupP = tempChart.planets.find((p) => p.id === 'Jupiter');
    const venP = tempChart.planets.find((p) => p.id === 'Venus');
    const merP = tempChart.planets.find((p) => p.id === 'Mercury');

    let score = 52;
    const strengthsEn: string[] = [];
    const strengthsHi: string[] = [];
    const cautionsEn: string[] = [];
    const cautionsHi: string[] = [];

    // 1. Tithi scoring (keep Purnima=15 and Amavasya=30 strictly distinct)
    const tithiNum = panchang.tithi.number;
    const tithiOfPaksha = ((tithiNum - 1) % 15) + 1;
    const isAmavasya = tithiNum === 30 || (panchang.tithi.paksha === 'Krishna' && tithiOfPaksha === 15);
    const isAvoidedTithi =
      meta.avoidTithis.includes(tithiNum) ||
      (!isAmavasya && meta.avoidTithis.includes(tithiOfPaksha)) ||
      (isAmavasya && meta.avoidTithis.includes(30));
    const isFavTithi =
      !isAvoidedTithi &&
      (meta.favTithis.includes(tithiNum) || (!isAmavasya && meta.favTithis.includes(tithiOfPaksha)));
    if (isFavTithi) {
      score += 18;
      strengthsEn.push(`Auspicious ${panchang.tithi.paksha} ${panchang.tithi.name}`);
      strengthsHi.push(`शुभ ${panchang.tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} ${panchang.tithi.name}`);
    } else if (isAvoidedTithi) {
      score -= 28;
      cautionsEn.push(`Rikta/Avoided Tithi: ${panchang.tithi.name}`);
      cautionsHi.push(`वर्जित/रिक्ता तिथि: ${panchang.tithi.name}`);
    }
    const hardExclusions: string[] = [];
    if (isAvoidedTithi) hardExclusions.push(`Avoided tithi: ${panchang.tithi.name}`);

    // 2. Nakshatra scoring
    const nakIdx = panchang.nakshatra.index;
    if (meta.favNakshatras.includes(nakIdx)) {
      score += 18;
      strengthsEn.push(`Benefic Nakshatra: ${panchang.nakshatra.name} (${panchang.nakshatra.deity})`);
      strengthsHi.push(`श्रेष्ठ नक्षत्र: ${panchang.nakshatra.name}`);
    } else if ([0, 18, 8].includes(nakIdx) && query.purpose !== 'antyeshti') {
      score -= 18;
      cautionsEn.push(`Gandanta/Kevala Nakshatra: ${panchang.nakshatra.name}`);
      cautionsHi.push(`गंडांत नक्षत्र प्रभाव: ${panchang.nakshatra.name}`);
    }

    // 3. Weekday (Vara) scoring
    if (meta.favVaras.includes(dayOfWeekIdx)) {
      score += 12;
      strengthsEn.push(`Favorable Vara: ${dayName} (${panchang.vara.lord})`);
      strengthsHi.push(`अनुकूल वार: ${dayName}`);
    } else {
      score -= 8;
      cautionsEn.push(`Neutral/Mixed Vara: ${dayName}`);
      cautionsHi.push(`मध्यम वार: ${dayName}`);
    }

    // 4. Solar Kharmas / Uttarayana checks (sidereal Sun signIndex 0=Aries..11=Pisces)
    const sunSign = sunP?.signIndex ?? 0;
    const isKharmas = sunSign === 8 || sunSign === 11; // Sun in Sagittarius or Pisces
    const isUttarayana = [9, 10, 11, 0, 1, 2].includes(sunSign); // Capricorn through Gemini
    if (meta.avoidKharmas && isKharmas) {
      score -= 22;
      cautionsEn.push(`Kharmas active (Sun in ${sunSign === 8 ? 'Sagittarius' : 'Pisces'}) — ceremonies paused`);
      cautionsHi.push(`खरमास दोष (सूर्य ${sunSign === 8 ? 'धनु' : 'मीन'} में) — मांगलिक कार्य वर्जित`);
      hardExclusions.push('Kharmas is excluded for this purpose');
    }
    if (meta.preferUttarayana) {
      if (isUttarayana) {
        score += 8;
        strengthsEn.push('Sun in auspicious Uttarayana path');
        strengthsHi.push('सूर्य उत्तरायण (अति शुभ)');
      } else {
        score -= 14;
        cautionsEn.push('Sun in Dakshinayana (Uttarayana is preferred)');
        cautionsHi.push('दक्षिणायन काल (उत्तरायण अधिक श्रेष्ठ)');
      }
    }

    // 5. Guru & Shukra Ast (Combustion) check
    if (meta.avoidGuruShukraAst) {
      if (jupP?.isCombust) {
        score -= 22;
        cautionsEn.push('Guru Ast (Jupiter Combust) — avoid major ceremonies');
        cautionsHi.push('गुरु अस्त दोष उपस्थित — मुख्य संस्कार वर्जित');
        hardExclusions.push('Jupiter combust');
      }
      if (venP?.isCombust) {
        score -= 20;
        cautionsEn.push('Shukra Ast (Venus Combust) — marriage/celebrations paused');
        cautionsHi.push('शुक्र अस्त दोष उपस्थित — विवाह/मांगलिक कार्य वर्जित');
        hardExclusions.push('Venus combust');
      }
    }

    // 6. Budh Vakri / Ast (Mercury Retrograde / Combustion) for Media, Tech & Contracts
    if (meta.avoidBudhVakriAst) {
      if (merP?.isRetrograde) {
        score -= 18;
        cautionsEn.push('Mercury Retrograde (Budh Vakri) — double-check contracts/tech launches');
        cautionsHi.push('बुध वक्री (Budh Vakri) — सॉफ्टवेयर लॉन्च व अनुबंध में विशेष सावधानी');
      } else if (merP?.isCombust) {
        score -= 12;
        cautionsEn.push('Mercury Combust (Budh Ast) — moderate reach caution');
        cautionsHi.push('बुध अस्त — संचार व तकनीकी कार्य में मध्यम बल');
      } else {
        score += 6;
        strengthsEn.push('Mercury Direct & Uncombusted (Clean Communication)');
        strengthsHi.push('बुध मार्गी व अ-अस्त (संचार व व्यापार हेतु शुभ)');
      }
    }

    // 7. Disha Shool Check for Yatra & Campaigns
    if (meta.dishaShoolCheck) {
      const shool = DISHA_SHOOL_BY_WEEKDAY[dayOfWeekIdx];
      if (shool) {
        cautionsEn.push(`Disha Shool today: Avoid ${shool.dirEn} start`);
        cautionsHi.push(`आज का दिशा शूल: ${shool.dirHi} की यात्रा टालें`);
      }
    }

    // 8. Abhijit Muhurta bonus
    if (panchang.abhijitMuhurta && panchang.abhijitMuhurta !== 'None (Wednesday)') {
      score += 8;
      strengthsEn.push(`Abhijit Muhurta: ${panchang.abhijitMuhurta}`);
      strengthsHi.push(`अभिजित मुहूर्त: ${panchang.abhijitMuhurta}`);
    }

    // 9. Personal Tarabala from Natal Moon
    if (query.natalMoonNakshatraIndex !== undefined) {
      const taraIdx = ((nakIdx - query.natalMoonNakshatraIndex + 27) % 27) % 9;
      const taraNamesEn = ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyak', 'Sadhana', 'Naidhana', 'Mitra', 'Parama Mitra'];
      const taraNamesHi = ['जन्म', 'सम्पत', 'विपत्', 'क्षेम', 'प्रत्यरि', 'साधक', 'निधन', 'मित्र', 'परम मित्र'];
      if ([1, 3, 5, 7, 8].includes(taraIdx)) {
        score += 12;
        strengthsEn.push(`Good Tarabala: ${taraNamesEn[taraIdx]}`);
        strengthsHi.push(`शुभ ताराबल: ${taraNamesHi[taraIdx]}`);
      } else if ([2, 4, 6].includes(taraIdx)) {
        score -= 14;
        cautionsEn.push(`Inauspicious Tara: ${taraNamesEn[taraIdx]}`);
        cautionsHi.push(`प्रतिकूल तारा: ${taraNamesHi[taraIdx]}`);
      }
    }

    // 10. Personal Chandrabala
    if (query.natalMoonSignIndex !== undefined) {
      const dayMoon = tempChart.planets.find((pl) => pl.id === 'Moon');
      if (dayMoon) {
        const chandraDist = ((dayMoon.signIndex - query.natalMoonSignIndex + 12) % 12) + 1;
        if ([6, 8, 12].includes(chandraDist)) {
          score -= 14;
          cautionsEn.push(`Ashtama/Dusthana Chandrabala (Moon H${chandraDist})`);
          cautionsHi.push(`अशुभ चंद्रबल: जन्म राशि से ${chandraDist}वाँ चंद्र`);
        } else {
          score += 8;
          strengthsEn.push(`Strong Chandrabala (Moon H${chandraDist})`);
          strengthsHi.push(`शुभ चंद्रबल (चंद्र भाव ${chandraDist})`);
        }
      }
    }

    // 11. Bhadra (Vishti) Karana & Inauspicious Yoga
    if (panchang.karana.name.includes('Vishti')) {
      score -= 22;
      cautionsEn.push('Vishti (Bhadra) Karana active');
      cautionsHi.push('भद्रा (विष्टि) करण दोष उपस्थित');
      hardExclusions.push('Vishti (Bhadra) Karana');
    }

    const badYogas = ['Vyatipata', 'Vaidhriti', 'Parigha', 'Atiganda', 'Ganda', 'Shoola', 'Vyaghata'];
    if (badYogas.includes(panchang.yoga.name)) {
      score -= 14;
      cautionsEn.push(`Avoidable Yoga: ${panchang.yoga.name}`);
      cautionsHi.push(`त्याज्य योग: ${panchang.yoga.name}`);
      hardExclusions.push(`Inauspicious yoga: ${panchang.yoga.name}`);
    }

    score = Math.max(10, Math.min(100, score));

    let verdict: MuhurtaDayResult['verdict'] = 'Moderate';
    let verdictHi = 'मध्यम मुहूर्त';
    if (hardExclusions.length > 0 || score < 45) {
      verdict = 'Avoid';
      verdictHi = 'वर्जित मुहूर्त';
      if (hardExclusions.length > 0) {
        cautionsEn.push(`Hard exclusion(s): ${hardExclusions.join('; ')}`);
        cautionsHi.push('अनिवार्य शास्त्रीय निषेध लागू — इस दिन को शुभ न मानें');
      }
    } else if (score >= 80) {
      verdict = 'Highly Auspicious';
      verdictHi = 'अति शुभ मुहूर्त';
    } else if (score >= 65) {
      verdict = 'Auspicious';
      verdictHi = 'शुभ मुहूर्त';
    }

    // Never invent a fixed Choghadiya interval. Only expose the calculated
    // Abhijit interval, and suppress it when it overlaps the displayed Rahu Kaal
    // or when a hard day-level exclusion applies.
    const parseClockRange = (value: string): [number, number] | null => {
      const match = value.match(/(\d{1,2}):(\d{2})\s*[-–to]+\s*(\d{1,2}):(\d{2})/i);
      if (!match) return null;
      const start = Number(match[1]) * 60 + Number(match[2]);
      const end = Number(match[3]) * 60 + Number(match[4]);
      return end > start ? [start, end] : null;
    };
    const windows: AuspiciousWindow[] = [];
    if (verdict !== 'Avoid' && score >= 65) {
      const candidateScan = scanLocalDayCandidateWindows({
        dateIso: dateStr,
        latitude: query.latitude,
        longitude: query.longitude,
        timezone: query.timezone,
        city: 'Muhurta Location',
        settings: tempChart.settings,
        sampleStepMinutes: 30,
        boundaryPrecisionMinutes: 2,
        includeNight: true,
        evaluate: (candidate, candidateTimeUtcMs) => evaluatePurposeCandidate(candidate, query, meta, candidateTimeUtcMs),
      });

      for (const window of candidateScan.windows) {
        const lagnaSign = window.midpointChart.ascendant.signName;
        const isNightWindow = window.startUtcMs >= candidateScan.sunsetUtcMs || window.startUtcMs < candidateScan.sunriseUtcMs;
        const chogReason = window.reasons.find((r) => r.startsWith('Choghadiya:'))?.slice(11);
        const horaReason = window.reasons.find((r) => r.startsWith('Hora:'))?.slice(5);
        windows.push({
          startTime: window.startTimeLocal,
          endTime: window.endTimeLocal,
          muhurtaType: `${lagnaSign} Lagna${chogReason ? ` · ${chogReason}` : ''}${horaReason ? ` · ${horaReason} Hora` : ''}${isNightWindow ? ' (Night)' : ''}`,
          quality: window.score >= 80 ? 'Excellent' : window.score >= 65 ? 'Good' : 'Fair',
          lagna: lagnaSign,
          choghadiya: chogReason,
          hora: horaReason,
          isNight: isNightWindow,
        });
      }
    }

    return {
      date: dateStr,
      dayOfWeek: dayName,
      tithiName: panchang.tithi.name,
      tithiPaksha: panchang.tithi.paksha,
      nakshatraName: panchang.nakshatra.name,
      yogaName: panchang.yoga.name,
      score,
      verdict,
      verdictHi,
      rahuKalam: panchang.rahuKalam,
      abhijitMuhurta: panchang.abhijitMuhurta,
      windows,
      strengthsEn,
      strengthsHi,
      cautionsEn,
      cautionsHi,
    };
}

function buildMuhurtaReportObject(
  query: MuhurtaQuery,
  meta: PurposeDef,
  daysToScan: number,
  startD: Date,
  results: MuhurtaDayResult[],
): MuhurtaReport {
  const bestDates = [...results]
    .filter((r) => r.score >= 65 && r.verdict !== 'Avoid' && r.windows.length > 0)
    .sort((a, b) => b.score - a.score);
  const endDate = new Date(startD.getTime() + (daysToScan - 1) * 86_400_000).toISOString().slice(0, 10);

  return {
    purpose: query.purpose,
    purposeLabelEn: meta.labelEn,
    purposeLabelHi: meta.labelHi,
    startDate: query.startDate,
    endDate,
    scannedDays: daysToScan,
    bestDates,
    allResults: results,
    ruleSummary: {
      category: meta.category,
      rulingPlanetsEn: meta.rulingPlanetsEn,
      rulingPlanetsHi: meta.rulingPlanetsHi,
      favLagnasEn: meta.favLagnasEn,
      favLagnasHi: meta.favLagnasHi,
      keyExclusionsEn: meta.keyExclusionsEn,
      keyExclusionsHi: meta.keyExclusionsHi,
      ritualNoteEn: meta.ritualNoteEn,
      ritualNoteHi: meta.ritualNoteHi,
    },
  };
}

export function findAuspiciousMuhurtas(query: MuhurtaQuery): MuhurtaReport {
  const meta = PURPOSE_META[query.purpose] || PURPOSE_META.business;
  const daysToScan = Math.min(90, Math.max(7, query.daysToScan ?? 30));
  const startD = new Date(query.startDate);
  const results: MuhurtaDayResult[] = [];
  for (let i = 0; i < daysToScan; i++) {
    const curD = new Date(startD.getTime() + i * 86_400_000);
    const dateStr = curD.toISOString().slice(0, 10);
    const dayOfWeekIdx = curD.getUTCDay();
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeekIdx];
    results.push(evaluateMuhurtaSingleDay(dateStr, dayOfWeekIdx, dayName, query, meta));
  }
  return buildMuhurtaReportObject(query, meta, daysToScan, startD, results);
}

/**
 * Non-blocking chunked Muhurta scanner for UI / Android WebView:
 * yields to the browser event loop after eligible 24h scans so the UI never freezes.
 */
export async function findAuspiciousMuhurtasAsync(
  query: MuhurtaQuery,
  onProgress?: (doneDays: number, totalDays: number, partialReport: MuhurtaReport) => void,
  isCancelled?: () => boolean,
): Promise<MuhurtaReport> {
  const meta = PURPOSE_META[query.purpose] || PURPOSE_META.business;
  const daysToScan = Math.min(90, Math.max(7, query.daysToScan ?? 30));
  const startD = new Date(query.startDate);
  const results: MuhurtaDayResult[] = [];
  for (let i = 0; i < daysToScan; i++) {
    if (isCancelled?.()) break;
    const curD = new Date(startD.getTime() + i * 86_400_000);
    const dateStr = curD.toISOString().slice(0, 10);
    const dayOfWeekIdx = curD.getUTCDay();
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeekIdx];
    const dayResult = evaluateMuhurtaSingleDay(dateStr, dayOfWeekIdx, dayName, query, meta);
    results.push(dayResult);
    if (dayResult.windows.length > 0 || (i + 1) % 4 === 0 || i === daysToScan - 1) {
      onProgress?.(i + 1, daysToScan, buildMuhurtaReportObject(query, meta, daysToScan, startD, results));
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  return buildMuhurtaReportObject(query, meta, daysToScan, startD, results);
}
