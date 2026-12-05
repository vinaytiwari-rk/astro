import { SIGNS } from '../astro/constants';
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

export interface VastuAuditReport {
  score: number;
  grade: 'Excellent' | 'Balanced' | 'Needs Remedies';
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

  // 6. External Vedha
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
  const grade: VastuAuditReport['grade'] =
    score >= 80 ? 'Excellent' : score >= 55 ? 'Balanced' : 'Needs Remedies';

  // Astro-Vastu Birth Chart Overlay
  const astroVastuLinks: AstroVastuChartLink[] = [];
  if (chart) {
    for (const z of VASTU_16_ZONES) {
      const matchingPlanets = chart.planets.filter(
        (p) => z.houseFocus.includes(p.houseNumber) || z.astroSignIndices.includes(p.signIndex),
      );
      if (matchingPlanets.length > 0) {
        const afflicted = matchingPlanets.filter((p) => [6, 8, 12].includes(p.houseNumber) || p.isRetrograde);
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

  return {
    score,
    grade,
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

export interface ClassicalVastuGranth {
  id: string;
  titleEn: string;
  titleHi: string;
  pdfUrl: string;
  highlightsEn: string;
  highlightsHi: string;
}

export const CLASSICAL_VASTU_GRANTHS: ReadonlyArray<ClassicalVastuGranth> = [
  {
    id: 'bhavan-bhaskar',
    titleEn: 'Bhavan Bhaskar Vastu Shastra',
    titleHi: 'भवन भास्कर वास्तु शास्त्र',
    pdfUrl: 'https://vedpuran.net/wp-content/uploads/2016/07/bhavanbhaskar-vastu-shastra.pdf',
    highlightsEn: 'Classical Hindi-Sanskrit treatise covering Bhumi Pariksha (soil/color/taste/slope), Ayadi Shad-Varga formulas, Shalya Shodhana, Griharambha & Grihapravesha Muhurta, and Dwara Vedha.',
    highlightsHi: 'भूमि परीक्षा, आयादि षड्वर्ग (आय-व्यय-योनि-नक्षत्र), शल्य शोधन, गृहारंभ-गृहप्रवेश मुहूर्त व द्वार वेध का प्रामाणिक ग्रंथ।',
  },
  {
    id: 'vastu-chintamani',
    titleEn: 'Vastu Chintamani',
    titleHi: 'वास्तु चिन्तामणि',
    pdfUrl: 'https://jainworld.jainworld.com/JWHindi/Books/Vastu+Chintamani.pdf',
    highlightsEn: 'Classical treatise on 64/81-Pada Vastu Purusha Mandala, Ashtadikpala worship, Chandra-Bala & Nakshatra selection for foundation laying, Khat-Chakra, and Vastu Shanti Vidhi.',
    highlightsHi: '64/81-पद वास्तु पुरुष मंडल, अष्टदिक्पाल पूजन, नक्षत्र-चन्द्रबल विचार, खाट-चक्र एवं वास्तु शांति विधि का शास्त्रीय ग्रंथ।',
  },
  {
    id: 'uou-dvs-103',
    titleEn: 'UOU DVS-103: Vastu Shastra Academic Manual',
    titleHi: 'उत्तराखंड मुक्त विश्वविद्यालय (DVS-103): वास्तु शास्त्र',
    pdfUrl: 'https://uou.ac.in/sites/default/files/slm/DVS-103.pdf',
    highlightsEn: 'University syllabus covering Panchamahabhuta (5 elements) balance, directional deities & planetary rulership, residential/commercial layouts, plot shapes, Veethi Shoola & remedial Vastu.',
    highlightsHi: 'पंचमहाभूत संतुलन, दिक्पाल व ग्रह स्वामित्व, आवासीय-व्यावसायिक भवन विन्यास, भूखंड आकार, वीथि शूल व बिना तोड़फोड़ उपाय।',
  },
];
