import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAyanamsaDeg } from '../ephemeris';
import { normalizeDeg } from '../time';
import type { ChartData, NineGrahaId } from '../types';

export interface ActionForecastPeriod {
  horizon: 'Daily' | 'Weekly' | 'Monthly';
  labelEn: string;
  labelHi: string;
  overallScore: number;
  tarabalaName: string;
  chandrabalaHouse: number;
  kakshyaBindu: number;
  activeDasha: string;
  doListEn: string[];
  avoidListEn: string[];
  doListHi: string[];
  avoidListHi: string[];
}

export interface TargetedRemedyItem {
  urgency: 'High (Immediate)' | 'Medium (Supportive)' | 'Preventive';
  rootCauseEn: string;
  rootCauseHi: string;
  planet: NineGrahaId;
  remedyEn: string;
  remedyHi: string;
  mantra: string;
  charityDay: string;
}

const TARA_NAMES = [
  'Janma (Self)', 'Sampat (Wealth)', 'Vipat (Caution)', 'Kshema (Comfort)',
  'Pratyak (Obstacle)', 'Sadhana (Success)', 'Naidhana (Stress)', 'Mitra (Ally)', 'Parama Mitra (Great Ally)',
];

const REMEDY_BANK: Record<NineGrahaId, { mantra: string; charityDay: string; actionEn: string; actionHi: string }> = {
  Sun: { mantra: 'Om Hram Hreem Hroum Sah Suryaya Namah', charityDay: 'Sunday', actionEn: 'Offer morning Arghya to Sun & honor father/mentors.', actionHi: 'प्रातः सूर्य को अर्घ्य दें एवं पिता/गुरुजनों का सम्मान करें।' },
  Moon: { mantra: 'Om Shram Shreem Shroum Sah Chandraya Namah', charityDay: 'Monday', actionEn: 'Practice evening breathwork, hydrate well & donate white rice/milk.', actionHi: 'रात्रि ध्यान/प्राणायाम करें तथा सोमवार को चावल-दूध दान करें।' },
  Mars: { mantra: 'Om Kram Kreem Kroum Sah Bhaumaya Namah', charityDay: 'Tuesday', actionEn: 'Channel energy into physical exercise & avoid impulsive arguments.', actionHi: 'नियमित व्यायाम करें तथा क्रोध व आवेशपूर्ण विवाद से बचें।' },
  Mercury: { mantra: 'Om Bram Breem Broum Sah Budhaya Namah', charityDay: 'Wednesday', actionEn: 'Keep written accounts clear, feed green fodder & speak mindfully.', actionHi: 'हिसाब-किताब स्पष्ट रखें, बुधवार को गौ-सेवा व संयमित वाणी रखें।' },
  Jupiter: { mantra: 'Om Gram Greem Groum Sah Gurave Namah', charityDay: 'Thursday', actionEn: 'Seek wise counsel, donate yellow lentils/books & keep promises.', actionHi: 'गुरुजनों से परामर्श लें, गुरुवार को चना-दाल/पुस्तक दान करें।' },
  Venus: { mantra: 'Om Dram Dreem Droum Sah Shukraya Namah', charityDay: 'Friday', actionEn: 'Maintain harmony at home, practice gratitude & keep spaces clean.', actionHi: 'गृह-सामंजस्य बनाए रखें, स्वच्छता व शुक्रवार को श्वेत दान करें।' },
  Saturn: { mantra: 'Om Pram Preem Proum Sah Shanaischaraya Namah', charityDay: 'Saturday', actionEn: 'Serve elders/workers fairly, light sesame oil lamp & stay disciplined.', actionHi: 'श्रमिकों/वृद्धों की सहायता करें, शनिवार को तिल का दीपक जलाएं व अनुशासन रखें।' },
  Rahu: { mantra: 'Om Bhram Bhreem Bhroum Sah Rahave Namah', charityDay: 'Saturday', actionEn: 'Avoid shortcuts/speculation, keep NW clean & verify facts twice.', actionHi: 'शॉर्टकट व सट्टे से बचें, वायव्य कोण स्वच्छ रखें व तथ्यों की जांच करें।' },
  Ketu: { mantra: 'Om Sram Sreem Sroum Sah Ketave Namah', charityDay: 'Tuesday', actionEn: 'Practice meditation, feed stray dogs & release attachment to past delays.', actionHi: 'नियमित ध्यान करें, श्वान को भोजन दें व अनावश्यक मोह त्यागें।' },
};

