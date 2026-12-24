import { NINE_GRAHAS, SEVEN_PLANETS, SIGNS } from '../constants';
import { formatEpochMsToLocalIso } from '../time';
import type { BodyPosition, ChartData, NineGrahaId, PlanetId, SevenPlanetId } from '../types';
import { evaluateBhangaAndD9Gate } from './classicalVerificationGate';

export type ClassicalYogaQuality = 'Positive' | 'Negative' | 'Both' | 'Neutral';
export type ClassicalYogaCategory =
  | 'Mahapurusha'
  | 'Chandra'
  | 'Surya'
  | 'Raja'
  | 'Dhana'
  | 'Viparita'
  | 'Nabhasa'
  | 'Arishta'
  | 'Special';

export interface ClassicalYogaDefinition {
  id: number;
  name: string;
  nameHi: string;
  quality: ClassicalYogaQuality;
  category: ClassicalYogaCategory;
  source: string;
  conditionEn: string;
  conditionHi: string;
  resultEn: string;
  resultHi: string;
}

export interface DetectedClassicalYoga {
  id: number;
  name: string;
  nameHi: string;
  category: ClassicalYogaCategory;
  quality: ClassicalYogaQuality;
  strength: 'Supreme' | 'Strong' | 'Moderate' | 'Present';
  planets: string[];
  houses: number[];
  source: string;
  conditionEn: string;
  resultEn: string;
  resultHi: string;
  bhangaStatus?: 'Full' | 'Partial' | 'Bhanga' | 'Neechabhanga';
  bhangaVerificationStatus?: 'verified' | 'participant_gate_only' | 'unverified' | 'unavailable';
  bhangaClassicalSource?: string;
  bhangaRuleEvidence?: string[];
  bhangaVerificationNoteEn?: string;
  bhangaVerificationNoteHi?: string;
  bhangaReasonEn?: string;
  bhangaReasonHi?: string;
  supportingIndications?: string[];
  contradictoryIndications?: string[];
  dashaActivation?: string;
  dashaActivationStatus?: 'active_now' | 'upcoming' | 'historical_only' | 'unavailable';
  dashaPeriods?: Array<{
    level: 'MD' | 'AD' | 'PD';
    lord: string;
    startDate: string;
    endDate: string;
    phase: 'current' | 'future' | 'past';
  }>;
}

