import { DEBILITATION_SIGN, EXALTATION_SIGN, OWN_SIGNS, SIGNS, VARA_INFO } from '../../astro/constants';
import type { AyanamsaId, NodeMode, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniEclipseRecord,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { computeKoormaFullReport } from '../classical/koormaAndSudarshanaEngine';
import {
  evaluateChaitraLeadershipRisk,
  type MundaneChartDiagnosticsReport,
} from '../classical/mundaneChartDiagnostics';
import { computeNavVarshCabinet } from '../classical/navVarshCabinetEngine';
import type { SarvatobhadraReport } from '../classical/sarvatobhadraEngine';

export interface EventDepartmentImpact {
  departmentEn: string;
  departmentHi: string;
  divisionEn: string;
  divisionHi: string;
  driverPlanets: string[];
  stance: 'Supportive' | 'Watch' | 'High Alert';
  rationaleEn: string;
  rationaleHi: string;
}

export interface EventGeoImpact {
  directionEn: string;
  directionHi: string;
  statesAndCitiesEn: string;
  statesAndCitiesHi: string;
  triggerReasonEn: string;
  triggerReasonHi: string;
  severity: 'support' | 'watch' | 'alert';
}

export interface EventTimeHorizonForecasts {
  dailyEn: string;
  dailyHi: string;
  weeklyEn: string;
  weeklyHi: string;
  monthlyEn: string;
  monthlyHi: string;
  yearlyEn: string;
  yearlyHi: string;
}

const DEPARTMENT_MATRIX: Record<
  string,
  {
    deptEn: string;
    deptHi: string;
    divEn: string;
    divHi: string;
  }
> = {
  Sun: {
    deptEn: 'Executive Office, PMO & Cabinet Secretariat',
    deptHi: 'कार्यपालिका, पीएमओ व मंत्रिमंडल सचिवालय',
    divEn: 'Central Administration, Constitutional Authorities & PSU Leadership',
    divHi: 'केंद्रीय प्रशासन, संवैधानिक पद व सार्वजनिक उपक्रम',
  },
  Moon: {
    deptEn: 'Home Affairs, Public Welfare & Water Resources',
    deptHi: 'गृह मंत्रालय, जन-कल्याण व जल संसाधन',
    divEn: 'Public Sentiment, Food Supply, Coastal & Civil Administration',
    divHi: 'जनमानस, खाद्य आपूर्ति, तटीय व नागरिक प्रशासन',
  },
  Mars: {
    deptEn: 'Defence, Armed Forces & Emergency Response',
    deptHi: 'रक्षा मंत्रालय, सशस्त्र बल व आपातकालीन सेवाएँ',
    divEn: 'Border Security, Police, Fire Services, Power & Heavy Engineering',
    divHi: 'सीमा सुरक्षा, पुलिस, अग्निशमन, ऊर्जा व भारी अभियांत्रिकी',
  },
  Mercury: {
    deptEn: 'Finance Markets, Telecom, Railways & Civil Aviation ATC',
    deptHi: 'वित्त बाज़ार, दूरसंचार, रेलवे व विमानन एटीसी',
    divEn: 'Banking/SEBI, Media/IT Networks, Trade & Transport Routing',
    divHi: 'बैंकिंग/सेबी, मीडिया/आईटी नेटवर्क, व्यापार व परिवहन प्रबंधन',
  },
  Jupiter: {
    deptEn: 'Law & Justice, Judiciary, Parliament & Treasury',
    deptHi: 'विधि एवं न्याय, न्यायपालिका, संसद व राजकोष',
    divEn: 'Supreme/High Courts, Legislative Bills, RBI Policy & Education',
    divHi: 'उच्चतम/उच्च न्यायालय, विधायी विधेयक, आरबीआई नीति व शिक्षा',
  },
  Venus: {
    deptEn: 'External Affairs, Commerce & Civil Infrastructure',
    deptHi: 'विदेश मंत्रालय, वाणिज्य व नागरिक अवसंरचना',
    divEn: 'Diplomatic Treaties, Tourism, Aviation Carriers & Urban Housing',
    divHi: 'कूटनीतिक संधियाँ, पर्यटन, विमानन सेवाएँ व शहरी आवास',
  },
  Saturn: {
    deptEn: 'Agriculture, Labour, Mining & Surface Transport',
    deptHi: 'कृषि, श्रम, खनन व सड़क परिवहन',
    divEn: 'Farmers Welfare, Rural Economy, Steel/Coal & Judicial Delays',
    divHi: 'किसान कल्याण, ग्रामीण अर्थव्यवस्था, इस्पात/कोयला व न्यायिक प्रक्रिया',
  },
  Rahu: {
    deptEn: 'Cybersecurity, Disaster Management (NDMA) & Emerging Tech',
    deptHi: 'साइबर सुरक्षा, आपदा प्रबंधन (NDMA) व उभरती तकनीक',
    divEn: 'Intelligence, AI/Digital Platforms, Sudden Disruptions & Foreign Flows',
    divHi: 'खुफिया तंत्र, डिजिटल प्लेटफॉर्म, आकस्मिक व्यवधान व विदेशी प्रवाह',
  },
  Ketu: {
    deptEn: 'Aviation/Accident Investigation, Border Intelligence & Health',
    deptHi: 'विमानन/दुर्घटना जाँच, सीमा खुफिया व जन-स्वास्थ्य',
    divEn: 'AAIB/Forensic Audits, Epidemics, Secrecy & Sudden Policy Reversals',
    divHi: 'तकनीकी जाँच (AAIB), महामारी, गोपनीय विषय व आकस्मिक मोड़',
  },
};

export function getPlanetDignityTag(planetId: string, signIndex: number): 'Exalted' | 'Own Sign' | 'Debilitated' | 'Neutral' {
  const p = planetId as SevenPlanetId;
  if (EXALTATION_SIGN[p] === signIndex) return 'Exalted';
  if (OWN_SIGNS[p]?.includes(signIndex)) return 'Own Sign';
  if (DEBILITATION_SIGN[p] === signIndex) return 'Debilitated';
  return 'Neutral';
}

export function computeDynamicDepartmentImpacts(
  snapshot: MediniMomentCalculation,
  detectedType: string,
): EventDepartmentImpact[] {
  const malefics = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);
  const typeBoostPlanets: Record<string, string[]> = {
    politics_governance: ['Sun', 'Jupiter', 'Saturn', 'Rahu'],
    war_conflict: ['Mars', 'Saturn', 'Rahu', 'Sun'],
    disaster_earthquake: ['Saturn', 'Mars', 'Rahu', 'Moon'],
    economy_market: ['Mercury', 'Jupiter', 'Venus', 'Saturn'],
    weather_agriculture: ['Moon', 'Saturn', 'Jupiter', 'Mars'],
    transport_accident: ['Mercury', 'Mars', 'Saturn', 'Ketu'],
    public_health: ['Moon', 'Ketu', 'Saturn', 'Rahu'],
  };
  const prioritySet = new Set(typeBoostPlanets[detectedType] || ['Sun', 'Moon', 'Mars', 'Mercury']);

  return snapshot.planets
    .map((p) => {
      const meta = DEPARTMENT_MATRIX[p.id] || DEPARTMENT_MATRIX.Sun;
      const dignity = getPlanetDignityTag(p.id, p.signIndex);
      const inKendra = [1, 4, 7, 10].includes(p.houseNumber);
      const inDusthana = [6, 8, 12].includes(p.houseNumber);
      const inWar = snapshot.grahaYuddhaActive.some((g) => g.planetA === p.id || g.planetB === p.id);

      let score = prioritySet.has(p.id) ? 2 : 0;
      if (inKendra) score += 2;
      if (inDusthana) score += 2;
      if (p.isRetrograde) score += 1;
      if (inWar) score += 2;

      const isMalefic = malefics.has(p.id);
      const stance: EventDepartmentImpact['stance'] =
        inWar || (isMalefic && (inDusthana || p.isRetrograde)) || dignity === 'Debilitated'
          ? 'High Alert'
          : isMalefic || inDusthana || p.isRetrograde
            ? 'Watch'
            : 'Supportive';

      const rationaleEn = `${p.id} (${dignity}${p.isRetrograde ? ', Retrograde' : ''}) occupies ${p.houseNumber}H (${p.signName}, ${p.nakshatraName} pada ${p.pada})${inWar ? ' with active Graha Yuddha' : ''}.`;
      const rationaleHi = `${p.id} (${dignity}${p.isRetrograde ? ', वक्री' : ''}) ${p.houseNumber}वें भाव (${p.signName}, ${p.nakshatraName} पद ${p.pada}) में स्थित${inWar ? ' व ग्रह युद्ध में संलग्न' : ''} है।`;

      return {
        score,
        item: {
          departmentEn: meta.deptEn,
          departmentHi: meta.deptHi,
          divisionEn: meta.divEn,
          divisionHi: meta.divHi,
          driverPlanets: [p.id],
          stance,
          rationaleEn,
          rationaleHi,
        },
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.item);
}

export function computeDynamicGeoImpacts(params: {
  utcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
  sbc: SarvatobhadraReport;
}): EventGeoImpact[] {
  const koorma = computeKoormaFullReport({
    mode: 'dynamic_pvnr_lunar_ny',
    year: new Date(params.utcMs).getUTCFullYear(),
    customUtcMs: params.utcMs,
    anchorLabelEn: 'Event Location',
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    offsetMinutes: params.offsetMinutes,
  });

  const rankedZones = [...koorma.zones]
    .filter((z) => z.occupyingPlanets.length > 0 || z.vedhaPlanets.length > 0)
    .sort((a, b) => Math.abs(b.stressScore) - Math.abs(a.stressScore))
    .slice(0, 5);

  const impacts: EventGeoImpact[] = rankedZones.map((z) => {
    const severity: EventGeoImpact['severity'] =
      z.maleficVedhaCount >= 2 || z.stressScore <= -2 ? 'alert' : z.maleficVedhaCount >= 1 ? 'watch' : 'support';
    const occText = z.occupyingPlanets.length > 0 ? z.occupyingPlanets.join(', ') : 'Vedha aspect';
    const vedhaStars = z.vedhaPlanets.slice(0, 3).map((v) => `${v.planet}->${v.targetStar}`).join('; ');

    return {
      directionEn: `${z.labelEn} (${z.nakshatraNames.join(', ')})`,
      directionHi: `${z.labelHi} (${z.nakshatraNames.join(', ')})`,
      statesAndCitiesEn: z.modernRegionsEn,
      statesAndCitiesHi: z.modernRegionsHi,
      triggerReasonEn: `Occupied by ${occText}; ${z.maleficVedhaCount} malefic vs ${z.beneficVedhaCount} benefic Vedha hits${vedhaStars ? ` (${vedhaStars})` : ''}.`,
      triggerReasonHi: `स्थित ग्रह: ${occText}; ${z.maleficVedhaCount} क्रूर बनाम ${z.beneficVedhaCount} शुभ वेध${vedhaStars ? ` (${vedhaStars})` : ''}।`,
      severity,
    };
  });

  // Also append top stressed SBC countries if any
  const topSbc = params.sbc.countryScores
    .filter((c) => c.stressCount > 0 || c.supportCount > 0)
    .sort((a, b) => b.stressCount - a.stressCount)
    .slice(0, 2);

  for (const c of topSbc) {
    impacts.push({
      directionEn: `Global SBC Target: ${c.nameEn} (${c.nakshatraName})`,
      directionHi: `वैश्विक SBC लक्ष्य: ${c.nameHi} (${c.nakshatraName})`,
      statesAndCitiesEn: c.nameEn,
      statesAndCitiesHi: c.nameHi,
      triggerReasonEn: c.statusEn,
      triggerReasonHi: c.statusHi,
      severity: c.stressCount >= 2 ? 'alert' : 'watch',
    });
  }

  return impacts;
}

export function buildEventTimeHorizonForecasts(params: {
  utcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
  placeName: string;
  detectedType: string;
  snapshot: MediniMomentCalculation;
  samvatsaraNameEn: string;
  samvatsaraNameHi: string;
  rajaLord: string;
  mantriLord: string;
  nearbyEclipses: MediniEclipseRecord[];
  diagnostics: MundaneChartDiagnosticsReport;
  geoImpacts: EventGeoImpact[];
  departments: EventDepartmentImpact[];
}): EventTimeHorizonForecasts {
  const { snapshot, diagnostics, geoImpacts, departments } = params;
  const dt = new Date(params.utcMs);
  const weekdayIdx = dt.getUTCDay();
  const vara = VARA_INFO[weekdayIdx];
  const moon = snapshot.planets.find((p) => p.id === 'Moon');
  const sun = snapshot.planets.find((p) => p.id === 'Sun');
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');
  const jupiter = snapshot.planets.find((p) => p.id === 'Jupiter');

  const topGeoEn = geoImpacts
    .slice(0, 2)
    .map((g) => g.statesAndCitiesEn)
    .join('; ') || params.placeName;
  const topGeoHi = geoImpacts
    .slice(0, 2)
    .map((g) => g.statesAndCitiesHi)
    .join('; ') || params.placeName;
  const topDeptEn = departments
    .slice(0, 2)
    .map((d) => `${d.departmentEn} (${d.stance})`)
    .join('; ');
  const topDeptHi = departments
    .slice(0, 2)
    .map((d) => `${d.departmentHi} (${d.stance})`)
    .join('; ');

  // 1. DAILY (~100-125 words) — equal scale to Weekly
  const dailyEn =
    `On ${vara.name} (ruled by ${vara.lord}${diagnostics.panchakam.weekdayLordRetrograde ? ', retrograde' : ''}), ` +
    `the event chart activates ${snapshot.ascendantSignName} Lagna at ${params.placeName} with Moon in ${moon?.signName} (${moon?.nakshatraName}, ${moon?.houseNumber}H). ` +
    `Muhurta Panchakam registers ${diagnostics.panchakam.nameEn} (rem ${diagnostics.panchakam.remainder}), while the Chaldean date pattern shows ${diagnostics.chaldeanDate.summaryEn}. ` +
    `${diagnostics.findings.length > 0 ? `Key daily trigger: ${diagnostics.findings[0].titleEn}. ` : 'No acute Kemadruma or Mrityu Bhaga distortion is active today. '}` +
    `Immediate attention centers on ${topDeptEn}, with heightened sensitivity across ${topGeoEn}. Tactical decisions should prioritize clear verification before rapid administrative or market execution.`;

  const dailyHi =
    `${vara.sanskrit} (वारेश ${vara.lord}${diagnostics.panchakam.weekdayLordRetrograde ? ', वक्री' : ''}) को ${params.placeName} में ${snapshot.ascendantSignName} लग्न उदित है और चंद्रमा ${moon?.signName} (${moon?.nakshatraName}, ${moon?.houseNumber}वां भाव) में स्थित हैं। ` +
    `मुहूर्त में ${diagnostics.panchakam.nameHi} (शेष ${diagnostics.panchakam.remainder}) तथा तिथि अंक ${diagnostics.chaldeanDate.summaryHi} सक्रिय है। ` +
    `${diagnostics.findings.length > 0 ? `मुख्य दैनिक संकेत: ${diagnostics.findings[0].titleHi}। ` : 'आज कोई तीव्र मृत्यु भाग या केमद्रुम दोष सक्रिय नहीं है। '}` +
    `तत्काल प्रभाव ${topDeptHi} पर रहेगा तथा ${topGeoHi} क्षेत्रों में विशेष सतर्कता आवश्यक है। त्वरित प्रशासनिक या बाज़ार निर्णय से पहले तथ्यों की पुष्टि उचित रहेगी।`;

  // 2. WEEKLY (~100-125 words) — matched length with Daily
  const snap7d = computeMediniSnapshot({
    utcMs: params.utcMs + 7 * 86_400_000,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
  });
  const moon7d = snap7d.planets.find((p) => p.id === 'Moon');
  const mars7d = snap7d.planets.find((p) => p.id === 'Mars');

  const weeklyEn =
    `Over the next 7 days, the Moon progresses from ${moon?.signName} (${moon?.nakshatraName}) into ${moon7d?.signName} (${moon7d?.nakshatraName}), ` +
    `shifting public momentum across the ${moon?.houseNumber}H to ${moon7d?.houseNumber}H axis from ${snapshot.ascendantSignName} Lagna. ` +
    `Mars moves through ${mars7d?.signName} (${mars7d?.houseNumber}H)${mars?.isRetrograde ? ' in retrograde motion' : ''}, testing operational discipline in ${topDeptEn}. ` +
    `Koorma Chakra Vedha patterns keep regional focus on ${topGeoEn}. ` +
    `${snapshot.grahaYuddhaActive.length > 0 ? `Active planetary war (${snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ')}) sustains headline volatility through mid-week.` : 'Expect mid-week policy negotiations and gradual stabilization by week-end.'}`;

  const weeklyHi =
    `आगामी 7 दिनों में चंद्रमा ${moon?.signName} (${moon?.nakshatraName}) से आगे बढ़कर ${moon7d?.signName} (${moon7d?.nakshatraName}) में प्रवेश करेगा, ` +
    `जिससे ${snapshot.ascendantSignName} लग्न के ${moon?.houseNumber}वें से ${moon7d?.houseNumber}वें भाव तक जन-प्रवाह सक्रिय रहेगा। ` +
    `मंगल ${mars7d?.signName} (${mars7d?.houseNumber}वां भाव)${mars?.isRetrograde ? ' में वक्री गति से' : ' में'} संचरण करते हुए ${topDeptHi} की कार्यक्षमता की परीक्षा लेगा। ` +
    `कूर्म चक्र वेध के अनुसार ${topGeoHi} क्षेत्रों में प्रमुख घटनाक्रम केंद्रित रहेंगे। ` +
    `${snapshot.grahaYuddhaActive.length > 0 ? `सक्रिय ग्रह युद्ध (${snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ')}) के कारण सप्ताह के मध्य में उतार-चढ़ाव बना रहेगा।` : 'सप्ताह के मध्य में नीतिगत संवाद और अंत तक क्रमिक स्थिरता के संकेत हैं।'}`;

  // 3. MONTHLY (~180-230 words) — larger than Weekly/Daily, shorter than Yearly
  const sankrantis = computeYearlySankrantis({
    year: dt.getUTCFullYear(),
    ayanamsha: params.ayanamsa,
    offsetMinutes: params.offsetMinutes,
  });
  const activeSank = [...sankrantis].reverse().find((s) => s.ingressMs <= params.utcMs) || sankrantis[0];
  const sankSnap = activeSank
    ? computeMediniSnapshot({
        utcMs: activeSank.ingressMs,
        latitude: params.latitude,
        longitude: params.longitude,
        timezone: params.timezone,
        utcOffsetMinutes: params.offsetMinutes,
        ayanamsha: params.ayanamsa,
        nodeMode: params.nodeMode,
      })
    : snapshot;
  const sank10Occupants = sankSnap.planets.filter((p) => p.houseNumber === 10).map((p) => p.id);

  const monthlyEn =
    `The 30-day cycle is governed by ${activeSank?.sankrantiNameEn || 'the current Solar Ingress'} (${activeSank?.localDateDmy || ''}), ` +
    `which rises with ${sankSnap.ascendantSignName} Lagna at ${params.placeName}. ` +
    `In this monthly ingress chart, the 10th house of executive authority holds ${sank10Occupants.length > 0 ? sank10Occupants.join(', ') : 'no planets (judged by its sign lord)'}, ` +
    `while Sun in ${sun?.signName} (${sun?.houseNumber}H) and Saturn in ${saturn?.signName} (${saturn?.houseNumber}H${saturn?.isRetrograde ? ', retrograde' : ''}) set the administrative pace. ` +
    `${params.nearbyEclipses.length > 0 ? `An eclipse window (${params.nearbyEclipses.map((e) => `${e.kind} on ${e.localDateDmy}`).join(', ')}) falls within ±14 days, magnifying sudden reversals and public scrutiny. ` : 'No eclipse falls within ±14 days, favoring structured execution over abrupt shocks. '}` +
    `Departmentally, ${topDeptEn} alongside ${departments[2]?.departmentEn || 'infrastructure'} will face recurring reviews, compliance audits, or budget adjustments. ` +
    `Geographically, Koorma and Sarvatobhadra alignments highlight ${topGeoEn}${geoImpacts[2] ? `, as well as ${geoImpacts[2].statesAndCitiesEn}` : ''} as the primary theaters of news, weather, or civic mobilization this month.`;

  const monthlyHi =
    `आगामी 30 दिनों का मासिक चक्र ${activeSank?.sankrantiNameHi || 'वर्तमान सूर्य संक्रांति'} (${activeSank?.localDateDmy || ''}) से संचालित है, ` +
    `जिसमें ${params.placeName} पर ${sankSnap.ascendantSignName} लग्न उदित है। ` +
    `मासिक संक्रांति कुंडली के दशम भाव (शासन) में ${sank10Occupants.length > 0 ? sank10Occupants.join(', ') : 'कोई ग्रह नहीं (भावेश द्वारा फल)'} स्थित हैं, ` +
    `जबकि ${sun?.signName} (${sun?.houseNumber}भाव) में सूर्य और ${saturn?.signName} (${saturn?.houseNumber}भाव${saturn?.isRetrograde ? ', वक्री' : ''}) में शनि प्रशासनिक गति तय कर रहे हैं। ` +
    `${params.nearbyEclipses.length > 0 ? `±14 दिनों के भीतर ग्रहण प्रभाव (${params.nearbyEclipses.map((e) => `${e.kind} - ${e.localDateDmy}`).join(', ')}) होने से आकस्मिक मोड़ व जन-दबाव बढ़ सकता है। ` : '±14 दिनों में कोई ग्रहण नहीं होने से नीतिगत कार्य योजनाबद्ध ढंग से आगे बढ़ेंगे। '}` +
    `विभागीय स्तर पर ${topDeptHi} तथा ${departments[2]?.departmentHi || 'अवसंरचना'} में समीक्षा, ऑडिट या बजटीय बदलाव संभव हैं। ` +
    `भौगोलिक दृष्टि से कूर्म व सर्वतोभद्र चक्र ${topGeoHi}${geoImpacts[2] ? ` एवं ${geoImpacts[2].statesAndCitiesHi}` : ''} को इस माह के प्रमुख सक्रिय क्षेत्र दर्शाते हैं।`;

  // 4. YEARLY (~320-400 words) — most descriptive
  const navVarsh = computeNavVarshCabinet({
    year: dt.getUTCFullYear(),
    tradition: 'drik_siddhanta',
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    offsetMinutes: params.offsetMinutes,
  });
  const leadershipAudit = evaluateChaitraLeadershipRisk(navVarsh.pratipadaChart);

  const yearlyEn =
    `The annual mundane outlook operates under Samvatsara ${params.samvatsaraNameEn}, led by Raja ${params.rajaLord} and Mantri ${params.mantriLord}. ` +
    `In the Chaitra Shukla Pratipada annual chart (${navVarsh.pratipadaChart.ascendantSignName} Lagna), the 4-Condition Leadership & Regime Stability Audit registers ${leadershipAudit.triggeredCount}/4 active triggers (${leadershipAudit.riskLevel} risk${leadershipAudit.navamsha10HAfflicted ? ', with Navamsha D9 10th-house affliction' : ''}). ` +
    `Across the slow-planet framework, Jupiter in ${jupiter?.signName} (${jupiter?.houseNumber}H${jupiter?.isRetrograde ? ', retrograde' : ''}) expands institutional, legal, and fiscal themes, while Saturn in ${saturn?.signName} (${saturn?.houseNumber}H${saturn?.isRetrograde ? ', retrograde' : ''}) enforces structural accountability, long-term reforms, and public-sector endurance. ` +
    `From the Jaimini perspective, active Chara Dasha of ${diagnostics.jaimini.activeCharaSign} (${diagnostics.jaimini.activeCharaYears}) activates the Trikona signs (${diagnostics.jaimini.trikonaSigns.join(', ')}) and Mandooka focus sign ${diagnostics.jaimini.mandookaFocusSign}, indicating multi-quarter shifts in alliances, legislative priorities, and regional governance. ` +
    `${diagnostics.findings.length > 0 ? `Annual structural watchpoints from the event chart include: ${diagnostics.findings.map((f) => f.titleEn).join('; ')}. ` : 'The base angular structure remains balanced without acute multi-malefic clustering. '}` +
    `At the sectoral level, sustained multi-quarter transformations will concentrate in ${departments.slice(0, 4).map((d) => `${d.departmentEn} [${d.divisionEn}]`).join('; ')}. ` +
    `Regionally, Koorma Chakra and Sarvatobhadra Vedha trajectories point to ${geoImpacts.slice(0, 4).map((g) => g.statesAndCitiesEn).join(' | ')} as the primary Indian states, cities, and geopolitical zones experiencing major policy rollouts, weather/agricultural adjustments, infrastructure milestones, or civic realignments through the year.`;

  const yearlyHi =
    `वार्षिक मेदिनी फलित संवत्सर ${params.samvatsaraNameHi} के अंतर्गत संचालित है, जिसके राजा ${params.rajaLord} और मंत्री ${params.mantriLord} हैं। ` +
    `चैत्र शुक्ल प्रतिपदा वार्षिक कुंडली (${navVarsh.pratipadaChart.ascendantSignName} लग्न) में 4-चरणीय नेतृत्व एवं सत्ता स्थिरता ऑडिट ${leadershipAudit.triggeredCount}/4 सक्रिय संकेत (${leadershipAudit.riskLevel} स्तर${leadershipAudit.navamsha10HAfflicted ? ', नवांश D9 दशम भाव प्रभावित' : ''}) दर्शाता है। ` +
    `धीमी गति के ग्रहों में गुरु ${jupiter?.signName} (${jupiter?.houseNumber}भाव${jupiter?.isRetrograde ? ', वक्री' : ''}) में संवैधानिक, न्यायिक और आर्थिक विस्तार को दिशा दे रहे हैं, जबकि शनि ${saturn?.signName} (${saturn?.houseNumber}भाव${saturn?.isRetrograde ? ', वक्री' : ''}) में संरचनात्मक सुधार, श्रम व कृषि नीतियों और प्रशासनिक जवाबदेही पर बल दे रहे हैं। ` +
    `जैमिनी पद्धति के अनुसार सक्रिय ${diagnostics.jaimini.activeCharaSign} चर दशा (${diagnostics.jaimini.activeCharaYears}) त्रिकोण राशियों (${diagnostics.jaimini.trikonaSigns.join(', ')}) और मंडूक केंद्र ${diagnostics.jaimini.mandookaFocusSign} को सक्रिय करती है, जो वर्ष भर गठबंधन, विधायी निर्णयों व क्षेत्रीय शासन में महत्वपूर्ण मोड़ दर्शाती है। ` +
    `${diagnostics.findings.length > 0 ? `वार्षिक सतर्कता बिंदु: ${diagnostics.findings.map((f) => f.titleHi).join('; ')}। ` : 'कुंडली का मूल केंद्र ढांचा संतुलित है। '}` +
    `विभागीय स्तर पर पूरे वर्ष ${departments.slice(0, 4).map((d) => `${d.departmentHi} [${d.divisionHi}]`).join('; ')} में दीर्घकालिक परिवर्तन व निर्णय देखने को मिलेंगे। ` +
    `भौगोलिक दृष्टि से कूर्म चक्र व सर्वतोभद्र वेध ${geoImpacts.slice(0, 4).map((g) => g.statesAndCitiesHi).join(' | ')} राज्यों व प्रमुख नगरों को वर्ष भर नीतिगत पहल, मौसम/कृषि बदलाव, अवसंरचना व जन-आंदोलन के मुख्य केंद्र के रूप में चिह्नित करते हैं।`;

  return {
    dailyEn,
    dailyHi,
    weeklyEn,
    weeklyHi,
    monthlyEn,
    monthlyHi,
    yearlyEn,
    yearlyHi,
  };
}
