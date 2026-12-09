import { SIGNS } from './constants';
import type { ChartData, NineGrahaId } from './types';

export interface GrahaIn12thDetail {
  planet: NineGrahaId;
  worldlyEn: string;
  worldlyHi: string;
  spiritualEn: string;
  spiritualHi: string;
  sadhanaEn: string;
  sadhanaHi: string;
}

export interface TwelfthHouseAndKarakamsaReport {
  twelfthSign: string;
  twelfthLord: NineGrahaId;
  twelfthLordHouse: number;
  isVimalaYoga: boolean;
  twelfthLordNoteEn: string;
  twelfthLordNoteHi: string;
  planetsIn12th: GrahaIn12thDetail[];
  atmakaraka: NineGrahaId;
  karakamsaSign: string;
  twelfthFromKarakamsaSign: string;
  ishtaDevataPlanet: NineGrahaId;
  ishtaDevataEn: string;
  ishtaDevataHi: string;
  mokshaNoteEn: string;
  mokshaNoteHi: string;
}

export interface SlowPlanetMoonGocharReport {
  natalMoonSign: string;
  saturnPiscesHouse: number;
  saturnPiscesPhaseEn: string;
  saturnPiscesPhaseHi: string;
  saturnPiscesThemeEn: string;
  saturnPiscesThemeHi: string;
  saturnAriesHouse: number;
  saturnAriesNoteEn: string;
  saturnAriesNoteHi: string;
  rahuMakaraHouse: number;
  ketuKarkaHouse: number;
  nodalNoteEn: string;
  nodalNoteHi: string;
}

