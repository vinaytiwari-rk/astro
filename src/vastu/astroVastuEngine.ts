import * as Astronomy from 'astronomy-engine';
import { SIGNS } from '../astro/constants';
import { computeAyanamsaDeg, getTropicalPosition } from '../astro/ephemeris';
import { normalizeDeg } from '../astro/time';
import type { ChartData } from '../astro/types';

export type VastuZoneId =
  | 'N'
  | 'NNE'
  | 'NE'
  | 'ENE'
  | 'E'
  | 'ESE'
  | 'SE'
  | 'SSE'
  | 'S'
  | 'SSW'
  | 'SW'
  | 'WSW'
  | 'W'
  | 'WNW'
  | 'NW'
  | 'NNW';

export type VastuElement = 'Water' | 'Air' | 'Fire' | 'Earth' | 'Space';

export interface VastuZoneSpec {
  id: VastuZoneId;
  nameEn: string;
  nameHi: string;
  angleDeg: number;
  degreeRange: string;
  element: VastuElement;
  devta: string;
  rulingPlanet: string;
  astroSignIndices: number[];
  houseFocus: number[];
  colorHex: string;
  remedyMetalOrColor: string;
  bestForEn: string;
  bestForHi: string;
  avoidEn: string;
  avoidHi: string;
}

export const VASTU_16_ZONES: ReadonlyArray<VastuZoneSpec> = [
  { id: 'N', nameEn: 'North (Uttara)', nameHi: 'उत्तर (N)', angleDeg: 0, degreeRange: '348.75°–11.25°', element: 'Water', devta: 'Kubera', rulingPlanet: 'Mercury', astroSignIndices: [2, 5], houseFocus: [11, 2], colorHex: '#0284c7', remedyMetalOrColor: 'Blue / Green · Silver / Copper', bestForEn: 'Treasury, Cash Counter, Career Opportunities & Entrance', bestForHi: 'तिजोरी, करियर अवसर व प्रवेश द्वार', avoidEn: 'Kitchen, Red/Orange clutter, Septic', avoidHi: 'रसोई, लाल रंग व सेप्टिक टैंक' },
  { id: 'NNE', nameEn: 'North-North-East', nameHi: 'उत्तर-उत्तर-पूर्व (NNE)', angleDeg: 22.5, degreeRange: '11.25°–33.75°', element: 'Water', devta: 'Diti / Soma', rulingPlanet: 'Moon', astroSignIndices: [3], houseFocus: [1, 6], colorHex: '#0ea5e9', remedyMetalOrColor: 'Light Blue · Pearl / Water', bestForEn: 'Medicines, Healing, Immunity & Wellness', bestForHi: 'औषधि, स्वास्थ्य व रोग-निवारण', avoidEn: 'Heavy Storage, Toilet', avoidHi: 'भारी सामान व शौचालय' },
  { id: 'NE', nameEn: 'North-East (Ishanya)', nameHi: 'ईशान कोण (NE)', angleDeg: 45, degreeRange: '33.75°–56.25°', element: 'Water', devta: 'Shiva / Apaha', rulingPlanet: 'Jupiter', astroSignIndices: [8, 11], houseFocus: [9, 5], colorHex: '#2563eb', remedyMetalOrColor: 'Yellow / Cream · Crystal / Brass', bestForEn: 'Pooja Room, Meditation, Underground Water & Entrance', bestForHi: 'पूजा कक्ष, ध्यान, भूमिगत जल व मुख्य द्वार', avoidEn: 'Toilet, Kitchen, Staircase, Heavy Load', avoidHi: 'शौचालय, रसोई, सीढ़ियाँ व भारी भार' },
  { id: 'ENE', nameEn: 'East-North-East', nameHi: 'पूर्व-उत्तर-पूर्व (ENE)', angleDeg: 67.5, degreeRange: '56.25°–78.75°', element: 'Air', devta: 'Parjanya / Jayanta', rulingPlanet: 'Jupiter', astroSignIndices: [11], houseFocus: [5, 11], colorHex: '#16a34a', remedyMetalOrColor: 'Mint Green · Wood', bestForEn: 'Living Room, Joy, Recreation & Family Harmony', bestForHi: 'बैठक कक्ष, आनंद व पारिवारिक सौहार्द', avoidEn: 'Toilet, Dark Heavy Clutter', avoidHi: 'शौचालय व अँधेरा' },
  { id: 'E', nameEn: 'East (Purva)', nameHi: 'पूर्व (E)', angleDeg: 90, degreeRange: '78.75°–101.25°', element: 'Air', devta: 'Surya / Indra', rulingPlanet: 'Sun', astroSignIndices: [4], houseFocus: [1, 10], colorHex: '#22c55e', remedyMetalOrColor: 'Green / Wood · Copper Sun', bestForEn: 'Main Entrance, Social Networking, Morning Light & Govt Relations', bestForHi: 'मुख्य द्वार, सामाजिक संपर्क व सरकारी कार्य', avoidEn: 'Blocked walls, Toilet', avoidHi: 'बंद दीवार व शौचालय' },
  { id: 'ESE', nameEn: 'East-South-East', nameHi: 'पूर्व-दक्षिण-पूर्व (ESE)', angleDeg: 112.5, degreeRange: '101.25°–123.75°', element: 'Air', devta: 'Satya / Bhrisha', rulingPlanet: 'Mercury', astroSignIndices: [2], houseFocus: [3, 6], colorHex: '#65a30d', remedyMetalOrColor: 'Green / White · Steel', bestForEn: 'Churning, Research, Washing Machine / Mixer', bestForHi: 'मंथन, शोध व वॉशिंग मशीन', avoidEn: 'Bedroom (causes anxiety), Pooja', avoidHi: 'शयनकक्ष व पूजा कक्ष' },
  { id: 'SE', nameEn: 'South-East (Agneya)', nameHi: 'आग्नेय कोण (SE)', angleDeg: 135, degreeRange: '123.75°–146.25°', element: 'Fire', devta: 'Agni', rulingPlanet: 'Venus', astroSignIndices: [1, 6], houseFocus: [2, 7], colorHex: '#ea580c', remedyMetalOrColor: 'Red / Orange · Copper Strip', bestForEn: 'Kitchen, Cooking Stove, Electrical Panel & Cash Flow', bestForHi: 'रसोईघर, चूल्हा, विद्युत पैनल व नकदी प्रवाह', avoidEn: 'Blue/Black colors, Underground Water, Toilet', avoidHi: 'नीला रंग, भूमिगत जल व शौचालय' },
  { id: 'SSE', nameEn: 'South-South-East', nameHi: 'दक्षिण-दक्षिण-पूर्व (SSE)', angleDeg: 157.5, degreeRange: '146.25°–168.75°', element: 'Fire', devta: 'Vitatha / Pushan', rulingPlanet: 'Mars', astroSignIndices: [0], houseFocus: [3, 10], colorHex: '#dc2626', remedyMetalOrColor: 'Coral Red · Copper', bestForEn: 'Confidence, Power, Gym & Operational Execution', bestForHi: 'आत्मविश्वास, शक्ति व कार्य-निष्पादन', avoidEn: 'Water Tanks, Mirrors', avoidHi: 'जल टंकी व दर्पण' },
  { id: 'S', nameEn: 'South (Dakshina)', nameHi: 'दक्षिण (S)', angleDeg: 180, degreeRange: '168.75°–191.25°', element: 'Fire', devta: 'Yama', rulingPlanet: 'Mars', astroSignIndices: [0, 7], houseFocus: [10, 8], colorHex: '#b91c1c', remedyMetalOrColor: 'Red / Ochre · Copper', bestForEn: 'Relaxation, Fame, Bedroom & Senior Management', bestForHi: 'विश्राम, यश, शयनकक्ष व वरिष्ठ प्रबंधन', avoidEn: 'Open Low Pit, Water Fountain', avoidHi: 'खुला गड्ढा व जल फव्वारा' },
  { id: 'SSW', nameEn: 'South-South-West', nameHi: 'दक्षिण-दक्षिण-पश्चिम (SSW)', angleDeg: 202.5, degreeRange: '191.25°–213.75°', element: 'Earth', devta: 'Mriga / Bhringaraj', rulingPlanet: 'Rahu', astroSignIndices: [7], houseFocus: [12, 8], colorHex: '#a16207', remedyMetalOrColor: 'Yellow / Earth · Brass', bestForEn: 'Disposal, Toilet, Dustbin & Waste Release', bestForHi: 'शौचालय, अपशिष्ट निस्तारण व अनावश्यक व्यय मुक्ति', avoidEn: 'Cash Safe, Pooja, Bedroom', avoidHi: 'तिजोरी, पूजा व शयनकक्ष' },
  { id: 'SW', nameEn: 'South-West (Nairutya)', nameHi: 'नैऋत्य कोण (SW)', angleDeg: 225, degreeRange: '213.75°–236.25°', element: 'Earth', devta: 'Pitru / Nairuti', rulingPlanet: 'Rahu', astroSignIndices: [9, 10], houseFocus: [4, 7], colorHex: '#ca8a04', remedyMetalOrColor: 'Yellow / Beige · Brass / Lead', bestForEn: 'Master Bedroom, Family Stability, Skills & Safe (facing North)', bestForHi: 'मुख्य शयनकक्ष, स्थिरता, कौशल व तिजोरी', avoidEn: 'Toilet, Main Entrance, Underground Water', avoidHi: 'शौचालय, मुख्य द्वार व बोरवेल' },
  { id: 'WSW', nameEn: 'West-South-West', nameHi: 'पश्चिम-दक्षिण-पश्चिम (WSW)', angleDeg: 247.5, degreeRange: '236.25°–258.75°', element: 'Space', devta: 'Sugriva / Pushpadanta', rulingPlanet: 'Saturn', astroSignIndices: [9], houseFocus: [5, 2], colorHex: '#d97706', remedyMetalOrColor: 'White / Yellow · Brass / Iron', bestForEn: 'Study Table, Student Books, Savings & Knowledge', bestForHi: 'अध्ययन कक्ष, पुस्तकें, बचत व विद्या', avoidEn: 'Toilet, Red Fire Elements', avoidHi: 'शौचालय व अग्नि तत्व' },
  { id: 'W', nameEn: 'West (Paschima)', nameHi: 'पश्चिम (W)', angleDeg: 270, degreeRange: '258.75°–281.25°', element: 'Space', devta: 'Varuna', rulingPlanet: 'Saturn', astroSignIndices: [9, 10], houseFocus: [11, 7], colorHex: '#64748b', remedyMetalOrColor: 'White / Grey · Iron / Silver', bestForEn: 'Dining Room, Profit Manifestation, Gains & Contracts', bestForHi: 'भोजन कक्ष, लाभ प्राप्ति व व्यापारिक अनुबंध', avoidEn: 'Green Plants Clutter', avoidHi: 'अत्यधिक हरा रंग' },
  { id: 'WNW', nameEn: 'West-North-West', nameHi: 'पश्चिम-उत्तर-पश्चिम (WNW)', angleDeg: 292.5, degreeRange: '281.25°–303.75°', element: 'Space', devta: 'Shosha / Asura', rulingPlanet: 'Saturn', astroSignIndices: [10], houseFocus: [12, 6], colorHex: '#475569', remedyMetalOrColor: 'White / Grey · Iron', bestForEn: 'Toilet, Detoxification & Emotional Release', bestForHi: 'शौचालय व मानसिक तनाव मुक्ति', avoidEn: 'Cash Safe, Kids Study', avoidHi: 'तिजोरी व बच्चों की पढ़ाई' },
  { id: 'NW', nameEn: 'North-West (Vayavya)', nameHi: 'वायव्य कोण (NW)', angleDeg: 315, degreeRange: '303.75°–326.25°', element: 'Space', devta: 'Vayu', rulingPlanet: 'Moon', astroSignIndices: [3, 6], houseFocus: [3, 7], colorHex: '#94a3b8', remedyMetalOrColor: 'White / Silver · Brass/Aluminum', bestForEn: 'Guest Room, Finished Goods, Banking Support & Movement', bestForHi: 'अतिथि कक्ष, तैयार माल, बैंकिंग सहयोग व गति', avoidEn: 'Heavy Underground Pit', avoidHi: 'भारी भूमिगत गड्ढा' },
  { id: 'NNW', nameEn: 'North-North-West', nameHi: 'उत्तर-उत्तर-पश्चिम (NNW)', angleDeg: 337.5, degreeRange: '326.25°–348.75°', element: 'Water', devta: 'Mukhya / Bhallata', rulingPlanet: 'Venus', astroSignIndices: [1, 6], houseFocus: [7, 5], colorHex: '#38bdf8', remedyMetalOrColor: 'Blue / White · Silver', bestForEn: 'Couple Bonding, Attraction & Client Charisma', bestForHi: 'दांपत्य आकर्षण व ग्राहक संपर्क', avoidEn: 'Kitchen, Dustbin', avoidHi: 'रसोई व कूड़ेदान' },
];

export interface PropertyVastuInput {
  entranceZone: VastuZoneId;
  kitchenZone: VastuZoneId;
  masterBedroomZone: VastuZoneId;
  poojaZone: VastuZoneId;
  toiletZone: VastuZoneId;
  studyOrDeskZone: VastuZoneId;
  cashSafeZone: VastuZoneId;
  hasExternalVedha: boolean;
}

export interface VastuAuditFinding {
  id: string;
  severity: 'good' | 'watch' | 'dosha';
  titleEn: string;
  titleHi: string;
  remedyEn: string;
  remedyHi: string;
}

export interface AstroVastuChartLink {
  zoneId: VastuZoneId;
  zoneNameEn: string;
  planetIds: string[];
  houseNumbers: number[];
  noteEn: string;
  noteHi: string;
}

export interface VastuScoreContribution {
  labelEn: string;
  labelHi: string;
  delta: number;
}

export interface VastuAuditReport {
  score: number;
  grade: 'Excellent' | 'Balanced' | 'Needs Remedies';
  scoreBreakdown?: VastuScoreContribution[];
  formulaNoteEn?: string;
  formulaNoteHi?: string;
  findings: VastuAuditFinding[];
  astroVastuLinks: AstroVastuChartLink[];
}

