import { DEBILITATION_SIGN, EXALTATION_SIGN, OWN_SIGNS, SIGNS } from '../../astro/constants';
import { computeCharaDasha } from '../../astro/jaimini';
import type { BodyPosition, ChartData, PlanetId, SevenPlanetId } from '../../astro/types';
import type { MediniMomentCalculation } from '../astronomy/mediniCalculationEngine';

export interface MundaneDiagnosticFinding {
  id: string;
  severity: 'info' | 'watch' | 'alert';
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
}

export interface JaiminiMundaneDashaSummary {
  activeCharaSign: string;
  activeCharaYears: string;
  trikonaSigns: string[];
  mandookaFocusSign: string;
}

export interface PanchakamResult {
  remainder: number;
  nameEn: string;
  nameHi: string;
  isTravelRisk: boolean;
  adhomukhaNakshatra: boolean;
  weekdayLordRetrograde: boolean;
}

export interface ChaldeanDateReduction {
  daySum: number;
  fullDateSum: number;
  is489Alert: boolean;
  summaryEn: string;
  summaryHi: string;
}

export interface LeadershipRiskCondition {
  id: string;
  labelEn: string;
  labelHi: string;
  triggered: boolean;
  detailEn: string;
  detailHi: string;
}

export interface ChaitraLeadershipRiskReport {
  triggeredCount: number;
  riskLevel: 'Low' | 'Moderate' | 'Elevated';
  conditions: LeadershipRiskCondition[];
  navamsha10HAfflicted: boolean;
}

export interface MundaneChartDiagnosticsReport {
  findings: MundaneDiagnosticFinding[];
  jaimini: JaiminiMundaneDashaSummary;
  panchakam: PanchakamResult;
  chaldeanDate: ChaldeanDateReduction;
}

const HARD_MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);
const NATURAL_BENEFICS = new Set(['Jupiter', 'Venus', 'Mercury']);

// Classical Mrityu Bhaga degrees (1..30) indexed by sign 0..11 (Aries..Pisces)
const MRITYU_BHAGA_DEGREES: Record<string, readonly number[]> = {
  Sun: [20, 9, 12, 6, 8, 24, 16, 17, 22, 2, 3, 23],
  Moon: [26, 12, 13, 25, 24, 11, 26, 14, 13, 25, 5, 12],
  Mars: [19, 28, 25, 23, 29, 28, 14, 21, 2, 15, 11, 6],
  Mercury: [15, 14, 13, 12, 8, 18, 20, 10, 21, 22, 7, 5],
  Jupiter: [19, 29, 12, 27, 6, 4, 13, 10, 17, 11, 15, 28],
  Venus: [28, 15, 11, 17, 10, 13, 4, 6, 27, 12, 29, 19],
  Saturn: [10, 4, 7, 9, 12, 16, 3, 18, 28, 14, 13, 15],
  Rahu: [14, 13, 12, 11, 24, 23, 22, 21, 10, 20, 18, 8],
  Ketu: [8, 18, 20, 10, 21, 22, 23, 24, 11, 12, 13, 14],
  Lagna: [1, 9, 22, 22, 25, 2, 4, 23, 18, 20, 24, 10],
};

