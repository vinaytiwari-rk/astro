import {
  NINE_GRAHAS,
  SEVEN_PLANETS,
  SIGNS,
} from '../constants';
import { formatLocalDateTimeFromUtc } from '../time';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';
import { PLANET_IN_HOUSE_KB } from './bhavaKb';
import { LAGNA_EXTENDED_KB } from './extendedKb';
import { evaluateParamayusStatus } from './paramayus';
import { getAifasYoginiMaha, getAifasYoginiSub } from './aifasYoginiDashaKb';
import { computeBadhakaAndFunctionalDoshas } from './badhakaAndKendradhipatya';
import type { DashaMutualAxisInfo } from './types';
export type { DashaMutualAxisInfo };

export interface DashaPredictionDetail {
  title: string;
  mdLord: string;
  adLord?: string;
  pdLord?: string;
  startDate: string;
  endDate: string;
  favorability: 'Very Favorable' | 'Supportive' | 'Mixed / Transformative' | 'Challenging';
  score: number;
  mdSummary: string;
  adSummary?: string;
  pdSummary?: string;
  mutualAxis?: DashaMutualAxisInfo;
  activatedHouses: number[];
  d9AndD10Note: string;
  keyEffects: string[];
  guidance: string;
}

const PLANET_ARCHETYPE: Record<NineGrahaId, string> = {
  Sun: 'authority, leadership, recognition, vitality, government, and paternal lineage',
  Moon: 'emotional peace, home, public connection, mother, travel, and fluid finances',
  Mars: 'courage, property/land, technical execution, siblings, competition, and decisive drive',
  Mercury: 'intellect, writing, business, contracts, learning, analytics, and communication',
  Jupiter: 'wisdom, fortune, children, marriage harmony, mentors, law, and financial expansion',
  Venus: 'relationships, marriage, comforts, vehicles, creative arts, and refined prosperity',
  Saturn: 'career discipline, enduring institutions, responsibility, hard-won gains, and patience',
  Rahu: 'ambitious breakthroughs, foreign links, technology, unconventional paths, and sudden rises',
  Ketu: 'spiritual insight, specialized mastery, detachment, research, and liberation from clutter',
};

const YOGINI_ARCHETYPE: Record<string, string> = {
  Mangala: 'auspicious beginnings, peace of mind, and gentle emotional support (Moon)',
  Pingala: 'active ambition, leadership tests, and visible vitality (Sun)',
  Dhanya: 'prosperity, wisdom, mentorship, and expansion (Jupiter)',
  Bhramari: 'restless travel, energetic shifts, and bold effort (Mars)',
  Bhadrika: 'learning, commercial skill, alliances, and intellectual clarity (Mercury)',
  Ulka: 'heavy duties, structural testing, and slow disciplined endurance (Saturn)',
  Siddha: 'fulfillment of desires, romance, artistic grace, and comforts (Venus)',
  Sankata: 'sudden twists requiring steady ethics, research, and detachment (Rahu)',
};

function digScore(dignity: string): number {
  const m: Record<string, number> = {
    Exalted: 18,
    Moolatrikona: 15,
    'Own Sign': 13,
    'Great Friend': 9,
    Friend: 6,
    Neutral: 0,
    Enemy: -6,
    'Great Enemy': -10,
    Debilitated: -13,
  };
  return m[dignity] ?? 0;
}

function ruledHouses(planet: SevenPlanetId, ascSign: number): number[] {
  const out: number[] = [];
  for (let h = 1; h <= 12; h++) {
    if (SIGNS[(ascSign + h - 1) % 12].lord === planet) out.push(h);
  }
  return out;
}