export function auditPropertyVastu(
  input: PropertyVastuInput,
  chart?: ChartData,
): VastuAuditReport {
  let score = 100;
  const findings: VastuAuditFinding[] = [];

  // 1. Entrance check
  if (['NE', 'N', 'E', 'ENE', 'NNE', 'W'].includes(input.entranceZone)) {
    findings.push({
      id: 'ent-good',
      severity: 'good',
      titleEn: `Auspicious Main Entrance (${input.entranceZone})`,
      titleHi: `शुभ मुख्य प्रवेश द्वार (${input.entranceZone})`,
      remedyEn: 'Keep threshold clean, well-lit, and unobstructed.',
      remedyHi: 'प्रवेश द्वार स्वच्छ व प्रकाशमान रखें।',
    });
  } else if (['SW', 'SSW', 'SSE'].includes(input.entranceZone)) {
    score -= 18;
    findings.push({
      id: 'ent-dosha',
      severity: 'dosha',
      titleEn: `Sensitive Main Entrance in ${input.entranceZone}`,
      titleHi: `${input.entranceZone} दिशा में संवेदनशील मुख्य द्वार`,
      remedyEn: 'Balance entrance energy with brass/copper metal strip & Vastu Swastika without structural demolition.',
      remedyHi: 'बिना तोड़-फोड़ पीतल/तांबे की पट्टी व स्वस्तिक से द्वार संतुलित करें।',
    });
  }

  // 2. Kitchen check
  if (['SE', 'SSE', 'NW'].includes(input.kitchenZone)) {
    findings.push({
      id: 'kit-good',
      severity: 'good',
      titleEn: `Ideal Kitchen Placement (${input.kitchenZone})`,
      titleHi: `उत्तम रसोई स्थान (${input.kitchenZone})`,
      remedyEn: 'Face East while cooking to align Agni & Surya.',
      remedyHi: 'भोजन बनाते समय पूर्व दिशा की ओर मुख रखें।',
    });
  } else if (['NE', 'N', 'NNE', 'SW'].includes(input.kitchenZone)) {
    score -= 20;
    findings.push({
      id: 'kit-dosha',
      severity: 'dosha',
      titleEn: `Fire–Water / Earth Clash: Kitchen in ${input.kitchenZone}`,
      titleHi: `अग्नि–जल दोष: ${input.kitchenZone} में रसोईघर`,
      remedyEn: 'Place a green Baroda/Jaisalmer yellow stone slab under the gas stove to insulate Fire from Water/Earth.',
      remedyHi: 'चूल्हे के नीचे हरा या पीला जैसलमेर पत्थर रखकर तत्व संतुलित करें।',
    });
  }

  // 3. Toilet check
  if (['SSW', 'WNW', 'ESE'].includes(input.toiletZone)) {
    findings.push({
      id: 'wc-good',
      severity: 'good',
      titleEn: `Balanced Toilet / Disposal Zone (${input.toiletZone})`,
      titleHi: `संतुलित शौचालय दिशा (${input.toiletZone})`,
      remedyEn: 'Keep exhaust active and lid closed.',
      remedyHi: 'वेंटिलेशन सुचारु व स्वच्छ रखें।',
    });
  } else if (['NE', 'N', 'NNE', 'SW', 'SE'].includes(input.toiletZone)) {
    score -= 22;
    findings.push({
      id: 'wc-dosha',
      severity: 'dosha',
      titleEn: `Critical Vastu Dosha: Toilet in ${input.toiletZone}`,
      titleHi: `प्रमुख वास्तु दोष: ${input.toiletZone} में शौचालय`,
      remedyEn: 'Seal toilet perimeter with zone-matched metal strip (Aluminum/Copper/Brass) & place sea-salt bowl.',
      remedyHi: 'शौचालय के चारों ओर दिशा-अनुरूप धातु की पट्टी व समुद्री नमक का कटोरा रखें।',
    });
  }

  // 4. Master Bedroom
  if (['SW', 'S', 'W'].includes(input.masterBedroomZone)) {
    findings.push({
      id: 'bed-good',
      severity: 'good',
      titleEn: `Grounding Master Bedroom (${input.masterBedroomZone})`,
      titleHi: `स्थिर मुख्य शयनकक्ष (${input.masterBedroomZone})`,
      remedyEn: 'Sleep with head toward South or East for restful sleep.',
      remedyHi: 'दक्षिण या पूर्व दिशा में सिर रखकर शयन करें।',
    });
  } else if (input.masterBedroomZone === 'NE' || input.masterBedroomZone === 'ESE') {
    score -= 12;
    findings.push({
      id: 'bed-watch',
      severity: 'watch',
      titleEn: `Restless Sleep Risk: Master Bedroom in ${input.masterBedroomZone}`,
      titleHi: `${input.masterBedroomZone} में शयनकक्ष से मानसिक चंचलता`,
      remedyEn: 'Shift head direction to South and keep earthy beige tones.',
      remedyHi: 'सिर दक्षिण की ओर करें व हल्के पीले/क्रीम रंग का उपयोग करें।',
    });
  }

  // 5. Pooja Room
  if (['NE', 'E', 'N'].includes(input.poojaZone)) {
    findings.push({
      id: 'pooja-good',
      severity: 'good',
      titleEn: `Sattvic Pooja / Meditation Zone (${input.poojaZone})`,
      titleHi: `सात्विक पूजा व ध्यान स्थान (${input.poojaZone})`,
      remedyEn: 'Keep NE light, uncluttered, and open.',
      remedyHi: 'ईशान कोण को हल्का व खुला रखें।',
    });
  } else if (input.poojaZone === 'SSW' || input.poojaZone === 'WNW') {
    score -= 10;
    findings.push({
      id: 'pooja-watch',
      severity: 'watch',
      titleEn: `Pooja in Disposal Zone (${input.poojaZone})`,
      titleHi: `${input.poojaZone} में पूजा स्थान`,
      remedyEn: 'Relocate altar to NE or East if feasible.',
      remedyHi: 'संभव हो तो पूजा स्थान ईशान या पूर्व में स्थापित करें।',
    });
  }

  // 6. Study / Desk Zone (when specified)
  if (input.studyOrDeskZone) {
    if (['W', 'WSW', 'NE', 'E', 'N'].includes(input.studyOrDeskZone)) {
      findings.push({
        id: 'study-good',
        severity: 'good',
        titleEn: `Focused Study / Desk Zone (${input.studyOrDeskZone})`,
        titleHi: `उत्तम अध्ययन / कार्य-मेज स्थान (${input.studyOrDeskZone})`,
        remedyEn: 'Face North or East while studying/working for clarity.',
        remedyHi: 'अध्ययन व कार्य करते समय उत्तर या पूर्व की ओर मुख रखें।',
      });
    } else if (['SSW', 'ESE', 'WNW'].includes(input.studyOrDeskZone)) {
      score -= 8;
      findings.push({
        id: 'study-watch',
        severity: 'watch',
        titleEn: `Distracted Study / Desk Zone (${input.studyOrDeskZone})`,
        titleHi: `${input.studyOrDeskZone} में अध्ययन स्थान से एकाग्रता में कमी`,
        remedyEn: 'Relocate desk to WSW/NE/E or keep desk surface clutter-free with green/brass accent.',
        remedyHi: 'मेज को WSW/ईशान/पूर्व में रखें अथवा कार्य-स्थल को व्यवस्थित रखें।',
      });
    }
  }

  // 7. Cash Safe / Treasury Zone (when specified)
  if (input.cashSafeZone) {
    if (['SW', 'N', 'NE'].includes(input.cashSafeZone)) {
      findings.push({
        id: 'safe-good',
        severity: 'good',
        titleEn: `Stable Treasury / Cash Safe Zone (${input.cashSafeZone})`,
        titleHi: `स्थिर तिजोरी / धन स्थान (${input.cashSafeZone})`,
        remedyEn: 'Keep safe opening toward North (Kubera direction).',
        remedyHi: 'तिजोरी का मुख उत्तर (कुबेर दिशा) की ओर खुलना शुभ है।',
      });
    } else if (['SE', 'SSW', 'NW'].includes(input.cashSafeZone)) {
      score -= 10;
      findings.push({
        id: 'safe-watch',
        severity: 'watch',
        titleEn: `Outflow Risk: Cash Safe in ${input.cashSafeZone}`,
        titleHi: `${input.cashSafeZone} में तिजोरी से धन-व्यय की संभावना`,
        remedyEn: 'Shift safe to South-West (opening North) or North zone.',
        remedyHi: 'तिजोरी को नैऋत्य (उत्तर की ओर खुलती हुई) या उत्तर में स्थानांतरित करें।',
      });
    }
  }

  // 8. External Vedha
  if (input.hasExternalVedha) {
    score -= 12;
    findings.push({
      id: 'vedha-dosha',
      severity: 'dosha',
      titleEn: 'External Vedha Dosha Active (Tree / Pole / T-Junction / Shadow)',
      titleHi: 'बाहरी वेध दोष सक्रिय (वृक्ष / खंभा / मार्ग-वेध / छाया)',
      remedyEn: 'Ensure open buffer ≥ height of obstacle, or install convex mirror / Panchdhatu Vedha-nivarak yantra.',
      remedyHi: 'द्वार व अवरोध के बीच पर्याप्त दूरी रखें अथवा पंचधातु वेध-निवारक यंत्र लगाएँ।',
    });
  }

  score = Math.max(20, Math.min(100, score));

  // Astro-Vastu Birth Chart Overlay (accurate affliction check + chart-matched dosha weighting)
  const astroVastuLinks: AstroVastuChartLink[] = [];
  if (chart) {
    const shadbalaMap = new Map((chart.shadbala || []).map((s): [string, number] => [s.planet, s.ratio]));
    const isPlanetAfflicted = (p: ChartData['planets'][number]) =>
      [6, 8, 12].includes(p.houseNumber) ||
      p.dignity === 'Debilitated' ||
      p.isCombust ||
      ((shadbalaMap.get(p.id) ?? 1) < 0.85);

    const doshaZones = new Set<VastuZoneId>();
    if (['SW', 'SSW', 'SSE'].includes(input.entranceZone)) doshaZones.add(input.entranceZone);
    if (['NE', 'N', 'NNE', 'SW'].includes(input.kitchenZone)) doshaZones.add(input.kitchenZone);
    if (['NE', 'N', 'NNE', 'SW', 'SE'].includes(input.toiletZone)) doshaZones.add(input.toiletZone);

    for (const z of VASTU_16_ZONES) {
      const matchingPlanets = chart.planets.filter(
        (p) => z.houseFocus.includes(p.houseNumber) || z.astroSignIndices.includes(p.signIndex),
      );
      if (matchingPlanets.length > 0) {
        const afflicted = matchingPlanets.filter(isPlanetAfflicted);
        if (afflicted.length > 0 && doshaZones.has(z.id)) {
          score = Math.max(20, score - 5);
          findings.push({
            id: `chart-match-${z.id}`,
            severity: 'dosha',
            titleEn: `Chart-Matched Priority Dosha in ${z.id} (${afflicted.map((a) => a.id).join(', ')})`,
            titleHi: `कुंडली-संबद्ध प्रमुख दोष (${z.id} · ${afflicted.map((a) => a.id).join(', ')})`,
            remedyEn: `Double sensitivity: both your chart (${afflicted.map((a) => `${a.id} H${a.houseNumber}`).join(', ')}) and floor plan stress ${z.id}. Prioritize ${z.remedyMetalOrColor}.`,
            remedyHi: `दोहरा प्रभाव: आपकी कुंडली व घर का वास्तु दोनों ${z.id} पर दबाव दे रहे हैं — ${z.remedyMetalOrColor} से तुरंत संतुलन करें।`,
          });
        }
        astroVastuLinks.push({
          zoneId: z.id,
          zoneNameEn: z.nameEn,
          planetIds: matchingPlanets.map((p) => p.id),
          houseNumbers: Array.from(new Set(matchingPlanets.map((p) => p.houseNumber))),
          noteEn:
            afflicted.length > 0
              ? `${afflicted.map((a) => a.id).join(', ')} stress activates ${z.id} (${z.element}): keep ${z.id} clutter-free and balanced with ${z.remedyMetalOrColor}.`
              : `${matchingPlanets.map((m) => m.id).join(', ')} harmonizes ${z.id} (${SIGNS[matchingPlanets[0].signIndex].name}): ideal for ${z.bestForEn}.`,
          noteHi:
            afflicted.length > 0
              ? `${afflicted.map((a) => a.id).join(', ')} के प्रभाव से ${z.id} (${z.element}) संवेदनशील है — ${z.remedyMetalOrColor} से संतुलन रखें।`
              : `${matchingPlanets.map((m) => m.id).join(', ')} द्वारा ${z.id} समर्थित है — ${z.bestForHi} हेतु उत्तम।`,
        });
      }
    }
  }

  const grade: VastuAuditReport['grade'] =
    score >= 80 ? 'Excellent' : score >= 55 ? 'Balanced' : 'Needs Remedies';

  const deductionByPrefix: Record<string, number> = {
    'ent-dosha': -18,
    'kit-dosha': -20,
    'wc-dosha': -22,
    'bed-watch': -12,
    'pooja-watch': -10,
    'study-watch': -8,
    'safe-watch': -10,
    'vedha-dosha': -12,
  };
  const scoreBreakdown: VastuScoreContribution[] = [
    { labelEn: 'Baseline Property Score', labelHi: 'आधार वास्तु स्कोर', delta: 100 },
  ];
  for (const f of findings) {
    if (f.id in deductionByPrefix) {
      scoreBreakdown.push({ labelEn: f.titleEn, labelHi: f.titleHi, delta: deductionByPrefix[f.id] });
    } else if (f.id.startsWith('chart-match-')) {
      scoreBreakdown.push({ labelEn: f.titleEn, labelHi: f.titleHi, delta: -5 });
    }
  }

  return {
    score,
    grade,
    scoreBreakdown,
    formulaNoteEn: 'Rule-based heuristic starting at 100 minus directional/vedha/chart-matched deductions (clamped 20–100). Traditional guidance only; not an engineering or architectural inspection.',
    formulaNoteHi: '100 आधार अंकों से दिशा/वेध/कुंडली दोष घटाकर (न्यूनतम 20) गणना की गई है। यह पारंपरिक वास्तु मार्गदर्शन है, इंजीनियरिंग जांच नहीं।',
    findings,
    astroVastuLinks: astroVastuLinks.slice(0, 8),
  };
}

export type VastuNineZoneId = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'Centre';
export type RoomVerdict = 'best' | 'good' | 'okay' | 'avoid' | 'neutral';

export interface RoomCheatSheetRow {
  roomEn: string;
  roomHi: string;
  bestZones: string;
  remedyTipEn: string;
  remedyTipHi: string;
  verdicts: Record<VastuNineZoneId, RoomVerdict>;
}

export const VASTU_NINE_ZONES: ReadonlyArray<{ id: VastuNineZoneId; labelEn: string; sanskrit: string }> = [
  { id: 'N', labelEn: 'N', sanskrit: 'Uttara' },
  { id: 'NE', labelEn: 'NE', sanskrit: 'Ishanya' },
  { id: 'E', labelEn: 'E', sanskrit: 'Purva' },
  { id: 'SE', labelEn: 'SE', sanskrit: 'Agneya' },
  { id: 'S', labelEn: 'S', sanskrit: 'Dakshina' },
  { id: 'SW', labelEn: 'SW', sanskrit: 'Nairutya' },
  { id: 'W', labelEn: 'W', sanskrit: 'Paschima' },
  { id: 'NW', labelEn: 'NW', sanskrit: 'Vayavya' },
  { id: 'Centre', labelEn: 'Centre', sanskrit: 'Brahmasthan' },
];