function checkKemadrumaMoon(chart: MediniMomentCalculation): MundaneDiagnosticFinding | null {
  const moon = chart.planets.find((p) => p.id === 'Moon');
  if (!moon) return null;

  const prevSign = (moon.signIndex + 11) % 12;
  const nextSign = (moon.signIndex + 1) % 12;
  const nonLuminaNodes = chart.planets.filter(
    (p) => p.id !== 'Moon' && p.id !== 'Sun' && p.id !== 'Rahu' && p.id !== 'Ketu',
  );

  const hasAdjacent = nonLuminaNodes.some(
    (p) => p.signIndex === prevSign || p.signIndex === nextSign,
  );
  if (hasAdjacent) return null;

  const hasKendraFromLagna = nonLuminaNodes.some((p) => [1, 4, 7, 10].includes(p.houseNumber));
  const hasKendraFromMoon = nonLuminaNodes.some((p) => {
    const rel = ((p.signIndex - moon.signIndex) % 12 + 12) % 12 + 1;
    return [1, 4, 7, 10].includes(rel);
  });
  const cancelled = hasKendraFromLagna || hasKendraFromMoon;

  return {
    id: 'kemadruma-moon',
    severity: cancelled ? 'watch' : 'alert',
    titleEn: cancelled ? 'Kemadruma Moon (With Kendra Cancellation)' : 'Kemadruma Moon (Uncancelled)',
    titleHi: cancelled ? 'केमद्रुम चंद्र (केंद्र भंग सहित)' : 'केमद्रुम चंद्र (बिना भंग)',
    detailEn: cancelled
      ? `Moon in ${moon.signName} lacks 2nd/12th support, but Kendra planets soften public-sentiment volatility.`
      : `Moon in ${moon.signName} has no planets in 2nd/12th or Kendras — signals public unrest or fragile popular backing.`,
    detailHi: cancelled
      ? `${moon.signName} में चंद्र के 2/12वें ग्रह नहीं हैं, परंतु केंद्र ग्रह जन-असंतोष को संतुलित करते हैं।`
      : `${moon.signName} में चंद्र के दोनों ओर व केंद्र में ग्रह न होने से जनमानस में अस्थिरता या समर्थन में कमी के संकेत।`,
  };
}

function checkSeventhVsLagna(chart: MediniMomentCalculation): MundaneDiagnosticFinding | null {
  const lagnaSign = chart.ascendantSignIndex;
  const seventhSign = (lagnaSign + 6) % 12;
  const lagnaLord = SIGNS[lagnaSign].lord as SevenPlanetId;
  const seventhLord = SIGNS[seventhSign].lord as SevenPlanetId;

  const lagnaOccupants = chart.planets.filter((p) => p.signIndex === lagnaSign);
  const seventhOccupants = chart.planets.filter((p) => p.signIndex === seventhSign);

  const scoreHouse = (lord: SevenPlanetId, occupants: typeof chart.planets): number => {
    let score = 0;
    for (const occ of occupants) {
      if (NATURAL_BENEFICS.has(occ.id)) score += 2;
      if (HARD_MALEFICS.has(occ.id)) score -= 1;
    }
    const lordBody = chart.planets.find((p) => p.id === lord);
    if (lordBody) {
      if (lordBody.signIndex === EXALTATION_SIGN[lord] || OWN_SIGNS[lord]?.includes(lordBody.signIndex)) score += 2;
      if (lordBody.signIndex === DEBILITATION_SIGN[lord]) score -= 2;
      if ([1, 4, 7, 10].includes(lordBody.houseNumber)) score += 1;
      if ([6, 8, 12].includes(lordBody.houseNumber)) score -= 2;
    }
    return score;
  };

  const lagnaScore = scoreHouse(lagnaLord, lagnaOccupants);
  const seventhScore = scoreHouse(seventhLord, seventhOccupants);

  if (seventhScore >= lagnaScore + 2) {
    return {
      id: 'seventh-vs-lagna',
      severity: 'alert',
      titleEn: '7th House Stronger Than Lagna (Opposition / Coalition Leverage)',
      titleHi: 'लग्न की तुलना में सप्तम भाव प्रबल (विपक्ष / गठबंधन दबाव)',
      detailEn: `7th house (${SIGNS[seventhSign].name}, lord ${seventhLord}) outscores Lagna (${SIGNS[lagnaSign].name}, lord ${lagnaLord}) — allies or opposition hold strong bargaining power.`,
      detailHi: `सप्तम भाव (${SIGNS[seventhSign].name}, स्वामी ${seventhLord}) लग्न (${SIGNS[lagnaSign].name}) से अधिक बली है — गठबंधन या विपक्ष का दबाव प्रबल रहेगा।`,
    };
  }
  return null;
}

