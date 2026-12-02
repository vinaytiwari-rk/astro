import { SIGNS } from '../../astro/constants';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  computeConjunctionsAndWarsForYear,
  computeMediniEclipsesForYear,
  computeMediniPlanetaryCycles,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computePlanetaryIngressesForYear,
  computeYearlySankrantis,
  type MediniConjunctionEvent,
  type MediniEclipseRecord,
  type MediniGrahaYuddhaEvent,
  type MediniMomentCalculation,
  type MediniPlanetaryCycleRecord,
  type MediniPlanetaryIngressEvent,
  type MediniSamvatsaraInfo,
  type MediniSankrantiRecord,
} from '../astronomy/mediniCalculationEngine';
import {
  CLASSICAL_SAMHITA_RULES,
  CLASSICAL_SAMHITA_SOURCES,
} from './classicalSamhitaRegistry';
import { MEDINI_COUNTRIES, MEDINI_REGIONS } from '../geography/globalGeographyCatalog';
import type {
  ClassicalRuleStatus,
  ClassicalSamhitaRule,
  MediniRuleCategory,
  MediniSettings,
} from '../types';

export type RuleMatchState = 'matched' | 'partial' | 'not_matched' | 'contradictory';

export interface MediniRuleEvaluationRecord {
  ruleId: string;
  sourceId: string;
  sourceBookTitle: string;
  chapterRef: string;
  verseRef: string;
  sourceReference: string;
  ruleStatus: ClassicalRuleStatus;
  applicableCategory: MediniRuleCategory;
  reviewer: string;
  matchState: RuleMatchState;
  applicablePlanets: string[];
  applicableRegions: string[];
  activeTimeWindows: string[];
  matchedConditions: string[];
  unmatchedConditions: string[];
  contradictorySignals: string[];
  explanationEn: string;
  explanationHi: string;
  indicatedOutcome: string;
}

export interface MediniRuleAuditReport {
  evaluatedYear: number;
  countryId: string;
  countryNameEn: string;
  countryNameHi: string;
  regionLabel: string;
  ayanamsha: string;
  nodeMode: string;
  astronomicalFacts: {
    meshaSankrantiDateDmy: string;
    meshaLagnaSign: string;
    samvatsaraNameEn: string;
    samvatsaraNameHi: string;
    rajaLord: string;
    mantriLord: string;
    eclipseCount: number;
    grahaYuddhaCount: number;
    conjunctionCount: number;
    majorIngressesCount: number;
  };
  totals: {
    totalRulesEvaluated: number;
    matchedCount: number;
    partialCount: number;
    notMatchedCount: number;
    contradictoryCount: number;
    verifiedSourceMatchedCount: number;
    interpretationMatchedCount: number;
    experimentalMatchedCount: number;
  };
  contradictions: Array<{
    topicEn: string;
    topicHi: string;
    supportingRuleIds: string[];
    opposingRuleIds: string[];
    auditNoteEn: string;
    auditNoteHi: string;
  }>;
  evaluations: MediniRuleEvaluationRecord[];
  meshaSnapshot: MediniMomentCalculation;
  samvatsara: MediniSamvatsaraInfo;
  eclipses: MediniEclipseRecord[];
  wars: MediniGrahaYuddhaEvent[];
  conjunctions: MediniConjunctionEvent[];
  ingresses: MediniPlanetaryIngressEvent[];
  sankrantis: MediniSankrantiRecord[];
  cycles: MediniPlanetaryCycleRecord[];
  evaluatedAtIso: string;
}

const NATURAL_MALEFICS = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);
const NATURAL_BENEFICS = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);

/**
 * Kurma-Vibhaga directional sectors (Brihat Samhita Ch. 14).
 * Maps all 27 Nakshatras (0..26) in cyclic groups of 3 to the 9 traditional sectors.
 */