const GRAHA_12TH_TABLE: Record<NineGrahaId, Omit<GrahaIn12thDetail, 'planet'>> = {
  Sun: {
    worldlyEn: 'Distance from father/authority; behind-the-scenes or foreign work; care for eyes.',
    worldlyHi: 'पिता/सत्ता से दूरी; पर्दे के पीछे या विदेश से जुड़ा कार्य; नेत्र स्वास्थ्य का ध्यान।',
    spiritualEn: 'Ego steps back; selfless service without seeking recognition.',
    spiritualHi: 'अहंकार का विसर्जन; बिना श्रेय की अपेक्षा के निस्वार्थ सेवा।',
    sadhanaEn: 'Sūrya Namaskāra at sunrise & Gāyatrī japa.',
    sadhanaHi: 'सूर्योदय पर सूर्य नमस्कार एवं गायत्री मंत्र जप।',
  },
  Moon: {
    worldlyEn: 'Restless sleep, private emotional life, residence away from birthplace.',
    worldlyHi: 'चंचल निद्रा, एकांत भावुक जीवन, जन्मस्थान से दूर निवास।',
    spiritualEn: 'Vivid dreams, strong intuition, natural devotion.',
    spiritualHi: 'गूढ़ स्वप्न, तीव्र अंतर्ज्ञान, स्वाभाविक भक्ति।',
    sadhanaEn: 'Japa before sleep, meditation near water, Monday observance.',
    sadhanaHi: 'शयन पूर्व मंत्र जप, जल के समीप ध्यान, सोमवार व्रत/उपासना।',
  },
  Mars: {
    worldlyEn: 'Hidden anger, expenses through haste/disputes; Māṅgalika placement.',
    worldlyHi: 'गुप्त क्रोध, जल्दबाजी या विवाद से व्यय; मांगलिक स्थिति।',
    spiritualEn: 'Energy channeled into tapas and physical discipline.',
    spiritualHi: 'ऊर्जा का तपस्या और शारीरिक अनुशासन में रूपांतरण।',
    sadhanaEn: 'Haṭha yoga, prāṇāyāma & Hanumān upāsanā.',
    sadhanaHi: 'हठयोग, प्राणायाम एवं हनुमान उपासना।',
  },
  Mercury: {
    worldlyEn: 'Overactive mind at night; expenses on study/communication; foreign work.',
    worldlyHi: 'रात्रि में अति-सक्रिय मन; अध्ययन/संचार पर व्यय; विदेशी कार्य।',
    spiritualEn: 'Study of scripture, mantra, contemplative writing.',
    spiritualHi: 'शास्त्र अध्ययन, मंत्र एवं चिंतनशील लेखन।',
    sadhanaEn: 'Svādhyāya & Viṣṇu Sahasranāma.',
    sadhanaHi: 'स्वाध्याय एवं विष्णु सहस्रनाम पाठ।',
  },
  Jupiter: {
    worldlyEn: 'Money spent on good causes; protected yet unworldly outlook.',
    worldlyHi: 'शुभ कार्यों व दान पर व्यय; संरक्षित किंतु आध्यात्मिक दृष्टिकोण।',
    spiritualEn: 'Classic placement for faith, pilgrimage & teacher’s grace.',
    spiritualHi: 'श्रद्धा, तीर्थयात्रा व गुरु कृपा का श्रेष्ठ योग।',
    sadhanaEn: 'Guru-sevā, scriptural study & pilgrimage.',
    sadhanaHi: 'गुरु-सेवा, शास्त्र चिंतन एवं तीर्थयात्रा।',
  },
  Venus: {
    worldlyEn: 'Comfort, bed pleasures & luxury spending; Venus is strong in 12th.',
    worldlyHi: 'सुख-सुविधा, शयन सुख व विलासिता पर व्यय; शुक्र 12वें में बली माने जाते हैं।',
    spiritualEn: 'Bhakti through music, art and beauty.',
    spiritualHi: 'संगीत, कला और सौंदर्य के माध्यम से भक्ति।',
    sadhanaEn: 'Kīrtana, Lakṣmī or Devī upāsanā.',
    sadhanaHi: 'कीर्तन एवं लक्ष्मी/देवी उपासना।',
  },
  Saturn: {
    worldlyEn: 'Solitude, delayed gains, long residence abroad or in institutions.',
    worldlyHi: 'एकांत, विलंबित लाभ, विदेश या संस्थानों में दीर्घ निवास।',
    spiritualEn: 'Patience, renunciation & steady long-term sādhana.',
    spiritualHi: 'धैर्य, वैराग्य एवं दीर्घकालिक नियमित साधना।',
    sadhanaEn: 'Silent sitting at a fixed hour; service to the elderly & poor.',
    sadhanaHi: 'निश्चित समय पर मौन ध्यान; वृद्धों व निर्धनों की सेवा।',
  },
  Rahu: {
    worldlyEn: 'Foreign lands, unusual expenses, disturbed sleep or escapism.',
    worldlyHi: 'विदेश गमन, असामान्य व्यय, अनिद्रा या पलायनवाद।',
    spiritualEn: 'Fascination with the unknown; needs grounded tradition.',
    spiritualHi: 'अज्ञात के प्रति आकर्षण; स्थिर परंपरा व दिनचर्या आवश्यक।',
    sadhanaEn: 'Durgā upāsanā & a regular, simple routine.',
    sadhanaHi: 'दुर्गा उपासना एवं नियमित सरल दिनचर्या।',
  },
  Ketu: {
    worldlyEn: 'Detachment from possessions; low interest in accumulation.',
    worldlyHi: 'भौतिक संग्रह से वैराग्य; संचय में कम रुचि।',
    spiritualEn: 'The primary classical indicator of mokṣa (liberation).',
    spiritualHi: 'मोक्ष का सबसे प्रत्यक्ष शास्त्रीय संकेतक।',
    sadhanaEn: 'Gaṇeśa upāsanā, meditation & pilgrimage.',
    sadhanaHi: 'गणेश उपासना, ध्यान एवं तीर्थयात्रा।',
  },
};

