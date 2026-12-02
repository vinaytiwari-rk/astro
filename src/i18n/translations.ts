export type AppLanguage = 'en' | 'hi';
export type SupportedLanguage = AppLanguage | 'ta' | 'te' | 'kn' | 'gu' | 'bn';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
};

export const SIGN_NAMES_I18N: Record<SupportedLanguage, string[]> = {
  en: [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
  ],
  hi: [
    'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन',
  ],
  ta: [
    'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி',
    'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்',
  ],
  te: [
    'మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య',
    'తులా', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం',
  ],
  kn: [
    'ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ',
    'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ',
  ],
  gu: [
    'મેષ', 'વૃષભ', 'મિથુન', 'કર્ક', 'સિંહ', 'કન્યા',
    'તુલા', 'વૃશ્ચિક', 'ધન', 'મકર', 'કુંભ', 'મીન',
  ],
  bn: [
    'মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা',
    'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন',
  ],
};

export const SIGN_SHORT_I18N: Record<SupportedLanguage, string[]> = {
  en: ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'],
  hi: ['मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  ta: ['மே', 'ரி', 'மி', 'கட', 'சிம்', 'கன்', 'து', 'விரு', 'தனு', 'மக', 'கும்', 'மீ'],
  te: ['మేష', 'వృష', 'మిథు', 'కర్కా', 'సింహ', 'కన్య', 'తులా', 'వృశ్చి', 'ధను', 'మకర', 'కుంభ', 'మీన'],
  kn: ['ಮೇಷ', 'ವೃಷ', 'ಮಿಥು', 'ಕರ್ಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
  gu: ['મેષ', 'વૃષ', 'મિથુ', 'કર્ક', 'સિંહ', 'કન્યા', 'તુલા', 'વૃશ્ચિ', 'ધન', 'મકર', 'કુંભ', 'મીન'],
  bn: ['মেষ', 'বৃষ', 'মিথু', 'কর্ক', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চি', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'],
};

export const PLANET_NAMES_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Asc: 'Lagna', Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mercury',
    Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu', Ketu: 'Ketu',
    Uranus: 'Uranus', Neptune: 'Neptune', Pluto: 'Pluto',
  },
  hi: {
    Asc: 'लग्न', Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
    Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
    Uranus: 'अरुण', Neptune: 'वरुण', Pluto: 'यम',
  },
  ta: {
    Asc: 'லக்னம்', Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்',
    Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது',
    Uranus: 'யுரேனஸ்', Neptune: 'நெப்டியூன்', Pluto: 'புளூட்டோ',
  },
  te: {
    Asc: 'లగ్నం', Sun: 'సూర్యుడు', Moon: 'చంద్రుడు', Mars: 'కుజుడు', Mercury: 'బుధుడు',
    Jupiter: 'గురువు', Venus: 'శుక్రుడు', Saturn: 'శని', Rahu: 'రాహువు', Ketu: 'కేతువు',
    Uranus: 'యురేనస్', Neptune: 'నెప్ట్యూన్', Pluto: 'ప్లూటో',
  },
  kn: {
    Asc: 'ಲಗ್ನ', Sun: 'ಸೂರ್ಯ', Moon: 'ಚಂದ್ರ', Mars: 'ಮಂಗಳ', Mercury: 'ಬುಧ',
    Jupiter: 'ಗುರು', Venus: 'ಶುಕ್ರ', Saturn: 'ಶನಿ', Rahu: 'ರಾಹು', Ketu: 'ಕೇತು',
    Uranus: 'ಯುರೇನಸ್', Neptune: 'ನೆಪ್ಚೂನ್', Pluto: 'ಪ್ಲೂಟೋ',
  },
  gu: {
    Asc: 'લગ્ન', Sun: 'સૂર્ય', Moon: 'ચંદ્ર', Mars: 'મંગળ', Mercury: 'બુધ',
    Jupiter: 'ગુરુ', Venus: 'શુક્ર', Saturn: 'શનિ', Rahu: 'રાહુ', Ketu: 'કેતુ',
    Uranus: 'યુરેનસ', Neptune: 'નેપ્ચ્યુન', Pluto: 'પ્લુટો',
  },
  bn: {
    Asc: 'লগ্ন', Sun: 'সূর্য', Moon: 'চন্দ্র', Mars: 'মঙ্গল', Mercury: 'বুধ',
    Jupiter: 'বৃহস্পতি', Venus: 'শুক্র', Saturn: 'শনি', Rahu: 'রাহু', Ketu: 'কেতু',
    Uranus: 'ইউরেনাস', Neptune: 'নেপচুন', Pluto: 'প্লুটো',
  },
};

export const PLANET_SHORT_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Asc: 'As', Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
    Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke',
    Uranus: 'Ur', Neptune: 'Ne', Pluto: 'Pl',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'Md', AL: 'AL', UL: 'UL', Muntha: 'Mu', Ref: 'Ref',
  },
  hi: {
    Asc: 'ल', Sun: 'सू', Moon: 'चं', Mars: 'मं', Mercury: 'बु',
    Jupiter: 'गु', Venus: 'शु', Saturn: 'श', Rahu: 'रा', Ketu: 'के',
    Uranus: 'अ', Neptune: 'व', Pluto: 'य',
    BL: 'भल', HL: 'होल', GL: 'घल', Mandi: 'मं', AL: 'आल', UL: 'उल', Muntha: 'मुं', Ref: 'आ',
  },
  ta: {
    Asc: 'லக்', Sun: 'சூ', Moon: 'சந்', Mars: 'செவ்', Mercury: 'பு',
    Jupiter: 'குரு', Venus: 'சுக்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது',
    Uranus: 'யு', Neptune: 'நெ', Pluto: 'புள்',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'மாந்தி', AL: 'AL', UL: 'UL', Muntha: 'முந்', Ref: 'Ref',
  },
  te: {
    Asc: 'ల', Sun: 'సూ', Moon: 'చం', Mars: 'కు', Mercury: 'బు',
    Jupiter: 'గు', Venus: 'శు', Saturn: 'శ', Rahu: 'రా', Ketu: 'కే',
    Uranus: 'యు', Neptune: 'నె', Pluto: 'ప్లూ',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'మాంది', AL: 'AL', UL: 'UL', Muntha: 'ముం', Ref: 'Ref',
  },
  kn: {
    Asc: 'ಲ', Sun: 'ಸೂ', Moon: 'ಚಂ', Mars: 'ಮಂ', Mercury: 'ಬು',
    Jupiter: 'ಗು', Venus: 'ಶು', Saturn: 'ಶ', Rahu: 'ರಾ', Ketu: 'ಕೇ',
    Uranus: 'ಯು', Neptune: 'ನೆ', Pluto: 'ಪ್ಲೂ',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'ಮಾಂದಿ', AL: 'AL', UL: 'UL', Muntha: 'ಮುಂ', Ref: 'Ref',
  },
  gu: {
    Asc: 'લ', Sun: 'સૂર્ય', Moon: 'ચં', Mars: 'મં', Mercury: 'બુ',
    Jupiter: 'ગુ', Venus: 'શુ', Saturn: 'શ', Rahu: 'રા', Ketu: 'કે',
    Uranus: 'યુ', Neptune: 'ને', Pluto: 'પ્લુ',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'માંદી', AL: 'AL', UL: 'UL', Muntha: 'મું', Ref: 'Ref',
  },
  bn: {
    Asc: 'ল', Sun: 'সূ', Moon: 'চং', Mars: 'মং', Mercury: 'বু',
    Jupiter: 'বৃহ', Venus: 'শু', Saturn: 'শ', Rahu: 'রা', Ketu: 'কে',
    Uranus: 'ইউ', Neptune: 'নে', Pluto: 'প্লু',
    BL: 'BL', HL: 'HL', GL: 'GL', Mandi: 'মান্দি', AL: 'AL', UL: 'UL', Muntha: 'মুং', Ref: 'Ref',
  },
};

export const NAKSHATRA_HI: Record<string, string> = {
  Ashwini: 'अश्विनी', Bharani: 'भरणी', Krittika: 'कृत्तिका', Rohini: 'रोहिणी',
  Mrigashira: 'मृगशिरा', Ardra: 'आर्द्रा', Punarvasu: 'पुनर्वसु', Pushya: 'पुष्य',
  Ashlesha: 'अश्लेषा', Magha: 'मघा', 'Purva Phalguni': 'पूर्वा फाल्गुनी',
  'Uttara Phalguni': 'उत्तरा फाल्गुनी', Hasta: 'हस्त', Chitra: 'चित्रा',
  Swati: 'स्वाति', Vishakha: 'विशाखा', Anuradha: 'अनुराधा', Jyeshtha: 'ज्येष्ठा',
  Mula: 'मूल', 'Purva Ashadha': 'पूर्वाषाढ़ा', 'Uttara Ashadha': 'उत्तराषाढ़ा',
  Shravana: 'श्रवण', Dhanishta: 'धनिष्ठा', Shatabhisha: 'शतभिषा',
  'Purva Bhadrapada': 'पूर्वा भाद्रपद', 'Uttara Bhadrapada': 'उत्तरा भाद्रपद', Revati: 'रेवती',
};

export const TITHI_HI: Record<string, string> = {
  Pratipada: 'प्रतिपदा', Dwitiya: 'द्वितीया', Tritiya: 'तृतीया', Chaturthi: 'चतुर्थी',
  Panchami: 'पंचमी', Shashthi: 'षष्ठी', Saptami: 'सप्तमी', Ashtami: 'अष्टमी',
  Navami: 'नवमी', Dashami: 'दशमी', Ekadashi: 'एकादशी', Dwadashi: 'द्वादशी',
  Trayodashi: 'त्रयोदशी', Chaturdashi: 'चतुर्दशी', Purnima: 'पूर्णिमा', Amavasya: 'अमावस्या',
};

export const VARA_HI: Record<string, string> = {
  Sunday: 'रविवार', Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार',
  Thursday: 'गुरुवार', Friday: 'शुक्रवार', Saturday: 'शनिवार',
  Ravivara: 'रविवार', Somavara: 'सोमवार', Mangalavara: 'मंगलवार',
  Budhavara: 'बुधवार', Guruvara: 'गुरुवार', Shukravara: 'शुक्रवार', Shanivara: 'शनिवार',
};

export const YOGA_HI: Record<string, string> = {
  Vishkumbha: 'विष्कंभ', Priti: 'प्रीति', Ayushman: 'आयुष्मान', Saubhagya: 'सौभाग्य',
  Shobhana: 'शोभन', Atiganda: 'अतिगंड', Sukarma: 'सुकर्मा', Dhriti: 'धृति',
  Shoola: 'शूल', Ganda: 'गंड', Vriddhi: 'वृद्धि', Dhruva: 'ध्रुव',
  Vyaghata: 'व्याघात', Harshana: 'हर्षण', Vajra: 'वज्र', Siddhi: 'सिद्धि',
  Vyatipata: 'व्यतीपात', Variyan: 'वरीयान', Parigha: 'परिघ', Shiva: 'शिव',
  Siddha: 'सिद्ध', Sadhya: 'साध्य', Shubha: 'शुभ', Shukla: 'शुक्ल',
  Brahma: 'ब्रह्म', Indra: 'इंद्र', Vaidhriti: 'वैधृति',
};

export const KARANA_HI: Record<string, string> = {
  Bava: 'बव', Balava: 'बालव', Kaulava: 'कौलव', Taitila: 'तैतिल',
  Gara: 'गर', Vanija: 'वणिज', 'Vishti (Bhadra)': 'विष्टि (भद्रा)',
  Shakuni: 'शकुनि', Chatushpada: 'चतुष्पद', Naga: 'नाग', Kimstughna: 'किंस्तुघ्न',
};

export const DIGNITY_HI: Record<string, string> = {
  Exalted: 'उच्च',
  Moolatrikona: 'मूलत्रिकोण',
  'Own Sign': 'स्वराशि',
  'Great Friend': 'अति मित्र',
  Friend: 'मित्र',
  Neutral: 'सम',
  Enemy: 'शत्रु',
  'Great Enemy': 'अति शत्रु',
  Debilitated: 'नीच',
  '-': '—',
  Self: 'स्वयं',
};

export const VARGA_NAME_HI: Record<string, { name: string; sig: string }> = {
  D1: { name: 'राशि कुंडली', sig: 'शरीर, सामान्य जीवन एवं भाग्य' },
  D2: { name: 'होरा कुंडली', sig: 'धन, संपत्ति एवं आजीविका' },
  D3: { name: 'द्रेष्काण', sig: 'भाई-बहन, पराक्रम एवं पहल' },
  D4: { name: 'चतुर्थांश', sig: 'घर, अचल संपत्ति एवं सुख' },
  D5: { name: 'पंचमांश', sig: 'यश, अधिकार एवं आध्यात्मिक पुण्य' },
  D6: { name: 'षष्ठांश', sig: 'स्वास्थ्य, रोग एवं शत्रु विजय' },
  D7: { name: 'सप्तांश', sig: 'संतान, रचनात्मकता एवं वंश' },
  D8: { name: 'अष्टमांश', sig: 'आयु एवं आकस्मिक परिवर्तन' },
  D9: { name: 'नवांश', sig: 'विवाह, धर्म, आंतरिक बल एवं फल' },
  D10: { name: 'दशमांश', sig: 'करियर, पद, व्यवसाय एवं प्रतिष्ठा' },
  D11: { name: 'रुद्रांश', sig: 'लाभ, सम्मान एवं प्रतिस्पर्धा' },
  D12: { name: 'द्वादशांश', sig: 'माता-पिता, कुल एवं पूर्वज' },
  D16: { name: 'षोडशांश', sig: 'वाहन, सुख-सुविधाएँ एवं आनंद' },
  D20: { name: 'विंशांश', sig: 'उपासना, भक्ति एवं आध्यात्म' },
  D24: { name: 'चतुर्विंशांश (सिद्धांश)', sig: 'उच्च शिक्षा, ज्ञान एवं विद्या' },
  D27: { name: 'सप्तविंशांश (भांश)', sig: 'शारीरिक बल एवं सहनशक्ति' },
  D30: { name: 'त्रिंशांश', sig: 'कष्ट, चरित्र एवं सूक्ष्म प्रवृत्तियाँ' },
  D40: { name: 'खवेदांश', sig: 'मातृ पक्ष एवं शुभत्व' },
  D45: { name: 'अक्षवेदांश', sig: 'पितृ पक्ष, नैतिकता एवं आचरण' },
  D60: { name: 'षष्ट्यंश', sig: 'पूर्व जन्म कर्म एवं सूक्ष्म फल' },
};

export const MISC_TERMS_HI: Record<string, string> = {
  Shukla: 'शुक्ल पक्ष',
  Krishna: 'कृष्ण पक्ष',
  Movable: 'चर',
  Fixed: 'स्थिर',
  Dual: 'द्विस्वभाव',
  Deva: 'देव गण',
  Manushya: 'मनुष्य गण',
  Rakshasa: 'राक्षस गण',
  Adi: 'आदि नाड़ी',
  Madhya: 'मध्य नाड़ी',
  Antya: 'अंत्य नाड़ी',
  Brahmin: 'ब्राह्मण',
  Kshatriya: 'क्षत्रिय',
  Vaishya: 'वैश्य',
  Shudra: 'शूद्र',
  Quadruped: 'चतुष्पद',
  Human: 'मानव',
  Aquatic: 'जलचर',
  Wild: 'वनचर',
  Insect: 'कीट',
  Good: 'शुभ / उत्तम',
  Average: 'मध्यम',
  Caution: 'सावधानी',
  Present: 'उपस्थित',
  'Mitigated (Cancelled)': 'भंग / निरस्त',
  Clear: 'दोष मुक्त',
  Strong: 'सबल',
  Balanced: 'संतुलित',
  'Needs Care': 'ध्यान अपेक्षित',
  'Attention Needed': 'ध्यान अपेक्षित',
  Running: 'वर्तमान',
  'Very Favorable': 'अत्यंत शुभ',
  Supportive: 'सहयोगी',
  'Mixed / Transformative': 'मिश्रित / परिवर्तनकारी',
  Challenging: 'चुनौतीपूर्ण',
  'Highly Auspicious': 'अत्यंत शुभ',
  Favorable: 'अनुकूल',
  'Balanced / Mixed': 'संतुलित / मिश्रित',
  'Requires Effort': 'परिश्रम अपेक्षित',
  'Strong Promise': 'प्रबल योग',
  'Moderate Promise': 'मध्यम योग',
  'Delayed / Effort Needed': 'विलंब / प्रयास अपेक्षित',
  'Strong Yes / Favorable': 'प्रबल हाँ / अत्यंत शुभ',
  'Favorable with Effort': 'प्रयास से सफलता',
  'Delayed / Conditional': 'विलंब / शर्तों सहित',
  'Unfavorable / Reconsider': 'प्रतिकूल / पुनर्विचार करें',
  'Strong & Auspicious': 'अत्यंत शुभ व बलवान',
  Auspicious: 'शुभ',
  'Obstructed (Vedha)': 'वेध युक्त (बाधित)',
  'Mixed / Kakshya Supported': 'मिश्रित / कक्ष्या समर्थित',
  Testing: 'परीक्षात्मक',
  'Mild': 'सामान्य / अल्प',
  'Moderate': 'मध्यम',
  'High': 'प्रबल / उच्च',
  'Low': 'न्यून',
  'No Dosha': 'दोष मुक्त',
  'Active': 'सक्रिय',
  'Cancelled': 'भंग / निरस्त',
  Kendra: 'केंद्र',
  Trikona: 'त्रिकोण',
  Dusthana: 'दुःस्थान',
  Upachaya: 'उपचय',
  Maraka: 'मारक',
  Benefic: 'शुभ',
  Malefic: 'पाप / क्रूर',
  Vargottama: 'वर्गोत्तम',
  Combust: 'अस्त',
  Retrograde: 'वक्री',
  Direct: 'मार्गी',
  'Shukla Paksha': 'शुक्ल पक्ष',
  'Krishna Paksha': 'कृष्ण पक्ष',
  Pournami: 'पूर्णिमा',
  Vishti: 'विष्टि (भद्रा)',
  Pushkar: 'पुष्कर',
  Janma: 'जन्म तारा',
  Sampat: 'सम्पत् तारा',
  Vipat: 'विपत् तारा',
  Kshema: 'क्षेम तारा',
  Pratyak: 'प्रत्यरि / प्रत्यक् तारा',
  Sadhana: 'साधक / साधना तारा',
  Naidhana: 'नैधन तारा',
  Mitra: 'मित्र तारा',
  'Parama Mitra': 'परम मित्र तारा',
  'Janma (Neutral)': 'जन्म तारा (मध्यम)',
  'Sampat (Wealth — Auspicious)': 'सम्पत् तारा (धन व शुभ)',
  'Vipat (Obstacle — Caution)': 'विपत् तारा (अवरोध — सावधानी)',
  'Kshema (Well-being — Auspicious)': 'क्षेम तारा (कल्याणकारी व शुभ)',
  'Pratyak (Friction — Caution)': 'प्रत्यक् तारा (अड़चन — सावधानी)',
  'Sadhana (Achievement — Auspicious)': 'साधना तारा (कार्यसिद्धि व शुभ)',
  'Naidhana (Testing — Avoid)': 'नैधन तारा (कष्टकारी — वर्जित)',
  'Mitra (Friendly — Auspicious)': 'मित्र तारा (सहयोगी व शुभ)',
  'Parama Mitra (Very Auspicious)': 'परम मित्र तारा (अत्यंत शुभ)',
  'Tiger (F)': 'व्याघ्र योनि (स्त्री)',
  'Rat (M)': 'मूषक योनि (पुरुष)',
};

const missingTranslationSet = new Set<string>();

export function reportMissingTranslation(namespace: string, key: string, lang: string): void {
  if (!key || lang === 'en') return;
  const sig = `${lang}:${namespace}:${key}`;
  if (!missingTranslationSet.has(sig)) {
    missingTranslationSet.add(sig);
    const metaEnv = (import.meta as unknown as { env?: { DEV?: boolean } }).env;
    if (typeof console !== 'undefined' && metaEnv?.DEV) {
      console.warn(`[i18n] Missing translation for ${sig}`);
    }
  }
}

export function getMissingTranslations(): string[] {
  return Array.from(missingTranslationSet).sort();
}

export function clearMissingTranslations(): void {
  missingTranslationSet.clear();
}

const SIGN_NAME_TO_IDX: Record<string, number> = {
  Aries: 0, Mesha: 0,
  Taurus: 1, Vrishabha: 1,
  Gemini: 2, Mithuna: 2,
  Cancer: 3, Karka: 3,
  Leo: 4, Simha: 4,
  Virgo: 5, Kanya: 5,
  Libra: 6, Tula: 6,
  Scorpio: 7, Vrishchika: 7,
  Sagittarius: 8, Dhanu: 8,
  Capricorn: 9, Makara: 9,
  Aquarius: 10, Kumbha: 10,
  Pisces: 11, Meena: 11,
};

export function trSign(idx: number, lang: SupportedLanguage | string): string {
  const dict = SIGN_NAMES_I18N[lang as SupportedLanguage] || SIGN_NAMES_I18N.en;
  return dict[((idx % 12) + 12) % 12] ?? SIGN_NAMES_I18N.en[0];
}

export function trSignShort(idx: number, lang: SupportedLanguage | string): string {
  const dict = SIGN_SHORT_I18N[lang as SupportedLanguage] || SIGN_SHORT_I18N.en;
  return dict[((idx % 12) + 12) % 12] ?? SIGN_SHORT_I18N.en[0];
}

export function trPlanet(id: string, lang: SupportedLanguage | string): string {
  const resolved = PLANET_NAMES_I18N[lang as SupportedLanguage]?.[id];
  if (resolved) return resolved;
  reportMissingTranslation('planet', id, lang);
  return PLANET_NAMES_I18N.en[id] ?? id;
}

export function trPlanetShort(id: string, lang: SupportedLanguage | string): string {
  return PLANET_SHORT_I18N[lang as SupportedLanguage]?.[id] ?? id;
}

export function trTerm(val: string, lang: SupportedLanguage | string): string {
  if (!val || lang === 'en') return val;
  const trimmed = val.trim();
  if (lang === 'hi' && /[\u0900-\u097F]/.test(trimmed)) {
    return val;
  }
  // Check active language first across all shastric dictionaries
  const langMatch =
    NAKSHATRA_I18N[lang as SupportedLanguage]?.[trimmed] ??
    TITHI_I18N[lang as SupportedLanguage]?.[trimmed] ??
    VARA_I18N[lang as SupportedLanguage]?.[trimmed] ??
    DIGNITY_I18N[lang as SupportedLanguage]?.[trimmed] ??
    MISC_TERMS_I18N[lang as SupportedLanguage]?.[trimmed] ??
    PLANET_NAMES_I18N[lang as SupportedLanguage]?.[trimmed];
  if (langMatch) return langMatch;

  if (trimmed in SIGN_NAME_TO_IDX) {
    return trSign(SIGN_NAME_TO_IDX[trimmed], lang);
  }

  // Hindi extended term tables apply strictly when active language is Hindi ('hi')
  if (lang === 'hi') {
    const hiMatch =
      NAKSHATRA_HI[trimmed] ??
      TITHI_HI[trimmed] ??
      VARA_HI[trimmed] ??
      YOGA_HI[trimmed] ??
      KARANA_HI[trimmed] ??
      DIGNITY_HI[trimmed] ??
      PLANET_NAMES_I18N.hi[trimmed] ??
      MISC_TERMS_HI[trimmed];
    if (hiMatch) return hiMatch;
  }

  reportMissingTranslation('trTerm', trimmed, lang);
  return val;
}

export function trVarga(id: string, fallbackName: string, fallbackSig: string, lang: AppLanguage | SupportedLanguage) {
  if (lang === 'hi') {
    if (VARGA_NAME_HI[id]) {
      return VARGA_NAME_HI[id];
    }
    reportMissingTranslation('trVarga', id, lang);
  }
  return { name: fallbackName, sig: fallbackSig };
}