export const CLASSICAL_YOGAS_KB: ClassicalYogaDefinition[] = [

  {
    id: 1,
    name: "Gajakesari Yoga",
    nameHi: "गजकेसरी योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 3–4",
    conditionEn: "Jupiter in kendra from Moon",
    conditionHi: "Jupiter in kendra from Moon",
    resultEn: "Gajkesari yog hints that you may have a number of relatives in your life span. In terms of personality, you would be someone who is generous and cares about people in his/her vicinity. You are destined to accomplish development work as a higher authority like a magistrate. This yog ensures you a lasting reputation even long after death.",
    resultHi: "गजकेसरी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 2,
    name: "Sunapha Yoga",
    nameHi: "सुनफा योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 37 (Lunar Yogas)",
    conditionEn: "Any planets, except Sun, in the second house from the Moon.",
    conditionHi: "Any planets, except Sun, in the second house from the Moon.",
    resultEn: "Sunapha Yoga indicates that you will be the proud owner of several properties which will be earned by you through your perseverance and good decisions. You will be extremely rich and have the luxury of living the life of a king. When it comes to your personality, you are intelligent and rarely make bad decisions. Your reputation will be on par with that of a reputed ruler.",
    resultHi: "सुनफा योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 3,
    name: "Anapha Yoga",
    nameHi: "अनफा योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 37 (Lunar Yogas)",
    conditionEn: "Any planets in the twelfth house from the Moon.",
    conditionHi: "Any planets in the twelfth house from the Moon.",
    resultEn: "Anapha Yoga suggests that you will enjoy a healthy life with well-formed and properly functioning organs. In terms of your appearance and physique, you will be majestic. By nature, you are polite and generous due to which, you are highly revered. You also have a good reputation which is bolstered through your self-respect and your astute sense of fashion. However, you will experience renunciation and be noted for your austerity in the twilight of your life.",
    resultHi: "अनफा योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 4,
    name: "Dhurdhua Yoga",
    nameHi: "धुरधुरा योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 37 (Lunar Yogas)",
    conditionEn: "Planets on either side of the Moon.",
    conditionHi: "Planets on either side of the Moon.",
    resultEn: "Dhurdhua Yoga indicates that you will live a life that is filled with generosity and warmth. You will be blessed with a substantial amount of wealth which will allow you to donate or help others when required. In terms of your personality, you will be known for your kindness and charitable nature. You will also acquire fame, power and reputation in your life. Further, your life will be characterized by the conveyances of kindness and wealth.",
    resultHi: "धुरधुरा योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 5,
    name: "Kemadruma Yoga",
    nameHi: "केमद्रुम योग",
    quality: "Negative",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 37 (Lunar Yogas)",
    conditionEn: "No planets on both side of the Moon.",
    conditionHi: "No planets on both side of the Moon.",
    resultEn: "Kemadruma Yoga indicates that you might be an individual who is associated with sorrow and unrighteous deeds. You will likely be considered dirty in a practical sense and people might try to stay away from you in the fear of being scammed or hurt in some way. Your indulgence in unfair deeds will push you towards poverty which will also lead to your dependency on others to make a living. In terms of your personality, you are likely to be considered a rogue and a swindler.",
    resultHi: "केमद्रुम योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 6,
    name: "Chandra Mangala Yoga",
    nameHi: "चंद्र-मंगल योग",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars conjoins the Moon.",
    conditionHi: "Mars conjoins the Moon.",
    resultEn: "Chandra Mangala Yoga indicates that you might be an apathetic person who indulges in unscrupulous works. It is possible that you might sink to a degree where you won’t think twice before using women to your profit. This might even include human trafficking. Your lack of respect for yourself and others will make you violent which makes it likely for you to mistreat your mother. You might even cause trouble to her and your relatives.",
    resultHi: "चंद्र-मंगल योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 7,
    name: "Adhi Yoga",
    nameHi: "अधि योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 37 (Lunar Yogas)",
    conditionEn: "Benefics are situated in sixth, seventh and eighth houses from the Moon.",
    conditionHi: "Benefics are situated in sixth, seventh and eighth houses from the Moon.",
    resultEn: "Adhi Yoga indicates that you are a polite and trustworthy person. People like to be around you due to your uplifting nature. You will prosper in your life and accumulate a considerable amount of wealth. You tend to live a life ornate with luxury and affluence. There will be a lot of happiness in your life and you will enjoy a healthy life as well. When it comes to your enemies, they will have a hard time coming against you as you will come out victorious against them. Your life will also be substantially longer owing to your healthy lifestyle and good overall health.",
    resultHi: "अधि योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 8,
    name: "Chatussagara Yoga",
    nameHi: "चतुःसागर योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All kendras occupied by the planets.",
    conditionHi: "All kendras occupied by the planets.",
    resultEn: "Chatussagara Yoga indicates that you will earn the respect of your peers and everyone around you through your work. Your good reputation will be well-earned and on par with a ruler. Your healthy habits dictate that you will be very healthy and go on to live a long life, while your hard-working nature will bring you prosperity and grace. Your name will and reputation will also travel far and wide. When it comes to your family, you will be blessed with good children.",
    resultHi: "चतुःसागर योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 9,
    name: "Vasumathi Yoga",
    nameHi: "वसुमती योग",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Benefics occupy the upachayas 3, 6, 10, or 11 either from the ascendant or from the Moon.",
    conditionHi: "Benefics occupy the upachayas 3, 6, 10, or 11 either from the ascendant or from the Moon.",
    resultEn: "Vasumathi Yoga hints at your hard-working nature. Your diligence and knack for doing what is important to you will turn you into someone who is revered by society. Your perseverance will also bring you wealth and prosperity, along with the freedom of lavish expenditure and independence in life. Your wealth will also allow you to help others when they need you most which might give you a purpose in your life.",
    resultHi: "वसुमती योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 10,
    name: "Rajalakshana Yoga",
    nameHi: "राजलक्षण योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter, Venus, Mercury and the Moon should be in Lagna or placed in kendra.",
    conditionHi: "Jupiter, Venus, Mercury and the Moon should be in Lagna or placed in kendra.",
    resultEn: "Rajalakshana Yoga suggests that you will be an individual of great stature who has terrific qualities ingrained in him/her. You will be revered by your peers and your seniors as well. You will not only be endowed with a good personality but also a good physique. When it comes to your appearance, you will be extremely attractive. You will also carry yourself with great respect for yourself and others and you will be deemed as someone with a high personage.",
    resultHi: "राजलक्षण योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 11,
    name: "Vanchana Chora Bheethi Yoga",
    nameHi: "वंचना चोर भीति योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lagna is occupied by a malefic with Gulika in a trine: or Gulika is associated with the lords of Kendras and Thrikonas; or the lord of Lagna is combined with Rahu, Saturn or Ketu.",
    conditionHi: "The Lagna is occupied by a malefic with Gulika in a trine: or Gulika is associated with the lords of Kendras and Thrikonas; or the lord of Lagna is combined with Rahu, Saturn or Ketu.",
    resultEn: "Vanchana Chora Bheethi Yoga points at an individual who is unusually suspicious. Your actions and personality will bring suspicions towards you which can make your life extremely difficult. The constant fear of being judged will make you extremely untrusting and phobic. You will find it difficult to mingle with people as well as you are afraid of being cheated, swindled or robbed. To add insult to your injury, you are also likely to experience huge material losses from unexpected channels.",
    resultHi: "वंचना चोर भीति योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 12,
    name: "Sakata Yoga",
    nameHi: "शकट योग",
    quality: "Negative",
    category: "Chandra",
    source: "Brihat Jataka Ch. 13 / Saravali Ch. 34",
    conditionEn: "Moon in 12th, 6th or 8th house from Jupiter.",
    conditionHi: "Moon in 12th, 6th or 8th house from Jupiter.",
    resultEn: "Sakata Yoga indicates that once you lose your fortune and then you tend to retrieve it. In the matter of identity, you are ordinary and insignificant. Furthermore, you will be suffering from lot of things such as poverty, privation and misery. Also, you are more likely to be pretty stubborn and your relatives mostly hate you.",
    resultHi: "शकट योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 13,
    name: "Amala Yoga",
    nameHi: "अमला योग",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Parashara Hora Shastra, Ch. 36 (Many Other Yogas)",
    conditionEn: "10th from Moon or Lagna should be occupied by any benefic planet",
    conditionHi: "10th from Moon or Lagna should be occupied by any benefic planet",
    resultEn: "The person possessing Amala Yoga indicates that they will be achieving lasting fame and reputation. They are believed to have a spotless character.  Also, apart from all these things, they will be leading a prosperous and healthy life.",
    resultHi: "अमला योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 14,
    name: "Parvata Yoga",
    nameHi: "पर्वत योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "6th or 8th houses should be either unoccupied or occupied by benefic planets.",
    conditionHi: "6th or 8th houses should be either unoccupied or occupied by benefic planets.",
    resultEn: "The Parvata Yoga in a person specifies many diverse characteristics. Some of the main characteristics of the person are wealthy, prosperous, charitable, humorous and the head of town or village. These are the qualities of a leader. Also, they will be extremely passionate.",
    resultHi: "पर्वत योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 15,
    name: "Kahala Yoga",
    nameHi: "काहल योग",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lords of fourth and ninth houses in Kendras from each other.",
    conditionHi: "Lords of fourth and ninth houses in Kendras from each other.",
    resultEn: "If you have Kahala Yoga, there are most chances that you are stubborn all the time. Talking about your inner individuality, you are mostly not well informed yet are very daring. Also, you are most likely to be the leader or head of a small army and number of villages.",
    resultHi: "काहल योग जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 16,
    name: "Vesi Yoga",
    nameHi: "वेसी योग",
    quality: "Positive",
    category: "Surya",
    source: "Brihat Parashara Hora Shastra, Ch. 38 (Solar Yogas)",
    conditionEn: "Planets other than Moon occupy 2nd position from Sun.",
    conditionHi: "Planets other than Moon occupy 2nd position from Sun.",
    resultEn: "The Vesi Yoga points out at some interesting features in a person. You tend to be extremely fortunate as things always fall in your lap easily and are not liable to any misfortunes. Further, you are known to be very happy and also, try to make everyone around you happy. Considering your personality, you tend to be virtuous and ethical. This means that you don't encourage disbelieving and are true to your morals. Over your life span, you will be exceptionally famous and aristocratic.",
    resultHi: "वेसी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 17,
    name: "Vasi Yoga",
    nameHi: "वासी योग",
    quality: "Positive",
    category: "Surya",
    source: "Brihat Parashara Hora Shastra, Ch. 38 (Solar Yogas)",
    conditionEn: "Planets other than Moon occupy 12th position from Sun.",
    conditionHi: "Planets other than Moon occupy 12th position from Sun.",
    resultEn: "The Vasi Yoga is pretty similar to the Vesi Yoga. If you have Vasi Yoga, there will be tons of happiness and pleasure in your life. You are not someone who will get upset over small things and sometimes over big things too. You will be prosperous throughout your life. No matter what happens, you will always tend to be flourishing. Considering your special traits, you are very much liberal and you can almost tolerate everything that comes across you. Lastly, you are the favorite of all the ruling classes.",
    resultHi: "वासी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 18,
    name: "Obhayachari Yoga",
    nameHi: "उभयचारी योग",
    quality: "Positive",
    category: "Surya",
    source: "Brihat Parashara Hora Shastra, Ch. 38 (Solar Yogas)",
    conditionEn: "Planets other than Moon are on either side of the Sun.",
    conditionHi: "Planets other than Moon are on either side of the Sun.",
    resultEn: "The person having the Obhayachari Yoga will be an eloquent speaker. You will have an awe-inspiring talent in speech and everyone listening to you will agree to whatever you say. You will have well-proportioned limbs which allow you to have full-fledged extremities. You tend to be delighted by everything around you, even if it any smallest thing. Everyone who knows you and even meets you for the first time is impressed by you. In conclusion, you will be exceptionally wealthy and famous.",
    resultHi: "उभयचारी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 19,
    name: "Hamsa Yoga",
    nameHi: "हंस महापुरुष योग",
    quality: "Positive",
    category: "Mahapurusha",
    source: "Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37",
    conditionEn: "Jupiter occupies a Kendra of his own house or exaltation sign.",
    conditionHi: "Jupiter occupies a Kendra of his own house or exaltation sign.",
    resultEn: "The person having the Hamsa Yoga denotes that they will be having a lot of fascinating physical attributes. Your legs will be indicating four different styles such as the conch, lotus, fish and ankusa. You will be having a handsome body. As mentioned earlier, you will be slightly more attractive than the rest of the people. Everyone around you will absolutely love you and your personality. Your morals will be strictly ethical and decent. Also, your mind will be pure and you are quite innocent when compared to others.",
    resultHi: "हंस महापुरुष योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 20,
    name: "Malavya Yoga",
    nameHi: "मालव्य महापुरुष योग",
    quality: "Positive",
    category: "Mahapurusha",
    source: "Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37",
    conditionEn: "Venus occupies a quadrant of his own house or exaltation sign.",
    conditionHi: "Venus occupies a quadrant of his own house or exaltation sign.",
    resultEn: "The Malavya Yoga points out at your dignified version of life and happiness. Your body would be a well-maintained and have a proportioned physique. Your mind is very strong and you do not get easily distracted if you are determined to concentrate at something. You will have a simple yet elegant life who will be extremely wealthy along with a wife and children. Your organs will be favored by sterility and purity. Your life morals are very much renowned and you are well developed.",
    resultHi: "मालव्य महापुरुष योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 21,
    name: "Sasa Yoga",
    nameHi: "शश महापुरुष योग",
    quality: "Both",
    category: "Mahapurusha",
    source: "Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37",
    conditionEn: "Saturn occupies a Kendra of his own house or exaltation sign.",
    conditionHi: "Saturn occupies a Kendra of his own house or exaltation sign.",
    resultEn: "The Sasa Yoga indicates absolute superiority over others. If you are born with the Sasa Yoga, you will have a strict command over your servant. Yet, you will have a questionable character and people might frown upon that. You are most likely to rule over a village or a town. Or you can even be a King. But you will be the sort of King who desires and fancies for other's wealth and money. You have an extreme temperament which leads you to rage upon the first person you see.",
    resultHi: "शश महापुरुष योग जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 22,
    name: "Ruchaka Yoga",
    nameHi: "रुचक महापुरुष योग",
    quality: "Positive",
    category: "Mahapurusha",
    source: "Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37",
    conditionEn: "Mars exalted in a Kendra or occupy a Kendra of his own sign.",
    conditionHi: "Mars exalted in a Kendra or occupy a Kendra of his own sign.",
    resultEn: "The Ruchaka Yoga overpowers many majestic and distinguished characteristics. You will have a very strong physique, just like a great leader. You will be very much famous over a long period of time. You also tend to be naturally fluent with some ancient lores. Regardless of whether or not you are a King, you make sure to attempt to conform to all the traditions and customs. You will have a ruddy complexion matched with an excellent physique, and charitable disposition. You will be gaining loads of wealth and will have a long and healthy life.",
    resultHi: "रुचक महापुरुष योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 23,
    name: "Bhadra Yoga",
    nameHi: "भद्र महापुरुष योग",
    quality: "Positive",
    category: "Mahapurusha",
    source: "Brihat Parashara Hora Shastra, Ch. 75 (Pancha Mahapurusha); Saravali, Ch. 37",
    conditionEn: "Disposition of Mercury in a Kendra which is identical to the native's own exaltation sign.",
    conditionHi: "Disposition of Mercury in a Kendra which is identical to the native's own exaltation sign.",
    resultEn: "Bhadra Yoga indicates that the native will have a strong physique. In terms of your appearance, your face will have the intricacies of a lion which will make you appear strong as well. You will have a well-developed chest along with well-proportioned limbs. When it comes to your personality, you are reserved and mostly taciturn. However, you are extremely helpful to your relatives. Further, you will also live a long life.",
    resultHi: "भद्र महापुरुष योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 24,
    name: "Budha-Aditya Yoga",
    nameHi: "बुधादित्य योग",
    quality: "Positive",
    category: "Surya",
    source: "Brihat Jataka Ch. 14 / Saravali Ch. 33",
    conditionEn: "Mercury combines with the Sun.",
    conditionHi: "Mercury combines with the Sun.",
    resultEn: "Budha-Aditya Yoga suggests that you will be highly intelligent. You will persevere to hone your skills and you will have an extremely good reputation for your skilful work. You will also have a healthy notion of yourself and have self-respect. Your peers and the people around you revere you. When it comes to your lifestyle, you will be surrounded by all the comforts you can imagine. Your life will be comfortable for the most part and you will experience happiness throughout your life.",
    resultHi: "बुधादित्य योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 25,
    name: "Mahabhagya Yoga",
    nameHi: "Mahabhagya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "For a man, birth is during the day and the Sun, Moon, and Lagna are in odd signs. For a woman, birth is during the night and the Sun, Moon, and Lagna are in even signs.",
    conditionHi: "For a man, birth is during the day and the Sun, Moon, and Lagna are in odd signs. For a woman, birth is during the night and the Sun, Moon, and Lagna are in even signs.",
    resultEn: "For a male, Mahabhagya Yoga indicates that you will have a strong and good character. You will bring happiness to your family and the people around you. Your ideologies will be liberal and you will be extremely generous by nature. You will also be famous and live the life of a ruler or someone on par with a king. You will go on to live a long life. For a female, Mahabhagya Yoga indicates that you will be blessed with wealth and children who will live long. You will also carry yourself with respect and have good etiquette.",
    resultHi: "Mahabhagya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 26,
    name: "Pushkala Yoga",
    nameHi: "Pushkala Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the sign which is occupied by the Moon (associated with the Lord of Lagna) is in a Kendra or in the house of an intimate friend aspecting Lagna. At the same time, the Lagna is occupied by a powerful planet.",
    conditionHi: "The Lord of the sign which is occupied by the Moon (associated with the Lord of Lagna) is in a Kendra or in the house of an intimate friend aspecting Lagna. At the same time, the Lagna is occupied by a powerful planet.",
    resultEn: "Pushkala Yoga indicates that you will be extremely wealthy. You will likely have great skills when it comes to your speech. You can sweet-talk your way out of various difficult situations and might also be skilled enough to motivate and manipulate people. Your good nature will take you to great heights and bring you fame and honour. You might even be revered by the King or someone equivalent. This naturally means that you will have the respect of many Lords as well.",
    resultHi: "Pushkala Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 27,
    name: "Lakshmi Yoga",
    nameHi: "लक्ष्मी योग",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of Lagna is powerful and the Lord of the ninth occupies its own or exaltation sign identical with a Kendra or Thrikona.",
    conditionHi: "Lord of Lagna is powerful and the Lord of the ninth occupies its own or exaltation sign identical with a Kendra or Thrikona.",
    resultEn: "Lakshmi Yoga indicates that you will be the owner of tremendous wealth and fortune. You are a learned person and you are incredibly noble by nature. You are known for your integrity which you take very seriously. This builds quite a reputation around you. In terms of your appearance, you are alluring. You make a good leader and will be able to rule over people and make a positive impact. You will enjoy all the pleasures and comforts of life as well.",
    resultHi: "लक्ष्मी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 28,
    name: "Gauri Yoga",
    nameHi: "गौरी योग",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Navamsa, occupied by the Lord of the tenth, joins the tenth house in exaltation and combines with the Lord of Lagna.",
    conditionHi: "The Lord of the Navamsa, occupied by the Lord of the tenth, joins the tenth house in exaltation and combines with the Lord of Lagna.",
    resultEn: "Gauri Yoga indicates that you are a respectable person who belongs to a reputed family. Your family, and by extension you, own several lands and properties. Your wealth, however, does not taint your character and you are quite charitable by nature. You also perform religious rites and believe in God. When it comes to your family, you will be blessed with sons who will carry your reputation as children with good character. Your nature will bring praise from everyone in your community and beyond.",
    resultHi: "गौरी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 29,
    name: "Bharathi Yoga",
    nameHi: "Bharathi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Navamsa, occupied by the Lords of the second, fifth and eleventh, is exalted and combined with the ninth Lord.",
    conditionHi: "The Lord of the Navamsa, occupied by the Lords of the second, fifth and eleventh, is exalted and combined with the ninth Lord.",
    resultEn: "Bharathi Yoga indicates that you have fame and a reputation throughout the world. You are a reputed scholar which might be the root of your fame. You are quite fond of the arts such as music and romance. When it comes to your personality, you are quite romantic as well. You are also attractive in terms of your appearance. You have a religious inclination in which you have a lot of faith. You might also have eyes that are bewitching.",
    resultHi: "Bharathi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 30,
    name: "Chapa Yoga",
    nameHi: "चाप योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Ascendant Lord is exalted and the fourth and tenth Lords have interchanged houses.",
    conditionHi: "The Ascendant Lord is exalted and the fourth and tenth Lords have interchanged houses.",
    resultEn: "Chapa Yoga indicates that you will be incredibly wealthy and powerful. You will enjoy influence in a King’s Council where your presence will be highly coveted. You have a gracious aura around you. Your influence and wealth will bring you tremendous strength. You might also have great physical strength. Further you might be responsible for the work related to the exchequer, or you might be the controller of the treasury.",
    resultHi: "चाप योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 31,
    name: "Sreenatha yoga",
    nameHi: "Sreenatha yoga (वैदिक योग)",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The exalted Lord of the seventh occupies the tenth house and the Lord of the tenth is with the Lord of the ninth.",
    conditionHi: "The exalted Lord of the seventh occupies the tenth house and the Lord of the tenth is with the Lord of the ninth.",
    resultEn: "Sreenatha Yoga indicates that you are graced with the insignia of Vishnu in your body which makes you quite mystifying and fascinating. The insignia might have the conch or the wheel, etc., quite distinctly. When it comes to your personality, you will have a godly aura around you. When you talk to people, you tend to be quite agreeable which makes you likeable by many. You are also blessed with a good spouse with whom you will have loving children.",
    resultHi: "Sreenatha yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 32,
    name: "Lagna Malika",
    nameHi: "Lagna Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the seven planets occupy the seven houses continuously which are reckoned from Lagna or any particular Bhava.",
    conditionHi: "All the seven planets occupy the seven houses continuously which are reckoned from Lagna or any particular Bhava.",
    resultEn: "Lagna Malika indicates that you have the graciousness and impression of a King. Not only is your presence kingly, but your lifestyle is kingly as well. It is not unlikely for you to even be an actual King. Even if you are not a King, you will be similar to a ruler or a commander. You will enjoy immense power and influence among people. You are also incredibly wealthy which further increases your influence and power.",
    resultHi: "Lagna Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 33,
    name: "Dhana Malika",
    nameHi: "Dhana Malika (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Dhana Malika is a powerful Yoga that consists of unique characteristics in a person. If you have the Dhana Malika Yoga, you will be wealthy throughout your life. You won't be facing any kind of issues with wealth. You take your duties very seriously. Duties are very salient to you and you don't let anyone ruin it for you. You find your purpose with determination and trust and you don't leave it until and unless you accomplish it. Also, you tend to be unsympathetic towards everything.",
    resultHi: "Dhana Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 34,
    name: "Vikrama Malika",
    nameHi: "Vikrama Malika (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Vikrama Malika indicates that you have all the qualities of a great ruler. You can rule any village, town of even any bigger provision because you know how to do it. You have seen a lot of wealth since you were young and you will always be rich no matter what happens. You also will be pretty sickly and feeble. Due to this, you always might need attention. You are always surrounded by brave men.",
    resultHi: "Vikrama Malika (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 35,
    name: "Sukha Malika",
    nameHi: "Sukha Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Sukha Malika Yoga in a person indicates a charitable nature. You tend to be benevolent when it comes to rescuing people in need. You don't think of anything when you are determined to do a charity. You tend to be efficiently wealthy. All your forefathers were wealthy and you will too be wealthy just like them.",
    resultHi: "Sukha Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 36,
    name: "Putra Malika",
    nameHi: "Putra Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Putra Malika points at extreme religiosity of a person. If you have the Putra Malika, then you believe a lot in your particular religion. When you think about religions, you are extremely devoted towards it. You are also believed to be famous through your entire life. Whatsoever you do, you will gain tons of recognition and almost everyone will be knowing you.",
    resultHi: "Putra Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 37,
    name: "Satru Malika",
    nameHi: "Satru Malika (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Satru Malika is rather not much efficient and perfect. You tend to be overly greedy everywhere. You always want more of everything and are never satisfied of what you already have. You will not be entirely poor but there will be high chances that you have financial crises every now and then.",
    resultHi: "Satru Malika (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 38,
    name: "Kalatra Malika",
    nameHi: "Kalatra Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Kalatra Malika is quite powerful and substantial. You will be extremely influential for lots of people of out there. Basically, you will be someone upon who everyone looks because you are inspiring. You are also coveted by women mostly. Nevertheless, women find you very intimidating yet they crave for you. You are the hearty desire for many women out there.",
    resultHi: "Kalatra Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 39,
    name: "Randhra Malika",
    nameHi: "Randhra Malika (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Randhra Malika somewhat indicates poverty and economic crisis. You will see yourself always struggling for money and you will find yourself going through a financial crisis most of the time. The people who are superior to you will always be hen pecking you and mostly, you would do nothing there but just tolerate everything.",
    resultHi: "Randhra Malika (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 40,
    name: "Bhagya Malika",
    nameHi: "Bhagya Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Bhagya Malika brings happiness in your life. You will be extremely religious and always tend to follow it without any sort of distractions. You will always tend to well-to-do in your life. You will have a growing job with a happy and healthy family. Your brain and physicality tends to be overpowering everyone because you are mightier than the rest of them. Considering your personality, you have a good heart and you are polite enough for anyone.",
    resultHi: "Bhagya Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 41,
    name: "Karma Malika",
    nameHi: "Karma Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Karma Malika points out respects in your life. People who have known you for a very long time and many people who will know you will always respect you and your decisions without any arguments. This is also partly because you stand up for your morals and ethics. Your virtuosity plays an important role in how people see you. For you, your morals should be right and everything will be alright then.",
    resultHi: "Karma Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 42,
    name: "Labha Malika",
    nameHi: "Labha Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Labha Malika indicates the skills and beauty of determined women. You are extremely inclined towards completing the skills and productivity is you priority in most of the cases. For you, procrastination does not exist. In terms of physical persona, you are a beautiful, witty and attractive woman. You tend to be a natural beauty without any doubt.  You appear as a different lady but in a beautiful and graceful kind of way.",
    resultHi: "Labha Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 43,
    name: "Vraya Malika",
    nameHi: "Vraya Malika (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    conditionHi: "All seven planets occupy seven houses continuously reckoned from Lagna or any particular Bhava.",
    resultEn: "The Vraya Malika portrays honour throughout your entire life. Your integrity and honour is something that people absolutely love about you. You always tend to make your own rules and are never overpowered by anyone's decisions. You have a great aura which lets people to gather around you and talk to you. You are very liberal according to many people. They love to respect you and your decisions because they know you will be doing the right thing.",
    resultHi: "Vraya Malika (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 44,
    name: "Sankha Yoga",
    nameHi: "शंख योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lords of 5th and 6th house in mutual Kendras and lord of Lagna is powerful.",
    conditionHi: "Lords of 5th and 6th house in mutual Kendras and lord of Lagna is powerful.",
    resultEn: "The Sankha Yoga indicates lots of positivity and zeal in the person. You absolutely love happiness and are also fond of all the pleasures that you gain in your daily life. You tend to be pretty humanitarian and sense anything wrong with anyone. Talking about your life, you are blessed with an amazing wife, children and lands. Just these things are enough to satisfy you and you are not greedy. You are ethically inclined towards righteousness and you believe in always doing good deeds. You are also educated in sciences and are expected to have a good old age life too.",
    resultHi: "शंख योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 45,
    name: "Bheri Yoga",
    nameHi: "भेरी योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Venus and Jupiter in mutual Kendras and the lord of 9th is powerfully disposed.",
    conditionHi: "Venus and Jupiter in mutual Kendras and the lord of 9th is powerfully disposed.",
    resultEn: "The Bheri Yoga specifies that you will be leading a very long and healthy life unlike most people. You would not be having any type of diseases in your body, not even the smallest one. You have genuine qualities of a successful ruler or leader. Talking about financial matters, there are various sources through which you are earning your income. You have an amazing family with a wife and children and you are very happy with them. You are believed to have an exalted soul and you should always trust your instincts.",
    resultHi: "भेरी योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 46,
    name: "Mridanga Yoga",
    nameHi: "मृदंग योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the Navamasa occupied by an exalted planet positioned in a trine or quadrant identical with friendly or exalted sign, and the lord of Lagna is strongly disposed.",
    conditionHi: "Lord of the Navamasa occupied by an exalted planet positioned in a trine or quadrant identical with friendly or exalted sign, and the lord of Lagna is strongly disposed.",
    resultEn: "The Mridanga Yoga in your chart indicates quite charismatic features. You will be much respected by the rulers. Considering your social appearance, you will be very famous all your life due to some or the other reason. Also, you are most likely to be the attractive one, unlike most of the people. Lastly, people will be extremely influenced by you. This is because you have an authoritative and leading aura.",
    resultHi: "मृदंग योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 47,
    name: "Parijatha Yoga",
    nameHi: "Parijatha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the sign in which the lord of the house occupied by the Ascendant lord, or the lord of Navamasa occupied by the lord of Rasi in which the Ascendant lord is positioned joins a quadrant, a trine or his own exaltation signs.",
    conditionHi: "Lord of the sign in which the lord of the house occupied by the Ascendant lord, or the lord of Navamasa occupied by the lord of Rasi in which the Ascendant lord is positioned joins a quadrant, a trine or his own exaltation signs.",
    resultEn: "The Parijatha Yoga in your chart indicates that you will have a king-like life. Your happiness will be at par when you will be in your middle age and old age. You will be gaining the recognition like that of a King. You will be much respected and people will always trust in you no matter what happens. Speaking about your inner individuality, you tend to be fond of wars and action. Further, people will know you for your work and generosity.  When it comes to your customs and traditions, you like to follow them to your best too.",
    resultHi: "Parijatha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 48,
    name: "Gaja Yoga",
    nameHi: "Gaja Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the 9th from the 11th occupies the 11th in conjunction with the Moon and aspected by the lord of the 11th.",
    conditionHi: "Lord of the 9th from the 11th occupies the 11th in conjunction with the Moon and aspected by the lord of the 11th.",
    resultEn: "The Gaja Yoga demonstrates that your life somewhat revolves around animals. It is to be believed that you will command over animals such as cattle, elephants and horses. You will be dominating them as if you are their leader. Furthermore, you will entirely happy in your life. There will be very less times when you actually will be sad. Wealth will always stay with you and you will not be facing any kinds of financial crisis throughout your life.",
    resultHi: "Gaja Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 49,
    name: "Kalanidhi Yoga",
    nameHi: "कलानिधि योग",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter joins by Mercury and Venus either in the 2nd or the 5th house; Jupiter occupies the 2nd or 5th identical with the swakshetra of Mercury or Venus.",
    conditionHi: "Jupiter joins by Mercury and Venus either in the 2nd or the 5th house; Jupiter occupies the 2nd or 5th identical with the swakshetra of Mercury or Venus.",
    resultEn: "The Kalanidhi Yoga in your chart shows that whatever you will pursue, it will be surely through your passion. You are passionate about everything you do. Your nature is liked by everyone because you have a pure heart and soul. Even the King and higher authorities will respect you and your decisions. You will be commanding over different types of conveyances. You will stay immune from all the diseases and you will also have command over aristocratic paraphernalia.",
    resultHi: "कलानिधि योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 50,
    name: "Amsavatara Yoga",
    nameHi: "Amsavatara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Venus and Jupiter in Kendras, the Lagna falls in a movable sign and Saturn must be exalted in a Kendra.",
    conditionHi: "Venus and Jupiter in Kendras, the Lagna falls in a movable sign and Saturn must be exalted in a Kendra.",
    resultEn: "The Amsavatara Yoga demonstrates that you have an unsullied name and fame. No one will ever point out a finger towards you regarding your fame. You will be well learned versatile. You are also very fond of the sexual pleasures and masochism. You like your passions to be fulfilled as long as they are under a specific control. You also consider yourself to be an authority in philosophy and its details. Eventually, you start to believe you are equal to King or a ruler.",
    resultHi: "Amsavatara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 51,
    name: "Harihara Brahma Yoga",
    nameHi: "Harihara Brahma Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Benefics are in the 8th or 12th house from the 2nd lord; or the Jupiter, the Moon and Mercury are in the 4th, 9th and 8th from the 7th lord, or the Sun, Venus and Mars are in the 4th, 10th and 11th from the lord of Lagna.",
    conditionHi: "Benefics are in the 8th or 12th house from the 2nd lord; or the Jupiter, the Moon and Mercury are in the 4th, 9th and 8th from the 7th lord, or the Sun, Venus and Mars are in the 4th, 10th and 11th from the lord of Lagna.",
    resultEn: "The person who is born in the Harihara Brahma Yoga is considered to be very lucky and blessed. You will be well-versed with the eminent Vedas. Being such a person, you consider honesty to be your motto. Your life will be full of various kinds of pleasures, including sexual pleasures. You have an influential speech which makes sure that it impresses everyone. Also, you tend to conquer your enemies and their negative energy. You love being helpful to other people and engaging in virtuous deeds.",
    resultHi: "Harihara Brahma Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 52,
    name: "Kusuma Yoga",
    nameHi: "कुसुम योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is in Lagna, the Moon in the 7th and the Sun in the 8th from the Moon.",
    conditionHi: "Jupiter is in Lagna, the Moon in the 7th and the Sun in the 8th from the Moon.",
    resultEn: "The Kusuma Yoga point towards some dignified version of yourself. There are very high chances that you are a King or even attain a position equal to that of the King. You tend to be the prime protector of kith and kin. In terms of being a particular ruler, further you are inclined towards finding a new town or a village and become the headman of that place. Lastly, you have an impeccable reputation. Since the very beginning, you have an unsullied name and in the future it will remain the same.",
    resultHi: "कुसुम योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 53,
    name: "Matsya Yoga",
    nameHi: "मत्स्य योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lagna and the 9th are joined by malefics the 5th by both malefics and benefics and the 4th and 8th by malefics.",
    conditionHi: "Lagna and the 9th are joined by malefics the 5th by both malefics and benefics and the 4th and 8th by malefics.",
    resultEn: "The Matsya Yoga hints towards love and its details. You will definitely be one of the people who are an ocean of love. You love \"love\" and it is a definite priority for you. Accordingly, you love to read a lot too. You have a really pure heart and soul. Basically, you have a good nature which many people appreciate. Your character is strong and powerful along with religiosity in your nature. You gained a lot of fame throughout your life and will continue to do so until your last breath.",
    resultHi: "मत्स्य योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 54,
    name: "Kurma Yoga",
    nameHi: "कूर्म योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Benefics occupy the 5th, 6th and 7th and join their exaltation, own or friendly Navamasas; or benefics occupy the 1st, 3rd and 11th identical with their exaltation, own or friendly signs",
    conditionHi: "Benefics occupy the 5th, 6th and 7th and join their exaltation, own or friendly Navamasas; or benefics occupy the 1st, 3rd and 11th identical with their exaltation, own or friendly signs",
    resultEn: "The Kurma Yoga in your chart hints about how famous you will be not just nationally, but internationally too. Your enjoyments matters a lot to you and they are like royalties. Talking about your inner personality, you are very righteous and you believe ethics are an essential part. Further, you are brave enough and courageous to take a stand for yourself or anyone else. Happiness prioritizes in your life and you don't let anything ruin that for you. You also tend to be the leader of men and your temperament is mild unlike others.",
    resultHi: "कूर्म योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 55,
    name: "Devendra Yoga",
    nameHi: "Devendra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lagna is a fixed sign and the lords of the Lagna and the eleventh interchange their houses and the lord of the 2nd is in the 10th and vice versa.",
    conditionHi: "Lagna is a fixed sign and the lords of the Lagna and the eleventh interchange their houses and the lord of the 2nd is in the 10th and vice versa.",
    resultEn: "The Devendra Yoga in your chart demonstrates that you will have a very handsome appearance. In terms of your nature and audacity, you are quite romantic and you love showing your beloved partner what love actually is. Your reputation too, is unsullied unlike most of the people out there. Furthermore, you are a great builder of fortifications and a commander of armies. In conclusion, you have really long and healthy longevity.",
    resultHi: "Devendra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 56,
    name: "Makuta Yoga",
    nameHi: "Makuta Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is in the 9th from the 9th lord, a benefic is in the 9th from Jupiter and Saturn is in the 10th.",
    conditionHi: "Jupiter is in the 9th from the 9th lord, a benefic is in the 9th from Jupiter and Saturn is in the 10th.",
    resultEn: "The Makuta Yoga portrays a different kind of personality and individuality. According to this Yoga, you will be on a level like a King or even a head of thr forest tribes or similar posts. Your aura is pretty powerful and substantial. Although you might be somewhat evil-minded and some of your thoughts are morally wrong. Considering your physical attributes and personality, you are quite successful when talking about sports.",
    resultHi: "Makuta Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 57,
    name: "Chandika Yoga",
    nameHi: "Chandika Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the Navamasa occupied by the lord of the 6th and the lord of the Navamasa occupied by the lord of the 9th combine with the Sun and the Lagna being a fixed sign is aspected by the lord of the 6th.",
    conditionHi: "Lord of the Navamasa occupied by the lord of the 6th and the lord of the Navamasa occupied by the lord of the 9th combine with the Sun and the Lagna being a fixed sign is aspected by the lord of the 6th.",
    resultEn: "The Chandika Yoga indicates that you have an aggressive approach and attitude towards the life and people. You like charity and are pretty charitable. You have seen lots of wealth in your life and will continue to earn it more and more. Your position of work is equal to a minister or atleast on a similar level to him. Further, you will be always leading a happy life and you will try to keep everyone around you very happy. Lastly, you tend to gain fame over a long period of time.",
    resultHi: "Chandika Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 58,
    name: "Jaya Yoga",
    nameHi: "Jaya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 6th is debilitated and the lord of the 10th is deeply exalted.",
    conditionHi: "The lord of the 6th is debilitated and the lord of the 10th is deeply exalted.",
    resultEn: "The Jaya Yoga specifies that the native will be happy throughout his/her entire life. You don't get upset more often and always try to make everyone happy too. You also tend to be successful as well as victorious over your enemies. Talking about your individuality, you are always successful and fortunate over all your ventures. Lastly, your life will be always long, healthy and happy. You wouldn't be facing any kinds of problems in your life.",
    resultHi: "Jaya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 59,
    name: "Vidyut Yoga",
    nameHi: "विद्युत योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 11th lord is in deep exaltation and joins Venus in a Kendra from the lord of Lagna.",
    conditionHi: "The 11th lord is in deep exaltation and joins Venus in a Kendra from the lord of Lagna.",
    resultEn: "The Vidyut Yoga in your chart hints about a charitable nature of a person. You are a person who loves different kinds of pleasures and you seem to enjoy all of them to your best. Speaking of wealth, you have a lit of wealth with you. Further, you are more of a controller or treasurer of that wealth. You consider yourself equal to a King or at least similar level. You also have the traits like that of a King because your characteristics portray such knowledge.",
    resultHi: "विद्युत योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 60,
    name: "Gandharva Yoga",
    nameHi: "गन्धर्व योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 10th lord is in the Kama Thrikona, the lord of Lagna and Jupiter are in association, the Sun being strong is exalted and the Moon occupies the 9th.",
    conditionHi: "The 10th lord is in the Kama Thrikona, the lord of Lagna and Jupiter are in association, the Sun being strong is exalted and the Moon occupies the 9th.",
    resultEn: "Gandharva Yoga is traditionally associated with artistic ability, performance, refinement and appreciation of music or the fine arts. Its expression is strengthened by supportive Venus, Mercury and the relevant houses, with disciplined practice turning talent into visible accomplishment.",
    resultHi: "गन्धर्व योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 61,
    name: "Siva Yoga",
    nameHi: "Siva Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 5th is in the 9th, the lord of the 9th is in the 10th, and the lord of the 10th is in the 5th.",
    conditionHi: "The lord of the 5th is in the 9th, the lord of the 9th is in the 10th, and the lord of the 10th is in the 5th.",
    resultEn: "The Siva Yoga in your chart hints that you are related to a trading business. You have the qualities like a professional trader and you further are believed to be a conqueror as well as the commander of armies. You are most likely to lead the group with your statistics and knowledge. You have great wisdom and experience about various aspects of life and love. People tend to believe you because of your wisdom and you will be surely leading a virtuous life ahead.",
    resultHi: "Siva Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 62,
    name: "Vishnu Yoga",
    nameHi: "Vishnu Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the Navamasa in which the 9th lord is placed, and the 10th lord joins the 2nd house in conjunction with the 9th lord.",
    conditionHi: "The lord of the Navamasa in which the 9th lord is placed, and the 10th lord joins the 2nd house in conjunction with the 9th lord.",
    resultEn: "The Vishnu Yoga in your chart expresses that you will definitely lead an enjoyable and delightful life. Speaking of your life, you will be acquiring fortunes from diverse countries and their people too. Your earning speak for you because you will be earning lakhs in your life, which is pretty good. Your speech is an attractive trait of you because you are well-versed in discussions and quite witty too. Furthermore, you believe your heart and soul in Vishnu. Lastly, you will lead a healthy life without any diseases and you will also be praised by rulers.",
    resultHi: "Vishnu Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 63,
    name: "Brahma Yoga",
    nameHi: "ब्रह्म योग",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter and Venus are in Kendras respectively from the lords of the 9th and 11th, and Mercury is in a similar position from the lord of either Lagna or the 10th.",
    conditionHi: "Jupiter and Venus are in Kendras respectively from the lords of the 9th and 11th, and Mercury is in a similar position from the lord of either Lagna or the 10th.",
    resultEn: "The Brahma Yoga indicates that there will be ample amount of luxuries in your life. You will not be facing any type of major issues in your life and will always have luxurious living. Brahmins also tend to respect you enough, the same with many learned men too. Additionally, your education will be extremely influential and you will be a learned person. Your life will be long and healthy and you are more of a charitable person. You are always inclined towards helping others and doing good deeds always.",
    resultHi: "ब्रह्म योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 64,
    name: "Indra Yoga",
    nameHi: "Indra Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lords of the 5th and the 11th interchange their houses and the Moon is in the 5th.",
    conditionHi: "The lords of the 5th and the 11th interchange their houses and the Moon is in the 5th.",
    resultEn: "Indra Yoga is traditionally associated with authority, initiative, recognition and access to resources. The quality of its results depends on the strength and dignity of the participating planets, house ownership and benefic support; leadership and responsible use of influence are its central themes.",
    resultHi: "Indra Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 65,
    name: "Ravi Yoga",
    nameHi: "Ravi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun joins the 10th and the lord of the 10th must be in the 3rd in conjunction with Saturn.",
    conditionHi: "The Sun joins the 10th and the lord of the 10th must be in the 3rd in conjunction with Saturn.",
    resultEn: "The Ravi Yoga in your chart points out at various attributes of you as a person. You are highly respected by everyone, including the higher authorities and rulers. You are much educated and are well-versed in subjects related to science. You gained a lot of fame after you turned 15 and will continue to do so. Talking about your individuality, you are highly passionate about everything. Although, you like being simple and having simple food. Your physical attributes show that you have lotus-like eyes and a well-developed chest.",
    resultHi: "Ravi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 66,
    name: "Garuda Yoga",
    nameHi: "Garuda Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the Navamasa occupied by the Moon is exalted and birth occurs during daytime when the Moon is waxing.",
    conditionHi: "The lord of the Navamasa occupied by the Moon is exalted and birth occurs during daytime when the Moon is waxing.",
    resultEn: "The Garuda Yoga shows that you are very nuch respected by pious people all over the world. People are very fond of what you speak because you have a polished speech unlike many people. Your enemies would show that they don't fear you but in reality, they fear you a lot more. You are considered to be very strong both mentally as well as physically. Although you need to take of yourself after you turn 34 as you possess danger from poison.",
    resultHi: "Garuda Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 67,
    name: "Go Yoga",
    nameHi: "गो योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Strong Jupiter occupies his Moolathrikona with the lord of the 2nd house and the lord of Lagna is in exaltation.",
    conditionHi: "Strong Jupiter occupies his Moolathrikona with the lord of the 2nd house and the lord of Lagna is in exaltation.",
    resultEn: "The Go Yoga in your chart demonstrates about how you have lived your life to the fullest. You come from a very respectable family and they have earned that respect from a very long time. Your qualities are equal to that of a King or someone on an almost equal level to him. Further, you are believed to be wealthy since you were young and also will gain wealth over a long period of time. Your personality and identity is much more stronger that people perceive.",
    resultHi: "गो योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 68,
    name: "Gola Yoga",
    nameHi: "Gola Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The full Moon is in the 9th in conjunction with Jupiter and Venus, and Mercury joins Navamasa Lagna.",
    conditionHi: "The full Moon is in the 9th in conjunction with Jupiter and Venus, and Mercury joins Navamasa Lagna.",
    resultEn: "The Gola Yoga has very polite and innocent features in them. The show politeness to everyone see and meet, even if they are their enemies. You are very well educated, which is one of the reasons people admire you. Your post is similar to a Magistrate or someone on an equal level to him. You will be long-lived with a happy and healthy lifestyle. In terms of eating, you are very much fond of wholesome foods.",
    resultHi: "Gola Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 69,
    name: "Thrilochana Yoga",
    nameHi: "Thrilochana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun, the Moon and Mars are in trines with each other.",
    conditionHi: "The Sun, the Moon and Mars are in trines with each other.",
    resultEn: "The Thrilochana Yoga in your chart specifies that you possess ample amounts of wealth. You have been wealthy from the very beginning and you will be wealthy throughout your entire life. Enemies of yours fear you the most and actually are not a danger to you because of they fear you a lot. You are highly intelligent and your smartness cannot be matched with an ordinary person. Lastly, you will have a good and happy longevity.",
    resultHi: "Thrilochana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 70,
    name: "Kulavardhana Yoga",
    nameHi: "Kulavardhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets are in the 5th from the Lagna, the Sun and the Moon.",
    conditionHi: "All planets are in the 5th from the Lagna, the Sun and the Moon.",
    resultEn: "The Kulavardhana Yoga in your chart demonstrates beautiful attributes of your personality. You belong to an unbroken line of successors. Actually, you are also one of them. You are very wealthy and it is possible that you gain more wealth than ever. Talking about your health, you will be facing no problems in that region. Your life will always be blooming with happiness and you shall always cherish that. Also, you will live long without any complications regarding any matter.",
    resultHi: "Kulavardhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 71,
    name: "Yupa Yoga",
    nameHi: "Yupa Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    conditionHi: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    resultEn: "The Yupa Yoga in your chart indicates that you are liberal from the time you were born. Also, it is to be believed that you are very much self-possessed and you only think about yourself while ignoring other's matters. You are known for your charitable deeds among many people. You gained fame because of the deeds that you performed regarding charity.",
    resultHi: "Yupa Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 72,
    name: "Ishu Yoga",
    nameHi: "Ishu Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    conditionHi: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    resultEn: "The Ishu Yoga specifies supremacy over people. This is because you are most likely to be the Superintendent or head of a jail. You have many qualities that make you a successful person and ruler. Furthermore, in the future too, you will acquire such positions wherein you will have to be the head of the concentration camps or even places where strictness is necessary.",
    resultHi: "Ishu Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 73,
    name: "Sakti Yoga",
    nameHi: "Sakti Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    conditionHi: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    resultEn: "The person having the Sakti Yoga in their chart are considered to be a little unlucky. You tend to be super lazy when it comes to completing your tasks and are always procrastinating things. Also, you are considered to be a slothful person who creates negative energy around everyone. Generally, people do not like you much because of your nature and you always are devoid of rich people.",
    resultHi: "Sakti Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 74,
    name: "Danda Yoga",
    nameHi: "दण्ड योग",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    conditionHi: "All the planets occupy the four signs continuously from the Lagna and other Kendras respectively.",
    resultEn: "The Danda Yoga points out the vivid natures that you possess. Because of this reason, somewhere you lack happiness and pleasure. People believe that you cannot function properly and hence, they leave you behind and ignore you. Furthermore, you family i.e. your wife and children also tend to upset you more often and you stay upset all the time because of them.",
    resultHi: "दण्ड योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 75,
    name: "Nav Yoga",
    nameHi: "Nav Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    conditionHi: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    resultEn: "The Nav Yoga in your chart expresses that there are some waves of emotions when you are emotional. Occasionally, you tend to be very happy and confident. But in some time, you get upset. Additionally, you will gain a lot of fame throughout your entire life. Lastly, you tend to experience misery every now and then.",
    resultHi: "Nav Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 76,
    name: "Kuta Yoga",
    nameHi: "Kuta Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    conditionHi: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    resultEn: "The person who will have the Kuta Yoga in his birth chart has some negative features in him. The person born in the Kuta Yoga will be an experienced liar. You tend to lie literally about each and every thing possible. You are believed to gain a position such that of a jailor.",
    resultHi: "Kuta Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 77,
    name: "Chhatra Yoga",
    nameHi: "छत्र योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    conditionHi: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    resultEn: "The Chhatra Yoga solely indicates happiness throughout your entire life. This is the best choice that you could choose in your life. You will receive nothing but happiness from each and every person you meet.",
    resultHi: "छत्र योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 78,
    name: "Chapa Yoga",
    nameHi: "चाप योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    conditionHi: "By virtue of the disposition of the seven planets in seven continuous houses from Lagna, 4th house, 7th house, and 10th house respectively.",
    resultEn: "The person having the Chapa Yoga in their birth chart always have happiness in their relationships and lives. You tend to be brave in any task you perform or even try for. You will experience extreme happiness when you will be in your initial and final period of life. At that time, such circumstances will take place that will definitely make you happy no matter what.",
    resultHi: "चाप योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 79,
    name: "Ardha Chandra Yoga",
    nameHi: "Ardha Chandra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets occupy the seven houses beginning from a Panapara or Apoklima.",
    conditionHi: "All planets occupy the seven houses beginning from a Panapara or Apoklima.",
    resultEn: "The Ardha Chandra Yoga in your chart shows some optimistic results. Talking about your physical features, you will be fair and will have pleasing features. Whenever someone looks at you, they will be allured by your look initially. You will be happy throughout your entire life. Happiness is something that isn't for everyone but you're the lucky one and you have been happy since you were young and will continue to do so.",
    resultHi: "Ardha Chandra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 80,
    name: "Chandra Yoga",
    nameHi: "Chandra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets occupy the 1st, 3rd, 5th, 7th, 9th, and 11th houses.",
    conditionHi: "All planets occupy the 1st, 3rd, 5th, 7th, 9th, and 11th houses.",
    resultEn: "The Chandra Yoga hints that you will be possessing features similar to that of a King or someone on an equal level to him. You will be gaining an ample amount of attention, respect and support from other people. You also tend to take command or more of a submission over certain people. Further, you will earn a lot throughout your life and also, you will be spending that wealth in a proper place",
    resultHi: "Chandra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 81,
    name: "Gada Yoga",
    nameHi: "Gada Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    conditionHi: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    resultEn: "The Gada Yoga in your personality demonstrates how much of a religious person you are. There are high chances that you dedicate your entire time and effort for the religion you follow and do the most that you can. Additionally, you will be pretty wealthy and prosperous. There are chances that people might try to take advantage of you because of your money and wealth.",
    resultHi: "Gada Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 82,
    name: "Sakata Yoga",
    nameHi: "शकट योग",
    quality: "Negative",
    category: "Chandra",
    source: "Brihat Jataka Ch. 13 / Saravali Ch. 34",
    conditionEn: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    conditionHi: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    resultEn: "The person born in the Sakata Yoga will be poor throughout their entire life. Considering your domestic and social life, you are more of a poor as well as unhappy person. It doesn't seem like you care if you are happy or not in your life. People tend to ignore you because of this behavior of yours.",
    resultHi: "शकट योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 83,
    name: "Vihaga Yoga",
    nameHi: "Vihaga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    conditionHi: "All planets occupy two adjacent Kendras, the 1st and 7th houses, and the 4th and 10th houses respectively.",
    resultEn: "The Vihaga Yoga indicates that you will be a vagrant person. You would stay at one place and continuously move from one place to another. People are most likely to call you a drifter and further, you tend to be quarrelsome. You argue or fight over silly things that are not even important. When someone tells you the truth about yourself, you come off as a mean and rude person. You cannot digest the fact that someone showed you the mirror.",
    resultHi: "Vihaga Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 84,
    name: "Vajra Yoga",
    nameHi: "Vajra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Benefics occupy the Ascendant and 7th house, while malefics occupy the 4th and 10th house.",
    conditionHi: "Benefics occupy the Ascendant and 7th house, while malefics occupy the 4th and 10th house.",
    resultEn: "The Vajra Yoga in your chart shows that you will be more of a happy person in your life. Such situations always tend to occur in your life that always make you happy no matter what. Additionally, you have handsome and beautiful physical attributes. People tend to attract towards you because of these characteristics.",
    resultHi: "Vajra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 85,
    name: "Yava Yoga",
    nameHi: "Yava Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Vice versa of Vajra Yoga",
    conditionHi: "Vice versa of Vajra Yoga",
    resultEn: "The Yava Yoga in your chart shows that you will be experiencing happiness and grace in your middle life. You tend to be hapoy throughout your entire life although, when you will be in your middle ages, happiness and prosperity will be at par. People and your family will be wondering how you stay happy so much everytime. Your enemies might also envy you because of this feature.",
    resultHi: "Yava Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 86,
    name: "Sringhataka Yoga",
    nameHi: "Sringhataka Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets occupy the Ascendant and its trines.",
    conditionHi: "All the planets occupy the Ascendant and its trines.",
    resultEn: "The Sringhataka Yoga in your chart hints that you will be experiencing happiness and grace in your later life. You tend to be happy throughout your entire life although, when you will be in your later ages, happiness and prosperity will be at par. People and your family will be wondering how you stay happy so much everytime. Your enemies might also envy you because of this feature.",
    resultHi: "Sringhataka Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 87,
    name: "Hala Yoga",
    nameHi: "Hala Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the planets are confined to other triangular houses.",
    conditionHi: "All the planets are confined to other triangular houses.",
    resultEn: "The Hala Yoga in your birth chart speaks for the word itself. You tend to be a born agriculturist and even your family is somewhere included in the similar field. You possess all the basic knowledge that takes to become an agriculturist and you are literally born with that talent.",
    resultHi: "Hala Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 88,
    name: "Kamala Yoga",
    nameHi: "Kamala Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Chandra",
    source: "Brihat Jataka Ch. 13 / Saravali Ch. 34",
    conditionEn: "The planets are situated in four Kendras.",
    conditionHi: "The planets are situated in four Kendras.",
    resultEn: "The person who will be having the Kamala Yoga in their chart will possess various kinds of attributes in their life. Firstly, they will not be much wealthy throughout their lifetime. You will be a middle-class person with basic necessities. Although, you will be commanding over ample of high prestige and honour by lots of people. Further, you will be experiencing wide fame throughout your life and people will know you mostly because of your ethics and morals. Lastly, you possess some innumerable virtues which are appreciated by many people.",
    resultHi: "Kamala Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 89,
    name: "Vapee Yoga",
    nameHi: "Vapee Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The planets are ranged in the four Panarapas or the four Apoklimas.",
    conditionHi: "The planets are ranged in the four Panarapas or the four Apoklimas.",
    resultEn: "The Vapee Yoga in your chart demonstrates that you will be making one hoarder of money. Money and wealth comes to you effortlessly and you tend to treasure it. You will never be going through any type of financial problems because of less wealth.",
    resultHi: "Vapee Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 90,
    name: "Samudra Yoga",
    nameHi: "समुद्र योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets occupy six even houses.",
    conditionHi: "All planets occupy six even houses.",
    resultEn: "The Samudra Yoga in general suggests that the native will be possessing features similar to that of the King. You tend to possess such attributes as a King and in sime cases, you are also a king. Also, you like to live your life freely without any doubts. You are not afraid of anyone and also, are not afraid of trying new things in your life. You like to live your life fearlessly and daringly.",
    resultHi: "समुद्र योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 91,
    name: "Vallaki Yoga",
    nameHi: "Vallaki Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets must occupy any seven signs.",
    conditionHi: "All planets must occupy any seven signs.",
    resultEn: "The person having the Vallaki Yoga in his/her chart indicates that that person will be a happy person. You will be having a big group and many friends will be close to you. Talking about your likings, you are very much fond of music and arts. You are likely to have a great taste in those subjects too. You are an educationally learned person and you possess the knowledge of that a higher person. Lastly, you will be gaining a lot of fame due to qualities that you possess.",
    resultHi: "Vallaki Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 92,
    name: "Damni Yoga",
    nameHi: "Damni Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets must occupy any six signs.",
    conditionHi: "All planets must occupy any six signs.",
    resultEn: "The Damni Yoga in your chart points out overall that you will be wealthy throughout your life. It is most likely that whatever you gain, you spend all of it on charity. Your nature is such that you are highly charitable. You are such a person that you love helping other people who are in need. Additionally, you tend to be a protector of the cattle.",
    resultHi: "Damni Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 93,
    name: "Pasa Yoga",
    nameHi: "पाश योग",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets must occupy any five signs.",
    conditionHi: "All planets must occupy any five signs.",
    resultEn: "The Pasa Yoga hints that you will be acquiring all of your wealth through right means. You are not one of the people that earn their wealth and riches from wrong means. For you, ethics and morals are something that are priority for you. Further speaking about your personal life, you will always be surrounded by your relatives, friends and family.",
    resultHi: "पाश योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 94,
    name: "Kedara Yoga",
    nameHi: "Kedara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets must occupy any four signs.",
    conditionHi: "All planets must occupy any four signs.",
    resultEn: "The Kedara Yoga in your chart strongly suggests that you are one of the people who is involved in agriculture. You ear all of your livelihood and income by the means of agriculture. Further, you will become an agricultarist and your next generation will be too. Also, you are believed to help all the people that are around you in some or the other way. You are also considered to have a poor comprehensive power, which can be a disadvantage sometimes.",
    resultHi: "Kedara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 95,
    name: "Sula Yoga",
    nameHi: "Sula Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy any three signs.",
    conditionHi: "All seven planets occupy any three signs.",
    resultEn: "The Sula Yoga in your chart indicates different kinds of attributes of your life. Firstly, you will be a person who will be devoid of wealth and prosperity. In some or the other way, it disappears from your life and there is pretty much nothing that you can do about it. You are also a courageous person who doesn't fear in taking multiple risks in their life. Your nature can seem cruel or rude sometimes by many people. Lastly, you possess various wounds and scars on your body due to any battles or similar errands.",
    resultHi: "Sula Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 96,
    name: "Yuga Yoga",
    nameHi: "Yuga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy any two signs.",
    conditionHi: "All seven planets occupy any two signs.",
    resultEn: "The Yuga Yoga in your chart points towards the negative aspects that you possess. You are most likely to be a poor and an indigent person. There are high chances that you do not have any savings and you ear very little. You are also the person that has been ostracised by the society. Due to some circumstances, you have been excluded from the community. Also, you are a heredical person. You are a drunkard which means that most of the times you rely on alcohol for all the reasons.",
    resultHi: "Yuga Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 97,
    name: "Gola Yoga",
    nameHi: "Gola Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All seven planets occupy a single sign.",
    conditionHi: "All seven planets occupy a single sign.",
    resultEn: "The Gola Yoga has very polite and innocent features in them. The show politeness to everyone see and meet, even if they are their enemies. You are very well educated, which is one of the reasons people admire you. Your post is similar to a Magistrate or someone on an equal level to him. You will be long-lived with a happy and healthy lifestyle. In terms of eating, you are very much fond of wholesome foods.",
    resultHi: "Gola Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 98,
    name: "Rajju Yoga",
    nameHi: "Rajju Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets exclusively occupy movable signs",
    conditionHi: "All planets exclusively occupy movable signs",
    resultEn: "The Rajju Yoga in your birth chart indicates that you are a fun-loving person and you do not worry about the future. You love travelling and you are most likely to travel in almost each and every country possible. Considering your physical features, you are a handsome person with attractive qualities and people admire you because of this feature. You are a person that tries to find wealth in a foreign country. Lastly, your nature is a bit cruel and envious and sometimes you cannot stand the fact that someone is doing better than you.",
    resultHi: "Rajju Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 99,
    name: "Musala Yoga",
    nameHi: "Musala Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets exclusively occupy fixed signs",
    conditionHi: "All planets exclusively occupy fixed signs",
    resultEn: "The Musala Yoga in your chart hints that you are the type of person who endows and esteems self respect. You let nothing stand in the way of your thoughtfulness and estimation. Furthermore, you are believed to be very wealthy and prosperity throughout your life.  Also, you will be having a steady mind that lets you learn without any distractions. You tend to be engaged in various works and you are most likely a hustler. Lastly,  you earn a lot of fame and pride and people are very much impressed by you.",
    resultHi: "Musala Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 100,
    name: "Nala Yoga",
    nameHi: "Nala Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All planets exclusively occupy common signs.",
    conditionHi: "All planets exclusively occupy common signs.",
    resultEn: "The Nala Yoga suggests strongly that you are one of the deformed people. You might look different because of this feature and people might look down on you. You will be a shrewd person, however, this will only lead to great disappointments in your life. Lastly, throughout your life, your body will be entirely defected with different types of diseases.",
    resultHi: "Nala Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 101,
    name: "Srik Yoga",
    nameHi: "श्रीक योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the benefics occupy kendras.",
    conditionHi: "All the benefics occupy kendras.",
    resultEn: "The Srik Yoga shows that your entire life will pass in comfort and relaxation. Your life will be one of the most luxurious livings and you have created it for yourself. You also tend to possess a lot of conveyance that draws people's attention towards you and they love you for that reason. Also, your life will be a happy one and you will be possessing many enjoyments throughout your entire life.",
    resultHi: "श्रीक योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 102,
    name: "Sarpa Yoga",
    nameHi: "सर्प योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "All the malefics occupy kendras.",
    conditionHi: "All the malefics occupy kendras.",
    resultEn: "The Sarpa Yoga just indicates misery and pain throughout the life. There will be no enjoyments and you will be miserable all the time. Yor nature is kind of two-faced and people do not like you for that particular reason. Also, you tend to be a stupid person and you make lots of stupid decisions too.",
    resultHi: "सर्प योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 103,
    name: "Duryoga",
    nameHi: "दुर्योंग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 10th is situated in the 6th, 8th or 12th.",
    conditionHi: "The lord of the 10th is situated in the 6th, 8th or 12th.",
    resultEn: "The Duryoga strongly recommends that you will not be exerting the fruits of your own work and you tend to punish yourself a lot. Your body tends to work a lot but you do not appreciate that at all. People tend to look down upon you in disgrace and ignominy. You are believed to be a very selfish person and you think about no one at most times. Lastly, you possess a very strong intent of deceiving others through some or the other way. You are most likely to reside in a foreign place.",
    resultHi: "दुर्योंग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 104,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 11th in the 6th, 8th or 12th.",
    conditionHi: "The lord of the 11th in the 6th, 8th or 12th.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 105,
    name: "Harsha Yoga",
    nameHi: "हर्ष विपरीत राजयोग",
    quality: "Positive",
    category: "Viparita",
    source: "Uttara Kalamrita / Phaladeepika Ch. 6",
    conditionEn: "The lords of the 6th occupy the 6th.",
    conditionHi: "The lords of the 6th occupy the 6th.",
    resultEn: "The Harsha Yoga indicates that the native will be a lucky and fortunate person. You stay happy at all times and  you are further very much invincible. Also, you are a physically strong person and people admire you for that trait. You also tend to gain a lot of fame throughout your life and you are very much afraid of doing sinful deeds.",
    resultHi: "हर्ष विपरीत राजयोग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 106,
    name: "Sarala Yoga",
    nameHi: "सरल विपरीत राजयोग",
    quality: "Positive",
    category: "Viparita",
    source: "Uttara Kalamrita / Phaladeepika Ch. 6",
    conditionEn: "The lords of 8th occupy the 8th.",
    conditionHi: "The lords of 8th occupy the 8th.",
    resultEn: "The Sarala Yoga indicates that you will be a fearless person who is not afraid to do anything in their life. You are most likely to have a longer life than other people. You tend to be celebrated by people due to your prosperity and courage. You are also extremely learned. Further, your knowledge and courage will strike fear in the hearts of your enemies.",
    resultHi: "सरल विपरीत राजयोग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 107,
    name: "Vimala Yoga",
    nameHi: "विमल विपरीत राजयोग",
    quality: "Positive",
    category: "Viparita",
    source: "Uttara Kalamrita / Phaladeepika Ch. 6",
    conditionEn: "The lords of 12th occupy the 12th.",
    conditionHi: "The lords of 12th occupy the 12th.",
    resultEn: "The Vimala Yoga in your chart demonstrates how there are various aspects of life for you. You tend to be pretty frugal about almost all the things. Be it money or relationships, you want to secure all the things. You tend to be very happy and cheerful at all the times. Furthermore, you like to be independent in all the things that you do. You don't like to be dependent on someone else for any of the errands. Lastly, you own many ennobling qualities in yourself that people get impressed by you.",
    resultHi: "विमल विपरीत राजयोग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 108,
    name: "Sareera Soukhya Yoga",
    nameHi: "Sareera Soukhya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of Lagna, Jupiter or Venus should occupy a quadrant.",
    conditionHi: "The lord of Lagna, Jupiter or Venus should occupy a quadrant.",
    resultEn: "The person having the Sareera Soukhya Yoga in their chart are considered to be the lucky ones. You are believed to have the longest life out of the lot and that to, without any major diseases. Additionally, you will be possessing lots of wealth, money and prosperity throughout your life. People will adore you only because you are wealthy. You will also be having lots of interest in poilitics.",
    resultHi: "Sareera Soukhya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 109,
    name: "Dehapushti Yoga",
    nameHi: "Dehapushti Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The ascendant lord in a movable sign aspected by a benefic.",
    conditionHi: "The ascendant lord in a movable sign aspected by a benefic.",
    resultEn: "The Dehapushti Yoga in your chart indicates that you will be a very happy person and you try to find happiness in each and every thing around you. Talking about your physical attributes, you are one of a kind because you possess a well-developed body. Further, you tend to gain a lot of wealth in your future and you will be a wealthy person without any doubt. Lastly, you are most likely to enjoy your life without any tension and you love your life.",
    resultHi: "Dehapushti Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 110,
    name: "Dehakashta Yoga",
    nameHi: "Dehakashta Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of Lagna must join a malefic or occupy the 8th house.",
    conditionHi: "The lord of Lagna must join a malefic or occupy the 8th house.",
    resultEn: "The Dehakashta Yoga in your chart indicates that you will not be comfortable enough with your body. You will always be experiencing some or the other discomforts in terms of your body. It has been mentioned that you try your level best to discard all those pains and sufferings but it is not likely to disappear.",
    resultHi: "Dehakashta Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 111,
    name: "Rogagrastha Yoga",
    nameHi: "Rogagrastha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Either the lord of the Lagna occupies the Ascendant in conjunction with the lord of 6th, 8th, or 12th, or the weak lord of Lagna joins a trine or a quadrant.",
    conditionHi: "Either the lord of the Lagna occupies the Ascendant in conjunction with the lord of 6th, 8th, or 12th, or the weak lord of Lagna joins a trine or a quadrant.",
    resultEn: "The person having the Rogagrastha Yoga in their chart points out that their constitution of body would be a very weak one. This is not something that would be there in everyone and it is considered to be pretty rare. You will be facing problems with your health and living throughout your entire life. Further, due to this problem, many issues can get created which you will need to take care of.",
    resultHi: "Rogagrastha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 112,
    name: "Krisanga Yoga",
    nameHi: "Krisanga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Ascendant sign occupies a dry sign or the sign owned by a dry planet.",
    conditionHi: "The Ascendant sign occupies a dry sign or the sign owned by a dry planet.",
    resultEn: "The Krisanga Yoga in your chart specifies that you suffer a lot physically due to the problems related to your body. You will be suffering from bodily pains throughout your life. This aspect will be such that you would not be able to get rid of it in your entire life. Also, you possess an emancipated or lean bosy which will become an obstacle for you throughout you life.",
    resultHi: "Krisanga Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 113,
    name: "Krisanga Yoga",
    nameHi: "Krisanga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Navamasa Lagna occupied by a dry planet and malefics should join the Lagnas.",
    conditionHi: "The Navamasa Lagna occupied by a dry planet and malefics should join the Lagnas.",
    resultEn: "The Krisanga Yoga in your chart specifies that you suffer a lot physically due to the problems related to your body. You will be suffering from bodily pains throughout your life. This aspect will be such that you would not be able to get rid of it in your entire life. Also, you possess an emancipated or lean bosy which will become an obstacle for you throughout you life.",
    resultHi: "Krisanga Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 114,
    name: "Dehasthoulya Yoga",
    nameHi: "Dehasthoulya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of Lagna and the planet, in whose Navamasa the lord of Lagna is placed, should occupy watery signs.",
    conditionHi: "Lord of Lagna and the planet, in whose Navamasa the lord of Lagna is placed, should occupy watery signs.",
    resultEn: "The Dehasthoulya Yoga indicates that the native will have a stout physique. You may have a strong body, however, this is not guaranteed in this yoga. You will give an impression that you possess an unwieldy body. This does not, however, mean that your body will be strong. The most likely consequence of this yoga will be that you possess a stout physique and you will have a corpulent appearance.",
    resultHi: "Dehasthoulya Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 115,
    name: "Dehasthoulya Yoga",
    nameHi: "Dehasthoulya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lagna must be occupied by Jupiter or he must aspect the Lagna from a watery sign.",
    conditionHi: "The Lagna must be occupied by Jupiter or he must aspect the Lagna from a watery sign.",
    resultEn: "The Dehasthoulya Yoga indicates that the native will have a stout physique. You may have a strong body, however, this is not guaranteed in this yoga. You will give an impression that you possess an unwieldy body. This does not, however, mean that your body will be strong. The most likely consequence of this yoga will be that you possess a stout physique and you will have a corpulent appearance.",
    resultHi: "Dehasthoulya Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 116,
    name: "Dehasthoulya Yoga",
    nameHi: "Dehasthoulya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Ascendant must fall in a watery sign in conjunction with benefics or the Ascendant lord must be a watery sign.",
    conditionHi: "The Ascendant must fall in a watery sign in conjunction with benefics or the Ascendant lord must be a watery sign.",
    resultEn: "The Dehasthoulya Yoga indicates that the native will have a stout physique. You may have a strong body, however, this is not guaranteed in this yoga. You will give an impression that you possess an unwieldy body. This does not, however, mean that your body will be strong. The most likely consequence of this yoga will be that you possess a stout physique and you will have a corpulent appearance.",
    resultHi: "Dehasthoulya Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 117,
    name: "Sada Sanchara Yoga",
    nameHi: "Sada Sanchara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of either the Lagna or the sign occupied by Lagna lord must be a movable sign.",
    conditionHi: "The lord of either the Lagna or the sign occupied by Lagna lord must be a movable sign.",
    resultEn: "The Sada Sanchara Yoga in your chart demonstrates that you are more of a wanderer kind of person. When someons is talking to you about something very important, you tend to zone out for a few minutes and get lost in your own world. Also, you love travelling to places that many people haven't visited. You are also quite fond of trying and exploring different cultures and traditions and meeting new people every day.",
    resultHi: "Sada Sanchara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 118,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 5th from the Ascendant happen to be a sign of Venus, and Venus and Saturn are situated in the 5th and 11th respectively.",
    conditionHi: "The 5th from the Ascendant happen to be a sign of Venus, and Venus and Saturn are situated in the 5th and 11th respectively.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 119,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mercury occupies his own sign which should be in the 5th from Lagna and the Moon and Mars should be in 11th.",
    conditionHi: "Mercury occupies his own sign which should be in the 5th from Lagna and the Moon and Mars should be in 11th.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 120,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn should occupy his own sign which should be in the 5th from Lagna, and Mercury and Mars should be positioned in 11th.",
    conditionHi: "Saturn should occupy his own sign which should be in the 5th from Lagna, and Mercury and Mars should be positioned in 11th.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 121,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun must occupy his 5th identical with his own sign and Jupiter and Moon should be in 11th.",
    conditionHi: "The Sun must occupy his 5th identical with his own sign and Jupiter and Moon should be in 11th.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 122,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 5th from the Lagna happens to be a house of Jupiter with Jupiter there and Mars and the Moon in the 11th.",
    conditionHi: "The 5th from the Lagna happens to be a house of Jupiter with Jupiter there and Mars and the Moon in the 11th.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 123,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun is in Lagna, identical with Leo, and aspected or joined by Mars and Jupiter.",
    conditionHi: "The Sun is in Lagna, identical with Leo, and aspected or joined by Mars and Jupiter.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 124,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is in Lagna identical with Cancer and aspected by Jupiter and Mars.",
    conditionHi: "The Moon is in Lagna identical with Cancer and aspected by Jupiter and Mars.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 125,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars should be in Lagna identical with Aries or Scorpio and joined or aspected by the Moon.",
    conditionHi: "Mars should be in Lagna identical with Aries or Scorpio and joined or aspected by the Moon.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 126,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mercury should be in Lagna identical with his own sign and joined or aspected by Saturn or Venus.",
    conditionHi: "Mercury should be in Lagna identical with his own sign and joined or aspected by Saturn or Venus.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 127,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter should be in Lagna identical with his own sign and joined or aspected by Mercury and Mars.",
    conditionHi: "Jupiter should be in Lagna identical with his own sign and joined or aspected by Mercury and Mars.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 128,
    name: "Dhana Yoga",
    nameHi: "Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Venus should be in Lagna identical with his own sign and joined or aspected by Saturn and Mercury.",
    conditionHi: "Venus should be in Lagna identical with his own sign and joined or aspected by Saturn and Mercury.",
    resultEn: "Dhana Yoga indicates combinations that support earning capacity, resource development and financial stability. The strength of the 2nd and 11th houses, their lords, Jupiter, Venus and the wider chart determine how effectively these combinations can be expressed.",
    resultHi: "Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 129,
    name: "Bahudravyarjana Yoga",
    nameHi: "Bahudravyarjana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the Lagna in the 2nd, lord of the 2nd in the 11th and the lord of 11th in the Lagna.",
    conditionHi: "Lord of the Lagna in the 2nd, lord of the 2nd in the 11th and the lord of 11th in the Lagna.",
    resultEn: "The person having the Bajudravyarjana Yoga in his/her chart speaks particularly about the wealth they will earn and what kind of future they will make. The money and wealth that you will acquire will be only by your own luck and fortune. Not many people are capable of doing this and you will be having money for a very long time. Also, you will be having a good fortune unlike most of the people out there.",
    resultHi: "Bahudravyarjana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 130,
    name: "Swaveeryaddhana Yoga",
    nameHi: "Swaveeryaddhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of Lagna, being the strongest planet, should occupy a kendra in conjunction with Jupiter and the 2nd lord should join Vaiseshikamsa.",
    conditionHi: "The lord of Lagna, being the strongest planet, should occupy a kendra in conjunction with Jupiter and the 2nd lord should join Vaiseshikamsa.",
    resultEn: "The native possessing the Swaveeryaddhana Yoga in his chart shows that whatever prosperity you will gain throughout your life will be solely through your own hardships and efforts. You don't come from a family who's immensely rich and wealthy, but you bave made your own luck and worked hard to gain wealth. You have learned to work hard and eventually create your own business. Your children will learn from you that you love to make your own luck and hardwork is really the key to success.",
    resultHi: "Swaveeryaddhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 131,
    name: "Swaveeryaddhana Yoga",
    nameHi: "Swaveeryaddhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the sign in which the lord of Navamasa occupied by the Ascendant lord is, should be strong, and join a quadrant or trine from the 2nd lord or should occupy his own or exaltation sign.",
    conditionHi: "The lord of the sign in which the lord of Navamasa occupied by the Ascendant lord is, should be strong, and join a quadrant or trine from the 2nd lord or should occupy his own or exaltation sign.",
    resultEn: "The native possessing the Swaveeryaddhana Yoga in his chart shows that whatever prosperity you will gain throughout your life will be solely through your own hardships and efforts. You don't come from a family who's immensely rich and wealthy, but you bave made your own luck and worked hard to gain wealth. You have learned to work hard and eventually create your own business. Your children will learn from you that you love to make your own luck and hardwork is really the key to success.",
    resultHi: "Swaveeryaddhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 132,
    name: "Swaveeryaddhana Yoga",
    nameHi: "Swaveeryaddhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 2nd lord should occupy a quadrant or trine from the 1st lord or the 2nd lord being a benefic should be in either a deep exaltation or conjunction with an exalted planet.",
    conditionHi: "The 2nd lord should occupy a quadrant or trine from the 1st lord or the 2nd lord being a benefic should be in either a deep exaltation or conjunction with an exalted planet.",
    resultEn: "The native possessing the Swaveeryaddhana Yoga in his chart shows that whatever prosperity you will gain throughout your life will be solely through your own hardships and efforts. You don't come from a family who's immensely rich and wealthy, but you bave made your own luck and worked hard to gain wealth. You have learned to work hard and eventually create your own business. Your children will learn from you that you love to make your own luck and hardwork is really the key to success.",
    resultHi: "Swaveeryaddhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 133,
    name: "Madhya Vayasi Dhana Yoga",
    nameHi: "Madhya Vayasi Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The 2nd lord possessing Kalabala must join the lords of Lagna and the 11th in a quadrant or a trine and be aspected by benefics.",
    conditionHi: "The 2nd lord possessing Kalabala must join the lords of Lagna and the 11th in a quadrant or a trine and be aspected by benefics.",
    resultEn: "The Madhya Vayasi Dhana Yoga in your chart demonstrates how you will be a self-made man/woman. Whatever wealyh you will earn, it will be solely through your passion, hardwork and efforts. When you will be educated, you will have an amazing job wherein you wouldn't have to doubt about the financial aspects. In your middle age, even you will not be able to realize how much wealth you have gathered and secured your future through it.",
    resultHi: "Madhya Vayasi Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 134,
    name: "Anthya Vayasi Dhana Yoga",
    nameHi: "Anthya Vayasi Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The planets owning the sign in which the lords of the 2nd and 1st together with a natural benefic are placed, should be strongly disposed in Lagna.",
    conditionHi: "The planets owning the sign in which the lords of the 2nd and 1st together with a natural benefic are placed, should be strongly disposed in Lagna.",
    resultEn: "The Anthya Vayasi Dhana Yoga in your chart points out absolutely towards the wealth you had and will have throughout your life. You will be acquiring ample amounts of money and wealth through various forms in your life. Such circumstances will take place in your middle age that wealth will be with you no matter what. This finance will come to you suddenly when you will be entering the last page of your life. You will be experiencing this so sudden and you would not even be able to believe it initially.",
    resultHi: "Anthya Vayasi Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 135,
    name: "Balya Dhana Yoga",
    nameHi: "Balya Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lords of the 2nd and 10th should be in a conjunction in a Kendra aspected by the lord of Navamasa occupied by the Ascendant lord.",
    conditionHi: "Lords of the 2nd and 10th should be in a conjunction in a Kendra aspected by the lord of Navamasa occupied by the Ascendant lord.",
    resultEn: "The Balya Dhana Yoga in your chart hints that you are related to a very rich and wealthy family. Your family has been involved incredibly in an enormous business. You too, in your life will be acquiring immense fortunes and riches and you will never be one of the people who face financial matters. Especially when you will be in your early ages and will he quite young, you will be seeing lots of wealth through different aspects. This wealth will be one of your characteristics through which people will be attracted towards you.",
    resultHi: "Balya Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 136,
    name: "Bhratrumooladdhanaprapti Yoga",
    nameHi: "Bhratrumooladdhanaprapti Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lords of Lagna and the 2nd should join the 3rd aspected by benefics.",
    conditionHi: "The lords of Lagna and the 2nd should join the 3rd aspected by benefics.",
    resultEn: "The Bhratrumooladdhanaprapti Yoga in your chart indicates that you tend to gain a lot of wealth in your life. You are most likely to gain money and wealth through your brothers and other relatives. Throughout your entire life, your brothers and relatives will be donating you a lot of wealth and you also accept the wealth with full grace.",
    resultHi: "Bhratrumooladdhanaprapti Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 137,
    name: "Bhratrumooladdhanaprapti Yoga",
    nameHi: "Bhratrumooladdhanaprapti Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 3rd should be in the 2nd with Jupiter and aspected by or conjoined with the Lord of Lagna who should have attained Vaiseshikamsa.",
    conditionHi: "The lord of the 3rd should be in the 2nd with Jupiter and aspected by or conjoined with the Lord of Lagna who should have attained Vaiseshikamsa.",
    resultEn: "The Bhratrumooladdhanaprapti Yoga in your chart indicates that you tend to gain a lot of wealth in your life. You are most likely to gain money and wealth through your brothers and other relatives. Throughout your entire life, your brothers and relatives will be donating you a lot of wealth and you also accept the wealth with full grace.",
    resultHi: "Bhratrumooladdhanaprapti Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 138,
    name: "Matrumooladdhana Yoga",
    nameHi: "Matrumooladdhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 2nd joins the 4th lord or is aspected by him the above yoga.",
    conditionHi: "The lord of the 2nd joins the 4th lord or is aspected by him the above yoga.",
    resultEn: "The Matrumooladdhana Yoga in your chart points that you will be earning all of your wealth and money with the sole help of your mother. In each and every financial situation that you face in your life, at the end it will only be your mother who will help you with these things. You have to make sure that don't rely on her absolutely because it would not be beneficial for you when she wouldn't be around.",
    resultHi: "Matrumooladdhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 139,
    name: "Putramooladdhana Yoga",
    nameHi: "Putramooladdhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The strong lord of the 2nd is in conjunction with the 5th lord or Jupiter and the lord of Lagna is in Vaiseshikamsa.",
    conditionHi: "The strong lord of the 2nd is in conjunction with the 5th lord or Jupiter and the lord of Lagna is in Vaiseshikamsa.",
    resultEn: "The Putramooladdhana Yoga in your chart demonstrates that you will be earning all of your wealth just because of your sons. After you get married, you will be having multiple sons and they will be the sole reason due to which you will earn money and wealth.",
    resultHi: "Putramooladdhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 140,
    name: "Satrumooladdhana Yoga",
    nameHi: "Satrumooladdhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The strong lord of the 2nd should join the lord of the 6th or Mars and the powerful lord of Lagna should be in Vaiseshikamsa.",
    conditionHi: "The strong lord of the 2nd should join the lord of the 6th or Mars and the powerful lord of Lagna should be in Vaiseshikamsa.",
    resultEn: "The Satrumooladdhana Yoga in your chart points that you will be earning all of your wealth and money with the sole help of your enemies. In each and every financial situation that you face in your life, at the end it will only be your enemies who will help you with these things. You have to make sure that don't rely on your enemies absolutely because it would not be beneficial for you when they wouldn't be around.",
    resultHi: "Satrumooladdhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 141,
    name: "Kalatramooladdhana Yoga",
    nameHi: "Kalatramooladdhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The strong lord of the 2nd should join or aspected by the 7th lord and Venus and lord of Lagna should be powerful.",
    conditionHi: "The strong lord of the 2nd should join or aspected by the 7th lord and Venus and lord of Lagna should be powerful.",
    resultEn: "The Kalatramooladdhana Yoga in your chart indicates that you will be earning all of your future wealth and fame because of your wife. Your wife will turn out to be pretty lucky for you and she will bring in charms for you. You make sure to not to rely on her completely as it wouldn't be good in some circumstances.",
    resultHi: "Kalatramooladdhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 142,
    name: "Amaranantha Dhana Yoga",
    nameHi: "Amaranantha Dhana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A number of planets occupy the 2nd house and the wealth giving ones are strong or occupy their own or exaltation signs.",
    conditionHi: "A number of planets occupy the 2nd house and the wealth giving ones are strong or occupy their own or exaltation signs.",
    resultEn: "The Amaranantha Dhana Yoga indicates that the native will have the fortune of being wealthy. You are likely to have a steady flow of money in your life. Headaches due to financial reasons is something which won't be common. Throughout your life, you will enjoy the independence of expenditure as you will rarely need to worry about money.",
    resultHi: "Amaranantha Dhana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 143,
    name: "Ayatnadhanalabha Yoga",
    nameHi: "Ayatnadhanalabha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the Lagna and the 2nd must exchange places.",
    conditionHi: "The lord of the Lagna and the 2nd must exchange places.",
    resultEn: "The Ayatnadhanalabha Yoga in your chart shows that you will be earning all your wealth and ability without any major efforts. You always tend to gain affluence and prosperity effortlessly. People are convinced that you work really hard to earn all of that but in reality, you don't do much to earn the wealth.",
    resultHi: "Ayatnadhanalabha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 144,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lords of the 12th and Lagna should exchange their positions and conjoined or br aspected by the lord of the 7th.",
    conditionHi: "The lords of the 12th and Lagna should exchange their positions and conjoined or br aspected by the lord of the 7th.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 145,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lords of the 6th and Lagna interchange their positions and the Moon is aspected by the 2nd or 7th lord.",
    conditionHi: "The lords of the 6th and Lagna interchange their positions and the Moon is aspected by the 2nd or 7th lord.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 146,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Kethu and the Moon should be in Lagna.",
    conditionHi: "Kethu and the Moon should be in Lagna.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 147,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the Lagna is in 8th aspected by or in conjunction with the 2nd or 7th lord.",
    conditionHi: "The lord of the Lagna is in 8th aspected by or in conjunction with the 2nd or 7th lord.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 148,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the Lagna joins the 6th, 8th and 12th with beneficial aspects or conjunctions.",
    conditionHi: "The lord of the Lagna joins the 6th, 8th and 12th with beneficial aspects or conjunctions.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 149,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of Lagna is associated with the 6th, 8th or 12th lord and subjected to malefic aspects.",
    conditionHi: "The lord of Lagna is associated with the 6th, 8th or 12th lord and subjected to malefic aspects.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 150,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The lord of the 5th joins with the lord of 6th, 8th or 12th without beneficial aspects or conjunctions.",
    conditionHi: "The lord of the 5th joins with the lord of 6th, 8th or 12th without beneficial aspects or conjunctions.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 151,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the fifth house is in the sixth or tenth aspected by Lords of the second, sixth, seventh, eighth or twelfth house.",
    conditionHi: "The Lord of the fifth house is in the sixth or tenth aspected by Lords of the second, sixth, seventh, eighth or twelfth house.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 152,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Natural malefics, who do not own the ninth or tenth house, occupy Lagna and associate with or is aspected by the maraka Lords.",
    conditionHi: "Natural malefics, who do not own the ninth or tenth house, occupy Lagna and associate with or is aspected by the maraka Lords.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 153,
    name: "Daridra Yoga",
    nameHi: "दरिद्र योग",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of the Lagna and Navamsa Lagna occupies the sixth, eighth or twelfth house and have the aspect or conjunction of the Lords of the second and seventh house.",
    conditionHi: "The Lords of the Lagna and Navamsa Lagna occupies the sixth, eighth or twelfth house and have the aspect or conjunction of the Lords of the second and seventh house.",
    resultEn: "Daridra Yoga is traditionally associated with pressure on income, savings and the ability to retain resources. Its practical expression is assessed through the strength of the 2nd and 11th lords, benefic support, and the wider Dhana-yoga pattern; disciplined budgeting and long-term planning are constructive responses.",
    resultHi: "दरिद्र योग धन-संचय, आय के प्रवाह और संसाधनों को बनाए रखने में दबाव का पारंपरिक संकेत है। इसके फल का आकलन द्वितीय एवं एकादश भावेश, शुभ ग्रहों के सहयोग और अन्य धनयोगों के साथ किया जाता है।",
  },
  {
    id: 154,
    name: "Yukthi Samanwithavagmi Yoga",
    nameHi: "Yukthi Samanwithavagmi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The second Lord joins a benefic in a kendra or thrikona, or is exalted and combined with Jupiter.",
    conditionHi: "The second Lord joins a benefic in a kendra or thrikona, or is exalted and combined with Jupiter.",
    resultEn: "Yukthi Samanwithavagmi Yoga indicates that you will have the gift of speaking. You will be able to talk eloquently and with vigour. You will have the ability to mesmerise people just by talking to them. You can even persuade people to do various things. You might be a skilled speaker who knows to say exactly what people wants/needs to hear. You can also be a skilled public speaker as you rarely lose your composure even if you are talking to a huge audience.",
    resultHi: "Yukthi Samanwithavagmi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 155,
    name: "Yukthi Samanwithavagmi Yoga",
    nameHi: "Yukthi Samanwithavagmi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of speech occupies a kendra, attains paramochha and gains Parvatamsa, while Jupiter or Venus is in Simhasanamsa.",
    conditionHi: "The Lord of speech occupies a kendra, attains paramochha and gains Parvatamsa, while Jupiter or Venus is in Simhasanamsa.",
    resultEn: "Yukthi Samanwithavagmi Yoga indicates that you will have the gift of speaking. You will be able to talk eloquently and with vigour. You will have the ability to mesmerise people just by talking to them. You can even persuade people to do various things. You might be a skilled speaker who knows to say exactly what people wants/needs to hear. You can also be a skilled public speaker as you rarely lose your composure even if you are talking to a huge audience.",
    resultHi: "Yukthi Samanwithavagmi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 156,
    name: "Parihasaka Yoga",
    nameHi: "Parihasaka Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of Navamsa occupied by the Sun attains Vaiseshikamsa and joins the second house.",
    conditionHi: "The Lord of Navamsa occupied by the Sun attains Vaiseshikamsa and joins the second house.",
    resultEn: "Parihasaka Yoga indicates that the native has a great sense of humour. You tend to be quite a jolly person who can see the humour in trivial things. You are never vindictive and rarely ever hold a grudge against anybody. You will have a good temperament. Further, you will attract people towards you through your humour and wittiness. You will be extremely witty when you speak as well.",
    resultHi: "Parihasaka Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 157,
    name: "Asatyavadi Yoga",
    nameHi: "Asatyavadi Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house occupies the house of Saturn or Mars and malefics join kendras and thrikonas.",
    conditionHi: "The Lord of the second house occupies the house of Saturn or Mars and malefics join kendras and thrikonas.",
    resultEn: "Asatyavadi Yoga indicates that the native might have a bad reputation. It is possible that you will have the tendency to bluff and flaunt even if you have nothing to flaunt about. You will make up things out of thin air and try to convince people to believe in the things that you say. You might be a blatant and chronic liar and might fail to stop yourself from lying. You might also be forced to lie to get away from serious threats. No matter what the reason might be, you might turn out to be a liar.",
    resultHi: "Asatyavadi Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 158,
    name: "Jada Yoga",
    nameHi: "Jada Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house is posited in the tenth house with malefics or the second house is joined by the Sun and Mandi.",
    conditionHi: "The Lord of the second house is posited in the tenth house with malefics or the second house is joined by the Sun and Mandi.",
    resultEn: "Jada Yoga indicates that you struggle to keep your composure under pressure. You might have bad stage fright and can rarely talk in front of a large audience. You tend to get nervous in public assemblies and fail to make your point properly, despite being an eloquent person in general. You will rarely have the balance and composure that you otherwise have when you become aware of the fact that a large number of people are looking or listening to you.",
    resultHi: "Jada Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 159,
    name: "Bhaskara Yoga",
    nameHi: "Bhaskara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Surya",
    source: "Brihat Jataka Ch. 14 / Saravali Ch. 33",
    conditionEn: "Mercury in the second house from the Sun, the Moon in the eleventh house from Mercury and Jupiter in the fifth or ninth house from the Moon.",
    conditionHi: "Mercury in the second house from the Sun, the Moon in the eleventh house from Mercury and Jupiter in the fifth or ninth house from the Moon.",
    resultEn: "Bhaskara Yoga indicates that the native will be extremely wealthy. You will also be valorous and not shy away from taking risks. However, you are not stupid to take all kinds of risks. In terms of your personality, you are aristocratic. Nevertheless, you are known to have a good personality. You are also quite learned, especially in religious scripts or Sastras. You are also interested in a host of other things and you take your time to become learned in things like astrology and music.",
    resultHi: "Bhaskara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 160,
    name: "Marud Yoga",
    nameHi: "Marud Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter in fifth or ninth house from Venus, the Moon in the fifth house from Jupiter and the Sun in a kendra from the Moon.",
    conditionHi: "Jupiter in fifth or ninth house from Venus, the Moon in the fifth house from Jupiter and the Sun in a kendra from the Moon.",
    resultEn: "Marud Yoga indicates that the native will be extremely good at making conversations. You will be able to make engaging conversations with almost anyone. In terms of personality, you will be quite generous and kind. You will be extremely rich as well and you will rarely hesitate to spend your money to help someone in need. You will also be a successful businessman. You will have the influence equivalent to that of a king. When it comes to your appearance, you are likely to have a protruding belly.",
    resultHi: "Marud Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 161,
    name: "Saraswathi Yoga",
    nameHi: "Saraswathi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter, Venus and Mercury occupy Lagna, second, fourth, fifth, seventh, ninth or tenth house either jointly or severally, Jupiter being in his own, exaltation or friendly sign.",
    conditionHi: "Jupiter, Venus and Mercury occupy Lagna, second, fourth, fifth, seventh, ninth or tenth house either jointly or severally, Jupiter being in his own, exaltation or friendly sign.",
    resultEn: "Saraswathi Yoga indicates that the native is extremely learned. You will have the creative mind of a poet and you will be famous for it. Your popularity will also grow because of your knowledge. You will be quite learned in all fields of sciences and you will also be skilled in whatever you do. Your skills will bring you a good deal of wealth as well. Further, you will be revered by people. In terms of your family, you will find yourself a good wife and have children with her.",
    resultHi: "Saraswathi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 162,
    name: "Budha Yoga",
    nameHi: "Budha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter in Lagna, the Moon in a kendra, Rahu in the second house from the Moon and the Sun and Mars in the third house from Rahu.",
    conditionHi: "Jupiter in Lagna, the Moon in a kendra, Rahu in the second house from the Moon and the Sun and Mars in the third house from Rahu.",
    resultEn: "Budha Yoga indicates that you will have a comfortable life and might even live a life that is equivalent to that of a king. You will experience kingly comforts in your life. Not only will you enjoy the luxury and poshness of a king but also have power that is comparable to that of a king. Further, you will also be famous, owing to your intelligence and knowledge of sciences. Other than that, you might be aristocratic in nature but have no enemies.",
    resultHi: "Budha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 163,
    name: "Mooka Yoga",
    nameHi: "Mooka Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The second Lord joins the eighth with Jupiter.",
    conditionHi: "The second Lord joins the eighth with Jupiter.",
    resultEn: "Mooka Yoga indicates that the native might go through some unpleasant experiences in their lives and lose their ability to talk. You are extremely likely to not be able to talk because of an accident. It is also possible that you are born dumb. However, the former is more likely. Another reason for your inability to speak might come from trauma from an excruciating experience.",
    resultHi: "Mooka Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 164,
    name: "Netranasa Yoga",
    nameHi: "Netranasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of the tenth and sixth house occupy Lagna with the second Lord, or they are in Neechamsa.",
    conditionHi: "The Lords of the tenth and sixth house occupy Lagna with the second Lord, or they are in Neechamsa.",
    resultEn: "Netranasa Yoga indicates that you might suffer from problems or go through some unpleasant experiences which will create problems in your life, especially when it comes to your eyes. You might find yourself in trouble and the ruler of your community or nation, etc might want to make you blind. Even if you do not lose your eyesight because of the displeasure of a ruler, you might naturally go blind at some point in your life. This can also happen from an accident.",
    resultHi: "Netranasa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 165,
    name: "Andha Yoga",
    nameHi: "Andha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mercury and the Moon is in the second or the Lords of Lagna and the second join the second house with the Sun.",
    conditionHi: "Mercury and the Moon is in the second or the Lords of Lagna and the second join the second house with the Sun.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 166,
    name: "Sumukha Yoga",
    nameHi: "Sumukha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house is in a kendra aspected by benefics, or benefics join the second house.",
    conditionHi: "The Lord of the second house is in a kendra aspected by benefics, or benefics join the second house.",
    resultEn: "Sumukha Yoga indicates that the native will have an attractive face and an incredibly beautiful smile. You might be well known among your friends and peers just for your beauty alone. Your smiling face will be something that people likes to see whenever they can. However, if your natal chart has the second lord and the second house afflicted, you might have a harsh voice and/or defective eyesight. Nevertheless, this is not very likely.",
    resultHi: "Sumukha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 167,
    name: "Sumukha Yoga",
    nameHi: "Sumukha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "T'he Lord of the second house is posited in a kendra which is his exaltation, own or friendly sign and the Lord of the kendra attains Gopuramsa.",
    conditionHi: "T'he Lord of the second house is posited in a kendra which is his exaltation, own or friendly sign and the Lord of the kendra attains Gopuramsa.",
    resultEn: "Sumukha Yoga indicates that the native will have an attractive face and an incredibly beautiful smile. You might be well known among your friends and peers just for your beauty alone. Your smiling face will be something that people likes to see whenever they can. However, if your natal chart has the second lord and the second house afflicted, you might have a harsh voice and/or defective eyesight. Nevertheless, this is not very likely.",
    resultHi: "Sumukha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 168,
    name: "Durmukha Yoga",
    nameHi: "Durmukha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Malefics occupies the second and its Lord joins an evil planet or is in debilitation.",
    conditionHi: "Malefics occupies the second and its Lord joins an evil planet or is in debilitation.",
    resultEn: "Durmukha Yoga indicates that you might not have a very attractive face. Your beauty, or the lack of it, can be in your life from your birth. However, it can also be due to some external factors later in your life. You might find yourself in an accident which will leave scars on your face or leave your face disfigured. Further, you will also have an irritable personality. You tend to get angry extremely quickly.",
    resultHi: "Durmukha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 169,
    name: "Durmukha Yoga",
    nameHi: "Durmukha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house being evil, joins Gulika or occupies unfriendly and debilitated Navamsa with malefics.",
    conditionHi: "The Lord of the second house being evil, joins Gulika or occupies unfriendly and debilitated Navamsa with malefics.",
    resultEn: "Durmukha Yoga indicates that you might not have a very attractive face. Your beauty, or the lack of it, can be in your life from your birth. However, it can also be due to some external factors later in your life. You might find yourself in an accident which will leave scars on your face or leave your face disfigured. Further, you will also have an irritable personality. You tend to get angry extremely quickly.",
    resultHi: "Durmukha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 170,
    name: "Bhojana Soukhya Yoga",
    nameHi: "Bhojana Soukhya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The powerful Lord of the second house occupies Vaiseshikamsa and have the aspect of Jupiter or Venus.",
    conditionHi: "The powerful Lord of the second house occupies Vaiseshikamsa and have the aspect of Jupiter or Venus.",
    resultEn: "Bhojana Soukhya Yoga indicates that you will be blessed with incredible success in your life. You will rarely have any difficulty when it comes to wealth and finance. There will always be good food at your table and you will probably never have to worry about food in your life. Not only will you have enough to feed yourself but you will also have more than enough to help others as well. You are likely to have a lavish life, especially when it comes to food.",
    resultHi: "Bhojana Soukhya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 171,
    name: "Annadana Yoga",
    nameHi: "Annadana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house joins Vaiseshikamsa and is in conjunction with or aspected by Jupiter and Mercury.",
    conditionHi: "The Lord of the second house joins Vaiseshikamsa and is in conjunction with or aspected by Jupiter and Mercury.",
    resultEn: "Annadana Yoga indicates that you will have decent independence in your life in terms of finance and you will also have a generous heart. You tend to be extremely empathetic. You are always ready to help others and never fail to be hospitable even to those people who are often ostracised in society. You will make sure that the people around you are well fed and never have to starve. It might not be much of an exaggeration to say that you will epitomise charity and hospitability.",
    resultHi: "Annadana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 172,
    name: "Parannabhojana Yoga",
    nameHi: "Parannabhojana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the second house is in debilitation or in unfriendly navamsas and aspected by a debilitated planet.",
    conditionHi: "The Lord of the second house is in debilitation or in unfriendly navamsas and aspected by a debilitated planet.",
    resultEn: "Parannabhojana Yoga indicates that the native will have little to no financial independence in their life. You will struggle to make your ends meet daily. Most of the time you find yourself being at the mercy of someone else to even have something to eat. You will tend to ask for food from others and will be hugely dependent on the charity of other people. You might even have to live off of food that had been doled out by others.",
    resultHi: "Parannabhojana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 173,
    name: "Sraddhannabhuktha Yoga",
    nameHi: "Sraddhannabhuktha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn owns the second house, or joins the second Lord. or the second house is aspected by debilitated Saturn.",
    conditionHi: "Saturn owns the second house, or joins the second Lord. or the second house is aspected by debilitated Saturn.",
    resultEn: "Sraddhannabhuktha Yoga indicates that the native has the misfortune of eating food prepared at the time of obsequies. It is generally considered to be a great misfortune by most communities to eat the food during the death ceremony if you are not one of the relatives of the deceased. This social stigma might not mean much to you. Nevertheless, you are likely to experience some sort of discomfort from this.",
    resultHi: "Sraddhannabhuktha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 174,
    name: "Sarpaganda Yoga",
    nameHi: "Sarpaganda Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Rahu joins the second house with Mandi.",
    conditionHi: "Rahu joins the second house with Mandi.",
    resultEn: "Sarpaganda Yoga is a traditional cautionary label associated with exposure to hidden hazards and the need for alertness in unfamiliar environments. Its practical reading should focus on ordinary safety awareness and the relevant planetary and house conditions.",
    resultHi: "Sarpaganda Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 175,
    name: "Vakchalana Yoga",
    nameHi: "Vakchalana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A maleflc owns the second house, joins a cruel navamsa and the second house is devoid of benefic aspect or association.",
    conditionHi: "A maleflc owns the second house, joins a cruel navamsa and the second house is devoid of benefic aspect or association.",
    resultEn: "Vakchalana Yoga indicates that the native has difficulties related to speech. It is highly possible that you will turn out to be a stammerer. This will hinder your progress in terms of your career on many occasions, throughout your life. Stammering makes it difficult for you to express yourself adequately and you might often fail to impress your point upon others, leaving you at a huge disadvantage, especially in roles that require communication and leadership qualities.",
    resultHi: "Vakchalana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 176,
    name: "VishapraYoga Yoga",
    nameHi: "VishapraYoga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The second house is joined and aspected by malefics and the second Lord is in a cruel navamsa aspected by a malefic.",
    conditionHi: "The second house is joined and aspected by malefics and the second Lord is in a cruel navamsa aspected by a malefic.",
    resultEn: "VishapraYoga Yoga indicates that you will have the misfortune of something heinous. Your actions might provoke people even though you do not tend to harm or degrade anybody. People might also envy your success and your prosperity and try to pull you down. However, the ultimate misfortune will be that you will be poisoned by others in an attempt to pull you down once and for all.",
    resultHi: "VishapraYoga Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 177,
    name: "Bhratruvriddhi Yoga",
    nameHi: "Bhratruvriddhi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The third Lord, or Mars, or the third house are joined or aspected by benefics or strong.",
    conditionHi: "The third Lord, or Mars, or the third house are joined or aspected by benefics or strong.",
    resultEn: "Bhratruvriddhi Yoga indicates that you will be extremely happy in your life. This happiness will come from your family. Your family will have strong bonds and you will be lucky to have great relationships with your siblings. Further, your brothers will bring you great joy and happiness as they go on to succeed in their life and bring prosperity not only to themselves but to the entire family as well.",
    resultHi: "Bhratruvriddhi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 178,
    name: "Sodaranasa Yoga",
    nameHi: "Sodaranasa Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars and the third Lord occupies the eighth (third, fifth or seventh) house and are aspected by malefic.",
    conditionHi: "Mars and the third Lord occupies the eighth (third, fifth or seventh) house and are aspected by malefic.",
    resultEn: "Sodaranasa Yoga indicates that you will be the sole son/daughter of your parents. You will be unfortunate to not have the happiness of having siblings. Usually, people who have a brother or a sister to grow up with have great memories to cherish later on in their lives. However, you will be devoid of such experience. Nevertheless, you will find happiness in other things and have other memories to cherish in your life.",
    resultHi: "Sodaranasa Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 179,
    name: "Ekabhagini Yoga",
    nameHi: "Ekabhagini Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mercury, the Lord of the third house, and Mars join the third house, the Moon and Saturn respectively.",
    conditionHi: "Mercury, the Lord of the third house, and Mars join the third house, the Moon and Saturn respectively.",
    resultEn: "Ekabhagini Yoga indicates that you will be blessed with a sister. Your parents might have you or your sister first. Regardless of who the younger one is, you will have the experience of growing up with a lovely sister who will make your life easier for the most part. There is a chance for them to be moody and selfish but it is not guaranteed. Your experiences and your memories with your sister will most likely be quite pleasant.",
    resultHi: "Ekabhagini Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 180,
    name: "Dwadasa Sahodara Yoga",
    nameHi: "Dwadasa Sahodara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The third Lord is in a kendra and exalted Mars joins Jupiter in a thrikona from the third Lord.",
    conditionHi: "The third Lord is in a kendra and exalted Mars joins Jupiter in a thrikona from the third Lord.",
    resultEn: "Dwadasa Sahodara Yoga indicates that you will be blessed with a big family. Depending upon your horoscope and natal chart, you can have several siblings with whom you grow up. This Yoga further indicates that you will be the third sibling out of the twelve brothers and/or sisters that you will have. The huge number of children in a family will come with various benefits. However, if you are not careful, things might have a negative impact on your personal life.",
    resultHi: "Dwadasa Sahodara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 181,
    name: "Sapthasankhya Sahodara Yoga",
    nameHi: "Sapthasankhya Sahodara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the twelfth house joins Mars, and the Moon is in the third with Jupiter, devoid of association with or aspect of Venus.",
    conditionHi: "Lord of the twelfth house joins Mars, and the Moon is in the third with Jupiter, devoid of association with or aspect of Venus.",
    resultEn: "Sapthasankhya Sahodara Yoga indicates that the native will enjoy the company of a lot of siblings. You will likely have seven brothers. Fortunately, the bond that you all will share among yourselves will be pretty strong. It is likely that most of you will have great success in your lives and bring prosperity to not only yourselves but also your family. The best thing about this Yoga is that you will enjoy a prosperous relationship between family members with a diverse set of interests.",
    resultHi: "Sapthasankhya Sahodara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 182,
    name: "Parakrama Yoga",
    nameHi: "Parakrama Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the third house joins a benefic navamsa being aspected by (or conjoined with) benefic planets, and Mars occupies benefic signs.",
    conditionHi: "The Lord of the third house joins a benefic navamsa being aspected by (or conjoined with) benefic planets, and Mars occupies benefic signs.",
    resultEn: "Parakrama Yoga indicates that the native will be extremely brave in their lives. You will have the heart of a lion. People might try to harm or discourage you in your life or your career. However, when you make up your mind, you never back down. Despite this, you are not stubborn. You know when or if you should back down from something. You dare to do the right things, to protect and step up for people and your beliefs. Nevertheless, you should be careful, lest you find yourself being courageous in the wrong field.",
    resultHi: "Parakrama Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 183,
    name: "Yuddha Praveena Yoga",
    nameHi: "Yuddha Praveena Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the navamsa joined by the planet that owns the navamsa in which the third Lord is placed, joins its own vargas.",
    conditionHi: "The Lord of the navamsa joined by the planet that owns the navamsa in which the third Lord is placed, joins its own vargas.",
    resultEn: "Yuddha Praveena Yoga indicates that you will possess a sound mind. Your intellect is something that people respects. You will be able to deduct and plan things precisely. Further, you might even find yourself in the role of a war strategist. You might even become a specialist in this field. Your intelligence and sound judgement will be great assets to you and the people around you.",
    resultHi: "Yuddha Praveena Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 184,
    name: "Yuddhatpoorvadridhachitta Yoga",
    nameHi: "Yuddhatpoorvadridhachitta Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The exalted Lord of the third house joins malefics in movable Rasis or Navamsas.",
    conditionHi: "The exalted Lord of the third house joins malefics in movable Rasis or Navamsas.",
    resultEn: "Yuddhatpoorvadridhachitta Yoga indicates that you will be considered incredibly courageous until your courage is needed. However, this yoga also suggests that it is only until you actively participate in a war that you show courage but as soon as you get into the actual action, you lose your balance of mind, become funky and make an ignominious retreat. People will think you are courageous until you prove them otherwise.",
    resultHi: "Yuddhatpoorvadridhachitta Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 185,
    name: "Yuddhatpaschaddrudha Yoga",
    nameHi: "Yuddhatpaschaddrudha Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the third house occupies a fixed Rasi, a fixed Navamsa and a cruel Shahtiamsa, and the Lord of the Rasi so occupied is in debility.",
    conditionHi: "The Lord of the third house occupies a fixed Rasi, a fixed Navamsa and a cruel Shahtiamsa, and the Lord of the Rasi so occupied is in debility.",
    resultEn: "Yuddhatpaschaddrudha Yoga indicates that you will have true courage. Even though people might not consider you to be a courageous person, you will prove them otherwise when the time comes. Even you might find it astonishing to learn that you are braver than you had imagined yourself to be. You are afraid to join the military and fight in the war. However, once you find yourself on the battlefield, you become incredibly courageous.",
    resultHi: "Yuddhatpaschaddrudha Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 186,
    name: "Satkathadisravana Yoga",
    nameHi: "Satkathadisravana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The third house is a benefic sign aspected by benefic planets and the third Lord joins a benefic amsa.",
    conditionHi: "The third house is a benefic sign aspected by benefic planets and the third Lord joins a benefic amsa.",
    resultEn: "Satkathadisravana Yoga indicates that the native will have the mindset of a scholar. You will tend to find yourself immersed in books of great value in terms of the knowledge that they impart. You will be extremely interested in reading literature of great stature. Not only will you read books, but you will also listen to discourses related to religion and other things such as politics, philosophy, etc.",
    resultHi: "Satkathadisravana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 187,
    name: "Uttama Griha Yoga",
    nameHi: "Uttama Griha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the fourth house joins benefics in a kendra or thrikona.",
    conditionHi: "The Lord of the fourth house joins benefics in a kendra or thrikona.",
    resultEn: "Uttama Griha Yoga indicates that you will possess a good house. Possession of a good house means plenty of positive things for the native. It often results in finding great fortune and the accumulation of tremendous wealth. You will also have success and prosperity in your life. Further, if you put in the effort, you will have a great career as well. Your fortune will also be quite good, owing to your good house.",
    resultHi: "Uttama Griha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 188,
    name: "Vichitra Saudha Prakara Yoga",
    nameHi: "Vichitra Saudha Prakara Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of the fourth and tenth are conjoined together with Saturn and Mars.",
    conditionHi: "The Lords of the fourth and tenth are conjoined together with Saturn and Mars.",
    resultEn: "Vichitra Saudha Prakara Yoga indicates that you will be blessed with a decent amount of wealth. You might even be incredibly wealthy depending upon your efforts and your natal chart. At the least, you will own two mansions. It is unlikely for you to have difficulties in your life due to the lack of resources, especially money. You might also have some luck investing in real estate.",
    resultHi: "Vichitra Saudha Prakara Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 189,
    name: "Ayatna Griha Prapta Yoga",
    nameHi: "Ayatna Griha Prapta Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lords of Lagna and the seventh house occupies Lagna or the fourth house,  aspected by benefics.",
    conditionHi: "Lords of Lagna and the seventh house occupies Lagna or the fourth house,  aspected by benefics.",
    resultEn: "Ayatna Griha Prapta Yoga indicates that you will enjoy the inflow of money or wealth without having to work too hard for it. This can also mean that you will be born with a silver spoon in your mouth. This might also mean that you are extremely fortunate when it comes to wealth. Regardless, you will acquire a substantial amount of property throughout your life. You will own properties especially in the form of real estate which you will come to your possession without much effort.",
    resultHi: "Ayatna Griha Prapta Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 190,
    name: "Ayatna Griha Prapta Yoga",
    nameHi: "Ayatna Griha Prapta Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the ninth is posited in a kendra and the Lord of the fourth is in exaltation, moolathrikona or own house.",
    conditionHi: "The Lord of the ninth is posited in a kendra and the Lord of the fourth is in exaltation, moolathrikona or own house.",
    resultEn: "Ayatna Griha Prapta Yoga indicates that you will enjoy the inflow of money or wealth without having to work too hard for it. This can also mean that you will be born with a silver spoon in your mouth. This might also mean that you are extremely fortunate when it comes to wealth. Regardless, you will acquire a substantial amount of property throughout your life. You will own properties especially in the form of real estate which you will come to your possession without much effort.",
    resultHi: "Ayatna Griha Prapta Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 191,
    name: "Grihanasa Yoga",
    nameHi: "Grihanasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the fourth is in the twelfth house aspected by a malefic.",
    conditionHi: "The Lord of the fourth is in the twelfth house aspected by a malefic.",
    resultEn: "Grihanasa Yoga indicates that the native will suffer tremendous loss concerning real estate. You might have a decent amount of wealth with you and you might invest your wealth in houses. However, this will lead to a great loss. You are likely to lose all your houses in your life to some misfortune. You might experience just one misfortune that will be bad enough to sweep off all your houses at once, or you might also experience a series of misfortunes that will push you to the same situation.",
    resultHi: "Grihanasa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 192,
    name: "Grihanasa Yoga",
    nameHi: "Grihanasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the navamsa occupied by the Lord of the fourth is disposed in the eleventh house.",
    conditionHi: "The Lord of the navamsa occupied by the Lord of the fourth is disposed in the eleventh house.",
    resultEn: "Grihanasa Yoga indicates that the native will suffer tremendous loss concerning real estate. You might have a decent amount of wealth with you and you might invest your wealth in houses. However, this will lead to a great loss. You are likely to lose all your houses in your life to some misfortune. You might experience just one misfortune that will be bad enough to sweep off all your houses at once, or you might also experience a series of misfortunes that will push you to the same situation.",
    resultHi: "Grihanasa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 193,
    name: "Bandhu Pujya Yoga",
    nameHi: "Bandhu Pujya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The benefic Lord of the fourth is aspected by another benefic and Mercury is situated in Lagna.",
    conditionHi: "The benefic Lord of the fourth is aspected by another benefic and Mercury is situated in Lagna.",
    resultEn: "Bandhu Pujya Yoga indicates that you are someone who has a good reputation among your friends and family. You will be respected and adored by the people around you due to your great personality. You may show incredible gestures of love and empathy when the going gets tough. You are someone upon whom people can place their faith and let their guard down. However, it must be mentioned here that you are more revered by the people around you than you are loved, even though the distinction isn’t quite apparent.",
    resultHi: "Bandhu Pujya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 194,
    name: "Bandhu Pujya Yoga",
    nameHi: "Bandhu Pujya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth house or the fourth Lord has the association or aspect of Jupiter.",
    conditionHi: "The fourth house or the fourth Lord has the association or aspect of Jupiter.",
    resultEn: "Bandhu Pujya Yoga indicates that you are someone who has a good reputation among your friends and family. You will be respected and adored by the people around you due to your great personality. You may show incredible gestures of love and empathy when the going gets tough. You are someone upon whom people can place their faith and let their guard down. However, it must be mentioned here that you are more loved by the people around you than you are revered.",
    resultHi: "Bandhu Pujya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 195,
    name: "Bandhubhisthyaktha Yoga",
    nameHi: "Bandhubhisthyaktha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth Lord is associated with malefics or occupies evil shashtiamsas or joins inimical or debilitation signs.",
    conditionHi: "The fourth Lord is associated with malefics or occupies evil shashtiamsas or joins inimical or debilitation signs.",
    resultEn: "Bandhubhisthyaktha Yoga indicates that people will desert you when you need them the most. You may be misunderstood and therefore mistreated by others through no fault of yours. Things might get difficult for you sometimes as you end up displeasing or annoying people without your intention. You will even be misunderstood by your friends and your family.  Your associates and your relatives might never try to understand you as well.",
    resultHi: "Bandhubhisthyaktha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 196,
    name: "Matrudeerghayur Yoga",
    nameHi: "Matrudeerghayur Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A benefic occupies the fourth, the fourth Lord is exalted, and the Moon is strong.",
    conditionHi: "A benefic occupies the fourth, the fourth Lord is exalted, and the Moon is strong.",
    resultEn: "Matrudeerghayur Yoga indicates that you will be blessed with your mother’s company for a long time. Your mother will live a very long life. It is possible that she may even outlive you. This longevity can bring stability to your life. You might even feel like coming home to your mother every once in a while and have a somewhat stress free life. However, if your mother is not kind, you might have to deal with her for quite some time.",
    resultHi: "Matrudeerghayur Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 197,
    name: "Matrudeerghayur Yoga",
    nameHi: "Matrudeerghayur Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the navamsa occupied by the fourth Lord is strong and occupy a kendra from Lagna as well as Chandra Lagna.",
    conditionHi: "The Lord of the navamsa occupied by the fourth Lord is strong and occupy a kendra from Lagna as well as Chandra Lagna.",
    resultEn: "Matrudeerghayur Yoga indicates that you will be blessed with your mother’s company for a long time. Your mother will live a very long life. It is possible that she may even outlive you. This longevity can bring stability to your life. You might even feel like coming home to your mother every once in a while and have a somewhat stress free life. However, if your mother is not kind, you might have to deal with her for quite some time.",
    resultHi: "Matrudeerghayur Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 198,
    name: "Matrunasa Yoga",
    nameHi: "Matrunasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is hemmed in between, associated with or aspected by evil planets.",
    conditionHi: "The Moon is hemmed in between, associated with or aspected by evil planets.",
    resultEn: "Matrunasa Yoga is traditionally read as strain, distance or reduced ease in matters connected with the mother, maternal support and domestic peace. The 4th house, its lord, Moon and Dwadashamsha should be assessed together; nurturing relationships and a stable home environment become important themes.",
    resultHi: "Matrunasa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 199,
    name: "Matrunasa Yoga",
    nameHi: "Matrunasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The planet owning the navamsa, in which the Lord of the navamsa occupied by the fourth Lord is situated is disposed in the sixth, eighth or twelfth house.",
    conditionHi: "The planet owning the navamsa, in which the Lord of the navamsa occupied by the fourth Lord is situated is disposed in the sixth, eighth or twelfth house.",
    resultEn: "Matrunasa Yoga is traditionally read as strain, distance or reduced ease in matters connected with the mother, maternal support and domestic peace. The 4th house, its lord, Moon and Dwadashamsha should be assessed together; nurturing relationships and a stable home environment become important themes.",
    resultHi: "Matrunasa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 200,
    name: "Matrugami Yoga",
    nameHi: "Matrugami Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon or Venus joins a kendra in conjunction with or aspected by a malefic, and an evil planet occupies the fourth house.",
    conditionHi: "The Moon or Venus joins a kendra in conjunction with or aspected by a malefic, and an evil planet occupies the fourth house.",
    resultEn: "Matrunasa Yoga is traditionally read as strain, distance or reduced ease in matters connected with the mother, maternal support and domestic peace. The 4th house, its lord, Moon and Dwadashamsha should be assessed together; nurturing relationships and a stable home environment become important themes.",
    resultHi: "Matrugami Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 201,
    name: "Sahodareesangama Yoga",
    nameHi: "Sahodareesangama Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the seventh house and Venus are in conjunction in the fourth house and are aspected by or associated with malefics or are in cruel shashtiamsas.",
    conditionHi: "The Lord of the seventh house and Venus are in conjunction in the fourth house and are aspected by or associated with malefics or are in cruel shashtiamsas.",
    resultEn: "Sahodareesangama Yoga indicates that the native commits heinous sins just for the sake of the gratification of their bestial instincts. You will have an unhealthy amount of interest in sexual activities and might end up targeting your family members to have sexual relationships with. You might even be guilty of having intercourse with your own sister.",
    resultHi: "Sahodareesangama Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 202,
    name: "Kapata Yoga",
    nameHi: "Kapata Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth house is joined by a malefic and the fourth Lord is associated with or aspected by malefics or is hemmed in between malefic.",
    conditionHi: "The fourth house is joined by a malefic and the fourth Lord is associated with or aspected by malefics or is hemmed in between malefic.",
    resultEn: "Kapata Yoga indicates that you have an extremely diplomatic approach to everything in your life. This diplomacy might lead you into some dignified hypocrisy. However, it is also possible that you practice undignified hypocrisy as well. You will tend to not follow what you strongly preach and only act as if you stand for it. You might also look down upon others and act as if you are better than everybody.",
    resultHi: "Kapata Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 203,
    name: "Kapata Yoga",
    nameHi: "Kapata Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth house is occupied by Sani, Kuja, Rahu and the malefic tenth Lord, who in turn is aspected by malefics.",
    conditionHi: "The fourth house is occupied by Sani, Kuja, Rahu and the malefic tenth Lord, who in turn is aspected by malefics.",
    resultEn: "Kapata Yoga indicates that you may tend to look down upon others and have an extremely diplomatic approach to everything in your life. This diplomacy might lead you into some dignified hypocrisy. However, it is also possible that you practice undignified hypocrisy as well. You will tend to not follow what you strongly preach and only act as if you stand for it. The instructions that you ask others to follow might be completely absent from life.",
    resultHi: "Kapata Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 204,
    name: "Kapata Yoga",
    nameHi: "Kapata Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth Lord joins Saturn, Mandi and Rahu and is aspected by malefics.",
    conditionHi: "The fourth Lord joins Saturn, Mandi and Rahu and is aspected by malefics.",
    resultEn: "Kapata Yoga indicates that you have an extremely diplomatic approach to everything in your life. This diplomacy might lead you into some dignified hypocrisy. However, it is also possible that you practice undignified hypocrisy as well. You will tend to not follow what you strongly preach and only act as if you stand for it. You might also look down upon others and act as if you are better than everybody.",
    resultHi: "Kapata Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 205,
    name: "Nishkapata Yoga",
    nameHi: "Nishkapata Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth house is occupied by a benefic, or a planet in exaltation, friendly or own house, or the fourth house is a benefic sign.",
    conditionHi: "The fourth house is occupied by a benefic, or a planet in exaltation, friendly or own house, or the fourth house is a benefic sign.",
    resultEn: "Nishkapata Yoga indicates that you will be someone who has a pure heart. You are a loving person and either consider everyone as equals or put them above you with immense respect. You hate it when people are being a hypocrite and do not follow what they preach. You also hate it when they act all high and mighty or self-righteous. Further, you also abhor secrecy and want things to be out in the open so that there is no betrayal or cheating.",
    resultHi: "Nishkapata Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 206,
    name: "Nishkapata Yoga",
    nameHi: "Nishkapata Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of Lagna joins the fourth house in conjunction with or aspected by a benefic or occupy Parvata or Uttamamsa.",
    conditionHi: "Lord of Lagna joins the fourth house in conjunction with or aspected by a benefic or occupy Parvata or Uttamamsa.",
    resultEn: "Nishkapata Yoga indicates that you will be someone who has a pure heart. You are a loving person and either consider everyone as equals or put them above you with immense respect. You hate it when people are being a hypocrite and do not follow what they preach. You also hate it when they act all high and mighty or self-righteous. Further, you also abhor secrecy and want things to be out in the open so that there is no betrayal or cheating.",
    resultHi: "Nishkapata Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 207,
    name: "Matru Satrutwa Yoga",
    nameHi: "Matru Satrutwa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mercury, being the Lord of Lagna and the fourth house, must join with or be aspected by a malefic.",
    conditionHi: "Mercury, being the Lord of Lagna and the fourth house, must join with or be aspected by a malefic.",
    resultEn: "Matru Satrutwa Yoga indicates that the native has strong negative feelings against their mother. This might come off from negative experiences with your parents or from misunderstandings that were never cleared on time or adequately. However, it is possible that your mother loves you with all her heart and despite this, you fail to see the good in her. It is unlikely for a cordial relationship to exist between you two.",
    resultHi: "Matru Satrutwa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 208,
    name: "Matru Sneha Yoga",
    nameHi: "Matru Sneha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The first and fourth house have a common Lord, or the Lords of the first and fourth house must be temporal or natural friends or aspected by benefics.",
    conditionHi: "The first and fourth house have a common Lord, or the Lords of the first and fourth house must be temporal or natural friends or aspected by benefics.",
    resultEn: "Matru Sneha Yoga indicates that you and your mother will have a very healthy and cordial relationship with each other. You both will adore each other and care for one another. It is also possible that you and your mother’s relationship will be almost ideal. Noticing all the little and big things that your mother does for you, you will develop immense respect for her. You will further put in all your effort into making her happy which will further strengthen this relationship.",
    resultHi: "Matru Sneha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 209,
    name: "Vahana Yoga",
    nameHi: "Vahana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of Lagna joins the fourth, eleventh or the ninth house.",
    conditionHi: "The Lord of Lagna joins the fourth, eleventh or the ninth house.",
    resultEn: "Vahana Yoga indicates that the native will acquire material comforts and conveyances. You will own vehicles that can range from a bicycle to luxury automobiles depending upon the strength of your horoscope and natal chart. Bicycles and automobiles fit into the modern world quite well which is why these things are more likely to be in your possession. Nevertheless, you might also own horse carriages. Further, the number of vehicles you own also depends upon your natal chart.",
    resultHi: "Vahana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 210,
    name: "Vahana Yoga",
    nameHi: "Vahana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fourth Lord is exalted and the Lord of the exaltation sign occupies a kendra or trikona.",
    conditionHi: "The fourth Lord is exalted and the Lord of the exaltation sign occupies a kendra or trikona.",
    resultEn: "Vahana Yoga indicates that the native will acquire material comforts and conveyances. You will own vehicles that can range from a bicycle to luxury automobiles depending upon the strength of your horoscope and natal chart. Bicycles and automobiles fit into the modern world quite well which is why these things are more likely to be in your possession. Nevertheless, you might also own horse carriages. Further, the number of vehicles you own also depends upon your natal chart.",
    resultHi: "Vahana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 211,
    name: "Anapathya Yoga",
    nameHi: "Anapathya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter, the Lords of Lagna, the seventh and the fifth houses are weak.",
    conditionHi: "Jupiter, the Lords of Lagna, the seventh and the fifth houses are weak.",
    resultEn: "Anapathya Yoga indicates that you will not be blessed with children. You will have some problems in trying to procreate and will most likely have no children. It is only if Jupiter and the fifth Lord is strong in your natal chart, that this Yoga will get modified to some extent. This will increase the chance of you being able to have children. Further, the people in your community might look down upon you if you are unable to have children.",
    resultHi: "Anapathya Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 212,
    name: "Sarpasapa Yoga",
    nameHi: "Sarpasapa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fifth house is occupied by Rahu and aspected by Kuja, or the fifth house being a sign of Mars, is occupied by Rahu.",
    conditionHi: "The fifth house is occupied by Rahu and aspected by Kuja, or the fifth house being a sign of Mars, is occupied by Rahu.",
    resultEn: "Sarpasapa Yoga is described in some traditional compilations as a challenging combination for the 5th-house themes of children, learning and continuity. Its interpretation depends on the 5th lord, Jupiter, benefic protection and Saptamsha; the constructive focus is care, sound judgement and supportive family conditions.",
    resultHi: "Sarpasapa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 213,
    name: "Sarpasapa Yoga",
    nameHi: "Sarpasapa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fifth Lord is in conjunction with Rahu, and Saturn is in the fifth house aspected by or asssociated with the Moon.",
    conditionHi: "The fifth Lord is in conjunction with Rahu, and Saturn is in the fifth house aspected by or asssociated with the Moon.",
    resultEn: "Sarpasapa Yoga is described in some traditional compilations as a challenging combination for the 5th-house themes of children, learning and continuity. Its interpretation depends on the 5th lord, Jupiter, benefic protection and Saptamsha; the constructive focus is care, sound judgement and supportive family conditions.",
    resultHi: "Sarpasapa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 214,
    name: "Sarpasapa Yoga",
    nameHi: "Sarpasapa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The karaka of children in association with Mars, Rahu in Lagna, and the fifth Lord in a dusthana.",
    conditionHi: "The karaka of children in association with Mars, Rahu in Lagna, and the fifth Lord in a dusthana.",
    resultEn: "Sarpasapa Yoga is described in some traditional compilations as a challenging combination for the 5th-house themes of children, learning and continuity. Its interpretation depends on the 5th lord, Jupiter, benefic protection and Saptamsha; the constructive focus is care, sound judgement and supportive family conditions.",
    resultHi: "Sarpasapa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 215,
    name: "Sarpasapa Yoga",
    nameHi: "Sarpasapa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fifth house, being a sign of Mars, is conjoined by Rahu and aspected by or associated with Mercury.",
    conditionHi: "The fifth house, being a sign of Mars, is conjoined by Rahu and aspected by or associated with Mercury.",
    resultEn: "Sarpasapa Yoga is described in some traditional compilations as a challenging combination for the 5th-house themes of children, learning and continuity. Its interpretation depends on the 5th lord, Jupiter, benefic protection and Saptamsha; the constructive focus is care, sound judgement and supportive family conditions.",
    resultHi: "Sarpasapa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 216,
    name: "Pitrusapa Sutakshaya Yoga",
    nameHi: "Pitrusapa Sutakshaya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun occupies the fifth house which is in his place of debilitation, or the amsas of Makara and Kumbha, or in between malefics.",
    conditionHi: "The Sun occupies the fifth house which is in his place of debilitation, or the amsas of Makara and Kumbha, or in between malefics.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 217,
    name: "Matrusapa Sutakshaya Yoga",
    nameHi: "Matrusapa Sutakshaya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The eighth Lord is in the fifth house, the fifth Lord is in the eighth and the Moon and the fourth Lord join the sixth.",
    conditionHi: "The eighth Lord is in the fifth house, the fifth Lord is in the eighth and the Moon and the fourth Lord join the sixth.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 218,
    name: "Bhratrusapa Sutakshaya Yoga",
    nameHi: "Bhratrusapa Sutakshaya Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of Lagna and the fifth house joins the eighth and the Lord of the thirrd house combines with Mars and Rahu in the fifth house.",
    conditionHi: "The Lords of Lagna and the fifth house joins the eighth and the Lord of the thirrd house combines with Mars and Rahu in the fifth house.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 219,
    name: "Pretasapa Yoga",
    nameHi: "Pretasapa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun and Saturn in the fifth house, weak Moon in the seventh house, Rahu in Lagna and Jupiter in the twelfth house.",
    conditionHi: "The Sun and Saturn in the fifth house, weak Moon in the seventh house, Rahu in Lagna and Jupiter in the twelfth house.",
    resultEn: "Pretasapa Yoga indicates that you will experience the loss of your children. This unfortunate experience might come due to many natural reasons. However, it is most likely that you will lose your children due to the curses of Pretas or manes of the dead. Since this Yoga comes with a weak Moon, the chances of your children getting cursed by Pretas increases significantly. A weak Moon is subjected to a series of afflictions and the Moon-Rahu-Saturn connection, in any form, is always indicative of the influences of what is generally known as devils, spirits, ghosts and other destructive denizens.",
    resultHi: "Pretasapa Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 220,
    name: "Bahuputra Yoga",
    nameHi: "Bahuputra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Rahu is in the fifth house, in a Navamsa other than that of Saturn.",
    conditionHi: "Rahu is in the fifth house, in a Navamsa other than that of Saturn.",
    resultEn: "Bahuputra Yoga indicates that you will be blessed with a lot of children. You and your spouse will enjoy a very healthy sexual relationship which will result in frequent sexual activities. The sexual organs of both of you are also healthy which will enable you to have more than one child. It is, however, important that you have proper family planning and not overburden yourself with responsibilities.",
    resultHi: "Bahuputra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 221,
    name: "Bahuputra Yoga",
    nameHi: "Bahuputra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Navamsa occupied by a planet that is in association with the seventh Lord, is in the first, second or fifth house.",
    conditionHi: "The Lord of the Navamsa occupied by a planet that is in association with the seventh Lord, is in the first, second or fifth house.",
    resultEn: "Bahuputra Yoga indicates that you will be blessed with a lot of children. You and your spouse will enjoy a very healthy sexual relationship which will result in frequent sexual activities. The sexual organs of both of you are also healthy which will enable you to have more than one child. It is, however, important that you have proper family planning and not overburden yourself with responsibilities.",
    resultHi: "Bahuputra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 222,
    name: "Dattaputra Yoga",
    nameHi: "Dattaputra Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars and Saturn occupies the fifth house and the Lord of Lagna is in a sign of Mercury, aspected by or in association with the same planet",
    conditionHi: "Mars and Saturn occupies the fifth house and the Lord of Lagna is in a sign of Mercury, aspected by or in association with the same planet",
    resultEn: "Dattaputra Yoga indicates that you will have trouble having children. This unfortunate experience will be shared with your spouse as you two struggle in this regard. The husband will likely have problems in their reproductive power, however, it is not guaranteed and both husband and wife can have problems. Regardless of your inability to have children, you will adopt one or more children which is the highlight of this Yoga.",
    resultHi: "Dattaputra Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 223,
    name: "Dattaputra Yoga",
    nameHi: "Dattaputra Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the seventh house is posited in the eleventh. The fifth Lord joins a benefic and the fifth house is occupied by Mars or Saturn.",
    conditionHi: "The Lord of the seventh house is posited in the eleventh. The fifth Lord joins a benefic and the fifth house is occupied by Mars or Saturn.",
    resultEn: "Dattaputra Yoga indicates that you will have trouble having children. This unfortunate experience will be shared with your spouse as you two struggle in this regard. The husband will likely have problems in their reproductive power, however, it is not guaranteed and both husband and wife can have problems. Regardless of your inability to have children, you will adopt one or more children which is the highlight of this Yoga.",
    resultHi: "Dattaputra Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 224,
    name: "Aputra Yoga",
    nameHi: "Aputra Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the fifth house occupies a dusthana.",
    conditionHi: "The Lord of the fifth house occupies a dusthana.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 225,
    name: "Ekaputra Yoga",
    nameHi: "Ekaputra Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Lord of the fifth house joins a kendra or trikona.",
    conditionHi: "Lord of the fifth house joins a kendra or trikona.",
    resultEn: "Ekaputra Yoga indicates that the native will be blessed with one child. Your child will most likely be a boy. It must be understood here that you will have only a son in your life. It is likely that you will not be able to have more than one child. It is also possible that you will simply not try to have more than children as you or your spouse is content with having just one child. Nevertheless, if you do have more than one child, you might end up losing them.",
    resultHi: "Ekaputra Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 226,
    name: "Suputra Yoga",
    nameHi: "Suputra Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is the Lord of the fifth house and the Sun is occupying a favourable position.",
    conditionHi: "Jupiter is the Lord of the fifth house and the Sun is occupying a favourable position.",
    resultEn: "Suputra Yoga indicates that you will be blessed with a son who will be worthy of your love and affection. Further, it might so happen that the thing that you wish for whole-heartedly will become true. However, this thing can go on to become a source of pain in your life. When the Lord of the fifth house or the fifth house itself has several benefic Vargas, the son will be a beacon of light to your family.",
    resultHi: "Suputra Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 227,
    name: "Kalanirdesat Putra Yoga",
    nameHi: "Kalanirdesat Putra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is in the fifth house and the Lord of the fifth joins Venus.",
    conditionHi: "Jupiter is in the fifth house and the Lord of the fifth joins Venus.",
    resultEn: "Kalanirdesat Putra Yoga indicates that you will be blessed with a son in either your 32nd or your 33rd year. If Jupiter is in the fifth house and Venus is in conjunction with the fifth Lord, the birth of a son in your 32nd or 33rd year is incredibly likely. However, this will only happen if the appropriate directional influences operate at the time the native reaches the above age. Failing to meet this condition will render this Yoga invalid.",
    resultHi: "Kalanirdesat Putra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 228,
    name: "Kalanirdesat Putra Yoga",
    nameHi: "Kalanirdesat Putra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is occupying the ninth house from Lagna and Venus is in the ninth house from Jupiter, in conjunction with the Lord of Lagna.",
    conditionHi: "Jupiter is occupying the ninth house from Lagna and Venus is in the ninth house from Jupiter, in conjunction with the Lord of Lagna.",
    resultEn: "Kalanirdesat Putra Yoga indicates that you will be blessed with a son in your 40th year. If Jupiter is in the ninth house from Lagna and Venus is in the ninth house from Jupiter, the birth of a son in your 40th year is incredibly likely. However, this will only happen if Venus is in the fifth house from Lagna. Further, the appropriate Dasa and Bhukthi must be current as well. Failing to meet this condition will render this Yoga invalid.",
    resultHi: "Kalanirdesat Putra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 229,
    name: "Kalanirdesat Putranasa Yoga",
    nameHi: "Kalanirdesat Putranasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Rahu is occupying the fifth house, the Lord of the fifth is in conjunction with a malefic and Jupiter is debilitated.",
    conditionHi: "Rahu is occupying the fifth house, the Lord of the fifth is in conjunction with a malefic and Jupiter is debilitated.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 230,
    name: "Kalanirdesat Putranasa Yoga",
    nameHi: "Kalanirdesat Putranasa Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Malefics are Jupiter and Lagna.",
    conditionHi: "Malefics are Jupiter and Lagna.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 231,
    name: "Buddhimaturya Yoga",
    nameHi: "Buddhimaturya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fifth Lord, being a benefic, is either being aspected by another benefic or is occupying a benefic sign.",
    conditionHi: "The fifth Lord, being a benefic, is either being aspected by another benefic or is occupying a benefic sign.",
    resultEn: "Buddhimaturya Yoga indicates that you will have great intelligence and a strong character. For this to happen, the fifth Lord must be benefic. Unfortunately, it can only be benefic regarding Vrishabha, Mithuna, Simha, Vrischika, Makara, Kumbha and Meena. This means that if you are born in Mesha, Kataka, Kanya, Thula and Dhanus, you will not benefit from this Yoga.",
    resultHi: "Buddhimaturya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 232,
    name: "Theevrabuddhi Yoga",
    nameHi: "Theevrabuddhi Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the navamsa, in which the Lord of the fifth is placed, is aspected by benefics, and the fifth Lord himself is a benefic.",
    conditionHi: "The Lord of the navamsa, in which the Lord of the fifth is placed, is aspected by benefics, and the fifth Lord himself is a benefic.",
    resultEn: "Theevrabuddhi Yoga indicates that you are likely to be precociously intelligent. You may even turn out to be a genius. You will have plenty of experiences wherein you use your intelligence immaculately. However, whether or not your intellect is noticed is another matter. If you are born to particularly indifferent parents, your intelligence might not be very apparent until you mature enough. If you are fortunate, your intelligence might be noticed quite early on.",
    resultHi: "Theevrabuddhi Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 233,
    name: "Buddhi Jada Yoga",
    nameHi: "Buddhi Jada Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Ascendant is conjoined with or aspected by evil planets, Saturn occupies the fifth house and the Lord of Lagna is bring aspected by Saturn.",
    conditionHi: "The Lord of the Ascendant is conjoined with or aspected by evil planets, Saturn occupies the fifth house and the Lord of Lagna is bring aspected by Saturn.",
    resultEn: "Buddhi Jada Yoga indicates dullness and the lack of intellect in the native. You might find it difficult to understand things and apply your knowledge as quickly as the average person. People might call consider you to be a dunce. Further, if certain astrological elements fall into place, your children might also get the brunt of your dullness. Nevertheless, this Yoga also suggests that you will have little to no problems in your life that can be considered as a trade-off for intellectual bankruptcy.",
    resultHi: "Buddhi Jada Yoga (वैदिक योग) जातक के जीवन में मिश्रित फल देता है; आत्म-प्रयास और सही दिशा से संघर्ष को बड़ी सफलता में परिवर्तित करने की क्षमता प्रदान करता है।",
  },
  {
    id: 234,
    name: "Thrikalagnana Yoga",
    nameHi: "Thrikalagnana Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is occupying Mrudwamsa in its own navamsa, or Gopuramsa and is aspected by a benefic planet.",
    conditionHi: "Jupiter is occupying Mrudwamsa in its own navamsa, or Gopuramsa and is aspected by a benefic planet.",
    resultEn: "Thrikalagnana Yoga indicates that you might get the incredible power of knowing the future. You might develop what people consider to be your third eye. You will have glimpses of the past as well as the future. Even the things which are currently happening in the present might appear before your eyes. However, if you do not fulfil the exact criteria to be in this Yoga, you will struggle to have Mrudwamsa and your visions consistently.",
    resultHi: "Thrikalagnana Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 235,
    name: "Putra Sukha Yoga",
    nameHi: "Putra Sukha Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The fifth house is occupied by Jupiter and Venus, or Mercury is joining the fifth house, or the fifth house happens to be the sign of a benefic. and is occupied by benefic.",
    conditionHi: "The fifth house is occupied by Jupiter and Venus, or Mercury is joining the fifth house, or the fifth house happens to be the sign of a benefic. and is occupied by benefic.",
    resultEn: "Putra Sukha Yoga indicates that you will be blessed with children who will bring happiness to your life beyond your imagination. You might witness the heartache of other parents because of dislike, disobedience or disrespect on the part of grown-up children towards them. However, you must not be discouraged from having children. It is extremely unlikely for these things to happen to you.",
    resultHi: "Putra Sukha Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 236,
    name: "Jara Yoga",
    nameHi: "Jara Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The tenth house is occupied by the Lords of the tenth, second and seventh houses.",
    conditionHi: "The tenth house is occupied by the Lords of the tenth, second and seventh houses.",
    resultEn: "Jara Yoga indicates that you will indulge in adultery and have extra-marital relations with several women. You might develop a distaste for sex with your spouse because of your self-imposed expectations. It might also have something to do with your spouse’s enthusiasm or the lack of it. However, you will likely be of a questionable character and your involvement in adultery will be solely due to your interest in other women physically.",
    resultHi: "Jara Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 237,
    name: "Jarajaputra Yoga",
    nameHi: "Jarajaputra Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Powerful Lords of the fifth and the seventh houses join with the Lord of the sixth house and is aspected by benefics.",
    conditionHi: "Powerful Lords of the fifth and the seventh houses join with the Lord of the sixth house and is aspected by benefics.",
    resultEn: "Jarajaputra Yoga indicates that you will lack the power of procreation. Despite you and your spouse’s incredible efforts, you might not be able to have children which can make your life unhappy. However, it is possible that your spouse will have a son with another person. This will result from your spouse’s illegitimate relationship with that other person. Both you and your spouse will commit adultery and it is most likely you who will push your spouse to commit adultery.",
    resultHi: "Jarajaputra Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 238,
    name: "Bahu Stree Yoga",
    nameHi: "Bahu Stree Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of the Lagna and the seventh house are in conjunction or aspect with each other.",
    conditionHi: "The Lords of the Lagna and the seventh house are in conjunction or aspect with each other.",
    resultEn: "Bahu Stree Yoga indicates that you will have a remarkable sexual appetite which will lead to some questionable practices. You will have a very active sexual life and your appetite will push you to commit adultery. Your spouse will fail to satisfy your needs and you will take refuge in other people. You will have multiple sexual partners and if you are a man, you might even end up marrying several women.",
    resultHi: "Bahu Stree Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 239,
    name: "Satkalatra Yoga",
    nameHi: "Satkalatra Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the seventh house or Venus is joined or is aspected by Jupiter or Mercury.",
    conditionHi: "The Lord of the seventh house or Venus is joined or is aspected by Jupiter or Mercury.",
    resultEn: "Satkalatra Yoga indicates that you will be blessed with a pious spouse. They will be remarkably noble and virtuous. You will be lucky to have them in your life as they will make your life considerably easier. It is unlikely that they will betray you. If you are a man, your wife will follow proper moral etiquette very strictly. They will have discipline, be God-fearing and have a healthy attachment to you.",
    resultHi: "Satkalatra Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 240,
    name: "Bhaga Chumbana Yoga",
    nameHi: "Bhaga Chumbana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the seventh is in the fourth house in conjunction with Venus.",
    conditionHi: "The Lord of the seventh is in the fourth house in conjunction with Venus.",
    resultEn: "Bhaga Chumbana Yoga indicates that you will embrace the peculiarities of life. Even though people find it incredibly annoying or even disgusting at times, you take your time to think about the nuances in weird things. You tend to caress the things which are humiliated or rejected by other people. Further, you also indulge in Bhaga Chumbana, meaning you indulge yourself in oral sex.",
    resultHi: "Bhaga Chumbana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 241,
    name: "Bhagya Yoga",
    nameHi: "Bhagya Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A strong benefic is in Lagna, the third or fifth house, simultaneously aspecting the ninth house.",
    conditionHi: "A strong benefic is in Lagna, the third or fifth house, simultaneously aspecting the ninth house.",
    resultEn: "Bhagya Yoga indicates that you are incredibly fortunate in your life. Even when things go wrong for other people who are mostly in the same situation as you are, you often tend to be the lucky one who escapes the bad experiences. In terms of personality, you are quite free-spirited. You love to indulge yourself in things that provide pleasure. Further, you will also likely be quite rich.",
    resultHi: "Bhagya Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 242,
    name: "Jananatpurvam Pitru Marana Yoga",
    nameHi: "Jananatpurvam Pitru Marana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun is in the sixth, eighth or twelfth house. The Lord of the eighth is in the ninth house. The Lord of the twelfth house in Lagna, and the Lord of the sixth in the fifth house.",
    conditionHi: "The Sun is in the sixth, eighth or twelfth house. The Lord of the eighth is in the ninth house. The Lord of the twelfth house in Lagna, and the Lord of the sixth in the fifth house.",
    resultEn: "Jananatpurvam Pitru Marana Yoga indicates that you will be unfortunate to lose your parents before or during your birth. It is possible that at least one of your parents pass away from unfortunate circumstances. They might get involved in a fatal accident. However, it is also possible that they might die a natural death as well. Although it is rare, you might be born posthumously, several weeks/months after your parents' death in unusual circumstances. It is, however, more likely that your mother might die while giving birth to you. It must be understood that such misfortunes are not guaranteed to occur.",
    resultHi: "Jananatpurvam Pitru Marana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 243,
    name: "Dhatrutwa Yoga",
    nameHi: "Dhatrutwa Yoga (वैदिक योग)",
    quality: "Positive",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the ninth house is exalted, and aspected by a benefic, and the ninth house is occupied by a benefic.",
    conditionHi: "The Lord of the ninth house is exalted, and aspected by a benefic, and the ninth house is occupied by a benefic.",
    resultEn: "Dhatrutwa Yoga indicates that you will be an extremely generous and kind soul. You will have an instinct for generosity. Right from the time of your birth, you will have a tendency of giving away things to the people that needs them more than you do. The level of generosity, in terms of what you give away or what you do, depends upon the strength of the ninth house. Nevertheless, despite how strong your ninth house is, you will make large endowments for charitable purposes without expecting anything in return.",
    resultHi: "Dhatrutwa Yoga (वैदिक योग) जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 244,
    name: "Apakeerti Yoga",
    nameHi: "Apakeerti Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The tenth house is occupied by the Sun and Saturn who joins malefic amsas or is aspected by malefics.",
    conditionHi: "The tenth house is occupied by the Sun and Saturn who joins malefic amsas or is aspected by malefics.",
    resultEn: "Apakeerti Yoga indicates that you might develop a bad reputation among people. This may bring some unhappiness to your life and even disrupt your goals and ambitions if you are not very careful. Fortunately, there might be some relief if Jupiter aspects on the Sun-Saturn combination in the tenth house. However, even though this can act as a powerful antidote to this Yoga, you will still have some sort of a setback in your reputation, even if it is temporary.",
    resultHi: "Apakeerti Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 245,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Three or more planets are in exaltation or own house occupying kendras.",
    conditionHi: "Three or more planets are in exaltation or own house occupying kendras.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 246,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A planet is in debilitation but with bright rays, or retrograde, and occupies favourable positions.",
    conditionHi: "A planet is in debilitation but with bright rays, or retrograde, and occupies favourable positions.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 247,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Two, three or four planets possess Digbala.",
    conditionHi: "Two, three or four planets possess Digbala.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 248,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lagna is Kumbha with Sukra in it and four planets are exalted without occupying evil navamsas or shastiamsas.",
    conditionHi: "The Lagna is Kumbha with Sukra in it and four planets are exalted without occupying evil navamsas or shastiamsas.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 249,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is in Lagna, Jupiter in the fourth house, Venus in the tenth and Saturn exalted or in his own house.",
    conditionHi: "The Moon is in Lagna, Jupiter in the fourth house, Venus in the tenth and Saturn exalted or in his own house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 250,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the sign, a planet is debilitated in, or the planet, that would be exalted there, is in a kendra from the Moon or Lagna.",
    conditionHi: "The Lord of the sign, a planet is debilitated in, or the planet, that would be exalted there, is in a kendra from the Moon or Lagna.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 251,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is in a kendra other than Lagna and aspected by Jupiter and/or another powerful planet.",
    conditionHi: "The Moon is in a kendra other than Lagna and aspected by Jupiter and/or another powerful planet.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 252,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Planets in debilitated Rasis occupies exalted Navamsa.",
    conditionHi: "Planets in debilitated Rasis occupies exalted Navamsa.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 253,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter in Lagna and Mercury in a kendra is aspected respectively by the Lords of the ninth and eleventh house.",
    conditionHi: "Jupiter in Lagna and Mercury in a kendra is aspected respectively by the Lords of the ninth and eleventh house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 254,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn in exaltation or Moolathrikona occupies a kendra or thrikona aspected by the Lord of the tenth house.",
    conditionHi: "Saturn in exaltation or Moolathrikona occupies a kendra or thrikona aspected by the Lord of the tenth house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 255,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon joins Mars in the second or third house and Rahu occupies the fifth house.",
    conditionHi: "The Moon joins Mars in the second or third house and Rahu occupies the fifth house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 256,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord cf the tenth occupies an exalted or friendly navamsa in the ninth house having attained Uttamamsa.",
    conditionHi: "The Lord cf the tenth occupies an exalted or friendly navamsa in the ninth house having attained Uttamamsa.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 257,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is in the fifth house from Lagna and in a kendra from the Moon. The Lagna is a fixed sign and the Lord occupies the tenth house.",
    conditionHi: "Jupiter is in the fifth house from Lagna and in a kendra from the Moon. The Lagna is a fixed sign and the Lord occupies the tenth house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 258,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the navamsa occupied by the Moon is disposed in a quadrant or trine either from Lagna or Mercury.",
    conditionHi: "The Lord of the navamsa occupied by the Moon is disposed in a quadrant or trine either from Lagna or Mercury.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 259,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lagna being Taurus with the Moon in it, Saturn, the Sun and Jupiter occupies the tenth, fourth and seventh houses respectively.",
    conditionHi: "The Lagna being Taurus with the Moon in it, Saturn, the Sun and Jupiter occupies the tenth, fourth and seventh houses respectively.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 260,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Navamsa occupied by a debilitated planet joins a quadrant or trine from Lagna which is a movable sign and the :ord of the Lagna is also in a movable sign.",
    conditionHi: "The Lord of the Navamsa occupied by a debilitated planet joins a quadrant or trine from Lagna which is a movable sign and the :ord of the Lagna is also in a movable sign.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 261,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of Lagna joins a debilitated planet and Rahu and Saturn occupies the tenth house, aspected by the Lord of the ninth.",
    conditionHi: "The Lord of Lagna joins a debilitated planet and Rahu and Saturn occupies the tenth house, aspected by the Lord of the ninth.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 262,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Out of the Lords of the eleventh, the ninth and the second houses, at least one planet is in a kendra from the Moon and Jupiter is the Lord of the second, fifth or the eleventh house.",
    conditionHi: "Out of the Lords of the eleventh, the ninth and the second houses, at least one planet is in a kendra from the Moon and Jupiter is the Lord of the second, fifth or the eleventh house.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 263,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Positive",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter, Mercury, Venus or the Moon joins the ninth, free from combustion and is aspected by or associated with friendly planets.",
    conditionHi: "Jupiter, Mercury, Venus or the Moon joins the ninth, free from combustion and is aspected by or associated with friendly planets.",
    resultEn: "Raja Yoga indicates that the native lives the life of a king. You will most likely become a revered person who has influence over many people. Even if you do not become a ruler yourself, you will be someone who has almost just as much influence and power as an actual ruler. Further, you will be fortunate to have tremendous wealth which will enable you to strengthen your influence.",
    resultHi: "राज योग जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता और दीर्घायु प्रदान करता है। यह योग जीवन में स्थिरता और उन्नति का कारक है।",
  },
  {
    id: 264,
    name: "Galakarna Yoga",
    nameHi: "Galakarna Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The third house is occupied by Mandi and Rahu or by Mars in the shashtiamsa of Preta Puriha.",
    conditionHi: "The third house is occupied by Mandi and Rahu or by Mars in the shashtiamsa of Preta Puriha.",
    resultEn: "Galakarna Yoga indicates that the native suffers from ear troubles. This may or may not lead to the loss of your hearing. If you are fortunate, your ear problems will not be too severe and might extend only to infections and ear pain. However, if you are unfortunate, your infections or other ear problems might make you go deaf. Your deafness can also occur out of nowhere without prior warning or any sort of indication of ear problems.",
    resultHi: "Galakarna Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 265,
    name: "Vrana Yoga",
    nameHi: "Vrana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Arishta",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The sixth Lord, being a malefic, occupies the Lagna, the eighth or the tenth house.",
    conditionHi: "The sixth Lord, being a malefic, occupies the Lagna, the eighth or the tenth house.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 266,
    name: "Sisnavyadhi Yoga",
    nameHi: "Sisnavyadhi Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Chandra",
    source: "Brihat Jataka Ch. 13 / Saravali Ch. 34",
    conditionEn: "Mercury joins Lagna in association with the Lords of the sixth and eighth house.",
    conditionHi: "Mercury joins Lagna in association with the Lords of the sixth and eighth house.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 267,
    name: "Kalatrashanda Yoga",
    nameHi: "Kalatrashanda Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the seventh should join the sixth house with Venus.",
    conditionHi: "The Lord of the seventh should join the sixth house with Venus.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 268,
    name: "Kushtaroga Yoga",
    nameHi: "Kushtaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of Lagna joins the fourth or twelfth house in conjunction with Mars and Mercury.",
    conditionHi: "The Lord of Lagna joins the fourth or twelfth house in conjunction with Mars and Mercury.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 269,
    name: "Kushtaroga Yoga",
    nameHi: "Kushtaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter occupies the sixth house in association with Saturn and the Moon.",
    conditionHi: "Jupiter occupies the sixth house in association with Saturn and the Moon.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 270,
    name: "Kshayaroga Yoga",
    nameHi: "Kshayaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Rahu is in the sixth house, Mandi is in a kendra from Lagna, and the Lord of Lagna is in the eighth house.",
    conditionHi: "Rahu is in the sixth house, Mandi is in a kendra from Lagna, and the Lord of Lagna is in the eighth house.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 271,
    name: "Bandhana Yoga",
    nameHi: "Bandhana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of the Lagna and the sixth house join a kendra or thrikona with Saturn, Rahu or Kethu.",
    conditionHi: "The Lord of the Lagna and the sixth house join a kendra or thrikona with Saturn, Rahu or Kethu.",
    resultEn: "Bandhana Yoga is traditionally associated with restrictions, disputes, institutional pressure or duties that limit personal freedom. Its expression is examined through the 6th, 8th and 12th houses, their lords and benefic protection; lawful conduct and careful documentation are constructive priorities.",
    resultHi: "बंधन योग पारंपरिक रूप से प्रतिबंध, विवाद, संस्थागत दबाव अथवा स्वतंत्रता सीमित करने वाले दायित्वों से जुड़ा है। इसके फल में छठे, आठवें और बारहवें भाव, उनके स्वामी तथा शुभ ग्रहों का संरक्षण देखा जाता है; विधिसम्मत आचरण और दस्तावेज़ी सावधानी उपयोगी हैं।",
  },
  {
    id: 272,
    name: "Karascheda Yoga",
    nameHi: "Karascheda Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn and Jupiter are in the ninth and the third house respectively.",
    conditionHi: "Saturn and Jupiter are in the ninth and the third house respectively.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 273,
    name: "Sirachcheda Yoga",
    nameHi: "Sirachcheda Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lord of thc sixth is in conjunction with Venus while the Sun or Saturn joins Rahu in a cruel shashtiamsa.",
    conditionHi: "The Lord of thc sixth is in conjunction with Venus while the Sun or Saturn joins Rahu in a cruel shashtiamsa.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 274,
    name: "Durmarana Yoga",
    nameHi: "Durmarana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon being aspected by the Lord of Lagna occupies the sixth, eighth or twelfth house in association with Saturn, Mandi or Rahu.",
    conditionHi: "The Moon being aspected by the Lord of Lagna occupies the sixth, eighth or twelfth house in association with Saturn, Mandi or Rahu.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 275,
    name: "Yuddhe Marana Yoga",
    nameHi: "Yuddhe Marana Yoga (वैदिक योग)",
    quality: "Both",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars, being Lord of the 6th or 8th, conjoins the 3rd Lord and Rahu, Saturn or Mandi in cruel amsas.",
    conditionHi: "Mars, being Lord of the 6th or 8th, conjoins the 3rd Lord and Rahu, Saturn or Mandi in cruel amsas.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 276,
    name: "Sanghataka Marana Yoga",
    nameHi: "Sanghataka Marana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Presence of a plethora of evil planets in the eighth house, occupying martian Rasi or Navamsa and joining evil subdivisions.",
    conditionHi: "Presence of a plethora of evil planets in the eighth house, occupying martian Rasi or Navamsa and joining evil subdivisions.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 277,
    name: "Sanghataka Marana Yoga",
    nameHi: "Sanghataka Marana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun, Rahu and Saturn are aspected by the eighth Lord and joins evil amsas.",
    conditionHi: "The Sun, Rahu and Saturn are aspected by the eighth Lord and joins evil amsas.",
    resultEn: "This traditional cautionary yoga is associated with periods of heightened strain, conflict or exposure to hazards. Its practical reading emphasizes alertness, measured action, travel safety and avoiding unnecessary confrontation.",
    resultHi: "यह पारंपरिक सावधानी-सूचक योग तनाव, संघर्ष और जोखिमपूर्ण परिस्थितियों के दौर से जुड़ा है। इसका व्यावहारिक संदेश सतर्कता, सोच-समझकर कार्य, यात्रा-सुरक्षा और अनावश्यक टकराव से बचना है।",
  },
  {
    id: 278,
    name: "Peenasaroga Yoga",
    nameHi: "Peenasaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon, the Saturn and a malefic are in the sixth, eighth and twelfth house respectively. Lagnadhipathi joins malefic Navamsa.",
    conditionHi: "The Moon, the Saturn and a malefic are in the sixth, eighth and twelfth house respectively. Lagnadhipathi joins malefic Navamsa.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 279,
    name: "Pittaroga Yoga",
    nameHi: "Pittaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The sixth house is occupied by the Sun in conjunction with a malefic and further aspected by another malefic.",
    conditionHi: "The sixth house is occupied by the Sun in conjunction with a malefic and further aspected by another malefic.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 280,
    name: "Vikalangapatni Yoga",
    nameHi: "Vikalangapatni Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Venus and Sun occupies the seventh, ninth or fifth house.",
    conditionHi: "Venus and Sun occupies the seventh, ninth or fifth house.",
    resultEn: "This traditional combination points to areas of strain in partnership, intimacy or mutual expectations. The 7th house, its lord, Venus and Navamsha are important; open communication, respect and shared care are constructive responses.",
    resultHi: "यह पारंपरिक योग साझेदारी, निकटता अथवा आपसी अपेक्षाओं में तनाव के क्षेत्रों की ओर संकेत करता है। इसके विवेचन में सप्तम भाव, सप्तमेश, शुक्र और नवांश महत्वपूर्ण हैं; स्पष्ट संवाद, सम्मान और पारस्परिक देखभाल उपयोगी हैं।",
  },
  {
    id: 281,
    name: "Putrakalatraheena Yoga",
    nameHi: "Putrakalatraheena Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The waning Moon is in the fifth house and malefics occupy the twelfth and seventh house along with the Lagna.",
    conditionHi: "The waning Moon is in the fifth house and malefics occupy the twelfth and seventh house along with the Lagna.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 282,
    name: "Bharyasahavyabhichara Yoga",
    nameHi: "Bharyasahavyabhichara Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Dhana",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Venus, Saturn and Mars join the Moon in the seventh house.",
    conditionHi: "Venus, Saturn and Mars join the Moon in the seventh house.",
    resultEn: "This traditional combination points to areas of strain in partnership, intimacy or mutual expectations. The 7th house, its lord, Venus and Navamsha are important; open communication, respect and shared care are constructive responses.",
    resultHi: "यह पारंपरिक योग साझेदारी, निकटता अथवा आपसी अपेक्षाओं में तनाव के क्षेत्रों की ओर संकेत करता है। इसके विवेचन में सप्तम भाव, सप्तमेश, शुक्र और नवांश महत्वपूर्ण हैं; स्पष्ट संवाद, सम्मान और पारस्परिक देखभाल उपयोगी हैं।",
  },
  {
    id: 283,
    name: "Vamsacheda Yoga",
    nameHi: "Vamsacheda Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The tenth, seventh and fourth houses are occupied by the Moon, the Venus and the malefics respectively.",
    conditionHi: "The tenth, seventh and fourth houses are occupied by the Moon, the Venus and the malefics respectively.",
    resultEn: "This traditional combination is associated with strain around family continuity, children or close family responsibilities. The fifth house, its lord, Jupiter and Saptamsha are central to the interpretation; supportive relationships and thoughtful family planning are constructive themes.",
    resultHi: "यह पारंपरिक योग परिवार की निरंतरता, संतान अथवा निकट पारिवारिक उत्तरदायित्वों से जुड़े दबाव का संकेत माना जाता है। इसके विवेचन में पंचम भाव, पंचमेश, गुरु और सप्तमांश प्रमुख हैं; सहयोगपूर्ण संबंध और सुविचारित पारिवारिक निर्णय महत्वपूर्ण विषय हैं।",
  },
  {
    id: 284,
    name: "Guhyaroga Yoga",
    nameHi: "Guhyaroga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon joins malefics in the Navamsa of Cancer or Scorpio.",
    conditionHi: "The Moon joins malefics in the Navamsa of Cancer or Scorpio.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 285,
    name: "Angaheena Yoga",
    nameHi: "Angaheena Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is in the tenth house, Mars is in the seventh house and Saturn is in the second house from the Sun.",
    conditionHi: "The Moon is in the tenth house, Mars is in the seventh house and Saturn is in the second house from the Sun.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 286,
    name: "Swetakushta Yoga",
    nameHi: "Swetakushta Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars and Saturn are in the second and twelfth house respectively. The Moon is in Lagna and the Sun is in the seventh house.",
    conditionHi: "Mars and Saturn are in the second and twelfth house respectively. The Moon is in Lagna and the Sun is in the seventh house.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 287,
    name: "Pisacha Grastha Yoga",
    nameHi: "Pisacha Grastha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Rahu is in Lagna which is in conjunction with the Moon and the malefics join trines.",
    conditionHi: "Rahu is in Lagna which is in conjunction with the Moon and the malefics join trines.",
    resultEn: "Pisacha Grastha Yoga belongs to traditional descriptions of fear, disturbed sleep, apprehension and mental unease. Its astrological discussion centres on the Moon, 4th and 12th houses and their afflictions; calm routines, supportive relationships and appropriate wellbeing support are constructive priorities.",
    resultHi: "Pisacha Grastha Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 288,
    name: "Andha Yoga",
    nameHi: "Andha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun rises in Lagna which is in conjunction with Rahu and malefics are disposed in thrikona.",
    conditionHi: "The Sun rises in Lagna which is in conjunction with Rahu and malefics are disposed in thrikona.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 289,
    name: "Andha Yoga",
    nameHi: "Andha Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Mars, the Moon, Saturn and the Sun occupy the second, sixth, twelfth and eighth house respectively.",
    conditionHi: "Mars, the Moon, Saturn and the Sun occupy the second, sixth, twelfth and eighth house respectively.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 290,
    name: "Vatharoga Yoga",
    nameHi: "Vatharoga Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter is in Lagna and Saturn is in the seventh house.",
    conditionHi: "Jupiter is in Lagna and Saturn is in the seventh house.",
    resultEn: "Traditional descriptions associate this yoga with sensitivity or strain in health and bodily wellbeing. Its astrological discussion concerns the relevant houses, their lords and planetary afflictions; steady routines and timely professional care are constructive priorities.",
    resultHi: "पारंपरिक व्याख्या इस योग को स्वास्थ्य और शारीरिक सहजता से जुड़ी संवेदनशीलता अथवा दबाव से जोड़ती है। इसके ज्योतिषीय विवेचन में संबंधित भाव, भावेश और ग्रह-पीड़ा देखी जाती है; नियमित दिनचर्या और समय पर विशेषज्ञ देखभाल उपयोगी रहती है।",
  },
  {
    id: 291,
    name: "Matibhramana Yoga",
    nameHi: "Matibhramana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Jupiter and Mars occupy the Lagna and the seventh house respectively.",
    conditionHi: "Jupiter and Mars occupy the Lagna and the seventh house respectively.",
    resultEn: "Matibhramana Yoga is traditionally associated with mental restlessness, scattered attention and difficulty maintaining clarity under pressure. The Moon, Mercury, 5th house and their benefic support shape this theme; steady routines, rest and thoughtful decision-making help cultivate balance.",
    resultHi: "Matibhramana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 292,
    name: "Matibhramana Yoga",
    nameHi: "Matibhramana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn is in Lagna and Mars joins the ninth, fifth or seventh house.",
    conditionHi: "Saturn is in Lagna and Mars joins the ninth, fifth or seventh house.",
    resultEn: "Matibhramana Yoga is traditionally associated with mental restlessness, scattered attention and difficulty maintaining clarity under pressure. The Moon, Mercury, 5th house and their benefic support shape this theme; steady routines, rest and thoughtful decision-making help cultivate balance.",
    resultHi: "Matibhramana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 293,
    name: "Matibhramana Yoga",
    nameHi: "Matibhramana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "Saturn occupies the twelfth house with the waning Moon.",
    conditionHi: "Saturn occupies the twelfth house with the waning Moon.",
    resultEn: "Matibhramana Yoga is traditionally associated with mental restlessness, scattered attention and difficulty maintaining clarity under pressure. The Moon, Mercury, 5th house and their benefic support shape this theme; steady routines, rest and thoughtful decision-making help cultivate balance.",
    resultHi: "Matibhramana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 294,
    name: "Matibhramana Yoga",
    nameHi: "Matibhramana Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon and Mercury are in a kendra, aspected by, or conjoined with any other planet.",
    conditionHi: "The Moon and Mercury are in a kendra, aspected by, or conjoined with any other planet.",
    resultEn: "Matibhramana Yoga is traditionally associated with mental restlessness, scattered attention and difficulty maintaining clarity under pressure. The Moon, Mercury, 5th house and their benefic support shape this theme; steady routines, rest and thoughtful decision-making help cultivate balance.",
    resultHi: "Matibhramana Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 295,
    name: "Khalwata Yoga",
    nameHi: "Khalwata Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The ascendant is a malefic sign or Sagittarius or Taurus aspected by malefic planets.",
    conditionHi: "The ascendant is a malefic sign or Sagittarius or Taurus aspected by malefic planets.",
    resultEn: "Khalwata Yoga suggests that you will experience the misfortune of going bald in your life. Even if you take drastic measures to reduce balding, you might not be quite successful in keeping your hair towards the later part of your life. If you put in good efforts, however, you might be able to push the age at which you will go bald. Despite many people considering baldness as a misfortune, you can also take it as something natural that happens to most people which might soften the blow.",
    resultHi: "Khalwata Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 296,
    name: "Nishturabhashi Yoga",
    nameHi: "Nishturabhashi Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Moon is in conjunction with Saturn.",
    conditionHi: "The Moon is in conjunction with Saturn.",
    resultEn: "Nishturabhashi Yoga indicates that you have a sharp tongue. You are likely to be quite straightforward with your opinion and this might end up hurting people’s sentiments. You are harsh not only in your opinions but in your speech in general. You do not sugarcoat your thoughts. While this is a good thing in some cases, you must also try to control it to not hurt people without intention. You might also be very sarcastic.",
    resultHi: "Nishturabhashi Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 297,
    name: "Rajabhrashta Yoga",
    nameHi: "Rajabhrashta Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Lords of Aroodha Lagna and Aroodha Dwadasa are in conjunction.",
    conditionHi: "The Lords of Aroodha Lagna and Aroodha Dwadasa are in conjunction.",
    resultEn: "Rajabhrashta Yoga indicates that you will be subjected to a lot of suffering. People with power and good social standing will exploit their powers to make your life difficult. To live a peaceful life, you might need to take the help of other powerful people. In general, your life is tragic. This can be either from the mistakes that you make throughout your life or from no particular fault of yours. Either way, you need to remain vigilant and make proper connections to live a good life.",
    resultHi: "Rajabhrashta Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 298,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Negative",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The ascendant being Leo, Saturn must be in exaltation occupying a debilitated Navamsa or aspected by benefics.",
    conditionHi: "The ascendant being Leo, Saturn must be in exaltation occupying a debilitated Navamsa or aspected by benefics.",
    resultEn: "Raja Yoga indicates that the native has the fortune of being born into a royal family. However, your lifestyle does not reflect your royalness. Even though you are from a royal family, you will be bereft of fortune. You are not born with a golden spoon in your mouth despite your royal blood. Unlike kings and queens, you also lack a good social position. If you want wealth and respect, you will need to work for it just like the common people without any royal heritage.",
    resultHi: "राज योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 299,
    name: "Raja Yoga",
    nameHi: "राज योग",
    quality: "Negative",
    category: "Raja",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "The Sun must occupy the tenth degree of Libra.",
    conditionHi: "The Sun must occupy the tenth degree of Libra.",
    resultEn: "Raja Yoga indicates that the native has the fortune of being born into a royal family. However, your lifestyle does not reflect your royalness. Even though you are from a royal family, you will be bereft of fortune. You are not born with a golden spoon in your mouth despite your royal blood. Unlike kings and queens, you also lack a good social position. If you want wealth and respect, you will need to work for it just like the common people without any royal heritage.",
    resultHi: "राज योग जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 300,
    name: "Gohanta Yoga",
    nameHi: "Gohanta Yoga (वैदिक योग)",
    quality: "Negative",
    category: "Special",
    source: "Traditional yoga compilation — primary-text citation not verified",
    conditionEn: "A malefic devoid of benefic aspect in a kendra and Jupiter in the 8th house.",
    conditionHi: "A malefic devoid of benefic aspect in a kendra and Jupiter in the 8th house.",
    resultEn: "Gohanta Yoga indicates that you will go on to take up professions that involve cruelty against animals. You may end up as a butcher. While in some places this can bring a bad reputation for you, most places do not judge butchers due to the necessary role that they play in the food habits of most people. People will generally consider you to be humane, unless if you enjoy slaughtering animals just for the sake of it.",
    resultHi: "Gohanta Yoga (वैदिक योग) जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष की स्थिति उत्पन्न कर सकता है। इसके शमन हेतु शास्त्रोक्त उपाय व जप फलदायी होते हैं।",
  },
  {
    id: 301,
    name: "Rajju Yoga",
    nameHi: "रज्जु योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets are in movable signs.",
    conditionHi: "सातों शास्त्रीय ग्रह चर राशियों में हों।",
    resultEn: "Restlessness, travel and earning away from the birthplace are traditional themes.",
    resultHi: "भ्रमण, यात्रा और जन्मस्थान से दूर आजीविका इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 302,
    name: "Musala Yoga",
    nameHi: "मूसल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets are in fixed signs.",
    conditionHi: "सातों शास्त्रीय ग्रह स्थिर राशियों में हों।",
    resultEn: "Steadiness, status, learning and material resources are traditional themes.",
    resultHi: "स्थिरता, प्रतिष्ठा, ज्ञान और भौतिक संसाधन इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 303,
    name: "Nala Yoga",
    nameHi: "नल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets are in dual signs.",
    conditionHi: "सातों शास्त्रीय ग्रह द्विस्वभाव राशियों में हों।",
    resultEn: "Skill, resourcefulness and support for relatives are traditional themes.",
    resultHi: "कौशल, साधन-संपन्नता और संबंधियों का सहयोग इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 304,
    name: "Mala Yoga",
    nameHi: "माला योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "Three kendras are occupied by benefic planets, without malefics occupying those kendras.",
    conditionHi: "तीन केंद्र भाव शुभ ग्रहों से युक्त हों और उन केंद्रों में पाप ग्रह न हों।",
    resultEn: "Comfort, happiness, vehicles and personal distinction are traditional themes.",
    resultHi: "सुख, सुविधा, वाहन और व्यक्तित्व की चमक इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 305,
    name: "Sarpa Yoga",
    nameHi: "सर्प योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "Three kendras are occupied by malefic planets, without benefics occupying those kendras.",
    conditionHi: "तीन केंद्र भाव पाप ग्रहों से युक्त हों और उन केंद्रों में शुभ ग्रह न हों।",
    resultEn: "Struggle, pressure and dependence are traditional themes; the full chart must qualify the result.",
    resultHi: "संघर्ष, दबाव और निर्भरता इसके पारंपरिक संकेत हैं; पूरा चार्ट फल को संशोधित करता है।",
  },
  {
    id: 306,
    name: "Gada Yoga",
    nameHi: "गदा योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy any pair of successive kendras: 1-4, 4-7, 7-10 or 10-1.",
    conditionHi: "सातों ग्रह क्रमागत केंद्रों के किसी एक जोड़े में हों: 1-4, 4-7, 7-10 या 10-1।",
    resultEn: "Effort, learning, discipline and acquisition are traditional themes.",
    resultHi: "प्रयास, अध्ययन, अनुशासन और अर्जन इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 307,
    name: "Sakata Yoga",
    nameHi: "शकट योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets are confined to houses 1 and 7.",
    conditionHi: "सातों शास्त्रीय ग्रह केवल प्रथम और सप्तम भाव में हों।",
    resultEn: "Fluctuation and periods of strain are traditional themes; other chart factors modify the result.",
    resultHi: "उतार-चढ़ाव और कठिन दौर इसके पारंपरिक संकेत हैं; अन्य योग फल बदलते हैं।",
  },
  {
    id: 308,
    name: "Vihaga Yoga",
    nameHi: "विहग योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets are confined to houses 4 and 10.",
    conditionHi: "सातों शास्त्रीय ग्रह केवल चतुर्थ और दशम भाव में हों।",
    resultEn: "Movement, public dealings and activity are traditional themes.",
    resultHi: "गतिशीलता, जनसंपर्क और सक्रियता इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 309,
    name: "Shringataka Yoga",
    nameHi: "शृंगाटक योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy houses 1, 5 and 9.",
    conditionHi: "सातों शास्त्रीय ग्रह प्रथम, पंचम और नवम भावों में हों।",
    resultEn: "Drive, ambition, learning and fortune are traditional themes.",
    resultHi: "उत्साह, महत्वाकांक्षा, विद्या और भाग्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 310,
    name: "Hala Yoga",
    nameHi: "हल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy one of these groups: 2-6-10, 3-7-11 or 4-8-12.",
    conditionHi: "सातों ग्रह इनमें से किसी एक समूह में हों: 2-6-10, 3-7-11 या 4-8-12।",
    resultEn: "Work, service, practical effort and material concerns are traditional themes.",
    resultHi: "कर्म, सेवा, व्यावहारिक प्रयास और भौतिक विषय इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 311,
    name: "Vajra Yoga",
    nameHi: "वज्र योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All natural benefics occupy houses 1 and 7, while all natural malefics occupy houses 4 and 10.",
    conditionHi: "सभी नैसर्गिक शुभ ग्रह प्रथम-सप्तम और सभी नैसर्गिक पाप ग्रह चतुर्थ-दशम भाव में हों।",
    resultEn: "Courage, resilience and a distinctive life pattern are traditional themes.",
    resultHi: "साहस, दृढ़ता और विशिष्ट जीवन-शैली इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 312,
    name: "Yava Yoga",
    nameHi: "यव योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All natural benefics occupy houses 4 and 10, while all natural malefics occupy houses 1 and 7.",
    conditionHi: "सभी नैसर्गिक शुभ ग्रह चतुर्थ-दशम और सभी नैसर्गिक पाप ग्रह प्रथम-सप्तम भाव में हों।",
    resultEn: "Discipline, observance and constructive conduct are traditional themes.",
    resultHi: "अनुशासन, नियम-पालन और रचनात्मक आचरण इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 313,
    name: "Kamala Yoga",
    nameHi: "कमल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the four kendras: 1, 4, 7 and 10.",
    conditionHi: "सातों शास्त्रीय ग्रह चारों केंद्रों: 1, 4, 7 और 10 में हों।",
    resultEn: "Prominence, resources, reputation and constructive action are traditional themes.",
    resultHi: "प्रतिष्ठा, संसाधन, यश और रचनात्मक कर्म इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 314,
    name: "Vapi Yoga",
    nameHi: "वापी योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy all four panaphara houses (2, 5, 8, 11) or all four apoklima houses (3, 6, 9, 12).",
    conditionHi: "सातों ग्रह चारों पणफर भावों (2, 5, 8, 11) या चारों अपोक्लिम भावों (3, 6, 9, 12) में हों।",
    resultEn: "Accumulation, continuity of resources and practical stability are traditional themes.",
    resultHi: "संचय, संसाधनों की निरंतरता और व्यावहारिक स्थिरता इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 315,
    name: "Yupa Yoga",
    nameHi: "यूप योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the four houses beginning from the ascendant: 1-4.",
    conditionHi: "सातों ग्रह लग्न से आरंभ होने वाले चार भावों: 1 से 4 में हों।",
    resultEn: "Study, spiritual observance and disciplined practice are traditional themes.",
    resultHi: "अध्ययन, आध्यात्मिक साधना और अनुशासित आचरण इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 316,
    name: "Sara (Shara) Yoga",
    nameHi: "शर योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy houses 4-7.",
    conditionHi: "सातों शास्त्रीय ग्रह चतुर्थ से सप्तम भावों में हों।",
    resultEn: "Craft, technical work and forceful practical activity are traditional themes.",
    resultHi: "कौशल, तकनीकी कार्य और प्रभावशाली व्यावहारिक गतिविधि इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 317,
    name: "Shakti Yoga",
    nameHi: "शक्ति योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy houses 7-10.",
    conditionHi: "सातों शास्त्रीय ग्रह सप्तम से दशम भावों में हों।",
    resultEn: "Endurance, struggle and determined effort are traditional themes.",
    resultHi: "सहनशक्ति, संघर्ष और दृढ़ प्रयास इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 318,
    name: "Danda Yoga",
    nameHi: "दण्ड योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy houses 10, 11, 12 and 1.",
    conditionHi: "सातों शास्त्रीय ग्रह दशम, एकादश, द्वादश और प्रथम भाव में हों।",
    resultEn: "Responsibility, service and demanding duties are traditional themes.",
    resultHi: "उत्तरदायित्व, सेवा और कठिन कर्तव्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 319,
    name: "Nauka Yoga",
    nameHi: "नौका योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the seven consecutive houses 1-7.",
    conditionHi: "सातों ग्रह लगातार सात भावों 1 से 7 में हों।",
    resultEn: "Livelihood, public contact and material enterprise are traditional themes.",
    resultHi: "आजीविका, जनसंपर्क और भौतिक उद्यम इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 320,
    name: "Koota Yoga",
    nameHi: "कूट योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the seven consecutive houses 4-10.",
    conditionHi: "सातों ग्रह लगातार सात भावों 4 से 10 में हों।",
    resultEn: "Caution, strategy and work under constraints are traditional themes.",
    resultHi: "सावधानी, रणनीति और सीमाओं के भीतर कार्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 321,
    name: "Chatra Yoga",
    nameHi: "छत्र योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the seven consecutive houses 7-1.",
    conditionHi: "सातों ग्रह लगातार सात भावों 7 से 1 में हों।",
    resultEn: "Support, protection and recognition are traditional themes.",
    resultHi: "सहयोग, संरक्षण और मान-सम्मान इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 322,
    name: "Chapa (Dhanushi) Yoga",
    nameHi: "चाप/धनुष योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the seven consecutive houses 10-4.",
    conditionHi: "सातों ग्रह लगातार सात भावों 10 से 4 में हों।",
    resultEn: "Resourcefulness, secrecy and adaptability are traditional themes.",
    resultHi: "साधन-कौशल, गोपनीयता और परिस्थितियों के अनुरूप ढलना इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 323,
    name: "Ardha-Chandra Yoga",
    nameHi: "अर्धचंद्र योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy seven consecutive houses beginning from a non-kendra house.",
    conditionHi: "सातों ग्रह किसी गैर-केंद्र भाव से शुरू होने वाले लगातार सात भावों में हों।",
    resultEn: "Leadership, visibility and strength are traditional themes.",
    resultHi: "नेतृत्व, पहचान और सामर्थ्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 324,
    name: "Chakra Yoga",
    nameHi: "चक्र योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the six alternate houses from the ascendant: 1, 3, 5, 7, 9 and 11.",
    conditionHi: "सातों ग्रह लग्न से विषमांतर भावों: 1, 3, 5, 7, 9 और 11 में हों।",
    resultEn: "Authority, influence and a broad sphere of activity are traditional themes.",
    resultHi: "अधिकार, प्रभाव और व्यापक कार्यक्षेत्र इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 325,
    name: "Samudra Yoga",
    nameHi: "समुद्र योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy the six alternate houses from the 2nd: 2, 4, 6, 8, 10 and 12.",
    conditionHi: "सातों ग्रह द्वितीय भाव से विषमांतर भावों: 2, 4, 6, 8, 10 और 12 में हों।",
    resultEn: "Resources, comforts and accumulation are traditional themes.",
    resultHi: "संसाधन, सुख-सुविधा और संचय इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 326,
    name: "Vallaki (Veena) Yoga",
    nameHi: "वल्लकी/वीणा योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy seven different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह सात अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Art, music, skill and leadership are traditional themes.",
    resultHi: "कला, संगीत, कौशल और नेतृत्व इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 327,
    name: "Dama (Damini) Yoga",
    nameHi: "दाम/दामिनी योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy exactly six different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह ठीक छह अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Generosity, prosperity and helpfulness are traditional themes.",
    resultHi: "उदारता, समृद्धि और परोपकार इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 328,
    name: "Pasha Yoga",
    nameHi: "पाश योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy exactly five different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह ठीक पाँच अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Practical ability, responsibilities and many engagements are traditional themes.",
    resultHi: "व्यावहारिक दक्षता, उत्तरदायित्व और अनेक कार्य-संबंध इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 329,
    name: "Kedara Yoga",
    nameHi: "केदार योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy exactly four different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह ठीक चार अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Productivity, usefulness and grounded work are traditional themes.",
    resultHi: "उत्पादकता, उपयोगिता और जमीन से जुड़े कार्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 330,
    name: "Soola Yoga",
    nameHi: "शूल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy exactly three different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह ठीक तीन अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Intensity, persistence and contest are traditional themes.",
    resultHi: "तीव्रता, दृढ़ता और प्रतिस्पर्धा इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 331,
    name: "Yuga Yoga",
    nameHi: "युग योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "The seven classical planets occupy exactly two different signs; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह ठीक दो अलग-अलग राशियों में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "A concentrated and specialized life pattern is traditionally indicated.",
    resultHi: "एकाग्र और सीमित क्षेत्रों पर केंद्रित जीवन-शैली का पारंपरिक संकेत है।",
  },
  {
    id: 332,
    name: "Gola Yoga",
    nameHi: "गोल योग",
    quality: 'Both',
    category: 'Nabhasa',
    source: 'Brihat Parashara Hora Shastra, Chapter 35, verses 3-17',
    conditionEn: "All seven classical planets occupy one sign; report only when no other Nabhasa yoga is formed.",
    conditionHi: "सातों शास्त्रीय ग्रह एक ही राशि में हों; अन्य नाभस योग बनने पर इसे न दिखाएँ।",
    resultEn: "Concentration, intensity and a narrow field of experience are traditional themes.",
    resultHi: "एकाग्रता, तीव्रता और सीमित अनुभव-क्षेत्र इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 333,
    name: "Subha Yoga",
    nameHi: "शुभ योग",
    quality: 'Positive',
    category: 'Special',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 1–2",
    conditionEn: "A natural benefic occupies the ascendant, the 2nd house, or the 12th house.",
    conditionHi: "लग्न, द्वितीय या द्वादश भाव में नैसर्गिक शुभ ग्रह हो।",
    resultEn: "Traditional texts associate this formation with agreeable speech, conduct and supportive circumstances.",
    resultHi: "शास्त्र इसे मधुर वाणी, सदाचरण और सहायक परिस्थितियों से जोड़ते हैं।",
  },
  {
    id: 334,
    name: "Asubha Yoga",
    nameHi: "अशुभ योग",
    quality: 'Negative',
    category: 'Special',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 1–2",
    conditionEn: "A natural malefic occupies the ascendant, the 2nd house, or the 12th house.",
    conditionHi: "लग्न, द्वितीय या द्वादश भाव में नैसर्गिक पाप ग्रह हो।",
    resultEn: "Traditional texts associate this formation with strain in conduct, speech or circumstances; assess mitigating factors before judging.",
    resultHi: "शास्त्र इसे आचरण, वाणी या परिस्थितियों में तनाव से जोड़ते हैं; निष्कर्ष से पहले शुभ प्रभाव भी देखें।",
  },
  {
    id: 335,
    name: "Chamara Yoga",
    nameHi: "चामर योग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 11–12",
    conditionEn: "The exalted ascendant lord is in a kendra and aspected by Jupiter; alternatively, two benefics occupy the 1st, 7th, 9th or 10th house.",
    conditionHi: "लग्नेश केंद्र में उच्च होकर गुरु की दृष्टि पाए; अथवा प्रथम, सप्तम, नवम या दशम भाव में दो शुभ ग्रह हों।",
    resultEn: "Learning, recognition, eloquence and longevity are traditional indications.",
    resultHi: "विद्या, प्रतिष्ठा, वाक्पटुता और दीर्घायु इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 336,
    name: "Srinatha Yoga",
    nameHi: "श्रीनाथ योग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 17–18",
    conditionEn: "The 7th lord occupies the 10th, while the 10th lord is exalted and conjoined with the 9th lord.",
    conditionHi: "सप्तमेश दशम भाव में हो तथा दशमेश उच्च होकर नवमेश से युत हो।",
    resultEn: "High standing, authority and prosperity are traditional indications.",
    resultHi: "उच्च प्रतिष्ठा, अधिकार और समृद्धि इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 337,
    name: "Sarada Yoga",
    nameHi: "शारद योग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 19–20",
    conditionEn: "The 10th lord occupies the 5th, Mercury is in a kendra and Sun is strong in Leo; additionally, Jupiter or Mercury is trinal to the Moon, or Mars occupies the 11th.",
    conditionHi: "दशमेश पंचम में, बुध केंद्र में और सूर्य सिंह में बलवान हो; साथ में गुरु या बुध चंद्र से त्रिकोण में हो, अथवा मंगल एकादश में हो।",
    resultEn: "Learning, reputation, prosperity and virtuous conduct are traditional indications.",
    resultHi: "विद्या, प्रतिष्ठा, समृद्धि और सदाचरण इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 338,
    name: "Khadga Yoga",
    nameHi: "खड्ग योग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra, Ch. 36, vv. 25–26",
    conditionEn: "The 2nd and 9th lords exchange signs, while the ascendant lord occupies a kendra or trikona.",
    conditionHi: "द्वितीयेश और नवमेश राशि परिवर्तन करें तथा लग्नेश केंद्र या त्रिकोण में हो।",
    resultEn: "Learning, discernment, resources and good fortune are traditional indications.",
    resultHi: "ज्ञान, विवेक, संसाधन और सौभाग्य इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 339,
    name: "Hara Yoga",
    nameHi: "हर योग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra, Chapter 36, verses 35-36",
    conditionEn: "Benefic planets occupy the 4th, 9th and 8th houses counted from the sign occupied by the 7th lord.",
    conditionHi: "सप्तमेश की राशि से चतुर्थ, नवम और अष्टम स्थानों में शुभ ग्रह हों।",
    resultEn: "Happiness, learning and resources are traditional indications in the Trimurti yoga group.",
    resultHi: "त्रिमूर्ति योग समूह में सुख, विद्या और संसाधन इसके पारंपरिक संकेत हैं।",
  },
  {
    id: 340,
    name: "Dharma-Karmadhipati Raja Yoga",
    nameHi: "धर्म-कर्माधिपति राजयोग",
    quality: 'Positive',
    category: 'Raja',
    source: "Brihat Parashara Hora Shastra (Raja Yoga: 9th & 10th lord association)",
    conditionEn: "The lords of the 9th (Dharma) and 10th (Karma) houses conjoin or mutually aspect each other.",
    conditionHi: "नवमेश (धर्म) और दशमेश (कर्म) की युति अथवा परस्पर सप्तम दृष्टि हो।",
    resultEn: "Dharma-Karmadhipati Raja Yoga: Conjunction/Aspect of 9th (Dharma) & 10th (Karma) lords generates authority, recognition, and virtuous deeds.",
    resultHi: "धर्म-कर्माधिपति राजयोग: नवमेश और दशमेश का योग जातक को उच्च पद, सामाजिक सम्मान और पुण्य कर्मों का नेतृत्व दिलाता है।",
  }
];


