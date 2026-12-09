import { computeMediniSamvatsara, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { SBC_28_NAKSHATRAS, siderealLonToSbc28Index } from '../classical/sarvatobhadraEngine';
import type { PoliticalRssDecision } from '../intelligence/politicalRssEngine';
import type { MediniSettings } from '../types';
import type { PoliticalPartyEntry, PoliticalPersonEntry } from './politicalCatalog';

export type PoliticalStance = 'Positive' | 'Mixed' | 'Caution';

export interface PoliticalEntityOutlook {
  entityId: string;
  stance: PoliticalStance;
  referenceMoonSign: string;
  referenceMoonSignIndex: number;
  referenceSunSign: string;
  referenceAscendant: string | null; // null when timePrecision !== 'verified_time'
  sbcNakshatraName: string;
  sbcMaleficHits: number;
  sbcBeneficHits: number;
  headlineEn: string;
  headlineHi: string;
  factorsEn: string[];
  factorsHi: string[];
  timeConfidenceNoteEn: string;
  timeConfidenceNoteHi: string;
}

export interface DecisionTimingSnapshot {
  decisionId: string;
  moonSign: string;
  moonNakshatra: string;
  sunSign: string;
  grahaYuddhaCount: number;
  tone: PoliticalStance;
  summaryEn: string;
  summaryHi: string;
}

export interface EntityDecisionAstroAnalysis {
  decisionId: string;
  tone: PoliticalStance;
  moonSign: string;
  moonNakshatra: string;
  houseFromRefMoon: number;
  domainHouseEn: string;
  domainHouseHi: string;
  analysisEn: string;
  analysisHi: string;
}

const BENEFICS = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);
const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu']);

function computeSbcVedhaHits(
  planets: ReadonlyArray<{ id: string; siderealLongitude: number }>,
  sbcNakshatraIndex: number,
) {
  const targetSbc = SBC_28_NAKSHATRAS[sbcNakshatraIndex] || SBC_28_NAKSHATRAS[0];
  let sbcMaleficHits = 0;
  let sbcBeneficHits = 0;
  for (const tp of planets) {
    const tNakIdx = siderealLonToSbc28Index(tp.siderealLongitude);
    const tNak = SBC_28_NAKSHATRAS[tNakIdx];
    const hitsTarget = tNakIdx === targetSbc.index || (tNak ? tNak.vedhaTargets.includes(targetSbc.index) : false);
    if (!hitsTarget) continue;
    if (MALEFICS.has(tp.id) || tp.id === 'Sun') sbcMaleficHits += 1;
    else if (BENEFICS.has(tp.id)) sbcBeneficHits += 1;
  }
  return { targetSbc, sbcMaleficHits, sbcBeneficHits };
}

function houseFromMoon(moonSignIdx: number, transitSignIdx: number): number {
  return ((transitSignIdx - moonSignIdx + 12) % 12) + 1;
}