export interface UiTextBundle {
  appSub: string;
  tabs: Record<string, string>;
  editNew: string;
  nowPrashna: string;
  bookletBtn: string;
  chartStyles: Record<'north' | 'south' | 'east', string>;
  ayanamsaLabels: Record<string, string>;
  houseSystems: Record<string, string>;
  common: {
    lagna: string;
    moon: string;
    ayanamsa: string;
    body: string;
    sign: string;
    degree: string;
    nakshatra: string;
    lords: string;
    house: string;
    karaka: string;
    dignity: string;
    planet: string;
    status: string;
    notes: string;
    score: string;
    max: string;
    total: string;
    date: string;
    period: string;
    forecastDate: string;
    exportReport: string;
    printPdf: string;
    close: string;
    cancel: string;
    saveApply: string;
    saveNew: string;
    done: string;
    now: string;
    jumpToDate: string;
  };
  basics: {
    showSpecialLagnas: string;
    overlaySav: string;
    rightChart: string;
    grahaLongitudes: string;
    bhavaCusps: string;
    specialLagnas: string;
    panchangHeading: string;
    vara: string;
    tithi: string;
    yoga: string;
    karana: string;
    horaLord: string;
    sunriseSunset: string;
    moonriseMoonset: string;
    dayDuration: string;
    effectiveTz: string;
    lmst: string;
    julianDay: string;
    ganaYoniNadi: string;
    left: string;
  };
  predictionsTabs: Record<string, string>;
  branchesTabs: Record<string, string>;
  dashaTabs: Record<string, string>;
  toolsTabs: Record<string, string>;
  loadingModule: string;
  ayanamsaDescriptions: Record<string, string>;
  settings: {
    modalTitle: string;
    ayanamsaLabel: string;
    chartStyleLabel: string;
    houseSystemLabel: string;
    lunarNodesLabel: string;
    meanNode: string;
    trueNode: string;
    dashaYearLabel: string;
    solarYear: string;
    siderealYear: string;
    savanaYear: string;
    charaKarakasLabel: string;
    sevenKarakas: string;
    eightKarakas: string;
    horaMethodLabel: string;
    classicalHora: string;
    samasaptamaHora: string;
    includeOuterPlanets: string;
    topocentricTitle: string;
    topocentricHint: string;
    checkUpdates: string;
    backupRestoreBtn: string;
    reportBugBtn: string;
  };
  errorBoundary: {
    title: string;
    userSummary: string;
    technicalDetails: string;
    retryLimitReached: string;
    retryView: string;
    returnHome: string;
    reportBug: string;
  };
  mobileHome: {
    newNative: string;
    astroServices: string;
    quickAccess: string;
    tools: {
      kundli: string;
      dasha: string;
      predictions: string;
      milan: string;
      panchang: string;
      varshaphal: string;
      remedies: string;
      researchLab: string;
      booklet: string;
    };
    genderShort: { male: string; female: string; other: string };
    editBirthAria: string;
    lagna: string;
    moonSign: string;
    nakshatra: string;
    openKundli: string;
    newKundli: string;
    savedProfiles: string;
    prashnaNatalBadge: string;
    askOracleTitle: string;
    askOracleSub: string;
    activeDasha: string;
    allDashas: string;
    todayPanchang: string;
    tithi: string;
    yoga: string;
    sunriseSunset: string;
    rahuKalam: string;
    choghadiya: string;
    dailyRashifal: string;
    fullForecast: string;
    createKundliTitle: string;
    fullName: string;
    enterName: string;
    gender: string;
    male: string;
    female: string;
    other: string;
    birthTime: string;
    birthDate: string;
    birthPlace: string;
    searchCity: string;
    generateOpen: string;
  };
  mobileKundli: {
    tabs: {
      charts: string;
      planets: string;
      basics: string;
      strengths: string;
      doshas: string;
    };
    editAria: string;
    pdfAria: string;
    styleShort: { north: string; south: string; east: string };
    ascShort: string;
    lagnaKundliD1: string;
    navamshaD9: string;
    ascendantTitle: string;
    degLabel: string;
    starLabel: string;
    nakshatraLabel: string;
    dignityLabel: string;
    chalitLabel: string;
    relExplorerTitle: string;
    relExplorerSub: string;
    selectPlanet: string;
    signLord: string;
    nakshatraLord: string;
    sameSignHouse: string;
    sameSign: string;
    sameHouse: string;
    degSep: string;
    aspectAnalysis: string;
    castByPlanet: string;
    receivedByPlanet: string;
    noAspectData: string;
    dispositorChain: string;
    divComparison: string;
    naturalFriendship: string;
    relNote: string;
    birthPanchang: string;
    sunrise: string;
    sunset: string;
    avakahadaChakra: string;
    varnaVashya: string;
    ganaYoni: string;
    nadiTatva: string;
    nameSyllable: string;
    dashaBalance: string;
    ishtaTitle: string;
    primaryIshta: string;
    lifeGem: string;
    rudraksha: string;
    mukhiUnit: string;
    sunSign: string;
    ghataVarTithi: string;
    shadbalaTitle: string;
    strongLabel: string;
    avgLabel: string;
    savTitle: string;
    doshaTitle: string;
    mangalDosha: string;
    kaalSarpDosha: string;
    clearStatus: string;
    majorTransits: string;
    fullDashaBtn: string;
    predictionsBtn: string;
    openFullPdfBtn: string;
  };
  bugReport: {
    modalTitle: string;
    introNote: string;
    categoryLabel: string;
    categories: {
      calculation: string;
      ui: string;
      translation: string;
      print: string;
      crash: string;
      other: string;
    };
    titleLabel: string;
    titlePlaceholder: string;
    stepsLabel: string;
    stepsPlaceholder: string;
    consentLogs: string;
    includeChartMeta: string;
    privacyNote: string;
    backendNotice: string;
    downloadJson: string;
    copySummary: string;
    copied: string;
  };
}

export const UI_TEXT_EN: UiTextBundle = {
  appSub: 'Vedic Ephemeris & Kundali Studio',
    tabs: {
      basics: 'Basics & Charts',
      predictions: 'Predictions & Life Reading',
      branches: 'Astrology Branches',
      prashna: 'Prashna Kundali',
      vargas: 'Divisional (D1–D60)',
      dasha: 'Dashas',
      ashtakavarga: 'Ashtakavarga',
      strength: 'Shadbala & Yogas',
      transits: 'Transits · Choghadiya',
      tools: 'BTR · Avasthas · Calendar',
      astroTools: 'Numerology · Rashifal · Names · Gems',
      match: 'Match Making',
    },
    editNew: 'Edit / New',
    nowPrashna: 'Now Prashna',
    bookletBtn: 'Brihat Kundli PDF',
    chartStyles: { north: 'North Indian', south: 'South Indian', east: 'East Indian' },
    ayanamsaLabels: {
      lahiri: 'Lahiri (Chitra Paksha)',
      true_chitra: 'True Chitra (Spica = 180°)',
      kp: 'Krishnamurti (KP)',
      raman: 'B.V. Raman',
      fagan_bradley: 'Fagan-Bradley',
      yukteswar: 'Sri Yukteswar',
      tropical: 'Sayana (Tropical 0°)',
    },
    houseSystems: {
      whole_sign: 'Whole Sign',
      sripati: 'Sripati Bhava',
      equal: 'Equal House',
    },
    common: {
      lagna: 'Lagna',
      moon: 'Moon',
      ayanamsa: 'Ayanamsa',
      body: 'Body',
      sign: 'Sign',
      degree: 'Degree',
      nakshatra: 'Nakshatra (Pada)',
      lords: 'Sign / Nak / Sub',
      house: 'H',
      karaka: 'Karaka',
      dignity: 'Dignity',
      planet: 'Planet',
      status: 'Status',
      notes: 'Notes',
      score: 'Score',
      max: 'Max',
      total: 'Total',
      date: 'Date',
      period: 'Period',
      forecastDate: 'Forecast Date',
      exportReport: 'Print / PDF Report',
      printPdf: 'Print / Save as PDF',
      close: 'Close',
      cancel: 'Cancel',
      saveApply: 'Apply & Update Chart',
      saveNew: 'Save as New Profile',
      done: 'Done',
      now: 'Now',
      jumpToDate: 'Jump to Date',
    },
    basics: {
      showSpecialLagnas: 'Show Special Lagnas (AL, UL, HL, GL, Md)',
      overlaySav: 'Overlay SAV Bindus',
      rightChart: 'Right Chart:',
      grahaLongitudes: 'Graha Longitudes',
      bhavaCusps: 'Bhava Cusps',
      specialLagnas: 'Special Lagnas',
      panchangHeading: 'Panchang & Astronomical Data',
      vara: 'Vara (Weekday)',
      tithi: 'Tithi',
      yoga: 'Nitya Yoga',
      karana: 'Karana',
      horaLord: 'Planetary Hora Lord',
      sunriseSunset: 'Sunrise / Sunset',
      moonriseMoonset: 'Moonrise / Moonset',
      dayDuration: 'Day Duration (Dinamana)',
      effectiveTz: 'Effective Timezone',
      lmst: 'Sidereal Time (LMST)',
      julianDay: 'Julian Day (UT)',
      ganaYoniNadi: 'Birth Gana / Yoni / Nadi',
      left: 'left',
    },
    predictionsTabs: {
      eventsLedger: '120-Yr Events, Accidents & Life Q&A',
      pastFuture: 'Past Life & Future Becoming',
      advancedTechniques: '1000+ Empirical Rules & Systems Approach',
      bhriguNadi: 'Bhrigu Nandi Nadi (BNN)',
      bhavesha144: 'House Lords (144)',
      yuti: 'Yuti (2–7 Conjunctions)',
      bhavatBhavam: 'Bhavat Bhavam (House→House)',
      drishtiWise: 'Aspects / Drishti',
      planetInSign: 'Planets in Signs',
      planetInNakshatra: 'Planets in Nakshatras',
      planetInHouse: 'Planets in Houses',
      houseWise: 'House-wise (H1–H12)',
      degreeWise: 'Degree-wise (Ansha)',
      dashaWise: 'Dasha-wise',
      gocharWise: 'Gochar-wise (Transits)',
      divisional: 'Divisional Charts (D2–D60)',
      branchesNumerology: 'Branches & Numerology',
    },
    branchesTabs: {
      financial: 'Financial (D2/D4)',
      education: 'Education (D24)',
      career: 'Career (D10)',
      marriage: 'Marriage (D9)',
      intimacy: 'Intimacy & Sexuality',
      child: 'Child / Progeny (D7)',
      family: 'Childhood & Family (D12/D3)',
      life: 'Life & Spirituality (D20)',
      medical: 'Medical / Disease (D6)',
      other: 'Vastu · Muhurta · Western',
    },
    dashaTabs: {
      vimshottari: 'Vimshottari (120 Yr)',
      yogini: 'Yogini (36 Yr)',
      ashtottari: 'Ashtottari (108 Yr)',
      narayana: 'Narayana Dasha (Jaimini)',
      sudarshana: 'Sudarshana Chakra',
    },
    toolsTabs: {
      btr: 'Birth Time Rectification (BTR)',
      avasthas: 'Avasthas · Graha Yuddha · Upagrahas',
      muhurta: 'Muhurta Date Finder',
      calendar: '10-Year Transit & Eclipse Calendar',
    },
    loadingModule: 'Loading module…',
    ayanamsaDescriptions: {
      lahiri: 'Official Indian Astronomical Ephemeris / Govt. of India standard',
      true_chitra: 'Jagannatha Hora style placing Spica strictly at 0° Libra (180°)',
      kp: 'KP New/Senthilathiban ayanamsa used in Krishnamurti Paddhati',
      raman: "Prof. B.V. Raman ayanamsa (~1°24' less than Lahiri)",
      fagan_bradley: "Western Sidereal standard (~53' greater than Lahiri)",
      yukteswar: 'Swami Sri Yukteswar ayanamsa',
      tropical: 'No ayanamsa offset (Vernal Equinox = 0° Aries)',
    },
    settings: {
      modalTitle: 'Calculation & Display Preferences',
      ayanamsaLabel: 'Ayanamsa System',
      chartStyleLabel: 'Chart Style',
      houseSystemLabel: 'House System (Bhava)',
      lunarNodesLabel: 'Lunar Nodes (Rahu / Ketu)',
      meanNode: 'Mean Node (Classical Default)',
      trueNode: 'True Osculating Node',
      dashaYearLabel: 'Dasha Year Length',
      solarYear: '365.2425 days (Solar Year)',
      siderealYear: '365.2564 days (Sidereal Year)',
      savanaYear: '360.0000 days (Savana Year)',
      charaKarakasLabel: 'Chara Karakas',
      sevenKarakas: '7 Karakas (Sun–Saturn Standard)',
      eightKarakas: '8 Karakas (incl. Rahu as PiK)',
      horaMethodLabel: 'Hora (D2) Method',
      classicalHora: 'Classical (Cancer / Leo)',
      samasaptamaHora: 'Samasaptama (Even/Odd Signs)',
      includeOuterPlanets: 'Include Outer Planets (Uranus, Neptune, Pluto)',
      topocentricTitle: 'Topocentric Lunar Coordinates (Parallax Correction)',
      topocentricHint: 'Earth-surface observer parallax correction for eclipse timing & KP sub-sub boundaries',
      checkUpdates: 'Check for App Updates',
      backupRestoreBtn: 'Backup & Restore Center',
      reportBugBtn: 'Report a Bug / Export Diagnostics',
    },
    errorBoundary: {
      title: 'This module encountered a display or calculation issue',
      userSummary: 'Something interrupted this screen cleanly so your saved charts and settings remain safe. You can retry loading or return home.',
      technicalDetails: 'Developer Diagnostics',
      retryLimitReached: 'Repeated errors occurred in this view. Return Home or export diagnostics so it can be investigated.',
      retryView: 'Retry View',
      returnHome: 'Return Home',
      reportBug: 'Report Bug',
    },
    mobileHome: {
      newNative: 'New Native',
      astroServices: 'Astrology Services',
      quickAccess: 'Quick Access',
      tools: {
        kundli: 'Kundli',
        dasha: 'Dashas',
        predictions: 'Predict',
        milan: 'Match',
        panchang: 'Panchang',
        varshaphal: 'Varshaphal',
        remedies: 'Remedies',
        researchLab: 'Research Lab',
        booklet: 'PDF Report',
      },
      genderShort: { male: 'M', female: 'F', other: 'O' },
      editBirthAria: 'Edit Birth Details',
      lagna: 'Lagna',
      moonSign: 'Moon',
      nakshatra: 'Nakshatra',
      openKundli: 'Open Kundli',
      newKundli: 'New Kundli',
      savedProfiles: 'Saved Profiles',
      prashnaNatalBadge: 'PRASHNA + NATAL HYBRID',
      askOracleTitle: 'Ask Diagnostic Oracle & Get Remedies',
      askOracleSub: '23 life domains · Live divisional & transit engine',
      activeDasha: 'Active Vimshottari Dasha',
      allDashas: 'All Dashas',
      todayPanchang: "Today's Panchang",
      tithi: 'Tithi',
      yoga: 'Yoga',
      sunriseSunset: 'Sun Rise / Set',
      rahuKalam: 'Rahu Kalam',
      choghadiya: 'Choghadiya',
      dailyRashifal: 'Daily Rashifal',
      fullForecast: 'Full Forecast',
      createKundliTitle: 'Create New Kundli',
      fullName: 'Full Name',
      enterName: 'Enter name',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      birthTime: 'Birth Time',
      birthDate: 'Date of Birth (DD-MM-YYYY)',
      birthPlace: 'Birth Place (City)',
      searchCity: 'Search city...',
      generateOpen: 'Generate & Open Kundli',
    },
    mobileKundli: {
      tabs: {
        charts: 'Charts',
        planets: 'Planets',
        basics: 'Basics',
        strengths: 'Strength',
        doshas: 'Dosha & Gochar',
      },
      editAria: 'Edit',
      pdfAria: 'PDF Report',
      styleShort: { north: 'North', south: 'South', east: 'East' },
      ascShort: 'Asc:',
      lagnaKundliD1: 'Lagna Kundli (D-1)',
      navamshaD9: 'Navamsha Chart (D-9)',
      ascendantTitle: 'Ascendant (Lagna)',
      degLabel: 'Deg:',
      starLabel: 'Star:',
      nakshatraLabel: 'Nakshatra:',
      dignityLabel: 'Dignity:',
      chalitLabel: 'Chalit:',
      relExplorerTitle: 'Planetary Relationship Explorer',
      relExplorerSub: 'Conjunctions, aspects, dispositors and divisional comparison',
      selectPlanet: 'Select planet',
      signLord: 'Sign lord:',
      nakshatraLord: 'Nakshatra lord:',
      sameSignHouse: 'Same Sign & House',
      sameSign: 'Same sign',
      sameHouse: 'Same house',
      degSep: 'Degree separation',
      aspectAnalysis: 'Aspect Analysis',
      castByPlanet: 'Cast by this planet',
      receivedByPlanet: 'Received by this planet',
      noAspectData: 'No aspect data available.',
      dispositorChain: 'Dispositor Chain',
      divComparison: 'Divisional Chart Comparison',
      naturalFriendship: 'Natural Planetary Friendship',
      relNote: 'This explorer organizes values already present in the calculated chart. It does not alter astronomical calculations or prediction rules.',
      birthPanchang: 'Birth Panchang',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      avakahadaChakra: 'Avakahada Chakra',
      varnaVashya: 'Varna / Vashya',
      ganaYoni: 'Gana / Yoni',
      nadiTatva: 'Nadi / Tatva',
      nameSyllable: 'Name Syllable',
      dashaBalance: 'Balance of Dasha at Birth',
      ishtaTitle: 'Ishta Devata & Lucky Gem',
      primaryIshta: 'Ishta Devata',
      lifeGem: 'Life Gemstone',
      rudraksha: 'Rudraksha',
      mukhiUnit: 'Mukhi',
      sunSign: 'Sun Sign',
      ghataVarTithi: 'Ghata Day / Tithi',
      shadbalaTitle: 'Shadbala Planet Strength',
      strongLabel: 'Strong',
      avgLabel: 'Avg',
      savTitle: 'Sarvashtakavarga (SAV 337)',
      doshaTitle: 'Key Dosha Analysis',
      mangalDosha: 'Mangal Dosha',
      kaalSarpDosha: 'Kaal Sarp Dosha',
      clearStatus: 'Clear',
      majorTransits: 'Major Transits from Moon',
      fullDashaBtn: 'Full Dasha',
      predictionsBtn: 'Predictions',
      openFullPdfBtn: 'Open Complete Birth Report (PDF)',
    },
    bugReport: {
      modalTitle: 'In-App Bug Reporter & Diagnostics',
      introNote: 'Export a sanitized diagnostic bundle to attach when reporting an issue. Sensitive personal details are redacted by default.',
      categoryLabel: 'Issue Category',
      categories: {
        calculation: 'Astrology Calculation',
        ui: 'Screen / Layout / Navigation',
        translation: 'Hindi / English Translation',
        print: 'Print / PDF Export',
        crash: 'Crash / Error Boundary',
        other: 'Other',
      },
      titleLabel: 'Short Summary',
      titlePlaceholder: 'e.g. Print button unresponsive in Dasha view on Android',
      stepsLabel: 'Steps to Reproduce & Expected Behaviour',
      stepsPlaceholder: 'Describe what you tapped and what happened instead...',
      consentLogs: 'Include sanitized runtime/error metadata and app settings',
      includeChartMeta: 'Include non-identifying astronomical settings (ayanamsa & house system only, never name/date/place)',
      privacyNote: 'Names, exact birth dates, birth times, and cities are excluded from diagnostic exports.',
      backendNotice: 'Offline / Local Export Mode: No remote bug-tracking server is configured, so this prepares a portable JSON report and clipboard summary you can share directly.',
      downloadJson: 'Download Diagnostics (.json)',
      copySummary: 'Copy Report Summary',
      copied: 'Copied to clipboard',
    },
  };