function relationLabel(h1: number, h2: number): { label: string; delta: number } {
  const d = ((h2 - h1 + 12) % 12) + 1;
  if (d === 1) return { label: 'Conjunction (1/1)', delta: 8 };
  if (d === 5 || d === 9) return { label: 'Trinal Harmony (5/9)', delta: 12 };
  if (d === 3 || d === 11) return { label: 'Upachaya Growth (3/11)', delta: 7 };
  if (d === 4 || d === 10) return { label: 'Angular Support (4/10)', delta: 5 };
  if (d === 7) return { label: 'Mutual 7th Aspect (7/7)', delta: 2 };
  if (d === 6 || d === 8) return { label: 'Shadashtaka Friction (6/8)', delta: -11 };
  return { label: 'Dwirdwadasha Adjustment (2/12)', delta: -6 };
}

export function computeDashaBhuktiMutualAxis(
  h1: number,
  h2: number,
  mdLord?: string,
  adLord?: string
): DashaMutualAxisInfo {
  const d = ((h2 - h1 + 12) % 12) + 1;
  const mdName = mdLord || 'Mahadasha Lord';
  const adName = adLord || 'Antardasha Lord';

  if (d === 1) {
    return {
      axisType: '1/1',
      houseDistance: 1,
      isAuspicious: true,
      axisLabelEn: '1/1 Axis (Conjunction in Same House / युति संबंध)',
      axisLabelHi: '१/१ अक्ष (एक ही भाव में युति संबंध)',
      verdictEn: `${mdName} and ${adName} conjoin in the same bhava (House ${h1}). All planetary energy focuses entirely upon this sphere. Strong natural benefics generate concentrated prosperity and quick outcomes, while conflicting planets demand emotional balance.`,
      verdictHi: `${mdName} व ${adName} दोनों एक ही भाव (भाव ${h1}) में स्थित हैं। इस अवधि में समस्त ग्रह-ऊर्जा इसी भाव के विषयों पर केंद्रित रहेगी। शुभ स्थिति में यह तीव्र भाग्योदय व केंद्रित सफलता प्रदान करता है।`,
      remedyEn: 'Worship the combined deities of the two lords and recite the Gayatri Mantra daily.',
      remedyHi: 'दोनों ग्रहों के मंत्रों का संतुलन बनाए रखें और प्रतिदिन गायत्री मंत्र का जप करें।',
    };
  }

  if (d === 7) {
    return {
      axisType: '1/7',
      houseDistance: 7,
      isAuspicious: true,
      axisLabelEn: '1/7 Axis (Samasaptaka Mutual Aspect / समसप्तक दृष्टि संबंध)',
      axisLabelHi: '१/७ अक्ष (समसप्तक प्रत्यक्ष दृष्टि संबंध)',
      verdictEn: `${mdName} (House ${h1}) and ${adName} (House ${h2}) sit in direct mutual 7th aspect across the chart. This classical Samasaptaka axis brings prominent public manifestations, partnership negotiations, marriage milestones, and balance between home and career.`,
      verdictHi: `${mdName} (भाव ${h1}) व ${adName} (भाव ${h2}) परस्पर सप्तम दृष्टि में आमने-सामने स्थित हैं। यह समसप्तक अक्ष जीवन में बड़े सार्वजनिक अवसर, साझेदारी या दांपत्य के निर्णायक मोड़ तथा घरेलू व सामाजिक जीवन में संतुलन स्थापित करता है।`,
      remedyEn: 'Offer Arghya (water) to the rising Sun daily and maintain transparent communications in all agreements.',
      remedyHi: 'प्रतिदिन सूर्य देव को अर्घ्य दें और साझेदारी अथवा दांपत्य संवाद में पूर्ण पारदर्शिता रखें।',
    };
  }

  if (d === 5 || d === 9) {
    return {
      axisType: '5/9',
      houseDistance: d,
      isAuspicious: true,
      axisLabelEn: '5/9 Axis (Nava-Panchama Supreme Trinal Harmony / नव-पंचम संबंध)',
      axisLabelHi: '५/९ अक्ष (नव-पंचम परम कल्याणकारी त्रिकोण संबंध)',
      verdictEn: `The 5/9 Nava-Panchama axis between ${mdName} and ${adName} is classical Jyotish’s most auspicious dasha geometry. Representing Lakshmi-Narayana grace, it activates past life merits (Purva Punya), mentor blessings, higher learning, and effortless progress in noble pursuits.`,
      verdictHi: `${mdName} और ${adName} के मध्य नव-पंचम (५/९) अक्ष महर्षि पराशर के अनुसार सर्वाधिक मंगलकारी व भाग्यवर्धक योग है। इसमें पूर्व जन्म के संचित पुण्य फलित होते हैं, गुरु कृपा मिलती है, ज्ञान व विवेक में वृद्धि होती है तथा कार्य निर्विघ्न संपन्न होते हैं।`,
      remedyEn: 'Express gratitude through philanthropic charity, guru seva, and recitation of Sri Suktam or Vishnu Sahasranama.',
      remedyHi: 'श्री सूक्त अथवा विष्णु सहस्रनाम का पाठ करें, गुरु व वरिष्ठों का आशीर्वाद लें और सात्विक दान करें।',
    };
  }

  if (d === 3 || d === 11) {
    return {
      axisType: '3/11',
      houseDistance: d,
      isAuspicious: true,
      axisLabelEn: '3/11 Axis (Triteeya-Ekadasha Upachaya Growth / तृतीय-एकादश संबंध)',
      axisLabelHi: '३/११ अक्ष (तृतीय-एकादश उपचय लाभ व पुरुषार्थ संबंध)',
      verdictEn: `The 3/11 Triteeya-Ekadasha disposition operates under Upachaya laws (fruitful growth through self-effort). Dynamic initiatives, business enterprise, networking, and sibling/peer collaboration yield substantial monetary and professional gains.`,
      verdictHi: `${mdName} और ${adName} के मध्य तृतीय-एकादश (३/११) अक्ष पराक्रम और लाभ का शास्त्रीय उपचय संबंध है। स्वयं के पुरुषार्थ, नए व्यापारिक उद्यम, जनसंपर्क तथा सहयोगियों के साथ से निरंतर आर्थिक व सामाजिक लाभ प्राप्त होता है।`,
      remedyEn: 'Support younger colleagues or siblings, and recite Hanuman Chalisa or Aditya Hridaya Stotram for enduring vitality.',
      remedyHi: 'हनुमान चालीसा या आदित्य हृदय स्तोत्र का पाठ करें तथा अपने स्वावलंबन व पराक्रम को बनाए रखें।',
    };
  }

  if (d === 4 || d === 10) {
    return {
      axisType: '4/10',
      houseDistance: d,
      isAuspicious: true,
      axisLabelEn: '4/10 Axis (Kendra Quadrant Dynamic Drive / चतुर्थ-दशम केन्द्र संबंध)',
      axisLabelHi: '४/१० अक्ष (चतुर्थ-दशम केन्द्र क्रियाशीलता व पद-प्रतिष्ठा संबंध)',
      verdictEn: `The 4/10 quadrant alignment between ${mdName} and ${adName} generates vigorous action in professional and domestic spheres. It fosters career advancement, administrative accountability, and potential acquisition of conveyance or real estate.`,
      verdictHi: `${mdName} और ${adName} के मध्य चतुर्थ-दशम (४/१०) केन्द्र संबंध कार्यक्षेत्र में पदोन्नति, प्रशासनिक अधिकार, गृह-वाहन की प्राप्ति तथा सार्वजनिक जीवन में सक्रियता का निर्माण करता है।`,
      remedyEn: 'Honor parents and teachers, maintain domestic serenity, and uphold high professional ethics.',
      remedyHi: 'माता-पिता का आदर करें, गृह-शांति बनाए रखें और कार्यक्षेत्र में पूर्ण निष्ठा व सत्यता का पालन करें।',
    };
  }

  if (d === 2 || d === 12) {
    return {
      axisType: '2/12',
      houseDistance: d,
      isAuspicious: false,
      axisLabelEn: '2/12 Axis (Dwi-Dwadasha Adjustment & Prudent Expenditure / द्वि-द्वादश संबंध)',
      axisLabelHi: '२/१२ अक्ष (द्वि-द्वादश व्यय, स्थान परिवर्तन व संतुलन संबंध)',
      verdictEn: `The 2/12 Dwi-Dwadasha geometry between ${mdName} and ${adName} governs expenditure, foreign journeys, and asset readjustment. Speculative ventures should be avoided; channeling capital into dharmic causes or long-term secure holdings brings constructive stability.`,
      verdictHi: `${mdName} और ${adName} के मध्य द्वि-द्वादश (२/१२) अक्ष धन व्यय, स्थान परिवर्तन, विदेश गमन अथवा संचित संपत्तियों के पुनर्गठन को दर्शाता है। सट्टेबाजी व अनावश्यक खर्चों से बचें; पूंजी को सुरक्षित संपत्तियों या परोपकार में लगाएं।`,
      remedyEn: 'Practice regular charitable giving to hospitals/sanctuaries and chant the Maha Mrityunjaya or Shiva Panchakshara Stotram.',
      remedyHi: 'नियमित सात्विक दान करें, असहायों की सेवा करें और नमः शिवाय का शांत जप करें।',
    };
  }

  return {
    axisType: '6/8',
    houseDistance: d,
    isAuspicious: false,
    axisLabelEn: '6/8 Axis (Shadashtaka Karmic Friction & Vigilance / षडाष्टक संबंध)',
    axisLabelHi: '६/८ अक्ष (षडाष्टक शास्त्रीय सतर्कता, स्वास्थ्य व विवाद निवारण संबंध)',
    verdictEn: `The 6/8 Shadashtaka axis between ${mdName} and ${adName} is classical Jyotish’s primary cautionary disposition. It denotes potential mutual friction, rivalry resistance, health sensitivities, or debt/litigation risks. Prudence, patience, and remedial pacification are advised.`,
    verdictHi: `${mdName} और ${adName} के मध्य षडाष्टक (६/८) अक्ष महर्षि पराशर व मंत्रेश्वर द्वारा विशेष सतर्कता का काल बताया गया है। इसमें गुप्त विरोध, स्वास्थ्य संवेदनशीलता, ऋण अथवा कानूनी विवाद की संभावना रहती है। अनावश्यक टकराव से दूर रहें।`,
    remedyEn: 'Chant the Maha Mrityunjaya Mantra (108 times daily), feed birds or stray animals on Saturdays, and avoid initiating contentious legal disputes.',
    remedyHi: 'प्रतिदिन १०८ बार महामृत्युंजय मंत्र का जप करें, शनिवार को असहायों या पक्षियों को अन्न दें और विवादों से पूर्णतः बचें।',
  };
}

