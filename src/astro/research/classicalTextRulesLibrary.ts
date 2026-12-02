import { OWN_SIGNS, SIGNS } from '../constants';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';
import { getHousesRuledByPlanet } from './planetaryRelationshipEngine';

export type ClassicalTreatiseId =
  | 'BPHS'
  | 'Phaladeepika'
  | 'Brihat Jataka'
  | 'Jataka Parijata'
  | 'Sarvartha Chintamani'
  | 'Uttara Kalamrita'
  | 'Jaimini Sutras';

export type ClassicalRuleStatus = 'Active' | 'Partial / Bhanga' | 'Inactive';

export interface ClassicalRuleEvaluation {
  status: ClassicalRuleStatus;
  statusReasonEn: string;
  statusReasonHi: string;
  involvedPlanets: NineGrahaId[];
}

export interface ClassicalRuleDefinition {
  ruleId: string;
  treatise: ClassicalTreatiseId;
  citation: string;
  category: 'Raja' | 'Dhana' | 'Mahapurusha' | 'Marriage' | 'Career' | 'Longevity' | 'Dosha & Bhanga' | 'Jaimini';
  titleEn: string;
  titleHi: string;
  simpleMeaningEn: string;
  simpleMeaningHi: string;
  conditionsEn: string;
  conditionsHi: string;
  exceptionsBhangaEn: string;
  exceptionsBhangaHi: string;
  sampleChartNoteEn: string;
  sampleChartNoteHi: string;
  engineModuleRef: string;
  evaluate: (chart: ChartData) => ClassicalRuleEvaluation;
}

export interface EvaluatedClassicalRule extends Omit<ClassicalRuleDefinition, 'evaluate'> {
  evaluation: ClassicalRuleEvaluation;
}

export const CLASSICAL_TREATISES: Array<{
  id: ClassicalTreatiseId;
  author: string;
  labelHi: string;
}> = [
  { id: 'BPHS', author: 'Maharishi Parashara', labelHi: 'बृहत् पाराशर होरा शास्त्र' },
  { id: 'Phaladeepika', author: 'Mantreswara', labelHi: 'फलदीपिका' },
  { id: 'Brihat Jataka', author: 'Varahamihira', labelHi: 'बृहत् जातक' },
  { id: 'Jataka Parijata', author: 'Vaidyanatha Dikshita', labelHi: 'जातक पारिजात' },
  { id: 'Sarvartha Chintamani', author: 'Venkatesh Daivagna', labelHi: 'सर्वार्थ चिंतामणि' },
  { id: 'Uttara Kalamrita', author: 'Kalidasa', labelHi: 'उत्तर कालामृत' },
  { id: 'Jaimini Sutras', author: 'Maharishi Jaimini', labelHi: 'जैमिनी सूत्र' },
];

function getLordOfHouse(chart: ChartData, house: number): SevenPlanetId {
  return SIGNS[(chart.ascendant.signIndex + house - 1) % 12].lord;
}

function getPlanet(chart: ChartData, id: NineGrahaId) {
  return chart.planets.find((p) => p.id === id);
}

function inHouses(house: number, set: number[]): boolean {
  return set.includes(house);
}

function evalPanchaMahapurusha(
  chart: ChartData,
  planet: SevenPlanetId,
  yogaName: string
): ClassicalRuleEvaluation {
  const pl = getPlanet(chart, planet);
  if (!pl) {
    return {
      status: 'Inactive',
      statusReasonEn: `${planet} placement unavailable.`,
      statusReasonHi: `${planet} की स्थिति उपलब्ध नहीं है।`,
      involvedPlanets: [],
    };
  }
  const kendra = inHouses(pl.rasiHouseNumber, [1, 4, 7, 10]);
  const strongDignity = pl.dignity === 'Exalted' || pl.dignity === 'Moolatrikona' || pl.dignity === 'Own Sign';
  if (kendra && strongDignity) {
    if (pl.isCombust) {
      return {
        status: 'Partial / Bhanga',
        statusReasonEn: `${planet} sits in Kendra House ${pl.rasiHouseNumber} (${pl.dignity}), but combustion near Sun softens external expression.`,
        statusReasonHi: `${planet} केंद्र भाव ${pl.rasiHouseNumber} (${pl.dignity}) में हैं, परंतु सूर्य के समीप अस्त होने से फल आंशिक है।`,
        involvedPlanets: [planet],
      };
    }
    return {
      status: 'Active',
      statusReasonEn: `${yogaName} active: ${planet} is ${pl.dignity} in Kendra House ${pl.rasiHouseNumber} (${pl.signName}).`,
      statusReasonHi: `${yogaName} सक्रिय: ${planet} केंद्र भाव ${pl.rasiHouseNumber} (${pl.signName}) में ${pl.dignity} अवस्था में हैं।`,
      involvedPlanets: [planet],
    };
  }
  return {
    status: 'Inactive',
    statusReasonEn: `${planet} is in House ${pl.rasiHouseNumber} (${pl.dignity}); requires Kendra + Own/Exalted sign.`,
    statusReasonHi: `${planet} भाव ${pl.rasiHouseNumber} (${pl.dignity}) में हैं; केंद्र और उच्च/स्वराशि आवश्यक।`,
    involvedPlanets: [planet],
  };
}