export const UI_TEXT_HI: UiTextBundle = {
  appSub: 'वैदिक पंचांग एवं कुंडली ज्योतिष सॉफ्टवेयर',
    tabs: {
      basics: 'कुंडली एवं ग्रह',
      predictions: 'फलादेश एवं जीवन विश्लेषण',
      branches: 'ज्योतिष शाखाएँ',
      prashna: 'प्रश्न कुंडली',
      vargas: 'षोडशवर्ग (D1–D60)',
      dasha: 'दशा फल',
      ashtakavarga: 'अष्टकवर्ग',
      strength: 'षड्बल एवं योग',
      transits: 'गोचर व चौघड़िया',
      tools: 'BTR · अवस्था · पंचांग',
      astroTools: 'अंक ज्योतिष · राशिफल · नाम · रत्न',
      match: 'कुंडली मिलान',
    },
    editNew: 'नया / संपादन',
    nowPrashna: 'तत्काल प्रश्न',
    bookletBtn: 'बृहत् कुंडली PDF',
    chartStyles: { north: 'उत्तर भारतीय', south: 'दक्षिण भारतीय', east: 'पूर्व भारतीय' },
    ayanamsaLabels: {
      lahiri: 'लाहिड़ी (चित्रपक्ष)',
      true_chitra: 'सत्य चित्रा (चित्रा = 180°)',
      kp: 'कृष्णमूर्ति (KP)',
      raman: 'बी.वी. रमन',
      fagan_bradley: 'फैगन-ब्रैडली',
      yukteswar: 'श्री युक्तेश्वर',
      tropical: 'सायन (0°)',
    },
    houseSystems: {
      whole_sign: 'संपूर्ण राशि (Whole Sign)',
      sripati: 'श्रीपति भाव चलित',
      equal: 'समान भाव',
    },
    common: {
      lagna: 'लग्न',
      moon: 'चंद्र',
      ayanamsa: 'अयनांश',
      body: 'ग्रह / बिंदु',
      sign: 'राशि',
      degree: 'अंश',
      nakshatra: 'नक्षत्र (चरण)',
      lords: 'राशि / नक्षत्र / उप-स्वामी',
      house: 'भाव',
      karaka: 'कारक',
      dignity: 'अवस्था / बल',
      planet: 'ग्रह',
      status: 'स्थिति',
      notes: 'विवरण',
      score: 'अंक',
      max: 'अधिकतम',
      total: 'योग',
      date: 'तिथि / दिनांक',
      period: 'अवधि',
      forecastDate: 'फलादेश दिनांक',
      exportReport: 'प्रिंट / PDF रिपोर्ट',
      printPdf: 'प्रिंट / PDF सहेजें',
      close: 'बंद करें',
      cancel: 'रद्द करें',
      saveApply: 'लागू करें व कुंडली देखें',
      saveNew: 'नए प्रोफ़ाइल में सहेजें',
      done: 'पूर्ण',
      now: 'अभी',
      jumpToDate: 'दिनांक पर जाएँ',
    },
    basics: {
      showSpecialLagnas: 'विशेष लग्न दिखाएँ (AL, UL, HL, GL, मंदी)',
      overlaySav: 'सर्वाष्टकवर्ग (SAV) बिंदु दिखाएँ',
      rightChart: 'दूसरी कुंडली:',
      grahaLongitudes: 'ग्रह स्पष्ट एवं नक्षत्र',
      bhavaCusps: 'भाव मध्य एवं संधि',
      specialLagnas: 'विशेष लग्न',
      panchangHeading: 'पंचांग एवं खगोलीय विवरण',
      vara: 'वार',
      tithi: 'तिथि',
      yoga: 'नित्य योग',
      karana: 'करण',
      horaLord: 'होरा स्वामी',
      sunriseSunset: 'सूर्योदय / सूर्यास्त',
      moonriseMoonset: 'चंद्रोदय / चंद्रास्त',
      dayDuration: 'दिनमान',
      effectiveTz: 'समय क्षेत्र (UTC)',
      lmst: 'स्थानीय नक्षत्र समय',
      julianDay: 'जूलियन दिवस',
      ganaYoniNadi: 'गण / योनि / नाड़ी',
      left: 'शेष',
    },
    predictionsTabs: {
      eventsLedger: '120 वर्ष घटनाएँ, दुर्घटना व Q&A',
      pastFuture: 'पूर्व जन्म व भविष्य गति',
      advancedTechniques: '1000+ उन्नत सूत्र (सिस्टम व व्यावहारिक फल)',
      bhriguNadi: 'भृगु नंदी नाड़ी (BNN)',
      bhavesha144: 'भावेश फल (144 योग)',
      yuti: 'युति फल (2–7 ग्रह)',
      bhavatBhavam: 'भावात् भावम् फल',
      drishtiWise: 'ग्रह दृष्टि फल (Aspects)',
      planetInSign: 'ग्रह राशि फल',
      planetInNakshatra: 'ग्रह नक्षत्र फल',
      planetInHouse: 'भावों में ग्रह फल',
      houseWise: 'द्वादश भाव फल (H1–H12)',
      degreeWise: 'अंश फल (Degree)',
      dashaWise: 'दशा फल',
      gocharWise: 'गोचर फल',
      divisional: 'वर्ग कुंडली (D2–D60)',
      branchesNumerology: 'ज्योतिष शाखाएँ व अंक ज्योतिष',
    },
    branchesTabs: {
      financial: 'धन व वित्त (D2/D4)',
      education: 'शिक्षा व विद्या (D24)',
      career: 'करियर व व्यवसाय (D10)',
      marriage: 'विवाह व दांपत्य (D9)',
      intimacy: 'काम व शयन सुख (Intimacy)',
      child: 'संतान सुख (D7)',
      family: 'बचपन, माता-पिता व परिवार (D12/D3)',
      life: 'आयु व आध्यात्म (D20)',
      medical: 'रोग व चिकित्सा ज्योतिष (D6)',
      other: 'वास्तु · मुहूर्त · पाश्चात्य तुलना',
    },
    dashaTabs: {
      vimshottari: 'विंशोत्तरी (120 वर्ष)',
      yogini: 'योगिनी (36 वर्ष)',
      ashtottari: 'अष्टोत्तरी (108 वर्ष)',
      narayana: 'नारायण दशा (जैमिनी)',
      sudarshana: 'सुदर्शन चक्र',
    },
    toolsTabs: {
      btr: 'जन्म समय संशोधन (BTR)',
      avasthas: 'ग्रह अवस्था · ग्रह युद्ध · उपग्रह',
      muhurta: 'शुभ मुहूर्त खोजें',
      calendar: '10-वर्षीय गोचर व ग्रहण पंचांग',
    },
    loadingModule: 'गणना मॉड्यूल लोड हो रहा है…',
    ayanamsaDescriptions: {
      lahiri: 'भारत सरकार व भारतीय खगोलीय पंचांग का मानक चित्रपक्ष अयनांश',
      true_chitra: 'जगन्नाथ होरा पद्धति — चित्रा तारा ठीक 180° (तुला 0°) पर स्थित',
      kp: 'कृष्णमूर्ति पद्धति में प्रयुक्त KP न्यू / सेंतिलथिबन अयनांश',
      raman: 'प्रो. बी.वी. रमन अयनांश (लाहिड़ी से लगभग 1°24′ कम)',
      fagan_bradley: 'पाश्चात्य नाक्षत्र मानक (लाहिड़ी से लगभग 53′ अधिक)',
      yukteswar: 'स्वामी श्री युक्तेश्वर द्वारा प्रतिपादित अयनांश',
      tropical: 'शून्य अयनांश अंतर (सायन / वसंत विषुव = 0° मेष)',
    },
    settings: {
      modalTitle: 'ज्योतिष गणना एवं प्रदर्शन प्राथमिकताएँ',
      ayanamsaLabel: 'अयनांश प्रणाली',
      chartStyleLabel: 'कुंडली शैली',
      houseSystemLabel: 'भाव प्रणाली (भचक्र)',
      lunarNodesLabel: 'छाया ग्रह (राहु / केतु)',
      meanNode: 'मध्य राहु-केतु (पारंपरिक मानक)',
      trueNode: 'स्पष्ट राहु-केतु (सत्य आस्कुलेटिंग)',
      dashaYearLabel: 'दशा वर्ष मान',
      solarYear: '365.2425 दिन (सौर वर्ष)',
      siderealYear: '365.2564 दिन (नक्षत्र वर्ष)',
      savanaYear: '360.0000 दिन (सावन वर्ष)',
      charaKarakasLabel: 'चर कारक',
      sevenKarakas: '7 कारक (सूर्य से शनि मानक)',
      eightKarakas: '8 कारक (राहु सहित)',
      horaMethodLabel: 'होरा (D2) गणना विधि',
      classicalHora: 'शास्त्रीय (कर्क / सिंह)',
      samasaptamaHora: 'समसप्तम (सम/विषम राशि विधि)',
      includeOuterPlanets: 'बाहरी ग्रह शामिल करें (अरुण, वरुण, यम)',
      topocentricTitle: 'टॉपोसेंट्रिक चंद्र स्थिति (लंबन परिशोधन)',
      topocentricHint: 'ग्रहण काल एवं केपी उप-उप स्वामी सीमा संक्रमण में भू-सतह दर्शक आधारित शुद्धिकरण',
      checkUpdates: 'ऐप अपडेट जांचें',
      backupRestoreBtn: 'बैकअप व रिस्टोर केंद्र',
      reportBugBtn: 'त्रुटि रिपोर्ट / डायग्नोस्टिक्स निर्यात करें',
    },
    errorBoundary: {
      title: 'इस मॉड्यूल की गणना या प्रदर्शन में त्रुटि आई है',
      userSummary: 'इस स्क्रीन पर अप्रत्याशित अवरोध आया है, परंतु आपकी सहेजी गई कुंडलियाँ और सेटिंग्स सुरक्षित हैं। आप पुनः प्रयास कर सकते हैं या होम पर लौट सकते हैं।',
      technicalDetails: 'तकनीकी विवरण (डेवलपर हेतु)',
      retryLimitReached: 'इस दृश्य में बार-बार त्रुटि आ रही है। कृपया होम पर जाएँ या डायग्नोस्टिक्स रिपोर्ट सहेजें।',
      retryView: 'पुनः प्रयास करें',
      returnHome: 'होम पर लौटें',
      reportBug: 'त्रुटि रिपोर्ट करें',
    },
    mobileHome: {
      newNative: 'नवीन जातक',
      astroServices: 'ज्योतिष टूल्स',
      quickAccess: 'त्वरित सेवाएं',
      tools: {
        kundli: 'कुंडली',
        dasha: 'दशाएं',
        predictions: 'फलादेश',
        milan: 'मिलान',
        panchang: 'पंचांग',
        varshaphal: 'वर्षफल',
        remedies: 'उपाय व रत्न',
        researchLab: 'शोध केंद्र',
        booklet: 'PDF पत्रिका',
      },
      genderShort: { male: 'पुरुष', female: 'स्त्री', other: 'अन्य' },
      editBirthAria: 'जन्म विवरण संपादित करें',
      lagna: 'लग्न',
      moonSign: 'राशि',
      nakshatra: 'नक्षत्र',
      openKundli: 'कुंडली खोलें',
      newKundli: 'नई कुंडली',
      savedProfiles: 'सहेजे गए जातक',
      prashnaNatalBadge: 'प्रश्न + जन्म कुंडली हाइब्रिड',
      askOracleTitle: 'अपना प्रश्न पूछें और तुरंत समाधान पाएं',
      askOracleSub: '२३ जीवन क्षेत्र · वर्ग, दशा व गोचर विश्लेषण',
      activeDasha: 'वर्तमान विंशोत्तरी दशा',
      allDashas: 'विस्तार',
      todayPanchang: 'आज का पंचांग',
      tithi: 'तिथि',
      yoga: 'योग',
      sunriseSunset: 'सूर्योदय / अस्त',
      rahuKalam: 'राहु काल',
      choghadiya: 'चौघड़िया',
      dailyRashifal: 'आज का राशिफल',
      fullForecast: 'वार्षिक व विस्तृत फल',
      createKundliTitle: 'नई जन्म कुंडली बनाएं',
      fullName: 'जातक का नाम',
      enterName: 'नाम दर्ज करें',
      gender: 'लिंग',
      male: 'पुरुष',
      female: 'स्त्री',
      other: 'अन्य',
      birthTime: 'जन्म समय',
      birthDate: 'जन्म दिनांक (DD-MM-YYYY)',
      birthPlace: 'जन्म स्थान (शहर)',
      searchCity: 'शहर खोजें...',
      generateOpen: 'कुंडली बनाएं व खोलें',
    },
    mobileKundli: {
      tabs: {
        charts: 'कुंडलियां',
        planets: 'ग्रह स्थिति',
        basics: 'पंचांग व अवकहड़ा',
        strengths: 'षड्बल व SAV',
        doshas: 'दोष व गोचर',
      },
      editAria: 'जन्म विवरण बदलें',
      pdfAria: 'PDF पत्रिका',
      styleShort: { north: 'उत्तर', south: 'दक्षिण', east: 'पूर्व' },
      ascShort: 'लग्न:',
      lagnaKundliD1: 'जन्म लग्न कुंडली (D-1)',
      navamshaD9: 'नवमांश कुंडली (D-9)',
      ascendantTitle: 'लग्न',
      degLabel: 'अंश:',
      starLabel: 'नक्षत्र:',
      nakshatraLabel: 'नक्षत्र:',
      dignityLabel: 'अवस्था:',
      chalitLabel: 'चलित:',
      relExplorerTitle: 'ग्रह संबंध विश्लेषण',
      relExplorerSub: 'युति, दृष्टि, राशि स्वामी और वर्ग कुंडली तुलना',
      selectPlanet: 'ग्रह चुनें',
      signLord: 'राशि स्वामी:',
      nakshatraLord: 'नक्षत्र स्वामी:',
      sameSignHouse: 'समान राशि और भाव',
      sameSign: 'एक ही राशि',
      sameHouse: 'एक ही भाव',
      degSep: 'अंशांतर',
      aspectAnalysis: 'दृष्टि विश्लेषण',
      castByPlanet: 'इस ग्रह से',
      receivedByPlanet: 'इस ग्रह पर',
      noAspectData: 'दृष्टि डेटा उपलब्ध नहीं है।',
      dispositorChain: 'राशि स्वामी की श्रृंखला',
      divComparison: 'वर्ग कुंडली तुलना',
      naturalFriendship: 'नैसर्गिक ग्रह मैत्री',
      relNote: 'यह सुविधा मौजूदा कुंडली गणना से प्राप्त डेटा को व्यवस्थित करती है। यह किसी ग्रह की नई गणना या फलादेश नियम लागू नहीं करती।',
      birthPanchang: 'जन्मकालीन पंचांग',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      avakahadaChakra: 'अवकहड़ा चक्र',
      varnaVashya: 'वर्ण / वश्य',
      ganaYoni: 'गण / योनि',
      nadiTatva: 'नाड़ी / तत्व',
      nameSyllable: 'नामाक्षर',
      dashaBalance: 'दशा शेष',
      ishtaTitle: 'इष्ट देव एवं भाग्य रत्न',
      primaryIshta: 'मुख्य इष्ट देवता',
      lifeGem: 'जीवन रत्न',
      rudraksha: 'शुभ रुद्राक्ष',
      mukhiUnit: 'मुखी',
      sunSign: 'सूर्य राशि',
      ghataVarTithi: 'घात वार / तिथि',
      shadbalaTitle: 'षड्बल बल',
      strongLabel: 'बलवान',
      avgLabel: 'मध्यम',
      savTitle: 'सर्वाष्टकवर्ग (SAV 337)',
      doshaTitle: 'प्रमुख दोष विश्लेषण',
      mangalDosha: 'मंगल दोष',
      kaalSarpDosha: 'कालसर्प दोष',
      clearStatus: 'मुक्त',
      majorTransits: 'चंद्र से प्रमुख गोचर',
      fullDashaBtn: 'दशा चक्र',
      predictionsBtn: 'फलादेश पढ़ें',
      openFullPdfBtn: 'संपूर्ण जन्म पत्रिका PDF डाउनलोड करें',
    },
    bugReport: {
      modalTitle: 'त्रुटि रिपोर्ट एवं डायग्नोस्टिक्स',
      introNote: 'समस्या की रिपोर्ट करने हेतु सुरक्षित डायग्नोस्टिक फ़ाइल डाउनलोड करें। व्यक्तिगत जानकारी स्वतः छिपाई जाती है।',
      categoryLabel: 'समस्या की श्रेणी',
      categories: {
        calculation: 'ज्योतिषीय गणना',
        ui: 'स्क्रीन / लेआउट / नेविगेशन',
        translation: 'हिंदी / अंग्रेज़ी अनुवाद',
        print: 'प्रिंट / PDF निर्यात',
        crash: 'क्रैश / त्रुटि स्क्रीन',
        other: 'अन्य',
      },
      titleLabel: 'संक्षिप्त शीर्षक',
      titlePlaceholder: 'जैसे: Android में दशा स्क्रीन पर प्रिंट बटन कार्य नहीं कर रहा',
      stepsLabel: 'समस्या दोहराने के चरण व अपेक्षित परिणाम',
      stepsPlaceholder: 'बताएँ आपने किस विकल्प पर क्लिक किया और क्या त्रुटि दिखी...',
      consentLogs: 'सैनिटाइज़्ड रनटाइम लॉग व ऐप सेटिंग्स शामिल करें',
      includeChartMeta: 'केवल गणना पद्धति (अयनांश व भाव प्रणाली) शामिल करें — नाम/दिनांक/स्थान नहीं',
      privacyNote: 'डायग्नोस्टिक निर्यात में जातक का नाम, जन्म तिथि, समय व शहर शामिल नहीं किए जाते।',
      backendNotice: 'ऑफ़लाइन / स्थानीय निर्यात मोड: कोई बाहरी सर्वर संबद्ध नहीं है, अतः यह डाउनलोड करने योग्य JSON फ़ाइल व क्लिपबोर्ड सारांश तैयार करता है।',
      downloadJson: 'डायग्नोस्टिक्स डाउनलोड करें (.json)',
      copySummary: 'सारांश कॉपी करें',
      copied: 'क्लिपबोर्ड पर कॉपी हो गया',
    },
};

export const UI_TEXT: Record<SupportedLanguage, UiTextBundle> = {
  en: UI_TEXT_EN,
  hi: UI_TEXT_HI,
  ta: {
    ...UI_TEXT_HI,
    appSub: 'வேத ஜோதிட கணக்கீட்டு மென்பொருள்',
    tabs: {
      ...UI_TEXT_HI.tabs,
      basics: 'ஜாதகம் & கிரகங்கள்',
      predictions: 'பலன்கள் (Predictions)',
      branches: 'ஜோதிட பிரிவுகள்',
      prashna: 'பிரசன்ன ஜாதகம்',
      match: 'திருமண பொருத்தம்',
    },
    chartStyles: { north: 'வட இந்திய முறை', south: 'தென் இந்திய முறை', east: 'கிழக்கு இந்திய முறை' },
    common: {
      ...UI_TEXT_HI.common,
      lagna: 'லக்னம்',
      moon: 'சந்திரன்',
      ayanamsa: 'அயனாம்சம்',
      body: 'கிரகம்',
      sign: 'ராசி',
      degree: 'பாகை',
      nakshatra: 'நட்சத்திரம்',
      house: 'பாவம்',
    },
  },
  te: {
    ...UI_TEXT_HI,
    appSub: 'వేద జ్యోతిష లెక్కల సాఫ్ట్‌వేర్',
    tabs: {
      ...UI_TEXT_HI.tabs,
      basics: 'జాతకం & గ్రహాలు',
      predictions: 'ఫలితాలు (Predictions)',
      branches: 'జ్యోతిష విభాగాలు',
      prashna: 'ప్రశ్న జాతకం',
      match: 'జాతక పొంతన',
    },
    chartStyles: { north: 'ఉత్తర భారత పద్ధతి', south: 'దక్షిణ భారత పద్ధతి', east: 'తూర్పు భారత పద్ధతి' },
    common: {
      ...UI_TEXT_HI.common,
      lagna: 'లగ్నం',
      moon: 'చంద్రుడు',
      ayanamsa: 'అయనాంశ',
      body: 'గ్రహం',
      sign: 'రాశి',
      degree: 'అంశ',
      nakshatra: 'నక్షత్రం',
      house: 'భావం',
    },
  },
  kn: {
    ...UI_TEXT_HI,
    appSub: 'ವೇದ ಜ್ಯೋತಿಷ್ಯ ಲೆಕ್ಕಾಚಾರ ತಂತ್ರಾಂಶ',
    tabs: {
      ...UI_TEXT_HI.tabs,
      basics: 'ಜಾತಕ ಮತ್ತು ಗ್ರಹಗಳು',
      predictions: 'ಫಲಿತಾಂಶಗಳು (Predictions)',
      branches: 'ಜ್ಯೋತಿಷ್ಯ ಶಾಖೆಗಳು',
      prashna: 'ಪ್ರಶ್ನ ಜಾತಕ',
      match: 'ಕುಂಡಲಿ ಮಿಲನ',
    },
    chartStyles: { north: 'ಉತ್ತರ ಭಾರತೀಯ ಶೈಲಿ', south: 'ದಕ್ಷಿಣ ಭಾರತೀಯ ಶೈಲಿ', east: 'ಪೂರ್ವ ಭಾರತೀಯ ಶೈಲಿ' },
    common: {
      ...UI_TEXT_HI.common,
      lagna: 'ಲಗ್ನ',
      moon: 'ಚಂದ್ರ',
      ayanamsa: 'ಅಯನಾಂಶ',
      body: 'ಗ್ರಹ',
      sign: 'ರಾಶಿ',
      degree: 'ಅಂಶ',
      nakshatra: 'ನಕ್ಷತ್ರ',
      house: 'ಭಾವ',
    },
  },
  gu: {
    ...UI_TEXT_HI,
    appSub: 'વૈદિક જ્યોતિષ ગણતરી સોફ્ટવેર',
    tabs: {
      ...UI_TEXT_HI.tabs,
      basics: 'કુંડળી અને ગ્રહો',
      predictions: 'ફળાદેશ (Predictions)',
      branches: 'જ્યોતિષ શાખાઓ',
      prashna: 'પ્રશ્ન કુંડળી',
      match: 'કુંડળી મેળવણી',
    },
    chartStyles: { north: 'ઉત્તર ભારતીય', south: 'દક્ષિણ ભારતીય', east: 'પૂર્વ ભારતીય' },
    common: {
      ...UI_TEXT_HI.common,
      lagna: 'લગ્ન',
      moon: 'ચંદ્ર',
      ayanamsa: 'અયનાંશ',
      body: 'ગ્રહ',
      sign: 'રાશિ',
      degree: 'અંશ',
      nakshatra: 'નક્ષત્ર',
      house: 'ભાવ',
    },
  },
  bn: {
    ...UI_TEXT_HI,
    appSub: 'বৈদিক জ্যোতিষ গণনা সফটওয়্যার',
    tabs: {
      ...UI_TEXT_HI.tabs,
      basics: 'জন্মছক ও গ্রহ',
      predictions: 'ফলাদেশ (Predictions)',
      branches: 'জ্যোতিষ শাখা',
      prashna: 'প্রশ্ন কুণ্ডলী',
      match: 'যোটক বিচার',
    },
    chartStyles: { north: 'উত্তর ভারতীয়', south: 'দক্ষিণ ভারতীয়', east: 'পূর্ব ভারতীয়' },
    common: {
      ...UI_TEXT_HI.common,
      lagna: 'লগ্ন',
      moon: 'চন্দ্র',
      ayanamsa: 'অয়নাংশ',
      body: 'গ্রহ',
      sign: 'রাশি',
      degree: 'অংশ',
      nakshatra: 'নক্ষত্র',
      house: 'ভাব',
    },
  },
};

// ============================================================================
// 7-LANGUAGE SHASTRIC I18N DICTIONARIES (en, hi, ta, te, kn, gu, bn)
// Pure Classical Terminology | Zero Emojis | Zero Modern Astrologer Names
// ============================================================================

export const NAKSHATRA_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Ashwini: 'Ashwini', Bharani: 'Bharani', Krittika: 'Krittika', Rohini: 'Rohini',
    Mrigashira: 'Mrigashira', Ardra: 'Ardra', Punarvasu: 'Punarvasu', Pushya: 'Pushya',
    Ashlesha: 'Ashlesha', Magha: 'Magha', 'Purva Phalguni': 'Purva Phalguni',
    'Uttara Phalguni': 'Uttara Phalguni', Hasta: 'Hasta', Chitra: 'Chitra',
    Swati: 'Swati', Vishakha: 'Vishakha', Anuradha: 'Anuradha', Jyeshtha: 'Jyeshtha',
    Mula: 'Mula', 'Purva Ashadha': 'Purva Ashadha', 'Uttara Ashadha': 'Uttara Ashadha',
    Shravana: 'Shravana', Dhanishta: 'Dhanishta', Shatabhisha: 'Shatabhisha',
    'Purva Bhadrapada': 'Purva Bhadrapada', 'Uttara Bhadrapada': 'Uttara Bhadrapada', Revati: 'Revati',
  },
  hi: {
    Ashwini: 'अश्विनी', Bharani: 'भरणी', Krittika: 'कृत्तिका', Rohini: 'रोहिणी',
    Mrigashira: 'मृगशिरा', Ardra: 'आर्द्रा', Punarvasu: 'पुनर्वसु', Pushya: 'पुष्य',
    Ashlesha: 'अश्लेषा', Magha: 'मघा', 'Purva Phalguni': 'पूर्वा फाल्गुनी',
    'Uttara Phalguni': 'उत्तरा फाल्गुनी', Hasta: 'हस्त', Chitra: 'चित्रा',
    Swati: 'स्वाति', Vishakha: 'विशाखा', Anuradha: 'अनुराधा', Jyeshtha: 'ज्येष्ठा',
    Mula: 'मूल', 'Purva Ashadha': 'पूर्वाषाढ़ा', 'Uttara Ashadha': 'उत्तराषाढ़ा',
    Shravana: 'श्रवण', Dhanishta: 'धनिष्ठा', Shatabhisha: 'शतभिषा',
    'Purva Bhadrapada': 'पूर्वा भाद्रपद', 'Uttara Bhadrapada': 'उत्तरा भाद्रपद', Revati: 'रेवती',
  },
  ta: {
    Ashwini: 'அஸ்வினி', Bharani: 'பரணி', Krittika: 'கார்த்திகை', Rohini: 'ரோகிணி',
    Mrigashira: 'மிருகசீரிஷம்', Ardra: 'திருவாதிரை', Punarvasu: 'புனர்பூசம்', Pushya: 'பூசம்',
    Ashlesha: 'ஆயில்யம்', Magha: 'மகம்', 'Purva Phalguni': 'பூரம்',
    'Uttara Phalguni': 'உத்திரம்', Hasta: 'அஸ்தம்', Chitra: 'சித்திரை',
    Swati: 'சுவாதி', Vishakha: 'விசாகம்', Anuradha: 'அனுஷம்', Jyeshtha: 'கேட்டை',
    Mula: 'மூலம்', 'Purva Ashadha': 'பூராடம்', 'Uttara Ashadha': 'உத்திராடம்',
    Shravana: 'திருவோணம்', Dhanishta: 'அவிட்டம்', Shatabhisha: 'சதயம்',
    'Purva Bhadrapada': 'பூரட்டாதி', 'Uttara Bhadrapada': 'உத்திரட்டாதி', Revati: 'ரேவதி',
  },
  te: {
    Ashwini: 'అశ్విని', Bharani: 'భరణి', Krittika: 'కృత్తిక', Rohini: 'రోహిణి',
    Mrigashira: 'మృగశిర', Ardra: 'ఆర్ద్ర', Punarvasu: 'పునర్వసు', Pushya: 'పుష్యమి',
    Ashlesha: 'ఆశ్లేష', Magha: 'మఖ', 'Purva Phalguni': 'పూర్వఫల్గుణి',
    'Uttara Phalguni': 'ఉత్తరఫల్గుణి', Hasta: 'హస్త', Chitra: 'చిత్త',
    Swati: 'స్వాతి', Vishakha: 'విశాఖ', Anuradha: 'అనూరాధ', Jyeshtha: 'జ్యేష్ఠ',
    Mula: 'మూల', 'Purva Ashadha': 'పూర్వాషాఢ', 'Uttara Ashadha': 'ఉత్తరాషాఢ',
    Shravana: 'శ్రవణం', Dhanishta: 'ధనిష్ట', Shatabhisha: 'శతభిషం',
    'Purva Bhadrapada': 'పూర్వాభాద్ర', 'Uttara Bhadrapada': 'ఉత్తరాభాద్ర', Revati: 'రేవతి',
  },
  kn: {
    Ashwini: 'ಅಶ್ವಿನಿ', Bharani: 'ಭರಣಿ', Krittika: 'ಕೃತಿಕಾ', Rohini: 'ರೋಹಿಣಿ',
    Mrigashira: 'ಮೃಗಶಿರ', Ardra: 'ಆರಿದ್ರಾ', Punarvasu: 'ಪುನರ್ವಸು', Pushya: 'ಪುಷ್ಯ',
    Ashlesha: 'ಆಶ್ಲೇಷ', Magha: 'ಮಖ', 'Purva Phalguni': 'ಪೂರ್ವ ಫಲ್ಗುಣಿ',
    'Uttara Phalguni': 'ಉತ್ತರ ಫಲ್ಗುಣಿ', Hasta: 'ಹಸ್ತ', Chitra: 'ಚಿತ್ತಾ',
    Swati: 'ಸ್ವಾತಿ', Vishakha: 'ವಿಶಾಖ', Anuradha: 'ಅನೂರಾಧ', Jyeshtha: 'ಜ್ಯೇಷ್ಠ',
    Mula: 'ಮೂಲ', 'Purva Ashadha': 'ಪೂರ್ವಾಷಾಢ', 'Uttara Ashadha': 'ಉತ್ತರಾಷಾಢ',
    Shravana: 'ಶ್ರವಣ', Dhanishta: 'ಧನಿಷ್ಠ', Shatabhisha: 'ಶತಭಿಷ',
    'Purva Bhadrapada': 'ಪೂರ್ವ ಭಾದ್ರಪದ', 'Uttara Bhadrapada': 'ಉತ್ತರ ಭಾದ್ರಪದ', Revati: 'ರೇವತಿ',
  },
  gu: {
    Ashwini: 'અશ્વિની', Bharani: 'ભરણી', Krittika: 'કૃત્તિકા', Rohini: 'રોહિણી',
    Mrigashira: 'મૃગશીર્ષ', Ardra: 'આર્દ્રા', Punarvasu: 'પુનર્વસુ', Pushya: 'પુષ્ય',
    Ashlesha: 'આશ્લેષા', Magha: 'મઘા', 'Purva Phalguni': 'પૂર્વા ફાલ્ગુની',
    'Uttara Phalguni': 'ઉત્તરા ફાલ્ગુની', Hasta: 'હસ્ત', Chitra: 'ચિત્રા',
    Swati: 'સ્વાતિ', Vishakha: 'વિશાખા', Anuradha: 'અનુરાધા', Jyeshtha: 'જ્યેષ્ઠા',
    Mula: 'મૂળ', 'Purva Ashadha': 'પૂર્વાષાઢા', 'Uttara Ashadha': 'ઉત્તરાષાઢા',
    Shravana: 'શ્રવણ', Dhanishta: 'ધનિષ્ઠા', Shatabhisha: 'શતભિષા',
    'Purva Bhadrapada': 'પૂર્વા ભાદ્રપદ', 'Uttara Bhadrapada': 'ઉત્તરા ભાદ્રપદ', Revati: 'રેવતી',
  },
  bn: {
    Ashwini: 'অশ্বিনী', Bharani: 'ভরণী', Krittika: 'কৃত্তিকা', Rohini: 'রোহিণী',
    Mrigashira: 'মৃগশিরা', Ardra: 'আর্দ্রা', Punarvasu: 'পুনর্বসু', Pushya: 'পুষ্যা',
    Ashlesha: 'অশ্লেষা', Magha: 'মঘা', 'Purva Phalguni': 'পূর্ব ফাল্গুনী',
    'Uttara Phalguni': 'উত্তর ফাল্গুনী', Hasta: 'হস্তা', Chitra: 'চিত্রা',
    Swati: 'স্বাতী', Vishakha: 'বিশাখা', Anuradha: 'অনুরাধা', Jyeshtha: 'জ্যেষ্ঠা',
    Mula: 'মূলা', 'Purva Ashadha': 'পূর্বাষাঢ়া', 'Uttara Ashadha': 'উত্তরাষাঢ়া',
    Shravana: 'শ্রবণা', Dhanishta: 'ধনিষ্ঠা', Shatabhisha: 'শতভিষা',
    'Purva Bhadrapada': 'পূর্ব ভাদ্রপদ', 'Uttara Bhadrapada': 'উত্তর ভাদ্রপদ', Revati: 'রেবতী',
  },
};

