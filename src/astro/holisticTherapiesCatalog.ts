import type { ChartData, NineGrahaId } from './types';

export interface HolisticModalityCard {
  id: 'reiki' | 'acupressure' | 'aromatherapy' | 'crystal' | 'feng_shui';
  titleEn: string;
  titleHi: string;
  planetFocus: string;
  guidanceEn: string;
  guidanceHi: string;
  practiceEn: string;
  practiceHi: string;
}

const PLANET_MODALITY_MAP: Record<NineGrahaId, {
  chakraEn: string;
  chakraHi: string;
  acupressureEn: string;
  acupressureHi: string;
  aromaEn: string;
  aromaHi: string;
  crystalEn: string;
  crystalHi: string;
}> = {
  Sun: {
    chakraEn: 'Manipura (Solar Plexus Chakra) — golden-yellow Reiki palm placement above navel for vitality & confidence.',
    chakraHi: 'मणिपुर चक्र — नाभि के ऊपर सुनहरी रेकी ऊर्जा से आत्मविश्वास व प्राण-शक्ति वृद्धि।',
    acupressureEn: 'GV-20 (Crown) & Solar Plexus (CV-12) + Right Ring Finger base point (2 min gentle clockwise pressure).',
    acupressureHi: 'GV-20 (सिर का मध्य) एवं दाएँ हाथ की अनामिका के मूल पर 2 मिनट हल्का दबाव।',
    aromaEn: 'Frankincense, Bergamot & Saffron-Cedarwood diffuser at sunrise.',
    aromaHi: 'सूर्योदय पर लोबान (Frankincense), बर्गमॉट या चंदन-केसर सुगंध।',
    crystalEn: 'Sunstone or Citrine on work desk (cleansed in morning sunlight).',
    crystalHi: 'सनस्टोन या सिट्रीन (प्रातःकालीन सूर्य प्रकाश में शुद्ध कर डेस्क पर रखें)।',
  },
  Moon: {
    chakraEn: 'Svadhisthana & Anahata (Sacral & Heart) — soothing silver-white Reiki sweep for emotional calm.',
    chakraHi: 'स्वाधिष्ठान एवं अनाहत चक्र — शीतल चंद्र रेकी से मानसिक शांति व भावनात्मक संतुलन।',
    acupressureEn: 'HT-7 (Shenmen, inner wrist crease) & Yintang (third eye) for sleep & anxiety relief.',
    acupressureHi: 'HT-7 (कलाई का भीतरी बिंदु) एवं आज्ञा चक्र (भौहों के मध्य) पर हल्का दबाव।',
    aromaEn: 'White Jasmine, Chamomile & Sandalwood before sleep.',
    aromaHi: 'शयन से पूर्व चमेली, कैमोमाइल या श्वेत चंदन की सुगंध।',
    crystalEn: 'Moonstone or Selenite near bedside.',
    crystalHi: 'मूनस्टोन या सेलेनाइट (शयनकक्ष के पास रखें)।',
  },
  Mars: {
    chakraEn: 'Muladhara (Root Chakra) — grounding crimson Reiki to stabilize anger & boost courage.',
    chakraHi: 'मूलाधार चक्र — भूमि-तत्व रेकी से क्रोध नियंत्रण व साहस संतुलन।',
    acupressureEn: 'LI-4 (Hegu, web between thumb & index finger) & LV-3 (top of foot) for heat/blood flow.',
    acupressureHi: 'LI-4 (अंगूठे व तर्जनी के मध्य) एवं LV-3 बिंदु पर 1-2 मिनट दबाव।',
    aromaEn: 'Rosemary, Ginger & Vetiver (Khus) for grounded stamina.',
    aromaHi: 'रोज़मेरी, खस (Vetiver) या दालचीनी की ताजगी भरी सुगंध।',
    crystalEn: 'Red Jasper or Carnelian.',
    crystalHi: 'रेड जैस्पर या कार्नेलियन।',
  },
  Mercury: {
    chakraEn: 'Vishuddha (Throat Chakra) — clear emerald-blue Reiki for speech, focus & nervous calm.',
    chakraHi: 'विशुद्ध चक्र — कंठ व वाणी शुद्धि, एकाग्रता एवं तंत्रिका तंत्र शांति हेतु रेकी।',
    acupressureEn: 'PC-6 (Neiguan, 3 fingers below inner wrist) & Little Finger tip reflex point.',
    acupressureHi: 'PC-6 (कलाई से तीन अंगुल नीचे) एवं कनिष्ठा उंगली के अग्रभाग पर दबाव।',
    aromaEn: 'Peppermint, Basil (Tulsi) & Lemon Verbena during study/work.',
    aromaHi: 'अध्ययन/कार्य के समय पेपरमिंट, तुलसी या लेमन ऑयल।',
    crystalEn: 'Green Aventurine or Fluorite on study/office desk.',
    crystalHi: 'ग्रीन एवेंट्यूरिन या फ्लोराइट (अध्ययन मेज पर)।',
  },
  Jupiter: {
    chakraEn: 'Ajna & Sahasrara (Third Eye & Crown) — warm golden Reiki for wisdom & grace.',
    chakraHi: 'आज्ञा एवं सहस्रार चक्र — ज्ञान, विवेक व गुरु कृपा हेतु स्वर्णिम रेकी।',
    acupressureEn: 'ST-36 (Zusanli, 4 fingers below kneecap) & Index Finger base reflex point.',
    acupressureHi: 'ST-36 (घुटने के नीचे) एवं तर्जनी उंगली के मूल बिंदु पर दबाव।',
    aromaEn: 'Sandalwood, Turmeric-Cedar & Lotus for meditation.',
    aromaHi: 'ध्यान व पूजा के समय चंदन, देवदार या कमल की सुगंध।',
    crystalEn: 'Yellow Citrine or Tiger’s Eye.',
    crystalHi: 'सिट्रीन या टाइगर्स आई।',
  },
  Venus: {
    chakraEn: 'Anahata (Heart Chakra) — rose-pink Reiki for harmony, beauty & relationship warmth.',
    chakraHi: 'अनाहत (हृदय) चक्र — प्रेम, सौंदर्य और संबंधों में मधुरता हेतु रेकी।',
    acupressureEn: 'CV-17 (Center of chest) & Thumb-base Venus mount reflexology.',
    acupressureHi: 'CV-17 (वक्ष का मध्य) एवं अंगूठे के मूल (शुक्र पर्वत) पर हल्की मालिश।',
    aromaEn: 'Rose Otto, Ylang-Ylang & Vanilla-Jasmine.',
    aromaHi: 'गुलाब (Rose), यलंग-यलंग या चमेली की सुगंध।',
    crystalEn: 'Rose Quartz in living area or bedroom.',
    crystalHi: 'रोज़ क्वार्ट्ज़ (शयनकक्ष या बैठक कक्ष में)।',
  },
  Saturn: {
    chakraEn: 'Muladhara (Root) & Spine Sweep — slow grounding Reiki for joints, patience & karma.',
    chakraHi: 'मूलाधार एवं मेरुदंड रेकी — जोड़ों के स्वास्थ्य, धैर्य व दीर्घकालिक स्थिरता हेतु।',
    acupressureEn: 'KD-1 (Yongquan, sole of foot center) & Middle Finger base for grounding.',
    acupressureHi: 'KD-1 (पैर के तलवे का मध्य) एवं मध्यमा उंगली के आधार पर मालिश।',
    aromaEn: 'Cedarwood, Myrrh & Patchouli on Saturday evenings.',
    aromaHi: 'शनिवार संध्या को देवदार (Cedarwood), लोबान या पचौली सुगंध।',
    crystalEn: 'Amethyst or Black Tourmaline near entrance/desk.',
    crystalHi: 'अमेथिस्ट या ब्लैक टूमलाइन।',
  },
  Rahu: {
    chakraEn: 'Ajna (Third Eye) Grounding — indigo-violet Reiki sweep to clear mental fog & overthinking.',
    chakraHi: 'आज्ञा चक्र — मानसिक भ्रम व अति-चिंतन शांत करने हेतु रेकी।',
    acupressureEn: 'GB-20 (Base of skull) & Ear-lobe grounding massage.',
    acupressureHi: 'GB-20 (सिर के पिछले आधार पर) एवं कान की लोलक की हल्की मालिश।',
    aromaEn: 'Eucalyptus, Camphor & Lavender for mental clarity.',
    aromaHi: 'नीलगिरी (Eucalyptus), कपूर या लैवेंडर की शुद्ध सुगंध।',
    crystalEn: 'Labradorite or Smoky Quartz.',
    crystalHi: 'लैब्राडोराइट या स्मोकी क्वार्ट्ज़।',
  },
  Ketu: {
    chakraEn: 'Sahasrara (Crown Chakra) — quiet white-violet Reiki for spiritual insight & detachment.',
    chakraHi: 'सहस्रार चक्र — आध्यात्मिक शांति, ध्यान व वैराग्य संतुलन हेतु रेकी।',
    acupressureEn: 'SP-6 (4 fingers above inner ankle) & Foot arch reflexology.',
    acupressureHi: 'SP-6 (टखने के ऊपर) एवं पैर के तलवे के मध्य भाग पर दबाव।',
    aromaEn: 'Myrrh, Palo Santo / Nag Champa & Sacred Basil.',
    aromaHi: 'लोबान, नागचंपा या पवित्र तुलसी सुगंध।',
    crystalEn: 'Clear Quartz or Cat’s Eye Quartz.',
    crystalHi: 'स्फटिक (Clear Quartz)।',
  },
};

