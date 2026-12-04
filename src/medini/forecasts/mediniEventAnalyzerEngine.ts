import { SIGNS } from '../../astro/constants';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  computeMediniEclipsesForYear,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  type MediniEclipseRecord,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { evaluateMediniBookRulebook, type MediniBookRulebookReport } from '../classical/mediniBookRulebookEngine';
import { evaluateMundaneChartDiagnostics, type MundaneChartDiagnosticsReport } from '../classical/mundaneChartDiagnostics';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import {
  buildEventTimeHorizonForecasts,
  computeDynamicDepartmentImpacts,
  computeDynamicGeoImpacts,
  getPlanetDignityTag,
  type EventDepartmentImpact,
  type EventGeoImpact,
  type EventTimeHorizonForecasts,
} from './mediniEventHorizonEngine';

export type EventAnalyzerType =
  | 'auto'
  | 'politics_governance'
  | 'war_conflict'
  | 'disaster_earthquake'
  | 'economy_market'
  | 'weather_agriculture'
  | 'transport_accident'
  | 'public_health';

export interface EventHouseAnalysis {
  houseNumber: number;
  domainEn: string;
  domainHi: string;
  signName: string;
  lord: string;
  occupants: string[];
  interpretationEn: string;
  interpretationHi: string;
}

export interface EventSignAnalysis {
  signIndex: number;
  signName: string;
  elementEn: string;
  modalityEn: string;
  occupants: string[];
  mundaneFocusEn: string;
  mundaneFocusHi: string;
}

export interface EventPlanetAnalysis {
  planetId: string;
  signName: string;
  dms: string;
  nakshatraName: string;
  pada: number;
  houseNumber: number;
  isRetrograde: boolean;
  mundaneRoleEn: string;
  mundaneRoleHi: string;
}

export interface CustomMediniEventReport {
  detectedType: Exclude<EventAnalyzerType, 'auto'>;
  eventUtcIso: string;
  snapshot: MediniMomentCalculation;
  samvatsaraNameEn: string;
  samvatsaraNameHi: string;
  rajaLord: string;
  mantriLord: string;
  houseAnalyses: EventHouseAnalysis[];
  signAnalyses: EventSignAnalysis[];
  planetAnalyses: EventPlanetAnalysis[];
  techniquesAppliedEn: string[];
  techniquesAppliedHi: string[];
  nearbyEclipses: MediniEclipseRecord[];
  bookRulebook: MediniBookRulebookReport;
  diagnostics: MundaneChartDiagnosticsReport;
  departments: EventDepartmentImpact[];
  geoImpacts: EventGeoImpact[];
  horizons: EventTimeHorizonForecasts;
  overallTone: 'Positive' | 'Mixed' | 'Caution';
  synthesisEn: string;
  synthesisHi: string;
}

const MUNDANE_HOUSES: Array<{ en: string; hi: string }> = [
  { en: '1st · Nation, Public Mood & General Welfare', hi: 'प्रथम · राष्ट्र, जनमानस व सामान्य स्थिति' },
  { en: '2nd · National Treasury, Currency & Prices', hi: 'द्वितीय · राजकोष, मुद्रा व बाज़ार भाव' },
  { en: '3rd · Transport, Media & Neighboring States', hi: 'तृतीय · परिवहन, संचार व पड़ोसी संबंध' },
  { en: '4th · Agriculture, Land, Weather & Opposition', hi: 'चतुर्थ · कृषि, भूमि, मौसम व विपक्ष' },
  { en: '5th · Capital Markets, Youth & Diplomacy', hi: 'पंचम · शेयर बाज़ार, युवा व कूटनीति' },
  { en: '6th · Armed Forces, Public Health & Debt', hi: 'षष्ठ · सेना, जन-स्वास्थ्य व ऋण' },
  { en: '7th · Foreign Relations, Treaties & War', hi: 'सप्तम · विदेश संबंध, संधि व संघर्ष' },
  { en: '8th · Calamities, Mortality & Sudden Shocks', hi: 'अष्टम · आपदा, संकट व आकस्मिक घटनाएँ' },
  { en: '9th · Judiciary, Law, Religion & Maritime Trade', hi: 'नवम · न्यायपालिका, कानून व समुद्री व्यापार' },
  { en: '10th · Government, Head of State & Authority', hi: 'दशम · शासन, राष्ट्राध्यक्ष व प्रशासन' },
  { en: '11th · Parliament, Allies & National Gains', hi: 'एकादश · संसद, सहयोगी व राष्ट्रीय लाभ' },
  { en: '12th · Secret Enemies, Losses & Hospitals', hi: 'द्वादश · गुप्त विरोध, व्यय व चिकित्सालय' },
];