export const CLASSICAL_RESEARCH_RULES: ClassicalRuleDefinition[] = [
  // BPHS
  {
    ruleId: 'RULE-BPHS-01',
    treatise: 'BPHS',
    citation: 'BPHS Ch. 41, vv. 1–12',
    category: 'Raja',
    titleEn: 'Kendra–Trikona Rajayoga (Sovereign Alliance)',
    titleHi: 'केंद्र-त्रिकोण राजयोग (पाराशरी मूल सूत्र)',
    simpleMeaningEn: 'Conjunction or mutual exchange between lords of Quadrant (1,4,7,10) and Trine (1,5,9) houses grants authority, respect, and enduring career rise.',
    simpleMeaningHi: 'केंद्र (1,4,7,10) एवं त्रिकोण (1,5,9) भावों के स्वामियों की युति या राशि-परिवर्तन जातक को पद, प्रतिष्ठा और राजसी उन्नति देता है।',
    conditionsEn: 'A Kendra lord and Trikona lord occupy the same sign/house or exchange signs (Parivartana).',
    conditionsHi: 'केंद्रेश और त्रिकोणेश एक ही राशि में स्थित हों अथवा आपस में राशि परिवर्तन करें।',
    exceptionsBhangaEn: 'Weakened if either lord also owns a Dusthana (6,8,12), is deeply combust, or suffers planetary war loss.',
    exceptionsBhangaHi: 'यदि कोई स्वामी 6/8/12 भाव का भी स्वामी हो या पूर्ण अस्त/नीच हो तो फल आंशिक या विलंबित होता है।',
    sampleChartNoteEn: 'In Cancer Lagna, Mars (5th+10th Yogakaraka) with Jupiter (9th lord) forms an unmistakable Rajayoga.',
    sampleChartNoteHi: 'कर्क लग्न में मंगल (5वें+10वें योगकारक) और गुरु (9वें स्वामी) की युति प्रबल राजयोग बनाती है।',
    engineModuleRef: 'classicalYogasKb.ts · Combined Event Engine',
    evaluate: (chart) => {
      const kendraLords = [1, 4, 7, 10].map((h) => getLordOfHouse(chart, h));
      const trikonaLords = [5, 9].map((h) => getLordOfHouse(chart, h));
      for (const kl of kendraLords) {
        for (const tl of trikonaLords) {
          if (kl === tl) {
            const b = getPlanet(chart, kl);
            if (b && !inHouses(b.rasiHouseNumber, [6, 8, 12])) {
              return {
                status: 'Active',
                statusReasonEn: `Yogakaraka ${kl} owns both Kendra and Trikona houses and sits in House ${b.rasiHouseNumber}.`,
                statusReasonHi: `योगकारक ${kl} केंद्र एवं त्रिकोण दोनों के स्वामी होकर भाव ${b.rasiHouseNumber} में स्थित हैं।`,
                involvedPlanets: [kl],
              };
            }
          }
          const kb = getPlanet(chart, kl);
          const tb = getPlanet(chart, tl);
          if (kb && tb && kb.signIndex === tb.signIndex) {
            const weak = kb.dignity === 'Debilitated' || tb.dignity === 'Debilitated' || kb.isCombust || tb.isCombust;
            return {
              status: weak ? 'Partial / Bhanga' : 'Active',
              statusReasonEn: weak
                ? `${kl} (Kendra) & ${tl} (Trikona) unite in ${kb.signName}, moderated by debilitation/combustion.`
                : `${kl} (Kendra) & ${tl} (Trikona) form conjunction Rajayoga in ${kb.signName} (House ${kb.rasiHouseNumber}).`,
              statusReasonHi: weak
                ? `${kl} (केंद्रेश) व ${tl} (त्रिकोणेश) की युति ${kb.signName} में है, परंतु नीच/अस्त से आंशिक फल।`
                : `${kl} (केंद्रेश) व ${tl} (त्रिकोणेश) की युति ${kb.signName} (भाव ${kb.rasiHouseNumber}) में राजयोग बना रही है।`,
              involvedPlanets: [kl, tl],
            };
          }
        }
      }
      return {
        status: 'Inactive',
        statusReasonEn: 'No direct Kendra–Trikona lord conjunction or single-planet Yogakaraka placed cleanly.',
        statusReasonHi: 'प्रत्यक्ष केंद्र-त्रिकोण स्वामी युति या एकल योगकारक संयोग सक्रिय नहीं है।',
        involvedPlanets: [],
      };
    },
  },
  {
    ruleId: 'RULE-BPHS-02',
    treatise: 'BPHS',
    citation: 'BPHS Ch. 36, vv. 3–4',
    category: 'Raja',
    titleEn: 'Gajakesari Yoga (Wisdom & Lasting Reputation)',
    titleHi: 'गजकेसरी योग (बुद्धि एवं सुयश)',
    simpleMeaningEn: 'Jupiter in a Quadrant (1st, 4th, 7th, 10th) from Moon bestows generosity, moral clarity, leadership, and lasting goodwill.',
    simpleMeaningHi: 'चंद्रमा से केंद्र (1, 4, 7, 10) में बृहस्पति स्थित होने पर जातक विवेकशील, सम्मानित और दीर्घकालिक यश प्राप्त करता है।',
    conditionsEn: 'Distance from Moon sign to Jupiter sign is 1, 4, 7, or 10 signs.',
    conditionsHi: 'चंद्र राशि से गुरु 1, 4, 7 अथवा 10वें स्थान में हों।',
    exceptionsBhangaEn: 'Cancelled or weakened if Jupiter is debilitated, combust, or heavily afflicted by Saturn/Rahu without Neechabhanga.',
    exceptionsBhangaHi: 'यदि गुरु नीच, अस्त या पाप-पीड़ित हों तो फल की तीव्रता कम होती है।',
    sampleChartNoteEn: 'Moon in Pisces and Jupiter in Gemini (4th from Moon) gives strong scholarly reputation.',
    sampleChartNoteHi: 'मीन चंद्र व मिथुन गुरु (चतुर्थ केंद्र) उत्तम विद्वत्ता व मान-सम्मान देते हैं।',
    engineModuleRef: 'classicalYogasKb.ts · Dasha & Prophecy Engine',
    evaluate: (chart) => {
      const moon = getPlanet(chart, 'Moon');
      const jup = getPlanet(chart, 'Jupiter');
      if (!moon || !jup) return { status: 'Inactive', statusReasonEn: 'Missing planet data.', statusReasonHi: 'डेटा उपलब्ध नहीं।', involvedPlanets: [] };
      const diff = ((jup.signIndex - moon.signIndex + 12) % 12) + 1;
      if ([1, 4, 7, 10].includes(diff)) {
        const weak = jup.dignity === 'Debilitated' || jup.isCombust;
        return {
          status: weak ? 'Partial / Bhanga' : 'Active',
          statusReasonEn: weak
            ? `Jupiter is ${diff}th from Moon, partially moderated by ${jup.isCombust ? 'combustion' : 'debilitation'}.`
            : `Jupiter occupies Kendra (${diff}th sign) from Natal Moon in ${jup.signName}.`,
          statusReasonHi: weak
            ? `गुरु चंद्र से ${diff}वें भाव में हैं, परंतु ${jup.isCombust ? 'अस्त' : 'नीच'} होने से आंशिक फल।`
            : `गुरु जन्म चंद्र से ${diff}वें केंद्र (${jup.signName}) में स्थित हैं।`,
          involvedPlanets: ['Moon', 'Jupiter'],
        };
      }
      return {
        status: 'Inactive',
        statusReasonEn: `Jupiter is ${diff}th from Moon (requires 1, 4, 7, or 10).`,
        statusReasonHi: `गुरु चंद्र से ${diff}वें स्थान में हैं (1, 4, 7, 10 आवश्यक)।`,
        involvedPlanets: ['Moon', 'Jupiter'],
      };
    },
  },
  {
    ruleId: 'RULE-BPHS-03',
    treatise: 'BPHS',
    citation: 'BPHS Ch. 42, vv. 1–6',
    category: 'Dhana',
    titleEn: 'Vipareeta Raja Yoga (Turnaround Through Adversity)',
    titleHi: 'विपरीत राजयोग (संकट से अभ्युदय)',
    simpleMeaningEn: 'Lord of a Dusthana house (6th, 8th, or 12th) placed inside another Dusthana transforms challenges and rivals into sudden gains.',
    simpleMeaningHi: 'त्रिक (6, 8, 12) भाव का स्वामी अन्य त्रिक भाव में स्थित हो तो विपत्तियों, प्रतिस्पर्धा व अवरोधों से आकस्मिक सफलता मिलती है।',
    conditionsEn: '6th, 8th, or 12th lord sits in houses 6, 8, or 12.',
    conditionsHi: '6, 8 या 12वें भाव का स्वामी 6, 8 या 12वें भाव में ही विराजमान हो।',
    exceptionsBhangaEn: 'Needs Lagna lord strength so initial struggle does not overwhelm health; conjunction with Kendra/Trikona lord dilutes purity.',
    exceptionsBhangaHi: 'लग्नेश का सबल होना आवश्यक है, अन्यथा सफलता से पूर्व संघर्ष अधिक रहता है।',
    sampleChartNoteEn: 'Sarala Yoga occurs when the 8th lord sits cleanly in the 6th or 12th.',
    sampleChartNoteHi: 'अष्टमेश का छठे या बारहवें भाव में होना सरल विपरीत राजयोग कहलाता है।',
    engineModuleRef: 'classicalYogasKb.ts · Combined Event Engine',
    evaluate: (chart) => {
      const trikas = [6, 8, 12];
      const lagnaLord = getLordOfHouse(chart, 1);
      const lBody = getPlanet(chart, lagnaLord);
      for (const h of trikas) {
        const lord = getLordOfHouse(chart, h);
        const body = getPlanet(chart, lord);
        if (body && trikas.includes(body.rasiHouseNumber) && body.rasiHouseNumber !== h) {
          const lagnaStrong = lBody && !['Debilitated', 'Great Enemy'].includes(lBody.dignity);
          return {
            status: lagnaStrong ? 'Active' : 'Partial / Bhanga',
            statusReasonEn: `House ${h} lord ${lord} sits in Dusthana House ${body.rasiHouseNumber}${lagnaStrong ? ' with stable Lagna support' : ' (needs Lagna strengthening)'}.`,
            statusReasonHi: `भाव ${h} के स्वामी ${lord} त्रिक भाव ${body.rasiHouseNumber} में हैं${lagnaStrong ? ' तथा लग्नेश सहायक हैं' : ' (लग्नेश बल कम)'}।`,
            involvedPlanets: [lord, lagnaLord],
          };
        }
      }
      return {
        status: 'Inactive',
        statusReasonEn: 'No 6th/8th/12th lord cross-placed into another Dusthana house.',
        statusReasonHi: 'कोई त्रिकेश अन्य त्रिक भाव में परिवर्तित नहीं है।',
        involvedPlanets: [],
      };
    },
  },
  {
    ruleId: 'RULE-BPHS-04',
    treatise: 'BPHS',
    citation: 'BPHS Ch. 49, vv. 25–30',
    category: 'Dosha & Bhanga',
    titleEn: 'Neechabhanga Rajayoga (Cancellation of Debilitation)',
    titleHi: 'नीचभंग राजयोग (संघर्ष के बाद उच्च शिखर)',
    simpleMeaningEn: 'A debilitated planet overcomes weakness and yields resilient turnaround when its debilitation sign lord or exaltation lord occupies a Kendra from Lagna or Moon.',
    simpleMeaningHi: 'नीच ग्रह की राशि का स्वामी अथवा उस राशि में उच्च होने वाला ग्रह लग्न या चंद्रमा से केंद्र में हो तो नीचभंग होकर उच्च उत्थान देता है।',
    conditionsEn: 'Planet is in its Debilitation sign, and its sign dispositor stands in Kendra (1,4,7,10) from Lagna or Moon.',
    conditionsHi: 'ग्रह नीच राशि में हो और उस राशि का स्वामी लग्न या चंद्र से केंद्र (1,4,7,10) में स्थित हो।',
    exceptionsBhangaEn: 'Even with Neechabhanga, results manifest in the second half of Dasha after early testing.',
    exceptionsBhangaHi: 'नीचभंग में भी प्रारंभिक परीक्षा के पश्चात ही श्रेष्ठ फल प्राप्त होते हैं।',
    sampleChartNoteEn: 'Saturn debilitated in Aries with Mars in Capricorn (10th or Kendra from Moon) converts delay into mastery.',
    sampleChartNoteHi: 'मेष में नीच शनि और मकर (केंद्र) में मंगल होने पर विलंब के बाद स्थायी सामर्थ्य मिलता है।',
    engineModuleRef: 'planetaryRelationshipEngine.ts · Predictions Engine',
    evaluate: (chart) => {
      const deb = chart.planets.filter((p) => p.dignity === 'Debilitated');
      const moon = getPlanet(chart, 'Moon');
      if (deb.length === 0) {
        return {
          status: 'Inactive',
          statusReasonEn: 'No graha in the chart is debilitated (rule only triggers when debilitation occurs).',
          statusReasonHi: 'कुंडली में कोई ग्रह नीच नहीं है (यह नियम नीच ग्रह होने पर लागू होता है)।',
          involvedPlanets: [],
        };
      }
      for (const p of deb) {
        const disp = getPlanet(chart, p.signLord);
        const moonDiff = disp && moon ? ((disp.signIndex - moon.signIndex + 12) % 12) + 1 : 0;
        const bhanga = disp && (inHouses(disp.rasiHouseNumber, [1, 4, 7, 10]) || [1, 4, 7, 10].includes(moonDiff));
        if (bhanga) {
          return {
            status: 'Active',
            statusReasonEn: `${p.id} is debilitated in ${p.signName}, cancelled cleanly because dispositor ${p.signLord} occupies Kendra.`,
            statusReasonHi: `${p.id} (${p.signName}) नीच हैं, परंतु राशि स्वामी ${p.signLord} केंद्र में होने से नीचभंग सक्रिय है।`,
            involvedPlanets: [p.id as NineGrahaId, p.signLord],
          };
        }
      }
      return {
        status: 'Partial / Bhanga',
        statusReasonEn: `${deb.map((d) => d.id).join(', ')} debilitated without classical Kendra dispositor cancellation.`,
        statusReasonHi: `${deb.map((d) => d.id).join(', ')} नीच हैं और प्रत्यक्ष केंद्र डिस्पॉजिटर से नीचभंग नहीं हो रहा।`,
        involvedPlanets: deb.map((d) => d.id as NineGrahaId),
      };
    },
  },

  // Phaladeepika
  {
    ruleId: 'RULE-PD-01',
    treatise: 'Phaladeepika',
    citation: 'Phaladeepika Ch. 6, vv. 1–4',
    category: 'Mahapurusha',
    titleEn: 'Hamsa Pancha Mahapurusha Yoga (Jupiter)',
    titleHi: 'हंस पंचमहापुरुष योग (बृहस्पति)',
    simpleMeaningEn: 'Jupiter strong in own/exalted sign within a Kendra grants wisdom, ethical leadership, prosperity, and revered teaching.',
    simpleMeaningHi: 'केंद्र में स्वराशि या उच्च का गुरु जातक को ज्ञान, धर्मनिष्ठा, प्रतिष्ठा और आदरणीय नेतृत्व प्रदान करता है।',
    conditionsEn: 'Jupiter in House 1, 4, 7, or 10 in Cancer, Sagittarius, or Pisces.',
    conditionsHi: 'बृहस्पति 1, 4, 7 या 10वें भाव में कर्क, धनु या मीन राशि में हों।',
    exceptionsBhangaEn: 'Reduced if Jupiter is combust by Sun or conjunct malefic Rahu/Saturn.',
    exceptionsBhangaHi: 'सूर्य से अस्त होने या राहु-शनि की प्रबल युति से फल मंद होता है।',
    sampleChartNoteEn: 'Cancer Jupiter in the 4th for Aries Lagna creates strong Hamsa + domestic fortune.',
    sampleChartNoteHi: 'मेष लग्न के 4थे भाव में उच्च कर्क गुरु उत्तम हंस योग बनाते हैं।',
    engineModuleRef: 'classicalYogasKb.ts · 360 Life Matrix Engine',
    evaluate: (chart) => evalPanchaMahapurusha(chart, 'Jupiter', 'Hamsa Yoga'),
  },
  {
    ruleId: 'RULE-PD-02',
    treatise: 'Phaladeepika',
    citation: 'Phaladeepika Ch. 6, vv. 5–7',
    category: 'Mahapurusha',
    titleEn: 'Malavya & Sasa Mahapurusha Yogas (Venus / Saturn)',
    titleHi: 'मालव्य एवं शश महापुरुष योग (शुक्र / शनि)',
    simpleMeaningEn: 'Venus (Malavya) in Kendra in own/exalted sign gives artistry and luxury; Saturn (Sasa) gives disciplined organizational command.',
    simpleMeaningHi: 'केंद्र में स्व/उच्च शुक्र मालव्य (कला, वैभव) तथा स्व/उच्च शनि शश योग (संगठन शक्ति, अधिकार) देते हैं।',
    conditionsEn: 'Venus in 1,4,7,10 in Taurus/Libra/Pisces OR Saturn in 1,4,7,10 in Capricorn/Aquarius/Libra.',
    conditionsHi: 'शुक्र या शनि केंद्र (1,4,7,10) में अपनी स्वराशि, मूलत्रिकोण या उच्च राशि में हों।',
    exceptionsBhangaEn: 'Combustion or heavy 6/8 lordship moderates material ease.',
    exceptionsBhangaHi: 'अस्त होने या त्रिकेशत्व होने पर परिणाम परिश्रम के बाद मिलते हैं।',
    sampleChartNoteEn: 'Taurus Lagna with Venus in Libra is 6th (not Kendra), whereas Taurus Venus in Lagna yields Malavya.',
    sampleChartNoteHi: 'वृष लग्न में शुक्र लग्न में हों तो मालव्य योग बनता है।',
    engineModuleRef: 'classicalYogasKb.ts · Career & Marriage Engines',
    evaluate: (chart) => {
      const m = evalPanchaMahapurusha(chart, 'Venus', 'Malavya Yoga');
      if (m.status !== 'Inactive') return m;
      return evalPanchaMahapurusha(chart, 'Saturn', 'Sasa Yoga');
    },
  },
  {
    ruleId: 'RULE-PD-03',
    treatise: 'Phaladeepika',
    citation: 'Phaladeepika Ch. 7, vv. 2–5',
    category: 'Dhana',
    titleEn: 'Budha–Aditya & Lakshmi Dhana Confluence',
    titleHi: 'बुध-आदित्य एवं धन-योग संयोग',
    simpleMeaningEn: 'Sun and Mercury together sharpen intellect, articulation, and business acumen when Mercury retains independence.',
    simpleMeaningHi: 'सूर्य और बुध की युति से तीव्र बुद्धि, संवाद कौशल, लेखन और व्यावसायिक सफलता मिलती है।',
    conditionsEn: 'Sun and Mercury occupy the same sign.',
    conditionsHi: 'सूर्य और बुध एक ही राशि में स्थित हों।',
    exceptionsBhangaEn: 'If Mercury is within deep combustion (<4° from Sun) or placed in 6/8/12 without dignity, fame reduces to analytical routine.',
    exceptionsBhangaHi: 'यदि बुध सूर्य से अत्यंत निकट अस्त हो या त्रिक भाव में हो तो फल सामान्य हो जाता है।',
    sampleChartNoteEn: 'Sun + Mercury in Virgo (Mercury exalted + own sign) in 10th yields executive excellence.',
    sampleChartNoteHi: 'दशम भाव कन्या राशि में सूर्य-बुध श्रेष्ठ प्रशासनिक दक्षता देते हैं।',
    engineModuleRef: 'lifeSnapshotDossierEngine.ts · Education & Wealth',
    evaluate: (chart) => {
      const sun = getPlanet(chart, 'Sun');
      const mer = getPlanet(chart, 'Mercury');
      if (!sun || !mer) return { status: 'Inactive', statusReasonEn: 'Unavailable.', statusReasonHi: 'उपलब्ध नहीं।', involvedPlanets: [] };
      if (sun.signIndex === mer.signIndex) {
        const orb = Math.abs(sun.degreeInSign - mer.degreeInSign);
        return {
          status: mer.isCombust || orb < 4 ? 'Partial / Bhanga' : 'Active',
          statusReasonEn:
            mer.isCombust || orb < 4
              ? `Sun & Mercury unite in ${sun.signName} (orb ${orb.toFixed(1)}° — deep combustion softens outer Budha-Aditya expression).`
              : `Budha-Aditya active in ${sun.signName} (House ${sun.rasiHouseNumber}, orb ${orb.toFixed(1)}°).`,
          statusReasonHi:
            mer.isCombust || orb < 4
              ? `${sun.signName} में सूर्य-बुध युति (अंतर ${orb.toFixed(1)}°) अस्त होने से आंशिक फल।`
              : `${sun.signName} (भाव ${sun.rasiHouseNumber}) में शुभ बुध-आदित्य योग सक्रिय।`,
          involvedPlanets: ['Sun', 'Mercury'],
        };
      }
      return {
        status: 'Inactive',
        statusReasonEn: `Sun is in ${sun.signName} and Mercury is in ${mer.signName} (separate signs).`,
        statusReasonHi: `सूर्य ${sun.signName} व बुध ${mer.signName} में अलग-अलग राशियों में हैं।`,
        involvedPlanets: ['Sun', 'Mercury'],
      };
    },
  },

  // Brihat Jataka
  {
    ruleId: 'RULE-BJ-01',
    treatise: 'Brihat Jataka',
    citation: 'Brihat Jataka Ch. 13, vv. 1–6',
    category: 'Dhana',
    titleEn: 'Kemadruma & Lunar Support Filter (Sunapha / Anapha / Durdhura)',
    titleHi: 'केमद्रुम एवं चंद्र सपोर्ट नियम (सुनफा / अनफा)',
    simpleMeaningEn: 'Planets flanking the 2nd and 12th houses from Moon anchor mental resilience and wealth; emptiness on both sides creates Kemadruma struggle unless cancelled.',
    simpleMeaningHi: 'चंद्रमा से 2रे या 12वें भाव में ग्रह होने से आर्थिक व मानसिक संबल रहता है; दोनों ओर खाली होने पर केमद्रुम बनता है (जब तक केंद्र भंग न हो)।',
    conditionsEn: 'Check 2nd and 12th signs from Moon for non-Sun, non-nodal planets.',
    conditionsHi: 'चंद्रमा से द्वितीय एवं द्वादश राशि में सूर्य-राहु-केतु से भिन्न ग्रहों की उपस्थिति देखें।',
    exceptionsBhangaEn: 'Kemadruma is cleanly cancelled if any planet occupies a Kendra from Lagna or Moon, or Moon is aspected by Jupiter.',
    exceptionsBhangaHi: 'चंद्र से या लग्न से केंद्र में कोई ग्रह होने पर अथवा चंद्र पर गुरु की दृष्टि होने से केमद्रुम भंग हो जाता है।',
    sampleChartNoteEn: 'Moon flanked by Venus (12th) gives Anapha charm and artistic wealth even during lean periods.',
    sampleChartNoteHi: 'चंद्र से 12वें शुक्र होने पर अनफा योग कला व समृद्धि देता है।',
    engineModuleRef: 'classicalYogasKb.ts · Mental & Finance Engines',
    evaluate: (chart) => {
      const moon = getPlanet(chart, 'Moon');
      if (!moon) return { status: 'Inactive', statusReasonEn: 'Unavailable.', statusReasonHi: 'उपलब्ध नहीं।', involvedPlanets: [] };
      const s2 = (moon.signIndex + 1) % 12;
      const s12 = (moon.signIndex + 11) % 12;
      const validSupport = (pSign: number) =>
        chart.planets.filter(
          (p) =>
            ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.id) &&
            p.signIndex === pSign
        );
      const sup2 = validSupport(s2);
      const sup12 = validSupport(s12);
      if (sup2.length > 0 || sup12.length > 0) {
        const label = sup2.length > 0 && sup12.length > 0 ? 'Durdhura' : sup2.length > 0 ? 'Sunapha' : 'Anapha';
        const planets = [...sup2, ...sup12].map((p) => p.id as NineGrahaId);
        return {
          status: 'Active',
          statusReasonEn: `Positive Lunar Yoga (${label}) formed by ${planets.join(', ')} flanking Moon.`,
          statusReasonHi: `चंद्रमा के पार्श्व में ${planets.join(', ')} द्वारा शुभ ${label} योग निर्मित है।`,
          involvedPlanets: ['Moon', ...planets],
        };
      }
      const kendraOccupied = chart.planets.some((p) => inHouses(p.rasiHouseNumber, [1, 4, 7, 10]) && p.id !== 'Rahu' && p.id !== 'Ketu');
      return {
        status: kendraOccupied ? 'Partial / Bhanga' : 'Inactive',
        statusReasonEn: kendraOccupied
          ? 'Signs 2nd/12th from Moon lack planets (Kemadruma tendency), but cancelled by Kendra occupancy from Lagna.'
          : 'No planetary flanking around Moon; emotional self-reliance is emphasized.',
        statusReasonHi: kendraOccupied
          ? 'चंद्र के दोनों ओर ग्रह नहीं हैं, परंतु लग्न केंद्र में ग्रह होने से केमद्रुम दोष भंग है।'
          : 'चंद्र के पार्श्व खाली हैं, आत्म-निर्भरता प्रमुख रहेगी।',
        involvedPlanets: ['Moon'],
      };
    },
  },
  {
    ruleId: 'RULE-BJ-02',
    treatise: 'Brihat Jataka',
    citation: 'Brihat Jataka Ch. 2, v. 11 & Ch. 11',
    category: 'Career',
    titleEn: '10th From Lagna, Moon & Sun Career Synthesis',
    titleHi: 'लग्न, चंद्र व सूर्य से दशम भाव कर्म-निर्णय',
    simpleMeaningEn: 'Profession follows the strongest among the 10th house lords counted from Ascendant, Moon, and Sun, plus its Navamsha dispositor.',
    simpleMeaningHi: 'लग्न, चंद्र तथा सूर्य तीनों से दशम भाव के स्वामियों में जो सर्वाधिक बली हो और उसके नवांश स्वामी के अनुसार आजीविका निर्धारित होती है।',
    conditionsEn: 'Inspect lords of 10th from Lagna, 10th from Moon, and 10th from Sun along with their D9 sign.',
    conditionsHi: 'लग्न, चंद्र और सूर्य से दशमेश तथा उनके नवांश स्वामी का बल जांचें।',
    exceptionsBhangaEn: 'Affliction to the strongest 10th lord shifts profession toward independent consultancy or unconventional fields.',
    exceptionsBhangaHi: 'बलवान दशमेश पीड़ित हो तो नौकरी के स्थान पर स्वतंत्र कार्य या तकनीकी क्षेत्र फलता है।',
    sampleChartNoteEn: 'Used in D10 + D9 cross-validation when ranking Career Change vs Promotion.',
    sampleChartNoteHi: 'करियर बदलाव बनाम पदोन्नति के संयुक्त विश्लेषण में प्रयुक्त।',
    engineModuleRef: 'combinedEventPredictionEngine.ts · Career Predictor',
    evaluate: (chart) => {
      const l10 = getLordOfHouse(chart, 10);
      const moon = getPlanet(chart, 'Moon');
      const m10 = SIGNS[((moon?.signIndex ?? 0) + 9) % 12].lord;
      const body = getPlanet(chart, l10);
      const sb = chart.shadbala.find((s) => s.planet === l10);
      const strong = Boolean(sb?.isStrong || (body && ['Exalted', 'Own Sign', 'Moolatrikona', 'Friend'].includes(body.dignity)));
      return {
        status: strong ? 'Active' : 'Partial / Bhanga',
        statusReasonEn: `10th lord from Lagna is ${l10} (${body?.dignity ?? '-'}), 10th lord from Moon is ${m10}. ${strong ? 'Strong Karma foundation.' : 'Moderate Karma strength.'}`,
        statusReasonHi: `लग्न दशमेश ${l10} (${body?.dignity ?? '-'}) एवं चंद्र दशमेश ${m10} हैं। ${strong ? 'सबल कर्म आधार।' : 'मध्यम कर्म बल।'}`,
        involvedPlanets: [l10, m10],
      };
    },
  },

  // Jataka Parijata
  {
    ruleId: 'RULE-JP-01',
    treatise: 'Jataka Parijata',
    citation: 'Jataka Parijata Ch. 14, vv. 1–14',
    category: 'Marriage',
    titleEn: '7th House, Kalatra-Karaka Venus & Navamsha Alignment',
    titleHi: 'सप्तम भाव, कलत्रकारक शुक्र व नवांश संतुलन',
    simpleMeaningEn: 'Lasting marital harmony depends on the 7th lord dignity, unafflicted Venus (Kalatrakaraka), and benefic strength in D9 Navamsha.',
    simpleMeaningHi: 'दांपत्य सुख सप्तमेश के बल, अ-पीड़ित शुक्र तथा नवांश (D9) में सप्तम भाव की स्थिति पर निर्भर करता है।',
    conditionsEn: '7th lord well placed outside 6/8/12 dusthanas + Venus not debilitated/combust.',
    conditionsHi: 'सप्तमेश त्रिक (6/8/12) से मुक्त हो और शुक्र नीच या अस्त न हों।',
    exceptionsBhangaEn: 'Jupiter’s drishti on 7th house, 7th lord, or Venus cancels most relationship delays and friction.',
    exceptionsBhangaHi: 'सप्तम भाव, सप्तमेश या शुक्र पर गुरु की दृष्टि दांपत्य बाधाओं को शांत कर देती है।',
    sampleChartNoteEn: '7th lord in D9 exaltation rescues tough D1 7th house aspects after maturity.',
    sampleChartNoteHi: 'नवांश में उच्च सप्तमेश होने पर प्रारंभिक मतभेद विवाह के बाद सुलझ जाते हैं।',
    engineModuleRef: 'marriageAstrologyEngine.ts · Matching Research',
    evaluate: (chart) => {
      const l7 = getLordOfHouse(chart, 7);
      const b7 = getPlanet(chart, l7);
      const ven = getPlanet(chart, 'Venus');
      const jupAsp = chart.aspects.some((a) => a.from === 'Jupiter' && (a.to === l7 || a.to === 'Venus'));
      const good7 = Boolean(b7 && !inHouses(b7.rasiHouseNumber, [6, 8, 12]) && ven && ven.dignity !== 'Debilitated');
      return {
        status: good7 || jupAsp ? 'Active' : 'Partial / Bhanga',
        statusReasonEn: `7th Lord ${l7} is in House ${b7?.rasiHouseNumber ?? '-'} (${b7?.dignity ?? '-'}), Venus is ${ven?.dignity ?? '-'}${jupAsp ? ' · Jupiter protects 7th/Venus.' : '.'}`,
        statusReasonHi: `सप्तमेश ${l7} भाव ${b7?.rasiHouseNumber ?? '-'} (${b7?.dignity ?? '-'}) में तथा शुक्र ${ven?.dignity ?? '-'} हैं${jupAsp ? ' · गुरु का रक्षक प्रभाव सक्रिय है।' : '।'}`,
        involvedPlanets: [l7, 'Venus'],
      };
    },
  },
  {
    ruleId: 'RULE-JP-02',
    treatise: 'Jataka Parijata',
    citation: 'Jataka Parijata Ch. 7 · Kuja Dosha & Parihara',
    category: 'Dosha & Bhanga',
    titleEn: 'Manglik / Kuja Dosha Verification & Classical Cancellations',
    titleHi: 'मांगलिक दोष एवं प्रामाणिक भंग परीक्षण',
    simpleMeaningEn: 'Mars in houses 1, 2, 4, 7, 8, or 12 creates Kuja Dosha heat, but multiple classical rules cancel or neutralize it.',
    simpleMeaningHi: 'लग्न, 2, 4, 7, 8 या 12वें भाव में मंगल कुज दोष बनाते हैं, परंतु स्वराशि, गुरु-दृष्टि या सम-सप्तक से यह दोष भंग भी होता है।',
    conditionsEn: 'Mars in House 1, 2, 4, 7, 8, or 12 from Lagna (and checked from Moon/Venus).',
    conditionsHi: 'मंगल लग्न से 1, 2, 4, 7, 8 या 12वें भाव में स्थित हों।',
    exceptionsBhangaEn: 'Cancelled if Mars is in own/exalted sign (Aries/Scorpio/Capricorn), conjunct or aspected by Jupiter, or in movable signs in specific bhavas.',
    exceptionsBhangaHi: 'स्वराशि/उच्च मंगल होने पर अथवा गुरु की युति/दृष्टि होने पर मंगल दोष का शमन हो जाता है।',
    sampleChartNoteEn: 'Mars in Cancer in 4th can give Dosha, whereas Mars in Aries in 4th for Capricorn Lagna gives Ruchaka Bhanga.',
    sampleChartNoteHi: 'मकर लग्न के चौथे भाव मेष राशि में मंगल रुचक योग बनाकर दोष भंग करते हैं।',
    engineModuleRef: 'classicalDoshasEngine.ts · Marriage Matching',
    evaluate: (chart) => {
      const mars = getPlanet(chart, 'Mars');
      if (!mars) return { status: 'Inactive', statusReasonEn: 'Unavailable.', statusReasonHi: 'उपलब्ध नहीं।', involvedPlanets: [] };
      const inKujaHouse = inHouses(mars.rasiHouseNumber, [1, 2, 4, 7, 8, 12]);
      if (!inKujaHouse) {
        return {
          status: 'Inactive',
          statusReasonEn: `Mars sits safely in House ${mars.rasiHouseNumber} (Non-Manglik from Lagna).`,
          statusReasonHi: `मंगल भाव ${mars.rasiHouseNumber} में हैं (लग्न से अ-मांगलिक)।`,
          involvedPlanets: ['Mars'],
        };
      }
      const jupLink = chart.aspects.some((a) => a.from === 'Jupiter' && a.to === 'Mars') || getPlanet(chart, 'Jupiter')?.signIndex === mars.signIndex;
      const ownOrExalt = ['Exalted', 'Own Sign', 'Moolatrikona'].includes(mars.dignity);
      if (jupLink || ownOrExalt) {
        return {
          status: 'Partial / Bhanga',
          statusReasonEn: `Mars in House ${mars.rasiHouseNumber} triggers Kuja placement, neutralized by ${ownOrExalt ? mars.dignity : 'Jupiter aspect/conjunction'}.`,
          statusReasonHi: `मंगल भाव ${mars.rasiHouseNumber} में हैं परंतु ${ownOrExalt ? mars.dignity : 'गुरु प्रभाव'} से दोष भंग (Parihara) प्राप्त है।`,
          involvedPlanets: jupLink ? ['Mars', 'Jupiter'] : ['Mars'],
        };
      }
      return {
        status: 'Active',
        statusReasonEn: `Mars in House ${mars.rasiHouseNumber} (${mars.signName}) without major Parihara; match carefully with partner chart.`,
        statusReasonHi: `भाव ${mars.rasiHouseNumber} (${mars.signName}) में मंगल दोष सक्रिय है; मिलान में सावधानी उचित।`,
        involvedPlanets: ['Mars'],
      };
    },
  },

  // Sarvartha Chintamani
  {
    ruleId: 'RULE-SC-01',
    treatise: 'Sarvartha Chintamani',
    citation: 'Sarvartha Chintamani Ch. 4 · Bhava Phala',
    category: 'Career',
    titleEn: 'Chaturtha–Griha Vahana Yoga (Property & Vehicles)',
    titleHi: 'चतुर्थ गृह-वाहन सुख एवं अचल संपत्ति योग',
    simpleMeaningEn: 'Connection of 4th lord with Venus, Mars, and 9th/11th lords promises landed property, comfortable home, and vehicles.',
    simpleMeaningHi: 'चतुर्थेश का शुक्र, मंगल या नवम-एकादशेश से शुभ संबंध भवन, भूमि तथा वाहन सुख प्रदान करता है।',
    conditionsEn: '4th lord in Kendra/Trikona/11th or dignified Venus/Mars linking House 4.',
    conditionsHi: 'चतुर्थेश केंद्र/त्रिकोण/11वें में हो अथवा शुक्र-मंगल से चतुर्थ भाव पुष्ट हो।',
    exceptionsBhangaEn: '4th lord in 6/8/12 or afflicted by Saturn/Rahu delays possession until Dasha/4th transit.',
    exceptionsBhangaHi: 'चतुर्थेश त्रिक भाव में या शनि-राहु से पीड़ित हो तो संपत्ति प्राप्ति विलंब या ऋण के माध्यम से होती है।',
    sampleChartNoteEn: 'Evaluated directly in combined D4 Property acquisition scoring.',
    sampleChartNoteHi: 'वाहन एवं भवन क्रय के D4 संयुक्त विश्लेषण में सक्रिय।',
    engineModuleRef: 'combinedEventPredictionEngine.ts · D4 Property Pillar',
    evaluate: (chart) => {
      const l4 = getLordOfHouse(chart, 4);
      const b4 = getPlanet(chart, l4);
      const strong4 = Boolean(b4 && inHouses(b4.rasiHouseNumber, [1, 2, 4, 5, 7, 9, 10, 11]) && b4.dignity !== 'Debilitated');
      return {
        status: strong4 ? 'Active' : 'Partial / Bhanga',
        statusReasonEn: `4th Lord ${l4} sits in House ${b4?.rasiHouseNumber ?? '-'} (${b4?.dignity ?? '-'}).`,
        statusReasonHi: `चतुर्थेश ${l4} भाव ${b4?.rasiHouseNumber ?? '-'} (${b4?.dignity ?? '-'}) में स्थित हैं।`,
        involvedPlanets: [l4, 'Venus'],
      };
    },
  },
  {
    ruleId: 'RULE-SC-02',
    treatise: 'Sarvartha Chintamani',
    citation: 'Sarvartha Chintamani Ch. 7 · Dhana & Labha',
    category: 'Dhana',
    titleEn: '2nd & 11th Dhana–Labha Linkage (Wealth Multiplier)',
    titleHi: 'धनेश-लाभेश संयोग (आय व संचित धन सूत्र)',
    simpleMeaningEn: 'Relationship between 2nd (accumulated wealth) and 11th (income flow) lords guarantees sustained financial growth across Dashas.',
    simpleMeaningHi: 'द्वितीयेश (संचित धन) और एकादशेश (आय प्रवाह) का संबंध जीवन भर निरंतर आर्थिक वृद्धि का प्रमाण है।',
    conditionsEn: '2nd and 11th lords conjunct, mutually aspecting, or strong in Kendra/Trikona.',
    conditionsHi: 'द्वितीयेश एवं एकादशेश की युति, परस्पर दृष्टि या दोनों का केंद्र-त्रिकोण में बली होना।',
    exceptionsBhangaEn: 'Weakened if 12th lord heavily afflicts both wealth houses simultaneously.',
    exceptionsBhangaHi: 'व्ययेश की दोनों धन भावों पर क्रूर दृष्टि व्यय अधिक रखती है।',
    sampleChartNoteEn: 'Activated strongly whenever Jupiter transits over either the 2nd or 11th lord.',
    sampleChartNoteHi: 'गोचर गुरु द्वारा धनेश या लाभेश को छूने पर आय में विशेष उछाल आता है।',
    engineModuleRef: 'combinedEventPredictionEngine.ts · Wealth Pillar',
    evaluate: (chart) => {
      const l2 = getLordOfHouse(chart, 2);
      const l11 = getLordOfHouse(chart, 11);
      const b2 = getPlanet(chart, l2);
      const b11 = getPlanet(chart, l11);
      const linked =
        (b2 && b11 && b2.signIndex === b11.signIndex) ||
        chart.aspects.some((a) => (a.from === l2 && a.to === l11) || (a.from === l11 && a.to === l2));
      return {
        status: linked ? 'Active' : b2?.dignity === 'Exalted' || b11?.dignity === 'Exalted' ? 'Partial / Bhanga' : 'Inactive',
        statusReasonEn: linked
          ? `2nd Lord ${l2} & 11th Lord ${l11} directly connect in the natal chart.`
          : `2nd Lord (${l2}) in House ${b2?.rasiHouseNumber ?? '-'} & 11th Lord (${l11}) in House ${b11?.rasiHouseNumber ?? '-'} operate independently.`,
        statusReasonHi: linked
          ? `धनेश ${l2} और लाभेश ${l11} का प्रत्यक्ष युति/दृष्टि संबंध सक्रिय है।`
          : `धनेश ${l2} (भाव ${b2?.rasiHouseNumber ?? '-'}) और लाभेश ${l11} (भाव ${b11?.rasiHouseNumber ?? '-'}) स्वतंत्र कार्य कर रहे हैं।`,
        involvedPlanets: l2 === l11 ? [l2] : [l2, l11],
      };
    },
  },

  // Uttara Kalamrita
  {
    ruleId: 'RULE-UK-01',
    treatise: 'Uttara Kalamrita',
    citation: 'Uttara Kalamrita Khanda 4, v. 12 · Kendradhipati',
    category: 'Dosha & Bhanga',
    titleEn: 'Kendradhipati Consideration for Benefics (Jupiter/Venus/Mercury)',
    titleHi: 'शुभ ग्रहों का केंद्राधिपत्य विचार (उत्तर कालामृत)',
    simpleMeaningEn: 'Natural benefics owning dual Quadrants lose part of their beneficence if placed without Trikona/angle dignity, yet deliver peak results when sitting in their own/exalted Kendra or paired with a Trikona lord.',
    simpleMeaningHi: 'गुरु, शुक्र या बुध यदि दो केंद्रों के स्वामी होकर निर्बल हों तो शुभत्व घटता है, परंतु त्रिकोणेश से जुड़ने या स्वराशि में होने पर श्रेष्ठ राजयोग देते हैं।',
    conditionsEn: 'Jupiter/Venus/Mercury rules two Kendras in dual/cardinal Lagna setups.',
    conditionsHi: 'द्विस्वभाव लग्नों (मिथुन, कन्या, धनु, मीन) या वृष-तुला में शुभ ग्रह का द्विकेंद्र स्वामित्व।',
    exceptionsBhangaEn: 'Completely overridden when the planet is in a Trikona, own sign, or forms Rajayoga with a Trine lord.',
    exceptionsBhangaHi: 'त्रिकोण स्थिति, स्वराशि या त्रिकोणेश युति होने पर केंद्राधिपत्य दोष स्वतः समाप्त हो जाता है।',
    sampleChartNoteEn: 'Gemini Lagna Jupiter (7th & 10th lord) avoids Kendradhipati dosha when placed in Trikona or Sagittarius/Pisces.',
    sampleChartNoteHi: 'मिथुन लग्न में गुरु त्रिकोण या स्वराशि में हों तो दोष नहीं लगता।',
    engineModuleRef: 'badhakaAndKendradhipatya.ts · Functional Role Engine',
    evaluate: (chart) => {
      const candidates: SevenPlanetId[] = ['Jupiter', 'Venus', 'Mercury'];
      for (const pl of candidates) {
        const ruled = getHousesRuledByPlanet(chart.ascendant.signIndex, pl);
        const kendraCount = ruled.filter((h) => [1, 4, 7, 10].includes(h)).length;
        if (kendraCount >= 2 && !ruled.includes(1)) {
          const body = getPlanet(chart, pl);
          const rescued = body && (inHouses(body.rasiHouseNumber, [5, 9]) || ['Own Sign', 'Exalted'].includes(body.dignity));
          return {
            status: rescued ? 'Partial / Bhanga' : 'Active',
            statusReasonEn: rescued
              ? `${pl} owns two Kendras (${ruled.join(', ')}), mitigated by ${body?.dignity} / Trikona placement.`
              : `${pl} carries dual-Kendra Kendradhipati sensitivity (Houses ${ruled.join(', ')}); prioritize Maraka awareness in Dasha.`,
            statusReasonHi: `${pl} द्विकेंद्र (${ruled.join(', ')}) स्वामी हैं, परंतु ${body?.dignity}/त्रिकोण से संतुलित।`,
            involvedPlanets: [pl],
          };
        }
      }
      return {
        status: 'Inactive',
        statusReasonEn: 'Ascendant configuration does not trigger pure non-Lagna dual-Kendra Kendradhipati on benefics.',
        statusReasonHi: 'वर्तमान लग्न में शुभ ग्रहों पर शुद्ध केंद्राधिपत्य दोष लागू नहीं होता।',
        involvedPlanets: [],
      };
    },
  },
  {
    ruleId: 'RULE-UK-02',
    treatise: 'Uttara Kalamrita',
    citation: 'Uttara Kalamrita Khanda 2 · D60 & Sukshma Bala',
    category: 'Longevity',
    titleEn: 'Vargottama Endurance Rule (D1 = D9 Sign Lock)',
    titleHi: 'वर्गोत्तम स्थायित्व सिद्धांत (D1 व D9 समान राशि)',
    simpleMeaningEn: 'Any planet or Ascendant occupying the identical zodiac sign in both Rashi (D1) and Navamsha (D9) acts with own-sign steadiness across life.',
    simpleMeaningHi: 'लग्न या कोई ग्रह जन्म कुंडली (D1) एवं नवांश (D9) दोनों में एक ही राशि में हो तो वर्गोत्तम होकर स्वराशि के समान स्थिर शुभ फल देता है।',
    conditionsEn: 'Planet D1 signIndex === D9 signIndex.',
    conditionsHi: 'D1 और D9 दोनों चक्रों में ग्रह की राशि समान हो।',
    exceptionsBhangaEn: 'Even debilitated planets in Vargottama show strong hidden resilience after early effort.',
    exceptionsBhangaHi: 'नीच ग्रह भी वर्गोत्तम होने पर आंतरिक दृढ़ता से स्थिति संभाल लेता है।',
    sampleChartNoteEn: 'Tracked automatically in Planetary Relationship Explorer cross-Varga grid.',
    sampleChartNoteHi: 'ग्रह संबंध अन्वेषक की क्रॉस-वर्ग तालिका में स्वतः प्रदर्शित।',
    engineModuleRef: 'planetaryRelationshipEngine.ts · D9 Strength Engine',
    evaluate: (chart) => {
      const vargottamas = chart.planets.filter((p) => p.isVargottama).map((p) => p.id as NineGrahaId);
      if (vargottamas.length > 0) {
        return {
          status: 'Active',
          statusReasonEn: `Vargottama Anchor active for ${vargottamas.join(', ')} (D1 & D9 sign lock).`,
          statusReasonHi: `${vargottamas.join(', ')} के लिए वर्गोत्तम बल (D1 व D9 समान राशि) सक्रिय है।`,
          involvedPlanets: vargottamas,
        };
      }
      return {
        status: 'Inactive',
        statusReasonEn: 'No Graha holds exact D1=D9 Vargottama placement; strength derives from other Vargas.',
        statusReasonHi: 'कोई ग्रह D1-D9 वर्गोत्तम में नहीं है; बल अन्य वर्गों से प्राप्त होगा।',
        involvedPlanets: [],
      };
    },
  },

  // Jaimini Sutras
  {
    ruleId: 'RULE-JS-01',
    treatise: 'Jaimini Sutras',
    citation: 'Jaimini Upadesha Sutras 1.2.1–12 · Karakamsha',
    category: 'Jaimini',
    titleEn: 'Atmakaraka & Karakamsha Kingpin Destiny Rule',
    titleHi: 'आत्मकारक एवं कारकांश जीवन-दिशा सूत्र (जैमिनी)',
    simpleMeaningEn: 'The planet at the highest degree (AK) represents the soul’s core purpose; its Navamsha sign (Karakamsha) reveals true spiritual and career peak.',
    simpleMeaningHi: 'कुंडली में सर्वाधिक अंश वाला ग्रह आत्मकारक (AK) जीवन का मूल लक्ष्य दर्शाता है, तथा नवांश में उसकी राशि (कारकांश) सर्वोच्च उपलब्धि बताती है।',
    conditionsEn: 'Locate the 7/8-planet Chara Atmakaraka (AK) and inspect its D9 Karakamsha + 10th therefrom.',
    conditionsHi: 'चर आत्मकारक ग्रह की नवांश राशि (कारकांश) एवं उससे दशम भाव का अध्ययन करें।',
    exceptionsBhangaEn: 'AK placement in D9 with benefics turns ambition spiritual and sustainable; malefic affliction calls for ethical discipline.',
    exceptionsBhangaHi: 'कारकांश में शुभ ग्रह होने पर धर्म और यश साथ बढ़ते हैं।',
    sampleChartNoteEn: 'If Karakamsha holds Sun/Saturn in 10th from it, public leadership and institutional rise emerge.',
    sampleChartNoteHi: 'कारकांश से दशम में सूर्य/शनि प्रशासनिक नेतृत्व प्रदान करते हैं।',
    engineModuleRef: 'jaimini.ts · JaiminiView · LifeSnapshotDossier',
    evaluate: (chart) => {
      const ak = chart.planets.find((p) => p.charaKaraka === 'AK');
      if (!ak) {
        return { status: 'Inactive', statusReasonEn: 'AK unavailable.', statusReasonHi: 'आत्मकारक अनुपलब्ध।', involvedPlanets: [] };
      }
      const d9Pl = chart.divisionalCharts.D9?.placements.find((p) => p.id === ak.id);
      const kmSign = d9Pl ? SIGNS[d9Pl.signIndex].name : ak.signName;
      return {
        status: 'Active',
        statusReasonEn: `Atmakaraka is ${ak.id} (${ak.shortDms} in ${ak.signName}), forming Karakamsha in ${kmSign} (D9 House ${d9Pl?.houseFromVargaLagna ?? '-'}).`,
        statusReasonHi: `आत्मकारक ${ak.id} (${ak.signName} ${ak.shortDms}) हैं, जिनका कारकांश नवांश में ${kmSign} (भाव ${d9Pl?.houseFromVargaLagna ?? '-'}) बनता है।`,
        involvedPlanets: [ak.id as NineGrahaId],
      };
    },
  },
  {
    ruleId: 'RULE-JS-02',
    treatise: 'Jaimini Sutras',
    citation: 'Jaimini Sutras 1.1.30–42 · Rashi Drishti & Arudha',
    category: 'Jaimini',
    titleEn: 'Chara Atmakaraka–Amatyakaraka Raja Sambandha',
    titleHi: 'आत्मकारक (AK) व अमात्यकारक (AmK) जैमिनी राजयोग',
    simpleMeaningEn: 'Conjunction or mutual Rashi aspect between Atmakaraka (King/Soul) and Amatyakaraka (Minister/Career) creates a potent Jaimini Rajayoga.',
    simpleMeaningHi: 'आत्मकारक और अमात्यकारक की युति या परस्पर राशि दृष्टि जातक को शीर्ष कार्य-सफलता एवं अधिकार देती है।',
    conditionsEn: 'AK and AmK share same sign, sit 5th/9th, or cast Jaimini Rashi Drishti onto one another.',
    conditionsHi: 'AK व AmK एक ही राशि में हों अथवा जैमिनी राशि दृष्टि से परस्पर संबद्ध हों।',
    exceptionsBhangaEn: 'Even if apart in D1, conjunction/aspect in D9 Karakamsha activates during their Chara Dasha.',
    exceptionsBhangaHi: 'लग्न में अलग होने पर भी नवांश में संयोग होने से चर दशा में फल मिलता है।',
    sampleChartNoteEn: 'Dual-karaka Rajayoga powers executive advancement during AK or AmK Chara Dasha.',
    sampleChartNoteHi: 'चर दशा में AK/AmK संयोग उच्च पदोन्नति प्रदान करता है।',
    engineModuleRef: 'jaimini.ts · MultiDashaMatrixView',
    evaluate: (chart) => {
      const ak = chart.planets.find((p) => p.charaKaraka === 'AK');
      const amk = chart.planets.find((p) => p.charaKaraka === 'AmK');
      if (!ak || !amk) {
        return { status: 'Inactive', statusReasonEn: 'AK/AmK unavailable.', statusReasonHi: 'AK/AmK उपलब्ध नहीं।', involvedPlanets: [] };
      }
      const diff = ((amk.signIndex - ak.signIndex + 12) % 12) + 1;
      const connected = ak.signIndex === amk.signIndex || [4, 7, 10, 5, 9].includes(diff);
      return {
        status: connected ? 'Active' : 'Partial / Bhanga',
        statusReasonEn: connected
          ? `AK ${ak.id} & AmK ${amk.id} link across Signs (${ak.signName} ↔ ${amk.signName}).`
          : `AK (${ak.id}) & AmK (${amk.id}) operate across separate streams.`,
        statusReasonHi: connected
          ? `आत्मकारक ${ak.id} व अमात्यकारक ${amk.id} (${ak.signName} ↔ ${amk.signName}) जैमिनी योग बना रहे हैं।`
          : `AK (${ak.id}) व AmK (${amk.id}) स्वतंत्र दिशा में कार्य कर रहे हैं।`,
        involvedPlanets: [ak.id as NineGrahaId, amk.id as NineGrahaId],
      };
    },
  },
];

export function evaluateClassicalTextRules(chart: ChartData): EvaluatedClassicalRule[] {
  return CLASSICAL_RESEARCH_RULES.map(({ evaluate, ...meta }) => ({
    ...meta,
    evaluation: evaluate(chart),
  }));
}