function ordinalEn(n: number): string {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function evaluateTransitAndSbc(params: {
  entityId: string;
  refUtcMs: number;
  lat: number;
  lon: number;
  tz: string;
  offsetMinutes: number;
  timePrecision: 'verified_time' | 'date_only_noon' | 'unverified';
  sbcNakshatraIndex: number;
  settings: MediniSettings;
  nowUtcMs: number;
  labelEn: string;
  labelHi: string;
}): PoliticalEntityOutlook {
  const refSnap = computeMediniSnapshot({
    utcMs: params.refUtcMs,
    latitude: params.lat,
    longitude: params.lon,
    timezone: params.tz,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });

  const liveSnap = computeMediniSnapshot({
    utcMs: params.nowUtcMs,
    latitude: params.lat,
    longitude: params.lon,
    timezone: params.tz,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });

  const samvatsara = computeMediniSamvatsara({
    year: new Date(params.nowUtcMs).getUTCFullYear(),
    ayanamsha: params.settings.ayanamsa,
    offsetMinutes: params.offsetMinutes,
  });

  const refMoon = refSnap.planets.find((p) => p.id === 'Moon');
  const refSun = refSnap.planets.find((p) => p.id === 'Sun');
  const refMoonIdx = refMoon?.signIndex ?? 0;

  const { targetSbc, sbcMaleficHits, sbcBeneficHits } = computeSbcVedhaHits(
    liveSnap.planets,
    params.sbcNakshatraIndex,
  );

  let positivePts = 0;
  let cautionPts = 0;
  const factorsEn: string[] = [];
  const factorsHi: string[] = [];

  // 1. Jupiter & Venus transits relative to reference Moon
  const jup = liveSnap.planets.find((p) => p.id === 'Jupiter');
  if (jup) {
    const h = houseFromMoon(refMoonIdx, jup.signIndex);
    if ([2, 5, 7, 9, 11].includes(h)) {
      positivePts += 2;
      factorsEn.push(`Jupiter transiting ${ordinalEn(h)} from reference Moon (${jup.signName}): supportive for alliances, legitimacy & expansion.`);
      factorsHi.push(`बृहस्पति संदर्भ चंद्र से ${h}वें भाव (${jup.signName}) में हैं: गठबंधन, साख व विस्तार के लिए सहयोगी।`);
    } else if ([6, 8, 12].includes(h)) {
      cautionPts += 1;
      factorsEn.push(`Jupiter in ${ordinalEn(h)} from reference Moon (${jup.signName}): requires careful policy consensus and resource management.`);
      factorsHi.push(`बृहस्पति संदर्भ चंद्र से ${h}वें भाव (${jup.signName}) में हैं: नीतिगत सहमति और संसाधन प्रबंधन में सावधानी आवश्यक।`);
    }
  }

  // 2. Saturn & Rahu transits relative to reference Moon
  const sat = liveSnap.planets.find((p) => p.id === 'Saturn');
  if (sat) {
    const h = houseFromMoon(refMoonIdx, sat.signIndex);
    if ([3, 6, 11].includes(h)) {
      positivePts += 2;
      factorsEn.push(`Saturn in ${ordinalEn(h)} from reference Moon (${sat.signName}): strengthens organizational discipline and electoral endurance.`);
      factorsHi.push(`शनि संदर्भ चंद्र से ${h}वें भाव (${sat.signName}) में हैं: संगठनात्मक अनुशासन और दीर्घकालिक मजबूती का संकेत।`);
    } else if ([1, 4, 8, 12].includes(h)) {
      cautionPts += 2;
      factorsEn.push(`Saturn in ${ordinalEn(h)} from reference Moon (${sat.signName}): signals administrative friction, public scrutiny, or restructuring.`);
      factorsHi.push(`शनि संदर्भ चंद्र से ${h}वें भाव (${sat.signName}) में हैं: प्रशासनिक दबाव, जन-समीक्षा या पुनर्गठन के संकेत।`);
    }
  }

  const rahu = liveSnap.planets.find((p) => p.id === 'Rahu');
  if (rahu) {
    const h = houseFromMoon(refMoonIdx, rahu.signIndex);
    if ([1, 7, 8, 10].includes(h)) {
      cautionPts += 1;
      factorsEn.push(`Rahu in ${ordinalEn(h)} from reference Moon (${rahu.signName}): sudden narrative shifts or unexpected political realignments possible.`);
      factorsHi.push(`राहु संदर्भ चंद्र से ${h}वें भाव (${rahu.signName}) में हैं: अचानक राजनीतिक समीकरण या नीतिगत मोड़ की संभावना।`);
    }
  }

  // 3. SBC Vedha
  if (sbcMaleficHits > sbcBeneficHits) {
    cautionPts += 1;
    factorsEn.push(`Nakshatra Vedha pressure on ${targetSbc.nameEn} (${sbcMaleficHits} challenging vs ${sbcBeneficHits} supportive).`);
    factorsHi.push(`${targetSbc.nameHi} नक्षत्र पर वेध दबाव (${sbcMaleficHits} चुनौतीपूर्ण बनाम ${sbcBeneficHits} सहयोगी)।`);
  } else if (sbcBeneficHits > sbcMaleficHits) {
    positivePts += 1;
    factorsEn.push(`Protective Nakshatra Vedha on ${targetSbc.nameEn} (${sbcBeneficHits} supportive vs ${sbcMaleficHits} challenging).`);
    factorsHi.push(`${targetSbc.nameHi} नक्षत्र पर शुभ वेध संरक्षण (${sbcBeneficHits} सहयोगी बनाम ${sbcMaleficHits} चुनौतीपूर्ण)।`);
  }

  // 4. Annual Raja/Mantri alignment
  if (BENEFICS.has(samvatsara.rajaLord)) positivePts += 1;
  if (MALEFICS.has(samvatsara.rajaLord) && MALEFICS.has(samvatsara.mantriLord)) cautionPts += 1;

  // 5. Graha Yuddha alert
  if (liveSnap.grahaYuddhaActive.length > 0) {
    cautionPts += 1;
    const pair = `${liveSnap.grahaYuddhaActive[0].planetA}-${liveSnap.grahaYuddhaActive[0].planetB}`;
    factorsEn.push(`Active planetary war (${pair}) elevates sharp coalition or leadership contention.`);
    factorsHi.push(`सक्रिय ग्रह युद्ध (${pair}) से गठबंधन या नेतृत्व स्तर पर तीखी प्रतिस्पर्धा के संकेत।`);
  }

  const stance: PoliticalStance =
    positivePts >= cautionPts + 2 ? 'Positive' : cautionPts >= positivePts + 2 ? 'Caution' : 'Mixed';

  const headlineEn =
    stance === 'Positive'
      ? `${params.labelEn}: Constructive momentum and organizational support.`
      : stance === 'Caution'
        ? `${params.labelEn}: Elevated scrutiny, coalition friction, or testing decisions.`
        : `${params.labelEn}: Balanced phase combining opportunities with strategic challenges.`;

  const headlineHi =
    stance === 'Positive'
      ? `${params.labelHi}: अनुकूल गति और संगठनात्मक मजबूती का समय।`
      : stance === 'Caution'
        ? `${params.labelHi}: अतिरिक्त सतर्कता, गठबंधन दबाव या कठिन निर्णयों का समय।`
        : `${params.labelHi}: अवसर और चुनौतियों का मिला-जुला दौर।`;

  const hasExactTime = params.timePrecision === 'verified_time';
  const timeConfidenceNoteEn = hasExactTime
    ? `Exact time verified (${refSnap.ascendantSignName} Ascendant included alongside Moon & Nakshatra transits).`
    : 'Date-only reference (exact birth/founding time unverified — Ascendant omitted; evaluated via Moon sign & Nakshatra transits).';
  const timeConfidenceNoteHi = hasExactTime
    ? `सटीक समय सत्यापित (${refSnap.ascendantSignName} लग्न, चंद्र व नक्षत्र गोचर सहित विश्लेषण)।`
    : 'केवल तिथि आधारित संदर्भ (सटीक समय उपलब्ध न होने से लग्न छोड़ा गया है; चंद्र व नक्षत्र गोचर पर आधारित)।';

  return {
    entityId: params.entityId,
    stance,
    referenceMoonSign: refMoon?.signName ?? 'Unknown',
    referenceMoonSignIndex: refMoonIdx,
    referenceSunSign: refSun?.signName ?? 'Unknown',
    referenceAscendant: hasExactTime ? refSnap.ascendantSignName : null,
    sbcNakshatraName: targetSbc.nameEn,
    sbcMaleficHits,
    sbcBeneficHits,
    headlineEn,
    headlineHi,
    factorsEn,
    factorsHi,
    timeConfidenceNoteEn,
    timeConfidenceNoteHi,
  };
}

export function evaluatePartyMomentum(
  party: PoliticalPartyEntry,
  settings: MediniSettings,
  utcMs: number = Date.now(),
): PoliticalEntityOutlook {
  const parsed = Date.parse(party.foundationDateIso);
  return evaluateTransitAndSbc({
    entityId: party.partyId,
    refUtcMs: Number.isFinite(parsed) ? parsed : Date.UTC(1980, 0, 1),
    lat: party.latitude,
    lon: party.longitude,
    tz: party.timezone,
    offsetMinutes: party.offsetMinutes,
    timePrecision: party.timePrecision,
    sbcNakshatraIndex: party.sbcNakshatraIndex,
    settings,
    nowUtcMs: utcMs,
    labelEn: `${party.shortCode} (${party.scope === 'national' ? 'National' : 'Regional'})`,
    labelHi: `${party.shortCode} (${party.scope === 'national' ? 'राष्ट्रीय' : 'क्षेत्रीय'})`,
  });
}

export function evaluatePersonDecisionWindow(
  person: PoliticalPersonEntry,
  settings: MediniSettings,
  utcMs: number = Date.now(),
): PoliticalEntityOutlook {
  const parsed = Date.parse(person.referenceDateIso);
  return evaluateTransitAndSbc({
    entityId: person.personId,
    refUtcMs: Number.isFinite(parsed) ? parsed : Date.UTC(2024, 0, 1),
    lat: person.latitude,
    lon: person.longitude,
    tz: person.timezone,
    offsetMinutes: person.offsetMinutes,
    timePrecision: person.timePrecision,
    sbcNakshatraIndex: person.sbcNakshatraIndex,
    settings,
    nowUtcMs: utcMs,
    labelEn: person.nameEn,
    labelHi: person.nameHi,
  });
}

export function evaluateDecisionSnapshot(
  decision: PoliticalRssDecision,
  settings: MediniSettings,
): DecisionTimingSnapshot {
  const ms = Date.parse(decision.publishedAtUtc);
  const snap = computeMediniSnapshot({
    utcMs: Number.isFinite(ms) ? ms : Date.now(),
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    utcOffsetMinutes: 330,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });

  const moon = snap.planets.find((p) => p.id === 'Moon');
  const sun = snap.planets.find((p) => p.id === 'Sun');
  const mars = snap.planets.find((p) => p.id === 'Mars');
  const saturn = snap.planets.find((p) => p.id === 'Saturn');

  const moonNak = moon?.nakshatraName ?? 'Ashwini';
  const sameSignMalefic =
    (mars && moon && mars.signIndex === moon.signIndex) ||
    (saturn && moon && saturn.signIndex === moon.signIndex);

  const nakLords = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const moonNakLord = moon ? nakLords[moon.nakshatraIndex % 9] : 'Ketu';

  const tone: PoliticalStance =
    snap.grahaYuddhaActive.length > 0 || sameSignMalefic
      ? 'Caution'
      : ['Jupiter', 'Venus', 'Mercury'].includes(moonNakLord)
        ? 'Positive'
        : 'Mixed';

  return {
    decisionId: decision.id,
    moonSign: moon?.signName ?? 'Aries',
    moonNakshatra: moonNak,
    sunSign: sun?.signName ?? 'Aries',
    grahaYuddhaCount: snap.grahaYuddhaActive.length,
    tone,
    summaryEn: `Published under Moon in ${moon?.signName ?? 'Aries'} (${moonNak}), Sun in ${sun?.signName ?? 'Aries'}.`,
    summaryHi: `प्रकाशन समय: चंद्र ${moon?.signName ?? 'Aries'} (${moonNak}) में, सूर्य ${sun?.signName ?? 'Aries'} में।`,
  };
}

function classifyDecisionHouse(decision: PoliticalRssDecision): { en: string; hi: string; riskBias: number } {
  const txt = `${decision.title} ${decision.summary}`.toLowerCase();
  if (/\b(riot|security|lapse|attack|arrest|convict|accuse|deface|hurl|clash|probe|scam|scandal)\b/.test(txt)) {
    return {
      en: '6th/8th/12th House (Conflict, Security & Controversy)',
      hi: '6ठा/8वां/12वां भाव (विवाद, सुरक्षा व प्रतिद्वंद्वी संघर्ष)',
      riskBias: 1,
    };
  }
  if (decision.decisionCategory === 'judicial_ec_action' || /\b(court|stay|bail|verdict|judge|tribunal|ec)\b/.test(txt)) {
    return {
      en: '6th/9th House (Judiciary, Legal Relief & Dharma)',
      hi: '6ठा/9वां भाव (न्यायालय, विधिक स्थिति व धर्म)',
      riskBias: 0,
    };
  }
  if (decision.decisionCategory === 'alliance_split' || /\b(coalition|ally|delimitation|seat|vote|mp|mla|cm|chief minister|pitch)\b/.test(txt)) {
    return {
      en: '7th/11th House (Alliances, Seat Equations & Gains)',
      hi: '7वां/11वां भाव (गठबंधन, सीट समीकरण व लाभ)',
      riskBias: 0,
    };
  }
  if (decision.decisionCategory === 'election_campaign' || /\b(rally|campaign|manifesto|yatra|speech|turns \d+)\b/.test(txt)) {
    return {
      en: '3rd/4th/10th House (Mass Outreach, Public Mood & Authority)',
      hi: '3रा/4था/10वां भाव (जनसंपर्क, जनभावना व नेतृत्व)',
      riskBias: 0,
    };
  }
  if (decision.decisionCategory === 'policy_bill' || decision.decisionCategory === 'appointment_resignation') {
    return {
      en: '1st/10th House (Governance, Policy & Executive Standing)',
      hi: '1ला/10वां भाव (शासन, नीति व कार्यकारी प्रतिष्ठा)',
      riskBias: 0,
    };
  }
  return {
    en: '10th/11th House (Public Standing & Political Discourse)',
    hi: '10वां/11वां भाव (सार्वजनिक छवि व राजनीतिक विमर्श)',
    riskBias: 0,
  };
}

/**
 * Evaluates an RSS decision's publication chart directly against a party or leader's
 * reference Moon sign, SBC Nakshatra Vedha, and Medini house significations.
 */
export function evaluateDecisionForEntity(
  decision: PoliticalRssDecision,
  outlook: PoliticalEntityOutlook,
  sbcNakshatraIndex: number,
  settings: MediniSettings,
): EntityDecisionAstroAnalysis {
  const ms = Date.parse(decision.publishedAtUtc);
  const snap = computeMediniSnapshot({
    utcMs: Number.isFinite(ms) ? ms : Date.now(),
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    utcOffsetMinutes: 330,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });

  const moon = snap.planets.find((p) => p.id === 'Moon');
  const mars = snap.planets.find((p) => p.id === 'Mars');
  const saturn = snap.planets.find((p) => p.id === 'Saturn');
  const jupiter = snap.planets.find((p) => p.id === 'Jupiter');
  const rahu = snap.planets.find((p) => p.id === 'Rahu');

  const moonSign = moon?.signName ?? 'Aries';
  const moonNak = moon?.nakshatraName ?? 'Ashwini';
  const houseFromRefMoon = moon ? houseFromMoon(outlook.referenceMoonSignIndex, moon.signIndex) : 1;
  const domain = classifyDecisionHouse(decision);
  const { targetSbc, sbcMaleficHits, sbcBeneficHits } = computeSbcVedhaHits(snap.planets, sbcNakshatraIndex);

  const favMoonHouses = [1, 3, 6, 10, 11];
  const toughMoonHouses = [4, 8, 12];

  let pos = favMoonHouses.includes(houseFromRefMoon) ? 1 : 0;
  let neg = toughMoonHouses.includes(houseFromRefMoon) ? 1 : 0;
  neg += domain.riskBias;
  if (snap.grahaYuddhaActive.length > 0) neg += 1;
  if (sbcMaleficHits > sbcBeneficHits) neg += 1;
  else if (sbcBeneficHits > sbcMaleficHits) pos += 1;

  const moonConjoinedMalefic =
    (mars && moon && mars.signIndex === moon.signIndex) ||
    (saturn && moon && saturn.signIndex === moon.signIndex) ||
    (rahu && moon && rahu.signIndex === moon.signIndex);
  if (moonConjoinedMalefic) neg += 1;

  const tone: PoliticalStance = neg > pos ? 'Caution' : pos > neg ? 'Positive' : 'Mixed';

  const moonHouseNoteEn = favMoonHouses.includes(houseFromRefMoon)
    ? `Gochar Moon in ${ordinalEn(houseFromRefMoon)} from ref Moon (${outlook.referenceMoonSign}) favors momentum & visibility.`
    : toughMoonHouses.includes(houseFromRefMoon)
      ? `Gochar Moon in ${ordinalEn(houseFromRefMoon)} from ref Moon (${outlook.referenceMoonSign}) indicates friction, scrutiny or defensive handling.`
      : `Gochar Moon in ${ordinalEn(houseFromRefMoon)} from ref Moon (${outlook.referenceMoonSign}) keeps focus on negotiation & messaging.`;

  const moonHouseNoteHi = favMoonHouses.includes(houseFromRefMoon)
    ? `गोचर चंद्र संदर्भ चंद्र (${outlook.referenceMoonSign}) से ${houseFromRefMoon}वें भाव में होने से गति व दृश्यता को बल।`
    : toughMoonHouses.includes(houseFromRefMoon)
      ? `गोचर चंद्र संदर्भ चंद्र (${outlook.referenceMoonSign}) से ${houseFromRefMoon}वें भाव में होने से दबाव, जांच या सतर्कता का संकेत।`
      : `गोचर चंद्र संदर्भ चंद्र (${outlook.referenceMoonSign}) से ${houseFromRefMoon}वें भाव में संवाद व संतुलन पर केंद्रित।`;

  const sbcNoteEn =
    sbcMaleficHits > 0 || sbcBeneficHits > 0
      ? ` SBC Vedha on ${targetSbc.nameEn}: ${sbcBeneficHits} benefic / ${sbcMaleficHits} malefic.`
      : '';
  const sbcNoteHi =
    sbcMaleficHits > 0 || sbcBeneficHits > 0
      ? ` सर्वतोभद्र वेध (${targetSbc.nameEn}): ${sbcBeneficHits} शुभ / ${sbcMaleficHits} क्रूर।`
      : '';

  const extraEn: string[] = [];
  const extraHi: string[] = [];
  if (jupiter) {
    const jh = houseFromMoon(outlook.referenceMoonSignIndex, jupiter.signIndex);
    if ([2, 5, 7, 9, 11].includes(jh)) {
      extraEn.push(`Jupiter (${ordinalEn(jh)}) cushions fallout`);
      extraHi.push(`गुरु (${jh}वां) संभाल दे रहे हैं`);
    }
  }
  if (mars && moon && mars.signIndex === moon.signIndex) {
    extraEn.push('Mars-Moon conjunction sharpens rhetoric');
    extraHi.push('मंगल-चंद्र युति से तीखी प्रतिक्रिया');
  }
  if (snap.grahaYuddhaActive.length > 0) {
    extraEn.push(`Graha Yuddha (${snap.grahaYuddhaActive.length}) heightens rivalry`);
    extraHi.push(`ग्रह युद्ध (${snap.grahaYuddhaActive.length}) से प्रतिस्पर्धा तीव्र`);
  }

  return {
    decisionId: decision.id,
    tone,
    moonSign,
    moonNakshatra: moonNak,
    houseFromRefMoon,
    domainHouseEn: domain.en,
    domainHouseHi: domain.hi,
    analysisEn: `${domain.en} · Event Moon ${moonSign} (${moonNak}). ${moonHouseNoteEn}${sbcNoteEn}${extraEn.length ? ` ${extraEn.join('; ')}.` : ''}`,
    analysisHi: `${domain.hi} · घटना चंद्र ${moonSign} (${moonNak})। ${moonHouseNoteHi}${sbcNoteHi}${extraHi.length ? ` ${extraHi.join('; ')}।` : ''}`,
  };
}