function checkPaapKartari(chart: MediniMomentCalculation): MundaneDiagnosticFinding[] {
  const findings: MundaneDiagnosticFinding[] = [];
  const targets = [
    { house: 1, labelEn: 'Lagna (1H)', labelHi: 'लग्न (प्रथम भाव)' },
    { house: 10, labelEn: '10th House (Executive)', labelHi: 'दशम भाव (शासन)' },
  ];

  for (const t of targets) {
    const signIdx = (chart.ascendantSignIndex + t.house - 1) % 12;
    const prevSign = (signIdx + 11) % 12;
    const nextSign = (signIdx + 1) % 12;

    const prevMalefics = chart.planets.filter((p) => p.signIndex === prevSign && HARD_MALEFICS.has(p.id));
    const nextMalefics = chart.planets.filter((p) => p.signIndex === nextSign && HARD_MALEFICS.has(p.id));
    const hasBeneficRelief = chart.planets.some((p) => p.signIndex === signIdx && NATURAL_BENEFICS.has(p.id));

    if (prevMalefics.length > 0 && nextMalefics.length > 0 && !hasBeneficRelief) {
      findings.push({
        id: `paap-kartari-${t.house}`,
        severity: 'watch',
        titleEn: `Paap Kartari Yoga on ${t.labelEn}`,
        titleHi: `${t.labelHi} पर पाप कर्तरी योग`,
        detailEn: `${t.labelEn} (${SIGNS[signIdx].name}) is hemmed between ${prevMalefics.map((p) => p.id).join('/')} and ${nextMalefics.map((p) => p.id).join('/')} — constrains policy freedom.`,
        detailHi: `${t.labelHi} (${SIGNS[signIdx].name}) के दोनों ओर पाप ग्रह (${prevMalefics.map((p) => p.id).join('/')}, ${nextMalefics.map((p) => p.id).join('/')}) होने से कार्य-स्वतंत्रता पर दबाव।`,
      });
    }
  }
  return findings;
}

function checkMrityuBhaga(chart: MediniMomentCalculation): MundaneDiagnosticFinding | null {
  const hits: string[] = [];
  const lagnaDeg = chart.ascendantSidereal % 30;
  const lagnaMb = MRITYU_BHAGA_DEGREES.Lagna[chart.ascendantSignIndex];
  if (Math.abs(lagnaDeg - lagnaMb) <= 1.0) {
    hits.push(`Lagna (${lagnaDeg.toFixed(1)}° ~ MB ${lagnaMb}°)`);
  }

  for (const p of chart.planets) {
    const table = MRITYU_BHAGA_DEGREES[p.id];
    if (!table) continue;
    const deg = p.siderealLongitude % 30;
    const mbDeg = table[p.signIndex];
    if (Math.abs(deg - mbDeg) <= 1.0) {
      hits.push(`${p.id} (${deg.toFixed(1)}° ~ MB ${mbDeg}°)`);
    }
  }

  if (hits.length === 0) return null;
  return {
    id: 'mrityu-bhaga',
    severity: 'alert',
    titleEn: `Mrityu Bhaga Degree Sensitivity (${hits.length})`,
    titleHi: `मृत्यु भाग अंश संवेदनशीलता (${hits.length})`,
    detailEn: `Sensitive critical degrees active: ${hits.join(', ')} — requires heightened crisis vigilance.`,
    detailHi: `संवेदनशील मृत्यु भाग अंश सक्रिय: ${hits.join(', ')} — संकट प्रबंधन में सतर्कता आवश्यक।`,
  };
}

