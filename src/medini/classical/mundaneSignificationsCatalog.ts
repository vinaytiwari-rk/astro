import * as Astronomy from 'astronomy-engine';
import { SIGNS } from '../../astro/constants';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniSettings } from '../types';

export interface MundaneHouseDefinition {
  houseNumber: number;
  titleEn: string;
  titleHi: string;
  domainsEn: string;
  domainsHi: string;
  sourceAttribution: string;
}

export interface MundanePlanetSignification {
  bodyId: string;
  tradition: 'classical_jyotish' | 'modern_western';
  roleEn: string;
  roleHi: string;
  commoditiesAndSectors: string;
}

export interface CountryRulingSignRef {
  countryId: string;
  countryNameEn: string;
  rulingSignIndex: number;
  rulingSignName: string;
  traditionSource: string;
}

export interface CountryLunationImpactRow {
  countryId: string;
  countryNameEn: string;
  rulingSignName: string;
  houseAffected: number;
  houseDomainEn: string;
}

export interface TenthLordMundaneAssessment {
  meshaLagnaSign: string;
  tenthHouseSign: string;
  tenthLordPlanet: string;
  tenthLordHousePlaced: number;
  indicationEn: string;
}

export const MUNDANE_TWELVE_HOUSES: ReadonlyArray<MundaneHouseDefinition> = [
  {
    houseNumber: 1,
    titleEn: '1st House — Nation Body, Cabinet & Public Health',
    titleHi: 'प्रथम भाव — राष्ट्र का स्वरूप, मंत्रिमंडल व जन-स्वास्थ्य',
    domainsEn: 'General national condition, public morale, health of the populace, state of the Cabinet.',
    domainsHi: 'राष्ट्र की सामान्य स्थिति, जन-मनोबल, सार्वजनिक स्वास्थ्य एवं मंत्रिमंडल की दशा।',
    sourceAttribution: 'B.V. Raman (Hindu Predictive Astrology Ch. XXXI) / Classical Mundane',
  },
  {
    houseNumber: 2,
    titleEn: '2nd House — State Revenue, Currency, Banking & Trade',
    titleHi: 'द्वितीय भाव — राजकोष, मुद्रा, बैंकिंग व व्यापार',
    domainsEn: 'National treasury, banking, currency purchasing power, stock exchanges, trade revenue.',
    domainsHi: 'राष्ट्रीय कोष, मुद्रा की शक्ति, शेयर बाज़ार, बैंकिंग एवं व्यापारिक राजस्व।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Brihat Samhita Argha Framework',
  },
  {
    houseNumber: 3,
    titleEn: '3rd House — Communications, Transport & Neighboring States',
    titleHi: 'तृतीय भाव — संचार, परिवहन, मीडिया व पड़ोसी राष्ट्र',
    domainsEn: 'Railways, roadways, telecommunications, media/publishing, neighboring border nations.',
    domainsHi: 'रेल, सड़क, दूरसंचार, मीडिया-प्रकाशन एवं सीमावर्ती पड़ोसी राष्ट्रों से संबंध।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 4,
    titleEn: '4th House — Land, Crops, Weather, Mines & Masses',
    titleHi: 'चतुर्थ भाव — भूमि, कृषि, मौसम, खनिज व सामान्य जनता',
    domainsEn: 'Agriculture, crops, rainfall/weather, natural resources, mines, housing, domestic stability.',
    domainsHi: 'कृषि, फसल उत्पादन, वर्षा/मौसम, खनिज संपदा, आवास एवं जन-शांति।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Brihat Samhita',
  },
  {
    houseNumber: 5,
    titleEn: '5th House — Leadership Mentality, Education, Birth Rate & Markets',
    titleHi: 'पंचम भाव — नेतृत्व मानसिकता, शिक्षा, जन्म दर व निवेश',
    domainsEn: 'Rulers’ decisions, universities/education, national birth rate, speculative capital markets, arts.',
    domainsHi: 'शासकों की नीति-मानसिकता, शिक्षा, जन्म दर, निवेश बाज़ार एवं कला-संस्कृति।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Modern Mundane',
  },
  {
    houseNumber: 6,
    titleEn: '6th House — Armed Forces, Public Debt, Labor & Epidemics',
    titleHi: 'षष्ठ भाव — सशस्त्र बल, राष्ट्रीय ऋण, श्रम व महामारियाँ',
    domainsEn: 'Army/defense readiness, national debt/loans, labor unions, civil service, infectious outbreaks.',
    domainsHi: 'थल/जल/वायु सेना, राष्ट्रीय ऋण, श्रम संगठन एवं संक्रामक रोगों की स्थिति।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 7,
    titleEn: '7th House — Foreign Affairs, Treaties & Armed Conflict',
    titleHi: 'सप्तम भाव — विदेश नीति, संधियाँ व युद्ध',
    domainsEn: 'International diplomacy, foreign alliances or disputes, open war, demographic vital rates.',
    domainsHi: 'अंतरराष्ट्रीय कूटनीति, संधियाँ, विदेशी तनाव अथवा युद्ध एवं सामाजिक संबंध।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 8,
    titleEn: '8th House — Mortality, Natural Disasters & Foreign Debt',
    titleHi: 'अष्टम भाव — मृत्यु दर, प्राकृतिक आपदा व विदेशी ऋण',
    domainsEn: 'Public mortality rate, large-scale calamities (earthquakes/floods), treasury deficits, bilateral debt.',
    domainsHi: 'मृत्यु दर, भूकंप/बाढ़ जैसी बड़ी आपदाएँ, कोष संकट एवं विदेशी वित्तीय दायित्व।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 9,
    titleEn: '9th House — Judiciary, Law Courts, Maritime/Air Traffic & Dharma',
    titleHi: 'नवम भाव — न्यायपालिका, न्यायालय, विमानन-नौवहन व धर्म',
    domainsEn: 'Supreme courts, judicial integrity, maritime/air transport, higher science, religious endowments.',
    domainsHi: 'उच्च न्याय व्यवस्था, विधि-न्यायालय, समुद्री/हवाई यातायात, विज्ञान व धार्मिक संस्थाएँ।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 10,
    titleEn: '10th House — Executive Government, Head of State & Sovereignty',
    titleHi: 'दशम भाव — सरकार, राष्ट्राध्यक्ष व संप्रभु प्रतिष्ठा',
    domainsEn: 'Prime Minister/President, executive stability, foreign exports, international standing & governance.',
    domainsHi: 'राष्ट्राध्यक्ष/प्रधानमंत्री, शासन की स्थिरता, विदेश व्यापार व राष्ट्रीय प्रतिष्ठा।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 11,
    titleEn: '11th House — Parliament, Legislation, National Gains & Allies',
    titleHi: 'एकादश भाव — संसद, विधान, राष्ट्रीय आय व मित्र राष्ट्र',
    domainsEn: 'Parliaments/legislatures, enacted laws, treasury inflows, friendly international alliances.',
    domainsHi: 'संसद, विधायी कार्य, राष्ट्रीय लाभ/आय एवं मित्र राष्ट्रों से सहयोग।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
  {
    houseNumber: 12,
    titleEn: '12th House — Hospitals, Prisons, Espionage & Hidden Losses',
    titleHi: 'द्वादश भाव — अस्पताल, कारागार, गुप्तचर व व्यय',
    domainsEn: 'Intelligence services, covert plots, hospitals/prisons, foreign expenditure, losses or war setbacks.',
    domainsHi: 'गुप्तचर एजेंसियाँ, अस्पताल/कारागार, विदेशी व्यय एवं गोपनीय चुनौतियाँ।',
    sourceAttribution: 'B.V. Raman Ch. XXXI / Classical Mundane',
  },
];

export const MUNDANE_PLANET_SIGNIFICATIONS: ReadonlyArray<MundanePlanetSignification> = [
  { bodyId: 'Sun', tradition: 'classical_jyotish', roleEn: 'Head of State, executive authority, parliament leadership, sovereignty.', roleHi: 'राष्ट्राध्यक्ष, शासन सत्ता, संप्रभुता व प्रमुख नेता।', commoditiesAndSectors: 'Gold, copper, central administration' },
  { bodyId: 'Moon', tradition: 'classical_jyotish', roleEn: 'General populace, public attention, food supply, women & children.', roleHi: 'सामान्य जनता, जन-मानस, खाद्य व जल संसाधन।', commoditiesAndSectors: 'Silver, grains, liquids, public hospitality' },
  { bodyId: 'Mars', tradition: 'classical_jyotish', roleEn: 'Armed forces, police, fires, industrial accidents, border conflict.', roleHi: 'सेना, पुलिस, अग्नि, विवाद व युद्ध-संकेत।', commoditiesAndSectors: 'Copper, steel, manufacturing, defense' },
  { bodyId: 'Mercury', tradition: 'classical_jyotish', roleEn: 'Commerce, telecommunications, IT, press, transport & diplomacy.', roleHi: 'व्यापार, संचार, परिवहन, मीडिया व कूटनीति।', commoditiesAndSectors: 'Trade, publishing, IT, brass, logistics' },
  { bodyId: 'Jupiter', tradition: 'classical_jyotish', roleEn: 'Judiciary, courts, financial reserves, religious leaders & advisors.', roleHi: 'न्यायपालिका, वित्त सलाहकार, धर्मगुरु व समृद्धि।', commoditiesAndSectors: 'Gold, treasury banking, higher law' },
  { bodyId: 'Venus', tradition: 'classical_jyotish', roleEn: 'Diplomacy, peace treaties, arts, women, luxuries & tourism.', roleHi: 'कूटनीति, शांति वार्ता, कला, मनोरंजन व समृद्धि।', commoditiesAndSectors: 'Silver, aviation, apparel, hospitality' },
  { bodyId: 'Saturn', tradition: 'classical_jyotish', roleEn: 'Labor classes, democratic institutions, agriculture, mines & endurance.', roleHi: 'श्रम वर्ग, लोकतांत्रिक ढाँचा, कृषि, खनन व अनुशासन।', commoditiesAndSectors: 'Iron, coal, crude oil, construction, crops' },
  { bodyId: 'Rahu', tradition: 'classical_jyotish', roleEn: 'Foreign disruptions, sudden panics, covert diplomacy, unconventional waves.', roleHi: 'विदेशी हस्तक्षेप, आकस्मिक भ्रम, कूटचाल व नवाचार।', commoditiesAndSectors: 'Electronics, chemicals, pharmaceuticals, oil politics' },
  { bodyId: 'Ketu', tradition: 'classical_jyotish', roleEn: 'Natural calamities, sudden separations, public health epidemics, ascetic shifts.', roleHi: 'प्राकृतिक आपदा, विच्छेदन, महामारी व आकस्मिक परिवर्तन।', commoditiesAndSectors: 'Medicinal herbs, vaccines, emergency relief' },
  { bodyId: 'Uranus', tradition: 'modern_western', roleEn: 'Technological disruption, railways/aviation, protests, sudden regime shifts.', roleHi: 'तकनीकी क्रांति, उथल-पुथल व आकस्मिक सत्ता-परिवर्तन।', commoditiesAndSectors: 'Modern Western Mundane (Power grids, aerospace)' },
  { bodyId: 'Neptune', tradition: 'modern_western', roleEn: 'Maritime shipping, collective ideologies, misinformation, oil/gas.', roleHi: 'समुद्री व्यापार, सामूहिक विचारधारा व भ्रम।', commoditiesAndSectors: 'Modern Western Mundane (Marine, media illusions)' },
  { bodyId: 'Pluto', tradition: 'modern_western', roleEn: 'Structural transformation, intelligence agencies, deep crises & regeneration.', roleHi: 'गहन संरचनात्मक परिवर्तन, संकट व पुनर्निर्माण।', commoditiesAndSectors: 'Modern Western Mundane (Nuclear, underground reserves)' },
];

export const COUNTRY_CLASSICAL_RULING_SIGNS: ReadonlyArray<CountryRulingSignRef> = [
  { countryId: 'IN', countryNameEn: 'India', rulingSignIndex: 5, rulingSignName: 'Virgo (Kanya)', traditionSource: 'Indian Classical Tradition (Sharada Kashmir to Kanyakumari; Ptolemy also notes Capricorn)' },
  { countryId: 'US', countryNameEn: 'United States', rulingSignIndex: 2, rulingSignName: 'Gemini (Mithuna)', traditionSource: 'Ptolemy & B.V. Raman Ch. XXXI' },
  { countryId: 'GB', countryNameEn: 'United Kingdom', rulingSignIndex: 0, rulingSignName: 'Aries (Mesha)', traditionSource: 'Ptolemy & B.V. Raman Ch. XXXI' },
  { countryId: 'DE', countryNameEn: 'Germany', rulingSignIndex: 0, rulingSignName: 'Aries (Mesha)', traditionSource: 'Ptolemy & B.V. Raman Ch. XXXI' },
  { countryId: 'FR', countryNameEn: 'France', rulingSignIndex: 0, rulingSignName: 'Aries (Mesha)', traditionSource: 'Ptolemy & B.V. Raman Ch. XXXI' },
  { countryId: 'JP', countryNameEn: 'Japan', rulingSignIndex: 6, rulingSignName: 'Libra (Tula)', traditionSource: 'B.V. Raman Ch. XXXI Compilation' },
  { countryId: 'RU', countryNameEn: 'Russia', rulingSignIndex: 10, rulingSignName: 'Aquarius (Kumbha)', traditionSource: 'B.V. Raman Ch. XXXI Compilation' },
  { countryId: 'EG', countryNameEn: 'Egypt', rulingSignIndex: 11, rulingSignName: 'Pisces (Meena)', traditionSource: 'B.V. Raman Ch. XXXI Compilation' },
  { countryId: 'BR', countryNameEn: 'Brazil', rulingSignIndex: 5, rulingSignName: 'Virgo (Kanya)', traditionSource: 'B.V. Raman Ch. XXXI Compilation' },
  { countryId: 'CN', countryNameEn: 'China', rulingSignIndex: 6, rulingSignName: 'Libra / Leo (Classical Varies)', traditionSource: 'Traditional Compilation (Compare PRC 1949 Chart)' },
  { countryId: 'AU', countryNameEn: 'Australia', rulingSignIndex: 9, rulingSignName: 'Capricorn / Aquarius Ref', traditionSource: 'Modern Mundane Comparison (Compare 1901 Commonwealth)' },
  { countryId: 'CA', countryNameEn: 'Canada', rulingSignIndex: 3, rulingSignName: 'Cancer / Gemini Ref', traditionSource: 'Modern Mundane Comparison (Compare 1867 Dominion)' },
  { countryId: 'SA', countryNameEn: 'Saudi Arabia', rulingSignIndex: 8, rulingSignName: 'Sagittarius (Dhanu)', traditionSource: 'B.V. Raman Ch. XXXI (Arabia)' },
  { countryId: 'AE', countryNameEn: 'United Arab Emirates', rulingSignIndex: 8, rulingSignName: 'Sagittarius (Dhanu)', traditionSource: 'B.V. Raman Ch. XXXI (Arabia)' },
  { countryId: 'SG', countryNameEn: 'Singapore', rulingSignIndex: 4, rulingSignName: 'Leo (Simha · 1965 Chart)', traditionSource: 'Modern Foundation Chart Reference' },
  { countryId: 'ID', countryNameEn: 'Indonesia', rulingSignIndex: 6, rulingSignName: 'Libra / Virgo Maritime Zone', traditionSource: 'Regional Samhita Reference' },
  { countryId: 'ZA', countryNameEn: 'South Africa', rulingSignIndex: 6, rulingSignName: 'Libra / Capricorn Ref', traditionSource: 'Modern Mundane Comparison' },
  { countryId: 'TR', countryNameEn: 'Turkey', rulingSignIndex: 5, rulingSignName: 'Virgo (Asia Minor / Anatolia)', traditionSource: 'Ptolemy & B.V. Raman Ch. XXXI' },
];

const TENTH_LORD_BY_HOUSE: Record<number, string> = {
  1: 'National discipline, active governance initiatives, and strong executive focus on national identity.',
  2: 'Fiscal administration and trade policy emphasize state revenue, currency stability, and banking.',
  3: 'Innovation, infrastructure corridors, telecoms, media engagement, and border diplomacy take priority.',
  4: 'Focus on domestic infrastructure, land/agricultural policy, mines, and domestic public welfare.',
  5: 'Higher education, intellectual capital, leadership policy initiatives, and youth/market themes.',
  6: 'Heightened administrative contention, fiscal deficit/debt management, or defense/public-health strain.',
  7: 'International alliances, foreign diplomacy, treaties, and trade negotiations lead the national agenda.',
  8: 'Administrative obstructions, policy paralysis risk, crisis response, or sudden economic adjustments.',
  9: 'Judiciary, constitutional law, natural resources, maritime/air commerce, and research priorities.',
  10: 'Consolidated executive administration and institutional governance focus.',
  11: 'Legislative execution, economic income expansion, employment policy, and alliance gains.',
  12: 'Rising state expenditure, foreign commitments, confidential security operations, or leakages.',
};

/** Evaluates 10th-Lord disposition in the selected nation's Mesha Sankranti chart. */
export function evaluateTenthLordInMeshaChart(
  meshaSnapshot: MediniMomentCalculation,
): TenthLordMundaneAssessment {
  const lagnaIdx = meshaSnapshot.ascendantSignIndex;
  const tenthSignIdx = (lagnaIdx + 9) % 12;
  const tenthLord = SIGNS[tenthSignIdx].lord;
  const lordBody = meshaSnapshot.planets.find((p) => p.id === tenthLord);
  const placedHouse = lordBody?.houseNumber ?? 1;

  return {
    meshaLagnaSign: SIGNS[lagnaIdx].name,
    tenthHouseSign: SIGNS[tenthSignIdx].name,
    tenthLordPlanet: tenthLord,
    tenthLordHousePlaced: placedHouse,
    indicationEn: TENTH_LORD_BY_HOUSE[placedHouse] ?? 'Administrative review active.',
  };
}

/**
 * Finds the next sidereal Amavasya (New Moon, Sun–Moon elongation crossing 0°)
 * after the given target date, and maps which house (1st..12th) it strikes
 * across all 18 countries simultaneously from their classical ruling signs.
 */
export function computeLunationMultiCountryImpact(params: {
  year: number;
  month: number; // 1..12
  settings: MediniSettings;
}): {
  amavasyaUtcIso: string;
  signIndex: number;
  signName: string;
  nakshatraName: string;
  countryImpacts: CountryLunationImpactRow[];
} {
  const startDt = new Date(Date.UTC(params.year, Math.max(0, Math.min(11, params.month - 1)), 1, 0, 0, 0));
  const newMoonTime = Astronomy.SearchMoonPhase(0, startDt, 35);
  const utcMs = newMoonTime ? newMoonTime.date.getTime() : startDt.getTime();
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'UTC',
    utcOffsetMinutes: 0,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });
  const sun = snap.planets.find((p) => p.id === 'Sun');
  const lunSignIdx = sun?.signIndex ?? 0;

  const countryImpacts: CountryLunationImpactRow[] = COUNTRY_CLASSICAL_RULING_SIGNS.map((ref) => {
    const houseAffected = ((lunSignIdx - ref.rulingSignIndex + 12) % 12) + 1;
    const hDef = MUNDANE_TWELVE_HOUSES[houseAffected - 1];
    return {
      countryId: ref.countryId,
      countryNameEn: ref.countryNameEn,
      rulingSignName: ref.rulingSignName,
      houseAffected,
      houseDomainEn: hDef.titleEn,
    };
  });

  return {
    amavasyaUtcIso: snap.provenance.eventUtcIso,
    signIndex: lunSignIdx,
    signName: SIGNS[lunSignIdx].name,
    nakshatraName: sun?.nakshatraName ?? 'N/A',
    countryImpacts,
  };
}