export const ROOM_DIRECTION_CHEAT_SHEET: ReadonlyArray<RoomCheatSheetRow> = [
  {
    roomEn: 'Kitchen',
    roomHi: 'रसोईघर',
    bestZones: 'SE (Best), NW (Good)',
    remedyTipEn: 'Cook facing East. If in NE/N, place a yellow/green stone slab under the stove and avoid black granite.',
    remedyTipHi: 'पूर्व मुखी होकर भोजन बनाएं। यदि NE/N में हो तो चूल्हे के नीचे पीला/हरा पत्थर रखें।',
    verdicts: { N: 'avoid', NE: 'avoid', E: 'okay', SE: 'best', S: 'okay', SW: 'avoid', W: 'okay', NW: 'good', Centre: 'avoid' },
  },
  {
    roomEn: 'Toilet / Bathroom',
    roomHi: 'शौचालय / स्नानघर',
    bestZones: 'NW (Best), S & W (Good)',
    remedyTipEn: 'Keep door closed, use sea salt bowl (change weekly), and place brass/copper strip around NE/SW toilets.',
    remedyTipHi: 'दरवाज़ा बंद रखें, समुद्री नमक की कटोरी रखें और NE/SW में तांबे/पीतल की पट्टी लगाएं।',
    verdicts: { N: 'avoid', NE: 'avoid', E: 'okay', SE: 'okay', S: 'good', SW: 'avoid', W: 'good', NW: 'best', Centre: 'avoid' },
  },
  {
    roomEn: 'Master Bedroom',
    roomHi: 'मुख्य शयनकक्ष',
    bestZones: 'SW (Best), S & W (Good)',
    remedyTipEn: 'Sleep with head toward South or East. Avoid mirror facing the bed or sleeping directly under a beam.',
    remedyTipHi: 'दक्षिण या पूर्व की ओर सिर करके सोएं। बिस्तर के सामने दर्पण या सिर के ऊपर बीम न रखें।',
    verdicts: { N: 'okay', NE: 'avoid', E: 'okay', SE: 'avoid', S: 'good', SW: 'best', W: 'good', NW: 'okay', Centre: 'avoid' },
  },
  {
    roomEn: 'Main Entrance',
    roomHi: 'मुख्य प्रवेश द्वार',
    bestZones: 'NE (Best), N, E & W (Good)',
    remedyTipEn: 'Keep threshold clean, well-lit, with auspicious Swastika/Toran. If SW, add bright warm light & brass pyramid.',
    remedyTipHi: 'दहलीज़ स्वच्छ व प्रकाशित रखें, स्वास्तिक/तोरण लगाएं। SW द्वार पर पीतल पिरामिड व तेज़ प्रकाश रखें।',
    verdicts: { N: 'good', NE: 'best', E: 'good', SE: 'okay', S: 'okay', SW: 'avoid', W: 'good', NW: 'okay', Centre: 'neutral' },
  },
  {
    roomEn: 'Staircase',
    roomHi: 'सीढ़ियाँ',
    bestZones: 'SW (Best), S & W (Good)',
    remedyTipEn: 'Clockwise ascent (North→South or East→West) with odd number of steps; never build under Brahmasthan or NE.',
    remedyTipHi: 'दक्षिणावर्त चढ़ाव और विषम संख्या में सीढ़ियाँ रखें; ब्रह्मस्थान या NE में न बनाएं।',
    verdicts: { N: 'avoid', NE: 'avoid', E: 'avoid', SE: 'okay', S: 'good', SW: 'best', W: 'good', NW: 'okay', Centre: 'avoid' },
  },
  {
    roomEn: 'Pooja Room',
    roomHi: 'पूजा कक्ष',
    bestZones: 'NE (Best), N & E (Good)',
    remedyTipEn: 'Face East or North while praying. Never share a wall with a toilet or place under a staircase.',
    remedyTipHi: 'पूजा करते समय पूर्व या उत्तर की ओर मुख रखें। शौचालय की दीवार या सीढ़ी के नीचे न रखें।',
    verdicts: { N: 'good', NE: 'best', E: 'good', SE: 'avoid', S: 'avoid', SW: 'avoid', W: 'okay', NW: 'avoid', Centre: 'okay' },
  },
  {
    roomEn: 'Living Room',
    roomHi: 'बैठक कक्ष',
    bestZones: 'N & E (Best), NE, NW & Centre (Good)',
    remedyTipEn: 'Host/head of family should sit facing North or East; place heavy sofa against South or West walls.',
    remedyTipHi: 'मुखिया उत्तर या पूर्व मुख करके बैठें; भारी सोफ़ा दक्षिण या पश्चिम दीवार के सहारे रखें।',
    verdicts: { N: 'best', NE: 'good', E: 'best', SE: 'okay', S: 'okay', SW: 'okay', W: 'okay', NW: 'good', Centre: 'good' },
  },
  {
    roomEn: 'Store Room',
    roomHi: 'भंडार कक्ष',
    bestZones: 'SW (Best), S, W & NW (Good)',
    remedyTipEn: 'Store heavy grains and trunks in SW/S/W; keep NE and Brahmasthan light and open.',
    remedyTipHi: 'भारी अनाज व बक्से SW/S/W में रखें; NE और ब्रह्मस्थान हल्का व खुला रखें।',
    verdicts: { N: 'avoid', NE: 'avoid', E: 'avoid', SE: 'okay', S: 'good', SW: 'best', W: 'good', NW: 'good', Centre: 'avoid' },
  },
  {
    roomEn: 'Dining Room',
    roomHi: 'भोजन कक्ष',
    bestZones: 'W (Best), N, E & NW (Good)',
    remedyTipEn: 'Use a square or rectangular table; avoid eating facing South.',
    remedyTipHi: 'चौकोर या आयताकार मेज़ का उपयोग करें; दक्षिण मुख होकर भोजन न करें।',
    verdicts: { N: 'good', NE: 'avoid', E: 'good', SE: 'okay', S: 'okay', SW: 'avoid', W: 'best', NW: 'good', Centre: 'okay' },
  },
  {
    roomEn: 'Study / Reading Room',
    roomHi: 'अध्ययन कक्ष',
    bestZones: 'ENE / N / NE (Best), W & E (Good)',
    remedyTipEn: 'Face East or North while studying; keep books in SW/W and study table clutter-free with bright warm light.',
    remedyTipHi: 'पढ़ते समय पूर्व या उत्तर की ओर मुख रखें; पुस्तकें SW/W में और मेज़ स्वच्छ रखें।',
    verdicts: { N: 'best', NE: 'best', E: 'good', SE: 'avoid', S: 'okay', SW: 'okay', W: 'good', NW: 'okay', Centre: 'okay' },
  },
  {
    roomEn: 'Septic Tank',
    roomHi: 'सेप्टिक टैंक',
    bestZones: 'NW (Best — WNW/NNW), W & N (Okay)',
    remedyTipEn: 'Never build a septic tank in NE (Ishanya), SE (Agni), SW, or Brahmasthan; keep outlet toward North or West.',
    remedyTipHi: 'ईशान (NE), आग्नेय (SE), नैऋत्य (SW) या ब्रह्मस्थान में सेप्टिक टैंक कभी न बनाएं; निकास उत्तर/पश्चिम रखें।',
    verdicts: { N: 'okay', NE: 'avoid', E: 'avoid', SE: 'avoid', S: 'okay', SW: 'avoid', W: 'good', NW: 'best', Centre: 'avoid' },
  },
  {
    roomEn: 'Overhead Water Tank',
    roomHi: 'छत की पानी की टंकी',
    bestZones: 'SW (Best), W & S (Good)',
    remedyTipEn: 'Place heavy overhead tank on SW/W terrace; never over NE, North, or center (Brahmasthan). Use dark/earthy tank color in SW.',
    remedyTipHi: 'भारी टंकी SW या पश्चिम छत पर रखें; NE, उत्तर या ब्रह्मस्थान पर न रखें।',
    verdicts: { N: 'avoid', NE: 'avoid', E: 'avoid', SE: 'okay', S: 'good', SW: 'best', W: 'good', NW: 'okay', Centre: 'avoid' },
  },
  {
    roomEn: 'Underground Water / Borewell',
    roomHi: 'भूमिगत जल / बोरवेल',
    bestZones: 'NE (Best), N & E (Good)',
    remedyTipEn: 'Ideal in NE (Ishanya), North, or East. Avoid boring or sump in SW, S, SE, or Brahmasthan.',
    remedyTipHi: 'ईशान (NE), उत्तर या पूर्व में शुभ। दक्षिण-पश्चिम (SW), दक्षिण, SE या केंद्र में बोरवेल न कराएं।',
    verdicts: { N: 'good', NE: 'best', E: 'good', SE: 'avoid', S: 'avoid', SW: 'avoid', W: 'okay', NW: 'okay', Centre: 'avoid' },
  },
  {
    roomEn: 'Car Parking / Garage',
    roomHi: 'कार पार्किंग / गैरेज',
    bestZones: 'NW (Best), N & E (Good)',
    remedyTipEn: 'Park vehicles facing North or East in NW/SE porch; keep NE light and avoid blocking the main entrance.',
    remedyTipHi: 'वाहन उत्तर या पूर्व मुखी करके NW या SE में पार्क करें; ईशान कोण व मुख्य द्वार अवरुद्ध न करें।',
    verdicts: { N: 'good', NE: 'avoid', E: 'good', SE: 'good', S: 'okay', SW: 'avoid', W: 'okay', NW: 'best', Centre: 'avoid' },
  },
  {
    roomEn: 'Wall Clock & Garden',
    roomHi: 'दीवार घड़ी व बगीचा',
    bestZones: 'N, NE & E (Best)',
    remedyTipEn: 'Mount working wall clocks on North or East walls (never South wall). Keep Tulsi, Money Plant & small lawn in N/NE/E.',
    remedyTipHi: 'चलती घड़ी उत्तर या पूर्व दीवार पर लगाएं (दक्षिण दीवार पर नहीं)। तुलसी व बगीचा N/NE/E में रखें।',
    verdicts: { N: 'best', NE: 'best', E: 'best', SE: 'okay', S: 'avoid', SW: 'avoid', W: 'okay', NW: 'good', Centre: 'okay' },
  },
];

export interface HouseFacingGuide {
  id: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  nameEn: string;
  sanskrit: string;
  degreeRange: string;
  verdict: 'Best' | 'Good' | 'Okay' | 'Needs Care';
  doorNoteEn: string;
  doorNoteHi: string;
}

export const HOUSE_FACING_GUIDES: ReadonlyArray<HouseFacingGuide> = [
  { id: 'N', nameEn: 'North Facing', sanskrit: 'Uttara', degreeRange: '337.5° – 22.5°', verdict: 'Good', doorNoteEn: 'Kubera direction: best door in the middle-right (N3–N4) of North wall.', doorNoteHi: 'कुबेर दिशा: उत्तर दीवार के मध्य-दाहिने (N3–N4) में मुख्य द्वार उत्तम।' },
  { id: 'NE', nameEn: 'North-East Facing', sanskrit: 'Ishanya', degreeRange: '22.5° – 67.5°', verdict: 'Best', doorNoteEn: 'Most auspicious diagonal facing: keep NE lowest, open, and uncut.', doorNoteHi: 'सर्वोत्तम दिशा: ईशान कोण सबसे नीचा, खुला व अखंडित रखें।' },
  { id: 'E', nameEn: 'East Facing', sanskrit: 'Purva', degreeRange: '67.5° – 112.5°', verdict: 'Good', doorNoteEn: 'Morning sun & Indra: best door just north of middle (E3–E4) on East wall.', doorNoteHi: 'प्रातः सूर्य व इंद्र: पूर्व दीवार के मध्य से थोड़ा उत्तर (E3–E4) में द्वार शुभ।' },
  { id: 'SE', nameEn: 'South-East Facing', sanskrit: 'Agneya', degreeRange: '112.5° – 157.5°', verdict: 'Okay', doorNoteEn: 'Fire corner at entrance: place kitchen in SE, keep threshold clean & bright.', doorNoteHi: 'अग्नि कोण द्वार: रसोई SE में रखें, दहलीज़ स्वच्छ व प्रकाशित रखें।' },
  { id: 'S', nameEn: 'South Facing', sanskrit: 'Dakshina', degreeRange: '157.5° – 202.5°', verdict: 'Okay', doorNoteEn: 'Works well when door is in S3–S4 (middle-east of South wall) and SW is heavy.', doorNoteHi: 'दक्षिण दीवार के S3–S4 पद में द्वार और SW भारी रखने पर शुभ फलदायी।' },
  { id: 'SW', nameEn: 'South-West Facing', sanskrit: 'Nairutya', degreeRange: '202.5° – 247.5°', verdict: 'Needs Care', doorNoteEn: 'Requires careful balance: heavy SW walls, warm threshold light & brass remedies.', doorNoteHi: 'विशेष सावधानी: SW दीवार भारी रखें, मुख्य द्वार पर उजाला व पीतल उपाय करें।' },
  { id: 'W', nameEn: 'West Facing', sanskrit: 'Paschima', degreeRange: '247.5° – 292.5°', verdict: 'Good', doorNoteEn: 'Varuna gains: suits business & professionals with door in middle W3–W4.', doorNoteHi: 'वरुण लाभ: पश्चिम दीवार के मध्य (W3–W4) में द्वार व्यापार व प्रगति हेतु उत्तम।' },
  { id: 'NW', nameEn: 'North-West Facing', sanskrit: 'Vayavya', degreeRange: '292.5° – 337.5°', verdict: 'Okay', doorNoteEn: 'Vayu movement: favorable for trade, rentals, and dynamic careers.', doorNoteHi: 'वायव्य गति: व्यापार, किराए व गतिशील करियर हेतु अनुकूल।' },
];

export function evaluateHouseFacing(rawDegrees: number): {
  normalizedDeg: number;
  facing: HouseFacingGuide;
  subZone16: VastuZoneSpec;
} {
  const normalizedDeg = ((Number.isFinite(rawDegrees) ? rawDegrees : 0) % 360 + 360) % 360;
  const idx8 = Math.floor(((normalizedDeg + 22.5) % 360) / 45);
  const idx16 = Math.floor(((normalizedDeg + 11.25) % 360) / 22.5);
  return {
    normalizedDeg: Math.round(normalizedDeg * 10) / 10,
    facing: HOUSE_FACING_GUIDES[idx8] ?? HOUSE_FACING_GUIDES[0],
    subZone16: VASTU_16_ZONES[idx16] ?? VASTU_16_ZONES[0],
  };
}

export interface AyadiShadVargaResult {
  areaSqFt: number;
  aya: number;
  vyaya: number;
  yoni: number;
  yoniName: string;
  vara: number;
  nakshatraIndex: number;
  tithi: number;
  isAuspicious: boolean;
  summaryEn: string;
  summaryHi: string;
}

const AYADI_YONI_NAMES = [
  'Dhwaja (East · Auspicious)',
  'Dhooma (SE · Smoke/Avoid)',
  'Simha (North · Auspicious)',
  'Shwana (SW · Dog/Avoid)',
  'Vrisha (West · Auspicious)',
  'Khara (NW · Donkey/Avoid)',
  'Gaja (South · Auspicious)',
  'Kaka (NE · Crow/Avoid)',
];

/**
 * Classical Ayadi Shad-Varga calculation taught in Bhavan Bhaskar & Vastu Chintamani.
 * Evaluates architectural harmony from area (Length × Width):
 *   Aya = (Area × 9) mod 8, Vyaya = (Area × 8) mod 12,
 *   Yoni = (Area × 3) mod 8, Vara = (Area × 9) mod 7,
 *   Nakshatra = (Area × 8) mod 27, Tithi = (Area × 9) mod 30.
 */