export const TITHI_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Pratipada: 'Pratipada', Dwitiya: 'Dwitiya', Tritiya: 'Tritiya', Chaturthi: 'Chaturthi',
    Panchami: 'Panchami', Shashthi: 'Shashthi', Saptami: 'Saptami', Ashtami: 'Ashtami',
    Navami: 'Navami', Dashami: 'Dashami', Ekadashi: 'Ekadashi', Dwadashi: 'Dwadashi',
    Trayodashi: 'Trayodashi', Chaturdashi: 'Chaturdashi', Purnima: 'Purnima', Amavasya: 'Amavasya',
  },
  hi: {
    Pratipada: 'प्रतिपदा', Dwitiya: 'द्वितीया', Tritiya: 'तृतीया', Chaturthi: 'चतुर्थी',
    Panchami: 'पंचमी', Shashthi: 'षष्ठी', Saptami: 'सप्तमी', Ashtami: 'अष्टमी',
    Navami: 'नवमी', Dashami: 'दशमी', Ekadashi: 'एकादशी', Dwadashi: 'द्वादशी',
    Trayodashi: 'त्रयोदशी', Chaturdashi: 'चतुर्दशी', Purnima: 'पूर्णिमा', Amavasya: 'अमावस्या',
  },
  ta: {
    Pratipada: 'பிரதமை', Dwitiya: 'துவிதியை', Tritiya: 'திருதியை', Chaturthi: 'சதுர்த்தி',
    Panchami: 'பஞ்சமி', Shashthi: 'சஷ்டி', Saptami: 'சப்தமி', Ashtami: 'அஷ்டமி',
    Navami: 'நவமி', Dashami: 'தசமி', Ekadashi: 'ஏகாதசி', Dwadashi: 'துவாதசி',
    Trayodashi: 'திரயோதசி', Chaturdashi: 'சதுர்த்தசி', Purnima: 'பௌர்ணமி', Amavasya: 'அமாவாசை',
  },
  te: {
    Pratipada: 'పాడ్యమి', Dwitiya: 'విదియ', Tritiya: 'తదియ', Chaturthi: 'చవితి',
    Panchami: 'పంచమి', Shashthi: 'షష్ఠి', Saptami: 'సప్తమి', Ashtami: 'అష్టమి',
    Navami: 'నవమి', Dashami: 'దశమి', Ekadashi: 'ఏకాదశి', Dwadashi: 'ద్వాదశి',
    Trayodashi: 'త్రయోదశి', Chaturdashi: 'చతుర్దశి', Purnima: 'పూర్ణిమ', Amavasya: 'అమావాస్య',
  },
  kn: {
    Pratipada: 'ಪಾಡ್ಯ', Dwitiya: 'ಬಿದಿಗೆ', Tritiya: 'ತದಿಗೆ', Chaturthi: 'ಚೌತಿ',
    Panchami: 'ಪಂಚಮಿ', Shashthi: 'ಷಷ್ಠಿ', Saptami: 'ಸಪ್ತಮಿ', Ashtami: 'ಅಷ್ಟಮಿ',
    Navami: 'ನವಮಿ', Dashami: 'ದಶಮಿ', Ekadashi: 'ಏಕಾದಶಿ', Dwadashi: 'ದ್ವಾದಶಿ',
    Trayodashi: 'ತ್ರಯೋದಶಿ', Chaturdashi: 'ಚತುರ್ದಶಿ', Purnima: 'ಹುಣ್ಣಿಮೆ', Amavasya: 'ಅಮಾವಾಸ್ಯೆ',
  },
  gu: {
    Pratipada: 'પડવો (પ્રતિપદા)', Dwitiya: 'બીજ (દ્વિતીયા)', Tritiya: 'ત્રીજ (તૃતીયા)', Chaturthi: 'ચોથ (ચતુર્થી)',
    Panchami: 'પાંચમ (પંચમી)', Shashthi: 'છઠ્ઠ (ષષ્ઠી)', Saptami: 'સાતમ (સપ્તમી)', Ashtami: 'આઠમ (અષ્ટમી)',
    Navami: 'નોમ (નવમી)', Dashami: 'દસમ (દશમી)', Ekadashi: 'અગિયારસ (એકાદશી)', Dwadashi: 'બારસ (દ્વાદશી)',
    Trayodashi: 'તેરસ (ત્રયોદશી)', Chaturdashi: 'ચૌદશ (ચતુર્દશી)', Purnima: 'પૂનમ (પૂર્ણિમા)', Amavasya: 'અમાસ (અમાવસ્યા)',
  },
  bn: {
    Pratipada: 'প্রতিপদ', Dwitiya: 'দ্বিতীয়া', Tritiya: 'তৃতীয়া', Chaturthi: 'চতুর্থী',
    Panchami: 'পঞ্চমী', Shashthi: 'ষষ্ঠী', Saptami: 'সপ্তমী', Ashtami: 'অষ্টমী',
    Navami: 'নবমী', Dashami: 'দশমী', Ekadashi: 'একাদশী', Dwadashi: 'দ্বাদশী',
    Trayodashi: 'ত্রয়োদশী', Chaturdashi: 'চতুর্দশী', Purnima: 'পূর্ণিমা', Amavasya: 'অমাবস্যা',
  },
};

export const VARA_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Sunday: 'Sunday', Monday: 'Monday', Tuesday: 'Tuesday', Wednesday: 'Wednesday',
    Thursday: 'Thursday', Friday: 'Friday', Saturday: 'Saturday',
    Ravivara: 'Sunday', Somavara: 'Monday', Mangalavara: 'Tuesday',
    Budhavara: 'Wednesday', Guruvara: 'Thursday', Shukravara: 'Friday', Shanivara: 'Saturday',
  },
  hi: {
    Sunday: 'रविवार', Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार',
    Thursday: 'गुरुवार', Friday: 'शुक्रवार', Saturday: 'शनिवार',
    Ravivara: 'रविवार', Somavara: 'सोमवार', Mangalavara: 'मंगलवार',
    Budhavara: 'बुधवार', Guruvara: 'गुरुवार', Shukravara: 'शुक्रवार', Shanivara: 'शनिवार',
  },
  ta: {
    Sunday: 'ஞாயிறு', Monday: 'திங்கள்', Tuesday: 'செவ்வாய்', Wednesday: 'புதன்',
    Thursday: 'வியாழன்', Friday: 'வெள்ளி', Saturday: 'சனி',
    Ravivara: 'ஞாயிறு', Somavara: 'திங்கள்', Mangalavara: 'செவ்வாய்',
    Budhavara: 'புதன்', Guruvara: 'வியாழன்', Shukravara: 'வெள்ளி', Shanivara: 'சனி',
  },
  te: {
    Sunday: 'ఆదివారం', Monday: 'సోమవారం', Tuesday: 'మంగళవారం', Wednesday: 'బుధవారం',
    Thursday: 'గురువారం', Friday: 'శుక్రవారం', Saturday: 'శనివారం',
    Ravivara: 'ఆదివారం', Somavara: 'సోమవారం', Mangalavara: 'మంగళవారం',
    Budhavara: 'బుధవారం', Guruvara: 'గురువారం', Shukravara: 'శుక్రవారం', Shanivara: 'శనివారం',
  },
  kn: {
    Sunday: 'ಭಾನುವಾರ', Monday: 'ಸೋಮವಾರ', Tuesday: 'ಮಂಗಳವಾರ', Wednesday: 'ಬುಧವಾರ',
    Thursday: 'ಗುರುವಾರ', Friday: 'ಶುಕ್ರವಾರ', Saturday: 'ಶನಿವಾರ',
    Ravivara: 'ಭಾನುವಾರ', Somavara: 'ಸೋಮವಾರ', Mangalavara: 'ಮಂಗಳವಾರ',
    Budhavara: 'ಬುಧವಾರ', Guruvara: 'ಗುರುವಾರ', Shukravara: 'ಶುಕ್ರವಾರ', Shanivara: 'ಶನಿವಾರ',
  },
  gu: {
    Sunday: 'રવિવાર', Monday: 'સોમવાર', Tuesday: 'મંગળવાર', Wednesday: 'બુધવાર',
    Thursday: 'ગુરુવાર', Friday: 'શુક્રવાર', Saturday: 'શનિવાર',
    Ravivara: 'રવિવાર', Somavara: 'સોમવાર', Mangalavara: 'મંગળવાર',
    Budhavara: 'બુધવાર', Guruvara: 'ગુરુવાર', Shukravara: 'શુક્રવાર', Shanivara: 'શનિવાર',
  },
  bn: {
    Sunday: 'রবিবার', Monday: 'সোমবার', Tuesday: 'মঙ্গলবার', Wednesday: 'বুধবার',
    Thursday: 'বৃহস্পতিবার', Friday: 'শুক্রবার', Saturday: 'শনিবার',
    Ravivara: 'রবিবার', Somavara: 'সোমবার', Mangalavara: 'মঙ্গলবার',
    Budhavara: 'বুধবার', Guruvara: 'বৃহস্পতিবার', Shukravara: 'শুক্রবার', Shanivara: 'শনিবার',
  },
};

export const DIGNITY_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Exalted: 'Exalted', Moolatrikona: 'Moolatrikona', 'Own Sign': 'Own Sign',
    'Great Friend': 'Great Friend', Friend: 'Friend', Neutral: 'Neutral',
    Enemy: 'Enemy', 'Great Enemy': 'Great Enemy', Debilitated: 'Debilitated',
    Self: 'Self', '-': '—',
  },
  hi: {
    Exalted: 'उच्च', Moolatrikona: 'मूलत्रिकोण', 'Own Sign': 'स्वराशि',
    'Great Friend': 'अति मित्र', Friend: 'मित्र', Neutral: 'सम',
    Enemy: 'शत्रु', 'Great Enemy': 'अति शत्रु', Debilitated: 'नीच',
    Self: 'स्वयं', '-': '—',
  },
  ta: {
    Exalted: 'உச்சம்', Moolatrikona: 'மூலதிரிகோணம்', 'Own Sign': 'ஆட்சி',
    'Great Friend': 'அதி நட்பு', Friend: 'நட்பு', Neutral: 'சமம்',
    Enemy: 'பகை', 'Great Enemy': 'அதி பகை', Debilitated: 'நீசம்',
    Self: 'சுய', '-': '—',
  },
  te: {
    Exalted: 'ఉచ్ఛ', Moolatrikona: 'మూలత్రికోణ', 'Own Sign': 'స్వక్షేత్ర',
    'Great Friend': 'అతి మిత్ర', Friend: 'మిత్ర', Neutral: 'సమ',
    Enemy: 'శత్రు', 'Great Enemy': 'అతి శత్రు', Debilitated: 'నీచ',
    Self: 'స్వయంగా', '-': '—',
  },
  kn: {
    Exalted: 'ಉಚ್ಛ', Moolatrikona: 'ಮೂಲತ್ರಿಕೋಣ', 'Own Sign': 'ಸ್ವಕ್ಷೇತ್ರ',
    'Great Friend': 'ಅತಿ ಮಿತ್ರ', Friend: 'ಮಿತ್ರ', Neutral: 'ಸಮ',
    Enemy: 'ಶತ್ರು', 'Great Enemy': 'ಅತಿ ಶತ್ರು', Debilitated: 'ನೀಚ',
    Self: 'ಸ್ವತಃ', '-': '—',
  },
  gu: {
    Exalted: 'ઉચ્ચ', Moolatrikona: 'મૂળત્રિકોણ', 'Own Sign': 'સ્વરાશિ',
    'Great Friend': 'અતિ મિત્ર', Friend: 'મિત્ર', Neutral: 'સમ',
    Enemy: 'શત્રુ', 'Great Enemy': 'અતિ શત્રુ', Debilitated: 'નીચ',
    Self: 'સ્વયં', '-': '—',
  },
  bn: {
    Exalted: 'তুঙ্গী (উচ্চ)', Moolatrikona: 'মূলত্রিকোণ', 'Own Sign': 'স্বক্ষেত্র',
    'Great Friend': 'পরম মিত্র', Friend: 'মিত্র', Neutral: 'সম',
    Enemy: 'শত্রু', 'Great Enemy': 'পরম শত্রু', Debilitated: 'নীচ',
    Self: 'স্বয়ং', '-': '—',
  },
};

export const MISC_TERMS_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    Shukla: 'Shukla (Waxing)', Krishna: 'Krishna (Waning)',
    Movable: 'Movable', Fixed: 'Fixed', Dual: 'Dual',
    Deva: 'Deva Gana', Manushya: 'Manushya Gana', Rakshasa: 'Rakshasa Gana',
    Adi: 'Adi Nadi', Madhya: 'Madhya Nadi', Antya: 'Antya Nadi',
    Good: 'Good / Auspicious', Average: 'Average', Caution: 'Caution',
    Present: 'Present', 'Mitigated (Cancelled)': 'Mitigated (Cancelled)',
    Clear: 'Clear (No Dosha)', Strong: 'Strong', Balanced: 'Balanced',
    'Highly Auspicious': 'Highly Auspicious', Favorable: 'Favorable', Auspicious: 'Auspicious',
  },
  hi: {
    Shukla: 'शुक्ल पक्ष', Krishna: 'कृष्ण पक्ष',
    Movable: 'चर', Fixed: 'स्थिर', Dual: 'द्विस्वभाव',
    Deva: 'देव गण', Manushya: 'मनुष्य गण', Rakshasa: 'राक्षस गण',
    Adi: 'आदि नाड़ी', Madhya: 'मध्य नाड़ी', Antya: 'अंत्य नाड़ी',
    Good: 'शुभ / उत्तम', Average: 'मध्यम', Caution: 'सावधानी',
    Present: 'उपस्थित', 'Mitigated (Cancelled)': 'भंग / निरस्त',
    Clear: 'दोष मुक्त', Strong: 'सबल', Balanced: 'संतुलित',
    'Highly Auspicious': 'अत्यंत शुभ', Favorable: 'अनुकूल', Auspicious: 'शुभ',
  },
  ta: {
    Shukla: 'சுக்கில பக்ஷம்', Krishna: 'கிருஷ்ண பக்ஷம்',
    Movable: 'சரம்', Fixed: 'ஸ்திரம்', Dual: 'உபயம்',
    Deva: 'தேவ கணம்', Manushya: 'மனுஷ கணம்', Rakshasa: 'ராட்சச கணம்',
    Adi: 'ஆதி நாடி', Madhya: 'மத்திய நாடி', Antya: 'அந்திய நாடி',
    Good: 'நன்று / உத்தமம்', Average: 'மத்திமம்', Caution: 'எச்சரிக்கை',
    Present: 'உள்ளது', 'Mitigated (Cancelled)': 'தோஷ நிவர்த்தி (ரத்து)',
    Clear: 'தோஷமற்றது', Strong: 'பலம்', Balanced: 'சமநிலை',
    'Highly Auspicious': 'மிகவும் சுபம்', Favorable: 'சாதகமானது', Auspicious: 'சுபம்',
  },
  te: {
    Shukla: 'శుక్ల పక్షం', Krishna: 'కృష్ణ పక్షం',
    Movable: 'చర', Fixed: 'స్థిర', Dual: 'ద్విస్వభావ',
    Deva: 'దేవ గణము', Manushya: 'మనుష్య గణము', Rakshasa: 'రాక్షస గణము',
    Adi: 'ఆది నాడి', Madhya: 'మధ్య నాడి', Antya: 'అంత్య నాడి',
    Good: 'శుభం / ఉత్తమం', Average: 'మధ్యమం', Caution: 'జాగ్రత్త',
    Present: 'ఉన్నది', 'Mitigated (Cancelled)': 'భంగం / నివృత్తి',
    Clear: 'దోష రహితం', Strong: 'బలమైన', Balanced: 'సమతుల్య',
    'Highly Auspicious': 'అత్యంత శుభం', Favorable: 'అనుకూలం', Auspicious: 'శుభం',
  },
  kn: {
    Shukla: 'ಶುಕ್ಲ ಪಕ್ಷ', Krishna: 'ಕೃಷ್ಣ ಪಕ್ಷ',
    Movable: 'ಚರ', Fixed: 'ಸ್ಥಿರ', Dual: 'ದ್ವಿಸ್ವಭಾವ',
    Deva: 'ದೇವ ಗಣ', Manushya: 'ಮನುಷ್ಯ ಗಣ', Rakshasa: 'ರಾಕ್ಷಸ ಗಣ',
    Adi: 'ಆದಿ ನಾಡಿ', Madhya: 'ಮಧ್ಯ ನಾಡಿ', Antya: 'ಅಂತ್ಯ ನಾಡಿ',
    Good: 'ಉತ್ತಮ', Average: 'ಮಧ್ಯಮ', Caution: 'ಎಚ್ಚರಿಕೆ',
    Present: 'ಉಪಸ್ಥಿತ', 'Mitigated (Cancelled)': 'ದೋಷ ಮುಕ್ತ',
    Clear: 'ಸ್ಪಷ್ಟ / ದೋಷಮುಕ್ತ', Strong: 'ಬಲವಾದ', Balanced: 'ಸಮತೋಲನ',
    'Highly Auspicious': 'ಅತ್ಯಂತ ಶುಭ', Favorable: 'ಅನುಕೂಲ', Auspicious: 'ಶುಭ',
  },
  gu: {
    Shukla: 'શુક્લ પક્ષ', Krishna: 'કૃષ્ણ પક્ષ',
    Movable: 'ચર', Fixed: 'સ્થિર', Dual: 'દ્વિસ્વભાવ',
    Deva: 'દેવ ગણ', Manushya: 'મનુષ્ય ગણ', Rakshasa: 'રાક્ષસ ગણ',
    Adi: 'આદિ નાડી', Madhya: 'મધ્ય નાડી', Antya: 'અંત્ય નાડી',
    Good: 'શુભ / ઉત્તમ', Average: 'મધ્યમ', Caution: 'સાવધાની',
    Present: 'હાજર', 'Mitigated (Cancelled)': 'ભંગ / નિવારણ',
    Clear: 'દોષ મુક્ત', Strong: 'બળવાન', Balanced: 'સંતુલિત',
    'Highly Auspicious': 'અત્યંત શુભ', Favorable: 'અનુકૂળ', Auspicious: 'શુભ',
  },
  bn: {
    Shukla: 'শুক্ল পক্ষ', Krishna: 'কৃষ্ণ পক্ষ',
    Movable: 'চর', Fixed: 'স্থির', Dual: 'দ্বিস্বভাব',
    Deva: 'দেব গণ', Manushya: 'মনুষ্য গণ', Rakshasa: 'রাক্ষস গণ',
    Adi: 'আদি নাড়ী', Madhya: 'মধ্য নাড়ী', Antya: 'অন্ত্য নাড়ী',
    Good: 'শুভ / উত্তম', Average: 'মধ্যম', Caution: 'সাবধানতা',
    Present: 'উপস্থিত', 'Mitigated (Cancelled)': 'দোষ মুক্ত / খণ্ডন',
    Clear: 'দোষহীন', Strong: 'বলবান', Balanced: 'ভারসাম্যপূর্ণ',
    'Highly Auspicious': 'অত্যন্ত শুভ', Favorable: 'অনুকূল', Auspicious: 'শুভ',
  },
};

