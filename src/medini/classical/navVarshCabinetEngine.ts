import * as Astronomy from 'astronomy-engine';
import { SEVEN_PLANETS, SIGNS, VARA_INFO } from '../../astro/constants';
import { computeAyanamsaDeg, getTropicalPosition } from '../../astro/ephemeris';
import { normalizeDeg } from '../../astro/time';
import type { AyanamsaId, NodeMode, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
  formatLocalIsoParts,
  type MediniMomentCalculation,
  type MediniSamvatsaraInfo,
} from '../astronomy/mediniCalculationEngine';
import {
  evaluateChaitraLeadershipRisk,
  type ChaitraLeadershipRiskReport,
} from './mundaneChartDiagnostics';

export type PanchangaTraditionId =
  | 'drik_siddhanta'
  | 'surya_siddhanta'
  | 'future_point_akashiya'
  | 'varanasi_kashi'
  | 'regional_south_amanta';

export interface PanchangaTraditionMeta {
  id: PanchangaTraditionId;
  labelEn: string;
  labelHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const PANCHANGA_TRADITIONS: ReadonlyArray<PanchangaTraditionMeta> = [
  {
    id: 'drik_siddhanta',
    labelEn: 'Drik Siddhanta (Modern Astronomical)',
    labelHi: 'दृक् सिद्धांत (खगोलीय)',
    descriptionEn: 'Uses Chaitra Shukla Pratipada sunrise after true Amavasya for Raja and true sidereal Sankrantis for cabinet portfolios.',
    descriptionHi: 'सटीक खगोलीय अमावस्या के बाद चैत्र शुक्ल प्रतिपदा सूर्योदय से राजा और निरयण संक्रांतियों से मंत्रिमंडल का निर्धारण।',
  },
  {
    id: 'surya_siddhanta',
    labelEn: 'Surya Siddhanta Tradition',
    labelHi: 'सूर्य सिद्धांत परंपरा',
    descriptionEn: 'Computes cabinet portfolios with Mesha Sankranti weekday adjustment & classical Surya-Siddhanta seasonal shift notes.',
    descriptionHi: 'मेष संक्रांति तथा सूर्य-सिद्धांत परंपरा के अनुसार नवनायक मंडल गणना।',
  },
  {
    id: 'future_point_akashiya',
    labelEn: 'Future Point Mediniya (Akashiya Council)',
    labelHi: 'मेदिनीय ज्योतिष (आकाशीय कौंसल Ch. 2)',
    descriptionEn: 'Maps Nirasesh to Makara, Dhanesh to Kanya, Durgesh/Senadhipati to Simha & Phalesh to Meena Sankranti per Akashiya Council Ch. 2.',
    descriptionHi: 'आकाशीय कौंसल (अध्याय 2): नीरसेश=मकर, धनेश=कन्या, दुर्गेश/सेनाधिपति=सिंह, फलेश=मीन संक्रांति परंपरा।',
  },
  {
    id: 'varanasi_kashi',
    labelEn: 'Varanasi / Kashi Panchanga',
    labelHi: 'काशी / वाराणसी पंचांग',
    descriptionEn: 'North Indian Purnimanta Vikrama Samvat convention anchored to Kashi / IST local sunrise.',
    descriptionHi: 'काशी स्थानीय सूर्योदय व पूर्णिमांत विक्रम संवत परंपरा के अनुसार वर्षफल।',
  },
  {
    id: 'regional_south_amanta',
    labelEn: 'South Indian Ugadi / Amanta',
    labelHi: 'दक्षिण भारतीय उगादि / अमांत',
    descriptionEn: 'Shalivahana Saka Amanta Ugadi epoch highlighting Samvatsara lordship and agricultural portfolios.',
    descriptionHi: 'शालिवाहन शक व उगादि परंपरा के अनुसार संवत्सर व कृषि अधिकारी।',
  },
];

export type PortfolioRoleId =
  | 'raja'
  | 'mantri'
  | 'senadhipati'
  | 'sasyesh'
  | 'dhanyesh'
  | 'meghesh'
  | 'rasesh'
  | 'nirasesh'
  | 'phalesh'
  | 'dhanesh'
  | 'samvatsara_devata';

export interface NavVarshAdhikariEntry {
  roleId: PortfolioRoleId;
  titleEn: string;
  titleHi: string;
  planet: SevenPlanetId | 'Brahma' | 'Vishnu' | 'Maheshwara';
  nature: 'benefic' | 'malefic' | 'neutral_sacred';
  determiningAnchorEn: string;
  determiningAnchorHi: string;
  anchorUtcIso: string;
  domainImpactEn: string;
  domainImpactHi: string;
}

export interface NavVarshCabinetReport {
  year: number;
  tradition: PanchangaTraditionId;
  samvatsara: MediniSamvatsaraInfo;
  ardraPraveshaUtcIso: string;
  ardraPraveshaDateDmy: string;
  pratipadaChart: MediniMomentCalculation;
  leadershipAudit: ChaitraLeadershipRiskReport;
  cabinet: NavVarshAdhikariEntry[];
  beneficCount: number;
  maleficCount: number;
  domainSummaries: Array<{
    domainEn: string;
    domainHi: string;
    rulingLords: string;
    assessmentEn: string;
    assessmentHi: string;
  }>;
  traditionNoteEn: string;
  traditionNoteHi: string;
}

const NATURAL_BENEFICS = new Set<SevenPlanetId>(['Jupiter', 'Venus', 'Mercury', 'Moon']);

function isNaturalBenefic(p: SevenPlanetId): 'benefic' | 'malefic' {
  return NATURAL_BENEFICS.has(p) ? 'benefic' : 'malefic';
}

function getSunSiderealDeg(utcMs: number, ayanamsha: AyanamsaId): number {
  const time = new Astronomy.AstroTime(new Date(utcMs));
  const trop = getTropicalPosition('Sun', time, 'mean').lon;
  const ayan = ayanamsha === 'tropical' ? 0 : computeAyanamsaDeg(time, ayanamsha);
  return normalizeDeg(trop - ayan);
}

/**
 * Exact binary search for Sun reaching an arbitrary sidereal longitude (e.g. 66.6667° = Ardra Pravesha).
 */
export function findSunSiderealDegreeUtcMs(
  year: number,
  targetDeg: number,
  ayanamsha: AyanamsaId
): number {
  const target = normalizeDeg(targetDeg);
  const startMs = Date.UTC(year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(year, 11, 31, 23, 59, 59);
  const stepMs = 12 * 3600_000;

  let prevMs = startMs;
  let prevDiff = normalizeDeg(target - getSunSiderealDeg(prevMs, ayanamsha));

  for (let t = startMs + stepMs; t <= endMs; t += stepMs) {
    const curDiff = normalizeDeg(target - getSunSiderealDeg(t, ayanamsha));
    // Crossing zero downward (from < 20° remaining to > 340°)
    if (prevDiff < 25 && curDiff > 335) {
      let lo = prevMs;
      let hi = t;
      for (let iter = 0; iter < 28; iter++) {
        const mid = Math.floor((lo + hi) / 2);
        const midLon = getSunSiderealDeg(mid, ayanamsha);
        const signed = ((midLon - target + 540) % 360) - 180;
        if (signed >= 0) hi = mid;
        else lo = mid;
      }
      return Math.floor((lo + hi) / 2);
    }
    prevMs = t;
    prevDiff = curDiff;
  }
  return Date.UTC(year, 5, 22, 6, 0, 0);
}

const PLANET_DOMAIN_EFFECTS: Record<
  SevenPlanetId,
  { govEn: string; govHi: string; weatherEn: string; weatherHi: string; econEn: string; econHi: string }
> = {
  Sun: {
    govEn: 'Assertive executive leadership, sovereign firmness, diplomatic friction if afflicted.',
    govHi: 'दृढ़ केंद्रीय नेतृत्व, कूटनीतिक सख्ती व प्रशासनिक कठोरता।',
    weatherEn: 'Strong summer heat, moderate-to-delayed early rains, bright skies.',
    weatherHi: 'तीव्र ग्रीष्म, मध्यम व कुछ विलंबित प्रारंभिक वर्षा।',
    econEn: 'Firm gold/copper prices, higher sovereign defense & energy focus.',
    econHi: 'स्वर्ण/तांबा व ऊर्जा कीमतों में तेजी, रक्षा व्यय में वृद्धि।',
  },
  Moon: {
    govEn: 'Public-welfare & populist policy focus, sensitive mass sentiment.',
    govHi: 'जनकल्याण व लोकलुभावन नीतियों पर जोर, जनमानस संवेदनशील।',
    weatherEn: 'Abundant cloud formation, coastal & river water abundance, flood risk.',
    weatherHi: 'अच्छी वर्षा, नदियों व तटीय क्षेत्रों में जल-आधिक्य व बाढ़ का जोखिम।',
    econEn: 'Supportive agrarian liquidity; volatility in dairy, white grains & silver.',
    econHi: 'कृषि व ग्रामीण मांग को बल; अनाज, दुग्ध व चांदी में उतार-चढ़ाव।',
  },
  Mars: {
    govEn: 'Heightened defense posture, border alertness, political polarization.',
    govHi: 'सैन्य सतर्कता, सीमा तनाव व राजनीतिक टकराव की प्रवृत्ति।',
    weatherEn: 'Erratic storms, heat spells, wildfire/lightning incidents, uneven rains.',
    weatherHi: 'अनियमित तूफ़ान, लू, अग्निकांड व असमान वर्षा।',
    econEn: 'Spikes in industrial metals, fuel, and defense sectors; cost pressures.',
    econHi: 'धातु, ईंधन व रक्षा क्षेत्र में उछाल; महँगाई का दबाव।',
  },
  Mercury: {
    govEn: 'Trade treaties, digital governance, education & diplomatic negotiations.',
    govHi: 'व्यापार समझौते, डिजिटल प्रशासन, शिक्षा व कूटनीतिक संवाद।',
    weatherEn: 'Breezy monsoon winds with localized moderate rainfall distribution.',
    weatherHi: 'तेज हवाओं के साथ संतुलित व स्थानीयकृत वर्षा।',
    econEn: 'Active commerce, fintech, logistics & mixed commodity pricing.',
    econHi: 'व्यापार, तकनीक व लॉजिस्टिक्स में तेजी; बाजार में चहल-पहल।',
  },
  Jupiter: {
    govEn: 'Institutional stability, judicial focus, policy wisdom & coalition balance.',
    govHi: 'संस्थागत स्थिरता, न्यायिक व्यवस्था, नीतिगत विवेक व संतुलन।',
    weatherEn: 'Favorable timely monsoon supporting healthy crop yields.',
    weatherHi: 'समय पर उत्तम मानसून और फसल उत्पादन के लिए अनुकूल।',
    econEn: 'Constructive growth, treasury confidence & food grain adequacy.',
    econHi: 'आर्थिक विकास, राजकोषीय भरोसा व खाद्यान्न उपलब्धता में सुधार।',
  },
  Venus: {
    govEn: 'Cultural diplomacy, consumer optimism, trade & international summits.',
    govHi: 'सांस्कृतिक कूटनीति, उपभोक्ता उत्साह व अंतरराष्ट्रीय सम्मेलन।',
    weatherEn: 'Rich monsoon moisture, lush vegetation & healthy horticulture.',
    weatherHi: 'भरपूर नमी, अच्छी हरियाली, बागवानी व दुग्ध उत्पादन।',
    econEn: 'Strength in luxury, textiles, sugar, dairy & domestic services.',
    econHi: 'वस्त्र, चीनी, डेयरी, कला व सेवा क्षेत्र में मजबूती।',
  },
  Saturn: {
    govEn: 'Institutional austerity, labor reforms, regulatory pressure & structural delays.',
    govHi: 'कड़े प्रशासनिक नियम, श्रम-सुधार दबाव व ढांचागत कार्यों में विलंब।',
    weatherEn: 'Dry winds, cold/delayed monsoon pockets, localized drought vigilance.',
    weatherHi: 'शुष्क हवाएँ, मानसून में असमानता व कुछ क्षेत्रों में सूखे की आशंका।',
    econEn: 'Supply-chain friction, commodity stockpiling; strength in coal/iron/infra.',
    econHi: 'आपूर्ति श्रृंखला दबाव; लौह, कोयला व बुनियादी ढांचे में दीर्घकालिक गति।',
  },
};

function offsetWeekdayLord(lord: SevenPlanetId, shift: number): SevenPlanetId {
  const idx = SEVEN_PLANETS.indexOf(lord);
  if (idx < 0) return lord;
  const varaIdx = VARA_INFO.findIndex((v) => v.lord === lord);
  const safeIdx = varaIdx >= 0 ? varaIdx : 0;
  return VARA_INFO[((safeIdx + shift) % 7 + 7) % 7].lord;
}

/**
 * Computes complete Hindu Nav Varsh (11-Adhikari Nava Nayaka Mandal) across Panchanga traditions.
 */
export function computeNavVarshCabinet(params: {
  year: number;
  tradition: PanchangaTraditionId;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
}): NavVarshCabinetReport {
  const samvatsara = computeMediniSamvatsara({
    year: params.year,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.offsetMinutes,
  });

  const sankrantis = computeYearlySankrantis({
    year: params.year,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.offsetMinutes,
  });

  const getSankranti = (signIdx: number) =>
    sankrantis.find((s) => s.signIndex === signIdx) ?? sankrantis[0];

  const ardraMs = findSunSiderealDegreeUtcMs(params.year, 66 + 40 / 60, params.ayanamsha);
  const ardraLocal = formatLocalIsoParts(ardraMs, params.offsetMinutes);
  const ardraWeekdayLord = VARA_INFO[ardraLocal.weekdayIndex].lord;

  const pratipadaMs = Date.parse(samvatsara.pratipadaUtcIso);
  const pratipadaChart = computeMediniSnapshot({
    utcMs: Number.isFinite(pratipadaMs) ? pratipadaMs : Date.UTC(params.year, 3, 1, 1, 0),
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  // Note: Surya Siddhanta mean-motion constants are not yet differentiated from Drik Siddhanta;
  // both currently compute from the verified VSOP87 Drik anchor (explicitly disclosed in traditionNoteEn/Hi).
  const mesha = getSankranti(0); // Aries -> Mantri
  const vrishabha = getSankranti(1); // Taurus
  const karkata = getSankranti(3); // Cancer -> Sasyesh (Kharif)
  const simha = getSankranti(4); // Leo -> Durgesh / Defense (Future Point Ch. 2)
  const kanya = getSankranti(5); // Virgo -> Dhanesh (Future Point Ch. 2)
  const tula = getSankranti(6); // Libra -> Rasesh
  const vrischika = getSankranti(7); // Scorpio -> Phalesh (Varahamihira / Vishvavasu variant)
  const dhanu = getSankranti(8); // Sagittarius -> Dhanyesh (Future Point Ch. 2) / Senadhipati
  const makara = getSankranti(9); // Capricorn -> Nirasesh (Ch. 2) / Dhanyesh
  const kumbha = getSankranti(10); // Aquarius -> Dhanesh
  const meena = getSankranti(11); // Pisces -> Phalesh (Future Point Ch. 2)

  const rajaLord = samvatsara.rajaLord;
  const mantriLord = mesha?.weekdayLord || samvatsara.mantriLord;
  const isAkashiya = params.tradition === 'future_point_akashiya';
  const senadhipatiAnchor = isAkashiya
    ? (simha?.weekdayLord || ardraWeekdayLord)
    : params.tradition === 'varanasi_kashi'
      ? ardraWeekdayLord
      : (dhanu?.weekdayLord || ardraWeekdayLord);
  const sasyeshLord = karkata?.weekdayLord || rajaLord;
  const dhanyeshLord = isAkashiya ? (dhanu?.weekdayLord || makara?.weekdayLord || mantriLord) : (makara?.weekdayLord || mantriLord);
  const megheshLord = ardraWeekdayLord;
  const raseshLord = tula?.weekdayLord || 'Venus';
  const niraseshLord = isAkashiya
    ? (makara?.weekdayLord || 'Saturn')
    : (params.tradition === 'regional_south_amanta' ? vrishabha?.weekdayLord : simha?.weekdayLord) || 'Saturn';
  const phaleshLord = isAkashiya ? (meena?.weekdayLord || 'Jupiter') : (vrischika?.weekdayLord || 'Mercury');
  const dhaneshLord = isAkashiya ? (kanya?.weekdayLord || 'Mercury') : (kumbha?.weekdayLord || 'Jupiter');

  const samvatsaraCycleThird =
    samvatsara.samvatsaraIndex < 20 ? 'Brahma' : samvatsara.samvatsaraIndex < 40 ? 'Vishnu' : 'Maheshwara';

  const cabinet: NavVarshAdhikariEntry[] = [
    {
      roleId: 'raja',
      titleEn: 'Raja (Sovereign / Head of State)',
      titleHi: 'राजा (राष्ट्रप्रमुख / शासन)',
      planet: rajaLord,
      nature: isNaturalBenefic(rajaLord),
      determiningAnchorEn: `Chaitra Shukla Pratipada Sunrise (${samvatsara.pratipadaLocalDateDmy})`,
      determiningAnchorHi: `चैत्र शुक्ल प्रतिपदा सूर्योदय (${samvatsara.pratipadaLocalDateDmy})`,
      anchorUtcIso: samvatsara.pratipadaUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[rajaLord].govEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[rajaLord].govHi,
    },
    {
      roleId: 'mantri',
      titleEn: 'Mantri (Prime Minister / Executive)',
      titleHi: 'मंत्री (प्रधानमंत्री व नीति)',
      planet: mantriLord,
      nature: isNaturalBenefic(mantriLord),
      determiningAnchorEn: `Mesha Sankranti (${mesha?.localDateDmy ?? samvatsara.meshaSankrantiLocalDateDmy})`,
      determiningAnchorHi: `मेष संक्रांति (${mesha?.localDateDmy ?? samvatsara.meshaSankrantiLocalDateDmy})`,
      anchorUtcIso: mesha?.ingressUtcIso ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[mantriLord].govEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[mantriLord].govHi,
    },
    {
      roleId: 'senadhipati',
      titleEn: isAkashiya ? 'Durgesh / Senadhipati (Defense & Security)' : 'Senadhipati (Defense, Security & Law)',
      titleHi: isAkashiya ? 'दुर्गेश / सेनाधिपति (सुरक्षा व प्रतिरक्षा)' : 'सेनाधिपति (रक्षा व सुरक्षा)',
      planet: senadhipatiAnchor,
      nature: isNaturalBenefic(senadhipatiAnchor),
      determiningAnchorEn: isAkashiya
        ? `Simha Sankranti (${simha?.localDateDmy ?? '—'})`
        : params.tradition === 'varanasi_kashi'
          ? `Ardra Pravesha Weekday (${ardraLocal.localDateDmy})`
          : `Dhanu Sankranti (${dhanu?.localDateDmy ?? '—'})`,
      determiningAnchorHi: isAkashiya
        ? `सिंह संक्रांति (${simha?.localDateDmy ?? '—'})`
        : params.tradition === 'varanasi_kashi'
          ? `आर्द्रा प्रवेश वार (${ardraLocal.localDateDmy})`
          : `धनु संक्रांति (${dhanu?.localDateDmy ?? '—'})`,
      anchorUtcIso: isAkashiya
        ? (simha?.ingressUtcIso ?? new Date(ardraMs).toISOString())
        : params.tradition === 'varanasi_kashi'
          ? new Date(ardraMs).toISOString()
          : (dhanu?.ingressUtcIso ?? new Date(ardraMs).toISOString()),
      domainImpactEn: PLANET_DOMAIN_EFFECTS[senadhipatiAnchor].govEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[senadhipatiAnchor].govHi,
    },
    {
      roleId: 'sasyesh',
      titleEn: 'Sasyesh (Kharif & Monsoon Agriculture)',
      titleHi: 'सस्येश (खरीफ व मानसूनी फसल)',
      planet: sasyeshLord,
      nature: isNaturalBenefic(sasyeshLord),
      determiningAnchorEn: `Karkata Sankranti (${karkata?.localDateDmy ?? '—'})`,
      determiningAnchorHi: `कर्क संक्रांति (${karkata?.localDateDmy ?? '—'})`,
      anchorUtcIso: karkata?.ingressUtcIso ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[sasyeshLord].weatherEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[sasyeshLord].weatherHi,
    },
    {
      roleId: 'dhanyesh',
      titleEn: 'Dhanyesh (Rabi Harvest & Grain Reserves)',
      titleHi: 'धान्येश (रबी अनाज व भंडारण)',
      planet: dhanyeshLord,
      nature: isNaturalBenefic(dhanyeshLord),
      determiningAnchorEn: isAkashiya ? `Dhanu Sankranti (${dhanu?.localDateDmy ?? '—'})` : `Makara Sankranti (${makara?.localDateDmy ?? '—'})`,
      determiningAnchorHi: isAkashiya ? `धनु संक्रांति (${dhanu?.localDateDmy ?? '—'})` : `मकर संक्रांति (${makara?.localDateDmy ?? '—'})`,
      anchorUtcIso: (isAkashiya ? dhanu?.ingressUtcIso : makara?.ingressUtcIso) ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[dhanyeshLord].econEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[dhanyeshLord].econHi,
    },
    {
      roleId: 'meghesh',
      titleEn: 'Meghesh (Clouds, Rainfall & Storm Dynamics)',
      titleHi: 'मेघेश (मेघ, मानसून व वर्षा)',
      planet: megheshLord,
      nature: isNaturalBenefic(megheshLord),
      determiningAnchorEn: `Sun Entering Ardra 66°40' (${ardraLocal.localDateDmy})`,
      determiningAnchorHi: `सूर्य आर्द्रा प्रवेश 66°40' (${ardraLocal.localDateDmy})`,
      anchorUtcIso: new Date(ardraMs).toISOString(),
      domainImpactEn: PLANET_DOMAIN_EFFECTS[megheshLord].weatherEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[megheshLord].weatherHi,
    },
    {
      roleId: 'rasesh',
      titleEn: 'Rasesh (Oils, Sugar, Dairy & Liquids)',
      titleHi: 'रसेश (तेल, गुड़-चीनी, घी व तरल पदार्थ)',
      planet: raseshLord,
      nature: isNaturalBenefic(raseshLord),
      determiningAnchorEn: `Tula Sankranti (${tula?.localDateDmy ?? '—'})`,
      determiningAnchorHi: `तुला संक्रांति (${tula?.localDateDmy ?? '—'})`,
      anchorUtcIso: tula?.ingressUtcIso ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[raseshLord].econEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[raseshLord].econHi,
    },
    {
      roleId: 'nirasesh',
      titleEn: 'Nirashesh (Minerals, Cotton, Metals & Fiber)',
      titleHi: 'नीरसेश (कपास, धातु, खनिज व वस्त्र)',
      planet: niraseshLord,
      nature: isNaturalBenefic(niraseshLord),
      determiningAnchorEn: isAkashiya
        ? `Makara Sankranti (${makara?.localDateDmy ?? '—'})`
        : `${params.tradition === 'regional_south_amanta' ? 'Vrishabha' : 'Simha'} Sankranti (${(params.tradition === 'regional_south_amanta' ? vrishabha : simha)?.localDateDmy ?? '—'})`,
      determiningAnchorHi: isAkashiya
        ? `मकर संक्रांति (${makara?.localDateDmy ?? '—'})`
        : `${params.tradition === 'regional_south_amanta' ? 'वृषभ' : 'सिंह'} संक्रांति (${(params.tradition === 'regional_south_amanta' ? vrishabha : simha)?.localDateDmy ?? '—'})`,
      anchorUtcIso: isAkashiya
        ? (makara?.ingressUtcIso ?? samvatsara.meshaSankrantiUtcIso)
        : ((params.tradition === 'regional_south_amanta' ? vrishabha : simha)?.ingressUtcIso ?? samvatsara.meshaSankrantiUtcIso),
      domainImpactEn: PLANET_DOMAIN_EFFECTS[niraseshLord].econEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[niraseshLord].econHi,
    },
    {
      roleId: 'phalesh',
      titleEn: 'Phalesh (Orchards, Produce & Ecological Yield)',
      titleHi: 'फलेश (फल, बागवानी व वनस्पति)',
      planet: phaleshLord,
      nature: isNaturalBenefic(phaleshLord),
      determiningAnchorEn: isAkashiya ? `Meena Sankranti (${meena?.localDateDmy ?? '—'})` : `Vrischika Sankranti (${vrischika?.localDateDmy ?? '—'})`,
      determiningAnchorHi: isAkashiya ? `मीन संक्रांति (${meena?.localDateDmy ?? '—'})` : `वृश्चिक संक्रांति (${vrischika?.localDateDmy ?? '—'})`,
      anchorUtcIso: (isAkashiya ? meena?.ingressUtcIso : vrischika?.ingressUtcIso) ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[phaleshLord].weatherEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[phaleshLord].weatherHi,
    },
    {
      roleId: 'dhanesh',
      titleEn: 'Dhanesh (Treasury, Bullion & Banking)',
      titleHi: 'धनेश (राजकोष, स्वर्ण व बैंकिंग)',
      planet: dhaneshLord,
      nature: isNaturalBenefic(dhaneshLord),
      determiningAnchorEn: isAkashiya ? `Kanya Sankranti (${kanya?.localDateDmy ?? '—'})` : `Kumbha Sankranti (${kumbha?.localDateDmy ?? '—'})`,
      determiningAnchorHi: isAkashiya ? `कन्या संक्रांति (${kanya?.localDateDmy ?? '—'})` : `कुंभ संक्रांति (${kumbha?.localDateDmy ?? '—'})`,
      anchorUtcIso: (isAkashiya ? kanya?.ingressUtcIso : kumbha?.ingressUtcIso) ?? samvatsara.meshaSankrantiUtcIso,
      domainImpactEn: PLANET_DOMAIN_EFFECTS[dhaneshLord].econEn,
      domainImpactHi: PLANET_DOMAIN_EFFECTS[dhaneshLord].econHi,
    },
    {
      roleId: 'samvatsara_devata',
      titleEn: 'Samvatsara Adhipati (60-Year Jupiter Cycle)',
      titleHi: 'संवत्सर अधिपति (60-वर्षीय चक्र स्वामी)',
      planet: samvatsaraCycleThird,
      nature: 'neutral_sacred',
      determiningAnchorEn: `Saka ${samvatsara.sakaYear} / Vikrama ${samvatsara.vikramaYear} (${samvatsara.samvatsaraNameEn})`,
      determiningAnchorHi: `शक ${samvatsara.sakaYear} / विक्रम ${samvatsara.vikramaYear} (${samvatsara.samvatsaraNameHi})`,
      anchorUtcIso: samvatsara.pratipadaUtcIso,
      domainImpactEn: `Governs 20-year macro theme (${samvatsaraCycleThird} vimsati) alongside Guru–Shani cycle.`,
      domainImpactHi: `20-वर्षीय समष्टि युग-प्रभाव (${samvatsaraCycleThird} विंशति) का सूचक।`,
    },
  ];

  const planetaryEntries = cabinet.slice(0, 10);
  const beneficCount = planetaryEntries.filter((c) => c.nature === 'benefic').length;
  const maleficCount = planetaryEntries.length - beneficCount;

  const domainSummaries = [
    {
      domainEn: 'Governance, Politics & Security',
      domainHi: 'शासन, राजनीति व रक्षा',
      rulingLords: `Raja: ${rajaLord} · Mantri: ${mantriLord} · Senadhipati: ${senadhipatiAnchor}`,
      assessmentEn: `${PLANET_DOMAIN_EFFECTS[rajaLord].govEn} ${mantriLord !== rajaLord ? PLANET_DOMAIN_EFFECTS[mantriLord].govEn : ''}`,
      assessmentHi: `${PLANET_DOMAIN_EFFECTS[rajaLord].govHi} ${mantriLord !== rajaLord ? PLANET_DOMAIN_EFFECTS[mantriLord].govHi : ''}`,
    },
    {
      domainEn: 'Monsoon, Weather & Crops',
      domainHi: 'मानसून, मौसम व कृषि',
      rulingLords: `Meghesh: ${megheshLord} · Sasyesh: ${sasyeshLord} · Dhanyesh: ${dhanyeshLord} · Phalesh: ${phaleshLord}`,
      assessmentEn: `${PLANET_DOMAIN_EFFECTS[megheshLord].weatherEn} ${sasyeshLord !== megheshLord ? PLANET_DOMAIN_EFFECTS[sasyeshLord].weatherEn : ''}`,
      assessmentHi: `${PLANET_DOMAIN_EFFECTS[megheshLord].weatherHi} ${sasyeshLord !== megheshLord ? PLANET_DOMAIN_EFFECTS[sasyeshLord].weatherHi : ''}`,
    },
    {
      domainEn: 'Economy, Commodities & Bullion',
      domainHi: 'अर्थव्यवस्था, कमोडिटी व राजकोष',
      rulingLords: `Dhanesh: ${dhaneshLord} · Rasesh: ${raseshLord} · Nirashesh: ${niraseshLord}`,
      assessmentEn: `${PLANET_DOMAIN_EFFECTS[dhaneshLord].econEn} Lagna of Pratipada falls in ${pratipadaChart.ascendantSignName}.`,
      assessmentHi: `${PLANET_DOMAIN_EFFECTS[dhaneshLord].econHi} प्रतिपदा लग्न ${SIGNS[pratipadaChart.ascendantSignIndex].sanskrit} में उदित है।`,
    },
  ];

  return {
    year: params.year,
    tradition: params.tradition,
    samvatsara,
    ardraPraveshaUtcIso: new Date(ardraMs).toISOString(),
    ardraPraveshaDateDmy: ardraLocal.localDateDmy,
    pratipadaChart,
    leadershipAudit: evaluateChaitraLeadershipRisk(pratipadaChart),
    cabinet,
    beneficCount,
    maleficCount,
    domainSummaries,
    traditionNoteEn:
      params.tradition === 'surya_siddhanta'
        ? 'Note: Surya Siddhanta mean-motion parameters are not yet differentiated from Drik Siddhanta in this build; astronomical positions use the verified Drik (VSOP87) ephemeris. Empirical IMD & RBI data stay separate.'
        : 'Classical Nava Nayaka Mandal weights are research summaries across Chaitra Pratipada, Mesha Sankranti, and Ardra Pravesha; empirical IMD monsoon & RBI fiscal data always stay strictly separate.',
    traditionNoteHi:
      params.tradition === 'surya_siddhanta'
        ? 'सूचना: इस संस्करण में सूर्य सिद्धांत की मध्य-गति गणना दृक् सिद्धांत से अलग नहीं की गई है; ग्रह स्थिति दृक् (VSOP87) पंचांग पर आधारित है। वास्तविक मौसम/आर्थिक निर्णयों हेतु आधिकारिक IMD व RBI आँकड़े देखें।'
        : 'नवनायक मंडल का फलित केवल शास्त्रीय अनुसंधान हेतु है; वास्तविक मानसून व आर्थिक निर्णयों में आधिकारिक IMD व RBI आँकड़ों को ही आधार माना जाता है।',
  };
}
