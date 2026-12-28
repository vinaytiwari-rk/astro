/**
 * superDynamicRemedies.ts — Full-Spectrum Chart-Integrated Remedy Engine
 *
 * Unifies:
 *   1. 5-Level Vimshottari Dasha Chain (MD -> AD -> PD -> SD -> PRD) + Live Gochar
 *   2. All 9 Planet Significators (Strong vs Weak Action Protocol)
 *   3. All 12 Bhava / House Significators (Strong vs Weak Action Protocol)
 *   4. Rashi & Nakshatra Significators (Lagna, Moon, Sun, Janma/Lagna/AK Nakshatra)
 *   5. Medical Astrology Integration (Tridosha + Top Traditional Vulnerability Zones)
 *      -> Ayurveda (lifestyle only, NO unsafe ingestion)
 *      -> Yoga & Pranayama
 *      -> Mantra & Traditional Tantra (non-harmful Mudra / Yantra / Sankalpa)
 *      -> Evidence-Based Therapy Modality (ZERO writer/author names!)
 *
 * SAFETY: Traditional astrological guidance only. Never diagnoses or cures disease.
 */

import { getSignElementRemedyMode } from './classicalRemediesCatalog';
import { NAKSHATRAS, NINE_GRAHAS, SIGNS } from './constants';
import { expandPranaDasha, expandSookshmaDasha, findActiveDashaPath } from './dasha';
import { computeJaimini } from './jaimini';
import { computeMedicalAstrology, type TridoshaResult } from './medicalAstrology';
import { computeSiderealTransitsAtMs } from './pdfGapEngines';
import { computeClassicalDoshas } from './predictions/classicalDoshasEngine';
import { formatLocalDateTimeFromUtc } from './time';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';

export type StrengthBand = 'Strong' | 'Balanced' | 'Weak';

export interface DashaFiveLevelItem {
  level: 'MD' | 'AD' | 'PD' | 'SD' | 'PRD';
  lord: NineGrahaId;
  endDateLocal: string;
  roleEn: string;
  roleHi: string;
}

export interface GocharImpactItem {
  planet: NineGrahaId;
  transitSignName: string;
  houseFromMoon: number;
  houseFromLagna: number;
  tone: 'supportive' | 'neutral' | 'challenging';
  noteEn: string;
  noteHi: string;
}

export interface HouseSignificatorRow {
  house: number;
  signName: string;
  lord: NineGrahaId;
  lordPlacedHouse: number;
  shadbalaRatio: number | null;
  savBindus: number;
  savBand: 'Low' | 'Average' | 'Strong';
  strengthBand: StrengthBand;
  areaEn: string;
  areaHi: string;
  actionEn: string;
  actionHi: string;
}

export interface ActiveDoshaRemedyRow {
  id: string;
  nameEn: string;
  nameHi: string;
  severity: string;
  severityHi: string;
  isCancelled: boolean;
  cancellationNoteEn: string;
  cancellationNoteHi: string;
  remedyEn: string;
  remedyHi: string;
}

export interface NakshatraSignificatorRow {
  roleEn: string;
  roleHi: string;
  planetOrPoint: string;
  nakshatraName: string;
  lord: NineGrahaId;
  deity: string;
  gana: string;
  nadi: string;
  lordStrength: StrengthBand;
  actionEn: string;
  actionHi: string;
}

export interface TherapyRecommendation {
  modality: string;
  titleEn: string;
  titleHi: string;
  whenToUseEn: string;
  whenToUseHi: string;
  practicalStepEn: string;
  practicalStepHi: string;
  evidenceTag: 'Clinical Therapy Modality';
}

export interface MedicalHolisticPlan {
  tridosha: TridoshaResult;
  dominantDosha: 'Vata' | 'Pitta' | 'Kapha';
  topVulnerabilities: Array<{
    houseNumber: number;
    signName: string;
    severity: string;
    bodyPartsEn: string;
    bodyPartsHi: string;
    score: number;
  }>;
  ayurvedaLifestyleEn: string;
  ayurvedaLifestyleHi: string;
  yogaPranayamaEn: string;
  yogaPranayamaHi: string;
  mantraTantraEn: string;
  mantraTantraHi: string;
  therapyRecommendations: TherapyRecommendation[];
}

export interface SuperDynamicRemediesReport {
  dashaFiveLevels: DashaFiveLevelItem[];
  gocharImpacts: GocharImpactItem[];
  houseMatrix: HouseSignificatorRow[];
  rashiProfile: Array<{
    roleEn: string;
    roleHi: string;
    signName: string;
    element: string;
    lord: NineGrahaId;
    modalityEn: string;
    modalityHi: string;
  }>;
  nakshatraProfile: NakshatraSignificatorRow[];
  planetStrengthSummary: Array<{
    planet: NineGrahaId;
    strengthBand: StrengthBand;
    shadbalaRatio: number | null;
    bavNatalBindus: number | null;
    bavTransitBindus: number | null;
    ifStrongOrWeakEn: string;
    ifStrongOrWeakHi: string;
  }>;
  activeDoshaRemedies: ActiveDoshaRemedyRow[];
  medicalPlan: MedicalHolisticPlan;
}