const PLANET_ROLES: Record<string, { en: string; hi: string }> = {
  Sun: { en: 'Sovereign leadership, executive authority & state prestige', hi: 'राष्ट्राध्यक्ष, प्रशासनिक तेज व सत्ता' },
  Moon: { en: 'Public sentiment, masses, agriculture & water resources', hi: 'जनता, मन, कृषि व जल संसाधन' },
  Mars: { en: 'Military, police, fire, border tension & engineering', hi: 'सेना, पुलिस, अग्नि, सीमा तनाव व ऊर्जा' },
  Mercury: { en: 'Trade, currency, markets, media & diplomatic communication', hi: 'व्यापार, मुद्रा, बाज़ार, मीडिया व संवाद' },
  Jupiter: { en: 'Judiciary, treasury expansion, wisdom & peaceful treaties', hi: 'न्याय, राजकोष, धर्म व शांति संधि' },
  Venus: { en: 'Diplomacy, alliances, luxury commodities & public harmony', hi: 'कूटनीति, गठबंधन, समृद्धि व सामाजिक सौहार्द' },
  Saturn: { en: 'Labor, infrastructure, mining, delays & structural discipline', hi: 'श्रम, अवसंरचना, खनन, विलंब व अनुशासन' },
  Rahu: { en: 'Sudden disruption, foreign/tech shifts, storms & mass agitation', hi: 'आकस्मिक उथल-पुथल, तकनीकी मोड़ व जन-आंदोलन' },
  Ketu: { en: 'Hidden crises, epidemics, border secrecy & sudden reversals', hi: 'गुप्त संकट, महामारी, रहस्य व आकस्मिक परिवर्तन' },
};

const SIGN_ELEMENTS = ['Fire (Agni)', 'Earth (Prithvi)', 'Air (Vayu)', 'Water (Jala)'];
const SIGN_MODALITIES = ['Movable (Chara)', 'Fixed (Sthira)', 'Dual (Dwiswabhava)'];
const MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

export function detectEventTypeFromDescription(description: string): Exclude<EventAnalyzerType, 'auto'> {
  const t = description.toLowerCase();
  if (/(war|attack|missile|border|military|strike|conflict|treaty|ceasefire|troop)/.test(t)) return 'war_conflict';
  if (/(earthquake|quake|tsunami|flood|cyclone|landslide|volcano|storm|disaster|tremor)/.test(t)) return 'disaster_earthquake';
  if (/(election|cabinet|oath|parliament|minister|prime minister|president|bill|court|verdict|party|government|resign)/.test(t)) return 'politics_governance';
  if (/(market|stock|nifty|sensex|inflation|rbi|bank|gdp|gold|oil|tariff|currency|budget|economy|crash)/.test(t)) return 'economy_market';
  if (/(monsoon|rain|drought|crop|harvest|wheat|rice|weather|heatwave|agriculture)/.test(t)) return 'weather_agriculture';
  if (/(plane|flight|train|rail|ship|accident|derail|crash|bridge|highway|aviation)/.test(t)) return 'transport_accident';
  if (/(pandemic|virus|outbreak|epidemic|hospital|health|vaccine|disease)/.test(t)) return 'public_health';
  return 'politics_governance';
}