export function computeHyperPersonalizedForecast(chart: ChartData, asOfMs: number = Date.now()): ActionForecastPeriod[] {
  const natalMoon = chart.planets.find((p) => p.id === 'Moon')!;
  const path = findActiveDashaPath(chart.vimshottari, asOfMs);
  const activeDasha = path.slice(0, 3).map((p) => p.lord).join(' → ') || 'Sun';

  const makeHorizon = (horizon: ActionForecastPeriod['horizon'], offsetDays: number, labelEn: string, labelHi: string): ActionForecastPeriod => {
    const tMs = asOfMs + offsetDays * 86_400_000;
    const astroTime = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(astroTime, chart.settings.ayanamsa);
    const moonTrop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, astroTime, true)).elon;
    const moonSid = normalizeDeg(moonTrop - ayan);

    const moonSignIdx = Math.floor(moonSid / 30) % 12;
    const moonNakIdx = Math.floor(moonSid / (360 / 27)) % 27;
    const taraIdx = ((moonNakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
    const tarabalaName = TARA_NAMES[taraIdx];
    const taraGood = [1, 3, 5, 7, 8].includes(taraIdx);

    const chandrabalaHouse = ((moonSignIdx - natalMoon.signIndex + 12) % 12) + 1;
    const chandraGood = [1, 3, 6, 7, 10, 11].includes(chandrabalaHouse);
    const kakshyaBindu = chart.ashtakavarga.bhinna.Moon?.[moonSignIdx] ?? 4;

    const overallScore = Math.max(
      25,
      Math.min(96, 56 + (taraGood ? 14 : -8) + (chandraGood ? 14 : -8) + (kakshyaBindu - 4) * 3),
    );

    const doListEn = [
      taraGood ? `Leverage ${tarabalaName} (${NAKSHATRAS[moonNakIdx].name}) for important calls & launches.` : `Focus on routine execution & inner planning under ${tarabalaName}.`,
      chandraGood ? `Moon in H${chandrabalaHouse} from Natal Moon supports travel, networking & finances.` : `Keep emotional reactions calm while Moon transits H${chandrabalaHouse}.`,
      `Align tasks with running Dasha (${activeDasha}).`,
    ];
    const avoidListEn = [
      !taraGood ? `Avoid high-stakes signings or confrontations during ${tarabalaName}.` : 'Avoid over-promising timelines without buffer.',
      kakshyaBindu <= 3 ? `Low Moon BAV (${kakshyaBindu}/8) in ${SIGNS[moonSignIdx].name} — avoid speculative risk.` : 'Do not ignore rest or hydration.',
    ];

    const doListHi = [
      taraGood ? `${tarabalaName} (${NAKSHATRAS[moonNakIdx].name}) में महत्वपूर्ण कार्य व संवाद करें।` : `${tarabalaName} में नियमित कार्य व योजना पर ध्यान दें।`,
      chandraGood ? `जन्म चंद्र से ${chandrabalaHouse}वाँ चंद्र लाभ, यात्रा व संपर्क के लिए अनुकूल है।` : `चंद्र के ${chandrabalaHouse}वें गोचर में भावनात्मक आवेश से बचें।`,
      `वर्तमान दशा (${activeDasha}) के अनुरूप कार्य प्राथमिकता तय करें।`,
    ];
    const avoidListHi = [
      !taraGood ? `${tarabalaName} में बड़े अनुबंध या विवाद से बचें।` : 'बिना समीक्षा के शीघ्र वादे न करें।',
      kakshyaBindu <= 3 ? `न्यून चंद्र अष्टकवर्ग (${kakshyaBindu}/8) — सट्टा व जोखिम भरे निवेश टालें।` : 'विश्राम व स्वास्थ्य की उपेक्षा न करें।',
    ];

    return {
      horizon,
      labelEn,
      labelHi,
      overallScore,
      tarabalaName,
      chandrabalaHouse,
      kakshyaBindu,
      activeDasha,
      doListEn,
      avoidListEn,
      doListHi,
      avoidListHi,
    };
  };

  return [
    makeHorizon('Daily', 0, 'Today (Next 24 Hours)', 'आज का व्यक्तिगत फलादेश (24 घंटे)'),
    makeHorizon('Weekly', 3, 'This Week (7-Day Pulse)', 'साप्ताहिक व्यक्तिगत फलादेश (7 दिन)'),
    makeHorizon('Monthly', 15, 'This Month (30-Day Window)', 'मासिक व्यक्तिगत फलादेश (30 दिन)'),
  ];
}