export const NAV_ITEMS_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    brandTag: 'Vedic Astrology, Panchang & Free Predictions',
    home: 'Home',
    janamKundli: 'Janam Kundli',
    calculations: 'Calculations',
    predictions: 'Prediction',
    matching: 'Kundali Milan & Marriage',
    transits: 'Gochar & Sade Sati',
    advanced: 'Advanced Astrology',
    tools: 'Tools & Muhurta',
    remedies: 'Remedies & Gems',
    festivals: 'Puja & Festivals',
    birthReport: 'Birth Report (Free)',
    edit: 'Edit',
    new: 'New',
    search: 'Search',
    settings: 'Settings',
    menu: 'Menu',
    kundliMob: 'Kundli',
    matchMob: 'Match',
    // Sub-items
    pred_general: 'General Prediction',
    pred_general_sub: 'Life Stature, Peak Era & 6 Life Domains',
    pred_house: 'House-wise Prediction',
    pred_house_sub: '1st to 12th House Specific Events & Timing',
    pred_dasha: 'Dasha Prediction',
    pred_dasha_sub: 'Running Mahadasha/Antardasha Manifestation',
    pred_transit: 'Transit Prediction',
    pred_transit_sub: '12-24 Month Transit Roadmap & Double Transit',
    pred_edu: 'Education & Higher Studies',
    pred_edu_sub: '10 Break Rules, Sarvabhouma, Ph.D. Research & College Streams',
    pred_asc: 'Ascendant-wise Prediction',
    pred_asc_sub: '12 Ascendants: Temperament, Benefics, Marakas, Marriage & Milestones',
    pred_nakshatra: 'Nakshatra-wise Prediction',
    pred_nakshatra_sub: '27 Nakshatras, 4 Padas, Tara & Career Nuance',
    pred_sign: 'Sign-wise Prediction',
    pred_sign_sub: 'Planets in 12 Signs Classical Findings',
    pred_yuti: 'Yuti (Conjunction) Prediction',
    pred_yuti_sub: 'Planetary Conjunctions, Degrees & Exact Effects',
    pred_drishti: 'Drishti (Aspect) Prediction',
    pred_drishti_sub: 'Full & Special Aspects, Virupas & Event Impacts',
    pred_yoga: 'Yoga-wise Prediction',
    pred_yoga_sub: 'Raja, Dhana, Mahapurusha & Classical Yogas',
    pred_rashifal: 'Daily & Weekly Rashifal (Vedic Gochar & Live Feeds)',
    pred_rashifal_sub: '5 Life Domains, 12 Signs & Live Gochar Feeds',
    match_ashtakoota: 'Ashtakoota 36 Gunas',
    match_ashtakoota_sub: 'Complete 36-Point Vedic Guna Milan',
    match_dashakoota: 'Dashakoota (10 Poruthams)',
    match_dashakoota_sub: 'Dina, Gana, Mahendra, Rajju & Vedha Shield',
    match_dosha: '16 Manglik Bhanga & Pariharas',
    match_dosha_sub: 'Classical Exceptions, Bhakoot & Nadi Pariharas',
    match_tribala: 'Tribala Shuddhi & Puja Protocols',
    match_tribala_sub: 'Groom Sun, Bride Jupiter, Moon & Remedial Pujas',
    match_muhurta: 'Authentic Vivah, Sagai & Tilak Muhurta',
    match_muhurta_sub: 'Pure ephemeris calendar free from prohibited windows',
    match_synastry: 'Synastry, D9 Navamsha & Progeny',
    match_synastry_sub: 'Beeja & Kshetra Sphuta, Navamsha Overlay',
    match_calculators: 'Relationship, Numerology & Longevity Calculators (15 Tools)',
    match_calculators_sub: 'Love vs Arranged, Timing, Partner Initial, Numerology & Ayurdaya',
    trans_dual: 'Live Double Transit Wheel',
    trans_dual_sub: 'Natal + Transit Aspect Rays',
    trans_sade: 'Sade Sati & Dhaiya Timeline',
    trans_sade_sub: '3 Charans & Moorti Nirnaya',
    trans_cal: 'Personal 365-Day Transit Calendar',
    trans_cal_sub: 'Daily 0-100 Score & Monthly Heatmap',
  },
  hi: {
    brandTag: 'वैदिक ज्योतिष, पंचांग एवं संपूर्ण फलादेश',
    home: 'होम',
    janamKundli: 'जन्म कुंडली',
    calculations: 'ज्योतिषीय गणना',
    predictions: 'फलादेश',
    matching: 'कुण्डली मिलान व विवाह',
    transits: 'गोचर व साढ़े साती',
    advanced: 'विशिष्ट ज्योतिष',
    tools: 'टूल्स व मुहूर्त',
    remedies: 'उपचार व रत्न',
    festivals: 'पर्व एवं व्रत',
    birthReport: 'जन्म पत्रिका (निःशुल्क)',
    edit: 'संशोधन',
    new: 'नई',
    search: 'सर्च',
    settings: 'सेटिंग्स',
    menu: 'मेन्यू',
    kundliMob: 'कुंडली',
    matchMob: 'मिलान',
    // Sub-items
    pred_general: 'सामान्य फलादेश',
    pred_general_sub: 'जीवन स्तर, स्वर्ण कालखंड, संकट काल व 6 जीवन क्षेत्र',
    pred_house: 'भाववार फलादेश',
    pred_house_sub: '1 से 12 भावों के प्रश्न-उत्तर, घटना समय व भावेष फल',
    pred_dasha: 'दशा फलादेश',
    pred_dasha_sub: 'सक्रिय विंशोत्तरी महादशा-अंतर्दशा व 3 ठोस जीवन घटनाएं',
    pred_transit: 'गोचर फलादेश',
    pred_transit_sub: '12-24 माह का गोचर रोडमैप, गुरु-शनि दोहरा गोचर फल',
    pred_edu: 'शिक्षा व उच्च विद्या फलादेश',
    pred_edu_sub: '१० भंग नियम, सर्वभौम व सरस्वती योग, शोध Ph.D. व संकाय',
    pred_asc: 'लग्नवार फलादेश',
    pred_asc_sub: '१२ लग्न: स्वरूप, कारक-मारक, धन, दांपत्य, करियर व भाग्योदय वर्ष',
    pred_nakshatra: 'नक्षत्रवार फलादेश',
    pred_nakshatra_sub: '27 नक्षत्र, 4 चरण, तारा चक्र व अनुकूल कार्यक्षेत्र',
    pred_sign: 'राशिवार फलादेश',
    pred_sign_sub: '12 राशियों में ग्रहों की शास्त्रीय स्थिति व स्वभाव',
    pred_yuti: 'युति फलादेश',
    pred_yuti_sub: 'कुंडली के ग्रह युति योग, युति अंश व अनुकूल-प्रतिकूल फल',
    pred_drishti: 'दृष्टि फलादेश',
    pred_drishti_sub: 'समसप्तक व विशेष दृष्टियां, दृष्टि वीरुपा व घटना प्रभाव',
    pred_yoga: 'योगवार फलादेश',
    pred_yoga_sub: 'पंचमहापुरुष, राजयोग, धनयोग, विपरीत व अरिष्ट योग',
    pred_rashifal: 'दैनिक व साप्ताहिक राशिफल (वैदिक गोचर व लाइव फीड्स)',
    pred_rashifal_sub: '५ प्रमुख जीवन क्षेत्र, १२ राशियां व लाइव गोचर वेब फीड्स',
    match_ashtakoota: 'अष्टकूट ३६ गुण मिलान',
    match_ashtakoota_sub: 'वर्ण, वश्य, तारा, योनि, ग्रहमैत्री, गण, भकूट, नाड़ी',
    match_dashakoota: 'दक्षिण भारतीय दशकूट (१० कूट)',
    match_dashakoota_sub: 'दीना, गणा, माहेन्द्रा, रज्जु व वेध सुरक्षा कूट',
    match_dosha: 'दोष विश्लेषण एवं १६ मांगलिक परिहार',
    match_dosha_sub: '१६ मांगलिक नियम, भकूट परिहार व नाड़ी दोष निवारण',
    match_tribala: 'त्रिबल शुद्धि, लाल पूजा व पीली पूजा',
    match_tribala_sub: 'वर सूर्य बल, कन्या गुरु बल, चंद्र बल व संपूर्ण पूजा विधान',
    match_muhurta: 'शास्त्रसम्मत विवाह, सगाई व तिलक मुहूर्त',
    match_muhurta_sub: 'खरमास-चातुर्मास मुक्त, गोचर व दशा समर्थित शुद्ध मुहूर्त',
    match_synastry: 'द्वादश भाव, D9 नवांश व संतान स्फुट',
    match_synastry_sub: 'बीज स्फुट, क्षेत्र स्फुट व पारस्परिक भाव सादृश्य',
    match_calculators: 'दांपत्य, अंकज्योतिष व आयुर्दाय कैलकुलेटर (15 Tools)',
    match_calculators_sub: 'प्रेम vs पारंपरिक, समय, नामाक्षर, अंक अनुकूलता, आयुर्दाय वर्ग',
    trans_dual: 'द्वि-चक्र गोचर सिम्युलेटर (Double Wheel)',
    trans_dual_sub: 'जन्म कुंडली + लाइव गोचर दृष्टि किरणें',
    trans_sade: 'शनि साढ़े साती एवं ढैया टाइमलाइन',
    trans_sade_sub: '3 चरण, कंटक, अष्टम शनि व मूर्ति निर्णय',
    trans_cal: '365-दिवसीय व्यक्तिगत गोचर कैलेंडर',
    trans_cal_sub: 'दैनिक शुभता स्कोर (0-100), तारा बल व हीटमैप',
  },
  ta: {
    brandTag: 'வேத ஜோதிடம், பஞ்சாங்கம் & இலவச பலன்கள்',
    home: 'முகப்பு',
    janamKundli: 'ஜாதகம்',
    calculations: 'கணக்கீடுகள்',
    predictions: 'பலன்கள்',
    matching: 'திருமண பொருத்தம்',
    transits: 'கோச்சாரம் & ஏழரை சனி',
    advanced: 'உயர் ஜோதிடம்',
    tools: 'கருவிகள் & முகூர்த்தம்',
    remedies: 'பரிகாரங்கள் & ரத்தினங்கள்',
    festivals: 'பண்டிகைகள் & விரதம்',
    birthReport: 'ஜாதக அறிக்கை (இலவசம்)',
    edit: 'திருத்து',
    new: 'புதிய',
    search: 'தேடு',
    settings: 'அமைப்புகள்',
    menu: 'பட்டி',
    kundliMob: 'ஜாதகம்',
    matchMob: 'பொருத்தம்',
    // Sub-items
    pred_general: 'பொது பலன்கள்',
    pred_general_sub: 'வாழ்க்கை தரம், பொற்காலம், 6 வாழ்க்கை பகுதிகள்',
    pred_house: 'பாவ பலன்கள்',
    pred_house_sub: '1 முதல் 12 பாவங்களின் முழுமையான பலன்கள்',
    pred_dasha: 'தசா புத்தி பலன்கள்',
    pred_dasha_sub: 'விம்சோத்தரி மகா தசை & அந்தர தசை பலன்',
    pred_transit: 'கோச்சார பலன்கள்',
    pred_transit_sub: 'குரு, சனி மற்றும் ராகு-கேது பெயர்ச்சி பலன்கள்',
    pred_edu: 'கல்வி & உயர்கல்வி',
    pred_edu_sub: 'சரஸ்வதி யோகம், உயர்கல்வி மற்றும் ஆராய்ச்சி',
    pred_asc: 'லக்ன பலன்கள்',
    pred_asc_sub: '12 லக்னங்களின் பண்புகள் மற்றும் யோகங்கள்',
    pred_nakshatra: 'நட்சத்திர பலன்கள்',
    pred_nakshatra_sub: '27 நட்சத்திரங்கள், 4 பாதங்கள் & தாரா பலம்',
    pred_sign: 'ராசி பலன்கள்',
    pred_sign_sub: '12 ராசிகளில் கிரகங்களின் நற்பலன்கள்',
    pred_yuti: 'கிரக சேர்க்கை பலன்கள்',
    pred_yuti_sub: 'இரண்டு மற்றும் பல கிரகங்களின் சேர்க்கை',
    pred_drishti: 'கிரக பார்வை பலன்கள்',
    pred_drishti_sub: 'கிரகங்களின் பார்வைகள் மற்றும் பலன்கள்',
    pred_yoga: 'ராஜயோகங்கள் & யோக பலன்கள்',
    pred_yoga_sub: 'பஞ்சமகாபுருஷ யோகம், தனயோகம் & விபரீத யோகம்',
    pred_rashifal: 'தினசரி & வார ராசிபலன்',
    pred_rashifal_sub: '12 ராசிகளுக்கான கோச்சார பலன்கள்',
    match_ashtakoota: '36 குண அஷ்டகூட பொருத்தம்',
    match_ashtakoota_sub: 'முழுமையான வேத திருமண பொருத்தம்',
    match_dashakoota: 'தசவித பொருத்தம் (10 பொருத்தங்கள்)',
    match_dashakoota_sub: 'தினம், கணம், மாஹேந்திரம், ரஜ்ஜு பொருத்தம்',
    match_dosha: 'செவ்வாய் தோஷ விதிவிலக்குகள்',
    match_dosha_sub: '16 செவ்வாய் தோஷ நிவர்த்தி விதிகளும் பரிகாரமும்',
    match_tribala: 'திரிபல சுத்தி & பூஜை முறைகள்',
    match_tribala_sub: 'சூரிய பலம், குரு பலம் மற்றும் சந்திர பலம்',
    match_muhurta: 'சுப திருமண முகூர்த்தம்',
    match_muhurta_sub: 'சுப லக்னம் & சுப முகூர்த்த நாட்கள்',
    match_synastry: 'நவாம்ச பொருத்தமும் புத்திர பலனும்',
    match_synastry_sub: 'பீஜ & க்ஷேத்ர ஸ்புடம், D9 பொருத்தம்',
    match_calculators: 'காதல், திருமண & ஆயுள் கால்குலேட்டர் (15 கருவிகள்)',
    match_calculators_sub: 'காதல் பொருத்தம், திருமண காலம், நாம அட்சரம்',
    trans_dual: 'இரட்டை சக்கர கோச்சார காட்சி',
    trans_dual_sub: 'ஜனன ஜாதகம் + நேரடி கோச்சார சக்கரம்',
    trans_sade: 'ஏழரை சனி & அஷ்டம சனி காலக்கோடு',
    trans_sade_sub: '3 சுற்றுகள் மற்றும் சாந்தி பரிகாரங்கள்',
    trans_cal: '365 நாள் தனிப்பட்ட கோச்சார காலண்டர்',
    trans_cal_sub: 'தினசரி நற்பலன் மதிப்பெண் (0-100)',
  },
  te: {
    brandTag: 'వేద జ్యోతిష్యం, పంచాంగం & ఉచిత ఫలితాలు',
    home: 'హోమ్',
    janamKundli: 'జన్మ కుండలి',
    calculations: 'గణనలు',
    predictions: 'ఫలితాలు',
    matching: 'వివాహ పొంతన',
    transits: 'గోచార & ఏలినాటి శని',
    advanced: 'ఉన్నత జ్యోతిష్యం',
    tools: 'సాధనాలు & ముహూర్తం',
    remedies: 'పరిహారాలు & రత్నాలు',
    festivals: 'పండుగలు & వ్రతాలు',
    birthReport: 'జాతక నివేదిక (ఉచితం)',
    edit: 'సవరించు',
    new: 'కొత్త',
    search: 'వెతుకు',
    settings: 'సెట్టింగ్‌లు',
    menu: 'మెనూ',
    kundliMob: 'కుండలి',
    matchMob: 'పొంతన',
    // Sub-items
    pred_general: 'సాధారణ ఫలితాలు',
    pred_general_sub: 'జీవిత స్థాయి, స్వర్ణ యుగం & 6 జీవిత విభాగాలు',
    pred_house: 'భావ ఫలితాలు',
    pred_house_sub: '1 నుండి 12 భావాల సమగ్ర ఫలితాలు & సమయం',
    pred_dasha: 'దశా ఫలితాలు',
    pred_dasha_sub: 'వింశోత్తరి మహర్దశ & అంతర్దశ ఫలితాలు',
    pred_transit: 'గోచార ఫలితాలు',
    pred_transit_sub: 'గురు, శని మరియు రాహు-కేతు సంచార ఫలితాలు',
    pred_edu: 'విద్య & ఉన్నత చదువులు',
    pred_edu_sub: 'సరస్వతీ యోగం, ఉన్నత విద్య మరియు పరిశోధన',
    pred_asc: 'లగ్న ఫలితాలు',
    pred_asc_sub: '12 లగ్నాల లక్షణాలు మరియు యోగాలు',
    pred_nakshatra: 'నక్షత్ర ఫలితాలు',
    pred_nakshatra_sub: '27 నక్షత్రాలు, 4 పాదాలు & తారా బలం',
    pred_sign: 'రాశి ఫలితాలు',
    pred_sign_sub: '12 రాశులలో గ్రహాల శుభ-అశుభ స్థితులు',
    pred_yuti: 'గ్రహ కలయిక ఫలితాలు',
    pred_yuti_sub: 'గ్రహ కలయికలు మరియు నిర్దిష్ట ప్రభావాలు',
    pred_drishti: 'గ్రహ దృష్టి ఫలితాలు',
    pred_drishti_sub: 'సప్తమ దృష్టి మరియు విశేష దృష్ట్యా ఫలితాలు',
    pred_yoga: 'రాజయోగాలు & ధనయోగాలు',
    pred_yoga_sub: 'పంచమహాపురుష, రాజయోగాలు మరియు అరిష్ట యోగాలు',
    pred_rashifal: 'దిన & వార రాశిఫలాలు',
    pred_rashifal_sub: '12 రాశుల గోచార ఫలితాలు',
    match_ashtakoota: 'అష్టకూట 36 గుణ మేళనం',
    match_ashtakoota_sub: 'సంపూర్ణ వేద వివాహ పొంతన',
    match_dashakoota: 'దశకూట పొంతన (10 కూటాలు)',
    match_dashakoota_sub: 'దిన, గణ, మాహేంద్ర, రజ్జు కూటాలు',
    match_dosha: 'కుజ దోష నివృత్తి & మినహాయింపులు',
    match_dosha_sub: '16 కుజ దోష భంగ నియమాలు మరియు పరిహారాలు',
    match_tribala: 'త్రిబల శుద్ధి & పూజా విధానం',
    match_tribala_sub: 'సూర్య, గురు మరియు చంద్ర బల పరిశీలన',
    match_muhurta: 'శుభ వివాహ ముహూర్తం',
    match_muhurta_sub: 'నిర్దోష లగ్నం & శుభ ముహూర్త తేదీలు',
    match_synastry: 'నవాంశ & సంతాన స్ఫుటం',
    match_synastry_sub: 'బీజ & క్షేత్ర స్ఫుటం, D9 సరిపోలిక',
    match_calculators: 'ప్రేమ, వివాహ & ఆయుర్దాయ కాలిక్యులేటర్ (15 సాధనాలు)',
    match_calculators_sub: 'ప్రేమ పొంతన, వివాహ సమయం, నామాక్షరం',
    trans_dual: 'ద్వి-చక్ర గోచార చక్రం',
    trans_dual_sub: 'జన్మ కుండలి + ప్రత్యక్ష గోచార గ్రహాలు',
    trans_sade: 'ఏలినాటి శని & అర్ధాష్టమ శని',
    trans_sade_sub: '3 విడతలు మరియు శాంతి పరిహారాలు',
    trans_cal: '365 రోజుల వ్యక్తిగత గోచార క్యాలెండర్',
    trans_cal_sub: 'రోజువారీ శుభ స్కోర్ (0-100)',
  },
  kn: {
    brandTag: 'ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ, ಪಂಚಾಂಗ & ಉಚಿತ ಭವಿಷ್ಯ',
    home: 'ಮುಖಪುಟ',
    janamKundli: 'ಜನ್ಮ ಕುಂಡಲಿ',
    calculations: 'ಲೆಕ್ಕಾಚಾರಗಳು',
    predictions: 'ಫಲಿತಾಂಶ',
    matching: 'ವಿವಾಹ ಹೊಂದಾಣಿಕೆ',
    transits: 'ಗೋಚಾರ & ಸಾಡೇ ಸಾತಿ',
    advanced: 'ಉನ್ನತ ಜ್ಯೋತಿಷ್ಯ',
    tools: 'ಉಪಕರಣ & ಮುಹೂರ್ತ',
    remedies: 'ಪರಿಹಾರ ಮತ್ತು ರತ್ನ',
    festivals: 'ಹಬ್ಬಗಳು ಮತ್ತು ವ್ರತ',
    birthReport: 'ಜನ್ಮ ಪತ್ರಿಕೆ (ಉಚಿತ)',
    edit: 'ತಿದ್ದು',
    new: 'ಹೊಸ',
    search: 'ಹುಡುಕು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    menu: 'ಮೆನು',
    kundliMob: 'ಕುಂಡಲಿ',
    matchMob: 'ಹೊಂದಾಣಿಕೆ',
    // Sub-items
    pred_general: 'ಸಾಮಾನ್ಯ ಭವಿಷ್ಯ',
    pred_general_sub: 'ಜೀವನ ಶೈಲಿ, ಸುವರ್ಣ ಕಾಲ & 6 ಪ್ರಮುಖ ಕ್ಷೇತ್ರಗಳು',
    pred_house: 'ಭಾವ ಭವಿಷ್ಯ',
    pred_house_sub: '1 ರಿಂದ 12 ಭಾವಗಳ ಸಂಪೂರ್ಣ ವಿವರ',
    pred_dasha: 'ದಶಾ ಫಲ',
    pred_dasha_sub: 'ವಿಂಶೋತ್ತರಿ ಮಹಾದಶಾ & ಅಂತರ್ದಶಾ ಫಲ',
    pred_transit: 'ಗೋಚಾರ ಫಲ',
    pred_transit_sub: 'ಗುರು, ಶನಿ ಮತ್ತು ರಾಹು-ಕೇತು ಗೋಚಾರ',
    pred_edu: 'ವಿದ್ಯಾಭ್ಯಾಸ & ಉನ್ನತ ಶಿಕ್ಷಣ',
    pred_edu_sub: 'ಸರಸ್ವತೀ ಯೋಗ, ಉನ್ನತ ಶಿಕ್ಷಣ ಮತ್ತು ಸಂಶೋಧನೆ',
    pred_asc: 'ಲಗ್ನವಾರು ಫಲ',
    pred_asc_sub: '12 ಲಗ್ನಗಳ ಸ್ವಭಾವ ಮತ್ತು ಯೋಗಗಳು',
    pred_nakshatra: 'ನಕ್ಷತ್ರ ಭವಿಷ್ಯ',
    pred_nakshatra_sub: '27 ನಕ್ಷತ್ರಗಳು, 4 ಪಾದಗಳು & ತಾರಾ ಬಲ',
    pred_sign: 'ರಾಶಿ ಭವಿಷ್ಯ',
    pred_sign_sub: '12 ರಾಶಿಗಳಲ್ಲಿ ಗ್ರಹಗಳ ಫಲಗಳು',
    pred_yuti: 'ಗ್ರಹ ಸಂಯೋಗ ಫಲ',
    pred_yuti_sub: 'ಗ್ರಹಗಳ ಯುತಿ ಮತ್ತು ಅವುಗಳ ಪರಿಣಾಮ',
    pred_drishti: 'ಗ್ರಹ ದೃಷ್ಟಿ ಫಲ',
    pred_drishti_sub: 'ಗ್ರಹಗಳ ದೃಷ್ಟಿಗಳು ಮತ್ತು ವಿಶೇಷ ಪ್ರಭಾವ',
    pred_yoga: 'ರಾಜಯೋಗಗಳು & ಶುಭ ಯೋಗಗಳು',
    pred_yoga_sub: 'ಪಂಚಮಹಾಪುರುಷ, ರಾಜಯೋಗ ಮತ್ತು ಧನಯೋಗಗಳು',
    pred_rashifal: 'ದೈನಂದಿನ & ಸಾಪ್ತಾಹಿಕ ರಾಶಿಫಲ',
    pred_rashifal_sub: '12 ರಾಶಿಗಳ ಗೋಚಾರ ಫಲಗಳು',
    match_ashtakoota: 'ಅಷ್ಟಕೂಟ 36 ಗುಣ ಮಿಲನ',
    match_ashtakoota_sub: 'ಸಂಪೂರ್ಣ ವೈದಿಕ ವಿವಾಹ ಹೊಂದಾಣಿಕೆ',
    match_dashakoota: 'ದಶಕೂಟ ಮಿಲನ (10 ಕೂಟಗಳು)',
    match_dashakoota_sub: 'ದಿನ, ಗಣ, ಮಾಹೇಂದ್ರ, ರಜ್ಜು ಕೂಟಗಳು',
    match_dosha: 'ಕುಜ ದೋಷ ನಿವಾರಣೆ',
    match_dosha_sub: '16 ಕುಜ ದೋಷ ಭಂಗ ನಿಯಮಗಳು ಮತ್ತು ಪರಿಹಾರ',
    match_tribala: 'ತ್ರಿಬಲ ಶುದ್ಧಿ & ಪೂಜಾ ವಿಧಾನ',
    match_tribala_sub: 'ಸೂರ್ಯ, ಗುರು ಮತ್ತು ಚಂದ್ರ ಬಲ ಪರೀಕ್ಷೆ',
    match_muhurta: 'ಶುಭ ವಿವಾಹ ಮುಹೂರ್ತ',
    match_muhurta_sub: 'ದೋಷರಹಿತ ಲಗ್ನ & ಶುಭ ಮುಹೂರ್ತ ದಿನಾಂಕಗಳು',
    match_synastry: 'ನವಾಂಶ & ಸಂತಾನ ಸ್ಫುಟ',
    match_synastry_sub: 'ಬೀಜ & ಕ್ಷೇತ್ರ ಸ್ಫುಟ, D9 ಹೊಂದಾಣಿಕೆ',
    match_calculators: 'ಪ್ರೀತಿ, ವಿವಾಹ & ಆಯುಷ್ಯ ಕ್ಯಾಲ್ಕುಲೇಟರ್ (15 ಉಪಕರಣ)',
    match_calculators_sub: 'ಪ್ರೀತಿ ಹೊಂದಾಣಿಕೆ, ವಿವಾಹ ಕಾಲ, ನಾಮಾಕ್ಷರ',
    trans_dual: 'ದ್ವಿ-ಚಕ್ರ ಗೋಚಾರ ಚಕ್ರ',
    trans_dual_sub: 'ಜನ್ಮ ಕುಂಡಲಿ + ಪ್ರತ್ಯಕ್ಷ ಗೋಚಾರ',
    trans_sade: 'ಸಾಡೇ ಸಾತಿ & ಅಷ್ಟಮ ಶನಿ',
    trans_sade_sub: '3 ಹಂತಗಳು ಮತ್ತು ಶಾಂತಿ ಪರಿಹಾರಗಳು',
    trans_cal: '365 ದಿನಗಳ ವೈಯಕ್ತಿಕ ಗೋಚಾರ ಕ್ಯಾಲೆಂಡರ್',
    trans_cal_sub: 'ದೈನಂದಿನ ಶುಭ ಸ್ಕೋರ್ (0-100)',
  },
  gu: {
    brandTag: 'વૈદિક જ્યોતિષ, પંચાંગ અને ફળાદેશ',
    home: 'હોમ',
    janamKundli: 'જન્મ કુંડળી',
    calculations: 'ગણતરીઓ',
    predictions: 'ફળાદેશ',
    matching: 'કુંડળી મેળવણી',
    transits: 'ગોચર અને સાડા સાતી',
    advanced: 'વિશિષ્ટ જ્યોતિષ',
    tools: 'સાધનો અને મુહૂર્ત',
    remedies: 'ઉપચાર અને રત્ન',
    festivals: 'પર્વ અને વ્રત',
    birthReport: 'જન્મ પત્રિકા (મફત)',
    edit: 'સુધારો',
    new: 'નવું',
    search: 'શોધો',
    settings: 'સેટિંગ્સ',
    menu: 'મેનુ',
    kundliMob: 'કુંડળી',
    matchMob: 'મેળવણી',
    // Sub-items
    pred_general: 'સામાન્ય ફળાદેશ',
    pred_general_sub: 'જીવન સ્તર, સુવર્ણ કાળ અને 6 મુખ્ય ક્ષેત્રો',
    pred_house: 'ભાવવાર ફળાદેશ',
    pred_house_sub: '1 થી 12 ભાવોનું સંપૂર્ણ વિશ્લેષણ',
    pred_dasha: 'દશા ફળાદેશ',
    pred_dasha_sub: 'વિંશોત્તરી મહાદશા અને અંતર્દશા ફળ',
    pred_transit: 'ગોચર ફળાદેશ',
    pred_transit_sub: 'ગુરુ, શનિ અને રાહુ-કેતુ ગોચર ફળ',
    pred_edu: 'શિક્ષણ અને ઉચ્ચ વિદ્યા',
    pred_edu_sub: 'સરસ્વતી યોગ, ઉચ્ચ અભ્યાસ અને સંશોધન',
    pred_asc: 'લગ્નવાર ફળાદેશ',
    pred_asc_sub: '12 લગ્નોનો સ્વભાવ અને યોગો',
    pred_nakshatra: 'નક્ષત્રવાર ફળાદેશ',
    pred_nakshatra_sub: '27 નક્ષત્રો, 4 ચરણ અને તારા બળ',
    pred_sign: 'રાશિવાર ફળાદેશ',
    pred_sign_sub: '12 રાશિઓમાં ગ્રહોનું ફળ',
    pred_yuti: 'ગ્રહ યુતિ ફળાદેશ',
    pred_yuti_sub: 'ગ્રહોની યુતિ અને તેમની અસર',
    pred_drishti: 'ગ્રહ દ્રષ્ટિ ફળાદેશ',
    pred_drishti_sub: 'સમસપ્તક અને વિશેષ દ્રષ્ટિ ફળ',
    pred_yoga: 'રાજયોગ અને ધનયોગ',
    pred_yoga_sub: 'પંચમહાપુરુષ અને શાસ્ત્રીય યોગો',
    pred_rashifal: 'દૈનિક અને સાપ્તાહિક રાશિફળ',
    pred_rashifal_sub: '12 રાશિઓનું ગોચર રાશિફળ',
    match_ashtakoota: 'અષ્ટકૂટ 36 ગુણ મેળવણી',
    match_ashtakoota_sub: 'સંપૂર્ણ વૈદિક લગ્ન મેળવણી',
    match_dashakoota: 'દશકૂટ મેળવણી (10 કૂટ)',
    match_dashakoota_sub: 'દિન, ગણ, માહેન્દ્ર, રજ્જુ મેળવણી',
    match_dosha: 'માંગલિક દોષ નિવારણ',
    match_dosha_sub: '16 માંગલિક ભંગ નિયમો અને ઉપાયો',
    match_tribala: 'ત્રિબલ શુદ્ધિ અને પૂજા વિધાન',
    match_tribala_sub: 'સૂર્ય, ગુરુ અને ચંદ્ર બળ ચકાસણી',
    match_muhurta: 'શુભ લગ્ન મુહૂર્ત',
    match_muhurta_sub: 'દોષ રહિત લગ્ન મુહૂર્ત તારીખો',
    match_synastry: 'નવાંશ અને સંતાન સ્ફુટ',
    match_synastry_sub: 'બીજ અને ક્ષેત્ર સ્ફુટ, D9 મેળવણી',
    match_calculators: 'પ્રેમ, લગ્ન અને આયુર્દાય કેલ્ક્યુલેટર (15 ટૂલ્સ)',
    match_calculators_sub: 'પ્રેમ મેળવણી, લગ્ન સમય, નામાક્ષર',
    trans_dual: 'દ્વિ-ચક્ર ગોચર વ્હીલ',
    trans_dual_sub: 'જન્મ કુંડળી + લાઇવ ગોચર',
    trans_sade: 'શનિ સાડા સાતી અને ઢૈય્યા',
    trans_sade_sub: '3 તબક્કા અને શાંતિ ઉપાયો',
    trans_cal: '365 દિવસનું વ્યક્તિગત ગોચર કેલેન્ડર',
    trans_cal_sub: 'દૈનિક શુભ સ્કોર (0-100)',
  },
  bn: {
    brandTag: 'বৈদিক জ্যোতিষ, পঞ্জিকা ও ফলাফল',
    home: 'হোম',
    janamKundli: 'জন্ম কুণ্ডলী',
    calculations: 'গণনা',
    predictions: 'ফলাদেশ',
    matching: 'যোটক বিচার',
    transits: 'গোচর ও সাড়ে সাতি',
    advanced: 'উচ্চতর জ্যোতিষ',
    tools: 'টুলস ও মুহূর্ত',
    remedies: 'প্রতিকার ও রত্ন',
    festivals: 'উৎসব ও ব্রত',
    birthReport: 'জন্ম পত্রিকা (বিনামূল্যে)',
    edit: 'সম্পাদনা',
    new: 'নতুন',
    search: 'অনুসন্ধান',
    settings: 'সেটিংস',
    menu: 'মেনু',
    kundliMob: 'কুণ্ডলী',
    matchMob: 'মিলন',
    // Sub-items
    pred_general: 'সাধারণ ফলাফল',
    pred_general_sub: 'জীবন মান, সুবর্ণ সময় ও ৬টি প্রধান ক্ষেত্র',
    pred_house: 'ভাবভিত্তিক ফলাফল',
    pred_house_sub: '১ম থেকে ১২শ ভাবের বিশ্লেষণ ও সময়কাল',
    pred_dasha: 'দশা ফলাফল',
    pred_dasha_sub: 'বিংশোত্তরী মহাদশা ও অন্তর্দশা ফল',
    pred_transit: 'গোচর ফলাফল',
    pred_transit_sub: 'বৃহস্পতি, শনি ও রাহু-কেতু সঞ্চার ফল',
    pred_edu: 'শিক্ষা ও উচ্চ শিক্ষা',
    pred_edu_sub: 'সরস্বতী যোগ, উচ্চশিক্ষা ও গবেষণা',
    pred_asc: 'লগ্নভিত্তিক ফলাফল',
    pred_asc_sub: '১২টি লগ্নের বৈশিষ্ট্য ও শুভ যোগ',
    pred_nakshatra: 'নক্ষত্রভিত্তিক ফলাফল',
    pred_nakshatra_sub: '২৭টি নক্ষত্র, ৪টি পদ ও তারা বল',
    pred_sign: 'রাশিভিত্তিক ফলাফল',
    pred_sign_sub: '১২ রাশিতে গ্রহদের শুভাশুভ স্থিতি',
    pred_yuti: 'গ্রহ যুতি ফল',
    pred_yuti_sub: 'গ্রহদের সংযোগ ও তার প্রভাব',
    pred_drishti: 'গ্রহ দৃষ্টি ফল',
    pred_drishti_sub: 'সমসপ্তক ও বিশেষ দৃষ্টি ফল',
    pred_yoga: 'রাজযোগ ও ধনযোগ',
    pred_yoga_sub: 'পঞ্চমহাপুরুষ ও শাস্ত্রীয় যোগ',
    pred_rashifal: 'দৈনিক ও সাপ্তাহিক রাশিফল',
    pred_rashifal_sub: '১২ রাশির গোচর রাশিফল',
    match_ashtakoota: 'অষ্টকূট ৩৬ গুণ মিলন',
    match_ashtakoota_sub: 'সম্পূর্ণ বৈদিক বিবাহ যোটক বিচার',
    match_dashakoota: 'দশকূট যোটক (১০টি কূট)',
    match_dashakoota_sub: 'দিন, গণ, মাহেন্দ্র, রজ্জু কূট',
    match_dosha: 'মাঙ্গলিক দোষ নিবারণ',
    match_dosha_sub: '১৬টি মাঙ্গলিক ভঙ্গ নিয়ম ও প্রতিকার',
    match_tribala: 'ত্রিবল শুদ্ধি ও পূজা বিধান',
    match_tribala_sub: 'সূর্য, বৃহস্পতি ও চন্দ্র বল বিচার',
    match_muhurta: 'শুভ বিবাহ মুহূর্ত',
    match_muhurta_sub: 'দোষমুক্ত লগ্ন ও শুভ বিবাহের তারিখ',
    match_synastry: 'নবাংশ ও সন্তান স্ফুট',
    match_synastry_sub: 'বীজ ও ক্ষেত্র স্ফুট, D9 বিচার',
    match_calculators: 'প্রেম, বিবাহ ও আয়ুর্দায় ক্যালকুলেটর (১৫টি টুলস)',
    match_calculators_sub: 'প্রেম মিলন, বিবাহের সময়, নামাক্ষর',
    trans_dual: 'দ্বি-চক্র গোচর চক্র',
    trans_dual_sub: 'জন্ম কুণ্ডলী + লাইভ গোচর সঞ্চার',
    trans_sade: 'শনির সাড়ে সাতি ও ঢাইয়া',
    trans_sade_sub: '৩টি পর্যায় ও শান্তি প্রতিকার',
    trans_cal: '৩৬৫ দিনের ব্যক্তিগত গোচর পঞ্জিকা',
    trans_cal_sub: 'দৈনিক শুভ স্কোর (০-১০০)',
  },
};

