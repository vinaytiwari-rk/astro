import { DEBILITATION_SIGN, EXALTATION_SIGN, OWN_SIGNS, SIGNS, VARA_INFO } from '../../astro/constants';
import type { AyanamsaId, NodeMode, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniEclipseRecord,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { computeKoormaFullReport, type KoormaDirectionKey } from '../classical/koormaAndSudarshanaEngine';
import {
  evaluateChaitraLeadershipRisk,
  type MundaneChartDiagnosticsReport,
} from '../classical/mundaneChartDiagnostics';
import { computeNavVarshCabinet } from '../classical/navVarshCabinetEngine';
import { computeNationalVimshottariTimeline } from '../classical/oathAndInaugurationEngine';
import { computeMediniAshtakavargaAndTajaka } from '../classical/mediniAshtakavargaAndElection';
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

const COUNTRY_DIRECTION_REGIONS: Record<string, Partial<Record<KoormaDirectionKey, { en: string; hi: string }>>> = {
  US: {
    center: { en: 'Kansas, Missouri, Kansas City & St. Louis (Central Plains)', hi: 'कंसास, मिसौरी, कंसास सिटी व सेंट लुइस' },
    east: { en: 'New York, Washington D.C., Massachusetts & Boston (East Coast)', hi: 'न्यूयॉर्क, वाशिंगटन डी.सी., बोस्टन (पूर्वी तट)' },
    south_east: { en: 'Florida, Georgia, Atlanta & Miami', hi: 'फ्लोरिडा, जॉर्जिया, अटलांटा व मियामी' },
    south: { en: 'Texas, Louisiana, Houston & Dallas', hi: 'टेक्सास, लुइसियाना, ह्यूस्टन व डलास' },
    south_west: { en: 'Arizona, New Mexico, Phoenix & Southern California', hi: 'एरिज़ोना, न्यू मैक्सिको व फीनिक्स' },
    west: { en: 'California, Nevada, Los Angeles & San Francisco (West Coast)', hi: 'कैलिफ़ोर्निया, लॉस एंजिल्स व सैन फ्रांसिस्को' },
    north_west: { en: 'Washington, Oregon, Seattle & Portland', hi: 'वाशिंगटन, ओरेगन, सिएटल व पोर्टलैंड' },
    north: { en: 'Illinois, Michigan, Minnesota, Chicago & Detroit', hi: 'इलिनॉय, मिशिगन, शिकागो व डेट्रॉइट' },
    north_east: { en: 'Pennsylvania, Ohio, New Jersey & Philadelphia', hi: 'पेंसिल्वेनिया, ओहायो, न्यू जर्सी व फिलाडेल्फिया' },
  },
  CN: {
    center: { en: 'Hubei, Henan, Wuhan & Zhengzhou (Central China)', hi: 'हुबेई, हेनान, वुहान व झेंगझोउ' },
    east: { en: 'Shanghai, Jiangsu, Zhejiang & Hangzhou (Yangtze Delta)', hi: 'शंघाई, जियांग्सू, झेजियांग व हांगझोउ' },
    south: { en: 'Guangdong, Guangxi, Guangzhou & Shenzhen', hi: 'गुआंग्डोंग, गुआंगझोउ व शेनझेन' },
    west: { en: 'Sichuan, Chongqing, Chengdu & Tibet', hi: 'सिचुआन, चोंगकिंग, चेंगदू व तिब्बत' },
    north: { en: 'Beijing, Tianjin, Hebei & Inner Mongolia', hi: 'बीजिंग, तियानजिन व हेबेई' },
    north_east: { en: 'Liaoning, Jilin, Shenyang & Harbin', hi: 'लियाओनिंग, जिलिन, शेनयांग व हार्बिन' },
  },
  RU: {
    center: { en: 'Moscow, Central Federal District & Tula', hi: 'मास्को व मध्य रूस क्षेत्र' },
    north_west: { en: 'Saint Petersburg, Kaliningrad & Karelia', hi: 'सेंट पीटर्सबर्ग व कलिनिनग्राद' },
    south: { en: 'Krasnodar, Rostov-on-Don & North Caucasus', hi: 'क्रास्नोडार, रोस्तोव व उत्तरी काकेशस' },
    east: { en: 'Siberia, Novosibirsk, Vladivostok & Far East', hi: 'साइबेरिया, नोवोसिबिर्स्क व व्लादिवोस्तोक' },
    west: { en: 'Smolensk, Bryansk & Western Border Corridor', hi: 'स्मोलेंस्क व पश्चिमी सीमा क्षेत्र' },
  },
  GB: {
    center: { en: 'Midlands, Birmingham & Nottingham', hi: 'मिडलैंड्स, बर्मिंघम व नॉटिंघम' },
    south_east: { en: 'Greater London, Kent & Sussex', hi: 'ग्रेटर लंदन, केंट व ससेक्स' },
    north: { en: 'Manchester, Leeds, Yorkshire & Newcastle', hi: 'मैनचेस्टर, लीड्स, यॉर्कशायर व न्यूकैसल' },
    north_west: { en: 'Scotland, Edinburgh, Glasgow & Liverpool', hi: 'स्कॉटलैंड, एडिनबर्ग, ग्लासगो व लिवरपूल' },
    west: { en: 'Wales, Bristol, Cardiff & South West England', hi: 'वेल्स, ब्रिस्टल व कार्डिफ' },
  },
  PK: {
    center: { en: 'Punjab, Multan & Sargodha', hi: 'पंजाब, मुल्तान व सरगोधा' },
    north: { en: 'Islamabad, Rawalpindi, Khyber Pakhtunkhwa & Peshawar', hi: 'इस्लामाबाद, रावलपिंडी व पेशावर' },
    east: { en: 'Lahore, Sialkot & Eastern Punjab', hi: 'लाहौर, सियालकोट व पूर्वी पंजाब' },
    south: { en: 'Sindh, Karachi & Hyderabad', hi: 'सिंध, कराची व हैदराबाद' },
    south_west: { en: 'Balochistan, Quetta & Gwadar', hi: 'बलूचिस्तान, क्वेटा व ग्वादर' },
  },
  JP: {
    center: { en: 'Chubu, Nagoya & Mount Fuji Belt', hi: 'चुबु व नागोया क्षेत्र' },
    east: { en: 'Kanto, Tokyo, Yokohama & Chiba', hi: 'कांटो, टोक्यो, योकोहामा व चिबा' },
    west: { en: 'Kansai, Osaka, Kyoto & Kobe', hi: 'कंसाई, ओसाका, क्योटो व कोबे' },
    south_west: { en: 'Kyushu, Fukuoka & Okinawa', hi: 'क्यूशू, फुकुओका व ओकिनावा' },
    north: { en: 'Tohoku, Sendai, Hokkaido & Sapporo', hi: 'तोहोकु, सेंदाई व होक्काइडो' },
  },
  LK: {
    center: { en: 'Central Province, Kandy & Matale', hi: 'मध्य प्रांत, कैंडी व मटाले' },
    west: { en: 'Western Province, Colombo, Gampaha & Negombo', hi: 'पश्चिमी प्रांत, कोलंबो व गम्पाहा' },
    south: { en: 'Southern Province, Galle, Matara & Hambantota', hi: 'दक्षिणी प्रांत, गाले व हंबनटोटा' },
    north: { en: 'Northern Province, Jaffna & Kilinochchi', hi: 'उत्तरी प्रांत व जाफना' },
    east: { en: 'Eastern Province, Trincomalee & Batticaloa', hi: 'पूर्वी प्रांत, त्रिंकोमाली व बट्टिकलोआ' },
  },
};

function getDepartmentMatrix(countryId: string): Record<
  string,
  { deptEn: string; deptHi: string; divEn: string; divHi: string }
> {
  const isIndia = countryId === 'IN';
  return {
    Sun: {
      deptEn: isIndia ? 'Executive Office, PMO & Cabinet Secretariat' : 'Head of State, Executive Office & Cabinet',
      deptHi: isIndia ? 'कार्यपालिका, पीएमओ व मंत्रिमंडल सचिवालय' : 'राष्ट्राध्यक्ष, कार्यपालिका व मंत्रिमंडल',
      divEn: 'Central Administration, Constitutional Authorities & Public Leadership',
      divHi: 'केंद्रीय प्रशासन, संवैधानिक पद व शीर्ष नेतृत्व',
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
      deptEn: isIndia ? 'Finance Markets (SEBI/RBI), Telecom, Railways & Civil Aviation' : 'Finance Markets, Telecom, Rail & Civil Aviation',
      deptHi: 'वित्त बाज़ार, दूरसंचार, रेलवे व नागरिक विमानन',
      divEn: 'Banking, Media/IT Networks, Trade & Transport Routing',
      divHi: 'बैंकिंग, मीडिया/आईटी नेटवर्क, व्यापार व परिवहन प्रबंधन',
    },
    Jupiter: {
      deptEn: 'Law & Justice, Judiciary, Parliament & Treasury',
      deptHi: 'विधि एवं न्याय, न्यायपालिका, संसद व राजकोष',
      divEn: 'Supreme/High Courts, Legislative Bills, Central Bank Policy & Education',
      divHi: 'न्यायालय, विधायी विधेयक, केंद्रीय बैंक नीति व शिक्षा',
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
      divEn: 'Farmers Welfare, Rural Economy, Steel/Coal & Judicial Process',
      divHi: 'किसान कल्याण, ग्रामीण अर्थव्यवस्था, इस्पात/कोयला व न्यायिक प्रक्रिया',
    },
    Rahu: {
      deptEn: 'Cybersecurity, Disaster Management & Emerging Tech',
      deptHi: 'साइबर सुरक्षा, आपदा प्रबंधन व उभरती तकनीक',
      divEn: 'Intelligence, AI/Digital Platforms, Sudden Disruptions & Foreign Flows',
      divHi: 'खुफिया तंत्र, डिजिटल प्लेटफॉर्म, आकस्मिक व्यवधान व विदेशी प्रवाह',
    },
    Ketu: {
      deptEn: 'Transport Safety Investigation, Border Intelligence & Health',
      deptHi: 'परिवहन सुरक्षा जाँच, सीमा खुफिया व जन-स्वास्थ्य',
      divEn: 'Forensic/Safety Audits, Public Health, Secrecy & Policy Reversals',
      divHi: 'तकनीकी जाँच, जन-स्वास्थ्य, गोपनीय विषय व आकस्मिक मोड़',
    },
  };
}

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
  countryId = 'IN',
): EventDepartmentImpact[] {
  const matrix = getDepartmentMatrix(countryId);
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
      const meta = matrix[p.id] || matrix.Sun;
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

      return {
        score,
        item: {
          departmentEn: meta.deptEn,
          departmentHi: meta.deptHi,
          divisionEn: meta.divEn,
          divisionHi: meta.divHi,
          driverPlanets: [p.id],
          stance,
          rationaleEn: `${p.id} (${dignity}${p.isRetrograde ? ', Retrograde' : ''}) in ${p.houseNumber}H (${p.signName}).`,
          rationaleHi: `${p.id} (${dignity}${p.isRetrograde ? ', वक्री' : ''}) ${p.houseNumber}वें भाव (${p.signName}) में।`,
        },
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.item);
}