export function predictDashaDetail(params: {
  chart: ChartData;
  system: 'vimshottari' | 'yogini';
  mdLordRaw: string;
  startMs: number;
  endMs: number;
  adLordRaw?: string;
  pdLordRaw?: string;
}): DashaPredictionDetail {
  const { chart, system, mdLordRaw, startMs, endMs, adLordRaw, pdLordRaw } = params;
  const startDate = formatLocalDateTimeFromUtc(startMs, chart.offsetMinutesUsed).slice(0, 10);
  const endDate = formatLocalDateTimeFromUtc(endMs, chart.offsetMinutesUsed).slice(0, 10);
  const paramayus = evaluateParamayusStatus(chart);
  if (paramayus.exceeded) {
    return {
      title: paramayus.titleEn,
      mdLord: mdLordRaw,
      adLord: adLordRaw,
      pdLord: pdLordRaw,
      startDate,
      endDate,
      favorability: 'Mixed / Transformative',
      score: 0,
      mdSummary: paramayus.messageEn,
      activatedHouses: [],
      d9AndD10Note: paramayus.noteEn,
      keyEffects: [],
      guidance: paramayus.noteEn,
    };
  }

  const extractGraha = (raw: string): NineGrahaId => {
    const match = raw.match(/\(([^)]+)\)/);
    const candidate = (match ? match[1] : raw) as NineGrahaId;
    return NINE_GRAHAS.includes(candidate) ? candidate : 'Sun';
  };

  const mdId = extractGraha(mdLordRaw);
  const adId = adLordRaw ? extractGraha(adLordRaw) : undefined;
  const pdId = pdLordRaw ? extractGraha(pdLordRaw) : undefined;

  const ascSign = chart.ascendant.signIndex;
  const lagnaExt = LAGNA_EXTENDED_KB[ascSign];
  const mdBody = chart.planets?.find((p) => p.id === mdId);
  const adBody = adId ? chart.planets?.find((p) => p.id === adId) : undefined;
  const pdBody = pdId ? chart.planets?.find((p) => p.id === pdId) : undefined;

  if (!mdBody) {
    return {
      title: adLordRaw ? `${mdLordRaw} / ${adLordRaw}` : `${mdLordRaw} Mahadasha`,
      mdLord: mdLordRaw,
      adLord: adLordRaw,
      pdLord: pdLordRaw,
      startDate,
      endDate,
      favorability: 'Mixed / Transformative',
      score: 0,
      mdSummary: `Planetary placement data for ${mdId} is unavailable in this chart.`,
      activatedHouses: [],
      d9AndD10Note: 'Divisional chart evaluation unavailable without D1 placement.',
      keyEffects: [],
      guidance: 'Ensure complete planetary birth data is computed before reading Dasha Phala.',
    };
  }

  const mdRuled = SEVEN_PLANETS.includes(mdId as SevenPlanetId)
    ? ruledHouses(mdId as SevenPlanetId, ascSign)
    : [];
  const adRuled =
    adId && SEVEN_PLANETS.includes(adId as SevenPlanetId)
      ? ruledHouses(adId as SevenPlanetId, ascSign)
      : [];

  const mdSav = chart.ashtakavarga?.sarva?.[mdBody.signIndex] ?? 28;
  const mdShadbala = chart.shadbala?.find((s) => s.planet === mdId)?.ratio ?? 1;

  const isMdBenefic = lagnaExt.beneficList.includes(mdId as SevenPlanetId);
  const isMdMalefic = lagnaExt.maleficList.includes(mdId as SevenPlanetId);

  if (system === 'yogini') {
    const cleanMd = mdLordRaw.trim().split(' ')[0];
    const cleanAd = adLordRaw ? adLordRaw.trim().split(' ')[0] : undefined;
    const aifasMaha = getAifasYoginiMaha(cleanMd);
    const aifasSub = cleanAd ? getAifasYoginiSub(cleanMd, cleanAd) : undefined;

    if (aifasMaha) {
      const baseScore = aifasMaha.nature === 'Auspicious' ? 76 : aifasMaha.nature === 'Inauspicious' ? 44 : 60;
      let yScore = baseScore + digScore(mdBody.dignity) * 0.4 + (mdShadbala - 1) * 8;
      if (aifasSub?.isSpecialCrisisAlert) {
        yScore = Math.min(yScore, 35);
      }
      yScore = Math.max(22, Math.min(95, Math.round(yScore)));

      const yFavorability: DashaPredictionDetail['favorability'] =
        yScore >= 75
          ? 'Very Favorable'
          : yScore >= 60
            ? 'Supportive'
            : yScore >= 45
              ? 'Mixed / Transformative'
              : 'Challenging';

      const yMdSummary = `[शास्त्रीय योगिनी साधना: ${aifasMaha.nameEn} Mahadasha · ${aifasMaha.years} Year${aifasMaha.years > 1 ? 's' : ''} · Lord: ${aifasMaha.lordEn} (${aifasMaha.nature}) · Nakshatras: ${aifasMaha.nakshatrasEn}] ${aifasMaha.predictionEn}`;

      const yAdSummary = aifasSub
        ? `[Sub-period: ${aifasSub.adName} in ${aifasSub.mdName} · ${aifasSub.durationStrEn} · Lord: ${aifasSub.adLordEn}] ${aifasSub.predictionEn}${aifasSub.isSpecialCrisisAlert ? ' (SPECIAL CRISIS ALERT: Sankata operating in ' + cleanMd + ' triggers acute vulnerability/reversals requiring immediate shastric remedies).' : ''}`
        : undefined;

      const yGuidance = aifasSub?.isSpecialCrisisAlert
        ? `[High Priority Alert] Sankata sub-period in ${cleanMd} demands spiritual and health protection. Prescribed Remedies: ${aifasMaha.remediesEn.join(' ')}`
        : `Classical Upayas for ${aifasMaha.nameEn} (${aifasMaha.lordEn}): ${aifasMaha.remediesEn.join(' ')}`;

      const yKeyEffects = [
        `Yogini 36-Year Cycle: ${aifasMaha.nameEn} Mahadasha operates for ${aifasMaha.years} year(s). Natural karakatva of ${aifasMaha.lordEn} dominates without Lagna lordship.`,
        ...(aifasSub ? [`Sub-period exact duration: ${aifasSub.durationStrEn} governed by ${aifasSub.adLordEn}.`] : []),
        ...(aifasSub?.isSpecialCrisisAlert ? [`CRITICAL VULNERABILITY: Sankata sub-period in ${cleanMd} is classified as high-risk for vitality and status in classical texts.`] : []),
        `Classical Reference: Prediction through Dasha: Yogini & Vimshottari.`,
      ];

      return {
        title: adLordRaw ? `${mdLordRaw} / ${adLordRaw}` : `${mdLordRaw} Yogini Mahadasha`,
        mdLord: mdLordRaw,
        adLord: adLordRaw,
        pdLord: undefined,
        startDate,
        endDate,
        favorability: yFavorability,
        score: yScore,
        mdSummary: yMdSummary,
        adSummary: yAdSummary,
        pdSummary: undefined,
        mutualAxis: adBody ? computeDashaBhuktiMutualAxis(mdBody.rasiHouseNumber, adBody.rasiHouseNumber, mdId, adId) : undefined,
        activatedHouses: [mdBody.rasiHouseNumber, ...(adBody ? [adBody.rasiHouseNumber] : [])].sort((a, b) => a - b),
        d9AndD10Note: `Yogini ${aifasMaha.nameEn} lord ${mdId} is placed in ${chart.divisionalCharts.D9.placements.find((p) => p.id === mdId)?.signName ?? ''} in Navamsha (D9).`,
        keyEffects: yKeyEffects,
        guidance: yGuidance,
      };
    }
  }

  let score =
    60 +
    digScore(mdBody.dignity) * 0.6 +
    (mdSav - 28) * 0.7 +
    (mdShadbala - 1) * 12 +
    (isMdBenefic ? 8 : isMdMalefic ? -5 : 0);

  let relNote = '';
  let mutualAxis: DashaMutualAxisInfo | undefined;
  if (adBody) {
    const rel = relationLabel(mdBody.rasiHouseNumber, adBody.rasiHouseNumber);
    score += rel.delta + digScore(adBody.dignity) * 0.35;
    relNote = `MD–AD geometry is ${rel.label}.`;
    mutualAxis = computeDashaBhuktiMutualAxis(mdBody.rasiHouseNumber, adBody.rasiHouseNumber, mdId, adId);
  }

  score = Math.max(25, Math.min(96, Math.round(score)));
  const favorability: DashaPredictionDetail['favorability'] =
    score >= 76
      ? 'Very Favorable'
      : score >= 62
        ? 'Supportive'
        : score >= 48
          ? 'Mixed / Transformative'
          : 'Challenging';

  const yoginiPrefix =
    system === 'yogini'
      ? `Yogini ${mdLordRaw.split(' ')[0]} channels ${YOGINI_ARCHETYPE[mdLordRaw.split(' ')[0]] || 'cyclical karma'}. `
      : '';

  const mdKb = PLANET_IN_HOUSE_KB[mdId][mdBody.rasiHouseNumber - 1];
  const mdRole =
    lagnaExt.beneficList.includes(mdId as SevenPlanetId)
      ? 'functional benefic'
      : lagnaExt.maleficList.includes(mdId as SevenPlanetId)
        ? 'functional challenging lord'
        : 'neutral / nodal catalyst';

  const mdSummary = `${yoginiPrefix}${mdId} acts as a ${mdRole} for ${chart.ascendant.signName} Lagna, sitting in House ${mdBody.rasiHouseNumber} (${mdBody.signName}, ${mdBody.dignity}${mdRuled.length ? `, ruling House${mdRuled.length > 1 ? 's' : ''} ${mdRuled.join(' & ')}` : ''}). Themes center on ${PLANET_ARCHETYPE[mdId]}. Classical Bhava Phala: ${mdKb.headline}.`;

  let adSummary: string | undefined;
  if (adId && adBody) {
    const adKb = PLANET_IN_HOUSE_KB[adId][adBody.rasiHouseNumber - 1];
    adSummary = `${adId} Antardasha activates House ${adBody.rasiHouseNumber} (${adBody.signName}, ${adBody.dignity}${adRuled.length ? `, ruling H${adRuled.join('&')}` : ''}), bringing focus to ${PLANET_ARCHETYPE[adId]}. ${relNote} Key signature: ${adKb.headline}.`;
  }

  let pdSummary: string | undefined;
  if (pdId && pdBody) {
    pdSummary = `Pratyantardasha ruler ${pdId} in House ${pdBody.rasiHouseNumber} (${pdBody.signName}, ${pdBody.dignity}) sets day-to-day trigger timing around ${PLANET_ARCHETYPE[pdId]}.`;
  }

  const d9Md = chart.divisionalCharts?.D9?.placements?.find((p) => p.id === mdId);
  const d10Md = chart.divisionalCharts?.D10?.placements?.find((p) => p.id === mdId);
  const d9AndD10Note =
    d9Md && d10Md
      ? `In D9 Navamsa, ${mdId} sits in ${d9Md.signName} (H${d9Md.houseFromVargaLagna}, ${d9Md.dignity}); in D10 Dasamsa, ${mdId} occupies ${d10Md.signName} (H${d10Md.houseFromVargaLagna}, ${d10Md.dignity}).`
      : d9Md
        ? `In D9 Navamsa, ${mdId} sits in ${d9Md.signName} (H${d9Md.houseFromVargaLagna}, ${d9Md.dignity}); D10 Dasamsa unavailable.`
        : 'D9 Navamsa and D10 Dasamsa placements unavailable for this chart.';

  const activatedHouses = Array.from(
    new Set([
      mdBody.rasiHouseNumber,
      ...mdRuled,
      ...(adBody ? [adBody.rasiHouseNumber] : []),
      ...adRuled,
    ])
  ).sort((a, b) => a - b);

  const keyEffects = [
    `Primary houses activated: ${activatedHouses.map((h) => `H${h}`).join(', ')}.`,
    `Natal SAV support in ${mdId}'s sign (${mdBody.signName}): ${mdSav} bindus (${mdSav >= 28 ? 'strong backing' : 'requires steady persistence'}).`,
    ...(mdBody.isRetrograde && mdId !== 'Rahu' && mdId !== 'Ketu'
      ? [`${mdId} is Retrograde — results may manifest via revisiting past plans or unexpected second turns.`]
      : []),
    ...(mdBody.isCombust ? [`${mdId} is Combust — external recognition grows quietly after inner refinement.`] : []),
    ...(mdBody.dignity === 'Exalted' || mdBody.dignity === 'Moolatrikona'
      ? [`Classical Rule 1: Exalted/Moolatrikona lord grants peak prosperity, public honor, and material advancement.`]
      : mdBody.dignity === 'Debilitated'
        ? [`Classical Rule 2: Debilitated planet brings testing obstacles and requires conscious remedial stabilization.`]
        : []),
    ...(adBody
      ? relationLabel(mdBody.rasiHouseNumber, adBody.rasiHouseNumber).label.includes('6/8')
        ? [`Classical Rule 10: MD–AD 6/8 (Shadashtaka) geometry signifies mutual friction, health care needs, or rivalry resistance.`]
        : relationLabel(mdBody.rasiHouseNumber, adBody.rasiHouseNumber).label.includes('2/12')
          ? [`Classical Rule 11: MD–AD 2/12 (Dwirdwadasha) disposition triggers financial expenditures and strategic adjustment.`]
          : relationLabel(mdBody.rasiHouseNumber, adBody.rasiHouseNumber).label.includes('5/9')
            ? [`Classical Rule 9: MD–AD 5/9 (Trikona) trinal harmony bestows fortune, intellectual elevation, and mentors' grace.`]
            : []
      : []),
    ...(['Saturn', 'Mars', 'Rahu'].includes(mdId)
      ? [`Classical Rule 21 & 24 (Jeeva vs Dravya): Natural malefic when strong yields tangible assets and authority, but requires mindful physical health care.`]
      : ['Jupiter', 'Venus', 'Mercury'].includes(mdId)
        ? [`Classical Rule 23 (Jeeva vs Dravya): Natural benefic fosters mental tranquility, family happiness, and ethical standing in proportion to Shadbala strength.`]
        : []),
    ...(() => {
      const bInfo = computeBadhakaAndFunctionalDoshas(chart, mdId);
      const notes: string[] = [];
      if (bInfo.badhaka.isDashaActive) {
        notes.push(`Classical Rule (Badhakadhipati Alert): ${mdId} is the Badhaka Lord for ${chart.ascendant.signName} Lagna (House ${bInfo.badhaka.badhakaHouseNumber}) — pace major initiatives cautiously and propitiate Lord Shiva.`);
      }
      const kDosha = bInfo.kendradhipatya.find((k) => k.planet === mdId && !k.isCancelled);
      if (kDosha) {
        notes.push(`Classical Rule (Kendradhipatya Blemish): ${mdId} owns Kendra House(s) ${kDosha.ruledKendras.join(' & ')} (${kDosha.severity}) — requires strict ethical compliance in commitments.`);
      }
      return notes;
    })(),
  ];

  const guidance =
    score >= 65
      ? `Leverage this period proactively in matters of Houses ${activatedHouses.slice(0, 3).join(', ')}; supportive Gochar transits of Jupiter/Saturn will accelerate tangible milestones.`
      : `Pace major risks carefully during this chapter; prioritize steady discipline, verify agreements twice, and lean on Mantra/Upaya for ${adId ?? mdId}.`;

  const title = adLordRaw
    ? pdLordRaw
      ? `${mdLordRaw} / ${adLordRaw} / ${pdLordRaw}`
      : `${mdLordRaw} / ${adLordRaw}`
    : `${mdLordRaw} Mahadasha`;

  return {
    title,
    mdLord: mdLordRaw,
    adLord: adLordRaw,
    pdLord: pdLordRaw,
    startDate,
    endDate,
    favorability,
    score,
    mdSummary,
    adSummary,
    pdSummary,
    mutualAxis,
    activatedHouses,
    d9AndD10Note,
    keyEffects,
    guidance,
  };
}
