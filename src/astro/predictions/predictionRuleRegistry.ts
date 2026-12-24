/**
 * Auditable Prediction Rule Registry
 * Separates executed calculation rules, interpretive templates, informational references,
 * and unverified rules so PredictionProvenance never cites unregistered or fabricated IDs.
 */

export type PredictionRuleKind =
  | 'executed'
  | 'interpretive_template'
  | 'informational'
  | 'unverified';

export type RuleEvaluationOutcome = 'passed' | 'failed' | 'unavailable';

export interface ExecutedRuleRecord {
  ruleId: string;
  kind: PredictionRuleKind;
  outcome: RuleEvaluationOutcome;
  evidence: string;
}

export interface PredictionRuleDefinition {
  ruleId: string;
  kind: PredictionRuleKind;
  system: string;
  module: string;
  description: string;
  classicalSource: string;
  sourceVerified: boolean;
}

export const PREDICTION_RULE_REGISTRY: Record<string, PredictionRuleDefinition> = {
  DOMAIN_H1_LAGNA_STRENGTH: {
    ruleId: 'DOMAIN_H1_LAGNA_STRENGTH',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates Lagna lord Shadbala ratio, dignity, Vargottama status, and H1 SAV bindus.',
    classicalSource: 'BPHS Ch. 27 (Shadbala); Ashtakavarga Adhyaya (verse attribution unverified for composite score)',
    sourceVerified: false,
  },
  DOMAIN_H2_H11_DHANA: {
    ruleId: 'DOMAIN_H2_H11_DHANA',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 2nd & 11th lord placements, SAV bindus, and D2 Hora Jupiter dignity.',
    classicalSource: 'Traditional Parashari Dhana Bhava synthesis (specific verse unverified)',
    sourceVerified: false,
  },
  DOMAIN_H10_KARMA_D10: {
    ruleId: 'DOMAIN_H10_KARMA_D10',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 10th lord Rasi & D10 Dasamsa dignity, H10 SAV bindus, and peak Shadbala planet.',
    classicalSource: 'BPHS Shodashavarga (D10); Ashtakavarga (composite weighting unverified)',
    sourceVerified: false,
  },
  DOMAIN_H7_KALATRA_D9: {
    ruleId: 'DOMAIN_H7_KALATRA_D9',
    kind: 'executed',
    system: 'Parashari + Jaimini',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 7th lord D1 & D9 Navamsha dignity, Venus dignity/combustion, H7 SAV, DK, and UL.',
    classicalSource: 'Traditional Parashari D9 + Jaimini UL/DK synthesis (specific verse unverified)',
    sourceVerified: false,
  },
  DOMAIN_H4_H5_VIDYA_D24_D7: {
    ruleId: 'DOMAIN_H4_H5_VIDYA_D24_D7',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 4th/5th lords, D24 Mercury dignity, D7 Jupiter dignity, and H4/H5 SAV bindus.',
    classicalSource: 'BPHS Shodashavarga (D7, D24); specific composite thresholds unverified',
    sourceVerified: false,
  },
  DOMAIN_H1_H6_H8_HEALTH: {
    ruleId: 'DOMAIN_H1_H6_H8_HEALTH',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates Sun/Moon Shadbala & dignity, H6/H8 lord placements, and H6/H8 SAV bindus.',
    classicalSource: 'Traditional Jyotisha constitution synthesis (non-medical; specific verse unverified)',
    sourceVerified: false,
  },
  DOMAIN_H9_BHAGYA: {
    ruleId: 'DOMAIN_H9_BHAGYA',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 9th lord placement/dignity, H9 SAV bindus, and Jupiter placement.',
    classicalSource: 'Traditional Parashari Bhagya Bhava synthesis (specific verse unverified)',
    sourceVerified: false,
  },
  DOMAIN_H12_MOKSHA_D20: {
    ruleId: 'DOMAIN_H12_MOKSHA_D20',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates 12th lord placement, Rahu/Ketu nodal axis, H12 SAV, and D20 Jupiter dignity.',
    classicalSource: 'BPHS Shodashavarga (D20); interpretive narrative unverified',
    sourceVerified: false,
  },
  DASHA_VIMSHOTTARI_PATH: {
    ruleId: 'DASHA_VIMSHOTTARI_PATH',
    kind: 'executed',
    system: 'Vimshottari Dasha',
    module: 'src/astro/dasha.ts',
    description: 'Resolves active MD/AD/PD periods from Moon birth Nakshatra balance at timezone-adjusted targetMs.',
    classicalSource: 'Brihat Parashara Hora Shastra, Ch. 46 (Vimshottari Dasha)',
    sourceVerified: true,
  },
  DASHA_MD_AD_MUTUAL_AXIS: {
    ruleId: 'DASHA_MD_AD_MUTUAL_AXIS',
    kind: 'executed',
    system: 'Vimshottari Dasha',
    module: 'src/astro/predictions/dashaAnalysis.ts',
    description: 'Computes 1/1, 1/7, 5/9, 3/11, 4/10, 2/12, or 6/8 mutual house distance between MD and AD lords.',
    classicalSource: 'Phaladeepika Ch. 19–22 (Dasha mutual disposition principles; scoring delta is software-derived)',
    sourceVerified: false,
  },
  GOCHAR_CHANDRA_VEDHA: {
    ruleId: 'GOCHAR_CHANDRA_VEDHA',
    kind: 'executed',
    system: 'Gochara Transit',
    module: 'src/astro/predictions/engine.ts',
    description: 'Computes planetary transits from Natal Moon with classical Vedha obstruction & exceptions.',
    classicalSource: 'Phaladeepika Ch. 26 (Gochara Phala)',
    sourceVerified: true,
  },
  GOCHAR_SADE_SATI: {
    ruleId: 'GOCHAR_SADE_SATI',
    kind: 'executed',
    system: 'Gochara Transit',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates Saturn transit in 12th, 1st, 2nd, 4th, or 8th house from Natal Moon.',
    classicalSource: 'Traditional Gochara (Sade Sati / Ashtama Shani; specific verse unverified)',
    sourceVerified: false,
  },
  VARGA_LORD_AND_KARAKA: {
    ruleId: 'VARGA_LORD_AND_KARAKA',
    kind: 'executed',
    system: 'Parashari Shodashavarga',
    module: 'src/astro/predictions/engine.ts',
    description: 'Evaluates focus-house lord and natural Karaka dignity/placement inside D2–D60.',
    classicalSource: 'Brihat Parashara Hora Shastra (Shodashavarga Adhyaya)',
    sourceVerified: true,
  },
  GRAHA_BHAVA_TEMPLATE: {
    ruleId: 'GRAHA_BHAVA_TEMPLATE',
    kind: 'interpretive_template',
    system: 'Parashari Natal',
    module: 'src/astro/predictions/propheticPlanetPredictor.ts',
    description: 'Selects planet-in-house interpretive template keyed by (planetId, houseNumber).',
    classicalSource: 'Traditional Graha-Bhava compilation (specific verse unverified)',
    sourceVerified: false,
  },
  GRAHA_DIGNITY_LORDSHIP_MODIFIER: {
    ruleId: 'GRAHA_DIGNITY_LORDSHIP_MODIFIER',
    kind: 'executed',
    system: 'Parashari Natal',
    module: 'src/astro/predictions/propheticPlanetPredictor.ts',
    description: 'Modifies planet reading by dignity, house ownership, functional role, aspects, conjunctions, Shadbala, and BAV.',
    classicalSource: 'Traditional Parashari dignity & Shadbala principles (composite text unverified)',
    sourceVerified: false,
  },
  CLASSICAL_BHANGA_D9_GATE: {
    ruleId: 'CLASSICAL_BHANGA_D9_GATE',
    kind: 'executed',
    system: 'Parashari Verification Gate',
    module: 'src/astro/predictions/classicalVerificationGate.ts',
    description: 'Evaluates Neechabhanga cancellation, D1–D9 confirmation/weakening, and combustion.',
    classicalSource: 'BPHS Neechabhanga & Navamsha principles (specific verse unverified)',
    sourceVerified: false,
  },
  HOUSE_WISE_BHAVA_SYNTHESIS: {
    ruleId: 'HOUSE_WISE_BHAVA_SYNTHESIS',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/houseWise.ts',
    description: 'Evaluates Bhava lordship, dignity, occupants, aspects, SAV bindus, Bhavabala, Argala, and Kartari.',
    classicalSource: 'BPHS Ch. 11–24 & Sarvashtakavarga (composite synthesis unverified)',
    sourceVerified: false,
  },
  PLANET_IN_SIGN_INTERPRETATION: {
    ruleId: 'PLANET_IN_SIGN_INTERPRETATION',
    kind: 'interpretive_template',
    system: 'Parashari',
    module: 'src/astro/predictions/planetInSign.ts',
    description: 'Selects planet-in-sign interpretive synthesis with dignity, Vargottama, Digbala, and dispositor context.',
    classicalSource: 'Saravali / Brihat Jataka / Phaladeepika compilation (verse attribution unverified)',
    sourceVerified: false,
  },
  PLANET_IN_NAKSHATRA_INTERPRETATION: {
    ruleId: 'PLANET_IN_NAKSHATRA_INTERPRETATION',
    kind: 'interpretive_template',
    system: 'Parashari + Nakshatra',
    module: 'src/astro/predictions/planetInNakshatra.ts',
    description: 'Selects Nakshatra Pada interpretive synthesis with Tarabala, Navamsha pada, and Vimshottari MD window.',
    classicalSource: 'Phaladeepika Ch. 11 / Brihat Samhita compilation (verse attribution unverified)',
    sourceVerified: false,
  },
  DEGREE_AVASTHA_ANALYSIS: {
    ruleId: 'DEGREE_AVASTHA_ANALYSIS',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/degreeWise.ts',
    description: 'Computes Baladi Avastha, Drekkana, Pushkara Navamsha/Bhaga, Gandanta, and Rashi Sandhi from exact degree.',
    classicalSource: 'BPHS Avasthadhyaya & Pushkara rules (composite strength % unverified)',
    sourceVerified: false,
  },
  GENERAL_DOMAIN_SYNTHESIS: {
    ruleId: 'GENERAL_DOMAIN_SYNTHESIS',
    kind: 'executed',
    system: 'Parashari',
    module: 'src/astro/predictions/generalPrediction.ts',
    description: 'Synthesizes house lords, Karakas, divisional charts, SAV bindus, and usable classical Yogas per life domain.',
    classicalSource: 'Classical Jyotisha multi-domain synthesis (composite weighting unverified)',
    sourceVerified: false,
  },
};