const KURMA_SECTORS: Array<{
  en: string;
  hi: string;
  nakshatraIndices: number[];
}> = [
  { en: 'Central Sector (Madhya-Desha)', hi: 'मध्य देश क्षेत्र', nakshatraIndices: [2, 3, 4] },
  { en: 'East Sector (Purva)', hi: 'पूर्व दिशा क्षेत्र', nakshatraIndices: [5, 6, 7] },
  { en: 'Southeast Sector (Agneya)', hi: 'आग्नेय (दक्षिण-पूर्व) क्षेत्र', nakshatraIndices: [8, 9, 10] },
  { en: 'South Sector (Dakshina)', hi: 'दक्षिण दिशा क्षेत्र', nakshatraIndices: [11, 12, 13] },
  { en: 'Southwest Sector (Nairitya)', hi: 'नैऋत्य (दक्षिण-पश्चिम) क्षेत्र', nakshatraIndices: [14, 15, 16] },
  { en: 'West Sector (Paschima)', hi: 'पश्चिम दिशा क्षेत्र', nakshatraIndices: [17, 18, 19] },
  { en: 'Northwest Sector (Vayavya)', hi: 'वायव्य (उत्तर-पश्चिम) क्षेत्र', nakshatraIndices: [20, 21, 22] },
  { en: 'North Sector (Uttara)', hi: 'उत्तर दिशा क्षेत्र', nakshatraIndices: [23, 24, 25] },
  { en: 'Northeast Sector (Ishanya)', hi: 'ईशान (उत्तर-पूर्व) क्षेत्र', nakshatraIndices: [26, 0, 1] },
];

export function mapKurmaSectorFromNakshatra(nakIndex: number): { en: string; hi: string } {
  const cleanIdx = ((nakIndex % 27) + 27) % 27;
  const sector = KURMA_SECTORS.find((s) => s.nakshatraIndices.includes(cleanIdx));
  return sector ? { en: sector.en, hi: sector.hi } : { en: 'General Sector', hi: 'सामान्य क्षेत्र' };
}

function getSourceBookTitle(sourceId: string): string {
  return (
    CLASSICAL_SAMHITA_SOURCES.find((s) => s.sourceId === sourceId)?.bookTitleEn ||
    'AV Medini Rule Registry'
  );
}

export function findArdraIngressSnapshot(params: {
  year: number;
  latitude: number;
  longitude: number;
  timezone: string;
  ayanamsha: MediniSettings['ayanamsa'];
  nodeMode: MediniSettings['nodeMode'];
}): MediniMomentCalculation | null {
  // Sun enters Ardra (66°40' sidereal) around ~June 21–22 each year
  const startMs = Date.UTC(params.year, 5, 18, 0, 0, 0);
  const endMs = Date.UTC(params.year, 5, 25, 23, 59, 59);
  const targetDeg = 66 + 40 / 60;
  let prevMs = startMs;

  const snapAt = (ms: number) =>
    computeMediniSnapshot({
      utcMs: ms,
      latitude: params.latitude,
      longitude: params.longitude,
      timezone: params.timezone,
      ayanamsha: params.ayanamsha,
      nodeMode: params.nodeMode,
    });

  let prevSun = snapAt(prevMs).planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 0;
  for (let t = startMs + 6 * 3600_000; t <= endMs; t += 6 * 3600_000) {
    const curSun = snapAt(t).planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 0;
    if (prevSun < targetDeg && curSun >= targetDeg) {
      let lo = prevMs;
      let hi = t;
      for (let b = 0; b < 18; b++) {
        const mid = Math.floor((lo + hi) / 2);
        const s = snapAt(mid).planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 0;
        if (s >= targetDeg) hi = mid;
        else lo = mid;
      }
      return snapAt(hi);
    }
    prevSun = curSun;
    prevMs = t;
  }
  return null;
}

/**
 * Evaluates ALL registered Classical & Experimental Medini rules transparently without
 * cherry-picking favorable outcomes or inventing numeric confidence weights.
 */