export function computeAyadiShadVarga(lengthFt: number, widthFt: number): AyadiShadVargaResult {
  const safeL = Math.max(1, Math.round(Number.isFinite(lengthFt) ? lengthFt : 30));
  const safeW = Math.max(1, Math.round(Number.isFinite(widthFt) ? widthFt : 40));
  const areaSqFt = safeL * safeW;
  const modPos = (val: number, m: number) => {
    const r = val % m;
    return r === 0 ? m : r;
  };
  const aya = modPos(areaSqFt * 9, 8);
  const vyaya = modPos(areaSqFt * 8, 12);
  const yoni = modPos(areaSqFt * 3, 8);
  const vara = modPos(areaSqFt * 9, 7);
  const nakshatraIndex = modPos(areaSqFt * 8, 27);
  const tithi = modPos(areaSqFt * 9, 30);
  const isOddYoni = yoni % 2 === 1;
  const isAuspicious = aya > vyaya && isOddYoni;
  const yoniName = AYADI_YONI_NAMES[yoni - 1] ?? AYADI_YONI_NAMES[0];

  return {
    areaSqFt,
    aya,
    vyaya,
    yoni,
    yoniName,
    vara,
    nakshatraIndex,
    tithi,
    isAuspicious,
    summaryEn: isAuspicious
      ? `Auspicious Ayadi proportion (Aya ${aya} > Vyaya ${vyaya}, ${yoniName}): supports prosperity & stability.`
      : `Needs dimensional adjustment (Aya ${aya} vs Vyaya ${vyaya}, ${yoniName}): aim for Aya > Vyaya and an odd Yoni (1, 3, 5, 7).`,
    summaryHi: isAuspicious
      ? `शुभ आयादि अनुपात (आय ${aya} > व्यय ${vyaya}, ${yoniName}): समृद्धि व स्थिरता दायक।`
      : `आयादि समायोजन अपेक्षित (आय ${aya} बनाम व्यय ${vyaya}, ${yoniName}): आय > व्यय एवं विषम योनि (1, 3, 5, 7) शुभ मानी जाती है।`,
  };
}

export type SoilColorType = 'white_sandy' | 'red_loam' | 'yellow_clay' | 'black_stony';
export type PlotSlopeType = 'ne_n_e' | 'flat' | 'sw_s_w';
export type PlotShapeType = 'square_rect' | 'goumukhi' | 'simhamukhi' | 'irregular_cut';
export type ShalyaStatus = 'clean_firm' | 'damp_hollow_bones';

export interface BhumiParikshaInput {
  soilColor: SoilColorType;
  slope: PlotSlopeType;
  shape: PlotShapeType;
  shalya: ShalyaStatus;
  usage: 'residential' | 'commercial';
}

export interface BhumiParikshaResult {
  score: number;
  verdictEn: string;
  verdictHi: string;
  predictionsEn: string[];
  predictionsHi: string[];
  remediesEn: string[];
  remediesHi: string[];
}

export function evaluateBhumiPariksha(input: BhumiParikshaInput): BhumiParikshaResult {
  let score = 60;
  const predictionsEn: string[] = [];
  const predictionsHi: string[] = [];
  const remediesEn: string[] = [];
  const remediesHi: string[] = [];

  if (input.soilColor === 'white_sandy') {
    score += 12;
    predictionsEn.push('White/sandy soil (Brahmana Bhumi): supports wisdom, peace, and steady spiritual & academic growth.');
    predictionsHi.push('श्वेत/बलुई मिट्टी (ब्राह्मण भूमि): ज्ञान, शांति और स्थिर प्रगति दायक।');
  } else if (input.soilColor === 'red_loam') {
    score += 10;
    predictionsEn.push('Red soil (Kshatriya Bhumi): bestows authority, courage, leadership, and administrative success.');
    predictionsHi.push('लाल मिट्टी (क्षत्रिय भूमि): साहस, नेतृत्व व प्रशासनिक सफलता प्रदान करती है।');
  } else if (input.soilColor === 'yellow_clay') {
    score += 10;
    predictionsEn.push('Yellow soil (Vaishya Bhumi): favors trade, commerce, wealth accumulation, and prosperity.');
    predictionsHi.push('पीली मिट्टी (वैश्य भूमि): व्यापार, धन संचय और समृद्धि के लिए उत्तम।');
  } else {
    score -= 12;
    predictionsEn.push('Black/stony soil: may cause delays, heaviness, or dampness unless purified before foundation.');
    predictionsHi.push('काली/पथरीली मिट्टी: नींव से पूर्व भूमि शुद्धि न करने पर कार्यों में विलंब व भारीपन ला सकती है।');
    remediesEn.push('Perform Bhumi Shodhana with Panchagavya and replace top 2–3 ft with clean yellow/sandy earth.');
    remediesHi.push('पंचगव्य से भूमि शोधन करें और ऊपरी 2–3 फीट मिट्टी शुद्ध पीली/बलुई मिट्टी से बदलें।');
  }

  if (input.slope === 'ne_n_e') {
    score += 15;
    predictionsEn.push('North/East/NE slope (Gaja-Prishtha / Auspicious Plava): attracts continuous wealth flow, vitality, and family harmony.');
    predictionsHi.push('उत्तर/पूर्व/ईशान ढलान: निरंतर धन प्रवाह, स्वास्थ्य और पारिवारिक सुख देता है।');
  } else if (input.slope === 'flat') {
    score += 5;
    predictionsEn.push('Level plot: balanced and neutral; ensure rainwater drains toward North or East.');
    predictionsHi.push('समतल भूखंड: संतुलित; वर्षा जल की निकासी उत्तर या पूर्व की ओर रखें।');
  } else {
    score -= 18;
    predictionsEn.push('South/West/SW slope: classical texts warn of wealth outflow and restlessness if unaddressed.');
    predictionsHi.push('दक्षिण/पश्चिम/नैऋत्य ढलान: बिना समतलीकरण के धन क्षय और अस्थिरता का कारण बन सकता है।');
    remediesEn.push('Raise plinth height in SW/South and grade drainage strictly toward North or East.');
    remediesHi.push('SW/दक्षिण में कुर्सी (प्लिंथ) ऊँची करें और जल निकासी उत्तर/पूर्व की ओर मोड़ें।');
  }

  if (input.shape === 'square_rect') {
    score += 10;
    predictionsEn.push('Square/Rectangular plot (1:1 to 1:2 ratio): ideal stability, balanced 5 elements, and all-round prosperity.');
    predictionsHi.push('वर्गाकार/आयताकार भूखंड (1:1 से 1:2): पंचमहाभूत संतुलन व सर्वांगीण समृद्धि देता है।');
  } else if (input.shape === 'goumukhi') {
    if (input.usage === 'residential') {
      score += 8;
      predictionsEn.push('Gou-mukhi plot (narrow front, wider rear): highly auspicious for residential peace, family growth, and savings.');
      predictionsHi.push('गौमुखी भूखंड (आगे संकरा, पीछे चौड़ा): आवासीय शांति, संतान व बचत के लिए अत्यंत शुभ।');
    } else {
      score -= 5;
      predictionsEn.push('Gou-mukhi plot for commercial use: slower customer footfall; better suited to residence.');
      predictionsHi.push('व्यावसायिक उपयोग में गौमुखी भूखंड: ग्राहक प्रवाह धीमा रहता है; आवास हेतु श्रेष्ठ।');
    }
  } else if (input.shape === 'simhamukhi') {
    if (input.usage === 'commercial') {
      score += 10;
      predictionsEn.push('Simha-mukhi plot (wide front, narrow rear): very auspicious for shops, offices, showrooms, and authority.');
      predictionsHi.push('सिंहमुखी भूखंड (आगे चौड़ा, पीछे संकरा): दुकान, ऑफिस व शोरूम के लिए अत्यंत शुभ।');
    } else {
      score -= 8;
      predictionsEn.push('Simha-mukhi plot for residence: creates excess outward energy; square off the living zone with compound walls.');
      predictionsHi.push('आवास में सिंहमुखी भूखंड: अतिरिक्त बाह्य ऊर्जा; चारदीवारी से आवासीय भाग वर्गाकार करें।');
      remediesEn.push('Use internal fencing/garden to carve a clean square/rectangle around the built house.');
      remediesHi.push('मुख्य भवन के चारों ओर वर्गाकार/आयताकार आंतरिक सीमा बनाएं।');
    }
  } else {
    score -= 16;
    predictionsEn.push('Irregular / Cut-corner / Triangular plot: disturbs Vastu Purusha limbs and creates directional stress.');
    predictionsHi.push('त्रिकोणीय या कटे हुए कोने वाला भूखंड: वास्तु पुरुष के अंगों में असंतुलन पैदा करता है।');
    remediesEn.push('Correct missing corners with copper/brass pyramids, mirror boundary alignment, and Navaratna foundation.');
    remediesHi.push('कटे कोने में तांबे/पीतल के पिरामिड और वर्गाकार चारदीवारी से संतुलन करें।');
  }

  if (input.shalya === 'clean_firm') {
    score += 5;
    predictionsEn.push('Firm, sweet-smelling earth free of bones/charcoal: no Shalya Dosha detected.');
    predictionsHi.push('दृढ़ व गंध-रहित शुद्ध भूमि: कोई शल्य दोष नहीं।');
  } else {
    score -= 15;
    predictionsEn.push('Hollow sound / foul odor / buried bones or charcoal: indicates Shalya Dosha requiring purification.');
    predictionsHi.push('खोखली ध्वनि / दुर्गंध / हड्डी या कोयला मिलना: शल्य दोष का संकेत।');
    remediesEn.push('Perform Shalya Shodhana (excavate debris up to 1 purusha depth), sprinkle Panchagavya, and conduct Vastu Shanti.');
    remediesHi.push('शल्य शोधन (दूषित अवशेष निकालकर शुद्ध मिट्टी भरें), पंचगव्य छिड़काव व वास्तु शांति कराएं।');
  }

  score = Math.max(15, Math.min(100, score));
  const verdictEn = score >= 80 ? 'Highly Auspicious Bhumi' : score >= 55 ? 'Moderate — Minor Corrections' : 'Bhumi Shodhana Required';
  const verdictHi = score >= 80 ? 'अत्यंत शुभ भूमि' : score >= 55 ? 'मध्यम — सामान्य सुधार योग्य' : 'भूमि शोधन व वास्तु शांति आवश्यक';

  return { score, verdictEn, verdictHi, predictionsEn, predictionsHi, remediesEn, remediesHi };
}

export type DwaraVedhaType = 'none' | 'vriksha' | 'stambha' | 'kupa' | 'mandir' | 'veethi_shoola' | 'corner';

export interface DwaraVedhaResult {
  hasDosha: boolean;
  predictionEn: string;
  predictionHi: string;
  exceptionEn: string;
  exceptionHi: string;
  remedyEn: string;
  remedyHi: string;
}

export function evaluateDwaraVedha(
  vedhaType: DwaraVedhaType,
  facingZone: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW',
): DwaraVedhaResult {
  switch (vedhaType) {
    case 'none':
      return {
        hasDosha: false,
        predictionEn: 'Clear main entrance with unobstructed Prana flow: supports vitality, social goodwill, and prosperity.',
        predictionHi: 'बाधा-रहित मुख्य द्वार: उत्तम प्राण ऊर्जा, स्वास्थ्य व समृद्धि दायक।',
        exceptionEn: 'Ensure threshold stays well-lit and free of shoe racks or dustbins.',
        exceptionHi: 'दहलीज़ पर पर्याप्त प्रकाश व स्वच्छता बनाए रखें।',
        remedyEn: 'No Vedha remedy needed; place auspicious Swastika or Toran on door.',
        remedyHi: 'कोई वेध दोष नहीं; मुख्य द्वार पर शुभ स्वास्तिक या तोरण लगाएं।',
      };
    case 'vriksha':
      return {
        hasDosha: true,
        predictionEn: 'Vriksha Vedha (tree directly blocking main door): may obstruct career growth, children’s progress, and sunlight.',
        predictionHi: 'वृक्ष वेध (द्वार के ठीक सामने बड़ा वृक्ष): प्रगति, संतान सुख व सूर्य प्रकाश में अवरोध लाता है।',
        exceptionEn: 'No Vedha applies if the tree stands farther than twice the height of the house, or is separated by a public road.',
        exceptionHi: 'यदि वृक्ष भवन की ऊँचाई से दोगुनी दूरी के बाहर हो या बीच में सड़क हो, तो वेध मान्य नहीं होता।',
        remedyEn: 'Trim overhanging branches, keep Tulsi/Ashoka on sides, and place a brass Swastika & bright warm lamp above the door.',
        remedyHi: 'झुकी शाखाएं छांटें, किनारे तुलसी/अशोक रखें और द्वार के ऊपर पीतल स्वास्तिक व उजाला रखें।',
      };
    case 'stambha':
      return {
        hasDosha: true,
        predictionEn: 'Stambha Vedha (electric pole/pillar facing door): creates mental stress, disputes, and financial friction.',
        predictionHi: 'स्तंभ वेध (द्वार के सामने खंभा/पिलर): मानसिक तनाव, विवाद और आर्थिक अड़चनें देता है।',
        exceptionEn: 'Exempt if distance exceeds 2× building height or lies outside the central door width.',
        exceptionHi: 'भवन की दोगुनी ऊँचाई से दूर होने या द्वार चौड़ाई के बाहर होने पर दोष समाप्त हो जाता है।',
        remedyEn: 'Place a convex/octagonal mirror or Panchadhatu Vedha-Nivaran Yantra above the door frame.',
        remedyHi: 'द्वार के ऊपर उत्तल दर्पण या पंचधातु वेध-निवारण यन्त्र स्थापित करें।',
      };
    case 'kupa':
      return {
        hasDosha: true,
        predictionEn: 'Kupa / Jalashaya Vedha (open pit, well, or drain facing door): causes wealth leakage and chronic health fatigue.',
        predictionHi: 'कूप/गड्ढा वेध (द्वार के सामने कुआँ, नाला या गड्ढा): धन क्षय व स्वास्थ्य थकान देता है।',
        exceptionEn: 'Covered underground water storage in NE with a clean slab reduces Vedha significantly.',
        exceptionHi: 'ईशान (NE) में ढका हुआ स्वच्छ जल टैंक होने पर वेध प्रभाव कम हो जाता है।',
        remedyEn: 'Cover open drains/pits completely, place a copper strip across the threshold, and keep threshold elevated.',
        remedyHi: 'खुले नाले/गड्ढे को ढकें, दहलीज़ पर तांबे की पट्टी लगाएं और दहलीज़ ऊँची रखें।',
      };
    case 'mandir':
      return {
        hasDosha: true,
        predictionEn: 'Mandir / Chhaya Vedha (temple shadow or direct shrine gate facing house): can create intense ascetic/detached energy for householders.',
        predictionHi: 'मंदिर/छाया वेध (मंदिर का ठीक सामने द्वार या छाया): गृहस्थ जीवन में वैराग्य या अस्थिरता दे सकता है।',
        exceptionEn: 'No Vedha if a public street separates the house and temple or shadow falls between 10 AM and 3 PM outside.',
        exceptionHi: 'बीच में सार्वजनिक मार्ग होने पर मंदिर वेध मान्य नहीं होता।',
        remedyEn: 'Shift the entrance slightly off-axis from the temple gate and install a Vastu Dosh Nivaran Yantra inside.',
        remedyHi: 'द्वार की सीध मंदिर द्वार से थोड़ी हटाएं और भीतर वास्तु दोष निवारण यन्त्र लगाएं।',
      };
    case 'veethi_shoola': {
      const auspiciousFacing = facingZone === 'N' || facingZone === 'NE' || facingZone === 'E';
      return {
        hasDosha: !auspiciousFacing,
        predictionEn: auspiciousFacing
          ? `Veethi Shoola on ${facingZone} entrance: N/NE/E frontal road thrust is classically auspicious and brings fame & brisk prosperity.`
          : `Veethi Shoola (T-junction road hitting ${facingZone} door): brings sudden disturbances, accidents, or financial volatility.`,
        predictionHi: auspiciousFacing
          ? `${facingZone} द्वार पर वीथि शूल: उत्तर/ईशान/पूर्व दिशा में यह राजयोग, यश और तीव्र उन्नति देता है।`
          : `${facingZone} द्वार पर वीथि शूल (सीधी सड़क का प्रहार): आकस्मिक बाधा, दुर्घटना या धन अस्थिरता लाता है।`,
        exceptionEn: 'North-NE, East-NE, and North-NW road thrusts are beneficial; South, SW, and SE T-junctions require strong shielding.',
        exceptionHi: 'N-NE, E-NE और N-NW मार्ग प्रहार शुभ हैं; S, SW व SE मार्ग प्रहार में सुरक्षा आवश्यक है।',
        remedyEn: auspiciousFacing
          ? 'Keep boundary clean and main gate well-proportioned to harness positive Prana.'
          : 'Build a solid compound wall/hedge in front of the T-junction, shift gate away from road axis, and install convex mirror + brass pyramid.',
        remedyHi: auspiciousFacing
          ? 'मुख्य द्वार स्वच्छ व संतुलित रखें।'
          : 'सड़क की सीध में ठोस दीवार/बगीचा बनाएं, गेट को थोड़ा खिसकाएं और उत्तल दर्पण व पीतल पिरामिड लगाएं।',
      };
    }
    case 'corner':
      return {
        hasDosha: true,
        predictionEn: 'Kona / Corner Vedha (sharp corner of neighboring structure pointing at entrance): generates sharp Chi/Prana friction.',
        predictionHi: 'कोण वेध (पड़ोसी भवन का तीखा कोना द्वार पर पड़ना): ऊर्जा घर्षण व तनाव उत्पन्न करता है।',
        exceptionEn: 'Softened if lush evergreen plants or a solid boundary screen sit between the corner and door.',
        exceptionHi: 'बीच में घने पौधे या ठोस दीवार होने पर कोण वेध शांत हो जाता है।',
        remedyEn: 'Place tall potted Ashoka/Bamboo plants to deflect the sharp angle and hang a brass wind-chime or Swastika.',
        remedyHi: 'तीखे कोण को रोकने के लिए अशोक/बाँस के पौधे रखें और पीतल का स्वास्तिक लगाएं।',
      };
  }
}