const HOUSE_AREAS: Record<number, { en: string; hi: string }> = {
  1: { en: 'Self, Vitality & Direction', hi: 'स्वभाव, ऊर्जा व जीवन दिशा' },
  2: { en: 'Wealth, Speech & Family', hi: 'धन, वाणी व कुटुंब' },
  3: { en: 'Courage, Effort & Skills', hi: 'साहस, पराक्रम व कौशल' },
  4: { en: 'Home, Peace & Mother', hi: 'गृह, मानसिक शांति व माता' },
  5: { en: 'Intellect, Children & Creativity', hi: 'बुद्धि, संतान व रचनात्मकता' },
  6: { en: 'Routine, Service & Health Habits', hi: 'दिनचर्या, सेवा व स्वास्थ्य आदतें' },
  7: { en: 'Marriage, Partner & Trade', hi: 'विवाह, साझेदारी व व्यापार' },
  8: { en: 'Longevity, Research & Caution', hi: 'परिवर्तन, शोध व सावधानी' },
  9: { en: 'Dharma, Fortune & Mentors', hi: 'धर्म, भाग्य व गुरुजन' },
  10: { en: 'Career, Duty & Authority', hi: 'करियर, कर्म व प्रतिष्ठा' },
  11: { en: 'Income, Network & Gains', hi: 'आय, मित्र व लाभ' },
  12: { en: 'Sleep, Retreat & Expenses', hi: 'निद्रा, एकांत व व्यय' },
};

export interface ConstructiveChannelingItem {
  actionEn: string;
  actionHi: string;
  reasonEn: string;
  reasonHi: string;
  isDusthanaChanneling: boolean;
}

/**
 * Symbolic Redirection / Constructive Channeling (सकारात्मक रूपांतरण):
 * Redirects a planet's house symbolism into safe, constructive, real-world action.
 * Never claims to guarantee preventing accidents or illness.
 */