export const PORTAL_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    heroHeading: 'Vedic astrology for your everyday questions',
    heroSub: 'Create a Janam Kundli, check your local Panchang, compare horoscopes, read Rashifal and use specialist astrology calculators. 100% free calculators and complete Birth Report PDF documents, with no registration required.',
    createKundli: 'Create free Kundli',
    viewPanchang: 'View Panchang',
    checkMatching: 'Check matching',
    generalPrediction: 'General Prediction',
    quickEntryTitle: 'Quick Birth Details & Instant Horoscope',
    quickEntrySub: 'Enter birth date, exact time, and location to generate comprehensive Vedic calculations.',
    name: 'Your Full Name',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    dob: 'Date of Birth',
    tob: 'Time of Birth',
    city: 'Birth Place / City',
    generateKundli: 'Generate Free Kundli',
    todayPanchang: "Today's Panchang",
    tithi: 'Tithi',
    nakshatra: 'Nakshatra',
    yoga: 'Yoga',
    karana: 'Karana',
    rahuKalam: 'Rahu Kalam',
    abhijit: 'Abhijit Muhurta',
    fullPanchang: 'Full Daily Panchang',
    servicesHeading: 'Vedic Astrology Services & Calculations',
    servicesSub: 'Each tool below is designed for a specific purpose. Open the relevant service and enter only the details needed for that calculation.',
    mostPopular: 'Most Popular',
    freeKundliTitle: 'Free Janam Kundli',
    freeKundliDesc: 'Create a Vedic birth chart with Lagna, Rashi, Nakshatra, planetary positions, divisional charts and Vimshottari Dasha details.',
    freeKundliBtn: 'Create your Kundli →',
    dailyPanchangTag: 'Daily Panchang',
    dailyPanchangTitle: 'Daily Panchang',
    dailyPanchangDesc: 'Check Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kalam and other timings calculated for your selected place.',
    dailyPanchangBtn: "View today's Panchang →",
    matchingTag: 'Marriage Matching & Muhurta',
    matchingTitle: 'Advance Kundali Milan & Vivaha Muhurta',
    matchingDesc: 'Ashtakoota 36 Gunas, 10 South Indian Poruthams, 16 Classical Manglik Bhanga rules, Tribala Shuddhi, and authentic ceremony Muhurtas.',
    matchingBtn: 'Advance Marriage Matching & Muhurta →',
    rashifalTag: 'All 12 Signs',
    rashifalTitle: 'Daily, Monthly & Yearly Rashifal',
    rashifalDesc: 'Read general Moon-sign guidance for all 12 Rashis. These forecasts cover day, month, and major annual transit themes.',
    rashifalBtn: 'Read Rashifal →',
    kpTag: 'KP System',
    kpTitle: 'KP Horoscope',
    kpDesc: 'Generate Krishnamurti Paddhati charts with cusps, star lords, sub-lords, significators and ruling-planet information.',
    kpBtn: 'Generate a KP chart →',
    babyTag: 'Newborn Baby',
    babyTitle: 'Newborn Horoscope',
    babyDesc: 'Find the baby’s Rashi, Nakshatra, Pada, suggested naming syllables and basic birth-chart details.',
    babyBtn: 'Check newborn details →',
    calculatorsTag: '15 Calculators',
    calculatorsTitle: 'Vedic Fortune & Relationship Calculators',
    calculatorsDesc: 'Love Calculator, Marriage Timing, Partner Initials, Soulmate, Ayurdaya Longevity, Career, Wealth and Health calculators.',
    calculatorsBtn: 'Open 15 Calculators →',
  },
  hi: {
    heroHeading: 'दैनिक जीवन के प्रश्नों हेतु प्रामाणिक वैदिक ज्योतिष',
    heroSub: 'जन्म कुंडली बनाएं, स्थानीय पंचांग देखें, कुंडली मिलान करें, दैनिक व वार्षिक राशिफल पढ़ें और विशिष्ट ज्योतिषीय कैलकुलेटरों का उपयोग करें। हमारे सॉफ्टवेयर में समस्त गणनाएं, भविष्यवाणियां एवं संपूर्ण जन्म पत्रिका (Birth Report) पूर्णतः निःशुल्क हैं।',
    createKundli: 'निःशुल्क कुंडली बनाएं',
    viewPanchang: 'पंचांग देखें',
    checkMatching: 'कुंडली मिलान',
    generalPrediction: 'सामान्य फलादेश',
    quickEntryTitle: 'त्वरित जन्म विवरण प्रविष्टि (Quick Birth Entry)',
    quickEntrySub: 'जातक का नाम, जन्म दिनांक, समय व स्थान दर्ज करें। तुरंत संपूर्ण कुंडली गणना व फलादेश प्राप्त करें।',
    name: 'जातक का पूरा नाम',
    gender: 'लिंग',
    male: 'पुरुष',
    female: 'महिला',
    dob: 'जन्म दिनांक',
    tob: 'जन्म समय',
    city: 'जन्म स्थान / शहर',
    generateKundli: 'निःशुल्क कुंडली बनाएं',
    todayPanchang: 'आज का पंचांग',
    tithi: 'तिथि',
    nakshatra: 'नक्षत्र',
    yoga: 'योग',
    karana: 'करण',
    rahuKalam: 'राहु काल',
    abhijit: 'अभिजीत मुहूर्त',
    fullPanchang: 'संपूर्ण दैनिक पंचांग',
    servicesHeading: 'वैदिक ज्योतिष सेवाएं एवं गणनाएं',
    servicesSub: 'प्रत्येक उपकरण विशिष्ट शास्त्रीय प्रयोजन हेतु निर्मित है। संबंधित सेवा खोलें और प्रामाणिक फलादेश प्राप्त करें।',
    mostPopular: 'सर्वाधिक लोकप्रिय',
    freeKundliTitle: 'निःशुल्क जन्म कुंडली (Free Janam Kundli)',
    freeKundliDesc: 'लग्न, राशि, नक्षत्र, ग्रह स्थिति, षोडशवर्ग (D-1 से D-60) तथा विंशोत्तरी व त्रिभागी दशा विवरण के साथ प्रामाणिक वैदिक कुंडली बनाएं।',
    freeKundliBtn: 'कुंडली बनाएं →',
    dailyPanchangTag: 'दैनिक पंचांग',
    dailyPanchangTitle: 'दैनिक एवं मासिक पंचांग (Daily Panchang)',
    dailyPanchangDesc: 'तिथि, नक्षत्र, योग, करण, सूर्योदय, सूर्यास्त, राहु काल, चौघड़िया, होरा एवं अपने स्थान हेतु सटीक मुहूर्त समय देखें।',
    dailyPanchangBtn: 'पंचांग देखें →',
    matchingTag: 'विवाह मिलान व मुहूर्त',
    matchingTitle: 'उन्नत कुण्डली मिलान व विवाह मुहूर्त',
    matchingDesc: 'अष्टकूट ३६ गुण, दक्षिण भारतीय दशकूट (१० कूट), १६ मांगलिक परिहार नियम, त्रिबल शुद्धि (सूर्य/गुरु/चंद्र बल), संपूर्ण लाल व पीली पूजा विधान एवं शुद्ध विवाह मुहूर्त।',
    matchingBtn: 'कुण्डली मिलान व मुहूर्त देखें →',
    rashifalTag: '12 राशियां',
    rashifalTitle: 'दैनिक, मासिक व वार्षिक राशिफल',
    rashifalDesc: 'सभी 12 चंद्र राशियों हेतु आज का राशिफल, मासिक मार्गदर्शन एवं 2026-2027 के प्रमुख ग्रह गोचर का विस्तृत फलादेश पढ़ें।',
    rashifalBtn: 'राशिफल पढ़ें →',
    kpTag: 'केपी ज्योतिष',
    kpTitle: 'केपी कुंडली (KP Horoscope)',
    kpDesc: 'कृष्णमूर्ति पद्धति (KP) चार्ट, भाव संधि (Cusps), नक्षत्र स्वामी (Star Lords), उप-स्वामी (Sub Lords) एवं कारक ग्रहों का विश्लेषण।',
    kpBtn: 'KP चार्ट बनाएं →',
    babyTag: 'शिशु नामकरण',
    babyTitle: 'नवजात शिशु कुंडली (Newborn Horoscope)',
    babyDesc: 'नवजात शिशु की राशि, नक्षत्र, चरण, नामाक्षर, गंडमूल दोष जांच तथा प्रारंभिक जन्म कुंडली विवरण प्राप्त करें।',
    babyBtn: 'शिशु विवरण देखें →',
    calculatorsTag: '15 कैलकुलेटर',
    calculatorsTitle: 'दांपत्य, अंकज्योतिष व आयुर्दाय कैलकुलेटर (15 Tools)',
    calculatorsDesc: 'प्रेम vs पारंपरिक, समय, नामाक्षर, अंक अनुकूलता, आयुर्दाय वर्ग, करियर, धन संपदा एवं रत्न संस्तुति कैलकुलेटर।',
    calculatorsBtn: '15 कैलकुलेटर खोलें →',
  },
  ta: {
    heroHeading: 'அன்றாட வாழ்க்கைக்கான வேத ஜோதிடம்',
    heroSub: 'ஜாதகம் கணிக்கவும், உள்ளூர் பஞ்சாங்கம் பார்க்கவும், திருமண பொருத்தம் பார்க்கவும், தினசரி ராசிபலன் படிக்கவும் மற்றும் ஜோதிட கால்குலேட்டர்களைப் பயன்படுத்தவும். அனைத்தும் 100% இலவசம்.',
    createKundli: 'இலவச ஜாதகம் கணிக்க',
    viewPanchang: 'பஞ்சாங்கம் பார்க்க',
    checkMatching: 'திருமண பொருத்தம்',
    generalPrediction: 'பொது பலன்கள்',
    quickEntryTitle: 'விரைவு பிறப்பு விவர உள்ளீடு',
    quickEntrySub: 'பிறந்த தேதி, நேரம் மற்றும் இடத்தை உள்ளிட்டு துல்லியமான வேத கணித பலன்களை உடனடியாகப் பெறுங்கள்.',
    name: 'முழு பெயர்',
    gender: 'பாலினம்',
    male: 'ஆண்',
    female: 'பெண்',
    dob: 'பிறந்த தேதி',
    tob: 'பிறந்த நேரம்',
    city: 'பிறந்த ஊர் / நகரம்',
    generateKundli: 'இலவச ஜாதகம் கணிக்க',
    todayPanchang: 'இன்றைய பஞ்சாங்கம்',
    tithi: 'திதி',
    nakshatra: 'நட்சத்திரம்',
    yoga: 'யோகம்',
    karana: 'கரணம்',
    rahuKalam: 'ராகு காலம்',
    abhijit: 'அபிஜித் முகூர்த்தம்',
    fullPanchang: 'முழு பஞ்சாங்கம்',
    servicesHeading: 'வேத ஜோதிட சேவைகள் மற்றும் கணிப்புகள்',
    servicesSub: 'ஒவ்வொரு கருவியும் குறிப்பிட்ட நோக்கத்திற்காக வடிவமைக்கப்பட்டுள்ளது. தேவையான சேவையைத் தேர்ந்தெடுத்து பலன்களைப் பெறுங்கள்.',
    mostPopular: 'மிகவும் பிரபலம்',
    freeKundliTitle: 'இலவச வேத ஜாதகம்',
    freeKundliDesc: 'லக்னம், ராசி, நட்சத்திரம், நவாம்சம் (D9), தசாம்சம் (D10) மற்றும் விம்சோத்தரி தசா விவரங்களுடன் கூடிய முழுமையான ஜாதகம்.',
    freeKundliBtn: 'ஜாதகம் கணிக்க →',
    dailyPanchangTag: 'தினசரி பஞ்சாங்கம்',
    dailyPanchangTitle: 'தினசரி பஞ்சாங்கம் & ஹோரை',
    dailyPanchangDesc: 'திதி, நட்சத்திரம், யோகம், கரணம், சூரிய உதயம், ராகு காலம், எமகண்டம் மற்றும் சுப முகூர்த்த நேரங்கள்.',
    dailyPanchangBtn: 'பஞ்சாங்கம் பார்க்க →',
    matchingTag: 'திருமண பொருத்தம்',
    matchingTitle: 'உயர் திருமண பொருத்தம் & முகூர்த்தம்',
    matchingDesc: 'அஷ்டகூட 36 குணங்கள், தென் இந்திய 10 பொருத்தங்கள், 16 செவ்வாய் தோஷ நிவர்த்தி மற்றும் சுப முகூர்த்த நாட்கள்.',
    matchingBtn: 'திருமண பொருத்தம் பார்க்க →',
    rashifalTag: '12 ராசிகள்',
    rashifalTitle: 'தினசரி, மாதாந்திர & வருடாந்திர ராசிபலன்',
    rashifalDesc: '12 சந்திர ராசிகளுக்கான தினசரி பலன்கள், குரு பெயர்ச்சி மற்றும் சனி பெயர்ச்சி பலன்கள்.',
    rashifalBtn: 'ராசிபலன் படிக்க →',
    kpTag: 'கே.பி. முறை',
    kpTitle: 'கே.பி. ஜாதகம் (KP System)',
    kpDesc: 'கிருஷ்ணமூர்த்தி பத்ததி பாவக ஆரம்பங்கள், நட்சத்திர அதிபதிகள் மற்றும் உப-அதிபதிகள் (Sub Lords) கணிப்பு.',
    kpBtn: 'KP ஜாதகம் உருவாக்க →',
    babyTag: 'குழந்தை பெயரிடல்',
    babyTitle: 'குழந்தை ஜாதகம் & பெயரிடல்',
    babyDesc: 'குழந்தையின் ராசி, நட்சத்திரம், பாதம், உகந்த தொடக்க எழுத்துக்கள் மற்றும் கந்தமூல தோஷ பரிசீலனை.',
    babyBtn: 'குழந்தை விவரம் பார்க்க →',
    calculatorsTag: '15 கால்குலேட்டர்கள்',
    calculatorsTitle: 'காதல், திருமண & ஆயுள் கால்குலேட்டர்கள்',
    calculatorsDesc: 'காதல் பொருத்தம், திருமண நேரம், பெயர் அதிர்வு, ஆயுள் கால்குலேட்டர் மற்றும் தொழில் கணிப்புகள்.',
    calculatorsBtn: '15 கால்குலேட்டர்கள் →',
  },
  te: {
    heroHeading: 'నిత్యజీవిత ప్రశ్నలకు వేద జ్యోతిష్యం',
    heroSub: 'జన్మ కుండలిని రూపొందించండి, స్థానిక పంచాంగాన్ని చూడండి, వివాహ పొంతన సరిచూడండి, రాశిఫలాలు చదవండి. 100% ఉచిత గణనలు మరియు పూర్తి జాతక నివేదిక PDF.',
    createKundli: 'ఉచిత కుండలి రూపొందించండి',
    viewPanchang: 'పంచాంగం చూడండి',
    checkMatching: 'వివాహ పొంతన',
    generalPrediction: 'సాధారణ ఫలితాలు',
    quickEntryTitle: 'త్వరిత జన్మ వివరాల నమోదు',
    quickEntrySub: 'పుట్టిన తేదీ, సమయం మరియు ప్రదేశాన్ని నమోదు చేసి సమగ్ర వేద గణనలు మరియు ఫలితాలు పొందండి.',
    name: 'పూర్తి పేరు',
    gender: 'లింగం',
    male: 'పురుషుడు',
    female: 'స్త్రీ',
    dob: 'పుట్టిన తేదీ',
    tob: 'పుట్టిన సమయం',
    city: 'పుట్టిన ఊరు / నగరం',
    generateKundli: 'ఉచిత కుండలి రూపొందించండి',
    todayPanchang: 'నేటి పంచాంగం',
    tithi: 'తిథి',
    nakshatra: 'నక్షత్రం',
    yoga: 'యోగం',
    karana: 'కరణం',
    rahuKalam: 'రాహు కాలం',
    abhijit: 'అభిజిత్ ముహూర్తం',
    fullPanchang: 'పూర్తి పంచాంగం',
    servicesHeading: 'వేద జ్యోతిష సేవలు & గణనలు',
    servicesSub: 'ప్రతి సాధనం నిర్దిష్ట శాస్త్రీయ ప్రయోజనం కోసం రూపొందించబడింది. కావలసిన సేవను ఎంచుకోండి.',
    mostPopular: 'అత్యంత ఆదరణ పొందినది',
    freeKundliTitle: 'ఉచిత జన్మ కుండలి',
    freeKundliDesc: 'లగ్నం, రాశి, నక్షత్రం, నవాంశ (D9), దశమాంశ (D10) మరియు వింశోత్తరి దశల సమగ్ర వేద కుండలి.',
    freeKundliBtn: 'కుండలి రూపొందించండి →',
    dailyPanchangTag: 'దిన పంచాంగం',
    dailyPanchangTitle: 'దిన పంచాంగం & హోర',
    dailyPanchangDesc: 'తిథి, నక్షత్రం, యోగం, కరణం, సూర్యోదయం, రాహు కాలం, యమగండం మరియు శుభ ముహూర్త సమయాలు.',
    dailyPanchangBtn: 'పంచాంగం చూడండి →',
    matchingTag: 'వివాహ పొంతన',
    matchingTitle: 'ఉన్నత వివాహ పొంతన & ముహూర్తం',
    matchingDesc: 'అష్టకూట 36 గుణాలు, దక్షిణ భారత 10 పొంతనలు, 16 కుజ దోష నివృత్తి మరియు శుభ ముహూర్తాలు.',
    matchingBtn: 'వివాహ పొంతన చూడండి →',
    rashifalTag: '12 రాశులు',
    rashifalTitle: 'దిన, మాస & వార్షిక రాశిఫలాలు',
    rashifalDesc: '12 చంద్ర రాశుల దినవారీ ఫలితాలు, గురు మరియు శని సంచార ప్రభావాలు.',
    rashifalBtn: 'రాశిఫలాలు చదవండి →',
    kpTag: 'కె.పి. పద్ధతి',
    kpTitle: 'కె.పి. కుండలి (KP System)',
    kpDesc: 'కృష్ణమూర్తి పద్ధతి భావ ప్రారంభాలు, నక్షత్ర నాథులు మరియు ఉప-నాథులు (Sub Lords) విశ్లేషణ.',
    kpBtn: 'KP కుండలి రూపొందించండి →',
    babyTag: 'శిశు నామకరణం',
    babyTitle: 'శిశు కుండలి & నామకరణం',
    babyDesc: 'శిశువు రాశి, నక్షత్రం, పాదం, సూచించిన నామాక్షరాలు మరియు గండమూల దోష పరిశీలన.',
    babyBtn: 'శిశు వివరాలు చూడండి →',
    calculatorsTag: '15 కాలిక్యులేటర్లు',
    calculatorsTitle: 'ప్రేమ, వివాహ & ఆయుర్దాయ కాలిక్యులేటర్లు',
    calculatorsDesc: 'ప్రేమ పొంతన, వివాహ సమయం, నామ స్పందన, ఆయుర్దాయం మరియు వృత్తి కాలిక్యులేటర్లు.',
    calculatorsBtn: '15 కాలిక్యులేటర్లు →',
  },
  kn: {
    heroHeading: 'ದೈನಂದಿನ ಜೀವನಕ್ಕಾಗಿ ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ',
    heroSub: 'ಜನ್ಮ ಕುಂಡಲಿ ರಚಿಸಿ, ಸ್ಥಳೀಯ ಪಂಚಾಂಗ ವೀಕ್ಷಿಸಿ, ವಿವಾಹ ಹೊಂದಾಣಿಕೆ ಪರಿಶೀಲಿಸಿ, ರಾಶಿಫಲ ಓದಿ. 100% ಉಚಿತ ಲೆಕ್ಕಾಚಾರಗಳು ಮತ್ತು ಪೂರ್ಣ ಜನ್ಮ ಪತ್ರಿಕೆ PDF.',
    createKundli: 'ಉಚಿತ ಕುಂಡಲಿ ರಚಿಸಿ',
    viewPanchang: 'ಪಂಚಾಂಗ ವೀಕ್ಷಿಸಿ',
    checkMatching: 'ವಿವಾಹ ಹೊಂದಾಣಿಕೆ',
    generalPrediction: 'ಸಾಮಾನ್ಯ ಭವಿಷ್ಯ',
    quickEntryTitle: 'ತ್ವರಿತ ಜನ್ಮ ವಿವರ ದಾಖಲು',
    quickEntrySub: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ, ಸಮಯ ಮತ್ತು ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ ನಿಖರವಾದ ವೈದಿಕ ಲೆಕ್ಕಾಚಾರಗಳನ್ನು ತಕ್ಷಣ ಪಡೆಯಿರಿ.',
    name: 'ಪೂರ್ಣ ಹೆಸರು',
    gender: 'ಲಿಂಗ',
    male: 'ಪುರುಷ',
    female: 'ಮಹಿಳೆ',
    dob: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
    tob: 'ಹುಟ್ಟಿದ ಸಮಯ',
    city: 'ಹುಟ್ಟಿದ ಊರು / ನಗರ',
    generateKundli: 'ಉಚಿತ ಕುಂಡಲಿ ರಚಿಸಿ',
    todayPanchang: 'ಇಂದಿನ ಪಂಚಾಂಗ',
    tithi: 'ತಿಥಿ',
    nakshatra: 'ನಕ್ಷತ್ರ',
    yoga: 'ಯೋಗ',
    karana: 'ಕರಣ',
    rahuKalam: 'ರಾಹು ಕಾಲ',
    abhijit: 'ಅಭಿಜಿತ್ ಮುಹೂರ್ತ',
    fullPanchang: 'ಸಂಪೂರ್ಣ ಪಂಚಾಂಗ',
    servicesHeading: 'ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯ ಸೇವೆಗಳು ಮತ್ತು ಲೆಕ್ಕಾಚಾರಗಳು',
    servicesSub: 'ಪ್ರತಿಯೊಂದು ಉಪಕರಣವು ನಿರ್ದಿಷ್ಟ ಉದ್ದೇಶಕ್ಕಾಗಿ ರಚಿಸಲ್ಪಟ್ಟಿದೆ. ಅಗತ್ಯ ಸೇವೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    mostPopular: 'ಅತ್ಯಂತ ಜನಪ್ರಿಯ',
    freeKundliTitle: 'ಉಚಿತ ಜನ್ಮ ಕುಂಡಲಿ',
    freeKundliDesc: 'ಲಗ್ನ, ರಾಶಿ, ನಕ್ಷತ್ರ, ನವಾಂಶ (D9), ದಶಾ ಕಲ್ಪನೆ ಮತ್ತು ವಿಂಶೋತ್ತರಿ ದಶಾ ವಿವರಗಳೊಂದಿಗೆ ಪೂರ್ಣ ಕುಂಡಲಿ.',
    freeKundliBtn: 'ಕುಂಡಲಿ ರಚಿಸಿ →',
    dailyPanchangTag: 'ದೈನಂದಿನ ಪಂಚಾಂಗ',
    dailyPanchangTitle: 'ದೈನಂದಿನ ಪಂಚಾಂಗ & ಹೋರಾ',
    dailyPanchangDesc: 'ತಿಥಿ, ನಕ್ಷತ್ರ, ಯೋಗ, ಕರಣ, ಸೂರ್ಯೋದಯ, ರಾಹು ಕಾಲ, ಗುಳಿಕ ಕಾಲ ಮತ್ತು ಶುಭ ಮುಹೂರ್ತಗಳು.',
    dailyPanchangBtn: 'ಪಂಚಾಂಗ ವೀಕ್ಷಿಸಿ →',
    matchingTag: 'ವಿವಾಹ ಹೊಂದಾಣಿಕೆ',
    matchingTitle: 'ಉನ್ನತ ವಿವಾಹ ಹೊಂದಾಣಿಕೆ & ಮುಹೂರ್ತ',
    matchingDesc: 'ಅಷ್ಟಕೂಟ 36 ಗುಣಗಳು, ದಕ್ಷಿಣ ಭಾರತದ 10 ಕೂಟಗಳು, 16 ಕುಜ ದೋಷ ನಿವಾರಣೆ ಮತ್ತು ಶುಭ ವಿವಾಹ ಮುಹೂರ್ತ.',
    matchingBtn: 'ವಿವಾಹ ಹೊಂದಾಣಿಕೆ ವೀಕ್ಷಿಸಿ →',
    rashifalTag: '12 ರಾಶಿಗಳು',
    rashifalTitle: 'ದೈನಂದಿನ, ಮಾಸಿಕ & ವಾರ್ಷಿಕ ರಾಶಿಫಲ',
    rashifalDesc: '12 ಚಂದ್ರ ರಾಶಿಗಳ ನಿತ್ಯ ಭವಿಷ್ಯ, ಗುರು ಮತ್ತು ಶನಿ ಗೋಚಾರ ಫಲಗಳು.',
    rashifalBtn: 'ರಾಶಿಫಲ ಓದಿ →',
    kpTag: 'ಕೆ.ಪಿ. ಪದ್ಧತಿ',
    kpTitle: 'ಕೆ.ಪಿ. ಜಾತಕ (KP System)',
    kpDesc: 'ಕೃಷ್ಣಮೂರ್ತಿ ಪದ್ಧತಿ ಭಾವಾರಂಭಗಳು, ನಕ್ಷತ್ರಾಧಿಪತಿಗಳು ಮತ್ತು ಉಪ-ಅಧಿಪತಿಗಳ (Sub Lords) ವಿಶ್ಲೇಷಣೆ.',
    kpBtn: 'KP ಜಾತಕ ರಚಿಸಿ →',
    babyTag: 'ಮಗುವಿನ ನಾಮಕರಣ',
    babyTitle: 'ಮಗುವಿನ ಜಾತಕ & ನಾಮಕರಣ',
    babyDesc: 'ಮಗುವಿನ ರಾಶಿ, ನಕ್ಷತ್ರ, ಪಾದ, ಸೂಚಿತ ನಾಮಾಕ್ಷರಗಳು ಮತ್ತು ಗಂಡಮೂಲ ದೋಷ ಪರೀಕ್ಷೆ.',
    babyBtn: 'ಮಗುವಿನ ವಿವರ ನೋಡಿ →',
    calculatorsTag: '15 ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು',
    calculatorsTitle: 'ಪ್ರೀತಿ, ವಿವಾಹ & ಆಯುಷ್ಯ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು',
    calculatorsDesc: 'ಪ್ರೀತಿ ಹೊಂದಾಣಿಕೆ, ವಿವಾಹ ಸಮಯ, ನಾಮ ಕಂಪನ, ಆಯುಷ್ಯ ಮತ್ತು ವೃತ್ತಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು.',
    calculatorsBtn: '15 ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು →',
  },
  gu: {
    heroHeading: 'રોજિંદા જીવન માટે વૈદિક જ્યોતિષ',
    heroSub: 'જન્મ કુંડળી બનાવો, સ્થાનિક પંચાંગ જુઓ, કુંડળી મેળવણી કરો, રાશિફળ વાંચો. 100% મફત ગણતરીઓ અને સંપૂર્ણ જન્મ પત્રિકા PDF દસ્તાવેજ.',
    createKundli: 'મફત કુંડળી બનાવો',
    viewPanchang: 'પંચાંગ જુઓ',
    checkMatching: 'કુંડળી મેળવણી',
    generalPrediction: 'સામાન્ય ફળાદેશ',
    quickEntryTitle: 'ઝડપી જન્મ વિગતો દાખલ કરો',
    quickEntrySub: 'જન્મ તારીખ, સમય અને સ્થળ દાખલ કરીને સચોટ વૈદિક ગણતરીઓ અને ફળાદેશ તરત જ મેળવો.',
    name: 'પૂરું નામ',
    gender: 'જાતિ',
    male: 'પુરુષ',
    female: 'મહિલા',
    dob: 'જન્મ તારીખ',
    tob: 'જન્મ સમય',
    city: 'જન્મ સ્થળ / શહેર',
    generateKundli: 'મફત કુંડળી બનાવો',
    todayPanchang: 'આજનું પંચાંગ',
    tithi: 'તિથિ',
    nakshatra: 'નક્ષત્ર',
    yoga: 'યોગ',
    karana: 'કરણ',
    rahuKalam: 'રાહુ કાળ',
    abhijit: 'અભિજિત મુહૂર્ત',
    fullPanchang: 'સંપૂર્ણ દૈનિક પંચાંગ',
    servicesHeading: 'વૈદિક જ્યોતિષ સેવાઓ અને ગણતરીઓ',
    servicesSub: 'દરેક સાધન ચોક્કસ હેતુ માટે બનાવવામાં આવ્યું છે. યોગ્ય સેવા પસંદ કરો અને ફળાદેશ મેળવો.',
    mostPopular: 'સૌથી લોકપ્રિય',
    freeKundliTitle: 'મફત જન્મ કુંડળી',
    freeKundliDesc: 'લગ્ન, રાશિ, નક્ષત્ર, નવાંશ (D9), દશમાંશ (D10) અને વિંશોત્તરી દશા વિગતો સાથે પ્રામાણિક કુંડળી.',
    freeKundliBtn: 'કુંડળી બનાવો →',
    dailyPanchangTag: 'દૈનિક પંચાંગ',
    dailyPanchangTitle: 'દૈનિક પંચાંગ & ચોઘડિયા',
    dailyPanchangDesc: 'તિથિ, નક્ષત્ર, યોગ, કરણ, સૂર્યોદય, રાહુ કાળ, ચોઘડિયા અને શુભ મુહૂર્ત સમય.',
    dailyPanchangBtn: 'પંચાંગ જુઓ →',
    matchingTag: 'કુંડળી મેળવણી',
    matchingTitle: 'ઉન્નત કુંડળી મેળવણી & મુહૂર્ત',
    matchingDesc: 'અષ્ટકૂટ 36 ગુણ, દક્ષિણ ભારતીય 10 કૂટ, 16 માંગલિક દોષ ભંગ અને શુભ લગ્ન મુહૂર્ત.',
    matchingBtn: 'કુંડળી મેળવણી જુઓ →',
    rashifalTag: '12 રાશિઓ',
    rashifalTitle: 'દૈનિક, માસિક & વાર્ષિક રાશિફળ',
    rashifalDesc: '12 ચંદ્ર રાશિઓ માટે દૈનિક રાશિફળ, ગુરુ અને શનિ ગોચર ફળ.',
    rashifalBtn: 'રાશિફળ વાંચો →',
    kpTag: 'કે.પી. પદ્ધતિ',
    kpTitle: 'કેપી કુંડળી (KP Horoscope)',
    kpDesc: 'કૃષ્ણમૂર્તિ પદ્ધતિ કસ્પ્સ, નક્ષત્ર સ્વામી અને ઉપ-સ્વામી (Sub Lords) વિશ્લેષણ.',
    kpBtn: 'KP કુંડળી બનાવો →',
    babyTag: 'બાળકનું નામકરણ',
    babyTitle: 'બાળક કુંડળી & નામકરણ',
    babyDesc: 'બાળકની રાશિ, નક્ષત્ર, ચરણ, યોગ્ય નામાક્ષર અને ગંડમૂળ દોષ ચકાસણી.',
    babyBtn: 'બાળકની વિગતો જુઓ →',
    calculatorsTag: '15 કેલ્ક્યુલેટર્સ',
    calculatorsTitle: 'પ્રેમ, લગ્ન & આયુર્દાય કેલ્ક્યુલેટર્સ',
    calculatorsDesc: 'પ્રેમ મેળવણી, લગ્ન સમય, નામ કંપન, આયુર્દાય અને કારકિર્દી કેલ્ક્યુલેટર્સ.',
    calculatorsBtn: '15 કેલ્ક્યુલેટર્સ →',
  },
  bn: {
    heroHeading: 'দৈনন্দিন জীবনের জন্য বৈদিক জ্যোতিষ',
    heroSub: 'জন্ম কুণ্ডলী তৈরি করুন, স্থানীয় পঞ্জিকা দেখুন, যোটক বিচার করুন, রাশিফল পড়ুন। ১০০% বিনামূল্যে গণনা এবং সম্পূর্ণ জন্ম পত্রিকা PDF নথিপত্র।',
    createKundli: 'বিনামূল্যে কুণ্ডলী তৈরি করুন',
    viewPanchang: 'পঞ্জিকা দেখুন',
    checkMatching: 'যোটক বিচার',
    generalPrediction: 'সাধারণ ফলাফল',
    quickEntryTitle: 'দ্রুত জন্ম বিবরণ প্রবিষ্ট করুন',
    quickEntrySub: 'জন্ম তারিখ, সময় এবং স্থান প্রদান করে নিখুঁত বৈদিক গণনা ও ফলাফল অবিলম্বে লাভ করুন।',
    name: 'সম্পূর্ণ নাম',
    gender: 'লিঙ্গ',
    male: 'পুরুষ',
    female: 'মহিলা',
    dob: 'জন্ম তারিখ',
    tob: 'জন্ম সময়',
    city: 'জন্ম স্থান / শহর',
    generateKundli: 'বিনামূল্যে কুণ্ডলী তৈরি করুন',
    todayPanchang: 'আজকের পঞ্জিকা',
    tithi: 'তিথি',
    nakshatra: 'নক্ষত্র',
    yoga: 'যোগ',
    karana: 'করণ',
    rahuKalam: 'রাহু কাল',
    abhijit: 'অভিজিৎ মুহূর্ত',
    fullPanchang: 'সম্পূর্ণ পঞ্জিকা',
    servicesHeading: 'বৈদিক জ্যোতিষ সেবা ও গণনা',
    servicesSub: 'প্রতিটি সরঞ্জাম নির্দিষ্ট শাস্ত্রীয় উদ্দেশ্যে নির্মিত। সংশ্লিষ্ট সেবা নির্বাচন করে ফলাফল জানুন।',
    mostPopular: 'সর্বাধিক জনপ্রিয়',
    freeKundliTitle: 'বিনামূল্যে জন্ম কুণ্ডলী',
    freeKundliDesc: 'লগ্ন, রাশি, নক্ষত্র, নবাংশ (D9), দশমাংশ (D10) এবং বিংশোত্তরী দশা সম্বলিত প্রামাণিক জন্মছক।',
    freeKundliBtn: 'কুণ্ডলী তৈরি করুন →',
    dailyPanchangTag: 'দৈনিক পঞ্জিকা',
    dailyPanchangTitle: 'দৈনিক পঞ্জিকা ও হোরা',
    dailyPanchangDesc: 'তিথি, নক্ষত্র, যোগ, করণ, সূর্যোদয়, রাহু কাল, অমৃতযোগ ও শুভ মুহূর্ত সময়।',
    dailyPanchangBtn: 'পঞ্জিকা দেখুন →',
    matchingTag: 'যোটক বিচার',
    matchingTitle: 'উন্নত বিবাহ যোটক বিচার ও মুহূর্ত',
    matchingDesc: 'অষ্টকূট ৩৬ গুণ মিলন, দক্ষিণ ভারতীয় ১০ কূট, ১৬টি মাঙ্গলিক ভঙ্গ নিয়ম ও শুভ বিবাহ মুহূর্ত।',
    matchingBtn: 'যোটক বিচার দেখুন →',
    rashifalTag: '১২টি রাশি',
    rashifalTitle: 'দৈনিক, মাসিক ও বার্ষিক রাশিফল',
    rashifalDesc: '১২টি চন্দ্র রাশির দৈনিক রাশিফল, বৃহস্পতি ও শনি গোচর ফল।',
    rashifalBtn: 'রাশিফল পড়ুন →',
    kpTag: 'কে.পি. পদ্ধতি',
    kpTitle: 'কেপি কুণ্ডলী (KP Horoscope)',
    kpDesc: 'কৃষ্ণমূর্তি পদ্ধতি ভাব সন্ধি, নক্ষত্রাধিপতি ও উপ-অধিপতি (Sub Lords) বিশ্লেষণ।',
    kpBtn: 'KP কুণ্ডলী তৈরি করুন →',
    babyTag: 'শিশুর নামকরণ',
    babyTitle: 'নবজাতক কুণ্ডলী ও নামকরণ',
    babyDesc: 'শিশুর রাশি, নক্ষত্র, পদ, উপযুক্ত নামাক্ষর এবং গণ্ডমূল দোষ পরীক্ষা।',
    babyBtn: 'শিশুর বিবরণ দেখুন →',
    calculatorsTag: '১৫টি ক্যালকুলেটর',
    calculatorsTitle: 'প্রেম, বিবাহ ও আয়ুর্দায় ক্যালকুলেটর',
    calculatorsDesc: 'প্রেম মিলন, বিবাহের সময়, নাম স্পন্দন, আয়ুর্দায় ও কর্মজীবন ক্যালকুলেটর।',
    calculatorsBtn: '১৫টি ক্যালকুলেটর →',
  },
};