export interface VastuMuhurtaKhatResult {
  monthVerdictEn: string;
  monthVerdictHi: string;
  weekdayVerdictEn: string;
  weekdayVerdictHi: string;
  khatVerdictEn: string;
  khatVerdictHi: string;
  auspiciousNakshatras: string;
}

export const VASTU_MUHURTA_MONTHS: ReadonlyArray<{ id: string; labelEn: string; auspicious: boolean; noteEn: string; noteHi: string }> = [
  { id: 'vaishakha', labelEn: 'Vaishakha (Apr–May)', auspicious: true, noteEn: 'Auspicious: brings wealth, grains, and family happiness.', noteHi: 'शुभ: धन, धान्य और पारिवारिक सुख देता है।' },
  { id: 'shravana', labelEn: 'Shravana (Jul–Aug)', auspicious: true, noteEn: 'Auspicious for Griha-Arambh: brings abundance and progeny.', noteHi: 'शुभ (गृहारंभ): समृद्धि और संतान सुख दायक।' },
  { id: 'margashirsha', labelEn: 'Margashirsha (Nov–Dec)', auspicious: true, noteEn: 'Highly auspicious: brings steady income and harmony.', noteHi: 'अत्यंत शुभ: स्थिर आय और सौहार्द देता है।' },
  { id: 'magha', labelEn: 'Magha (Jan–Feb)', auspicious: true, noteEn: 'Auspicious: brings fame, gains, and long-lasting residence.', noteHi: 'शुभ: यश, लाभ और दीर्घकालिक निवास देता है।' },
  { id: 'phalguna', labelEn: 'Phalguna (Feb–Mar)', auspicious: true, noteEn: 'Very auspicious: brings joy, festivities, and gold/prosperity.', noteHi: 'अत्यंत शुभ: हर्ष, उत्सव और समृद्धि देता है।' },
  { id: 'jyeshtha', labelEn: 'Jyeshtha (May–Jun)', auspicious: true, noteEn: 'Good for Griha-Pravesh in Vastu Chintamani (avoid extreme heat stress).', noteHi: 'गृहप्रवेश हेतु शुभ (वास्तु चिन्तामणि अनुसार)।' },
  { id: 'ashadha_pausha_chaitra', labelEn: 'Chaitra / Ashadha / Bhadrapada / Pausha', auspicious: false, noteEn: 'Generally avoided for new Griha-Arambh/Pravesh unless urgent with special Muhurta.', noteHi: 'नए गृहारंभ/प्रवेश हेतु सामान्यतः वर्जित (विशेष मुहूर्त के बिना टालें)।' },
];

export const VASTU_MUHURTA_WEEKDAYS: ReadonlyArray<{ id: string; labelEn: string; auspicious: boolean; noteEn: string; noteHi: string }> = [
  { id: 'mon_wed_thu_fri', labelEn: 'Monday / Wednesday / Thursday / Friday', auspicious: true, noteEn: 'Best Shubha-Vara days for Griha-Arambh & Griha-Pravesh.', noteHi: 'गृहारंभ व गृहप्रवेश के लिए सर्वोत्तम शुभ वार।' },
  { id: 'saturday', labelEn: 'Saturday', auspicious: true, noteEn: 'Good for permanent home stability & factory/iron machinery setup (avoid if thief-yoga).', noteHi: 'स्थायी निवास व कारखाने की स्थापना हेतु उत्तम।' },
  { id: 'sun_tue', labelEn: 'Sunday / Tuesday', auspicious: false, noteEn: 'Avoid for Griha-Pravesh (fire/agni risk); Tuesday is acceptable only for land leveling.', noteHi: 'गृहप्रवेश हेतु वर्जित (अग्नि भय); मंगलवार केवल भूमि समतलीकरण हेतु मान्य।' },
];

export function evaluateVastuMuhurtaAndKhat(
  monthId: string,
  weekdayId: string,
  sleepHeadDir: 'S' | 'E' | 'W' | 'N',
): VastuMuhurtaKhatResult {
  const m = VASTU_MUHURTA_MONTHS.find((x) => x.id === monthId) ?? VASTU_MUHURTA_MONTHS[0];
  const w = VASTU_MUHURTA_WEEKDAYS.find((x) => x.id === weekdayId) ?? VASTU_MUHURTA_WEEKDAYS[0];
  const khatMap: Record<'S' | 'E' | 'W' | 'N', { en: string; hi: string }> = {
    S: { en: 'Head South (Feet North): Best in Khat-Chakra — deep restful sleep, longevity, and wealth retention.', hi: 'दक्षिण सिर (उत्तर पैर): खाट-चक्र में सर्वोत्तम — गहरी नींद, दीर्घायु व धन स्थिरता।' },
    E: { en: 'Head East (Feet West): Ideal for students, researchers & vitality — sharpens memory and clarity.', hi: 'पूर्व सिर (पश्चिम पैर): विद्यार्थियों व शोधकर्ताओं हेतु श्रेष्ठ — स्मरण शक्ति व ऊर्जा बढ़ाता है।' },
    W: { en: 'Head West (Feet East): Acceptable for guests/travelers — drives ambition and movement.', hi: 'पश्चिम सिर (पूर्व पैर): अतिथि/यात्रा हेतु मध्यम — महत्वाकांक्षा व गति देता है।' },
    N: { en: 'Head North (Feet South): Avoid in Khat-Chakra — magnetic polarity conflict causes restless sleep and fatigue.', hi: 'उत्तर सिर (दक्षिण पैर): वर्जित — चुंबकीय विपरीतता से अनिद्रा व थकान होती है।' },
  };
  return {
    monthVerdictEn: m.noteEn,
    monthVerdictHi: m.noteHi,
    weekdayVerdictEn: w.noteEn,
    weekdayVerdictHi: w.noteHi,
    khatVerdictEn: khatMap[sleepHeadDir].en,
    khatVerdictHi: khatMap[sleepHeadDir].hi,
    auspiciousNakshatras: 'Rohini, Mrigashira, Pushya, Uttara Phalguni, Chitra, Anuradha, Uttara Ashadha, Uttara Bhadrapada, Revati',
  };
}

export interface RashiVastuAlignment {
  rashiName: string;
  tattva: 'Fire' | 'Earth' | 'Air' | 'Water';
  bestFacingsEn: string;
  luckyColorsEn: string;
  remediesEn: string;
  remediesHi: string;
}

export function evaluateRashiVastuAlignment(signIndex: number): RashiVastuAlignment {
  const safeIdx = ((Math.floor(signIndex) % 12) + 12) % 12;
  const rashiName = SIGNS[safeIdx]?.name ?? 'Mesha';
  const mod4 = safeIdx % 4;
  if (mod4 === 0) {
    return {
      rashiName,
      tattva: 'Fire',
      bestFacingsEn: 'East (Purva) & South-East (Agneya) — also NE',
      luckyColorsEn: 'Cream, Soft Saffron, Light Coral, Off-White',
      remediesEn: 'Place 7 Running Horses or Sunrise painting on South/East wall (horses facing inward); avoid overhead beams over bed/desk.',
      remediesHi: 'दक्षिण या पूर्व दीवार पर भीतर दौड़ते 7 घोड़ों या सूर्योदय का चित्र लगाएं; बिस्तर/मेज़ के ठीक ऊपर बीम से बचें।',
    };
  }
  if (mod4 === 1) {
    return {
      rashiName,
      tattva: 'Earth',
      bestFacingsEn: 'South (Dakshina) & West (Paschima) — also NE',
      luckyColorsEn: 'Earthy Beige, Light Yellow, Mint Green, Cream',
      remediesEn: 'Keep SW heavy with safe/wardrobe; never place mirrors directly opposite the bed or main entrance.',
      remediesHi: 'नैऋत्य (SW) में भारी अलमारी/तिजोरी रखें; बिस्तर या मुख्य द्वार के ठीक सामने दर्पण न लगाएं।',
    };
  }
  if (mod4 === 2) {
    return {
      rashiName,
      tattva: 'Air',
      bestFacingsEn: 'West (Paschima) & North (Uttara)',
      luckyColorsEn: 'Mint Green, Sky Blue, White, Pastel Yellow',
      remediesEn: 'Keep NW airy & well-ventilated; place a working wall clock on North or East wall and sea-salt bowl in bathroom.',
      remediesHi: 'वायव्य (NW) में अच्छा वेंटिलेशन रखें; उत्तर/पूर्व दीवार पर घड़ी और स्नानघर में समुद्री नमक की कटोरी रखें।',
    };
  }
  return {
    rashiName,
    tattva: 'Water',
    bestFacingsEn: 'North (Uttara) & North-East (Ishanya)',
    luckyColorsEn: 'Pure White, Pearl Cream, Light Blue, Pale Yellow',
    remediesEn: 'Keep NE spotless with a small water bowl/Tulsi; avoid sharing a wall between Pooja room and toilet (use brass/wooden partition if shared).',
    remediesHi: 'ईशान (NE) अत्यंत स्वच्छ रखें और तुलसी/जल कलश रखें; पूजा कक्ष व शौचालय की साझा दीवार पर लकड़ी/पीतल का विभाजन लगाएं।',
  };
}

export interface HomeInteriorInput {
  staircase: 'clockwise_odd' | 'anticlockwise_even' | 'center_ne';
  mirror: 'north_east_wall' | 'opposite_bed' | 'opposite_door';
  kitchenStoveSink: 'separated' | 'adjacent_clash';
  beamOrSharedWall: 'none' | 'beam_over_bed_desk' | 'pooja_toilet_wall';
  brahmasthan: 'open_light' | 'heavy_clutter' | 'toilet_pillar';
  wallClock: 'north_east_working' | 'south_wall' | 'stopped_broken';
  threshold: 'clean_lit' | 'shoe_rack_dustbin' | 'creaking_damaged';
  cashSafe: 'sw_opens_north' | 'ne_or_se' | 'under_stairs';
}

export interface HomeInteriorItemResult {
  id: string;
  labelEn: string;
  labelHi: string;
  severity: 'auspicious' | 'watch' | 'dosha';
  predictionEn: string;
  predictionHi: string;
  remedyEn: string;
  remedyHi: string;
}

export interface HomeInteriorResult {
  score: number;
  grade: 'Harmonious' | 'Moderate — Needs Tweaks' | 'Critical Vastu Corrections';
  items: HomeInteriorItemResult[];
  findingsEn: string[];
  findingsHi: string[];
  remediesEn: string[];
  remediesHi: string[];
}