export function computeDynamicGeoImpacts(params: {
  countryId?: string;
  countryNameEn?: string;
  countryNameHi?: string;
  capitalCity?: string;
  utcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
  sbc: SarvatobhadraReport;
}): EventGeoImpact[] {
  const cid = params.countryId || 'IN';
  const koorma = computeKoormaFullReport({
    mode: 'dynamic_pvnr_lunar_ny',
    year: new Date(params.utcMs).getUTCFullYear(),
    customUtcMs: params.utcMs,
    anchorLabelEn: params.capitalCity || 'Location',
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
    .slice(0, 4);

  const countryMap = COUNTRY_DIRECTION_REGIONS[cid];

  const impacts: EventGeoImpact[] = rankedZones.map((z) => {
    const severity: EventGeoImpact['severity'] =
      z.maleficVedhaCount >= 2 || z.stressScore <= -2 ? 'alert' : z.maleficVedhaCount >= 1 ? 'watch' : 'support';
    const occText = z.occupyingPlanets.length > 0 ? z.occupyingPlanets.join(', ') : 'Vedha aspect';

    let statesEn = z.modernRegionsEn;
    let statesHi = z.modernRegionsHi;
    if (cid !== 'IN') {
      const mapped = countryMap?.[z.direction];
      if (mapped) {
        statesEn = mapped.en;
        statesHi = mapped.hi;
      } else {
        const cLabel = params.countryNameEn || 'selected nation';
        const cap = params.capitalCity ? ` (around ${params.capitalCity})` : '';
        statesEn = `${z.labelEn} provinces & major cities of ${cLabel}${cap}`;
        statesHi = `${params.countryNameHi || cLabel} के ${z.labelHi} प्रांत व प्रमुख नगर`;
      }
    }

    return {
      directionEn: `${z.labelEn} (${z.nakshatraNames.join(', ')})`,
      directionHi: `${z.labelHi} (${z.nakshatraNames.join(', ')})`,
      statesAndCitiesEn: statesEn,
      statesAndCitiesHi: statesHi,
      triggerReasonEn: `Occupied by ${occText}; ${z.maleficVedhaCount} malefic vs ${z.beneficVedhaCount} benefic Vedha hits.`,
      triggerReasonHi: `स्थित ग्रह: ${occText}; ${z.maleficVedhaCount} क्रूर बनाम ${z.beneficVedhaCount} शुभ वेध।`,
      severity,
    };
  });

  return impacts;
}

export function buildEventTimeHorizonForecasts(params: {
  countryId?: string;
  countryNameEn?: string;
  countryNameHi?: string;
  foundationIso?: string;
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
  const cNameEn = params.countryNameEn || params.placeName;
  const cNameHi = params.countryNameHi || params.placeName;
  const dt = new Date(params.utcMs);
  const weekdayIdx = dt.getUTCDay();
  const vara = VARA_INFO[weekdayIdx];
  const moon = snapshot.planets.find((p) => p.id === 'Moon');
  const sun = snapshot.planets.find((p) => p.id === 'Sun');
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');
  const jupiter = snapshot.planets.find((p) => p.id === 'Jupiter');
  const mercury = snapshot.planets.find((p) => p.id === 'Mercury');

  const lagnaLord = SIGNS[snapshot.ascendantSignIndex].lord;
  const lagnaLordBody = snapshot.planets.find((p) => p.id === lagnaLord);
  const tenthLord = SIGNS[(snapshot.ascendantSignIndex + 9) % 12].lord;
  const tenthLordBody = snapshot.planets.find((p) => p.id === tenthLord);
  const exaltedPlanets = snapshot.planets.filter((p) => getPlanetDignityTag(p.id, p.signIndex) === 'Exalted').map((p) => p.id);
  const debilitatedPlanets = snapshot.planets.filter((p) => getPlanetDignityTag(p.id, p.signIndex) === 'Debilitated').map((p) => p.id);

  const avTaj = computeMediniAshtakavargaAndTajaka(snapshot, dt.getUTCFullYear(), dt.getUTCFullYear());
  const natDashas = params.foundationIso
    ? computeNationalVimshottariTimeline({
        foundationUtcIso: `${params.foundationIso}T12:00:00Z`,
        latitude: params.latitude,
        longitude: params.longitude,
        timezone: params.timezone,
        offsetMinutes: params.offsetMinutes,
        ayanamsha: params.ayanamsa,
        nodeMode: params.nodeMode,
        referenceYear: dt.getUTCFullYear() + dt.getUTCMonth() / 12,
      })
    : null;
  const dashaTagEn = natDashas?.activeMahadasha
    ? `National Dasha runs ${natDashas.activeMahadasha.lord}${natDashas.activeAntardasha ? `–${natDashas.activeAntardasha.lord}` : ''}${natDashas.activeMahadasha.isDashaChiddra ? ' (Dasha-Chiddra transition)' : ''}`
    : `Chara Dasha runs ${diagnostics.jaimini.activeCharaSign}`;
  const dashaTagHi = natDashas?.activeMahadasha
    ? `राष्ट्रीय दशा ${natDashas.activeMahadasha.lord}${natDashas.activeAntardasha ? `–${natDashas.activeAntardasha.lord}` : ''}${natDashas.activeMahadasha.isDashaChiddra ? ' (दशा-छिद्र संधि)' : ''}`
    : `चर दशा ${diagnostics.jaimini.activeCharaSign}`;

  const topGeoEn = geoImpacts.slice(0, 2).map((g) => g.statesAndCitiesEn).join('; ') || params.placeName;
  const topGeoHi = geoImpacts.slice(0, 2).map((g) => g.statesAndCitiesHi).join('; ') || params.placeName;
  const topDeptEn = departments.slice(0, 2).map((d) => `${d.departmentEn} (${d.divisionEn})`).join(' and ');
  const topDeptHi = departments.slice(0, 2).map((d) => `${d.departmentHi} (${d.divisionHi})`).join(' एवं ');

  // 1. DAILY (~100-125 words) — true predictive forecast, matched length to Weekly
  const dailyMoodEn =
    lagnaLordBody && [1, 4, 5, 9, 10, 11].includes(lagnaLordBody.houseNumber)
      ? `Lagna lord ${lagnaLord} in ${lagnaLordBody.houseNumber}H (${lagnaLordBody.signName}) steadies executive authority`
      : `Lagna lord ${lagnaLord} in ${lagnaLordBody?.houseNumber || '—'}H (${lagnaLordBody?.signName || '—'}) creates policy friction and sharp debate`;
  const dailyMoodHi =
    lagnaLordBody && [1, 4, 5, 9, 10, 11].includes(lagnaLordBody.houseNumber)
      ? `लग्नेश ${lagnaLord} के ${lagnaLordBody.houseNumber}वें भाव (${lagnaLordBody.signName}) में होने से प्रशासनिक नियंत्रण मजबूत रहेगा`
      : `लग्नेश ${lagnaLord} के ${lagnaLordBody?.houseNumber || '—'}वें भाव में होने से नीतिगत विरोध व बहस संभव है`;

  const dailyEn =
    `Today in ${cNameEn} (${vara.name}, ruled by ${vara.lord}${diagnostics.panchakam.weekdayLordRetrograde ? ' retrograde' : ''}), ` +
    `${dailyMoodEn}, while Moon transits ${moon?.signName} (${moon?.nakshatraName}, ${moon?.houseNumber}H) and 10th lord ${tenthLord} sits in ${tenthLordBody?.houseNumber || '—'}H. ` +
    `With ${diagnostics.panchakam.nameEn} active, ${diagnostics.panchakam.isTravelRisk ? 'aviation, rail, and highway corridors require tighter safety and schedule buffers' : 'routine travel and civic operations proceed smoothly'}. ` +
    `${exaltedPlanets.length > 0 ? `Exalted ${exaltedPlanets.join(', ')} strengthens institutional delivery. ` : ''}` +
    `${debilitatedPlanets.length > 0 ? `Debilitated ${debilitatedPlanets.join(', ')} warns of localized lapses. ` : ''}` +
    `Operational attention centers on ${topDeptEn}, while civic or weather headlines focus on ${topGeoEn}.`;

  const dailyHi =
    `आज ${cNameHi} में (${vara.sanskrit}, वारेश ${vara.lord}${diagnostics.panchakam.weekdayLordRetrograde ? ' वक्री' : ''}) ${dailyMoodHi}। चंद्रमा ${moon?.signName} (${moon?.nakshatraName}, ${moon?.houseNumber}वां भाव) में व दशमेश ${tenthLord} ${tenthLordBody?.houseNumber || '—'}वें भाव में हैं। ` +
    `${diagnostics.panchakam.nameHi} के प्रभाव से ${diagnostics.panchakam.isTravelRisk ? 'विमानन, रेल व सड़क परिवहन में विशेष सावधानी आवश्यक होगी' : 'दैनिक यातायात व नागरिक सेवाएँ सुचारु रहेंगी'}। ` +
    `मुख्य सक्रियता ${topDeptHi} में रहेगी तथा ${topGeoHi} क्षेत्रों से प्रमुख समाचार उभर सकते हैं।`;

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
    `Through the next seven days in ${cNameEn}, public priorities shift from ${moon?.houseNumber}H matters (${moon?.signName}) toward ${moon7d?.houseNumber}H developments as the Moon reaches ${moon7d?.nakshatraName}. ` +
    `Mars in ${mars7d?.signName} (${mars7d?.houseNumber}H${mars?.isRetrograde ? ', retrograde' : ''}) drives urgent decision-making and heightened scrutiny across ${topDeptEn}. ` +
    `${snapshot.grahaYuddhaActive.length > 0 ? `An active planetary war (${snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ')}) warns of sharp mid-week policy friction or market swings before gradual stabilization by the weekend. ` : 'Expect active committee negotiations mid-week followed by clearer policy execution toward the weekend. '}` +
    `Regional developments, weather shifts, or civic mobilization will focus on ${topGeoEn}.`;

  const weeklyHi =
    `आगामी सात दिनों में ${cNameHi} में चंद्रमा के ${moon?.signName} से ${moon7d?.signName} (${moon7d?.nakshatraName}) तक संचरण से जन-चर्चा ${moon?.houseNumber}वें भाव से ${moon7d?.houseNumber}वें भाव के विषयों की ओर मुड़ेगी। ` +
    `${mars7d?.signName} (${mars7d?.houseNumber}भाव${mars?.isRetrograde ? ', वक्री' : ''}) में मंगल के प्रभाव से ${topDeptHi} में त्वरित निर्णय और प्रशासनिक दबाव बढ़ेगा। ` +
    `${snapshot.grahaYuddhaActive.length > 0 ? `सक्रिय ग्रह युद्ध (${snapshot.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ')}) सप्ताह के मध्य में तीखे मतभेद या बाज़ार में हलचल का संकेत देता है, जो सप्ताहांत तक शांत होगा। ` : 'सप्ताह के मध्य में नीतिगत संवाद तेज होगा और सप्ताहांत तक स्थिति अधिक स्पष्ट होगी। '}` +
    `क्षेत्रीय स्तर पर ${topGeoHi} में मुख्य घटनाक्रम व मौसम परिवर्तन केंद्रित रहेंगे।`;

  // 3. MONTHLY (~180-230 words) — larger than Weekly & Daily, shorter than Yearly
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
    `Over the next 30 days, ${cNameEn} is shaped by ${activeSank?.sankrantiNameEn || 'the monthly Solar Ingress'} (${activeSank?.localDateDmy || ''}), rising in ${sankSnap.ascendantSignName} Lagna. ` +
    `With ${sank10Occupants.length > 0 ? `${sank10Occupants.join(' and ')} occupying the 10th house of executive power` : 'an open 10th house governed by its sign ruler'}, ` +
    `the government faces ${sank10Occupants.some((p) => ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(p)) ? 'intense legislative bargaining, opposition pressure, and mid-month policy adjustments' : 'steady administrative authority and constructive institutional coordination'}. ` +
    `Sun in ${sun?.signName} (${sun?.houseNumber}H) alongside Saturn in ${saturn?.signName} (${saturn?.houseNumber}H${saturn?.isRetrograde ? ', retrograde' : ''}) indicates that regulatory timelines, taxation, and infrastructure contracts will advance after careful review rather than overnight announcements. ` +
    `${params.nearbyEclipses.length > 0 ? `Because an eclipse falls within ±14 days (${params.nearbyEclipses.map((e) => e.localDateDmy).join(', ')}), sudden reversals in alliances, currency swings, or unseasonal weather shocks are likely around the lunation peak. ` : 'Without a nearby eclipse, economic and civic trends unfold in a more predictable, step-by-step rhythm. '}` +
    `Sectorally, ${topDeptEn} alongside ${departments[2]?.departmentEn || 'infrastructure'} will see major policy reviews, while ${topGeoEn}${geoImpacts[2] ? ` and ${geoImpacts[2].statesAndCitiesEn}` : ''} stand out as the key regional centers of activity this month.`;

  const monthlyHi =
    `आगामी 30 दिनों में ${cNameHi} पर ${activeSank?.sankrantiNameHi || 'मासिक सूर्य संक्रांति'} (${activeSank?.localDateDmy || ''}) का प्रभाव रहेगा, जिसमें ${sankSnap.ascendantSignName} लग्न उदित है। ` +
    `दशम भाव (सत्ता व शासन) में ${sank10Occupants.length > 0 ? `${sank10Occupants.join(' व ')} की उपस्थिति` : 'रिक्त स्थिति (भावेश द्वारा फल)'} दर्शाती है कि सरकार को ${sank10Occupants.some((p) => ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(p)) ? 'विधायी मोलभाव, विपक्ष के दबाव और माह के मध्य में नीतिगत संशोधन का सामना करना पड़ेगा' : 'प्रशासनिक समन्वय और निर्णयों में स्थिरता प्राप्त होगी'}। ` +
    `${sun?.signName} (${sun?.houseNumber}भाव) में सूर्य व ${saturn?.signName} (${saturn?.houseNumber}भाव${saturn?.isRetrograde ? ', वक्री' : ''}) में शनि के कारण कर, अवसंरचना व नियामक कार्य गहन समीक्षा के बाद ही आगे बढ़ेंगे। ` +
    `${params.nearbyEclipses.length > 0 ? `±14 दिनों में ग्रहण (${params.nearbyEclipses.map((e) => e.localDateDmy).join(', ')}) होने से गठबंधन, मुद्रा बाज़ार या मौसम में आकस्मिक मोड़ संभव हैं। ` : 'निकटवर्ती ग्रहण न होने से आर्थिक व नागरिक गतिविधियाँ अपेक्षाकृत संतुलित रहेंगी। '}` +
    `इस माह ${topDeptHi} तथा ${departments[2]?.departmentHi || 'अवसंरचना'} में प्रमुख निर्णय होंगे और ${topGeoHi}${geoImpacts[2] ? ` एवं ${geoImpacts[2].statesAndCitiesHi}` : ''} मुख्य सक्रिय क्षेत्र रहेंगे।`;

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
    `Across the full annual cycle under Samvatsara ${params.samvatsaraNameEn} (King ${params.rajaLord}, Minister ${params.mantriLord}), ` +
    `${cNameEn} enters a defining period of structural realignment (${dashaTagEn}). ` +
    `Sarva Ashtakavarga scores Lagna at ${avTaj.ashtakavarga.lagnaBindus} bindus and 10th house at ${avTaj.ashtakavarga.tenthBindus} bindus, while Tajaka Muntha in ${avTaj.tajaka.munthaSign} (${avTaj.tajaka.munthaHouse}H, lord ${avTaj.tajaka.munthaLord} in ${avTaj.tajaka.munthaLordHouse}H) and Rajya Saham in ${avTaj.tajaka.rajyaSahamSign} govern executive momentum. ` +
    `The Chaitra Shukla Pratipada annual horoscope (${navVarsh.pratipadaChart.ascendantSignName} Lagna) registers ${leadershipAudit.triggeredCount}/4 leadership-stress conditions (${leadershipAudit.riskLevel} risk${leadershipAudit.navamsha10HAfflicted ? ', with Navamsha D9 10th-house pressure' : ''}), ` +
    `indicating that ${leadershipAudit.triggeredCount >= 3 ? 'top executive leadership must navigate coalition compromises, cabinet reshuffles, or intense judicial-constitutional scrutiny' : 'executive authority remains durable, though regional partners and public-welfare expectations will shape the legislative agenda'}. ` +
    `Jupiter's transit through ${jupiter?.signName} (${jupiter?.houseNumber}H${jupiter?.isRetrograde ? ', retrograde' : ''}) expands judicial, banking, and educational initiatives, while Saturn in ${saturn?.signName} (${saturn?.houseNumber}H${saturn?.isRetrograde ? ', retrograde' : ''}) enforces long-overdue discipline on labour, agriculture, public debt, and infrastructure delivery—rewarding steady execution over populist shortcuts. ` +
    `Simultaneously, Jaimini Chara Dasha of ${diagnostics.jaimini.activeCharaSign} (${diagnostics.jaimini.activeCharaYears}) activates the Trikona signs (${diagnostics.jaimini.trikonaSigns.join(', ')}) and Mandooka focus ${diagnostics.jaimini.mandookaFocusSign}, signaling multi-quarter turning points in regional alliances, trade corridors, and institutional governance. ` +
    `${diagnostics.findings.length > 0 ? `Key structural watchpoints for the year include ${diagnostics.findings.map((f) => f.titleEn).join('; ')}, urging proactive risk management in both public safety and fiscal planning. ` : 'Balanced angular placements support steady institutional continuity across all four quarters. '}` +
    `Over the next twelve months, the deepest transformations will unfold across ${departments.slice(0, 4).map((d) => `${d.departmentEn} (${d.divisionEn})`).join('; ')}. ` +
    `Geographically, Koorma and Sarvatobhadra alignments highlight ${geoImpacts.slice(0, 4).map((g) => g.statesAndCitiesEn).join(' | ')} as the principal states, provinces, and cities where major political realignments, economic investments, weather anomalies, or public-mobilization waves will take center stage.`;

  const yearlyHi =
    `संवत्सर ${params.samvatsaraNameHi} (राजा ${params.rajaLord}, मंत्री ${params.mantriLord}) के संपूर्ण वार्षिक चक्र में ${cNameHi} (${dashaTagHi}) नीतिगत पुनर्गठन और संस्थागत परीक्षा के महत्वपूर्ण दौर से गुजरेगा। ` +
    `सर्वाष्टकवर्ग में लग्न को ${avTaj.ashtakavarga.lagnaBindus} बिंदु व दशम भाव को ${avTaj.ashtakavarga.tenthBindus} बिंदु प्राप्त हैं, जबकि ताजिक मुंथा ${avTaj.tajaka.munthaSign} (${avTaj.tajaka.munthaHouse}भाव) व राज्य सहम ${avTaj.tajaka.rajyaSahamSign} में स्थित हैं। ` +
    `चैत्र शुक्ल प्रतिपदा वार्षिक कुंडली (${navVarsh.pratipadaChart.ascendantSignName} लग्न) में 4-चरणीय नेतृत्व स्थिरता ऑडिट ${leadershipAudit.triggeredCount}/4 सक्रिय संकेत (${leadershipAudit.riskLevel} स्तर${leadershipAudit.navamsha10HAfflicted ? ', नवांश D9 दशम भाव प्रभावित' : ''}) दर्शाता है, ` +
    `जिसका अर्थ है कि ${leadershipAudit.triggeredCount >= 3 ? 'शीर्ष नेतृत्व को गठबंधन समझौतों, मंत्रिमंडल बदलाव या न्यायिक-संवैधानिक चुनौतियों का सामना करना पड़ सकता है' : 'शासन की स्थिरता बनी रहेगी, यद्यपि क्षेत्रीय दलों और जन-कल्याण की अपेक्षाएँ नीतिगत प्राथमिकताएँ तय करेंगी'}। ` +
    `${jupiter?.signName} (${jupiter?.houseNumber}भाव${jupiter?.isRetrograde ? ', वक्री' : ''}) में गुरु न्यायिक, बैंकिंग व शैक्षणिक सुधारों को विस्तार देंगे, जबकि ${saturn?.signName} (${saturn?.houseNumber}भाव${saturn?.isRetrograde ? ', वक्री' : ''}) में शनि कृषि, श्रम, ऋण व अवसंरचना में दीर्घकालिक अनुशासन लागू करेंगे। ` +
    `जैमिनी चर दशा (${diagnostics.jaimini.activeCharaSign}, ${diagnostics.jaimini.activeCharaYears}) त्रिकोण राशियों (${diagnostics.jaimini.trikonaSigns.join(', ')}) व मंडूक केंद्र ${diagnostics.jaimini.mandookaFocusSign} को सक्रिय कर वर्ष भर क्षेत्रीय समीकरणों और व्यापारिक गलियारों में बड़े बदलाव के संकेत देती है। ` +
    `${diagnostics.findings.length > 0 ? `वार्षिक सतर्कता बिंदु: ${diagnostics.findings.map((f) => f.titleHi).join('; ')}। ` : 'संतुलित केंद्र योग चारों तिमाहियों में प्रशासनिक निरंतरता का समर्थन करते हैं। '}` +
    `पूरे वर्ष ${departments.slice(0, 4).map((d) => `${d.departmentHi} (${d.divisionHi})`).join('; ')} में प्रमुख निर्णय व परिवर्तन देखने को मिलेंगे। ` +
    `भौगोलिक दृष्टि से ${geoImpacts.slice(0, 4).map((g) => g.statesAndCitiesHi).join(' | ')} राज्य, प्रांत व नगर वर्ष भर राजनीतिक घटनाक्रम, आर्थिक निवेश, मौसम बदलाव व जन-आंदोलन के मुख्य केंद्र रहेंगे।`;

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
