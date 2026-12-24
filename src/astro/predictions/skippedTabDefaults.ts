import type { AdvancedPredictiveReport } from './advancedTechniques';
import type { BhavatBhavamReport } from './bhavatBhavam';
import type { BhavarthaRatnakaraReport } from './bhavarthaRatnakara';
import type { BhriguNandiNadiReport } from './bhriguNandiNadi';
import type { DrishtiReport } from './drishtiPredictions';
import type { KpFourStepReport } from './kpFourStepEngine';
import type { LalKitabFullSystemReport } from './lalKitabSystem';
import type { LifeEventsAndLedgerReport } from './lifeEventsLedger';
import type { PastFutureLifeReport } from './pastFutureLife';
import type { YutiReport } from './yutiPredictions';

export function defaultYutiReport(): YutiReport {
  return {
    groups: [],
    maxConjunctionCount: 0,
    soloPlanets: [],
    summaryEn: '',
    summaryHi: '',
  };
}

export function defaultLifeEventsLedger(): LifeEventsAndLedgerReport {
  return {
    payaAndGandmool: {
      payaNameEn: '',
      payaNameHi: '',
      payaTone: 'mixed',
      payaMeaningEn: '',
      payaMeaningHi: '',
      isGandmool: false,
      nakshatraNameEn: '',
      nakshatraNameHi: '',
      pada: 1,
      gandmoolSeverity: 'None',
      gandmoolReadingEn: '',
      gandmoolReadingHi: '',
      shantiRemedyEn: '',
      shantiRemedyHi: '',
    },
    accidentProfile: {
      riskLevelEn: '',
      riskLevelHi: '',
      tone: 'mixed',
      riskTypesEn: '',
      riskTypesHi: '',
      cautionWindowsEn: '',
      cautionWindowsHi: '',
      precautionEn: '',
      precautionHi: '',
    },
    timelineEvents: [],
    timeline120Years: [],
    longevity: {
      categoryEn: '',
      categoryHi: '',
      pairScoreEn: '',
      pairScoreHi: '',
      hasAlpayuCaution: false,
      balarishtaStatusEn: '',
      balarishtaStatusHi: '',
      marakaWarningEn: '',
      marakaWarningHi: '',
      summaryEn: '',
      summaryHi: '',
      disclaimerEn: '',
      disclaimerHi: '',
    },
    deityAndMainPlanet: {
      ishtaDevataEn: '',
      ishtaDevataHi: '',
      ishtaBasisEn: '',
      ishtaBasisHi: '',
      ishtaMantra: '',
      mainPlanetEn: '',
      mainPlanetHi: '',
      supportingKingsEn: '',
      supportingKingsHi: '',
    },
    qaLedger: [],
  };
}

export function defaultBhavatBhavamReport(): BhavatBhavamReport {
  return {
    houses: [],
    keyDerivatives: [],
    summaryEn: '',
    summaryHi: '',
  };
}

export function defaultDrishtiReport(): DrishtiReport {
  return {
    planetaryDrishtis: [],
    mutualOppositions: [],
    houseDrishtis: [],
    summaryEn: '',
    summaryHi: '',
  };
}

export function defaultBhriguNandiNadiReport(): BhriguNandiNadiReport {
  return {
    directionLines: [],
    karmaCareerEn: '',
    karmaCareerHi: '',
    jivaWealthEn: '',
    jivaWealthHi: '',
    marriageNadiEn: '',
    marriageNadiHi: '',
    rahuKetuAxisEn: '',
    rahuKetuAxisHi: '',
    flankingKarmaEn: '',
    flankingKarmaHi: '',
    retrogradeShiftsEn: '',
    retrogradeShiftsHi: '',
    exchangesEn: '',
    exchangesHi: '',
    diseaseAlerts: [],
    guruCycles12Yr: [],
    specialRules: [],
    sources: [],
  };
}