const TWELFTH_LORD_IN_HOUSE: Array<{ en: string; hi: string }> = [
  { en: '1st House: Private, reflective nature; expenses on self; often life away from birthplace.', hi: '1ला भाव: अंतर्मुखी स्वभाव, स्वयं पर व्यय, जन्मस्थान से दूर जीवन संभव।' },
  { en: '2nd House: Family wealth is spent; savings need discipline; careful speech.', hi: '2रा भाव: पारिवारिक धन व्यय, बचत में अनुशासन व वाणी संयम आवश्यक।' },
  { en: '3rd House: Effort spent on siblings or short journeys; writing in seclusion.', hi: '3रा भाव: भाई-बहनों/छोटी यात्राओं पर व्यय; एकांत में लेखन।' },
  { en: '4th House: Home far from birthplace; search for inner peace; retreat-like residence.', hi: '4था भाव: जन्मस्थान से दूर घर; शांति की खोज; शांत/एकांत निवास।' },
  { en: '5th House: Expenses on children or study; mantra practice & devotion.', hi: '5वाँ भाव: संतान/शिक्षा पर व्यय; मंत्र साधना व भक्ति।' },
  { en: '6th House (Vimala Viparita Raja Yoga): Losses turn to gain, frugality & independence.', hi: '6ठा भाव (विमला विपरीत राजयोग): व्यय से लाभ, मितव्ययिता व स्वतंत्रता।' },
  { en: '7th House: Spouse from distant place or spending through partnerships.', hi: '7वाँ भाव: दूर स्थान से जीवनसाथी या साझेदारी में व्यय।' },
  { en: '8th House (Vimala Viparita Raja Yoga): Interest in occult, research & deep inner practice.', hi: '8वाँ भाव (विमला विपरीत राजयोग): गूढ़ विद्या, शोध व गहन साधना में रुचि।' },
  { en: '9th House: Pilgrimage, foreign teachers & wealth spent on dharma.', hi: '9वाँ भाव: तीर्थयात्रा, विदेशी गुरु एवं धर्म कार्य में धन व्यय।' },
  { en: '10th House: Career tied to foreign lands, hospitals, āśramas or behind-the-scenes work.', hi: '10वाँ भाव: विदेश, अस्पताल, आश्रम या नेपथ्य से जुड़ा करियर।' },
  { en: '11th House: Gains spent quickly; income from abroad or distant networks.', hi: '11वाँ भाव: लाभ शीघ्र व्यय होता है; विदेश या दूर स्रोतों से आय।' },
  { en: '12th House (Vimala Yoga — strongest): Sound sleep, generous charity & capacity for retreat.', hi: '12वाँ भाव (बलवान विमला योग): उत्तम निद्रा, दानशीलता व आध्यात्मिक एकांत।' },
];

const JAIMINI_ISHTA_DEVATA: Record<NineGrahaId, { en: string; hi: string }> = {
  Sun: { en: 'Lord Śiva (Sūrya in 12th from Kārakāṃśa)', hi: 'भगवान शिव (कारकांश से 12वें में सूर्य)' },
  Moon: { en: 'Goddess Gaurī / Pārvatī (Candra)', hi: 'माता गौरी / पार्वती (चंद्र)' },
  Mars: { en: 'Lord Skanda / Kārttikeya (Maṅgala)', hi: 'भगवान स्कंद / कार्तिकेय (मंगल)' },
  Mercury: { en: 'Lord Viṣṇu (Budha)', hi: 'भगवान विष्णु (बुध)' },
  Jupiter: { en: 'Sāmba-Śiva / Dakṣiṇāmūrti (Guru)', hi: 'साम्ब-शिव / दक्षिणामूर्ति (गुरु)' },
  Venus: { en: 'Goddess Lakṣmī (Śukra)', hi: 'माता लक्ष्मी (शुक्र)' },
  Saturn: { en: 'Lord Viṣṇu / Śani-Nārāyaṇa (Śani)', hi: 'भगवान विष्णु / नारायण (शनि)' },
  Rahu: { en: 'Goddess Durgā (Rāhu)', hi: 'माता दुर्गा (राहु)' },
  Ketu: { en: 'Lord Gaṇeśa (Ketu)', hi: 'भगवान गणेश (केतु)' },
};

function d9SignIndex(lon: number, signIndex: number): number {
  const padaInSign = Math.floor((lon % 30) / (30 / 9));
  // Fire (0,4,8)->Aries(0); Earth (1,5,9)->Capricorn(9); Air (2,6,10)->Libra(6); Water (3,7,11)->Cancer(3)
  const startMap = [0, 9, 6, 3];
  return (startMap[signIndex % 4] + padaInSign) % 12;
}