export function isRegisteredRuleId(ruleId: string): boolean {
  return Object.prototype.hasOwnProperty.call(PREDICTION_RULE_REGISTRY, ruleId);
}

export function areAllRulesSourceVerified(ruleIds: string[]): boolean {
  return (
    ruleIds.length > 0 &&
    ruleIds.every((rid) => isRegisteredRuleId(rid) && PREDICTION_RULE_REGISTRY[rid].sourceVerified)
  );
}

export interface ProvenanceValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateProvenanceIntegrity(provenance: {
  predictionId?: string;
  ruleIds: string[];
  executedRules?: ExecutedRuleRecord[];
  sourceVerified?: boolean;
  chartEvidence?: string[];
  limitations?: string;
}): ProvenanceValidationResult {
  const errors: string[] = [];
  const rawRuleIds = provenance.ruleIds ?? [];
  if (rawRuleIds.length === 0) {
    errors.push('ruleIds must be non-empty');
  }
  const executedRules = provenance.executedRules ?? [];
  if (executedRules.length === 0) {
    errors.push('executedRules must be non-empty');
  }

  const ruleIdSet = new Set<string>();
  for (const rid of rawRuleIds) {
    if (ruleIdSet.has(rid)) {
      errors.push(`Duplicate ruleId in ruleIds: ${rid}`);
    } else {
      ruleIdSet.add(rid);
    }
    if (!isRegisteredRuleId(rid)) {
      errors.push(`Unregistered ruleId: ${rid}`);
    }
  }

  const recordById = new Map<string, ExecutedRuleRecord>();
  for (const er of executedRules) {
    if (recordById.has(er.ruleId)) {
      errors.push(`Duplicate executedRules record for ruleId: ${er.ruleId}`);
    }
    if (!ruleIdSet.has(er.ruleId)) {
      errors.push(`Extra executedRules record not listed in ruleIds: ${er.ruleId}`);
    }
    if (!isRegisteredRuleId(er.ruleId)) {
      errors.push(`Unregistered executedRule ruleId: ${er.ruleId}`);
      continue;
    }
    const def = PREDICTION_RULE_REGISTRY[er.ruleId];
    if (def.kind === 'interpretive_template' && er.kind === 'executed') {
      errors.push(`Interpretive template ${er.ruleId} must never be labelled as executed`);
    }
    if (er.kind !== def.kind) {
      errors.push(`Kind mismatch for ${er.ruleId}: expected ${def.kind}, got ${er.kind}`);
    }
    if (!er.evidence || er.evidence.trim().length === 0) {
      errors.push(`Missing evidence for ${er.ruleId}`);
    }
    if (!['passed', 'failed', 'unavailable'].includes(er.outcome)) {
      errors.push(`Invalid outcome for ${er.ruleId}: ${String(er.outcome)}`);
    }
    recordById.set(er.ruleId, er);
  }

  for (const rid of ruleIdSet) {
    if (isRegisteredRuleId(rid) && !recordById.has(rid)) {
      errors.push(`Missing executedRules record for ruleId: ${rid}`);
    }
  }

  if (provenance.sourceVerified === true && !areAllRulesSourceVerified(Array.from(ruleIdSet))) {
    errors.push('sourceVerified cannot be true when any included rule has sourceVerified: false');
  }

  return { valid: errors.length === 0, errors };
}