export function defaultPastFutureLifeReport(): PastFutureLifeReport {
  return {
    pastLife: {
      headlineEn: '',
      headlineHi: '',
      genderEn: '',
      genderHi: '',
      lifeTypeEn: 'Human (Manushya Yoni)',
      lifeTypeHi: 'मनुष्य योनि',
      birthPlaceOrCountryEn: '',
      birthPlaceOrCountryHi: '',
      professionEn: '',
      professionHi: '',
      characterEn: '',
      characterHi: '',
      maritalStatusEn: '',
      maritalStatusHi: '',
      childrenEn: '',
      childrenHi: '',
      howDiedEn: '',
      howDiedHi: '',
      shashtiamsaDeityEn: '',
      shashtiamsaDeityHi: '',
      shashtiamsaNature: 'Benefic',
      previousRoleAndStationEn: '',
      previousRoleAndStationHi: '',
      purvaPunyaCarriedEn: '',
      purvaPunyaCarriedHi: '',
      unfinishedKarmaAndDebtsEn: '',
      unfinishedKarmaAndDebtsHi: '',
      ancestralD12ConnectionEn: '',
      ancestralD12ConnectionHi: '',
      pastLifeExitAndMemoryEn: '',
      pastLifeExitAndMemoryHi: '',
      chartFactors: [],
    },
    futureBecoming: {
      headlineEn: '',
      headlineHi: '',
      archetypeEn: '',
      archetypeHi: '',
      thisLifeMaturityEn: '',
      thisLifeMaturityHi: '',
      careerAndLegacyApexEn: '',
      careerAndLegacyApexHi: '',
      futureGatiEn: '',
      futureGatiHi: '',
      spiritualEvolutionIndex: 0,
      mokshaLikelihoodEn: 'Continuous Evolution (Earthly Karmayoga)',
      mokshaLikelihoodHi: 'सतत विकास (कर्मयोग पुनर्जन्म)',
      nextBirthGatiTier: 'Active Karmic Mastery',
      nextBirthLokaEn: '',
      nextBirthLokaHi: '',
      futureIncarnationProfileEn: '',
      futureIncarnationProfileHi: '',
      sadhanaToElevateEn: '',
      sadhanaToElevateHi: '',
      chartFactors: [],
    },
  };
}

export function defaultAdvancedTechniquesReport(targetDateDmy: string): AdvancedPredictiveReport {
  return {
    targetDateDmy,
    mepDegree: 0,
    mepDms: '',
    mmpPlanet: null,
    functionalProfiles: [],
    mepHits: [],
    transitTriggers: [],
    tripleTransitSummaryEn: '',
    tripleTransitSummaryHi: '',
    careerAudit: {
      serviceScore: 0,
      businessScore: 0,
      verdict: 'Hybrid / Consulting & Practice',
      verdictEn: '',
      verdictHi: '',
      serviceReasonsEn: [],
      serviceReasonsHi: [],
      businessReasonsEn: [],
      businessReasonsHi: [],
      prastharaCareerWindows: [],
    },
    specialModules: {
      darakaraka: null,
      marriageAudit: {
        harmonyScore: 0,
        dkSummaryEn: '',
        dkSummaryHi: '',
        d9SupportEn: '',
        d9SupportHi: '',
        discordRisksEn: [],
        discordRisksHi: [],
        cancellationsEn: [],
        cancellationsHi: [],
      },
      educationAudit: {
        score: 0,
        streamEn: '',
        streamHi: '',
        parentalStressFlag: false,
        summaryEn: '',
        summaryHi: '',
      },
      medicalAudit: {
        vitalityScore: 0,
        vulnerableAreasEn: [],
        vulnerableAreasHi: [],
        d6ResilienceEn: '',
        d6ResilienceHi: '',
        summaryEn: '',
        summaryHi: '',
      },
      kaalSarpaAudit: {
        status: 'None',
        nameEn: '',
        nameHi: '',
        cancellationsEn: [],
        cancellationsHi: [],
        summaryEn: '',
        summaryHi: '',
      },
    },
    houseSynthesis: [],
    totalRulesEvaluated: 0,
    totalRulesTriggered: 0,
    domainCounts: {
      career: 0,
      wealth: 0,
      marriage: 0,
      health: 0,
      education: 0,
      yogas: 0,
    },
    triggeredRules: [],
  };
}

export function defaultKpFourStepReport(): KpFourStepReport {
  return {
    planetSignifications: [],
    eventPromises: [],
    activeDashaEvaluation: {
      dashaLord: '',
      dashaSignifications: [],
      verdictEn: '',
      verdictHi: '',
    },
  };
}

export function defaultLalKitabSystemReport(): LalKitabFullSystemReport {
  return {
    isDharmiTeva: false,
    dharmiTevaNoteEn: '',
    dharmiTevaNoteHi: '',
    karmicDebts: [],
    sleepingHouses: [],
    kayamGrahas: [],
    kundaliUpayList: [],
  };
}

export function defaultBhavarthaRatnakaraReport(): BhavarthaRatnakaraReport {
  return {
    lagnaSignIndex: 0,
    lagnaNameEn: '',
    lagnaNameHi: '',
    primaryYogakaraka: 'None',
    primaryDhanaKaraka: 'Jupiter',
    functionalMalefics: [],
    rulesEvaluated: [],
    triggeredCount: 0,
  };
}
