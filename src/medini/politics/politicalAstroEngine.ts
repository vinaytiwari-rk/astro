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

const BENEFICS = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);
const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu']);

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

  const targetSbc = SBC_28_NAKSHATRAS[params.sbcNakshatraIndex] || SBC_28_NAKSHATRAS[0];
  let sbcMaleficHits = 0;
  let sbcBeneficHits = 0;
  for (const tp of liveSnap.planets) {
    const tNakIdx = siderealLonToSbc28Index(tp.siderealLongitude);
    const tNak = SBC_28_NAKSHATRAS[tNakIdx];
    const hitsTarget = tNakIdx === targetSbc.index || (tNak ? tNak.vedhaTargets.includes(targetSbc.index) : false);
    if (!hitsTarget) continue;
    if (MALEFICS.has(tp.id) || tp.id === 'Sun') sbcMaleficHits += 1;
    else if (BENEFICS.has(tp.id)) sbcBeneficHits += 1;
  }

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