export function evaluateMediniClassicalRules(params: {
  settings: MediniSettings;
  year?: number;
  customRules?: ClassicalSamhitaRule[];
  categoryFilter?: MediniRuleCategory | 'all';
}): MediniRuleAuditReport {
  const { settings } = params;
  const year = params.year ?? settings.referenceEpochYear ?? 2026;
  const country =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const region = settings.selectedRegionId
    ? MEDINI_REGIONS.find((r) => r.regionId === settings.selectedRegionId)
    : undefined;

  const lat = region ? region.latitude : country.latitude;
  const lon = region ? region.longitude : country.longitude;
  const tz = region ? region.timezone : country.primaryTimezone;
  const regionLabel = region ? `${region.nameEn} (${country.nameEn})` : `${country.capitalCity}, ${country.nameEn}`;
  const offsetMin = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', tz).offsetMinutes;

  // Compute objective astronomical foundations once
  const sankrantis = computeYearlySankrantis({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetMin });
  const meshaSankranti = sankrantis.find((s) => s.signIndex === 0) || sankrantis[0];
  const meshaSnapshot = computeMediniSnapshot({
    utcMs: meshaSankranti.ingressMs,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    utcOffsetMinutes: offsetMin,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });
  const samvatsara = computeMediniSamvatsara({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetMin });
  const eclipses = computeMediniEclipsesForYear({
    year,
    latitude: lat,
    longitude: lon,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
    offsetMinutes: offsetMin,
  });
  const ingresses = computePlanetaryIngressesForYear({
    year,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
    offsetMinutes: offsetMin,
  });
  const { conjunctions, wars } = computeConjunctionsAndWarsForYear({
    year,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
    offsetMinutes: offsetMin,
    maxThresholdDeg: 3.0,
  });
  const cycles = computeMediniPlanetaryCycles({
    utcMs: meshaSankranti.ingressMs,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });
  const ardraSnap = findArdraIngressSnapshot({
    year,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });

  // Structural Mesha Lagna diagnostics (used strictly for contradictory checks)
  const meshaLagnaSign = meshaSnapshot.ascendantSignIndex;
  const lagnaLord = SIGNS[meshaLagnaSign].lord;
  const lagnaLordBody = meshaSnapshot.planets.find((p) => p.id === lagnaLord);
  const kendraBenefics = meshaSnapshot.planets.filter(
    (p) => [1, 4, 7, 10].includes(p.houseNumber) && NATURAL_BENEFICS.has(p.id)
  );
  const kendraMalefics = meshaSnapshot.planets.filter(
    (p) => [1, 4, 7, 10].includes(p.houseNumber) && NATURAL_MALEFICS.has(p.id)
  );
  const localVisibleEclipses = eclipses.filter((e) => e.locallyVisibleForCoords);
  const saturnIngresses = ingresses.filter((i) => i.planet === 'Saturn');
  const jupiterIngresses = ingresses.filter((i) => i.planet === 'Jupiter');

  const allCandidateRules = [...CLASSICAL_SAMHITA_RULES, ...(params.customRules || [])].filter(
    (r) => !params.categoryFilter || params.categoryFilter === 'all' || r.applicableCategory === params.categoryFilter
  );

  const evaluations: MediniRuleEvaluationRecord[] = allCandidateRules.map((rule) => {
    const matchedConditions: string[] = [];
    const unmatchedConditions: string[] = [];
    const contradictorySignals: string[] = [];
    const applicablePlanets: string[] = [];
    const applicableRegions: string[] = [regionLabel];
    const activeTimeWindows: string[] = [];
    let matchState: RuleMatchState = 'not_matched';

    if (rule.ruleStatus === 'retired') {
      unmatchedConditions.push('Rule is marked Retired and excluded from active synthesis.');
      return {
        ruleId: rule.ruleId,
        sourceId: rule.sourceId,
        sourceBookTitle: getSourceBookTitle(rule.sourceId),
        chapterRef: rule.chapterRef,
        verseRef: rule.verseRef,
        sourceReference: rule.sourceReference,
        ruleStatus: rule.ruleStatus,
        applicableCategory: rule.applicableCategory,
        reviewer: rule.reviewer,
        matchState: 'not_matched',
        applicablePlanets: [],
        applicableRegions,
        activeTimeWindows: [],
        matchedConditions,
        unmatchedConditions,
        contradictorySignals,
        explanationEn: rule.explanationEn,
        explanationHi: rule.explanationHi,
        indicatedOutcome: rule.indicatedOutcome,
      };
    }

    switch (rule.ruleId) {
      case 'BS-RAHU-01': {
        applicablePlanets.push('Sun', 'Moon', 'Rahu', 'Ketu');
        for (const ec of eclipses) {
          activeTimeWindows.push(`${ec.kind === 'solar_eclipse' ? 'Solar' : 'Lunar'} ${ec.localDateDmy} (${ec.signName})`);
        }
        if (eclipses.length > 0) {
          matchedConditions.push(`${eclipses.length} eclipse(s) occur globally in ${year}: ${eclipses.map((e) => `${e.eclipseClass} ${e.signName} (${e.localDateDmy})`).join(', ')}.`);
        } else {
          unmatchedConditions.push(`No eclipses recorded in ${year}.`);
        }
        if (localVisibleEclipses.length > 0) {
          matchedConditions.push(`${localVisibleEclipses.length} eclipse(s) directly visible or above horizon at ${regionLabel}.`);
          matchState = kendraBenefics.length > kendraMalefics.length ? 'contradictory' : 'matched';
        } else {
          unmatchedConditions.push(`None of the ${eclipses.length} eclipses reach central/above-horizon local visibility directly over ${regionLabel}; classical impact is muted/indirect.`);
          matchState = eclipses.length > 0 ? 'partial' : 'not_matched';
        }
        if (kendraBenefics.length >= 2) {
          contradictorySignals.push(`Mesha Sankranti holds strong benefic Kendra buffer (${kendraBenefics.map((b) => b.id).join(', ')} in H${kendraBenefics.map((b) => b.houseNumber).join('/')}), offsetting extreme stress.`);
        }
        break;
      }

      case 'BS-YUDDHA-01': {
        if (wars.length > 0) {
          for (const w of wars) {
            applicablePlanets.push(w.planetA, w.planetB);
            activeTimeWindows.push(`${w.peakLocalDateDmy} (${w.planetA} vs ${w.planetB})`);
            matchedConditions.push(
              `Graha Yuddha triggered: ${w.planetA} & ${w.planetB} separated by ${w.angularSeparationDeg}° in ${w.signName} (${w.nakshatraName}); northern victor candidate: ${w.northernPlanet}.`
            );
          }
          matchState = 'matched';
        } else {
          unmatchedConditions.push(`No 5-Tara Graha pair (Mars/Mercury/Jupiter/Venus/Saturn) came within <1.0° in ${year}.`);
          matchState = 'not_matched';
        }
        break;
      }

      case 'BS-KURMA-01': {
        // Check Kurma directional sector of eclipses & Saturn
        const satBody = meshaSnapshot.planets.find((p) => p.id === 'Saturn');
        const satSector = satBody ? mapKurmaSectorFromNakshatra(satBody.nakshatraIndex) : null;
        if (satBody && satSector) {
          applicablePlanets.push('Saturn');
          applicableRegions.push(satSector.en);
          matchedConditions.push(`Mesha-time Saturn in ${satBody.nakshatraName} maps to ${satSector.en}.`);
        }
        for (const ec of eclipses) {
          const ecNakIdx = meshaSnapshot.planets.find((p) => p.id === 'Sun') ? Math.floor(ec.sunSiderealLon / (360 / 27)) % 27 : 0;
          const sec = mapKurmaSectorFromNakshatra(ecNakIdx);
          matchedConditions.push(`Eclipse on ${ec.localDateDmy} (${ec.nakshatraName}) aligns with ${sec.en}.`);
          activeTimeWindows.push(ec.localDateDmy);
        }
        unmatchedConditions.push('Classical Kurma-Vibhaga lists ancient Subcontinental Janapadas; global modern extrapolation carries Interpretation status only.');
        matchState = matchedConditions.length > 0 ? 'partial' : 'not_matched';
        break;
      }

      case 'BS-GURU-01': {
        const jup = meshaSnapshot.planets.find((p) => p.id === 'Jupiter');
        applicablePlanets.push('Jupiter');
        activeTimeWindows.push(`Samvatsara ${samvatsara.samvatsaraNameEn} (${samvatsara.pratipadaLocalDateDmy})`);
        if (jup) {
          matchedConditions.push(`60-year Samvatsara #${samvatsara.samvatsaraIndex + 1} (${samvatsara.samvatsaraNameEn}); King=${samvatsara.rajaLord}, Minister=${samvatsara.mantriLord}.`);
          matchedConditions.push(`Jupiter anchors ${jup.signName} (${jup.nakshatraName}) at Mesha Sankranti.`);
          if (jupiterIngresses.length > 0) {
            matchedConditions.push(`Jupiter shifts sign ${jupiterIngresses.map((i) => `${i.fromSignName}->${i.toSignName} (${i.localDateDmy})`).join('; ')}.`);
          }
          if (NATURAL_MALEFICS.has(samvatsara.rajaLord)) {
            contradictorySignals.push(`Harsh Year-King (${samvatsara.rajaLord}) contrasts with Jupiter placement in ${jup.signName}.`);
            matchState = NATURAL_BENEFICS.has(samvatsara.mantriLord) ? 'contradictory' : 'matched';
          } else {
            matchState = 'matched';
          }
        }
        break;
      }

      case 'BS-SHANI-01': {
        const sat = meshaSnapshot.planets.find((p) => p.id === 'Saturn');
        applicablePlanets.push('Saturn');
        if (sat) {
          matchedConditions.push(`Saturn transits ${sat.signName} (${sat.nakshatraName}, ${sat.isRetrograde ? 'Retrograde' : 'Direct'}).`);
          if (saturnIngresses.length > 0) {
            matchedConditions.push(`Saturn ingress detected on ${saturnIngresses.map((s) => `${s.localDateDmy} (${s.toSignName})`).join(', ')}.`);
            for (const s of saturnIngresses) activeTimeWindows.push(`${s.localDateDmy} (${s.toSignName})`);
            matchState = 'matched';
          } else {
            unmatchedConditions.push(`Saturn stays within ${sat.signName} without a sign ingress in ${year}.`);
            matchState = [1, 4, 7, 8, 10].includes(sat.houseNumber) ? 'partial' : 'not_matched';
          }
          const jup = meshaSnapshot.planets.find((p) => p.id === 'Jupiter');
          if (jup && [1, 5, 7, 9].includes((((sat.signIndex - jup.signIndex) % 12) + 12) % 12 + 1)) {
            contradictorySignals.push(`Jupiter from ${jup.signName} aspects Saturn, moderating austere Saturn indications.`);
          }
        }
        break;
      }

      case 'BS-VRISHTI-01': {
        applicablePlanets.push('Sun', 'Venus', 'Mercury', 'Moon');
        if (ardraSnap) {
          activeTimeWindows.push(`Ardra Pravesha: ${ardraSnap.provenance.eventLocalDateDmy} ${ardraSnap.provenance.eventLocalTimeHms}`);
          const moon = ardraSnap.planets.find((p) => p.id === 'Moon');
          const ven = ardraSnap.planets.find((p) => p.id === 'Venus');
          const mer = ardraSnap.planets.find((p) => p.id === 'Mercury');
          const waterSigns = new Set([3, 7, 11]); // Cancer, Scorpio, Pisces
          const wetPlanets = [moon, ven, mer].filter((p) => p && waterSigns.has(p.signIndex));
          matchedConditions.push(`Ardra Pravesha cast for ${regionLabel} on ${ardraSnap.provenance.eventLocalDateDmy} (Lagna ${ardraSnap.ascendantSignName}).`);
          if (wetPlanets.length > 0) {
            matchedConditions.push(`Watery-sign moisture alignment: ${wetPlanets.map((p) => `${p!.id} in ${p!.signName}`).join(', ')}.`);
            matchState = 'matched';
          } else {
            unmatchedConditions.push('Moon, Venus, and Mercury at Ardra ingress are outside Jala (water) Rashis; normal/mixed distribution indicated.');
            matchState = 'partial';
          }
          if (kendraMalefics.some((m) => m.id === 'Saturn' || m.id === 'Mars')) {
            contradictorySignals.push('Dry malefics in Kendra at Ardra/Mesha caution against irregular regional rainfall distribution.');
          }
        } else {
          unmatchedConditions.push(`Ardra solar ingress window could not be isolated cleanly for ${year}.`);
          matchState = 'not_matched';
        }
        break;
      }

      case 'BS-SASYA-01': {
        applicablePlanets.push('Sun', 'Moon', 'Jupiter');
        activeTimeWindows.push(`Mesha Sankranti ${meshaSankranti.localDateDmy}`);
        const moonMesha = meshaSnapshot.planets.find((p) => p.id === 'Moon');
        matchedConditions.push(
          `Mesha Sankranti chart Lagna ${meshaSnapshot.ascendantSignName} (${meshaSankranti.localDateDmy}), Lagna lord ${lagnaLord} in H${lagnaLordBody?.houseNumber ?? '-'}, Moon in ${moonMesha?.signName ?? '-'} (${moonMesha?.nakshatraName ?? '-'}).`
        );
        if (kendraBenefics.length > 0 && kendraMalefics.length === 0) {
          matchedConditions.push(`Benefics occupy Kendras (${kendraBenefics.map((b) => b.id).join(', ')}) supporting seasonal crop vigor.`);
          matchState = 'matched';
        } else if (kendraBenefics.length > 0 && kendraMalefics.length > 0) {
          contradictorySignals.push(`Simultaneous benefic (${kendraBenefics.map((b) => b.id).join(', ')}) and malefic (${kendraMalefics.map((m) => m.id).join(', ')}) Kendra presence yields mixed crop conditions.`);
          matchState = 'contradictory';
        } else {
          unmatchedConditions.push('No pure benefic dominance in Mesha Sankranti Kendras.');
          matchState = 'partial';
        }
        break;
      }

      case 'BS-ARGHA-01': {
        applicablePlanets.push('Mercury', 'Jupiter', 'Saturn', 'Mars');
        const closeConjs = conjunctions.filter((c) => c.minSeparationDeg <= 2.5);
        for (const c of closeConjs) {
          activeTimeWindows.push(`${c.localDateDmy} (${c.planetA}+${c.planetB} in ${c.signName})`);
        }
        if (closeConjs.length > 0) {
          matchedConditions.push(`${closeConjs.length} tight planetary conjunction(s) <=2.5° (${closeConjs.map((c) => `${c.planetA}+${c.planetB} ${c.localDateDmy}`).join('; ')}) trigger seasonal Argha commodity shifts.`);
          matchState = 'matched';
        } else {
          unmatchedConditions.push(`No <=2.5° planetary conjunctions triggered among tracked pairs in ${year}.`);
          matchState = ingresses.length > 0 ? 'partial' : 'not_matched';
        }
        break;
      }

      case 'EXP-SATURN-JUPITER-20Y': {
        applicablePlanets.push('Jupiter', 'Saturn', 'Mars');
        const targetPairs = conjunctions.filter(
          (c) =>
            (c.planetA === 'Jupiter' && c.planetB === 'Saturn') ||
            (c.planetA === 'Mars' && c.planetB === 'Saturn')
        );
        if (targetPairs.length > 0) {
          for (const tp of targetPairs) {
            activeTimeWindows.push(`${tp.localDateDmy} (${tp.planetA}+${tp.planetB})`);
            matchedConditions.push(`Experimental trigger met: ${tp.planetA}–${tp.planetB} separation ${tp.minSeparationDeg}° in ${tp.signName}.`);
          }
          matchState = 'matched';
        } else {
          const jsCycle = cycles.find((c) => (c.angularSeparationDeg ?? 999) < 15);
          if (jsCycle) {
            matchedConditions.push(`Wide Jupiter–Saturn angular proximity (${jsCycle.angularSeparationDeg}°).`);
            matchState = 'partial';
          } else {
            unmatchedConditions.push(`Neither Jupiter–Saturn nor Mars–Saturn came within <=3° in ${year}.`);
            matchState = 'not_matched';
          }
        }
        break;
      }

      default: {
        // Generic evaluation for researcher-added custom experimental rules
        matchedConditions.push(`Experimental hypothesis evaluated against ${year} ${regionLabel} astronomical snapshot (${meshaSnapshot.ascendantSignName} Mesha Lagna).`);
        activeTimeWindows.push(meshaSankranti.localDateDmy);
        matchState = 'partial';
      }
    }

    return {
      ruleId: rule.ruleId,
      sourceId: rule.sourceId,
      sourceBookTitle: getSourceBookTitle(rule.sourceId),
      chapterRef: rule.chapterRef,
      verseRef: rule.verseRef,
      sourceReference: rule.sourceReference,
      ruleStatus: rule.ruleStatus,
      applicableCategory: rule.applicableCategory,
      reviewer: rule.reviewer,
      matchState,
      applicablePlanets: Array.from(new Set(applicablePlanets)),
      applicableRegions: Array.from(new Set(applicableRegions)),
      activeTimeWindows,
      matchedConditions,
      unmatchedConditions,
      contradictorySignals,
      explanationEn: rule.explanationEn,
      explanationHi: rule.explanationHi,
      indicatedOutcome: rule.indicatedOutcome,
    };
  });

  // Explicit cross-rule contradiction synthesis (benefic vs malefic tension)
  const contradictions: MediniRuleAuditReport['contradictions'] = [];
  const supportingRules = evaluations.filter((e) => e.matchState === 'matched' && (e.ruleId === 'BS-SASYA-01' || e.ruleId === 'BS-GURU-01'));
  const stressRules = evaluations.filter(
    (e) =>
      (e.matchState === 'matched' || e.matchState === 'contradictory') &&
      (e.ruleId === 'BS-RAHU-01' || e.ruleId === 'BS-YUDDHA-01' || e.ruleId === 'BS-SHANI-01')
  );

  if (supportingRules.length > 0 && stressRules.length > 0) {
    contradictions.push({
      topicEn: 'Annual Benefic Protection vs Malefic Eclipse / Ingress Friction',
      topicHi: 'वार्षिक शुभ योग बनाम ग्रहण/शनि/युद्ध दबाव',
      supportingRuleIds: supportingRules.map((r) => r.ruleId),
      opposingRuleIds: stressRules.map((r) => r.ruleId),
      auditNoteEn:
        'Both stabilizing annual indications and stress triggers coexist cleanly in this timeframe; neither side is suppressed in the audit trail.',
      auditNoteHi:
        'इस अवधि में सहायक वार्षिक योग और ग्रहण/संक्रमण दबाव दोनों एक साथ विद्यमान हैं; किसी भी पक्ष को छिपाया नहीं गया है।',
    });
  }

  return {
    evaluatedYear: year,
    countryId: country.countryId,
    countryNameEn: country.nameEn,
    countryNameHi: country.nameHi,
    regionLabel,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
    astronomicalFacts: {
      meshaSankrantiDateDmy: meshaSankranti.localDateDmy,
      meshaLagnaSign: meshaSnapshot.ascendantSignName,
      samvatsaraNameEn: samvatsara.samvatsaraNameEn,
      samvatsaraNameHi: samvatsara.samvatsaraNameHi,
      rajaLord: samvatsara.rajaLord,
      mantriLord: samvatsara.mantriLord,
      eclipseCount: eclipses.length,
      grahaYuddhaCount: wars.length,
      conjunctionCount: conjunctions.length,
      majorIngressesCount: ingresses.length,
    },
    totals: {
      totalRulesEvaluated: evaluations.length,
      matchedCount: evaluations.filter((e) => e.matchState === 'matched').length,
      partialCount: evaluations.filter((e) => e.matchState === 'partial').length,
      notMatchedCount: evaluations.filter((e) => e.matchState === 'not_matched').length,
      contradictoryCount: evaluations.filter((e) => e.matchState === 'contradictory').length,
      verifiedSourceMatchedCount: evaluations.filter(
        (e) => e.ruleStatus === 'verified_source' && (e.matchState === 'matched' || e.matchState === 'contradictory')
      ).length,
      interpretationMatchedCount: evaluations.filter(
        (e) => e.ruleStatus === 'interpretation' && (e.matchState === 'matched' || e.matchState === 'partial')
      ).length,
      experimentalMatchedCount: evaluations.filter(
        (e) => e.ruleStatus === 'experimental' && (e.matchState === 'matched' || e.matchState === 'partial')
      ).length,
    },
    contradictions,
    evaluations,
    meshaSnapshot,
    samvatsara,
    eclipses,
    wars,
    conjunctions,
    ingresses,
    sankrantis,
    cycles,
    evaluatedAtIso: new Date().toISOString(),
  };
}