export function evaluateHomeInteriorVastu(input: Partial<HomeInteriorInput>): HomeInteriorResult {
  const full: HomeInteriorInput = {
    staircase: input.staircase ?? 'clockwise_odd',
    mirror: input.mirror ?? 'north_east_wall',
    kitchenStoveSink: input.kitchenStoveSink ?? 'separated',
    beamOrSharedWall: input.beamOrSharedWall ?? 'none',
    brahmasthan: input.brahmasthan ?? 'open_light',
    wallClock: input.wallClock ?? 'north_east_working',
    threshold: input.threshold ?? 'clean_lit',
    cashSafe: input.cashSafe ?? 'sw_opens_north',
  };

  let score = 100;
  const items: HomeInteriorItemResult[] = [];

  // 1. Staircase
  if (full.staircase === 'clockwise_odd') {
    items.push({
      id: 'staircase',
      labelEn: 'Staircase Ascent & Step Count',
      labelHi: 'सीढ़ियों की दिशा व संख्या',
      severity: 'auspicious',
      predictionEn: 'Clockwise ascent with odd steps supports steady career growth and financial stability.',
      predictionHi: 'दक्षिणावर्त व विषम सीढ़ियाँ करियर व आर्थिक उन्नति में सहायक हैं।',
      remedyEn: 'Keep steps well-lit and avoid storing clutter beneath the staircase.',
      remedyHi: 'सीढ़ियों पर पर्याप्त प्रकाश रखें और नीचे कबाड़ न जमा करें।',
    });
  } else if (full.staircase === 'anticlockwise_even') {
    score -= 12;
    items.push({
      id: 'staircase',
      labelEn: 'Staircase Ascent & Step Count',
      labelHi: 'सीढ़ियों की दिशा व संख्या',
      severity: 'watch',
      predictionEn: 'Counter-clockwise or even steps can cause recurring delays or effort-reward mismatch.',
      predictionHi: 'वामावर्त या सम संख्या सीढ़ियाँ कार्यों में विलंब लाती हैं।',
      remedyEn: 'Add one small step at the bottom/top to make the total odd and place a bright warm sconce at the landing.',
      remedyHi: 'नीचे/ऊपर एक छोटा पायदान जोड़कर संख्या विषम करें और लैंडिंग पर उजाला रखें।',
    });
  } else {
    score -= 20;
    items.push({
      id: 'staircase',
      labelEn: 'Staircase Ascent & Step Count',
      labelHi: 'सीढ़ियों की दिशा व संख्या',
      severity: 'dosha',
      predictionEn: 'Staircase in Center (Brahmasthan) or NE presses vital Prana, causing mental pressure and health fatigue.',
      predictionHi: 'केंद्र (ब्रह्मस्थान) या ईशान में सीढ़ियाँ मानसिक दबाव व स्वास्थ्य थकान देती हैं।',
      remedyEn: 'Paint stairs off-white/cream, install copper Vastu strips at base, and keep the area bright and clutter-free.',
      remedyHi: 'सीढ़ियों पर क्रीम रंग करें, नीचे तांबे की पट्टी लगाएं और स्थान स्वच्छ रखें।',
    });
  }

  // 2. Mirror
  if (full.mirror === 'north_east_wall') {
    items.push({
      id: 'mirror',
      labelEn: 'Mirror Placement',
      labelHi: 'दर्पण (शीशा) की दिशा',
      severity: 'auspicious',
      predictionEn: 'Mirror on North or East wall doubles incoming light and Kubera/Surya prosperity.',
      predictionHi: 'उत्तर या पूर्व दीवार पर दर्पण प्रकाश व समृद्धि को दोगुना करता है।',
      remedyEn: 'Keep mirror spotless and framed in light wood or metallic gold/silver.',
      remedyHi: 'दर्पण को स्वच्छ रखें और हल्के लकड़ी/सुनहरे फ्रेम में लगाएं।',
    });
  } else if (full.mirror === 'opposite_bed') {
    score -= 12;
    items.push({
      id: 'mirror',
      labelEn: 'Mirror Placement',
      labelHi: 'दर्पण (शीशा) की दिशा',
      severity: 'dosha',
      predictionEn: 'Mirror facing bed disturbs deep sleep, drains vitality, and creates marital friction.',
      predictionHi: 'बिस्तर के सामने दर्पण नींद में खलल, थकान और दांपत्य तनाव बढ़ाता है।',
      remedyEn: 'Cover the mirror with a soft cloth/curtain at night or relocate it to a side wall.',
      remedyHi: 'रात में दर्पण को कपड़े से ढक दें या बगल की दीवार पर लगाएं।',
    });
  } else {
    score -= 12;
    items.push({
      id: 'mirror',
      labelEn: 'Mirror Placement',
      labelHi: 'दर्पण (शीशा) की दिशा',
      severity: 'dosha',
      predictionEn: 'Mirror opposite main entrance reflects auspicious incoming Prana back outside.',
      predictionHi: 'मुख्य द्वार के ठीक सामने दर्पण आने वाली शुभ ऊर्जा को बाहर लौटा देता है।',
      remedyEn: 'Move the foyer mirror to a side wall perpendicular to the main door.',
      remedyHi: 'प्रवेश द्वार के सामने से दर्पण हटाकर बगल की दीवार पर लगाएं।',
    });
  }

  // 3. Kitchen Stove & Sink
  if (full.kitchenStoveSink === 'separated') {
    items.push({
      id: 'kitchen_fire_water',
      labelEn: 'Kitchen Stove & Sink Balance',
      labelHi: 'रसोई चूल्हा व सिंक संतुलन',
      severity: 'auspicious',
      predictionEn: 'Separated stove and sink preserve Agni–Jala harmony, good digestion, and family peace.',
      predictionHi: 'चूल्हा व सिंक अलग होने से अग्नि-जल संतुलन व पाचन स्वास्थ्य उत्तम रहता है।',
      remedyEn: 'Cook facing East and keep the SE corner tidy.',
      remedyHi: 'पूर्व मुख होकर भोजन बनाएं और आग्नेय कोण स्वच्छ रखें।',
    });
  } else {
    score -= 14;
    items.push({
      id: 'kitchen_fire_water',
      labelEn: 'Kitchen Stove & Sink Balance',
      labelHi: 'रसोई चूल्हा व सिंक संतुलन',
      severity: 'dosha',
      predictionEn: 'Stove & sink side-by-side creates Fire–Water clash: irritability, digestive issues, and unexpected expenses.',
      predictionHi: 'चूल्हा व सिंक पास-पास होने से अग्नि-जल टकराव, चिड़चिड़ापन व खर्च बढ़ता है।',
      remedyEn: 'Place a green/yellow marble strip or wooden partition between the stove and sink.',
      remedyHi: 'चूल्हे और सिंक के बीच हरे/पीले पत्थर या लकड़ी का विभाजक रखें।',
    });
  }

  // 4. Beam & Shared Wall
  if (full.beamOrSharedWall === 'none') {
    items.push({
      id: 'beam_wall',
      labelEn: 'Overhead Beams & Shared Walls',
      labelHi: 'बीम व साझा दीवार',
      severity: 'auspicious',
      predictionEn: 'No overhead beam over bed/desk and separate Pooja wall ensures calm focus.',
      predictionHi: 'बीम रहित शयन/अध्ययन व अलग पूजा दीवार मानसिक शांति देती है।',
      remedyEn: 'Maintain open ceiling height above sleeping and study areas.',
      remedyHi: 'शयन व अध्ययन क्षेत्र के ऊपर छत खुली रखें।',
    });
  } else if (full.beamOrSharedWall === 'beam_over_bed_desk') {
    score -= 12;
    items.push({
      id: 'beam_wall',
      labelEn: 'Overhead Beams & Shared Walls',
      labelHi: 'बीम व साझा दीवार',
      severity: 'watch',
      predictionEn: 'Overhead structural beam above bed or desk creates mental pressure and headaches.',
      predictionHi: 'बिस्तर या मेज़ के ऊपर बीम होने से सिरदर्द व मानसिक दबाव रहता है।',
      remedyEn: 'Shift bed/desk slightly off the beam line or install a false ceiling / two bamboo flutes at 45°.',
      remedyHi: 'बिस्तर/मेज़ को बीम की सीध से हटाएं या फाल्स सीलिंग / बाँसुरी लगाएं।',
    });
  } else {
    score -= 16;
    items.push({
      id: 'beam_wall',
      labelEn: 'Overhead Beams & Shared Walls',
      labelHi: 'बीम व साझा दीवार',
      severity: 'dosha',
      predictionEn: 'Pooja room sharing a wall with a toilet weakens spiritual clarity and household harmony.',
      predictionHi: 'पूजा कक्ष व शौचालय की साझा दीवार से आध्यात्मिक शांति घटती है।',
      remedyEn: 'Install a wooden/brass paneling barrier on the Pooja wall, keep toilet spotless, and place sea salt inside.',
      remedyHi: 'पूजा की दीवार पर लकड़ी/पीतल का पैनल लगाएं व शौचालय में समुद्री नमक रखें।',
    });
  }

  // 5. Brahmasthan (Center)
  if (full.brahmasthan === 'open_light') {
    items.push({
      id: 'brahmasthan',
      labelEn: 'Brahmasthan (Center of Home)',
      labelHi: 'ब्रह्मस्थान (घर का मध्य भाग)',
      severity: 'auspicious',
      predictionEn: 'Open, bright Brahmasthan circulates Prana freely to all 8 directions.',
      predictionHi: 'खुला व प्रकाशित ब्रह्मस्थान पूरे घर में सकारात्मक ऊर्जा का संचार करता है।',
      remedyEn: 'Keep center unobstructed; a small Tulsi or soft ceiling light enhances harmony.',
      remedyHi: 'केंद्र को खुला व हल्का रखें।',
    });
  } else if (full.brahmasthan === 'heavy_clutter') {
    score -= 12;
    items.push({
      id: 'brahmasthan',
      labelEn: 'Brahmasthan (Center of Home)',
      labelHi: 'ब्रह्मस्थान (घर का मध्य भाग)',
      severity: 'watch',
      predictionEn: 'Heavy furniture or clutter in center blocks energy distribution and causes lethargy.',
      predictionHi: 'मध्य भाग में भारी सामान से ऊर्जा अवरुद्ध होती है व आलस्य बढ़ता है।',
      remedyEn: 'Move heavy items to South/West walls and keep center airy and uncluttered.',
      remedyHi: 'भारी सामान दक्षिण/पश्चिम में हटाएं और केंद्र खाली रखें।',
    });
  } else {
    score -= 22;
    items.push({
      id: 'brahmasthan',
      labelEn: 'Brahmasthan (Center of Home)',
      labelHi: 'ब्रह्मस्थान (घर का मध्य भाग)',
      severity: 'dosha',
      predictionEn: 'Toilet or heavy pillar in Brahmasthan causes major Vastu imbalance and health/finance stress.',
      predictionHi: 'ब्रह्मस्थान में शौचालय या भारी पिलर प्रमुख वास्तु दोष उत्पन्न करता है।',
      remedyEn: 'Use a brass Vastu pyramid, copper boundary strip around the zone, and keep the area spotlessly clean.',
      remedyHi: 'पीतल वास्तु पिरामिड व तांबे की पट्टी से क्षेत्र संतुलित करें और स्वच्छता रखें।',
    });
  }

  // 6. Wall Clock
  if (full.wallClock === 'north_east_working') {
    items.push({
      id: 'wall_clock',
      labelEn: 'Wall Clock Placement',
      labelHi: 'दीवार घड़ी की दिशा',
      severity: 'auspicious',
      predictionEn: 'Working clock on North or East wall attracts timely opportunities and smooth progress.',
      predictionHi: 'उत्तर या पूर्व दीवार पर चलती घड़ी समय पर अवसर व प्रगति लाती है।',
      remedyEn: 'Keep batteries fresh; round/square wooden or metallic clocks in North/East are ideal.',
      remedyHi: 'घड़ी हमेशा चालू रखें।',
    });
  } else if (full.wallClock === 'south_wall') {
    score -= 6;
    items.push({
      id: 'wall_clock',
      labelEn: 'Wall Clock Placement',
      labelHi: 'दीवार घड़ी की दिशा',
      severity: 'watch',
      predictionEn: 'Clock on South wall (Yama zone) is linked to sluggish momentum and delays.',
      predictionHi: 'दक्षिण दीवार पर घड़ी कार्यों में धीमापन ला सकती है।',
      remedyEn: 'Shift the clock to the North, East, or West wall.',
      remedyHi: 'घड़ी को उत्तर या पूर्व दीवार पर स्थानांतरित करें।',
    });
  } else {
    score -= 10;
    items.push({
      id: 'wall_clock',
      labelEn: 'Wall Clock Placement',
      labelHi: 'दीवार घड़ी की दिशा',
      severity: 'dosha',
      predictionEn: 'Stopped or broken clocks symbolize stagnant time and blocked career/cash flow.',
      predictionHi: 'बंद या टूटी घड़ी रुके हुए समय व अवरुद्ध प्रगति का प्रतीक है।',
      remedyEn: 'Immediately replace batteries or remove broken clocks from the house.',
      remedyHi: 'तुरंत सेल बदलें या खराब घड़ी घर से हटा दें।',
    });
  }

  // 7. Threshold & Footwear
  if (full.threshold === 'clean_lit') {
    items.push({
      id: 'threshold',
      labelEn: 'Main Door Threshold & Footwear',
      labelHi: 'मुख्य द्वार दहलीज़ व स्वच्छता',
      severity: 'auspicious',
      predictionEn: 'Clean, well-lit threshold welcomes Lakshmi and positive social goodwill.',
      predictionHi: 'स्वच्छ व प्रकाशित दहलीज़ सुख-समृद्धि का स्वागत करती है।',
      remedyEn: 'Place a Swastika/Toran and keep entrance lighting warm and welcoming.',
      remedyHi: 'द्वार पर शुभ स्वास्तिक/तोरण व मधुर प्रकाश रखें।',
    });
  } else if (full.threshold === 'shoe_rack_dustbin') {
    score -= 10;
    items.push({
      id: 'threshold',
      labelEn: 'Main Door Threshold & Footwear',
      labelHi: 'मुख्य द्वार दहलीज़ व स्वच्छता',
      severity: 'watch',
      predictionEn: 'Shoe racks or dustbins at the main entrance block incoming opportunities and breed friction.',
      predictionHi: 'मुख्य द्वार पर जूते-चप्पल या कूड़ादान अवसरों में बाधा डालता है।',
      remedyEn: 'Move footwear into a closed cabinet to the side (SW/W/NW) and keep dustbins hidden inside utility.',
      remedyHi: 'जूते बंद कैबिनेट में बगल में रखें और कूड़ादान द्वार से हटाएं।',
    });
  } else {
    score -= 10;
    items.push({
      id: 'threshold',
      labelEn: 'Main Door Threshold & Footwear',
      labelHi: 'मुख्य द्वार दहलीज़ व स्वच्छता',
      severity: 'dosha',
      predictionEn: 'Creaking hinges or chipped main door signals household discord and financial leaks.',
      predictionHi: 'मुख्य द्वार में चरमराहट या टूट-फूट कलह व धन हानि का संकेत है।',
      remedyEn: 'Oil hinges promptly, repair chipped wood/threshold, and keep door opening smoothly inward.',
      remedyHi: 'कब्जों में तेल लगाएं, टूटा हिस्सा ठीक कराएं और दरवाज़ा भीतर की ओर सुचारु खोलें।',
    });
  }

  // 8. Cash Safe / Locker
  if (full.cashSafe === 'sw_opens_north') {
    items.push({
      id: 'cash_safe',
      labelEn: 'Cash Locker / Safe Placement',
      labelHi: 'तिजोरी / लॉकर की दिशा',
      severity: 'auspicious',
      predictionEn: 'Locker in SW (against South/West wall) opening toward North (Kubera) multiplies savings.',
      predictionHi: 'नैऋत्य (SW) में उत्तर की ओर खुलने वाली तिजोरी बचत व धन वृद्धि करती है।',
      remedyEn: 'Keep a small Shri Yantra or clean mirror inside the locker.',
      remedyHi: 'तिजोरी में श्री यन्त्र या छोटा दर्पण रखें।',
    });
  } else if (full.cashSafe === 'ne_or_se') {
    score -= 10;
    items.push({
      id: 'cash_safe',
      labelEn: 'Cash Locker / Safe Placement',
      labelHi: 'तिजोरी / लॉकर की दिशा',
      severity: 'watch',
      predictionEn: 'Locker in SE (Fire) burns cash via expenses; in NE it can scatter savings.',
      predictionHi: 'आग्नेय (SE) में तिजोरी खर्च बढ़ाती है; ईशान (NE) में स्थिरता कम रहती है।',
      remedyEn: 'Shift locker to SW/South wall facing North, or place a yellow/gold cloth under valuables.',
      remedyHi: 'तिजोरी को SW/दक्षिण दीवार के सहारे उत्तर मुखी करें।',
    });
  } else {
    score -= 14;
    items.push({
      id: 'cash_safe',
      labelEn: 'Cash Locker / Safe Placement',
      labelHi: 'तिजोरी / लॉकर की दिशा',
      severity: 'dosha',
      predictionEn: 'Cash safe under stairs or in toilet-adjacent wall suppresses financial growth.',
      predictionHi: 'सीढ़ियों के नीचे तिजोरी रखने से आर्थिक प्रगति दब जाती है।',
      remedyEn: 'Relocate valuables out from under stairs into a calm SW/W wardrobe opening North/East.',
      remedyHi: 'सीढ़ियों के नीचे से तिजोरी हटाकर SW/पश्चिम अलमारी में रखें।',
    });
  }

  const finalScore = Math.max(20, score);
  const grade: HomeInteriorResult['grade'] =
    finalScore >= 85 ? 'Harmonious' : finalScore >= 65 ? 'Moderate — Needs Tweaks' : 'Critical Vastu Corrections';

  const findingsEn = items.map((i) => i.predictionEn);
  const findingsHi = items.map((i) => i.predictionHi);
  const remediesEn = items.filter((i) => i.severity !== 'auspicious').map((i) => i.remedyEn);
  const remediesHi = items.filter((i) => i.severity !== 'auspicious').map((i) => i.remedyHi);

  return {
    score: finalScore,
    grade,
    items,
    findingsEn,
    findingsHi,
    remediesEn,
    remediesHi,
  };
}