function checkPlanetClusters(chart: MediniMomentCalculation): MundaneDiagnosticFinding | null {
  const bySign = new Map<number, string[]>();
  for (const p of chart.planets) {
    const list = bySign.get(p.signIndex) || [];
    list.push(p.id);
    bySign.set(p.signIndex, list);
  }

  const clusters: string[] = [];
  for (const [signIdx, list] of bySign.entries()) {
    if (list.length >= 4) {
      clusters.push(`${SIGNS[signIdx].name} (${list.length}: ${list.join(', ')})`);
    }
  }
  if (clusters.length === 0) return null;

  return {
    id: 'planet-cluster',
    severity: 'watch',
    titleEn: '4+ Planet Sign Cluster (High Volatility Concentration)',
    titleHi: 'एक राशि में 4+ ग्रह युति (तीव्र घटनाक्रम योग)',
    detailEn: `Concentrated planetary gathering in ${clusters.join('; ')} — amplifies abrupt collective shifts.`,
    detailHi: `${clusters.join('; ')} में बहु-ग्रह युति से आकस्मिक व बड़े सामाजिक/राजनीतिक बदलावों के संकेत।`,
  };
}

function computeJaiminiMundaneSummary(chart: MediniMomentCalculation, utcMs: number): JaiminiMundaneDashaSummary {
  const ascSign = chart.ascendantSignIndex;
  const trikonaSigns = [
    SIGNS[ascSign].name,
    SIGNS[(ascSign + 4) % 12].name,
    SIGNS[(ascSign + 8) % 12].name,
  ];
  // Mandooka (frog-leap): 3rd sign jump from Lagna or 7th
  const mandookaFocusSign = SIGNS[(ascSign + 2) % 12].name;

  try {
    const planetsList: BodyPosition[] = chart.planets.map((p) => ({
      id: p.id as PlanetId,
      shortLabel: p.id.slice(0, 2),
      tropicalLongitude: p.tropicalLongitude,
      longitude: p.siderealLongitude,
      latitude: 0,
      signIndex: p.signIndex,
      signName: p.signName,
      sanskritName: SIGNS[p.signIndex].sanskrit,
      degreeInSign: p.siderealLongitude % 30,
      dms: p.dms,
      shortDms: p.dms,
      nakshatraIndex: p.nakshatraIndex,
      nakshatraName: p.nakshatraName,
      pada: p.pada,
      nakshatraLord: 'Sun',
      signLord: SIGNS[p.signIndex].lord as SevenPlanetId,
      subLord: 'Sun',
      isRetrograde: p.isRetrograde,
      isCombust: false,
      isVargottama: false,
      speedDegPerDay: p.speedDegPerDay,
      houseNumber: p.houseNumber,
      rasiHouseNumber: p.houseNumber,
      dignity: 'Neutral',
    }));

    const fakeChartData = {
      utcIso: new Date(utcMs).toISOString(),
      utcMs,
      ascendant: {
        id: 'Asc',
        shortLabel: 'Asc',
        tropicalLongitude: chart.ascendantSidereal,
        longitude: chart.ascendantSidereal,
        latitude: 0,
        signIndex: chart.ascendantSignIndex,
        signName: chart.ascendantSignName,
        sanskritName: SIGNS[chart.ascendantSignIndex].sanskrit,
        degreeInSign: chart.ascendantSidereal % 30,
        dms: chart.ascendantDms,
        shortDms: chart.ascendantDms,
        nakshatraIndex: 0,
        nakshatraName: '',
        pada: 1,
        nakshatraLord: 'Sun',
        signLord: SIGNS[chart.ascendantSignIndex].lord as SevenPlanetId,
        subLord: 'Sun',
        isRetrograde: false,
        isCombust: false,
        isVargottama: false,
        speedDegPerDay: 0,
        houseNumber: 1,
        rasiHouseNumber: 1,
        dignity: 'Neutral',
      } as BodyPosition,
      planets: planetsList,
    } as unknown as ChartData;

    const periods = computeCharaDasha(fakeChartData);
    const nowMs = Date.now();
    const active =
      periods.find((p) => Date.parse(p.startDate) <= nowMs && Date.parse(p.endDate) > nowMs) || periods[0];

    return {
      activeCharaSign: active ? active.signName : SIGNS[ascSign].name,
      activeCharaYears: active ? `${active.years} yrs (${active.startDate.slice(0, 4)}–${active.endDate.slice(0, 4)})` : '—',
      trikonaSigns,
      mandookaFocusSign,
    };
  } catch {
    return {
      activeCharaSign: SIGNS[ascSign].name,
      activeCharaYears: '—',
      trikonaSigns,
      mandookaFocusSign,
    };
  }
}