export const CALCULATORS_I18N: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    heading: 'Vedic Fortune, Relationship & Ayurdaya Calculators',
    subheading: '15 Authentic mathematical tools based on Brihat Parashara Hora Shastra, Jaimini Upadesha Sutras, and classical Sankhya Shastra.',
    savePartner: 'Save Partner as Profile',
    partnerSaved: 'Partner profile saved successfully!',
    native: 'Native',
    partner: 'Partner / Counterpart',
    name: 'Name',
    dob: 'Date of Birth',
    calc_love: 'Love Compatibility',
    calc_love_desc: 'Classical 7th/5th house harmony, Venus-Mars polarity & Moon sign sync.',
    calc_marriage_timing: 'Marriage Timing',
    calc_marriage_timing_desc: 'Dasha activation of 7th lord and Jupiter-Saturn double transit.',
    calc_partner_initials: 'Partner Name Initials',
    calc_partner_initials_desc: '7th house Upapada Lagna and Navamsha sound vibrations.',
    calc_soulmate: 'Karmic Soul Bond',
    calc_soulmate_desc: 'Rahu-Ketu nodal axis overlay & D9 Atmakaraka connection.',
    calc_ayurdaya: 'Ayurdaya Longevity',
    calc_ayurdaya_desc: 'Classical Pindayu, Amsayu and Jaimini 3-pair method longevity span.',
    calc_career: 'Career & Profession',
    calc_career_desc: 'D10 Dasamsa strength, 10th lord placement and Amatyakaraka.',
    calc_wealth: 'Wealth & Prosperity',
    calc_wealth_desc: 'Indu Lagna, 2nd & 11th lords, Dhana yogas and Kubera strength.',
    calc_child: 'Child / Progeny (D7)',
    calc_child_desc: 'Saptamsa D7 analysis, Jupiter strength and 5th house promise.',
    calc_health: 'Health & Tridosha',
    calc_health_desc: 'Tridosha (Vata-Pitta-Kapha) constitution and 6th/8th house vulnerability.',
    calc_education: 'Higher Education',
    calc_education_desc: 'D24 Siddhamsa, 4th & 5th lords and Saraswati yoga.',
    calc_foreign: 'Foreign Settlement',
    calc_foreign_desc: '9th & 12th house connections, movable signs and Rahu strength.',
    calc_business: 'Business & Partnership',
    calc_business_desc: '7th house trade strength, Mercury placement and partnership compatibility.',
    calc_vehicle: 'Property & Vehicle',
    calc_vehicle_desc: '4th house D4 Chaturthamsa, Mars and Venus blessings.',
    calc_gemstone: 'Gemstone Recommendation',
    calc_gemstone_desc: 'Anukul Graha gemstone prescription based on functional benefics.',
  },
  hi: {
    heading: 'दांपत्य, अंकज्योतिष व आयुर्दाय कैलकुलेटर (15 Tools)',
    subheading: 'बृहत् पाराशर होरा शास्त्र, जैमिनी उपदेश सूत्र एवं सांख्य शास्त्र पर आधारित 15 प्रामाणिक ज्योतिषीय गणनाएं।',
    savePartner: 'साथी की प्रोफाइल सुरक्षित करें',
    partnerSaved: 'साथी की प्रोफाइल सफलतापूर्वक सुरक्षित की गई!',
    native: 'जातक (Native)',
    partner: 'साथी / जीवनसाथी',
    name: 'नाम',
    dob: 'जन्म दिनांक',
    calc_love: 'प्रेम अनुकूलता (Love Calculator)',
    calc_love_desc: 'सप्तम/पंचम भाव सामंजस्य, शुक्र-मंगल ध्रुवीयता व चंद्र राशि सामंजस्य।',
    calc_marriage_timing: 'विवाह समय (Marriage Timing)',
    calc_marriage_timing_desc: 'सप्तमेश दशा सक्रियता एवं गुरु-शनિ दोहरा गोचर संयोग।',
    calc_partner_initials: 'जीवनसाथी नामाक्षर (Partner Initials)',
    calc_partner_initials_desc: 'सप्तम भाव, उपपद लग्न एवं नवांश ध्वनि कंपन।',
    calc_soulmate: 'कार्मिक आत्मा संबंध (Soulmate Bond)',
    calc_soulmate_desc: 'राहु-केतु अक्ष सादृश्य एवं नवांश आत्मकारक संबंध।',
    calc_ayurdaya: 'आयुर्दाय वर्ग (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'पिंडायु, अंशांयु एवं जैमिनी 3-युग्म विधि द्वारा आयु निर्णय।',
    calc_career: 'करियर व आजीविका',
    calc_career_desc: 'दशमांश D10 बल, दशमेश स्थिति एवं अमात्यकारक योग।',
    calc_wealth: 'धन संपदा व कुबेર योग',
    calc_wealth_desc: 'इंदु लग्न, द्वितीय व एकादशेश, धन योग एवं कुबेर बल।',
    calc_child: 'संतान सुख (D7 सप्तांश)',
    calc_child_desc: 'सप्तांश D7 विश्लेषण, गुरु बल एवं पंचम भाव योग।',
    calc_health: 'स्वास्थ्य व त्रिदोष',
    calc_health_desc: 'वात-पित्त-कफ त्रिदोष प्रकृति एवं षष्ठ-अष्टम भाव विश्लेषण।',
    calc_education: 'उच्च शिक्षा व विद्या (D24)',
    calc_education_desc: 'सिद्धांश D24, चतुर्थ व पंचमेश एवं सरस्वती योग।',
    calc_foreign: 'विदेश गमन व निवास',
    calc_foreign_desc: 'नवम व द्वादश भाव, चर राशि एवं राहु बल।',
    calc_business: 'व्यापार व साझेदारी',
    calc_business_desc: 'सप्तम भाव व्यापार बल, बुध स्थिति व साझेदारी अनुकूलता।',
    calc_vehicle: 'भूमि, भवन व वाहन (D4)',
    calc_vehicle_desc: 'चतुर्थ भाव, चतुर्थांश D4, मंगल व शुक्र कृपा।',
    calc_gemstone: 'रत्न संस्तुति (Gemstone Prescription)',
    calc_gemstone_desc: 'कारक व अनुकूल ग्रहों के अनुसार प्राण व भाग्य रत्न।',
  },
  ta: {
    heading: 'காதல், திருமண & ஆயுள் கால்குலேட்டர்கள் (15 கருவிகள்)',
    subheading: 'பராசர ஹோரா சாஸ்திரம் மற்றும் ஜைமினி சூத்திரங்களை அடிப்படையாகக் கொண்ட 15 கணித ஜோதிட கருவிகள்.',
    savePartner: 'துணைவர் விவரத்தை சேமிக்க',
    partnerSaved: 'துணைவர் விவரம் வெற்றிகரமாக சேமிக்கப்பட்டது!',
    native: 'ஜாதகர்',
    partner: 'துணைவர் / வாழ்க்கை துணை',
    name: 'பெயர்',
    dob: 'பிறந்த தேதி',
    calc_love: 'காதல் பொருத்தம் (Love Calculator)',
    calc_love_desc: '5 மற்றும் 7-ஆம் அதிபதி பொருத்தம், சுக்கிரன்-செவ்வாய் ஈர்ப்பு & சந்திரன் நிலை.',
    calc_marriage_timing: 'திருமண காலம் (Marriage Timing)',
    calc_marriage_timing_desc: '7-ஆம் அதிபதி தசா புத்தி மற்றும் குரு-சனி இரட்டை பெயர்ச்சி.',
    calc_partner_initials: 'துணைவரின் பெயர் எழுத்து (Partner Initials)',
    calc_partner_initials_desc: '7-ஆம் பாவம், உபபதம் மற்றும் நவாம்ச ஒலி அதிர்வுகள்.',
    calc_soulmate: 'ஆன்ம பந்தம் (Soulmate Bond)',
    calc_soulmate_desc: 'ராகு-கேது அச்சு மற்றும் ஆத்மகாரக நவாம்ச பொருத்தம்.',
    calc_ayurdaya: 'ஆயுள் கணிப்பு (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'பிண்டாயு, அம்ஸாயு மற்றும் ஜைமினி 3-ஜோடி ஆயுள் முறை.',
    calc_career: 'தொழில் மற்றும் வேலைவாய்ப்பு',
    calc_career_desc: 'தசாம்சம் D10 பலம், 10-ஆம் அதிபதி மற்றும் அமாத்யகாரகர்.',
    calc_wealth: 'செல்வம் மற்றும் தனயோகம்',
    calc_wealth_desc: 'இந்து லக்னம், 2 & 11-ஆம் அதிபதிகள் மற்றும் குபேர பலம்.',
    calc_child: 'புத்திர பாக்கியம் (D7 சப்தாம்சம்)',
    calc_child_desc: 'சப்தாம்சம் D7 ஆய்வு, குரு பலம் மற்றும் 5-ஆம் பாவம்.',
    calc_health: 'உடல்நலம் & திரிதோஷம்',
    calc_health_desc: 'வாதம்-பித்தம்-கபம் அமைப்பு மற்றும் 6/8-ஆம் பாவ பலம்.',
    calc_education: 'உயர்கல்வி & ஆராய்ச்சி (D24)',
    calc_education_desc: 'சித்தாமிசம் D24, 4/5-ஆம் அதிபதிகள் & சரஸ்வதி யோகம்.',
    calc_foreign: 'வெளிநாட்டு பயணம் & குடியுரிமை',
    calc_foreign_desc: '9 மற்றும் 12-ஆம் பாவங்கள், சர ராசிகள் மற்றும் ராகு பலம்.',
    calc_business: 'வியாபாரம் & கூட்டுத்தொழில்',
    calc_business_desc: '7-ஆம் பாவம் வர்த்தக பலம், புதன் நிலை மற்றும் கூட்டு பொருத்தம்.',
    calc_vehicle: 'சொத்து & வாகன யோகம் (D4)',
    calc_vehicle_desc: '4-ஆம் பாவம், சதுர்த்தாம்சம் D4, செவ்வாய் மற்றும் சுக்கிரன்.',
    calc_gemstone: 'ரத்தின பரிந்துரை',
    calc_gemstone_desc: 'சுப யோக காரக கிரகங்களுக்கான நவரத்தின பரிந்துரை.',
  },
  te: {
    heading: 'ప్రేమ, వివాహ & ఆయుర్దాయ కాలిక్యులేటర్లు (15 సాధనాలు)',
    subheading: 'పరాశర హోరా శాస్త్రం మరియు జైమిని సూత్రాలపై ఆధారపడిన 15 ఖచ్చితమైన వేద జ్యోతిష గణనలు.',
    savePartner: 'భాగస్వామి ప్రొఫైల్ సేవ్ చేయండి',
    partnerSaved: 'భాగస్వామి వివరాలు విజయవంతంగా భద్రపరచబడ్డాయి!',
    native: 'జాతకుడు',
    partner: 'భాగస్వామి / జీవన సహచరి',
    name: 'పేరు',
    dob: 'పుట్టిన తేదీ',
    calc_love: 'ప్రేమ పొంతన (Love Calculator)',
    calc_love_desc: '5 & 7వ భావాధిపతుల కలయిక, శుక్ర-కుజ ఆకర్షణ మరియు చంద్ర రాశి అనుకూలత.',
    calc_marriage_timing: 'వివాహ సమయం (Marriage Timing)',
    calc_marriage_timing_desc: '7వ భావాధిపతి దశా కాలం మరియు గురు-శని ద్వంద్వ గోచారం.',
    calc_partner_initials: 'భాగస్వామి నామాక్షరం (Partner Initials)',
    calc_partner_initials_desc: '7వ భావం, ఉపపద లగ్నం మరియు నవాంశ ధ్వని తరంగాలు.',
    calc_soulmate: 'కర్మ ఆత్మ బంధం (Soulmate Bond)',
    calc_soulmate_desc: 'రాహు-కేతు అక్షం మరియు ఆత్మకారక నవాంశ అనుసంధానం.',
    calc_ayurdaya: 'ఆయుర్దాయ గణన (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'పిండాయు, అంశాయు మరియు జైమిని 3-జతల ఆయుర్దాయ పద్ధతి.',
    calc_career: 'వృత్తి & ఉద్యోగం',
    calc_career_desc: 'దశమాంశ D10 బలం, 10వ అధిపతి మరియు అమాత్యకారక యోగం.',
    calc_wealth: 'ధన సంపద & కుబేర యోగం',
    calc_wealth_desc: 'ఇందు లగ్నం, 2 & 11వ అధిపతులు మరియు ధన యోగాలు.',
    calc_child: 'సంతాన సౌభాగ్యం (D7 సప్తాంశ)',
    calc_child_desc: 'సప్తాంశ D7 విశ్లేషణ, గురు బలం మరియు 5వ భావం.',
    calc_health: 'ఆరోగ్యం & త్రిదోషాలు',
    calc_health_desc: 'వాత-పిత్త-కఫ తత్వ పరిశీలన మరియు 6/8వ భావాలు.',
    calc_education: 'ఉన్నత విద్య & పరిశోధన (D24)',
    calc_education_desc: 'సిద్ధాంశ D24, 4/5వ అధిపతులు & సరస్వతీ యోగం.',
    calc_foreign: 'విదేశీ యానం & స్థిరనివాసం',
    calc_foreign_desc: '9 మరియు 12వ భావాలు, చర రాశులు మరియు రాహు బలం.',
    calc_business: 'వ్యాపారం & భాగస్వామ్యం',
    calc_business_desc: '7వ భావ వర్తక బలం, బుధ స్థితి మరియు భాగస్వామ్య పొంతన.',
    calc_vehicle: 'ఆస్తి & వాహన యోగం (D4)',
    calc_vehicle_desc: '4వ భావం, చతుర్థాంశ D4, కుజ మరియు శుక్ర అనుగ్రహం.',
    calc_gemstone: 'రత్న సిఫార్సు',
    calc_gemstone_desc: 'యోగకారక గ్రహాల ఆధారంగా అనుకూల రత్న సూచన.',
  },
  kn: {
    heading: 'ಪ್ರೀತಿ, ವಿವಾಹ & ಆಯುಷ್ಯ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು (15 ಉಪಕರಣ)',
    subheading: 'ಪರಾಶರ ಹೋರಾ ಶಾಸ್ತ್ರ ಮತ್ತು ಜೈಮಿನಿ ಸೂತ್ರಗಳ ಆಧಾರಿತ 15 ನಿಖರ ವೈದಿಕ ಗಣಿತ ಉಪಕರಣಗಳು.',
    savePartner: 'ಜೊತೆಗಾರರ ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
    partnerSaved: 'ಜೊತೆಗಾರರ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!',
    native: 'ಜಾತಕ',
    partner: 'ಜೊತೆಗಾರ / ಸಂಗಾತಿ',
    name: 'ಹೆಸರು',
    dob: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
    calc_love: 'ಪ್ರೀತಿ ಹೊಂದಾಣಿಕೆ (Love Calculator)',
    calc_love_desc: '5 ಮತ್ತು 7ನೇ ಭಾವಾಧಿಪತಿಗಳ ಸಂಬಂಧ, ಶುಕ್ರ-ಮಂಗಳ ಧ್ರುವೀಯತೆ & ಚಂದ್ರ ರಾಶಿ ಸಾಮೀಪ್ಯ.',
    calc_marriage_timing: 'ವಿವಾಹ ಕಾಲ (Marriage Timing)',
    calc_marriage_timing_desc: '7ನೇ ಅಧಿಪತಿ ದಶಾ ಕಾಲ ಮತ್ತು ಗುರು-ಶನಿ ಜೋಡಿ ಗೋಚಾರ ಫಲ.',
    calc_partner_initials: 'ಸಂಗಾತಿಯ ನಾಮಾಕ್ಷರ (Partner Initials)',
    calc_partner_initials_desc: '7ನೇ ಭಾವ, ಉಪಪದ ಲಗ್ನ ಮತ್ತು ನವಾಂಶ ಶಬ್ದ ತರಂಗ.',
    calc_soulmate: 'ಆತ್ಮ ಬಂಧ (Soulmate Bond)',
    calc_soulmate_desc: 'ರಾಹು-ಕೇತು ಅಕ್ಷ ಹಾಗೂ ಆತ್ಮಕಾರಕ ನವಾಂಶ ಹೊಂದಾಣಿಕೆ.',
    calc_ayurdaya: 'ಆಯುರ್ದಾಯ ನಿರ್ಣಯ (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'ಪಿಂಡಾಯು, ಅಂಶಾಯು ಮತ್ತು ಜೈಮಿನಿ 3-ಜೋಡಿ ಆಯುಷ್ಯ ವಿಧಾನ.',
    calc_career: 'ವೃತ್ತಿ ಮತ್ತು ಉದ್ಯೋಗ',
    calc_career_desc: 'ದಶಮಾಂಶ D10 ಬಲ, 10ನೇ ಅಧಿಪತಿ ಮತ್ತು ಅಮಾತ್ಯಕಾರಕ ಯೋಗ.',
    calc_wealth: 'ಧನ ಸಂಪತ್ತು & ಕುಬೇರ ಯೋಗ',
    calc_wealth_desc: 'ಇಂದು ಲಗ್ನ, 2 ಮತ್ತು 11ನೇ ಅಧಿಪತಿಗಳು ಹಾಗೂ ಧನ ಯೋಗಗಳು.',
    calc_child: 'ಸಂತಾನ ಸುಖ (D7 ಸಪ್ತಾಂಶ)',
    calc_child_desc: 'ಸಪ್ತಾಂಶ D7 ವಿಶ್ಲೇಷಣೆ, ಗುರು ಬಲ ಮತ್ತು 5ನೇ ಭಾವ.',
    calc_health: 'ಆರೋಗ್ಯ & ತ್ರಿದೋಷ',
    calc_health_desc: 'ವಾತ-ಪಿತ್ತ-ಕಫ ಪ್ರಕೃತಿ ಮತ್ತು 6/8ನೇ ಭಾವಗಳ ಬಲ.',
    calc_education: 'ಉನ್ನತ ಶಿಕ್ಷಣ & ವಿದ್ಯೆ (D24)',
    calc_education_desc: 'ಸಿದ್ಧಾಂಶ D24, 4/5ನೇ ಅಧಿಪತಿಗಳು & ಸರಸ್ವತೀ ಯೋಗ.',
    calc_foreign: 'ವಿದೇಶ ಪ್ರಯಾಣ & ವಾಸ',
    calc_foreign_desc: '9 ಮತ್ತು 12ನೇ ಭಾವಗಳು, ಚರ ರಾಶಿಗಳು ಹಾಗೂ ರಾಹು ಬಲ.',
    calc_business: 'ವ್ಯಾಪಾರ & ಪಾಲುದಾರಿಕೆ',
    calc_business_desc: '7ನೇ ಭಾವ ವ್ಯಾಪಾರ ಬಲ, ಬುಧನ ಸ್ಥಿತಿ ಮತ್ತು ಪಾಲುದಾರಿಕೆ ಹೊಂದಾಣಿಕೆ.',
    calc_vehicle: 'ಆಸ್ತಿ & ವಾಹನ ಯೋಗ (D4)',
    calc_vehicle_desc: '4ನೇ ಭಾವ, ಚತುರ್ಥಾಂಶ D4, ಮಂಗಳ ಮತ್ತು ಶುಕ್ರ ಕೃಪೆ.',
    calc_gemstone: 'ರತ್ನ ಶಿಫಾರಸು',
    calc_gemstone_desc: 'ಶುಭ ಕಾರಕ ಗ್ರಹಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ರತ್ನ ಸೂಚನೆ.',
  },
  gu: {
    heading: 'પ્રેમ, લગ્ન અને આયુર્દાય કેલ્ક્યુલેટર્સ (15 ટૂલ્સ)',
    subheading: 'બૃહત્ પરાશર હોરા શાસ્ત્ર અને જૈમિની સૂત્રો પર આધારિત 15 અધિકૃત ગણતરીઓ.',
    savePartner: 'સાથીની પ્રોફાઇલ સાચવો',
    partnerSaved: 'સાથીની પ્રોફાઇલ સફળતાપૂર્વક સાચવવામાં આવી!',
    native: 'જાતક',
    partner: 'સાથી / જીવનસાથી',
    name: 'નામ',
    dob: 'જન્મ તારીખ',
    calc_love: 'પ્રેમ સુસંગતતા (Love Calculator)',
    calc_love_desc: '5 અને 7મા ભાવનું સામંજસ્ય, શુક્ર-મંગળ આકર્ષણ અને ચંદ્ર રાશિ મેળવણી.',
    calc_marriage_timing: 'લગ્ન સમય (Marriage Timing)',
    calc_marriage_timing_desc: '7મા ભાવેશની દશા અને ગુરુ-શનિ બેવડું ગોચર.',
    calc_partner_initials: 'જીવનસાથી નામાક્ષર (Partner Initials)',
    calc_partner_initials_desc: '7મો ભાવ, ઉપપદ લગ્ન અને નવાંશ ધ્વનિ તરંગો.',
    calc_soulmate: 'આત્મિક બંધન (Soulmate Bond)',
    calc_soulmate_desc: 'રાહુ-કેતુ ધરી અને આત્મકારક નવાંશ સંબંધ.',
    calc_ayurdaya: 'આયુર્દાય ગણતરી (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'પિંડાયુ, અંશાયુ અને જૈમિની 3-જોડી આયુષ્ય પદ્ધતિ.',
    calc_career: 'કારકિર્દી અને વ્યવસાય',
    calc_career_desc: 'દશમાંશ D10 બળ, 10મા ભાવેશની સ્થિતિ અને અમાત્યકારક.',
    calc_wealth: 'ધન સંપત્તિ અને કુબેર યોગ',
    calc_wealth_desc: 'ઇન્દુ લગ્ન, 2 અને 11મા ભાવેશ તથા ધન યોગો.',
    calc_child: 'સંતાન સુખ (D7 સપ્તાંશ)',
    calc_child_desc: 'સપ્તાંશ D7 વિશ્લેષણ, ગુરુ બળ અને 5મો ભાવ.',
    calc_health: 'સ્વાસ્થ્ય અને ત્રિદોષ',
    calc_health_desc: 'વાત-પિત્ત-કફ પ્રકૃતિ અને 6/8મા ભાવનું વિશ્લેષણ.',
    calc_education: 'ઉચ્ચ શિક્ષણ અને વિદ્યા (D24)',
    calc_education_desc: 'સિદ્ધાંશ D24, 4/5મા ભાવેશ અને સરસ્વતી યોગ.',
    calc_foreign: 'વિદેશ ગમન અને વસવાટ',
    calc_foreign_desc: '9 અને 12મો ભાવ, ચર રાશિઓ અને રાહુ બળ.',
    calc_business: 'વેપાર અને ભાગીદારી',
    calc_business_desc: '7મો ભાવ વેપાર બળ, બુધની સ્થિતિ અને ભાગીદારી સુસંગતતા.',
    calc_vehicle: 'મિલકત અને વાહન સુખ (D4)',
    calc_vehicle_desc: '4થો ભાવ, ચતુર્થાંશ D4, મંગળ અને શુક્ર કૃપા.',
    calc_gemstone: 'રત્ન ભલામણ',
    calc_gemstone_desc: 'શુભ યોગકારક ગ્રહો અનુસાર યોગ્ય રત્ન સૂચન.',
  },
  bn: {
    heading: 'প্রেম, বিবাহ ও আয়ুর্দায় ক্যালকুলেটর (১৫টি টুলস)',
    subheading: 'বৃহৎ পরাশর হোরা শাস্ত্র ও জৈমিনী সূত্রের ওপর ভিত্তি করে ১৫টি খাঁটি বৈদিক গাণিতিক সরঞ্জাম।',
    savePartner: 'সঙ্গীর প্রোফাইল সংরক্ষণ করুন',
    partnerSaved: 'সঙ্গীর বিবরণ সফলভাবে সংরক্ষিত হয়েছে!',
    native: 'জাতক',
    partner: 'সঙ্গী / জীবনসঙ্গী',
    name: 'নাম',
    dob: 'জন্ম তারিখ',
    calc_love: 'প্রেমের সামঞ্জস্য (Love Calculator)',
    calc_love_desc: '৫ম ও ৭ম ভাবের সামঞ্জস্য, শুক্র-মঙ্গল আকর্ষণ ও চন্দ্র রাশি মিল।',
    calc_marriage_timing: 'বিবাহের সময় (Marriage Timing)',
    calc_marriage_timing_desc: '৭ম পতির দশা সক্রিয়তা এবং বৃহস্পতি-শনির দ্বৈত গোচর সঞ্চার।',
    calc_partner_initials: 'জীবনসঙ্গীর নামাক্ষর (Partner Initials)',
    calc_partner_initials_desc: '৭ম ভাব, উপপদ লগ্ন ও নবাংশ ধ্বনি স্পন্দন।',
    calc_soulmate: 'আত্মিক বন্ধন (Soulmate Bond)',
    calc_soulmate_desc: 'রাহু-কেতু অক্ষ এবং আত্মকারক নবাংশ সংযোগ।',
    calc_ayurdaya: 'আয়ুর্দায় গণনা (Ayurdaya Longevity)',
    calc_ayurdaya_desc: 'পিন্ডায়ু, অংশায়ু এবং জৈমিনী ৩-জোড়া আয়ু নির্ধারণ পদ্ধতি।',
    calc_career: 'কর্মজীবন ও পেশা',
    calc_career_desc: 'দশমাংশ D10 বল, দশমেশ স্থিতি এবং অমাত্যকারক যোগ।',
    calc_wealth: 'ধন সম্পত্তি ও কুবের যোগ',
    calc_wealth_desc: 'ইন্দু লগ্ন, ২য় ও ১১শ পতি এবং ধনাঢ্য যোগসমূহ।',
    calc_child: 'সন্তান সুখ (D7 সপ্তাংশ)',
    calc_child_desc: 'সপ্তাংশ D7 বিশ্লেষণ, বৃহস্পতি বল এবং ৫ম ভাব।',
    calc_health: 'স্বাস্থ্য ও ত্রিদোষ',
    calc_health_desc: 'বাত-পিত্ত-কফ প্রকৃতি এবং ষষ্ঠ ও অষ্টম ভাব বিশ্লেষণ।',
    calc_education: 'উচ্চশিক্ষা ও বিদ্যা (D24)',
    calc_education_desc: 'সিদ্ধাংশ D24, ৪র্থ ও ৫ম পতি এবং সরস্বতী যোগ।',
    calc_foreign: 'বিদেশ গমন ও বসবাস',
    calc_foreign_desc: 'নবম ও দ্বাদশ ভাব, চর রাশি এবং রাহু বল।',
    calc_business: 'ব্যবসা ও অংশীদারি',
    calc_business_desc: '৭ম ভাব বাণিজ্য বল, বুধ স্থিতি ও অংশীদারি সামঞ্জস্য।',
    calc_vehicle: 'সম্পত্তি ও যানবাহন (D4)',
    calc_vehicle_desc: '৪র্থ ভাব, চতুর্থাংশ D4, মঙ্গল ও শুক্র কৃপা।',
    calc_gemstone: 'রত্ন সুপারিশ',
    calc_gemstone_desc: 'শুভ যোগকারক গ্রহ অনুসারে উপযুক্ত রত্ন নির্ধারণ।',
  },
};

export function trNav(key: string, lang: SupportedLanguage | string, fallback?: string): string {
  const resolved = NAV_ITEMS_I18N[lang as SupportedLanguage]?.[key];
  if (resolved) return resolved;
  reportMissingTranslation('nav', key, lang);
  return NAV_ITEMS_I18N.en?.[key] ?? fallback ?? key;
}

export function trPortal(key: string, lang: SupportedLanguage | string, fallback?: string): string {
  const resolved = PORTAL_I18N[lang as SupportedLanguage]?.[key];
  if (resolved) return resolved;
  reportMissingTranslation('portal', key, lang);
  return PORTAL_I18N.en?.[key] ?? fallback ?? key;
}

export function trCalc(key: string, lang: SupportedLanguage | string, fallback?: string): string {
  const resolved = CALCULATORS_I18N[lang as SupportedLanguage]?.[key];
  if (resolved) return resolved;
  reportMissingTranslation('calc', key, lang);
  return CALCULATORS_I18N.en?.[key] ?? fallback ?? key;
}