export interface DwaraPadaResult {
  wall: 'North' | 'East' | 'South' | 'West';
  padaNumber: number;
  deity: string;
  verdict: 'Auspicious' | 'Moderate' | 'Avoid';
  predictionEn: string;
  predictionHi: string;
  remedyEn: string;
  remedyHi: string;
}

export const PADA_32_DATA: Record<'North' | 'East' | 'South' | 'West', Array<{ deity: string; verdict: 'Auspicious' | 'Moderate' | 'Avoid'; en: string; hi: string }>> = {
  North: [
    { deity: 'Roga (N1)', verdict: 'Avoid', en: 'Causes chronic health fatigue or enmity.', hi: 'रोग व शत्रुता की आशंका।' },
    { deity: 'Naga (N2)', verdict: 'Avoid', en: 'Creates jealousy and unstable partnerships.', hi: 'ईर्ष्या व अस्थिर संबंध।' },
    { deity: 'Mukhya (N3)', verdict: 'Auspicious', en: 'Bestows abundant wealth, sons, and honors.', hi: 'अत्यंत शुभ: धन, संतान व सम्मान दायक।' },
    { deity: 'Bhallata (N4)', verdict: 'Auspicious', en: 'Grand Kubera prosperity, property, and abundance.', hi: 'अत्यंत शुभ: कुबेर समृद्धि व संपत्ति लाभ।' },
    { deity: 'Soma (N5)', verdict: 'Auspicious', en: 'Brings spiritual grace, peace, and steady fortune.', hi: 'शुभ: आध्यात्मिक शांति व सौभाग्य।' },
    { deity: 'Bhujaga (N6)', verdict: 'Moderate', en: 'Mixed results; watch over-spending.', hi: 'मिश्रित फल: व्यय पर नियंत्रण रखें।' },
    { deity: 'Aditi (N7)', verdict: 'Moderate', en: 'Supports family women but requires clean NE.', hi: 'मध्यम: ईशान स्वच्छ रखने पर शुभ।' },
    { deity: 'Diti (N8)', verdict: 'Auspicious', en: 'Good for NE entry if bright and clutter-free.', hi: 'ईशान प्रवेश में प्रकाश रखने पर शुभ।' },
  ],
  East: [
    { deity: 'Shikhi (E1)', verdict: 'Avoid', en: 'Fire hazard or restless mind if used as main door.', hi: 'अग्नि भय व मानसिक अस्थिरता।' },
    { deity: 'Parjanya (E2)', verdict: 'Moderate', en: 'Good for rain/agriculture; excessive expenses.', hi: 'मध्यम: खर्च अधिक हो सकता है।' },
    { deity: 'Jayanta (E3)', verdict: 'Auspicious', en: 'Immense wealth, victory, and career elevation.', hi: 'अत्यंत शुभ: विजय, धन व पदोन्नति।' },
    { deity: 'Mahendra / Indra (E4)', verdict: 'Auspicious', en: 'Royal favor, authority, and high social status.', hi: 'अत्यंत शुभ: राजयोग, प्रतिष्ठा व नेतृत्व।' },
    { deity: 'Surya (E5)', verdict: 'Moderate', en: 'High energy; guard against short temper.', hi: 'मध्यम: क्रोध पर नियंत्रण रखें।' },
    { deity: 'Satya (E6)', verdict: 'Moderate', en: 'Truthful nature; watch promises & contracts.', hi: 'मध्यम: अनुबंधों में सावधानी रखें।' },
    { deity: 'Bhrisha (E7)', verdict: 'Avoid', en: 'Can cause anger or friction in household.', hi: 'क्रोध व पारिवारिक मतभेद संभव।' },
    { deity: 'Antariksha (E8)', verdict: 'Avoid', en: 'Risk of theft or financial leakage.', hi: 'हानि व चोरी का भय।' },
  ],
  South: [
    { deity: 'Anila (S1)', verdict: 'Avoid', en: 'Affects progeny progress or brings restlessness.', hi: 'संतान व मानसिक अस्थिरता।' },
    { deity: 'Pusha (S2)', verdict: 'Avoid', en: 'Subservience or slow career recognition.', hi: 'करियर में धीमी प्रगति।' },
    { deity: 'Vitatha (S3)', verdict: 'Auspicious', en: 'Favorable South door: wealth and steady gains.', hi: 'शुभ दक्षिण द्वार: धन व स्थिर लाभ।' },
    { deity: 'Grihakshata (S4)', verdict: 'Auspicious', en: 'Best South entrance: prosperity, name, and fame.', hi: 'सर्वोत्तम दक्षिण द्वार: समृद्धि व यश।' },
    { deity: 'Yama (S5)', verdict: 'Avoid', en: 'Heavy discipline stress or debt pressure.', hi: 'ऋण व मानसिक दबाव।' },
    { deity: 'Gandharva (S6)', verdict: 'Avoid', en: 'Unsteady fortune or ingratitude.', hi: 'अस्थिर भाग्य।' },
    { deity: 'Bhringaraja (S7)', verdict: 'Avoid', en: 'Loss of vitality and effort.', hi: 'परिश्रम की अधिकता व थकान।' },
    { deity: 'Mriga (S8)', verdict: 'Avoid', en: 'SW corner entry: avoid as main door.', hi: 'नैऋत्य कोना द्वार: वर्जित।' },
  ],
  West: [
    { deity: 'Pitra (W1)', verdict: 'Avoid', en: 'SW-West corner: financial and health drain.', hi: 'SW-पश्चिम कोना: स्वास्थ्य व धन हानि।' },
    { deity: 'Dauvarika (W2)', verdict: 'Avoid', en: 'Insecure finances and shifting career.', hi: 'अस्थिर करियर व बचत में कमी।' },
    { deity: 'Sugriva (W3)', verdict: 'Auspicious', en: 'Brings immense wealth, vehicles, and gains.', hi: 'अत्यंत शुभ: धन, वाहन व लाभ।' },
    { deity: 'Pushpadanta (W4)', verdict: 'Auspicious', en: 'Best West entrance: prosperity, children, and joy.', hi: 'सर्वोत्तम पश्चिम द्वार: समृद्धि व सुख।' },
    { deity: 'Varuna (W5)', verdict: 'Auspicious', en: 'Balanced fortune, trade, and creative fame.', hi: 'शुभ: व्यापार, यश व संतुलन।' },
    { deity: 'Asura (W6)', verdict: 'Avoid', en: 'Disputes with authorities or mental anxiety.', hi: 'विवाद व मानसिक चिंता।' },
    { deity: 'Shosha (W7)', verdict: 'Avoid', en: 'Gradual depletion of savings.', hi: 'बचत में क्रमिक कमी।' },
    { deity: 'Papayakshma (W8)', verdict: 'Avoid', en: 'Health vulnerability; keep NW light.', hi: 'स्वास्थ्य में कमजोरी।' },
  ],
};

export function evaluateDwaraPada32(
  wall: 'North' | 'East' | 'South' | 'West',
  padaNumber: number,
): DwaraPadaResult {
  const safePada = Math.min(8, Math.max(1, Math.round(padaNumber)));
  const entry = PADA_32_DATA[wall][safePada - 1] ?? PADA_32_DATA[wall][2];
  return {
    wall,
    padaNumber: safePada,
    deity: entry.deity,
    verdict: entry.verdict,
    predictionEn: entry.en,
    predictionHi: entry.hi,
    remedyEn:
      entry.verdict === 'Auspicious'
        ? 'No pada correction needed; keep threshold clean and well-lit.'
        : 'Install a Panchadhatu threshold strip, place brass Swastika on door, and use directional tape/pyramid balancing without breaking the wall.',
    remedyHi:
      entry.verdict === 'Auspicious'
        ? 'पद सुधार की आवश्यकता नहीं; दहलीज़ स्वच्छ व प्रकाशित रखें।'
        : 'दहलीज़ पर पंचधातु पट्टी, मुख्य द्वार पर पीतल स्वास्तिक व बिना तोड़फोड़ पिरामिड उपाय करें।',
  };
}

export interface VastuArtRecommendation {
  productId: string;
  titleEn: string;
  titleHi: string;
  zone: string;
  reasonEn: string;
  reasonHi: string;
}

export function recommendVastuArtAndRemedies(
  chart: ChartData | null | undefined,
  audit: VastuAuditReport,
): VastuArtRecommendation[] {
  const recs: VastuArtRecommendation[] = [];

  if (audit.score < 80 || audit.findings.some((f) => f.severity === 'dosha')) {
    recs.push({
      productId: 'default-sampoorna-vastu-yantram',
      titleEn: 'Shri Sampoorna Vastu Yantram (12-in-1 Maha Yantra)',
      titleHi: 'श्री सम्पूर्ण वास्तुयन्त्रम् (12-इन-1 महायन्त्र)',
      zone: 'NE / Main Entrance',
      reasonEn: `Property Vastu score is ${audit.score}/100 with active dosha(s): balances directional defects without demolition.`,
      reasonHi: `वास्तु स्कोर ${audit.score}/100 है: बिना तोड़फोड़ दिशा दोषों के संतुलन हेतु।`,
    });
  }

  const hasMoonStress = chart?.planets.some(
    (p) => p.id === 'Moon' && ([6, 8, 12].includes(p.houseNumber) || p.signIndex === 7),
  );
  if (hasMoonStress) {
    recs.push({
      productId: 'default-moonstone-bracelet',
      titleEn: 'Natural Moonstone Bracelet + Meditating Buddha Painting',
      titleHi: 'मूनस्टोन ब्रेसलेट + ध्यानमग्न बुद्ध पेंटिंग',
      zone: 'NE / NW',
      reasonEn: 'Moon is stressed/sensitive in chart: Moonstone + Buddha calm the mind, sleep, and emotional clarity.',
      reasonHi: 'कुंडली में चंद्र संवेदनशील है: मूनस्टोन व बुद्ध पेंटिंग मानसिक शांति व निद्रा सुधारते हैं।',
    });
  } else {
    recs.push({
      productId: 'default-buddha-meditation-painting',
      titleEn: 'Meditating Gautama Buddha (Bodhi Peace Art)',
      titleHi: 'ध्यानमग्न गौतम बुद्ध पेंटिंग',
      zone: 'NE (Ishanya)',
      reasonEn: 'Enhances Ishanya peace, intuition, and spiritual focus in the home meditation/living zone.',
      reasonHi: 'ईशान कोण में शांति, ध्यान और सकारात्मक ऊर्जा बढ़ाने हेतु उत्तम।',
    });
  }

  const hasVenusOr7thFocus = chart?.planets.some(
    (p) => (p.id === 'Venus' && [6, 8, 12].includes(p.houseNumber)) || p.houseNumber === 7,
  );
  if (hasVenusOr7thFocus) {
    recs.push({
      productId: 'default-radha-krishna-painting',
      titleEn: 'Divine Radha-Krishna Painting + Rose Quartz Bracelet',
      titleHi: 'दिव्य राधा-कृष्ण पेंटिंग + रोज़ क्वार्ट्ज़ ब्रेसलेट',
      zone: 'SW / SE',
      reasonEn: '7th house / Venus focus in chart: nurtures marital harmony, warmth, and relationship healing.',
      reasonHi: 'सप्तम भाव / शुक्र सक्रियता: दांपत्य सौहार्द और प्रेम संतुलन के लिए श्रेष्ठ।',
    });
  }

  const hasSunOr10thFocus = chart?.planets.some(
    (p) => p.id === 'Sun' || p.houseNumber === 10 || p.houseNumber === 11,
  );
  if (hasSunOr10thFocus) {
    recs.push({
      productId: 'default-seven-horses-painting',
      titleEn: '7 Running White Horses Painting + Money Magnet Bracelet',
      titleHi: '7 दौड़ते सफेद घोड़े पेंटिंग + मनी मैग्नेट ब्रेसलेट',
      zone: 'South / East Wall & North Desk',
      reasonEn: 'Activates Sun/10th-house career momentum, leadership, and steady cash-flow.',
      reasonHi: 'सूर्य/दशम भाव करियर गति, यश और धन प्रवाह बढ़ाने हेतु।',
    });
  }

  return recs.slice(0, 4);
}

export interface PlanetZoneDiagnostic {
  planet: string;
  planetHi: string;
  zoneEn: string;
  zoneHi: string;
  status: 'priority_check' | 'watch' | 'supportive';
  chartNoteEn: string;
  chartNoteHi: string;
  findingEn: string;
  findingHi: string;
}

export interface BirthChartPropertyReport {
  lagnaSign: string;
  fourthSign: string;
  fourthLord: string;
  fourthLordHouse: number;
  fourthSignDirectionEn: string;
  fourthSignDirectionHi: string;
  fourthHousePlanets: string[];
  marsHouse: number;
  marsNoteEn: string;
  marsNoteHi: string;
  d4SummaryEn: string;
  d4SummaryHi: string;
  timing2027En: string;
  timing2027Hi: string;
  activeDashaZoneEn: string;
  activeDashaZoneHi: string;
  planetZoneDiagnostics: PlanetZoneDiagnostic[];
}

export interface GrihaPraveshaRuleRow {
  factorEn: string;
  factorHi: string;
  preferredEn: string;
  preferredHi: string;
  avoidedEn: string;
  avoidedHi: string;
}