const ADHOMUKHA_NAKSHATRAS = new Set([
  'Ashlesha',
  'Mula',
  'Vishakha',
  'Krittika',
  'Purva Phalguni',
  'Purva Ashadha',
  'Purva Bhadrapada',
]);

const WEEKDAY_LORDS: readonly string[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

function reduceChaldean(n: number): number {
  let val = Math.abs(Math.floor(n));
  while (val > 9) {
    val = String(val)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return val;
}

export function computeChaldeanDateReduction(utcMs: number): ChaldeanDateReduction {
  const dt = new Date(utcMs);
  const d = dt.getUTCDate();
  const m = dt.getUTCMonth() + 1;
  const y = dt.getUTCFullYear();
  const daySum = reduceChaldean(d);
  const fullDateSum = reduceChaldean(d + m + y);
  const riskNums = new Set([4, 8, 9]);
  const is489Alert = riskNums.has(daySum) && riskNums.has(fullDateSum);

  return {
    daySum,
    fullDateSum,
    is489Alert,
    summaryEn: `Day ${daySum} · Full Date ${fullDateSum}${is489Alert ? ' (4–8–9 high-volatility overlap)' : ''}`,
    summaryHi: `तिथि अंक ${daySum} · पूर्ण तिथि अंक ${fullDateSum}${is489Alert ? ' (4–8–9 संवेदनशील संयोग)' : ''}`,
  };
}

export function computePanchakam(chart: MediniMomentCalculation, utcMs: number): PanchakamResult {
  const sun = chart.planets.find((p) => p.id === 'Sun');
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const dt = new Date(utcMs);
  const weekdayIdx = dt.getUTCDay(); // 0=Sun..6=Sat -> 1..7
  const weekday1 = weekdayIdx + 1;

  let tithi15 = 1;
  if (sun && moon) {
    const diff = ((moon.siderealLongitude - sun.siderealLongitude) % 360 + 360) % 360;
    const tithi30 = Math.floor(diff / 12) + 1;
    tithi15 = tithi30 > 15 ? tithi30 - 15 : tithi30;
  }

  const nak1 = (moon?.nakshatraIndex ?? 0) + 1;
  const lagna1 = chart.ascendantSignIndex + 1;
  const remainder = (weekday1 + tithi15 + nak1 + lagna1) % 9;

  const PANCHAKAM_NAMES: Record<number, { en: string; hi: string }> = {
    1: { en: 'Mrityu Panchakam', hi: 'मृत्यु पंचक' },
    2: { en: 'Agni Panchakam (Fire/Engine Risk)', hi: 'अग्नि पंचक (अग्नि/तकनीकी जोखिम)' },
    4: { en: 'Raja Panchakam', hi: 'राज पंचक' },
    6: { en: 'Chora Panchakam (Travel/Aviation Caution)', hi: 'चोर पंचक (यात्रा/उड़ान सावधानी)' },
    8: { en: 'Roga Panchakam', hi: 'रोग पंचक' },
  };
  const label = PANCHAKAM_NAMES[remainder] || { en: 'Shubha / Neutral Panchakam', hi: 'शुभ / सामान्य पंचक' };
  const weekdayLord = WEEKDAY_LORDS[weekdayIdx];
  const weekdayLordBody = chart.planets.find((p) => p.id === weekdayLord);

  return {
    remainder,
    nameEn: label.en,
    nameHi: label.hi,
    isTravelRisk: remainder === 6 || remainder === 1 || remainder === 2,
    adhomukhaNakshatra: Boolean(moon && ADHOMUKHA_NAKSHATRAS.has(moon.nakshatraName)),
    weekdayLordRetrograde: Boolean(weekdayLordBody?.isRetrograde),
  };
}

function checkTravelLossAxis(chart: MediniMomentCalculation): MundaneDiagnosticFinding | null {
  const axisHouses = new Set([3, 8, 9, 12]);
  const axisMalefics = chart.planets.filter((p) => axisHouses.has(p.houseNumber) && HARD_MALEFICS.has(p.id));
  if (axisMalefics.length < 3) return null;

  return {
    id: 'travel-loss-axis',
    severity: 'alert',
    titleEn: `3H–9H–12H–8H Travel & Crisis Axis Activated (${axisMalefics.length} Malefics)`,
    titleHi: `3–9–12–8 यात्रा व संकट अक्ष सक्रिय (${axisMalefics.length} क्रूर ग्रह)`,
    detailEn: `Malefics (${axisMalefics.map((p) => `${p.id} in ${p.houseNumber}H`).join(', ')}) cluster along the transit/transport/loss axis.`,
    detailHi: `परिवहन व हानि अक्ष पर क्रूर ग्रह (${axisMalefics.map((p) => `${p.id} (${p.houseNumber}भाव)`).join(', ')}) स्थित हैं।`,
  };
}

function isAfflictedHouseOrLord(
  chart: MediniMomentCalculation,
  houseNum: number,
): { triggered: boolean; summaryEn: string; summaryHi: string } {
  const signIdx = (chart.ascendantSignIndex + houseNum - 1) % 12;
  const lord = SIGNS[signIdx].lord as SevenPlanetId;
  const occupants = chart.planets.filter((p) => p.houseNumber === houseNum && HARD_MALEFICS.has(p.id));
  const lordBody = chart.planets.find((p) => p.id === lord);
  const lordInDusthana = Boolean(lordBody && [6, 8, 12].includes(lordBody.houseNumber));
  const lordWithMalefic = Boolean(
    lordBody &&
      chart.planets.some((p) => p.id !== lord && p.signIndex === lordBody.signIndex && HARD_MALEFICS.has(p.id)),
  );
  const triggered = occupants.length > 0 || lordInDusthana || lordWithMalefic;
  const partsEn: string[] = [];
  if (occupants.length > 0) partsEn.push(`${occupants.map((o) => o.id).join('/')} in ${houseNum}H`);
  if (lordInDusthana && lordBody) partsEn.push(`lord ${lord} in ${lordBody.houseNumber}H`);
  if (lordWithMalefic && lordBody) partsEn.push(`lord ${lord} with malefic`);

  return {
    triggered,
    summaryEn: partsEn.length > 0 ? partsEn.join('; ') : `${houseNum}H & lord ${lord} clear`,
    summaryHi: partsEn.length > 0 ? partsEn.join('; ') : `${houseNum}वां भाव व स्वामी ${lord} संतुलित`,
  };
}

export function evaluateChaitraLeadershipRisk(chart: MediniMomentCalculation): ChaitraLeadershipRiskReport {
  const h10 = isAfflictedHouseOrLord(chart, 10);
  const h4 = isAfflictedHouseOrLord(chart, 4);
  const h8 = isAfflictedHouseOrLord(chart, 8);

  const sun = chart.planets.find((p) => p.id === 'Sun');
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const lagnaLord = SIGNS[chart.ascendantSignIndex].lord;
  const tenthLord = SIGNS[(chart.ascendantSignIndex + 9) % 12].lord;

  const luminaryRules = lagnaLord === 'Sun' || lagnaLord === 'Moon' || tenthLord === 'Sun' || tenthLord === 'Moon';
  const luminaryIn1Or10 =
    Boolean(sun && (sun.houseNumber === 1 || sun.houseNumber === 10 || sun.houseNumber === 7 || sun.houseNumber === 4)) ||
    Boolean(moon && (moon.houseNumber === 1 || moon.houseNumber === 10 || moon.houseNumber === 7 || moon.houseNumber === 4));
  const pacTriggered = luminaryRules || luminaryIn1Or10;

  // Navamsha D9 10th house check
  const lagnaD9Sign = Math.floor(((chart.ascendantSidereal % 30) / (30 / 9)) + chart.ascendantSignIndex * 9) % 12;
  const d9TenthSign = (lagnaD9Sign + 9) % 12;
  const navamsha10HAfflicted = chart.planets.some((p) => {
    if (!HARD_MALEFICS.has(p.id)) return false;
    const pD9 = Math.floor(((p.siderealLongitude % 30) / (30 / 9)) + p.signIndex * 9) % 12;
    return pD9 === d9TenthSign;
  });

  const conditions: LeadershipRiskCondition[] = [
    {
      id: 'c1-10h',
      labelEn: '10th House / Lord (Executive & Head of State)',
      labelHi: 'दशम भाव / दशमेश (शासन व राष्ट्राध्यक्ष)',
      triggered: h10.triggered,
      detailEn: h10.summaryEn,
      detailHi: h10.summaryHi,
    },
    {
      id: 'c2-4h',
      labelEn: '4th House / Lord (Seat of Power & Cabinet)',
      labelHi: 'चतुर्थ भाव / चतुर्थेश (सिंहासन व मंत्रिमंडल)',
      triggered: h4.triggered,
      detailEn: h4.summaryEn,
      detailHi: h4.summaryHi,
    },
    {
      id: 'c3-8h',
      labelEn: '8th House / Lord (Sudden Crisis / Transition)',
      labelHi: 'अष्टम भाव / अष्टमेश (आकस्मिक संकट / परिवर्तन)',
      triggered: h8.triggered,
      detailEn: h8.summaryEn,
      detailHi: h8.summaryHi,
    },
    {
      id: 'c4-pac',
      labelEn: 'Sun/Moon P.A.C. Link with Lagna or 10th',
      labelHi: 'सूर्य/चंद्र का लग्न या दशम से संबंध (P.A.C.)',
      triggered: pacTriggered,
      detailEn: pacTriggered
        ? 'Sun or Moon connects with Lagna/10H axis (authority activation).'
        : 'Luminaries are detached from Lagna/10H axis.',
      detailHi: pacTriggered
        ? 'सूर्य या चंद्र लग्न/दशम अक्ष से संबद्ध हैं (सत्ता सक्रियण)।'
        : 'सूर्य व चंद्र लग्न/दशम अक्ष से पृथक हैं।',
    },
  ];

  const triggeredCount = conditions.filter((c) => c.triggered).length;
  const riskLevel: 'Low' | 'Moderate' | 'Elevated' =
    triggeredCount >= 3 ? 'Elevated' : triggeredCount === 2 ? 'Moderate' : 'Low';

  return {
    triggeredCount,
    riskLevel,
    conditions,
    navamsha10HAfflicted,
  };
}

export function evaluateMundaneChartDiagnostics(
  chart: MediniMomentCalculation,
  utcMs: number,
): MundaneChartDiagnosticsReport {
  const findings: MundaneDiagnosticFinding[] = [];
  const kemadruma = checkKemadrumaMoon(chart);
  if (kemadruma) findings.push(kemadruma);

  const seventh = checkSeventhVsLagna(chart);
  if (seventh) findings.push(seventh);

  findings.push(...checkPaapKartari(chart));

  const mrityu = checkMrityuBhaga(chart);
  if (mrityu) findings.push(mrityu);

  const cluster = checkPlanetClusters(chart);
  if (cluster) findings.push(cluster);

  const travelAxis = checkTravelLossAxis(chart);
  if (travelAxis) findings.push(travelAxis);

  return {
    findings,
    jaimini: computeJaiminiMundaneSummary(chart, utcMs),
    panchakam: computePanchakam(chart, utcMs),
    chaldeanDate: computeChaldeanDateReduction(utcMs),
  };
}