export function getConstructiveChanneling(
  planet: NineGrahaId,
  natalHouse: number,
  ownedHouses: number[] = [],
): ConstructiveChannelingItem {
  const isDusthana = [6, 8, 12].includes(natalHouse);
  const tagEn = isDusthana
    ? `${planet} in H${natalHouse} (Dusthana redirection — symbolic, not a guarantee)`
    : `${planet} in H${natalHouse} (constructive expression)`;
  const tagHi = isDusthana
    ? `${planet} भाव ${natalHouse} में (सकारात्मक रूपांतरण — प्रतीकात्मक, गारंटी नहीं)`
    : `${planet} भाव ${natalHouse} में (रचनात्मक दिशा)`;

  if (isDusthana) {
    switch (planet) {
      case 'Mars':
        return {
          actionEn: 'Voluntary blood donation (only if medically eligible & healthy), disciplined sports/exercise, or first-aid/emergency volunteer readiness.',
          actionHi: 'स्वैच्छिक रक्तदान (केवल यदि आप मेडिकली योग्य व स्वस्थ हों), नियमित व्यायाम/खेल, अथवा फर्स्ट-एड/आपातकालीन सेवा में सहयोग।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Saturn':
        return {
          actionEn: 'Regular service to elders, laborers, or hospitals; decluttering unused items and accepting steady, slow progress patiently.',
          actionHi: 'वृद्धों, श्रमिकों अथवा अस्पताल में निस्वार्थ सेवा; पुराने अनुपयोगी सामान की छँटाई और धैर्यपूर्वक नियमित कार्य।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Rahu':
        return {
          actionEn: 'Channel restlessness into technology, coding, deep research, or a foreign language; support sanitation workers and minimize screen clutter.',
          actionHi: 'जिज्ञासा को टेक्नोलॉजी, कोडिंग, रिसर्च या नई विदेशी भाषा सीखने में लगाएँ; स्वच्छता कर्मियों का सहयोग और स्क्रीन समय संयमित रखें।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Ketu':
        return {
          actionEn: 'Daily quiet meditation, spiritual/philosophical study, solo nature walks, and feeding or caring for stray animals/dogs.',
          actionHi: 'नित्य शांत ध्यान, आध्यात्मिक स्वाध्याय, प्रकृति में एकांत सैर और श्वान/बेज़ुबान जीवों की सेवा।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Sun':
        return {
          actionEn: 'Structured sunrise routine, selfless mentoring, transparent accountability, and leadership without ego.',
          actionHi: 'सूर्योदय पर अनुशासित दिनचर्या, बिना अहंकार के मार्गदर्शन/सेवाभाव और कार्य में पूर्ण पारदर्शिता।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Moon':
        return {
          actionEn: 'Protect sleep hygiene, care warmly for mother/family, keep clean water habits, and write thoughts in a calm journal.',
          actionHi: 'नींद नियमित रखें, माता/परिवार की सेवा करें, स्वच्छ जल पिएँ और मन के भाव शांत डायरी में लिखें।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Mercury':
        return {
          actionEn: 'Organize records/accounts carefully, teach or simplify complex ideas for others, and double-check written agreements.',
          actionHi: 'दस्तावेज व हिसाब व्यवस्थित रखें, दूसरों को ज्ञान सरल भाषा में सिखाएँ और लिखित समझौते ध्यान से जाँचें।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Jupiter':
        return {
          actionEn: 'Mentor students ethically, support education charity, pursue deep study/research, and practice humility in advice.',
          actionHi: 'विद्यार्थियों को नैतिक मार्गदर्शन दें, शिक्षण सेवा करें, गहन स्वाध्याय और विनम्र आचरण अपनाएँ।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
      case 'Venus':
        return {
          actionEn: 'Express energy through music/art/design, keep living space tidy, moderate spending, and donate clean clothing or food.',
          actionHi: 'कला, संगीत या डिज़ाइन में समय दें, घर स्वच्छ रखें, खर्च संयमित रखें और स्वच्छ वस्त्र/भोजन दान करें।',
          reasonEn: tagEn,
          reasonHi: tagHi,
          isDusthanaChanneling: true,
        };
    }
  }

  const ownsDusthana = ownedHouses.some((h) => [6, 8, 12].includes(h));
  const specificByHouse: Partial<Record<number, { en: string; hi: string }>> = {
    1: {
      en: `Channel ${planet} into personal fitness, upright posture, punctual habits, and clear self-presentation.`,
      hi: `${planet} को शारीरिक स्वास्थ्य, अनुशासित दिनचर्या और आत्म-सम्मान के साथ सकारात्मक दिशा दें।`,
    },
    2: {
      en: `Channel ${planet} into honest speech, disciplined saving habits, warm family meals, and vocal clarity.`,
      hi: `${planet} को सत्य व मधुर वाणी, नियमित बचत और परिवार में सौहार्दपूर्ण संवाद में लगाएँ।`,
    },
    3: {
      en: `Channel ${planet} into writing, skill-building, short purposeful trips, and helping siblings or juniors.`,
      hi: `${planet} को लेखन, नया कौशल सीखने, छोटे उपयोगी प्रयासों और छोटे भाई-बहनों के सहयोग में लगाएँ।`,
    },
    4: {
      en: `Channel ${planet} into decluttering your home, respecting mother/elders, gardening, and peaceful evening rest.`,
      hi: `${planet} को घर की स्वच्छता, माता/बड़ों के सम्मान, पौधों की देखभाल और शांत संध्या में लगाएँ।`,
    },
    5: {
      en: `Channel ${planet} into creative projects, teaching/mentoring kids, ethical learning, and joyful hobbies.`,
      hi: `${planet} को रचनात्मक कार्यों, बच्चों/छात्रों के मार्गदर्शन, स्वाध्याय और स्वस्थ रुचियों में लगाएँ।`,
    },
    7: {
      en: `Channel ${planet} into fair agreements, active listening with your partner/clients, and keeping promises.`,
      hi: `${planet} को न्यायपूर्ण साझेदारी, जीवनसाथी/ग्राहकों को धैर्यपूर्वक सुनने और वचन पालन में लगाएँ।`,
    },
    9: {
      en: `Channel ${planet} into mentoring, higher study, pilgrimage/ethical travel, and honoring teachers.`,
      hi: `${planet} को उच्च अध्ययन, गुरुजनों/बड़ों के सम्मान, धर्मनिष्ठा और सार्थक यात्राओं में लगाएँ।`,
    },
    10: {
      en: `Channel ${planet} into reliable execution, honest public service, documenting your work, and steady leadership.`,
      hi: `${planet} को ईमानदार कर्मनिष्ठा, नियमित कार्य-निष्पादन और ज़िम्मेदार नेतृत्व में लगाएँ।`,
    },
    11: {
      en: `Channel ${planet} into ethical networking, sharing credit with your team, and allocating a small fraction of gains to charity.`,
      hi: `${planet} को नैतिक मित्रता/टीमवर्क, सहयोगियों के सम्मान और लाभ का छोटा अंश सेवा में लगाने में लगाएँ।`,
    },
  };

  const specific = specificByHouse[natalHouse];
  const area = HOUSE_AREAS[natalHouse]?.en ?? `House ${natalHouse}`;
  const areaHi = HOUSE_AREAS[natalHouse]?.hi ?? `भाव ${natalHouse}`;
  return {
    actionEn: specific
      ? `${specific.en}${ownsDusthana ? ' (Since this planet also rules a Dusthana, keep it service-oriented.)' : ''}`
      : `Channel ${planet} constructively in ${area.toLowerCase()} through disciplined daily execution.`,
    actionHi: specific
      ? `${specific.hi}${ownsDusthana ? ' (दुःस्थान स्वामित्व होने से सेवाभाव प्रमुख रखें।)' : ''}`
      : `${planet} की ऊर्जा को ${areaHi} में अनुशासित दैनिक कर्म से सकारात्मक दिशा दें।`,
    reasonEn: tagEn,
    reasonHi: tagHi,
    isDusthanaChanneling: false,
  };
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function bandFromStrength(ratio: number | null, dignity: string, isCombust: boolean): StrengthBand {
  if (dignity === 'Debilitated' || isCombust || (ratio !== null && ratio < 0.95)) return 'Weak';
  if (dignity === 'Exalted' || dignity === 'Own' || (ratio !== null && ratio >= 1.2)) return 'Strong';
  return 'Balanced';
}

function nakshatraFromLongitude(lon: number) {
  const norm = ((lon % 360) + 360) % 360;
  const idx = Math.floor(norm / (360 / 27)) % 27;
  return NAKSHATRAS[idx];
}

function buildFiveLevelDasha(chart: ChartData, nowMs: number): DashaFiveLevelItem[] {
  const tzOffset = chart.offsetMinutesUsed ?? 0;
  const path = findActiveDashaPath(chart.vimshottari, nowMs);
  const out: DashaFiveLevelItem[] = [];

  const levelLabels: Array<{ key: 'MD' | 'AD' | 'PD'; en: string; hi: string }> = [
    { key: 'MD', en: 'Major life theme', hi: 'प्रमुख जीवन दिशा' },
    { key: 'AD', en: 'Sub-period focus', hi: 'उप-अवधि मुख्य विषय' },
    { key: 'PD', en: 'Monthly/quarterly trigger', hi: 'मासिक/त्रैमासिक सक्रियता' },
  ];

  for (let i = 0; i < Math.min(3, path.length); i += 1) {
    out.push({
      level: levelLabels[i].key,
      lord: path[i].lord as NineGrahaId,
      endDateLocal: formatLocalDateTimeFromUtc(path[i].endMs, tzOffset).slice(0, 10),
      roleEn: levelLabels[i].en,
      roleHi: levelLabels[i].hi,
    });
  }

  // Level 4: Sookshma Dasha (SD)
  if (path[2]) {
    const sookshmaList = expandSookshmaDasha(path[2]);
    const activeSd = sookshmaList.find((s) => nowMs >= s.startMs && nowMs < s.endMs);
    if (activeSd) {
      out.push({
        level: 'SD',
        lord: activeSd.lord as NineGrahaId,
        endDateLocal: formatLocalDateTimeFromUtc(activeSd.endMs, tzOffset).slice(0, 16),
        roleEn: 'Short-term weekly mood/event',
        roleHi: 'साप्ताहिक सूक्ष्म प्रभाव',
      });

      // Level 5: Prana Dasha (PRD)
      const pranaList = expandPranaDasha(activeSd);
      const activePrd = pranaList.find((p) => nowMs >= p.startMs && nowMs < p.endMs);
      if (activePrd) {
        out.push({
          level: 'PRD',
          lord: activePrd.lord as NineGrahaId,
          endDateLocal: formatLocalDateTimeFromUtc(activePrd.endMs, tzOffset).slice(0, 16),
          roleEn: 'Daily subtle activation',
          roleHi: 'दैनिक प्राण दशा प्रभाव',
        });
      }
    }
  }

  return out;
}

function buildTherapyRecommendations(
  dominantDosha: 'Vata' | 'Pitta' | 'Kapha',
  activeMd: NineGrahaId,
  activeAd: NineGrahaId,
): TherapyRecommendation[] {
  const recs: TherapyRecommendation[] = [];

  if (dominantDosha === 'Vata' || activeMd === 'Rahu' || activeAd === 'Rahu' || activeAd === 'Ketu') {
    recs.push({
      modality: 'CBT & CBT-I',
      titleEn: 'Cognitive Behavioral Therapy (CBT / Insomnia CBT-I)',
      titleHi: 'कॉग्निटिव बिहेवियरल थेरेपी (CBT / CBT-I)',
      whenToUseEn: 'For racing thoughts, overthinking, worry loops, or disrupted sleep.',
      whenToUseHi: 'अधिक सोचने, बेचैनी, अनावश्यक चिंता या अनिद्रा में उपयोगी।',
      practicalStepEn: 'Write the anxious thought, test 1 objective fact against it, and keep a fixed wake time daily.',
      practicalStepHi: 'चिंताजनक विचार लिखें, उसके विरुद्ध 1 वास्तविक तथ्य देखें और रोज़ निश्चित समय पर उठें।',
      evidenceTag: 'Clinical Therapy Modality',
    });
  }

  if (dominantDosha === 'Pitta' || activeMd === 'Mars' || activeAd === 'Mars' || activeMd === 'Sun') {
    recs.push({
      modality: 'MBCT / Anger Regulation',
      titleEn: 'Mindfulness-Based Cognitive Therapy (MBCT)',
      titleHi: 'माइंडफुलनेस-आधारित थेरेपी (MBCT)',
      whenToUseEn: 'For irritability, reactivity, burnout, or high-pressure conflict.',
      whenToUseHi: 'चिड़चिड़ापन, क्रोध, कार्य-तनाव या तीखे मतभेदों में सहायक।',
      practicalStepEn: 'Pause 90 seconds before responding; label the feeling (“tension rising”) instead of acting on impulse.',
      practicalStepHi: 'प्रतिक्रिया से पहले 90 सेकंड रुकें और आवेग के बजाय भाव को शांत मन से देखें।',
      evidenceTag: 'Clinical Therapy Modality',
    });
  }

  if (dominantDosha === 'Kapha' || activeMd === 'Saturn' || activeAd === 'Saturn') {
    recs.push({
      modality: 'Behavioral Activation (BA)',
      titleEn: 'Behavioral Activation (Small-Step Momentum)',
      titleHi: 'बिहेवियरल एक्टिवेशन (छोटे कदम से ऊर्जा)',
      whenToUseEn: 'For sluggishness, procrastination, heaviness, or low motivation during slow Saturn cycles.',
      whenToUseHi: 'आलस्य, टालमटोल या धीमे शनि काल में उत्साह कम होने पर सहायक।',
      practicalStepEn: 'Schedule one 15-minute physical or productive action before noon regardless of mood.',
      practicalStepHi: 'मूड पर निर्भर रहे बिना दोपहर से पहले एक 15-मिनट का छोटा कार्य नियमित करें।',
      evidenceTag: 'Clinical Therapy Modality',
    });
  }

  recs.push({
    modality: 'ACT / MBSR',
    titleEn: 'Acceptance & Commitment Therapy (ACT) & Slow Breathing',
    titleHi: 'ACT एवं धीमा श्वास नियमन (MBSR)',
    whenToUseEn: 'For life uncertainty, emotional steadiness, and staying aligned with personal values.',
    whenToUseHi: 'अनिश्चितता, भावनात्मक संतुलन और अपने मूल मूल्यों से जुड़े रहने हेतु।',
    practicalStepEn: 'Practice 5 minutes of slow exhale-extended breathing daily and choose one values-based action.',
    practicalStepHi: 'रोज़ 5 मिनट धीमी लंबी प्रश्वास (exhale) लें और एक सकारात्मक दैनिक कार्य चुनें।',
    evidenceTag: 'Clinical Therapy Modality',
  });

  return recs.slice(0, 3);
}

export function computeSuperDynamicRemedies(
  chart: ChartData,
  nowMs: number = Date.now(),
): SuperDynamicRemediesReport {
  const lagnaSign = chart.ascendant.signIndex;
  const moonPos = chart.planets.find((p) => p.id === 'Moon');
  const sunPos = chart.planets.find((p) => p.id === 'Sun');
  const moonSign = moonPos?.signIndex ?? lagnaSign;

  const dashaFiveLevels = buildFiveLevelDasha(chart, nowMs);
  const activeMd = dashaFiveLevels[0]?.lord ?? 'Saturn';
  const activeAd = dashaFiveLevels[1]?.lord ?? activeMd;

  // Gochar overlay for slow movers (Jupiter, Saturn, Rahu, Ketu)
  let liveTransits: Array<{ id: NineGrahaId; signIndex: number }> = [];
  try {
    liveTransits = computeSiderealTransitsAtMs(chart, nowMs);
  } catch {
    liveTransits = [];
  }

  const gocharTargets: NineGrahaId[] = ['Saturn', 'Jupiter', 'Rahu', 'Ketu'];
  const gocharImpacts: GocharImpactItem[] = gocharTargets
    .map((pid) => {
      const tr = liveTransits.find((t) => t.id === pid);
      if (!tr) return null;
      const fromMoon = houseBetween(moonSign, tr.signIndex);
      const fromLagna = houseBetween(lagnaSign, tr.signIndex);
      let tone: GocharImpactItem['tone'] = 'neutral';
      let noteEn = `Transit in H${fromMoon} from Moon (H${fromLagna} from Lagna).`;
      let noteHi = `चंद्र से भाव ${fromMoon} (लग्न से भाव ${fromLagna}) में गोचर।`;

      if (pid === 'Saturn' && [12, 1, 2, 4, 8].includes(fromMoon)) {
        tone = 'challenging';
        noteEn = `Saturn in H${fromMoon} from Moon (Sade Sati / Dhaiya phase) — prioritize patience, service & steady routine.`;
        noteHi = `चंद्र से भाव ${fromMoon} में शनि (साढ़े साती/ढैया) — धैर्य, सेवा व नियमित दिनचर्या अपनाएँ।`;
      } else if (pid === 'Jupiter' && [2, 5, 7, 9, 11].includes(fromMoon)) {
        tone = 'supportive';
        noteEn = `Supportive Jupiter transit in H${fromMoon} from Moon — use for learning, ethics & long-term planning.`;
        noteHi = `शुभ गुरु गोचर (चंद्र से भाव ${fromMoon}) — शिक्षा, धर्म व दीर्घकालिक योजना हेतु अनुकूल।`;
      } else if ((pid === 'Rahu' || pid === 'Ketu') && [1, 4, 7, 8, 12].includes(fromMoon)) {
        tone = 'challenging';
        noteEn = `${pid} transiting sensitive H${fromMoon} from Moon — avoid rushed decisions and keep sleep/space grounded.`;
        noteHi = `${pid} चंद्र से संवेदनशील भाव ${fromMoon} में — जल्दबाज़ी से बचें और मन को स्थिर रखें।`;
      }
      return {
        planet: pid,
        transitSignName: SIGNS[tr.signIndex].name,
        houseFromMoon: fromMoon,
        houseFromLagna: fromLagna,
        tone,
        noteEn,
        noteHi,
      };
    })
    .filter((x): x is GocharImpactItem => x !== null);

  // Planet Strength Summary (Shadbala + BAV Natal/Transit + Strong vs Weak action rule)
  const sevenSet = new Set<string>(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']);
  const planetStrengthSummary = NINE_GRAHAS.map((pid) => {
    const pos = chart.planets.find((p) => p.id === pid);
    const sb = chart.shadbala?.find((s) => s.planet === pid)?.ratio ?? null;
    const isSeven = sevenSet.has(pid);
    const bavRow = isSeven ? chart.ashtakavarga?.bhinna?.[pid as SevenPlanetId] : undefined;
    const bavNatalBindus = bavRow && pos ? (bavRow[pos.signIndex] ?? null) : null;
    const tr = liveTransits.find((t) => t.id === pid);
    const bavTransitBindus = bavRow && tr ? (bavRow[tr.signIndex] ?? null) : null;
    const band = bandFromStrength(sb, pos?.dignity ?? 'Neutral', Boolean(pos?.isCombust));

    const bavNoteEn = bavNatalBindus !== null
      ? ` (BAV Natal: ${bavNatalBindus}/8${bavTransitBindus !== null ? `, Transit: ${bavTransitBindus}/8` : ''})`
      : '';
    const bavNoteHi = bavNatalBindus !== null
      ? ` (जन्म BAV: ${bavNatalBindus}/8${bavTransitBindus !== null ? `, गोचर: ${bavTransitBindus}/8` : ''})`
      : '';

    let ifStrongOrWeakEn = `Maintain balance through regular routine and mindful conduct.${bavNoteEn}`;
    let ifStrongOrWeakHi = `नियमित दिनचर्या व संयमित आचरण से संतुलन बनाए रखें।${bavNoteHi}`;
    if (band === 'Strong' || (bavNatalBindus !== null && bavNatalBindus >= 5)) {
      ifStrongOrWeakEn = `Strong — DO NOT needlessly donate its articles or over-boost; channel its energy constructively.${bavNoteEn}`;
      ifStrongOrWeakHi = `बलवान — इसकी वस्तुओं का अनावश्यक दान न करें; ऊर्जा को सकारात्मक कर्म में लगाएँ।${bavNoteHi}`;
    } else if (band === 'Weak' || (bavNatalBindus !== null && bavNatalBindus <= 3)) {
      ifStrongOrWeakEn = `Weak / Low Bindu — support gently via daily discipline, mantra & charity (never blindly boost Dusthana/Maraka).${bavNoteEn}`;
      ifStrongOrWeakHi = `कमज़ोर / कम बिंदु — नियमित अभ्यास, मंत्र व सेवा से सौम्य सहारा दें (मारक/दुःस्थान को रत्न से बल न दें)।${bavNoteHi}`;
    }
    return {
      planet: pid,
      strengthBand: band,
      shadbalaRatio: sb,
      bavNatalBindus,
      bavTransitBindus,
      ifStrongOrWeakEn,
      ifStrongOrWeakHi,
    };
  });

  // All 12 House Significators (with SAV Bindus)
  const houseMatrix: HouseSignificatorRow[] = Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const signIdx = mod12(lagnaSign + idx);
    const sign = SIGNS[signIdx];
    const lord = sign.lord;
    const lordPos = chart.planets.find((p) => p.id === lord);
    const lordPlacedHouse = lordPos ? houseBetween(lagnaSign, lordPos.signIndex) : house;
    const sb = chart.shadbala?.find((s) => s.planet === lord)?.ratio ?? null;
    const savBindus = chart.ashtakavarga?.sarva?.[signIdx] ?? 28;
    const savBand: 'Low' | 'Average' | 'Strong' = savBindus < 25 ? 'Low' : savBindus >= 30 ? 'Strong' : 'Average';
    const band = bandFromStrength(sb, lordPos?.dignity ?? 'Neutral', Boolean(lordPos?.isCombust));
    const area = HOUSE_AREAS[house];

    const savTagEn = `SAV ${savBindus} (${savBand})`;
    const savTagHi = `SAV ${savBindus} (${savBand === 'Low' ? 'कम' : savBand === 'Strong' ? 'मज़बूत' : 'मध्यम'})`;

    const actionEn = band === 'Strong' && savBand !== 'Low'
      ? `Protect & channel H${house} constructively (${savTagEn}); avoid unnecessary charity of ${lord}.`
      : band === 'Weak' || savBand === 'Low'
        ? `Stabilize H${house} (${savTagEn}) via steady discipline & ${lord} pacification/seva.`
        : `Keep H${house} balanced (${savTagEn}) with regular attention to ${area.en.toLowerCase()}.`;
    const actionHi = band === 'Strong' && savBand !== 'Low'
      ? `भाव ${house} को सकारात्मक दिशा दें (${savTagHi}); ${lord} का अनावश्यक दान टालें।`
      : band === 'Weak' || savBand === 'Low'
        ? `भाव ${house} को स्थिर रखें (${savTagHi}) — नियमित अनुशासन व ${lord} सेवा/दान करें।`
        : `भाव ${house} के विषयों पर संतुलित ध्यान रखें (${savTagHi})।`;

    return {
      house,
      signName: sign.name,
      lord,
      lordPlacedHouse,
      shadbalaRatio: sb,
      savBindus,
      savBand,
      strengthBand: band,
      areaEn: area.en,
      areaHi: area.hi,
      actionEn,
      actionHi,
    };
  });

  // Active Classical Doshas (reusing existing computeClassicalDoshas engine)
  let activeDoshaRemedies: ActiveDoshaRemedyRow[] = [];
  try {
    const doshaReport = computeClassicalDoshas(chart);
    activeDoshaRemedies = doshaReport.doshas
      .filter((d) => d.present)
      .map((d) => ({
        id: d.id,
        nameEn: d.nameEn,
        nameHi: d.nameHi,
        severity: d.severity,
        severityHi: d.severityHi,
        isCancelled: d.severity === 'Cancelled / Nullified',
        cancellationNoteEn: d.cancellationNoteEn,
        cancellationNoteHi: d.cancellationNoteHi,
        remedyEn: d.shastricRemedyEn,
        remedyHi: d.shastricRemedyHi,
      }));
  } catch {
    activeDoshaRemedies = [];
  }

  // Rashi Significator Profile (Lagna, Moon, Sun)
  const rashiProfile = [
    { roleEn: 'Lagna (Body & Path)', roleHi: 'लग्न (शरीर व दिशा)', idx: lagnaSign },
    { roleEn: 'Moon (Mind & Emotion)', roleHi: 'चंद्र (मन व भावना)', idx: moonSign },
    { roleEn: 'Sun (Soul & Vitality)', roleHi: 'सूर्य (आत्मा व ऊर्जा)', idx: sunPos?.signIndex ?? lagnaSign },
  ].map((item) => {
    const sign = SIGNS[item.idx];
    const mode = getSignElementRemedyMode(item.idx);
    return {
      roleEn: item.roleEn,
      roleHi: item.roleHi,
      signName: sign.name,
      element: mode.element,
      lord: sign.lord,
      modalityEn: mode.modalityEn,
      modalityHi: mode.modalityHi,
    };
  });

  // Nakshatra Significator Profile (Janma, Lagna, Atmakaraka)
  const jaimini = computeJaimini(chart);
  const akPlanet = jaimini.karakamsha.akPlanet;
  const akPos = chart.planets.find((p) => p.id === akPlanet);

  const nakTargets = [
    { roleEn: 'Janma Nakshatra (Moon)', roleHi: 'जन्म नक्षत्र (चंद्र)', point: 'Moon', lon: moonPos?.longitude ?? chart.ascendant.longitude },
    { roleEn: 'Lagna Nakshatra', roleHi: 'लग्न नक्षत्र', point: 'Lagna', lon: chart.ascendant.longitude },
    { roleEn: 'Atmakaraka Nakshatra', roleHi: 'आत्मकारक नक्षत्र', point: akPlanet, lon: akPos?.longitude ?? chart.ascendant.longitude },
  ];

  const nakshatraProfile: NakshatraSignificatorRow[] = nakTargets.map((t) => {
    const nak = nakshatraFromLongitude(t.lon);
    const lordSummary = planetStrengthSummary.find((p) => p.planet === nak.lord);
    const lordStrength = lordSummary?.strengthBand ?? 'Balanced';
    return {
      roleEn: t.roleEn,
      roleHi: t.roleHi,
      planetOrPoint: t.point,
      nakshatraName: nak.name,
      lord: nak.lord,
      deity: nak.deity,
      gana: nak.gana,
      nadi: nak.nadi,
      lordStrength,
      actionEn: `Honor ${nak.deity} gently; ${lordStrength === 'Strong' ? 'channel' : 'support'} nakshatra lord ${nak.lord}.`,
      actionHi: `${nak.deity} का सौम्य स्मरण करें; नक्षत्र स्वामी ${nak.lord} को ${lordStrength === 'Strong' ? 'सकारात्मक दिशा दें' : 'सरल सेवा से सहारा दें'}।`,
    };
  });

  // Medical Astrology Integration (Tridosha + Top Traditional Vulnerabilities -> Ayurveda + Yoga + Mantra/Tantra + Therapy)
  const med = computeMedicalAstrology(chart);
  const { vataPercent: vata, pittaPercent: pitta, kaphaPercent: kapha } = med.tridosha;
  const dominantDosha: 'Vata' | 'Pitta' | 'Kapha' =
    vata >= pitta && vata >= kapha ? 'Vata' : pitta >= kapha ? 'Pitta' : 'Kapha';

  const ayurvedaLifestyleEn = dominantDosha === 'Vata'
    ? 'Vata-balancing lifestyle (non-medical): warm freshly cooked meals, fixed sleep/meal times, adequate hydration, and calm evening wind-down.'
    : dominantDosha === 'Pitta'
      ? 'Pitta-balancing lifestyle (non-medical): cooling balanced meals, avoid excess late-night work/heat/spicy food, and take quiet rest breaks.'
      : 'Kapha-balancing lifestyle (non-medical): lighter timely meals, morning sunlight walk, clutter-free space, and avoid daytime oversleeping.';
  const ayurvedaLifestyleHi = dominantDosha === 'Vata'
    ? 'वात-संतुलन दिनचर्या (गैर-चिकित्सीय): गर्म ताज़ा भोजन, निश्चित सोने-खाने का समय, पर्याप्त जल और शांत संध्या।'
    : dominantDosha === 'Pitta'
      ? 'पित्त-संतुलन दिनचर्या (गैर-चिकित्सीय): सौम्य शीतल भोजन, देर रात्रि कार्य/अधिक तीखे से परहेज़ और नियमित विश्राम।'
      : 'कफ-संतुलन दिनचर्या (गैर-चिकित्सीय): हल्का समयबद्ध भोजन, प्रातः धूप में टहलना, स्वच्छ स्थान और दिन में न सोना।';

  const yogaPranayamaEn = dominantDosha === 'Vata'
    ? 'Grounding Yoga & Pranayama: Sukhasana, Child’s Pose (Balasana), gentle stretching, and Nadi Shodhana (alternate nostril breathing, 5 min).'
    : dominantDosha === 'Pitta'
      ? 'Cooling Yoga & Pranayama: Moon-calm slow breathing, Sheetali/Sheetkari cooling breath (if comfortable), and gentle forward bends.'
      : 'Energizing Yoga & Pranayama: Brisk Surya Namaskar (moderate pace), Kapalabhati (only if medically safe), and morning sunlight walk.';
  const yogaPranayamaHi = dominantDosha === 'Vata'
    ? 'स्थिरता योग व प्राणायाम: सुखासन, बालासन, हल्की स्ट्रेचिंग और नाड़ी शोधन प्राणायाम (5 मिनट)।'
    : dominantDosha === 'Pitta'
      ? 'शीतल योग व प्राणायाम: धीमी शांत श्वास, शीतली/शीतकारी प्राणायाम (सुविधानुसार) और सौम्य आसन।'
      : 'ऊर्जावान योग व प्राणायाम: मध्यम गति सूर्य नमस्कार, प्रातः धूप में सैर और सक्रिय प्राणायाम (स्वास्थ्य के अनुसार)।';

  const mantraTantraEn = `Traditional Mantra & Tantra (Safe/Symbolic): Daily 108x quiet Om / ${dominantDosha === 'Vata' ? 'Ganesha / Shiva' : dominantDosha === 'Pitta' ? 'Soma / Shiva' : 'Surya / Hanuman'} remembrance with Chin/Gyan Mudra and clean lamp (deep) facing East/North-East.`;
  const mantraTantraHi = `पारंपरिक मंत्र व तंत्र (सौम्य व प्रतीकात्मक): पूर्व/ईशान की ओर स्वच्छ दीप जलाकर ज्ञान मुद्रा में नित्य शांत स्मरण (${dominantDosha === 'Vata' ? 'श्री गणेश / शिव' : dominantDosha === 'Pitta' ? 'शिव / सौम्य ध्यान' : 'सूर्य / हनुमान'})।`;

  const topVulnerabilities = med.vulnerabilities
    .slice(0, 3)
    .map((v) => ({
      houseNumber: v.houseNumber,
      signName: v.signName,
      severity: v.severity,
      bodyPartsEn: v.bodyParts.join(', '),
      bodyPartsHi: v.bodyPartsHindi.join(', '),
      score: v.score,
    }));

  return {
    dashaFiveLevels,
    gocharImpacts,
    houseMatrix,
    rashiProfile,
    nakshatraProfile,
    planetStrengthSummary,
    activeDoshaRemedies,
    medicalPlan: {
      tridosha: med.tridosha,
      dominantDosha,
      topVulnerabilities,
      ayurvedaLifestyleEn,
      ayurvedaLifestyleHi,
      yogaPranayamaEn,
      yogaPranayamaHi,
      mantraTantraEn,
      mantraTantraHi,
      therapyRecommendations: buildTherapyRecommendations(dominantDosha, activeMd, activeAd),
    },
  };
}