export const GRIHA_PRAVESHA_MUHURTA_RULES: GrihaPraveshaRuleRow[] = [
  {
    factorEn: 'Lunar Month',
    factorHi: 'चंद्र मास',
    preferredEn: 'Magha, Phalguna, Vaishakha, Jyeshtha',
    preferredHi: 'माघ, फाल्गुन, वैशाख, ज्येष्ठ',
    avoidedEn: 'Chaturmasa (Ashadha–Kartika) & Adhika Masa',
    avoidedHi: 'चातुर्मास व अधिक मास',
  },
  {
    factorEn: 'Tithi',
    factorHi: 'तिथि',
    preferredEn: 'Shukla 2, 3, 5, 7, 10, 11, 13',
    preferredHi: 'शुक्ल द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, त्रयोदशी',
    avoidedEn: 'Rikta Tithis (4, 9, 14) & Amavasya',
    avoidedHi: 'रिक्ता तिथि (4, 9, 14) व अमावस्या',
  },
  {
    factorEn: 'Weekday',
    factorHi: 'वार',
    preferredEn: 'Monday, Wednesday, Thursday, Friday',
    preferredHi: 'सोमवार, बुधवार, गुरुवार, शुक्रवार',
    avoidedEn: 'Tuesday; Sunday & Saturday in most traditions',
    avoidedHi: 'मंगलवार; अधिकांश परंपराओं में रविवार व शनिवार',
  },
  {
    factorEn: 'Nakshatra',
    factorHi: 'नक्षत्र',
    preferredEn: 'Rohini, Mrigashira, Uttara Phalguni, Chitra, Anuradha, Uttara Ashadha, Uttara Bhadrapada, Revati',
    preferredHi: 'रोहिणी, मृगशिरा, उत्तरा फाल्गुनी, चित्रा, अनुराधा, उत्तराषाढ़ा, उत्तरा भाद्रपद, रेवती',
    avoidedEn: 'Owner’s 3rd (Vipat), 5th (Pratyak) & 7th (Naidhana) Tara from Janma Nakshatra',
    avoidedHi: 'जन्म नक्षत्र से 3री (विपत), 5वीं (प्रत्यक) व 7वीं (नैधन) तारा',
  },
  {
    factorEn: 'Lagna & Grahas',
    factorHi: 'लग्न व ग्रह',
    preferredEn: 'Fixed sign rising (Taurus/Leo/Scorpio/Aquarius) with benefics in Kendras; Guru & Shukra visible and direct',
    preferredHi: 'स्थिर लग्न (वृषभ/सिंह/वृश्चिक/कुंभ), केंद्र में शुभ ग्रह; गुरु व शुक्र उदित व मार्गी',
    avoidedEn: 'Malefics in Lagna or 8th house; Guru or Shukra combust',
    avoidedHi: 'लग्न या 8वें भाव में क्रूर ग्रह; गुरु या शुक्र अस्त',
  },
];

const SIGN_ELEMENT_DIR: Array<{ en: string; hi: string }> = [
  { en: 'East (Fire sign)', hi: 'पूर्व (अग्नि राशि)' },
  { en: 'South (Earth sign)', hi: 'दक्षिण (पृथ्वी राशि)' },
  { en: 'West (Air sign)', hi: 'पश्चिम (वायु राशि)' },
  { en: 'North (Water sign)', hi: 'उत्तर (जल राशि)' },
];

export function computeDynamicPropertyTransits(
  h4Idx: number,
  targetYear: number = new Date().getUTCFullYear(),
): { en: string; hi: string; year: number } {
  const safeYear = Math.max(1900, Math.min(2100, Math.round(targetYear)));
  const startMs = Date.UTC(safeYear, 0, 1, 12, 0, 0);
  const endMs = Date.UTC(safeYear, 11, 31, 12, 0, 0);
  const stepMs = 7 * 86_400_000;

  const getSign = (planet: 'Jupiter' | 'Saturn', ms: number) => {
    const t = new Astronomy.AstroTime(new Date(ms));
    const trop = getTropicalPosition(planet, t, 'mean').lon;
    const ayan = computeAyanamsaDeg(t, 'lahiri');
    return Math.floor(normalizeDeg(trop - ayan) / 30) % 12;
  };

  const jupHits: string[] = [];
  const satHits: string[] = [];
  for (let ms = startMs; ms <= endMs; ms += stepMs) {
    const jSign = getSign('Jupiter', ms);
    const jRel = ((h4Idx - jSign + 12) % 12) + 1;
    if ([1, 5, 7, 9].includes(jRel)) {
      const iso = new Date(ms).toISOString().slice(0, 10);
      jupHits.push(`${iso} (${SIGNS[jSign].name})`);
    }
    const sSign = getSign('Saturn', ms);
    const sRel = ((h4Idx - sSign + 12) % 12) + 1;
    if ([1, 3, 7, 10].includes(sRel)) {
      const iso = new Date(ms).toISOString().slice(0, 10);
      satHits.push(`${iso} (${SIGNS[sSign].name})`);
    }
  }

  const formatWin = (hits: string[]) =>
    hits.length > 0 ? `${hits[0]} → ${hits[hits.length - 1]}` : null;
  const jWin = formatWin(jupHits);
  const sWin = formatWin(satHits);
  const h4Name = SIGNS[h4Idx].name;

  if (!jWin && !sWin) {
    return {
      year: safeYear,
      en: `${safeYear} Astronomical Transit Check (4H ${h4Name}): Neither Guru nor Śani occupies or casts a classical drishti on your 4th house in ${safeYear} — steady maintenance phase.`,
      hi: `${safeYear} वास्तविक गोचर गणना (चतुर्थ भाव ${h4Name}): ${safeYear} में गुरु या शनि का चतुर्थ भाव पर सीधा गोचर/दृष्टि नहीं है — शांत रखरखाव का समय।`,
    };
  }
  const partsEn: string[] = [];
  const partsHi: string[] = [];
  if (jWin) {
    partsEn.push(`Guru activates 4H (${h4Name}): ${jWin}`);
    partsHi.push(`गुरु सक्रियता (${h4Name}): ${jWin}`);
  }
  if (sWin) {
    partsEn.push(`Śani activates 4H (${h4Name}): ${sWin}`);
    partsHi.push(`शनि सक्रियता (${h4Name}): ${sWin}`);
  }
  return {
    year: safeYear,
    en: `${safeYear} Astronomical Transit Windows: ${partsEn.join(' · ')}.`,
    hi: `${safeYear} वास्तविक गोचर अवधि: ${partsHi.join(' · ')}।`,
  };
}

const PLANET_ZONE_MAP: Array<{
  id: string;
  hi: string;
  zoneEn: string;
  zoneHi: string;
  findingEn: string;
  findingHi: string;
}> = [
  { id: 'Sun', hi: 'सूर्य', zoneEn: 'East', zoneHi: 'पूर्व', findingEn: 'Blocked east windows, high wall or tall building to the east.', findingHi: 'पूर्व की खिड़कियाँ बंद होना या पूर्व में ऊँची दीवार/इमारत।' },
  { id: 'Moon', hi: 'चंद्र', zoneEn: 'North-West', zoneHi: 'वायव्य (NW)', findingEn: 'Damp, clutter or long-term stagnant storage in the north-west.', findingHi: 'वायव्य कोण में सीलन, अव्यवस्था या पुराना कबाड़।' },
  { id: 'Mars', hi: 'मंगल', zoneEn: 'South', zoneHi: 'दक्षिण', findingEn: 'Large openings, a pit or water body to the south.', findingHi: 'दक्षिण में बड़े खुले द्वार, गड्ढा या जल स्रोत।' },
  { id: 'Mercury', hi: 'बुध', zoneEn: 'North', zoneHi: 'उत्तर', findingEn: 'Heavy storage or a closed, dark north zone.', findingHi: 'उत्तर दिशा में भारी सामान या अंधेरा/बंद स्थान।' },
  { id: 'Jupiter', hi: 'गुरु', zoneEn: 'North-East', zoneHi: 'ईशान (NE)', findingEn: 'Toilet, store, staircase or cut in the north-east.', findingHi: 'ईशान कोण में शौचालय, स्टोर, सीढ़ियाँ या कटाव।' },
  { id: 'Venus', hi: 'शुक्र', zoneEn: 'South-East', zoneHi: 'आग्नेय (SE)', findingEn: 'Water tank or sump in the south-east; neglected kitchen.', findingHi: 'आग्नेय कोण में पानी की टंकी/बोरिंग या अव्यवस्थित रसोई।' },
  { id: 'Saturn', hi: 'शनि', zoneEn: 'West', zoneHi: 'पश्चिम', findingEn: 'Disorder, broken fittings or unused rooms in the west.', findingHi: 'पश्चिम में टूटा-फूटा सामान, अव्यवस्था या बंद कमरे।' },
  { id: 'Rahu', hi: 'राहु', zoneEn: 'South-West', zoneHi: 'नैऋत्य (SW)', findingEn: 'Open, low or extended south-west; main exit in that corner.', findingHi: 'नैऋत्य कोण में खुलापन, ढलान, बढ़ाव या मुख्य निकास।' },
];

export function evaluateBirthChartPropertyVastu(
  chart: ChartData,
  targetYear?: number,
): BirthChartPropertyReport {
  const ascIdx = chart.ascendant.signIndex;
  const h4Idx = (ascIdx + 3) % 12;
  const h4Sign = SIGNS[h4Idx];
  const h4LordId = h4Sign.lord;
  const h4LordPlanet = chart.planets.find((p) => p.id === h4LordId);
  const h4Planets = chart.planets.filter((p) => p.houseNumber === 4).map((p) => p.id);
  const dir = SIGN_ELEMENT_DIR[h4Idx % 4];

  const mars = chart.planets.find((p) => p.id === 'Mars');
  const marsHouse = mars?.houseNumber ?? 1;
  const marsDebilitated = mars?.signIndex === 3;
  const marsExaltedOrOwn = mars ? [0, 7, 9].includes(mars.signIndex) : false;
  const marsNoteEn = marsDebilitated
    ? `Mars (Bhumi Karaka) is debilitated in Cancer (House ${marsHouse}) — verify land titles, boundaries & builder record with extra care.`
    : marsExaltedOrOwn
      ? `Mars (Bhumi Karaka) is strong in ${mars?.signName} (House ${marsHouse}) — supports land acquisition and solid construction.`
      : `Mars (Bhumi Karaka) is in ${mars?.signName ?? 'chart'} (House ${marsHouse}) — balanced; inspect south zone before major land commitments.`;
  const marsNoteHi = marsDebilitated
    ? `भूमि कारक मंगल कर्क राशि (भाव ${marsHouse}) में नीच हैं — भूमि के कागजात, सीमा और बिल्डर की विशेष जांच करें।`
    : marsExaltedOrOwn
      ? `भूमि कारक मंगल ${mars?.signName} (भाव ${marsHouse}) में बलवान हैं — भूमि क्रय व निर्माण के लिए सहायक।`
      : `भूमि कारक मंगल ${mars?.signName ?? ''} (भाव ${marsHouse}) में सामान्य हैं — दक्षिण दिशा की जांच कर निर्णय लें।`;

  const d4SignIdx = (lon: number, signIndex: number) => (signIndex + Math.floor((lon % 30) / 7.5) * 3) % 12;
  const h4LordD4 = h4LordPlanet ? SIGNS[d4SignIdx(h4LordPlanet.longitude, h4LordPlanet.signIndex)].name : '—';
  const marsD4 = mars ? SIGNS[d4SignIdx(mars.longitude, mars.signIndex)].name : '—';

  const h4LordHouse = h4LordPlanet?.houseNumber ?? 4;
  const timing = computeDynamicPropertyTransits(h4Idx, targetYear);

  const shadbalaMap = new Map((chart.shadbala || []).map((s): [string, number] => [s.planet, s.ratio]));
  const planetZoneDiagnostics: PlanetZoneDiagnostic[] = PLANET_ZONE_MAP.map((pz) => {
    const p = chart.planets.find((x) => x.id === pz.id);
    const h = p?.houseNumber ?? 1;
    const isDusthana = [6, 8, 12].includes(h);
    const isWeakOrAfflicted =
      isDusthana ||
      p?.dignity === 'Debilitated' ||
      p?.isCombust ||
      ((shadbalaMap.get(pz.id) ?? 1) < 0.85);
    const isKendraTrikona = [1, 4, 5, 7, 9, 10, 11].includes(h);
    const status: PlanetZoneDiagnostic['status'] =
      isWeakOrAfflicted ? 'priority_check' : isKendraTrikona ? 'supportive' : 'watch';

    return {
      planet: pz.id,
      planetHi: pz.hi,
      zoneEn: pz.zoneEn,
      zoneHi: pz.zoneHi,
      status,
      chartNoteEn: p ? `House ${h} (${p.signName}${p.isRetrograde ? ', R' : ''})` : 'Not placed',
      chartNoteHi: p ? `भाव ${h} (${p.signName}${p.isRetrograde ? ', वक्री' : ''})` : 'अज्ञात',
      findingEn: pz.findingEn,
      findingHi: pz.findingHi,
    };
  });

  const nowMs = Date.now();
  const md = chart.vimshottari?.find((d) => nowMs >= d.startMs && nowMs <= d.endMs) ?? chart.vimshottari?.[0];
  const ad = md?.children?.find((c) => nowMs >= c.startMs && nowMs <= c.endMs) ?? md?.children?.[0];
  const dashaZoneLookup: Record<string, { en: string; hi: string }> = {
    Sun: { en: 'East', hi: 'पूर्व (East)' },
    Moon: { en: 'North-West', hi: 'वायव्य (NW)' },
    Mars: { en: 'South', hi: 'दक्षिण (South)' },
    Mercury: { en: 'North', hi: 'उत्तर (North)' },
    Jupiter: { en: 'North-East', hi: 'ईशान (NE)' },
    Venus: { en: 'South-East', hi: 'आग्नेय (SE)' },
    Saturn: { en: 'West', hi: 'पश्चिम (West)' },
    Rahu: { en: 'South-West', hi: 'नैऋत्य (SW)' },
    Ketu: { en: 'North-East / Roof', hi: 'ईशान / छत (NE)' },
  };
  const mdZ = md ? dashaZoneLookup[md.lord] : null;
  const adZ = ad ? dashaZoneLookup[ad.lord] : null;
  const activeDashaZoneEn = md
    ? `Active Dasha (${md.lord}${ad ? ` / ${ad.lord}` : ''}) activates ${mdZ?.en ?? 'East'}${adZ && adZ.en !== mdZ?.en ? ` & ${adZ.en}` : ''} — keep these zones clean, balanced & active.`
    : 'Check your active Mahadasha planet’s direction in the table below.';
  const activeDashaZoneHi = md
    ? `सक्रिय दशा (${md.lord}${ad ? ` / ${ad.lord}` : ''}) के अनुसार ${mdZ?.hi ?? 'पूर्व'}${adZ && adZ.hi !== mdZ?.hi ? ` व ${adZ.hi}` : ''} दिशा सर्वाधिक सक्रिय है — इसे स्वच्छ व संतुलित रखें।`
    : 'नीचे दी गई तालिका में अपनी सक्रिय दशा की दिशा देखें।';

  return {
    lagnaSign: chart.ascendant.signName,
    fourthSign: h4Sign.name,
    fourthLord: h4LordId,
    fourthLordHouse: h4LordHouse,
    fourthSignDirectionEn: dir.en,
    fourthSignDirectionHi: dir.hi,
    fourthHousePlanets: h4Planets,
    marsHouse,
    marsNoteEn,
    marsNoteHi,
    d4SummaryEn: `Chaturthamsha (D-4): 4th lord ${h4LordId} in ${h4LordD4}, Mars in ${marsD4}.`,
    d4SummaryHi: `चतुर्थांश (D-4): चतुर्थेश ${h4LordId} ${h4LordD4} में, मंगल ${marsD4} में।`,
    timing2027En: timing.en,
    timing2027Hi: timing.hi,
    activeDashaZoneEn,
    activeDashaZoneHi,
    planetZoneDiagnostics,
  };
}