/**
 * Computes comprehensive Mundane synthesis metrics (Mesha chart 12 houses, 10th-lord assessment,
 * Planetary Cabinet check for Raja/Mantri, and optional Ruler Natal comparison) for the given year & country.
 */
export function computeMundaneCabinetAndHouseBrief(params: {
  year: number;
  countryId: string;
  settings: MediniSettings;
}): {
  meshaSnapshot: MediniMomentCalculation;
  tenthLordEval: TenthLordMundaneAssessment;
  rajaLord: string;
  mantriLord: string;
  cabinetRoyalCheckNote: string;
} {
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === params.countryId) ?? MEDINI_COUNTRIES[0];
  const offsetMin = resolveUtcFromBirth(`${params.year}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;
  const sankrantis = computeYearlySankrantis({
    year: params.year,
    ayanamsha: params.settings.ayanamsa,
    offsetMinutes: offsetMin,
  });
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaSnapshot = computeMediniSnapshot({
    utcMs: mesha.ingressMs,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    utcOffsetMinutes: offsetMin,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
  });
  const samvatsara = computeMediniSamvatsara({
    year: params.year,
    ayanamsha: params.settings.ayanamsa,
    offsetMinutes: offsetMin,
  });

  const isRoyalKing = samvatsara.rajaLord === 'Sun' || samvatsara.rajaLord === 'Moon';
  const cabinetRoyalCheckNote = isRoyalKing
    ? `Samvatsara King (${samvatsara.rajaLord}) is a royal luminary (classical sovereign alignment per B.V. Raman Factor 4).`
    : `Samvatsara King (${samvatsara.rajaLord}) & Minister (${samvatsara.mantriLord}) are non-luminaries — classical planetary cabinet indicates testing executive/ministerial dynamics.`;

  return {
    meshaSnapshot,
    tenthLordEval: evaluateTenthLordInMeshaChart(meshaSnapshot),
    rajaLord: samvatsara.rajaLord,
    mantriLord: samvatsara.mantriLord,
    cabinetRoyalCheckNote,
  };
}