function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function isKendra(h: number): boolean {
  return h === 1 || h === 4 || h === 7 || h === 10;
}

function isTrikona(h: number): boolean {
  return h === 1 || h === 5 || h === 9;
}

function isDusthana(h: number): boolean {
  return h === 6 || h === 8 || h === 12;
}

export function detectClassicalYogas(chart: ChartData, referenceMs?: number): DetectedClassicalYoga[] {
  const detected: DetectedClassicalYoga[] = [];
  const asc = chart.ascendant;
  const ascSign = asc.signIndex;
  const hasD9 = Boolean(chart.divisionalCharts?.D9?.placements?.length);
  const bhangaChecks = hasD9 ? evaluateBhangaAndD9Gate(chart) : [];
  const refMs = typeof referenceMs === 'number' && Number.isFinite(referenceMs) ? referenceMs : Date.now();
  const offsetMin = chart.offsetMinutesUsed ?? 0;
  
  const byId = new Map<PlanetId, BodyPosition>();
  for (const p of chart.planets) byId.set(p.id as PlanetId, p);

  const sun = byId.get('Sun')!;
  const moon = byId.get('Moon')!;
  const mars = byId.get('Mars')!;
  const mercury = byId.get('Mercury')!;
  const jupiter = byId.get('Jupiter')!;
  const venus = byId.get('Venus')!;
  const saturn = byId.get('Saturn')!;
  const rahu = byId.get('Rahu');
  const ketu = byId.get('Ketu');

  // Helper to add
  const addYoga = (
    id: number,
    strength: 'Supreme' | 'Strong' | 'Moderate' | 'Present',
    participatingPlanets: string[],
    participatingHouses: number[],
    customResultEn?: string,
    customResultHi?: string
  ) => {
    const def = CLASSICAL_YOGAS_KB.find((y) => y.id === id);
    if (!def) return;

    // A yoga is not cancelled merely because one participant is debilitated,
    // combust, or placed in a dusthana. Cancellation and neechabhanga are
    // yoga-specific rules. Until the relevant sutra is evaluated, leave the
    // potency/cancellation fields unset rather than inventing a verdict.

    const sourceByCategory: Record<ClassicalYogaCategory, string> = {
      Mahapurusha: 'Brihat Parashara Hora Shastra (Mahapurusha Yoga rules); Saravali, Ch. 37',
      Chandra: 'Brihat Jataka, Ch. 13; Saravali, Ch. 34',
      Surya: 'Brihat Jataka, Ch. 14; Saravali, Ch. 33',
      Raja: 'Brihat Parashara Hora Shastra; Phaladeepika; Jataka Parijata',
      Dhana: 'Brihat Parashara Hora Shastra; Phaladeepika; Jataka Parijata',
      Viparita: 'Brihat Parashara Hora Shastra; Phaladeepika',
      Nabhasa: 'Brihat Parashara Hora Shastra, Ch. 35–36',
      Arishta: 'Brihat Parashara Hora Shastra; Saravali',
      Special: 'Classical Jyotisha references; verify the individual yoga rule and textual attribution',
    };
    const source = def.source.includes('Classical Vedic Shastra') || def.source.includes('300 Classical Yogas')
      ? sourceByCategory[def.category]
      : def.source;
    const genericHindiResult = def.resultHi.includes('जातक को ऐश्वर्य, प्रतिष्ठा, सुयश, बौद्धिक कुशाग्रता') ||
      def.resultHi.includes('जीवन में आकस्मिक चुनौतियां, मानसिक उद्वेग अथवा संघर्ष');
    const categoryReadingHi: Record<ClassicalYogaCategory, string> = {
      Mahapurusha: 'यह योग संबंधित ग्रह के स्वभाव, गरिमा और केंद्र-स्थिति के अनुसार नेतृत्व, कार्य-कौशल, प्रभाव तथा प्रतिष्ठा के विषयों को उभारता है।',
      Chandra: 'यह योग मन, निर्णय-शक्ति, सामाजिक व्यवहार, प्रतिष्ठा और संसाधनों से जुड़े विषयों को प्रभावित करता है। चंद्रमा तथा सहभागी ग्रहों की स्थिति इसके फल का स्वरूप तय करती है।',
      Surya: 'यह योग आत्मविश्वास, प्रशासनिक क्षमता, कार्य-पहचान, प्रभाव और सार्वजनिक प्रतिष्ठा से जुड़े विषयों को सक्रिय करता है।',
      Raja: 'यह योग संबंधित भावेशों के संबंध से अधिकार, जिम्मेदारी, पद, नेतृत्व और कर्मक्षेत्र में उन्नति के संकेत देता है।',
      Dhana: 'यह योग आय, संचय, पारिवारिक संसाधन और आर्थिक अवसरों से जुड़े विषयों को सक्रिय करता है। धन का स्वरूप संबंधित भावेशों और ग्रहबल से समझा जाता है।',
      Viparita: 'यह योग प्रतिस्पर्धा, ऋण, बाधाओं और परिवर्तनकारी परिस्थितियों से जूझकर आगे बढ़ने की क्षमता से जुड़ा है।',
      Nabhasa: 'यह योग सात शास्त्रीय ग्रहों के राशि-भाव विन्यास से बनने वाली जीवन-शैली, कार्य-पद्धति और प्रमुख प्रवृत्तियों को दर्शाता है।',
      Arishta: 'यह योग संबंधित भावों के विषयों में दबाव, रुकावट या अतिरिक्त सावधानी के संकेत देता है। वास्तविक प्रभाव सहभागी ग्रहों के बल और अन्य सहायक योगों से बदलता है।',
      Special: 'इस योग का फल इसकी विशिष्ट शास्त्रीय शर्त, सहभागी ग्रहों और संबंधित भावों के अनुसार समझा जाता है।',
    };
    const resultHi = customResultHi || (genericHindiResult
      ? `${def.nameHi}: ${categoryReadingHi[def.category]} संबंधित ग्रह ${participatingPlanets.join(', ')} तथा भाव ${participatingHouses.join(', ')} इसके फल का क्षेत्र स्पष्ट करते हैं।`
      : def.resultHi);

    const participantBodies = participatingPlanets
      .map((pid) => byId.get(pid as PlanetId))
      .filter(Boolean) as BodyPosition[];
    const supportingIndications: string[] = [];
    const contradictoryIndications: string[] = [];

    for (const pb of participantBodies) {
      if (['Exalted', 'Moolatrikona', 'Own Sign'].includes(pb.dignity)) {
        supportingIndications.push(`${pb.id} is strong (${pb.dignity} in ${pb.signName}).`);
      }
      if (pb.isVargottama) {
        supportingIndications.push(`${pb.id} is Vargottama (D1 = D9).`);
      }
      if (pb.isCombust) {
        contradictoryIndications.push(`${pb.id} is combust near the Sun, moderating outward expression.`);
      }
      if (pb.dignity === 'Debilitated') {
        const nb = bhangaChecks.find((b) => b.planet === pb.id);
        if (nb && nb.status === 'neechabhanga') {
          supportingIndications.push(nb.noteEn);
        } else {
          contradictoryIndications.push(`${pb.id} is debilitated (${pb.signName}) without clear Neechabhanga cancellation.`);
        }
      }
    }

    const bhangaRuleEvidence: string[] = [];
    if (!hasD9) {
      contradictoryIndications.push('D9 Navamsha data unavailable — divisional confirmation not evaluated.');
    } else {
      for (const pb of participantBodies) {
        const pbChecks = bhangaChecks.filter((b) => b.planet === pb.id);
        for (const chk of pbChecks) {
          bhangaRuleEvidence.push(`${chk.planet} [${chk.status}]: ${chk.noteEn}`);
          if (chk.status === 'd9_weakened') {
            contradictoryIndications.push(chk.noteEn);
          }
        }
      }
    }

    let bhangaStatus: DetectedClassicalYoga['bhangaStatus'];
    let bhangaVerificationStatus: DetectedClassicalYoga['bhangaVerificationStatus'] = !hasD9
      ? 'unavailable'
      : bhangaRuleEvidence.length > 0
        ? 'participant_gate_only'
        : 'unverified';
    let bhangaClassicalSource = !hasD9
      ? 'Unavailable (D9 Navamsha missing; BPHS Neechabhanga & Navamsha gate not evaluated)'
      : bhangaRuleEvidence.length > 0
        ? 'BPHS Neechabhanga & Navamsha participant gate (yoga-specific cancellation sutra unverified)'
        : 'Unverified: no yoga-specific classical Bhanga/cancellation sutra encoded';
    let bhangaReasonEn: string | undefined;
    let bhangaReasonHi: string | undefined;

    // Yoga-specific Bhanga / cancellation sutras (encoded only where classical rule is unambiguous)
    if (hasD9 && [19, 20, 21, 22, 23].includes(def.id) && participantBodies.length === 1) {
      const pb = participantBodies[0];
      const d9Weak = bhangaChecks.some((b) => b.planet === pb.id && b.status === 'd9_weakened');
      if (pb.isCombust || d9Weak) {
        bhangaStatus = 'Partial';
        bhangaVerificationStatus = 'verified';
        bhangaClassicalSource = 'Phaladeepika Ch. 6 / Saravali Ch. 37 (Mahapurusha Yoga combustion & Navamsha strength)';
        bhangaReasonEn = pb.isCombust
          ? `${pb.id} forms ${def.name} but is combust near the Sun, reducing full Mahapurusha manifestation.`
          : `${pb.id} forms ${def.name} in D1 but is weakened in D9 Navamsha, giving partial manifestation.`;
        bhangaReasonHi = pb.isCombust
          ? `${pb.id} द्वारा ${def.nameHi} बनता है, किंतु सूर्य से अस्त होने के कारण पूर्ण फल में कमी आती है।`
          : `${pb.id} D1 में ${def.nameHi} बनाता है, किंतु D9 नवांश में कमजोर होने से आंशिक फल प्राप्त होता है।`;
        bhangaRuleEvidence.push(`Mahapurusha check (${def.name}): ${bhangaReasonEn}`);
      } else {
        bhangaStatus = 'Full';
        bhangaVerificationStatus = 'verified';
        bhangaClassicalSource = 'Brihat Parashara Hora Shastra, Ch. 75; Phaladeepika, Ch. 6';
        bhangaReasonEn = `${pb.id} is non-combust and unweakened in D9 Navamsha — ${def.name} manifests cleanly.`;
        bhangaReasonHi = `${pb.id} अस्त नहीं है और D9 नवांश में भी सुरक्षित है — ${def.nameHi} का पूर्ण फल संभावित है।`;
        bhangaRuleEvidence.push(`Mahapurusha check (${def.name}): ${bhangaReasonEn}`);
      }
    } else if (def.id === 5) {
      // Kemadruma Bhanga (Phaladeepika Ch. 13; Brihat Jataka Ch. 12):
      // Cancelled if any planet (Mars..Saturn) occupies a Kendra from Lagna or Moon, or Jupiter aspects Moon.
      const kendraPlanets = [mars, mercury, jupiter, venus, saturn].filter(
        (p) => isKendra(houseBetween(ascSign, p.signIndex)) || isKendra(houseBetween(moon.signIndex, p.signIndex))
      );
      const jupAspectsMoon = [1, 5, 7, 9].includes(houseBetween(jupiter.signIndex, moon.signIndex));
      if (kendraPlanets.length > 0 || jupAspectsMoon) {
        bhangaStatus = 'Bhanga';
        bhangaVerificationStatus = 'verified';
        bhangaClassicalSource = 'Phaladeepika, Ch. 13 (Kemadruma Bhanga); Brihat Jataka, Ch. 12';
        bhangaReasonEn = kendraPlanets.length > 0
          ? `Kemadruma Bhanga: ${kendraPlanets.map((p) => p.id).join(', ')} in Kendra from Lagna/Moon cancels Kemadruma poverty effects.`
          : 'Kemadruma Bhanga: Jupiter aspects/conjoins Moon, neutralizing Kemadruma Yoga.';
        bhangaReasonHi = kendraPlanets.length > 0
          ? `केमद्रुम भंग: लग्न/चंद्र से केंद्र में ${kendraPlanets.map((p) => p.id).join(', ')} की स्थिति केमद्रुम दोष को भंग करती है।`
          : 'केमद्रुम भंग: चंद्र पर बृहस्पति की शुभ दृष्टि/युति केमद्रुम दोष को शांत करती है।';
        bhangaRuleEvidence.push(bhangaReasonEn);
      } else {
        bhangaStatus = 'Full';
        bhangaVerificationStatus = 'verified';
        bhangaClassicalSource = 'Phaladeepika, Ch. 13; Brihat Jataka, Ch. 12';
        bhangaReasonEn = 'No Kendra planet from Lagna/Moon or Jupiter aspect cancels Kemadruma Yoga.';
        bhangaReasonHi = 'लग्न/चंद्र से केंद्र में ग्रह या गुरु दृष्टि न होने से केमद्रुम योग प्रभावी रहता है।';
        bhangaRuleEvidence.push(bhangaReasonEn);
      }
    }

    const bhangaVerificationNoteEn = !hasD9 && bhangaVerificationStatus === 'unavailable'
      ? 'Unavailable: D9 Navamsha data missing; participant-level Bhanga/D9 gate not evaluated and yoga-specific cancellation verdict unavailable.'
      : bhangaVerificationStatus === 'verified'
        ? bhangaReasonEn!
        : bhangaRuleEvidence.length > 0
          ? 'Participant-level D1/D9 gate evidence recorded; yoga-specific classical cancellation verdict remains unverified.'
          : 'Unverified: no yoga-specific classical cancellation sutra is encoded for this yoga.';
    const bhangaVerificationNoteHi = !hasD9 && bhangaVerificationStatus === 'unavailable'
      ? 'अनुपलब्ध: D9 नवांश डेटा उपलब्ध नहीं है; सहभागी ग्रह स्तर की भंग/D9 जांच और योग-विशिष्ट भंग निर्णय अनुपलब्ध हैं।'
      : bhangaVerificationStatus === 'verified'
        ? bhangaReasonHi!
        : bhangaRuleEvidence.length > 0
          ? 'सहभागी ग्रह स्तर के D1/D9 साक्ष्य दर्ज हैं; योग-विशिष्ट शास्त्रीय भंग निर्णय अभी अप्रमाणित (unverified) है।'
          : 'अप्रमाणित: इस योग के लिए कोई योग-विशिष्ट शास्त्रीय भंग-सूत्र संकलित नहीं है।';

    const dashaPeriods: NonNullable<DetectedClassicalYoga['dashaPeriods']> = [];
    const timeline = chart.vimshottari ?? [];
    const phaseOf = (s: number, e: number): 'current' | 'future' | 'past' =>
      refMs >= s && refMs <= e ? 'current' : refMs < s ? 'future' : 'past';

    for (const md of timeline) {
      const mdRelevant = participatingPlanets.includes(md.lord);
      if (mdRelevant) {
        dashaPeriods.push({
          level: 'MD',
          lord: md.lord,
          startDate: formatEpochMsToLocalIso(md.startMs, offsetMin),
          endDate: formatEpochMsToLocalIso(md.endMs, offsetMin),
          phase: phaseOf(md.startMs, md.endMs),
        });
      }
      for (const ad of md.children ?? []) {
        const adRelevant = participatingPlanets.includes(ad.lord);
        if (adRelevant) {
          dashaPeriods.push({
            level: 'AD',
            lord: `${md.lord}/${ad.lord}`,
            startDate: formatEpochMsToLocalIso(ad.startMs, offsetMin),
            endDate: formatEpochMsToLocalIso(ad.endMs, offsetMin),
            phase: phaseOf(ad.startMs, ad.endMs),
          });
        }
        for (const pd of ad.children ?? []) {
          if (participatingPlanets.includes(pd.lord)) {
            dashaPeriods.push({
              level: 'PD',
              lord: `${md.lord}/${ad.lord}/${pd.lord}`,
              startDate: formatEpochMsToLocalIso(pd.startMs, offsetMin),
              endDate: formatEpochMsToLocalIso(pd.endMs, offsetMin),
              phase: phaseOf(pd.startMs, pd.endMs),
            });
          }
        }
      }
    }

    const currentMatches = dashaPeriods.filter((p) => p.phase === 'current');
    const upcomingMatches = dashaPeriods.filter((p) => p.phase === 'future');
    const pastMatches = dashaPeriods.filter((p) => p.phase === 'past');

    const dashaActivationStatus: DetectedClassicalYoga['dashaActivationStatus'] =
      timeline.length === 0 || dashaPeriods.length === 0
        ? 'unavailable'
        : currentMatches.length > 0
          ? 'active_now'
          : upcomingMatches.length > 0
            ? 'upcoming'
            : 'historical_only';

    const formatPeriods = (items: typeof dashaPeriods) =>
      items.map((p) => `${p.level} ${p.lord} [${p.phase}] (${p.startDate} – ${p.endDate})`).join('; ');

    const dashaActivation =
      dashaActivationStatus === 'active_now'
        ? `Current Activation: ${formatPeriods([...currentMatches.slice(0, 4), ...upcomingMatches.slice(0, 2)])}`
        : dashaActivationStatus === 'upcoming'
          ? `Future Activation: ${formatPeriods(upcomingMatches.slice(0, 4))}`
          : dashaActivationStatus === 'historical_only'
            ? `Historical Activation Only (no current or future window): ${formatPeriods(pastMatches.slice(0, 4))}`
            : 'Unavailable: Vimshottari Dasha timeline missing or no participating planet period computed';

    detected.push({
      id: def.id,
      name: def.name,
      nameHi: def.nameHi,
      category: def.category,
      quality: def.quality,
      strength,
      planets: participatingPlanets,
      houses: participatingHouses,
      source,
      conditionEn: def.conditionEn,
      resultEn: customResultEn || def.resultEn,
      resultHi,
      bhangaStatus,
      bhangaVerificationStatus,
      bhangaClassicalSource,
      bhangaRuleEvidence,
      bhangaReasonEn,
      bhangaReasonHi,
      bhangaVerificationNoteEn,
      bhangaVerificationNoteHi,
      supportingIndications,
      contradictoryIndications,
      dashaActivation,
      dashaActivationStatus,
      dashaPeriods,
    });
  };

  // 1. Pancha Mahapurusha Yogas (19, 20, 21, 22, 23)
  // Ruchaka (22) - Mars
  const marsH = houseBetween(ascSign, mars.signIndex);
  if (isKendra(marsH) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(mars.dignity)) {
    addYoga(22, mars.dignity === 'Exalted' ? 'Supreme' : 'Strong', ['Mars'], [marsH]);
  }
  // Bhadra (23) - Mercury
  const mercH = houseBetween(ascSign, mercury.signIndex);
  if (isKendra(mercH) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(mercury.dignity)) {
    addYoga(23, mercury.dignity === 'Exalted' ? 'Supreme' : 'Strong', ['Mercury'], [mercH]);
  }
  // Hamsa (19) - Jupiter
  const jupH = houseBetween(ascSign, jupiter.signIndex);
  if (isKendra(jupH) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(jupiter.dignity)) {
    addYoga(19, jupiter.dignity === 'Exalted' ? 'Supreme' : 'Strong', ['Jupiter'], [jupH]);
  }
  // Malavya (20) - Venus
  const venH = houseBetween(ascSign, venus.signIndex);
  if (isKendra(venH) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(venus.dignity)) {
    addYoga(20, venus.dignity === 'Exalted' ? 'Supreme' : 'Strong', ['Venus'], [venH]);
  }
  // Sasa (21) - Saturn
  const satH = houseBetween(ascSign, saturn.signIndex);
  if (isKendra(satH) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(saturn.dignity)) {
    addYoga(21, saturn.dignity === 'Exalted' ? 'Supreme' : 'Strong', ['Saturn'], [satH]);
  }

  // 2. Gajakesari Yoga (1) - Jupiter in Kendra from Moon
  const jupFromMoon = houseBetween(moon.signIndex, jupiter.signIndex);
  if (isKendra(jupFromMoon)) {
    const str = jupiter.dignity === 'Exalted' ? 'Supreme' : jupiter.dignity === 'Debilitated' ? 'Present' : 'Strong';
    addYoga(1, str, ['Jupiter', 'Moon'], [houseBetween(ascSign, moon.signIndex), jupH]);
  }

  // 3. Chandra Yogas: Sunapha (2), Anapha (3), Dhurdhua (4), Kemadruma (5)
  const p2ndFromMoon = chart.planets.filter(
    (p) => p.id !== 'Moon' && p.id !== 'Sun' && p.id !== 'Rahu' && p.id !== 'Ketu' && houseBetween(moon.signIndex, p.signIndex) === 2
  );
  const p12thFromMoon = chart.planets.filter(
    (p) => p.id !== 'Moon' && p.id !== 'Sun' && p.id !== 'Rahu' && p.id !== 'Ketu' && houseBetween(moon.signIndex, p.signIndex) === 12
  );
  if (p2ndFromMoon.length > 0 && p12thFromMoon.length > 0) {
    addYoga(4, 'Strong', ['Moon', ...p2ndFromMoon.map(p => p.id), ...p12thFromMoon.map(p => p.id)], [houseBetween(ascSign, moon.signIndex)]);
  } else if (p2ndFromMoon.length > 0) {
    addYoga(2, 'Strong', ['Moon', ...p2ndFromMoon.map(p => p.id)], [houseBetween(ascSign, moon.signIndex)]);
  } else if (p12thFromMoon.length > 0) {
    addYoga(3, 'Strong', ['Moon', ...p12thFromMoon.map(p => p.id)], [houseBetween(ascSign, moon.signIndex)]);
  } else {
    // Check Kemadruma cancellations: planet in Kendra from Lagna or Kendra from Moon
    const kendraFromMoonPlanets = chart.planets.filter(
      (p) => p.id !== 'Moon' && p.id !== 'Rahu' && p.id !== 'Ketu' && isKendra(houseBetween(moon.signIndex, p.signIndex))
    );
    if (kendraFromMoonPlanets.length === 0) {
      addYoga(5, 'Strong', ['Moon'], [houseBetween(ascSign, moon.signIndex)]);
    }
  }

  // 4. Chandra Mangala Yoga (6)
  if (moon.signIndex === mars.signIndex) {
    addYoga(6, 'Moderate', ['Moon', 'Mars'], [houseBetween(ascSign, moon.signIndex)]);
  }

  // 5. Adhi Yoga (7) - Benefics in 6, 7, 8 from Moon
  const beneficsIn678Moon = chart.planets.filter((p) => {
    if (!['Jupiter', 'Venus', 'Mercury'].includes(p.id)) return false;
    const h = houseBetween(moon.signIndex, p.signIndex);
    return h === 6 || h === 7 || h === 8;
  });
  if (beneficsIn678Moon.length >= 2) {
    addYoga(7, beneficsIn678Moon.length === 3 ? 'Supreme' : 'Strong', beneficsIn678Moon.map(p => p.id), [houseBetween(ascSign, moon.signIndex)]);
  }

  // 6. Vasumathi Yoga (9) - Benefics occupy Upachayas (3, 6, 10, 11) from Lagna or Moon
  const beneficsInUpachaya = chart.planets.filter((p) => {
    if (!['Jupiter', 'Venus', 'Mercury'].includes(p.id)) return false;
    const hAsc = houseBetween(ascSign, p.signIndex);
    const hMoon = houseBetween(moon.signIndex, p.signIndex);
    return [3, 6, 10, 11].includes(hAsc) || [3, 6, 10, 11].includes(hMoon);
  });
  if (beneficsInUpachaya.length >= 2) {
    addYoga(9, beneficsInUpachaya.length === 3 ? 'Supreme' : 'Strong', beneficsInUpachaya.map(p => p.id), beneficsInUpachaya.map(p => houseBetween(ascSign, p.signIndex)));
  }

  // 7. Amala Yoga (13) - 10th from Moon or Lagna occupied by Benefic
  const p10thLagna = chart.planets.filter(p => houseBetween(ascSign, p.signIndex) === 10 && ['Jupiter', 'Venus', 'Mercury'].includes(p.id));
  const p10thMoon = chart.planets.filter(p => houseBetween(moon.signIndex, p.signIndex) === 10 && ['Jupiter', 'Venus', 'Mercury'].includes(p.id));
  if (p10thLagna.length > 0 || p10thMoon.length > 0) {
    const planets = [...p10thLagna, ...p10thMoon].map(p => p.id);
    addYoga(13, 'Strong', Array.from(new Set(planets)), [10]);
  }

  // 8. Surya Yogas: Vesi (16), Vasi (17), Obhayachari (18)
  const p2ndFromSun = chart.planets.filter(
    (p) => p.id !== 'Sun' && p.id !== 'Moon' && p.id !== 'Rahu' && p.id !== 'Ketu' && houseBetween(sun.signIndex, p.signIndex) === 2
  );
  const p12thFromSun = chart.planets.filter(
    (p) => p.id !== 'Sun' && p.id !== 'Moon' && p.id !== 'Rahu' && p.id !== 'Ketu' && houseBetween(sun.signIndex, p.signIndex) === 12
  );
  if (p2ndFromSun.length > 0 && p12thFromSun.length > 0) {
    addYoga(18, 'Strong', ['Sun', ...p2ndFromSun.map(p => p.id), ...p12thFromSun.map(p => p.id)], [houseBetween(ascSign, sun.signIndex)]);
  } else if (p2ndFromSun.length > 0) {
    addYoga(16, 'Moderate', ['Sun', ...p2ndFromSun.map(p => p.id)], [houseBetween(ascSign, sun.signIndex)]);
  } else if (p12thFromSun.length > 0) {
    addYoga(17, 'Moderate', ['Sun', ...p12thFromSun.map(p => p.id)], [houseBetween(ascSign, sun.signIndex)]);
  }

  // 9. Budhaditya Yoga (24) - Sun + Mercury in same sign
  if (sun.signIndex === mercury.signIndex) {
    const h = houseBetween(ascSign, sun.signIndex);
    const combust = Math.abs(sun.longitude - mercury.longitude) < 3.5;
    addYoga(24, combust ? 'Moderate' : 'Strong', ['Sun', 'Mercury'], [h]);
  }

  // 10. Viparita Raja Yogas: Harsha (105), Sarala (106), Vimala (107)
  const signLordOf = (h: number): SevenPlanetId => {
    const sIdx = (ascSign + h - 1) % 12;
    return SIGNS[sIdx].lord;
  };

  const l6 = signLordOf(6);
  const l8 = signLordOf(8);
  const l12 = signLordOf(12);

  const pL6 = byId.get(l6 as PlanetId);
  const pL8 = byId.get(l8 as PlanetId);
  const pL12 = byId.get(l12 as PlanetId);

  // Harsha (105): 6th lord in 6th (or 8/12)
  if (pL6) {
    const hL6 = houseBetween(ascSign, pL6.signIndex);
    if (isDusthana(hL6)) {
      addYoga(105, 'Strong', [l6], [hL6]);
    }
  }

  // Sarala (106): 8th lord in 8th (or 6/12)
  if (pL8) {
    const hL8 = houseBetween(ascSign, pL8.signIndex);
    if (isDusthana(hL8)) {
      addYoga(106, 'Strong', [l8], [hL8]);
    }
  }

  // Vimala (107): 12th lord in 12th (or 6/8)
  if (pL12) {
    const hL12 = houseBetween(ascSign, pL12.signIndex);
    if (isDusthana(hL12)) {
      addYoga(107, 'Strong', [l12], [hL12]);
    }
  }

  // 11. Lakshmi Yoga (Dhana Yoga, ID 27): Lagna lord strong + 9th lord in Kendra/Trikona in exalted/own sign
  const l1 = signLordOf(1);
  const l9 = signLordOf(9);
  const pL1 = byId.get(l1 as PlanetId);
  const pL9 = byId.get(l9 as PlanetId);
  if (pL1 && pL9) {
    const h9 = houseBetween(ascSign, pL9.signIndex);
    if ((isKendra(h9) || isTrikona(h9)) && ['Exalted', 'Moolatrikona', 'Own Sign'].includes(pL9.dignity)) {
      addYoga(27, 'Supreme', [l1, l9], [1, h9], 'Lakshmi Yoga: Divine wealth, spiritual grace, and lasting prosperity.', 'लक्ष्मी योग: धन-धान्य, भगवत कृपा और निरंतर समृद्धि का आशीर्वाद।');
    }
  }

  // 12. Dharma-Karmadhipati Raja Yoga (ID 340: 9th + 10th lords together or mutual aspect)
  const l10 = signLordOf(10);
  const pL10 = byId.get(l10 as PlanetId);
  if (pL9 && pL10) {
    const together = pL9.signIndex === pL10.signIndex;
    const opp = houseBetween(pL9.signIndex, pL10.signIndex) === 7;
    if (together || opp) {
      addYoga(340, 'Supreme', [l9, l10], [houseBetween(ascSign, pL9.signIndex), houseBetween(ascSign, pL10.signIndex)], 'Dharma-Karmadhipati Raja Yoga: Conjunction/Aspect of 9th (Dharma) & 10th (Karma) lords generates monumental authority and virtuous deeds.', 'धर्म-कर्माधिपति राजयोग: नवमेश और दशमेश का योग जातक को उच्च पद, सामाजिक सम्मान और पुण्य कर्मों का नेतृत्व दिलाता है।');
    }
  }


  // 13. Nabhasa Yogas (BPHS, Chapter 35): seven classical planets only.
  // Rahu and Ketu are intentionally excluded. Sankhya yogas are suppressed
  // whenever any Ashraya, Dala or Akriti yoga is formed (BPHS 35.16-17).
  const seven = SEVEN_PLANETS.map((id) => byId.get(id)).filter(Boolean) as BodyPosition[];
  if (seven.length === 7) {
    const sevenHouses = seven.map((p) => houseBetween(ascSign, p.signIndex));
    const sevenSigns = seven.map((p) => p.signIndex);
    const occupiedHouses = new Set(sevenHouses);
    const occupiedSigns = new Set(sevenSigns);
    const allIn = (houses: number[]) => sevenHouses.every((h) => houses.includes(h));
    const allInSignModality = (modality: 'Movable' | 'Fixed' | 'Dual') =>
      sevenSigns.every((sign) => SIGNS[sign].modality === modality);
    const addNabhasa = (id: number, label: string, houses = Array.from(occupiedHouses)) => {
      addYoga(
        id,
        'Present',
        seven.map((p) => p.id),
        houses,
        `${label} is formed by the seven classical planets' natal placement pattern.`,
        `${label} सात शास्त्रीय ग्रहों के जन्मकालीन स्थान-विन्यास से बनता है।`
      );
    };
    let nonSankhyaFormed = false;
    const mark = (id: number, label: string, houses?: number[]) => {
      addNabhasa(id, label, houses);
      nonSankhyaFormed = true;
    };

    // Ashraya (3): all seven planets in signs of one modality.
    if (allInSignModality('Movable')) mark(301, 'Rajju Yoga');
    if (allInSignModality('Fixed')) mark(302, 'Musala Yoga');
    if (allInSignModality('Dual')) mark(303, 'Nala Yoga');

    // Dala (2): three occupied kendras populated exclusively by the relevant
    // classical natural benefics/malefics. Mercury and Moon are context-sensitive
    // and therefore do not qualify for this conservative automatic test.
    const kendraHouses = [1, 4, 7, 10];
    const kendraOccupants = seven.filter((p) => kendraHouses.includes(houseBetween(ascSign, p.signIndex)));
    const occupiedKendras = new Set(kendraOccupants.map((p) => houseBetween(ascSign, p.signIndex)));
    const elongation = (moon.longitude - sun.longitude + 360) % 360;
    const waxingMoon = elongation > 0 && elongation < 180;
    const mercuryWithBenefic = chart.planets.some((p) =>
      p.id !== 'Mercury' && p.signIndex === mercury.signIndex && ['Jupiter', 'Venus'].includes(p.id)
    );
    const mercuryWithMalefic = chart.planets.some((p) =>
      p.id !== 'Mercury' && p.signIndex === mercury.signIndex && ['Sun', 'Mars', 'Saturn'].includes(p.id)
    );
    const naturalBenefic = (p: BodyPosition) =>
      ['Jupiter', 'Venus'].includes(p.id) ||
      (p.id === 'Moon' && waxingMoon) ||
      (p.id === 'Mercury' && mercuryWithBenefic && !mercuryWithMalefic);
    const naturalMalefic = (p: BodyPosition) =>
      ['Sun', 'Mars', 'Saturn'].includes(p.id) ||
      (p.id === 'Moon' && !waxingMoon) ||
      (p.id === 'Mercury' && mercuryWithMalefic && !mercuryWithBenefic);
    if (occupiedKendras.size >= 3 && kendraOccupants.every(naturalBenefic)) {
      mark(304, 'Mala Yoga', Array.from(occupiedKendras));
    }
    if (occupiedKendras.size >= 3 && kendraOccupants.every(naturalMalefic)) {
      mark(305, 'Sarpa Yoga', Array.from(occupiedKendras));
    }

    // Akriti (20): house-pattern definitions from BPHS 35.9-15.
    const gadaPairs = [[1, 4], [4, 7], [7, 10], [10, 1]];
    if (gadaPairs.some((pair) => allIn(pair))) mark(306, 'Gada Yoga');
    if (allIn([1, 7])) mark(307, 'Sakata Yoga');
    if (allIn([4, 10])) mark(308, 'Vihaga Yoga');
    if (allIn([1, 5, 9])) mark(309, 'Shringataka Yoga');
    if ([[2, 6, 10], [3, 7, 11], [4, 8, 12]].some((group) => allIn(group))) mark(310, 'Hala Yoga');

    // Vajra / Yava use the traditional benefic-malefic split. Mercury and Moon
    // are left out of the automatic classifier because their nature is conditional.
    const benefics = seven.filter(naturalBenefic);
    const malefics = seven.filter(naturalMalefic);
    const allClassified = benefics.length + malefics.length === seven.length;
    const inHouses = (ps: BodyPosition[], houses: number[]) =>
      ps.length > 0 && ps.every((p) => houses.includes(houseBetween(ascSign, p.signIndex)));
    if (allClassified && inHouses(benefics, [1, 7]) && inHouses(malefics, [4, 10])) {
      mark(311, 'Vajra Yoga');
    } else if (allClassified && inHouses(benefics, [4, 10]) && inHouses(malefics, [1, 7])) {
      mark(312, 'Yava Yoga');
    }

    if (allIn(kendraHouses) && kendraHouses.every((h) => occupiedHouses.has(h))) mark(313, 'Kamala Yoga');
    const panaphara = [2, 5, 8, 11];
    const apoklima = [3, 6, 9, 12];
    if ((allIn(panaphara) && panaphara.every((h) => occupiedHouses.has(h))) ||
        (allIn(apoklima) && apoklima.every((h) => occupiedHouses.has(h)))) {
      mark(314, 'Vapi Yoga');
    }

    const fourHousePatterns = [
      { id: 315, houses: [1, 2, 3, 4], label: 'Yupa Yoga' },
      { id: 316, houses: [4, 5, 6, 7], label: 'Sara Yoga' },
      { id: 317, houses: [7, 8, 9, 10], label: 'Shakti Yoga' },
      { id: 318, houses: [10, 11, 12, 1], label: 'Danda Yoga' },
    ];
    for (const pattern of fourHousePatterns) {
      if (allIn(pattern.houses)) mark(pattern.id, pattern.label);
    }

    const sevenHousePatterns = [
      { id: 319, houses: [1, 2, 3, 4, 5, 6, 7], label: 'Nauka Yoga' },
      { id: 320, houses: [4, 5, 6, 7, 8, 9, 10], label: 'Koota Yoga' },
      { id: 321, houses: [7, 8, 9, 10, 11, 12, 1], label: 'Chatra Yoga' },
      { id: 322, houses: [10, 11, 12, 1, 2, 3, 4], label: 'Chapa Yoga' },
    ];
    for (const pattern of sevenHousePatterns) {
      if (allIn(pattern.houses)) mark(pattern.id, pattern.label);
    }

    // Ardha-Chandra: seven consecutive houses beginning in a non-kendra.
    const ardhaChandraStarts = [2, 3, 5, 6, 8, 9, 11, 12];
    if (ardhaChandraStarts.some((start) =>
      allIn(Array.from({ length: 7 }, (_, i) => ((start + i - 1) % 12) + 1))
    )) mark(323, 'Ardha-Chandra Yoga');

    const chakra = [1, 3, 5, 7, 9, 11];
    const samudra = [2, 4, 6, 8, 10, 12];
    if (allIn(chakra) && chakra.every((h) => occupiedHouses.has(h))) mark(324, 'Chakra Yoga');
    if (allIn(samudra) && samudra.every((h) => occupiedHouses.has(h))) mark(325, 'Samudra Yoga');

    // Sankhya (7): report only when no other Nabhasa group is derivable.
    if (!nonSankhyaFormed) {
      const sankhyaIdByCount: Record<number, number> = {
        1: 332, 2: 331, 3: 330, 4: 329, 5: 328, 6: 327, 7: 326,
      };
      const sankhyaNameByCount: Record<number, string> = {
        1: 'Gola Yoga', 2: 'Yuga Yoga', 3: 'Soola Yoga', 4: 'Kedara Yoga',
        5: 'Pasha Yoga', 6: 'Dama Yoga', 7: 'Vallaki (Veena) Yoga',
      };
      const id = sankhyaIdByCount[occupiedSigns.size];
      if (id) addNabhasa(id, sankhyaNameByCount[occupiedSigns.size]);
    }
  }

  // 14. Additional source-defined yogas from BPHS Chapter 36.
  const inHouse = (p: BodyPosition, h: number) => houseBetween(ascSign, p.signIndex) === h;
  const elongationForChandra = (moon.longitude - sun.longitude + 360) % 360;
  const waxingMoonForBenefic = elongationForChandra > 0 && elongationForChandra < 180;
  const mercuryHasBeneficCompany = chart.planets.some((p) =>
    p.id !== 'Mercury' && p.signIndex === mercury.signIndex && ['Jupiter', 'Venus'].includes(p.id)
  );
  const mercuryHasMaleficCompany = chart.planets.some((p) =>
    p.id !== 'Mercury' && p.signIndex === mercury.signIndex && ['Sun', 'Mars', 'Saturn'].includes(p.id)
  );
  const isNaturalBenefic = (p: BodyPosition) =>
    ['Jupiter', 'Venus'].includes(p.id) ||
    (p.id === 'Moon' && waxingMoonForBenefic) ||
    (p.id === 'Mercury' && mercuryHasBeneficCompany && !mercuryHasMaleficCompany);
  const isNaturalMalefic = (p: BodyPosition) =>
    ['Sun', 'Mars', 'Saturn'].includes(p.id) ||
    (p.id === 'Moon' && !waxingMoonForBenefic) ||
    (p.id === 'Mercury' && mercuryHasMaleficCompany && !mercuryHasBeneficCompany);
  const ascBenefics = chart.planets.filter((p) => inHouse(p, 1) && isNaturalBenefic(p));
  const ascMalefics = chart.planets.filter((p) => inHouse(p, 1) && isNaturalMalefic(p));
  const secondBenefics = chart.planets.filter((p) => inHouse(p, 2) && isNaturalBenefic(p));
  const twelfthBenefics = chart.planets.filter((p) => inHouse(p, 12) && isNaturalBenefic(p));
  const secondMalefics = chart.planets.filter((p) => inHouse(p, 2) && isNaturalMalefic(p));
  const twelfthMalefics = chart.planets.filter((p) => inHouse(p, 12) && isNaturalMalefic(p));
  if (ascBenefics.length || secondBenefics.length || twelfthBenefics.length) {
    const ps = [...ascBenefics, ...secondBenefics, ...twelfthBenefics];
    addYoga(333, 'Moderate', ps.map((p) => p.id), ps.map((p) => houseBetween(ascSign, p.signIndex)));
  }
  if (ascMalefics.length || secondMalefics.length || twelfthMalefics.length) {
    const ps = [...ascMalefics, ...secondMalefics, ...twelfthMalefics];
    addYoga(334, 'Moderate', ps.map((p) => p.id), ps.map((p) => houseBetween(ascSign, p.signIndex)));
  }

  // Chamara: exalted ascendant lord in a kendra with Jupiter's classical 5/7/9 aspect,
  // or two natural benefics in the four houses specified by BPHS 36.11.
  if (pL1) {
    const hL1 = houseBetween(ascSign, pL1.signIndex);
    const jupiterAspect = [5, 7, 9].includes(houseBetween(jupiter.signIndex, pL1.signIndex));
    const chamaraHouses = [1, 7, 9, 10];
    const beneficsForChamara = chart.planets.filter((p) =>
      isNaturalBenefic(p) && chamaraHouses.includes(houseBetween(ascSign, p.signIndex))
    );
    if ((pL1.dignity === 'Exalted' && isKendra(hL1) && jupiterAspect) || beneficsForChamara.length >= 2) {
      const ps = (pL1.dignity === 'Exalted' && isKendra(hL1) && jupiterAspect)
        ? [pL1, jupiter]
        : beneficsForChamara;
      addYoga(335, 'Strong', ps.map((p) => p.id), ps.map((p) => houseBetween(ascSign, p.signIndex)));
    }
  }

  // Srinatha: 7th lord in 10th; 10th lord exalted and joined to 9th lord.
  const l7 = signLordOf(7);
  const pL7 = byId.get(l7 as PlanetId);
  if (pL7 && pL9 && pL10 &&
      houseBetween(ascSign, pL7.signIndex) === 10 &&
      pL10.dignity === 'Exalted' &&
      pL10.signIndex === pL9.signIndex) {
    addYoga(336, 'Strong', [l7, l10, l9], [10, houseBetween(ascSign, pL9.signIndex)]);
  }

  // Sarada: either of the two BPHS Chapter 36 combinations.
  const saradaBase = !!pL10 &&
    houseBetween(ascSign, pL10.signIndex) === 5 &&
    isKendra(mercH) &&
    sun.signIndex === 4; // Sun in Leo, its own sign.
  const jupTrineMoon = isTrikona(houseBetween(moon.signIndex, jupiter.signIndex));
  const mercTrineMoon = isTrikona(houseBetween(moon.signIndex, mercury.signIndex));
  const marsEleventh = houseBetween(ascSign, mars.signIndex) === 11;
  if (saradaBase && (jupTrineMoon || mercTrineMoon || marsEleventh)) {
    const ps: BodyPosition[] = [
      pL10!,
      mercury,
      sun,
      ...(jupTrineMoon ? [jupiter] : mercTrineMoon ? [] : []),
      ...(marsEleventh ? [mars] : []),
      moon,
    ];
    addYoga(337, 'Strong', ps.map((p) => p.id), ps.map((p) => houseBetween(ascSign, p.signIndex)));
  }

  // Khadga: exchange of 2nd/9th lords with lagna lord in kendra/trikona.
  const l2 = signLordOf(2);
  const pL2 = byId.get(l2 as PlanetId);
  if (pL1 && pL2 && pL9) {
    const secondHouseSign = (ascSign + 1) % 12;
    const ninthHouseSign = (ascSign + 8) % 12;
    const exchange = pL2.signIndex === ninthHouseSign && pL9.signIndex === secondHouseSign;
    const hL1 = houseBetween(ascSign, pL1.signIndex);
    if (exchange && (isKendra(hL1) || isTrikona(hL1))) {
      addYoga(338, 'Strong', [l1, l2, l9], [hL1, houseBetween(ascSign, pL2.signIndex), houseBetween(ascSign, pL9.signIndex)]);
    }
  }

  // Hara (Trimurti): benefics in 4th, 9th and 8th from the 7th lord's sign.
  if (pL7) {
    const relativeHouses = [4, 9, 8];
    const haraPlanets = relativeHouses.map((h) => chart.planets.find((p) =>
      isNaturalBenefic(p) && houseBetween(pL7.signIndex, p.signIndex) === h
    )).filter(Boolean) as BodyPosition[];
    if (haraPlanets.length === 3) {
      addYoga(339, 'Strong', [l7, ...haraPlanets.map((p) => p.id)], haraPlanets.map((p) => houseBetween(ascSign, p.signIndex)));
    }
  }


  // Evaluate Yoga-Bhanga / Affliction / Kemadruma Cancellation
  for (const y of detected) {
    if (/kemadruma/i.test(y.name)) {
      const moonInKendra = moon && isKendra(houseBetween(ascSign, moon.signIndex));
      const jupAspectsMoon = jupiter && moon && [5, 7, 9].includes(((moon.signIndex - jupiter.signIndex + 12) % 12) + 1);
      if (moonInKendra || jupAspectsMoon) {
        y.bhangaStatus = 'Bhanga';
        y.bhangaReasonEn = 'Kemadruma Bhanga: Moon in Kendra from Lagna or aspected by Jupiter cancels the isolation.';
        y.bhangaReasonHi = 'केमद्रुम भंग: लग्न से केंद्र में चंद्र या गुरु की दृष्टि से यह दोष भंग होकर राजयोग समान फल देता है।';
        continue;
      }
    }
    if (y.category !== 'Arishta') {
      const combustPlanet = y.planets.find((pid) => {
        if (pid === 'Sun' || pid === 'Rahu' || pid === 'Ketu') return false;
        return byId.get(pid as PlanetId)?.isCombust;
      });
      if (combustPlanet) {
        y.bhangaStatus = 'Partial';
        y.bhangaReasonEn = `${combustPlanet} is combust near Sun — yoga requires sustained effort to manifest fully.`;
        y.bhangaReasonHi = `${combustPlanet} सूर्य से अस्त हैं — योग का पूर्ण फल निरंतर परिश्रम व धैर्य से प्राप्त होता है।`;
        continue;
      }
    }
  }

  return detected;
}