export function evaluateTwelfthHouseAndKarakamsa(chart: ChartData): TwelfthHouseAndKarakamsaReport {
  const ascIdx = chart.ascendant.signIndex;
  const h12Idx = (ascIdx + 11) % 12;
  const h12Sign = SIGNS[h12Idx];
  const h12Lord = h12Sign.lord as NineGrahaId;
  const h12LordPlanet = chart.planets.find((p) => p.id === h12Lord);
  const h12LordHouse = h12LordPlanet?.houseNumber ?? 12;
  const isVimalaYoga = [6, 8, 12].includes(h12LordHouse);
  const lordNote = TWELFTH_LORD_IN_HOUSE[(h12LordHouse - 1 + 12) % 12];

  const planetsIn12th = chart.planets
    .filter((p) => p.houseNumber === 12)
    .map((p) => ({
      planet: p.id as NineGrahaId,
      ...GRAHA_12TH_TABLE[p.id as NineGrahaId],
    }));

  // Jaimini Atmakaraka: 7 Chara Karakas (Sun..Saturn) highest degree in sign
  const charaCandidates = chart.planets.filter((p) =>
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.id),
  );
  const ak = [...charaCandidates].sort((a, b) => (b.longitude % 30) - (a.longitude % 30))[0] || chart.planets[0];
  const karakamsaIdx = d9SignIndex(ak.longitude, ak.signIndex);
  const h12FromKarakamsaIdx = (karakamsaIdx + 11) % 12;

  const planetsIn12thFromK = chart.planets.filter(
    (p) => d9SignIndex(p.longitude, p.signIndex) === h12FromKarakamsaIdx,
  );
  const ishtaPlanet = (planetsIn12thFromK[0]?.id ?? SIGNS[h12FromKarakamsaIdx].lord) as NineGrahaId;
  const ishta = JAIMINI_ISHTA_DEVATA[ishtaPlanet];

  const hasKetuOrBenefic12K = planetsIn12thFromK.some((p) => ['Ketu', 'Jupiter', 'Venus', 'Moon', 'Mercury'].includes(p.id));
  const mokshaNoteEn = hasKetuOrBenefic12K
    ? 'Ketu or benefic(s) occupy the 12th from Kārakāṃśa — classical Jaimini indicator of spiritual liberation (mokṣa) inclination.'
    : 'No Ketu/benefic directly in 12th from Kārakāṃśa; worship of the 12th-lord’s Iṣṭa Devatā supports steady inner detachment.';
  const mokshaNoteHi = hasKetuOrBenefic12K
    ? 'कारकांश से 12वें भाव में केतु या शुभ ग्रह स्थित हैं — जैमिनी सूत्र के अनुसार मोक्ष व आध्यात्मिक उन्नति का प्रबल संकेत।'
    : 'कारकांश से 12वें के स्वामी के इष्टदेव की उपासना से चित्त-शुद्धि और आध्यात्मिक प्रगति प्राप्त होती है।';

  return {
    twelfthSign: h12Sign.name,
    twelfthLord: h12Lord,
    twelfthLordHouse: h12LordHouse,
    isVimalaYoga,
    twelfthLordNoteEn: lordNote.en,
    twelfthLordNoteHi: lordNote.hi,
    planetsIn12th,
    atmakaraka: ak.id as NineGrahaId,
    karakamsaSign: SIGNS[karakamsaIdx].name,
    twelfthFromKarakamsaSign: SIGNS[h12FromKarakamsaIdx].name,
    ishtaDevataPlanet: ishtaPlanet,
    ishtaDevataEn: ishta.en,
    ishtaDevataHi: ishta.hi,
    mokshaNoteEn,
    mokshaNoteHi,
  };
}