export function analyzeCustomMediniEvent(input: {
  eventType: EventAnalyzerType;
  dateIso: string;
  timeHms: string;
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetMinutes: number;
  description: string;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
}): CustomMediniEventReport {
  const detectedType =
    input.eventType === 'auto' ? detectEventTypeFromDescription(input.description) : input.eventType;

  const normalizedTime = input.timeHms.length === 5 ? `${input.timeHms}:00` : input.timeHms || '12:00:00';
  const { utcMs } = resolveUtcFromBirth(
    input.dateIso,
    normalizedTime,
    input.timezone || 'Asia/Kolkata',
    input.utcOffsetMinutes,
  );
  const dt = new Date(utcMs);
  const year = dt.getUTCFullYear();

  const snapshot = computeMediniSnapshot({
    utcMs,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    utcOffsetMinutes: input.utcOffsetMinutes,
    ayanamsha: input.ayanamsa,
    nodeMode: input.nodeMode,
  });

  const samvatsara = computeMediniSamvatsara({
    year,
    ayanamsha: input.ayanamsa,
    offsetMinutes: input.utcOffsetMinutes,
  });

  const sbc = computeSarvatobhadraReport({
    utcMs,
    ayanamsha: input.ayanamsa,
    nodeMode: input.nodeMode,
  });

  const bookRulebook = evaluateMediniBookRulebook({
    year,
    monthZeroIndexed: dt.getUTCMonth(),
    utcMs,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    utcOffsetMinutes: input.utcOffsetMinutes,
    ayanamsha: input.ayanamsa,
    nodeMode: input.nodeMode,
  });

  const nearbyEclipses = computeMediniEclipsesForYear({
    year,
    latitude: input.latitude,
    longitude: input.longitude,
    ayanamsha: input.ayanamsa,
    nodeMode: input.nodeMode,
    offsetMinutes: input.utcOffsetMinutes,
  }).filter((ec) => Math.abs(Date.parse(ec.peakUtcIso) - utcMs) <= 14 * 86_400_000);

  const houseAnalyses: EventHouseAnalysis[] = Array.from({ length: 12 }, (_, idx) => {
    const houseNumber = idx + 1;
    const signIdx = (snapshot.ascendantSignIndex + idx) % 12;
    const signName = SIGNS[signIdx].name;
    const lord = SIGNS[signIdx].lord;
    const lordBody = snapshot.planets.find((p) => p.id === lord);
    const lordDignity = lordBody ? getPlanetDignityTag(lord, lordBody.signIndex) : 'Neutral';
    const lordLocEn = lordBody
      ? `Lord ${lord} (${lordDignity}${lordBody.isRetrograde ? ', Retro' : ''}) is in ${lordBody.houseNumber}H (${lordBody.signName}).`
      : `Lord ${lord} governs ${signName}.`;
    const lordLocHi = lordBody
      ? `भावेश ${lord} (${lordDignity}${lordBody.isRetrograde ? ', वक्री' : ''}) ${lordBody.houseNumber}वें भाव (${lordBody.signName}) में हैं।`
      : `भावेश ${lord} (${signName})।`;

    const occupants = snapshot.planets.filter((p) => p.houseNumber === houseNumber).map((p) => p.id);
    const dom = MUNDANE_HOUSES[idx];
    const malCount = occupants.filter((id) => MALEFICS.has(id)).length;
    const benCount = occupants.filter((id) => !MALEFICS.has(id)).length;

    const interpretationEn =
      occupants.length === 0
        ? `Unoccupied ${signName}; ${lordLocEn} Results manifest through ${lord}'s house (${lordBody?.houseNumber || '—'}H).`
        : malCount > benCount
          ? `Occupied by ${occupants.join(', ')} (${malCount} malefic vs ${benCount} benefic): intense pressure, scrutiny, or sudden action in this sector. ${lordLocEn}`
          : `Occupied by ${occupants.join(', ')} (${benCount} benefic): constructive momentum and institutional support. ${lordLocEn}`;

    const interpretationHi =
      occupants.length === 0
        ? `रिक्त ${signName}; ${lordLocHi} इस भाव का फल ${lord} के भाव (${lordBody?.houseNumber || '—'}वां) से प्राप्त होगा।`
        : malCount > benCount
          ? `${occupants.join(', ')} स्थित हैं: इस क्षेत्र में तीव्र दबाव, समीक्षा या आकस्मिक घटनाक्रम के संकेत। ${lordLocHi}`
          : `${occupants.join(', ')} स्थित हैं: इस क्षेत्र में सहयोगी व संतुलित परिणामों के संकेत। ${lordLocHi}`;

    return {
      houseNumber,
      domainEn: dom.en,
      domainHi: dom.hi,
      signName,
      lord,
      occupants,
      interpretationEn,
      interpretationHi,
    };
  });

  const SIGN_DIRECTIONS = ['East', 'South', 'West', 'North'];
  const signAnalyses: EventSignAnalysis[] = SIGNS.map((signInfo, signIndex) => {
    const signName = signInfo.name;
    const occupants = snapshot.planets.filter((p) => p.signIndex === signIndex).map((p) => p.id);
    const elementEn = SIGN_ELEMENTS[signIndex % 4];
    const modalityEn = SIGN_MODALITIES[signIndex % 3];
    const dir = SIGN_DIRECTIONS[signIndex % 4];
    return {
      signIndex,
      signName,
      elementEn,
      modalityEn,
      occupants,
      mundaneFocusEn:
        occupants.length > 0
          ? `Ruled by ${signInfo.lord} (${dir} sector) · Activated by ${occupants.join(', ')} (${elementEn}, ${modalityEn}).`
          : `Ruled by ${signInfo.lord} (${dir} sector) · Unoccupied (${elementEn}, ${modalityEn}).`,
      mundaneFocusHi:
        occupants.length > 0
          ? `स्वामी ${signInfo.lord} (${dir} दिशा) · ${occupants.join(', ')} द्वारा सक्रिय (${elementEn}, ${modalityEn})।`
          : `स्वामी ${signInfo.lord} (${dir} दिशा) · रिक्त राशि (${elementEn}, ${modalityEn})।`,
    };
  });

  const planetAnalyses: EventPlanetAnalysis[] = snapshot.planets.map((p) => {
    const role = PLANET_ROLES[p.id] || { en: 'General mundane indicator', hi: 'सामान्य मेदिनी संकेतक' };
    const dignity = getPlanetDignityTag(p.id, p.signIndex);
    return {
      planetId: p.id,
      signName: p.signName,
      dms: p.dms,
      nakshatraName: p.nakshatraName,
      pada: p.pada,
      houseNumber: p.houseNumber,
      isRetrograde: p.isRetrograde,
      mundaneRoleEn: `[${dignity}] ${role.en}`,
      mundaneRoleHi: `[${dignity}] ${role.hi}`,
    };
  });

  const diagnostics = evaluateMundaneChartDiagnostics(snapshot, utcMs);
  const departments = computeDynamicDepartmentImpacts(snapshot, detectedType);
  const geoImpacts = computeDynamicGeoImpacts({
    utcMs,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    offsetMinutes: input.utcOffsetMinutes,
    ayanamsa: input.ayanamsa,
    nodeMode: input.nodeMode,
    sbc,
  });
  const horizons = buildEventTimeHorizonForecasts({
    utcMs,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    offsetMinutes: input.utcOffsetMinutes,
    ayanamsa: input.ayanamsa,
    nodeMode: input.nodeMode,
    placeName: input.placeName,
    detectedType,
    snapshot,
    samvatsaraNameEn: samvatsara.samvatsaraNameEn,
    samvatsaraNameHi: samvatsara.samvatsaraNameHi,
    rajaLord: samvatsara.rajaLord,
    mantriLord: samvatsara.mantriLord,
    nearbyEclipses,
    diagnostics,
    geoImpacts,
    departments,
  });

  const techniquesAppliedEn: string[] = [
    `Event Lagna: ${snapshot.ascendantSignName} (${snapshot.ascendantDms}) at ${input.placeName}`,
    `Samvatsara: ${samvatsara.samvatsaraNameEn} · Raja: ${samvatsara.rajaLord}, Mantri: ${samvatsara.mantriLord}`,
    `Moon Nakshatra: ${snapshot.planets.find((p) => p.id === 'Moon')?.nakshatraName || '—'}`,
    `Panchakam (Muhurta): ${diagnostics.panchakam.nameEn} (rem ${diagnostics.panchakam.remainder})${diagnostics.panchakam.adhomukhaNakshatra ? ' · Adhomukha Nakshatra' : ''}${diagnostics.panchakam.weekdayLordRetrograde ? ' · Weekday Lord Retrograde' : ''}`,
    `Chaldean Date Pattern: ${diagnostics.chaldeanDate.summaryEn}`,
    `Jaimini Chara Dasha Focus: ${diagnostics.jaimini.activeCharaSign} (${diagnostics.jaimini.activeCharaYears}) · Trikona: ${diagnostics.jaimini.trikonaSigns.join('/')}`,
    `Active Planetary Wars (Graha Yuddha): ${snapshot.grahaYuddhaActive.length > 0 ? snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ') : 'None'}`,
    `Nearby Eclipses (±14 days): ${nearbyEclipses.length > 0 ? nearbyEclipses.map((e) => `${e.kind} (${e.localDateDmy})`).join(', ') : 'None'}`,
    `Sarvatobhadra Chakra Active Hits: ${sbc.hits.length} total Vedha links evaluated`,
    ...diagnostics.findings.map((f) => `${f.titleEn}: ${f.detailEn}`),
  ];

  const techniquesAppliedHi: string[] = [
    `घटना लग्न: ${snapshot.ascendantSignName} (${snapshot.ascendantDms}) — ${input.placeName}`,
    `संवत्सर: ${samvatsara.samvatsaraNameHi} · राजा: ${samvatsara.rajaLord}, मंत्री: ${samvatsara.mantriLord}`,
    `चंद्र नक्षत्र: ${snapshot.planets.find((p) => p.id === 'Moon')?.nakshatraName || '—'}`,
    `पंचक (मुहूर्त): ${diagnostics.panchakam.nameHi} (शेष ${diagnostics.panchakam.remainder})${diagnostics.panchakam.adhomukhaNakshatra ? ' · अधोमुख नक्षत्र' : ''}${diagnostics.panchakam.weekdayLordRetrograde ? ' · वारेश वक्री' : ''}`,
    `तिथि अंक (Chaldean): ${diagnostics.chaldeanDate.summaryHi}`,
    `जैमिनी चर दशा संकेत: ${diagnostics.jaimini.activeCharaSign} (${diagnostics.jaimini.activeCharaYears}) · त्रिकोण: ${diagnostics.jaimini.trikonaSigns.join('/')}`,
    `सक्रिय ग्रह युद्ध: ${snapshot.grahaYuddhaActive.length > 0 ? snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ') : 'कोई नहीं'}`,
    `निकटवर्ती ग्रहण (±14 दिन): ${nearbyEclipses.length > 0 ? nearbyEclipses.map((e) => `${e.kind} (${e.localDateDmy})`).join(', ') : 'कोई नहीं'}`,
    `सर्वतोभद्र चक्र सक्रिय वेध: ${sbc.hits.length} वेध प्रभाव जाँचे गए`,
    ...diagnostics.findings.map((f) => `${f.titleHi}: ${f.detailHi}`),
  ];

  const stressSignals =
    (snapshot.grahaYuddhaActive.length > 0 ? 2 : 0) +
    (nearbyEclipses.length > 0 ? 2 : 0) +
    diagnostics.findings.filter((f) => f.severity === 'alert').length * 2 +
    diagnostics.findings.filter((f) => f.severity === 'watch').length +
    snapshot.planets.filter((p) => [1, 7, 8, 10].includes(p.houseNumber) && MALEFICS.has(p.id)).length;
  const supportSignals = snapshot.planets.filter(
    (p) => [1, 4, 5, 9, 10, 11].includes(p.houseNumber) && !MALEFICS.has(p.id),
  ).length;

  const overallTone: 'Positive' | 'Mixed' | 'Caution' =
    stressSignals >= supportSignals + 2 ? 'Caution' : supportSignals >= stressSignals + 2 ? 'Positive' : 'Mixed';

  const moonSnap = snapshot.planets.find((p) => p.id === 'Moon');
  const lagnaLordName = SIGNS[snapshot.ascendantSignIndex].lord;
  const lagnaLordSnap = snapshot.planets.find((p) => p.id === lagnaLordName);
  const tenthLordName = SIGNS[(snapshot.ascendantSignIndex + 9) % 12].lord;
  const tenthLordSnap = snapshot.planets.find((p) => p.id === tenthLordName);
  const tenthOccupants = snapshot.planets.filter((p) => p.houseNumber === 10).map((p) => p.id);

  const synthesisEn =
    `Event Chart Reading (${detectedType.replace(/_/g, ' ')} at ${input.placeName}): ` +
    `${snapshot.ascendantSignName} Lagna rises with Lagna lord ${lagnaLordName} in ${lagnaLordSnap?.houseNumber || '—'}H (${lagnaLordSnap?.signName || '—'}), ` +
    `while Moon transits ${moonSnap?.signName || '—'} (${moonSnap?.nakshatraName || '—'}, ${moonSnap?.houseNumber || '—'}H) and 10th lord ${tenthLordName} sits in ${tenthLordSnap?.houseNumber || '—'}H` +
    `${tenthOccupants.length > 0 ? ` with ${tenthOccupants.join(', ')} in 10H` : ''}. ` +
    `Jaimini Chara Dasha activates ${diagnostics.jaimini.activeCharaSign} and Muhurta Panchakam registers ${diagnostics.panchakam.nameEn}. ` +
    `${diagnostics.findings.length > 0 ? `Key classical flags: ${diagnostics.findings.map((f) => f.titleEn).join('; ')}. ` : ''}` +
    `Balance: ${stressSignals} stress vs ${supportSignals} supportive factors (${overallTone} outlook).`;

  const synthesisHi =
    `घटना कुंडली विश्लेषण (${detectedType.replace(/_/g, ' ')} — ${input.placeName}): ` +
    `${snapshot.ascendantSignName} लग्न उदित है तथा लग्नेश ${lagnaLordName} ${lagnaLordSnap?.houseNumber || '—'}वें भाव (${lagnaLordSnap?.signName || '—'}) में हैं। ` +
    `चंद्रमा ${moonSnap?.signName || '—'} (${moonSnap?.nakshatraName || '—'}, ${moonSnap?.houseNumber || '—'}वां भाव) में और दशमेश ${tenthLordName} ${tenthLordSnap?.houseNumber || '—'}वें भाव में स्थित हैं। ` +
    `जैमिनी चर दशा ${diagnostics.jaimini.activeCharaSign} व पंचक ${diagnostics.panchakam.nameHi} सक्रिय हैं। ` +
    `संतुलन: ${stressSignals} दबाव बनाम ${supportSignals} शुभ कारक (${overallTone})।`;

  return {
    detectedType,
    eventUtcIso: new Date(utcMs).toISOString(),
    snapshot,
    samvatsaraNameEn: samvatsara.samvatsaraNameEn,
    samvatsaraNameHi: samvatsara.samvatsaraNameHi,
    rajaLord: samvatsara.rajaLord,
    mantriLord: samvatsara.mantriLord,
    houseAnalyses,
    signAnalyses,
    planetAnalyses,
    techniquesAppliedEn,
    techniquesAppliedHi,
    nearbyEclipses,
    bookRulebook,
    diagnostics,
    departments,
    geoImpacts,
    horizons,
    overallTone,
    synthesisEn,
    synthesisHi,
  };
}