export function evaluateHolisticTherapies(chart: ChartData): HolisticModalityCard[] {
  const birthYear = Number(chart.input.date.slice(0, 4)) || 1990;
  // Classical Feng Shui Kua Number (simplified universal formula based on year digits)
  const lastTwo = birthYear % 100;
  const digitSum = (n: number): number => {
    let s = n;
    while (s >= 10) s = Math.floor(s / 10) + (s % 10);
    return s;
  };
  const kua = Math.max(1, Math.min(9, (11 - digitSum(lastTwo)) % 9 || 9));
  const eastGroup = [1, 3, 4, 9].includes(kua);

  const ascIdx = chart.ascendant.signIndex;
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const lagnaLord = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'][ascIdx] as NineGrahaId;
  const focusPlanet = (moon?.id === 'Moon' ? lagnaLord : 'Moon') as NineGrahaId;
  const m = PLANET_MODALITY_MAP[focusPlanet];

  return [
    {
      id: 'reiki',
      titleEn: 'Reiki & 7-Chakra Balancing',
      titleHi: 'रेकी एवं सप्त-चक्र संतुलन',
      planetFocus: `${focusPlanet} (Lagna Lord)`,
      guidanceEn: m.chakraEn,
      guidanceHi: m.chakraHi,
      practiceEn: '10–15 minutes of slow palm hovering + deep abdominal breathing before sleep.',
      practiceHi: 'शयन पूर्व 10-15 मिनट शांत श्वास के साथ चक्रों पर हथेली रखकर ऊर्जा ध्यान।',
    },
    {
      id: 'acupressure',
      titleEn: 'Acupressure & Reflexology Points',
      titleHi: 'एक्यूप्रेशर एवं हस्त/पाद रिफ्लेक्सोलॉजी',
      planetFocus: `${focusPlanet} Meridian`,
      guidanceEn: m.acupressureEn,
      guidanceHi: m.acupressureHi,
      practiceEn: 'Apply gentle, steady thumb pressure for 60–90 seconds per point without pain.',
      practiceHi: 'प्रत्येक बिंदु पर बिना दर्द के 60-90 सेकंड तक धीमा व स्थिर दबाव दें।',
    },
    {
      id: 'aromatherapy',
      titleEn: 'Aromatherapy & Planetary Oils',
      titleHi: 'अरोमाथेरेपी एवं ग्रहीय सुगंध चिकित्सा',
      planetFocus: `${focusPlanet} Aroma`,
      guidanceEn: m.aromaEn,
      guidanceHi: m.aromaHi,
      practiceEn: 'Diffuse 2–3 drops in water or apply diluted oil to wrists/meditation corner.',
      practiceHi: 'डिफ्यूज़र में 2-3 बूंदें डालें या ध्यान कक्ष को सुगंधित रखें।',
    },
    {
      id: 'crystal',
      titleEn: 'Crystal & Mineral Therapy',
      titleHi: 'क्रिस्टल एवं उपरत्न चिकित्सा',
      planetFocus: `${focusPlanet} Crystal`,
      guidanceEn: m.crystalEn,
      guidanceHi: m.crystalHi,
      practiceEn: 'Cleanse weekly with clean water or moonlight/sunlight; set clear intention.',
      practiceHi: 'सप्ताह में एक बार स्वच्छ जल या चांदनी/धूप से शुद्ध कर उपयोग करें।',
    },
    {
      id: 'feng_shui',
      titleEn: `Feng Shui (Kua #${kua} · ${eastGroup ? 'East' : 'West'} Group)`,
      titleHi: `फेंग शुई (कुआ #${kua} · ${eastGroup ? 'पूर्व' : 'पश्चिम'} समूह)`,
      planetFocus: `Birth Year ${birthYear}`,
      guidanceEn: eastGroup
        ? 'East-Group Kua: Best desk/bed facing directions are North, South, East & South-East.'
        : 'West-Group Kua: Best desk/bed facing directions are West, North-West, North-East & South-West.',
      guidanceHi: eastGroup
        ? 'पूर्व समूह कुआ: कार्य व शयन हेतु उत्तर, दक्षिण, पूर्व व आग्नेय दिशा श्रेष्ठ।'
        : 'पश्चिम समूह कुआ: कार्य व शयन हेतु पश्चिम, वायव्य, ईशान व नैऋत्य दिशा श्रेष्ठ।',
      practiceEn: 'Keep the Bagua wealth corner (SE) clutter-free with a healthy green plant.',
      practiceHi: 'धन कोण (आग्नेय/SE) को स्वच्छ रखें और वहाँ एक स्वस्थ हरा पौधा लगाएँ।',
    },
  ];
}