export function evaluateSlowPlanetMoonGochar(natalMoonSignIdx: number): SlowPlanetMoonGocharReport {
  const moonSign = SIGNS[natalMoonSignIdx]?.name ?? 'Aries';
  const saturnPiscesHouse = ((11 - natalMoonSignIdx + 12) % 12) + 1; // Pisces = 11
  const saturnAriesHouse = ((0 - natalMoonSignIdx + 12) % 12) + 1; // Aries = 0
  const rahuMakaraHouse = ((9 - natalMoonSignIdx + 12) % 12) + 1; // Capricorn = 9
  const ketuKarkaHouse = ((3 - natalMoonSignIdx + 12) % 12) + 1; // Cancer = 3

  const satPhaseMap: Record<number, { phaseEn: string; phaseHi: string; themeEn: string; themeHi: string }> = {
    12: { phaseEn: 'Sāḍe Sātī (1st Phase)', phaseHi: 'साढ़ेसाती (प्रथम चरण)', themeEn: 'Expenses, distant travel, sleep discipline & letting go.', themeHi: 'व्यय, यात्रा, निद्रा अनुशासन व त्याग।' },
    1: { phaseEn: 'Sāḍe Sātī (Peak Phase)', phaseHi: 'साढ़ेसाती (शिखर / मध्यम चरण)', themeEn: 'Health, identity & personal direction under steady restructuring.', themeHi: 'स्वास्थ्य, व्यक्तित्व व जीवन-दिशा का पुनर्गठन।' },
    2: { phaseEn: 'Sāḍe Sātī (Final Phase)', phaseHi: 'साढ़ेसाती (अंतिम चरण)', themeEn: 'Family finances, speech & consolidation before completion.', themeHi: 'पारिवारिक वित्त, वाणी व स्थिरता।' },
    4: { phaseEn: 'Kaṇṭaka Śani (4th)', phaseHi: 'कंटक शनि (चतुर्थ)', themeEn: 'Home, property, mother & inner peace require patience.', themeHi: 'गृह, संपत्ति, माता व मानसिक शांति में धैर्य आवश्यक।' },
    8: { phaseEn: 'Aṣṭama Śani (8th)', phaseHi: 'अष्टम शनि (अष्टम)', themeEn: 'Health, joint finances & hidden obstacles call for caution.', themeHi: 'स्वास्थ्य, संयुक्त वित्त व गुप्त अड़चनों में सतर्कता।' },
    3: { phaseEn: 'Favourable (3rd)', phaseHi: 'शुभ गोचर (तृतीय)', themeEn: 'Courage, initiative & short travel succeed.', themeHi: 'साहस, पहल व प्रयासों में सफलता।' },
    6: { phaseEn: 'Favourable (6th)', phaseHi: 'शुभ गोचर (षष्ठ)', themeEn: 'Victory over rivals, debts cleared, service rewarded.', themeHi: 'शत्रु/विवाद विजय, ऋण मुक्ति व सेवा में लाभ।' },
    11: { phaseEn: 'Favourable (11th)', phaseHi: 'शुभ गोचर (एकादश)', themeEn: 'Gains through steady effort, senior friends & networks.', themeHi: 'निरंतर प्रयास से लाभ, वरिष्ठ सहयोग व नेटवर्क।' },
  };

  const sp = satPhaseMap[saturnPiscesHouse] ?? {
    phaseEn: `Testing (${saturnPiscesHouse}th from Moon)`,
    phaseHi: `मध्यम / परीक्षणात्मक (चंद्र से ${saturnPiscesHouse}वाँ)`,
    themeEn: 'Steady effort, patience & responsibility bring gradual progress.',
    themeHi: 'निरंतर परिश्रम, धैर्य व जिम्मेदारी से क्रमिक प्रगति।',
  };

  const ariesSpecial =
    saturnAriesHouse === 1
      ? 'Sāḍe Sātī Peak Phase begins'
      : saturnAriesHouse === 12
        ? 'Sāḍe Sātī First Phase begins'
        : saturnAriesHouse === 2
          ? 'Sāḍe Sātī Final Phase begins'
          : saturnAriesHouse === 8
            ? 'Aṣṭama Śani begins'
            : saturnAriesHouse === 4
              ? 'Kaṇṭaka Śani begins'
              : [3, 6, 11].includes(saturnAriesHouse)
                ? 'Favourable 3/6/11 Gochar begins'
                : `House ${saturnAriesHouse} from Moon`;

  const saturnAriesNoteEn = `From 3 Jun 2027 (and permanently 23 Feb 2028 – Apr 2030), Śani enters Meṣa (${saturnAriesHouse}th from your Moon): ${ariesSpecial}.`;
  const saturnAriesNoteHi = `3 जून 2027 से (और स्थायी रूप से 23 फरवरी 2028 – अप्रैल 2030 तक) शनि मेष में (चंद्र से ${saturnAriesHouse}वें भाव में) प्रवेश करेंगे: ${ariesSpecial}।`;

  const rahuGood = [3, 6, 11].includes(rahuMakaraHouse);
  const ketuGood = [3, 6, 11].includes(ketuKarkaHouse);
  const nodalNoteEn = `Active Rāhu–Ketu (5 Dec 2026 – 24 Jun 2028): Rāhu in Makara (${rahuMakaraHouse}th${rahuGood ? ' ✓ Favourable' : ''}) · Ketu in Karka (${ketuKarkaHouse}th${ketuGood ? ' ✓ Favourable' : ''}) from your ${moonSign} Moon.`;
  const nodalNoteHi = `सक्रिय राहु–केतु (5 दिसं 2026 – 24 जून 2028): मकर में राहु (${rahuMakaraHouse}वाँ${rahuGood ? ' ✓ शुभ' : ''}) · कर्क में केतु (${ketuKarkaHouse}वाँ${ketuGood ? ' ✓ शुभ' : ''}) आपकी ${moonSign} राशि से।`;

  return {
    natalMoonSign: moonSign,
    saturnPiscesHouse,
    saturnPiscesPhaseEn: sp.phaseEn,
    saturnPiscesPhaseHi: sp.phaseHi,
    saturnPiscesThemeEn: sp.themeEn,
    saturnPiscesThemeHi: sp.themeHi,
    saturnAriesHouse,
    saturnAriesNoteEn,
    saturnAriesNoteHi,
    rahuMakaraHouse,
    ketuKarkaHouse,
    nodalNoteEn,
    nodalNoteHi,
  };
}