export function computeTargetedKarmaRemedies(chart: ChartData, asOfMs: number = Date.now()): TargetedRemedyItem[] {
  const path = findActiveDashaPath(chart.vimshottari, asOfMs);
  const md = (path[0]?.lord ?? 'Saturn') as NineGrahaId;
  const ad = (path[1]?.lord ?? md) as NineGrahaId;

  const items: TargetedRemedyItem[] = [];
  const added = new Set<NineGrahaId>();

  const addItem = (
    planet: NineGrahaId,
    urgency: TargetedRemedyItem['urgency'],
    rootCauseEn: string,
    rootCauseHi: string,
  ) => {
    if (added.has(planet)) return;
    added.add(planet);
    const bank = REMEDY_BANK[planet];
    items.push({
      urgency,
      rootCauseEn,
      rootCauseHi,
      planet,
      remedyEn: bank.actionEn,
      remedyHi: bank.actionHi,
      mantra: bank.mantra,
      charityDay: bank.charityDay,
    });
  };

  // 1. Active Mahadasha / Antardasha affliction
  for (const dLord of [md, ad]) {
    const p = chart.planets.find((x) => x.id === dLord);
    if (p && ([6, 8, 12].includes(p.rasiHouseNumber) || ['Debilitated', 'Great Enemy'].includes(p.dignity) || p.isCombust)) {
      addItem(
        dLord,
        'High (Immediate)',
        `Active Dasha lord ${dLord} is in House ${p.rasiHouseNumber} (${p.dignity}${p.isCombust ? ', Combust' : ''}) — direct karmic friction now.`,
        `सक्रिय दशा स्वामी ${dLord} भाव ${p.rasiHouseNumber} (${p.dignity}${p.isCombust ? ', अस्त' : ''}) में होने से तात्कालिक उपाय आवश्यक हैं।`,
      );
    }
  }

  // 2. Weakest Shadbala planet
  const weakest = [...chart.shadbala].sort((a, b) => a.ratio - b.ratio)[0];
  if (weakest && weakest.ratio < 1.0) {
    addItem(
      weakest.planet,
      'Medium (Supportive)',
      `Lowest Shadbala (${weakest.ratio.toFixed(2)}×) on ${weakest.planet} — strengthens foundational resilience.`,
      `${weakest.planet} का षड्बल न्यूनतम (${weakest.ratio.toFixed(2)}×) होने से इसे पुष्ट करना लाभकारी रहेगा।`,
    );
  }

  // 3. Rahu/Ketu nodal axis
  const rahu = chart.planets.find((p) => p.id === 'Rahu')!;
  addItem(
    'Rahu',
    'Preventive',
    `Rahu in House ${rahu.rasiHouseNumber} marks the primary karmic desire & illusion axis.`,
    `राहु भाव ${rahu.rasiHouseNumber} में मुख्य कर्म-आकर्षण अक्ष को दर्शाता है।`,
  );

  // Ensure MD lord is always included
  addItem(
    md,
    'Medium (Supportive)',
    `Running Mahadasha of ${md} sets the overarching life theme.`,
    `वर्तमान ${md} महादशा का मुख्य जीवन-प्रवाह।`,
  );

  return items;
}
