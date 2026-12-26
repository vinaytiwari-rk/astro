/**
 * Universal Life Circumstances & Contextual Intelligence Engine
 *
 * UI-independent, extensible contextual framework ensuring NO astrology module
 * ever blindly assumes conventional family, relationship, career, health,
 * financial, or household-based lifestyles.
 *
 * Strict 3-tier separation:
 * A. User-Reported Facts (optional, never forced, Unknown ≠ No, Not Disclosed ≠ Confirmed)
 * B. Calculated Astrological Indicators (astronomical math is NEVER altered by context)
 * C. Interpretative Conclusions (rule applicability & wording adjusted to context)
 */

import type { BilingualText, ProfessionalDomainId } from './types';

export type ContextStatus =
  | 'applicable'
  | 'not_applicable'
  | 'confirmed'
  | 'user_reported'
  | 'unknown'
  | 'not_disclosed'
  | 'historically_applicable'
  | 'currently_applicable'
  | 'temporarily_applicable'
  | 'conflicting_information';

export type LifeContextCategory =
  | 'birth_childhood'
  | 'family_structure'
  | 'parental_status'
  | 'sibling_structure'
  | 'relationship_marital'
  | 'parenthood_children'
  | 'education_path'
  | 'career_livelihood'
  | 'financial_status'
  | 'property_housing'
  | 'migration_residence'
  | 'disability_accessibility'
  | 'health_voluntary'
  | 'renunciation_spiritual'
  | 'legal_institutional'
  | 'historical_event'
  | 'custom';

export type ParentalSituation =
  | 'both_alive'
  | 'father_deceased'
  | 'mother_deceased'
  | 'both_deceased'
  | 'orphaned_childhood'
  | 'orphaned_adulthood'
  | 'adopted'
  | 'foster_upbringing'
  | 'single_parent'
  | 'parents_separated_divorced'
  | 'estranged_from_parents'
  | 'raised_by_grandparents_relatives'
  | 'institutional_upbringing'
  | 'unknown_biological_parentage'
  | 'unknown'
  | 'not_disclosed';

export type MaritalSituation =
  | 'unmarried'
  | 'married'
  | 'divorced'
  | 'widowed'
  | 'remarried'
  | 'separated'
  | 'celibate_renunciate'
  | 'unknown'
  | 'not_disclosed';

export type ChildrenSituation =
  | 'has_children'
  | 'no_children'
  | 'voluntarily_childfree'
  | 'adoptive_parent'
  | 'assisted_reproduction_considered'
  | 'medical_factor_disclosed'
  | 'unknown'
  | 'not_disclosed';

export type CareerSituation =
  | 'employed'
  | 'business_self_employed'
  | 'unemployed'
  | 'homemaking'
  | 'retired'
  | 'student'
  | 'monastic_renunciate'
  | 'independent_creator'
  | 'unknown'
  | 'not_disclosed';

export type SpiritualLifestyle =
  | 'householder'
  | 'spiritual_inclination'
  | 'vairagya_detachment'
  | 'temporary_withdrawal'
  | 'voluntary_simplicity'
  | 'brahmacharya'
  | 'formal_renunciation_sanyasa'
  | 'established_monastic'
  | 'unknown'
  | 'not_disclosed';

export type PropertySituation =
  | 'owns_property'
  | 'rented_housing'
  | 'inherited_only'
  | 'non_material_lifestyle'
  | 'relocating'
  | 'unknown'
  | 'not_disclosed';

export type SiblingSituation =
  | 'has_siblings'
  | 'only_child'
  | 'deceased_sibling'
  | 'step_siblings'
  | 'unknown'
  | 'not_disclosed';

export interface TemporalContextEntry {
  id: string;
  category: LifeContextCategory;
  key: string;
  value: string;
  status: ContextStatus;
  tense: 'past' | 'current' | 'future_plan';
  startDateIso?: string;
  endDateIso?: string;
  source: 'user_reported' | 'verified_record' | 'unknown';
  note?: string;
}

export interface LifeContextProfile {
  /** Optional parental/family situation(s); supports combinations (e.g. adopted + mother_deceased) */
  parentalSituations?: ParentalSituation[];
  fatherStatus?: ContextStatus;
  motherStatus?: ContextStatus;
  maritalSituation?: MaritalSituation;
  childrenSituation?: ChildrenSituation;
  siblingSituation?: SiblingSituation;
  careerSituation?: CareerSituation;
  spiritualLifestyle?: SpiritualLifestyle;
  propertySituation?: PropertySituation;
  foreignResidence?: ContextStatus;
  disabilityReported?: ContextStatus;
  chronicHealthDisclosed?: ContextStatus;
  /** Extensible history / timeline — never overwrites historical states */
  timeline?: TemporalContextEntry[];
  /** Extensible arbitrary key-value facts supplied voluntarily by the native */
  customEntries?: TemporalContextEntry[];
}

export interface DomainContextEvaluation {
  domainId: ProfessionalDomainId;
  /** A. User-reported facts actively considered */
  consideredCircumstances: BilingualText[];
  /** Fields left Unknown or Not Disclosed (never treated as "No") */
  unknownOrUndisclosed: string[];
  /** Applicable analysis sections for this domain */
  applicableSections: BilingualText[];
  /** Rules/wording suppressed or modified due to context */
  suppressedRules: BilingualText[];
  /** Modified interpretation framing */
  contextualGuidance: BilingualText[];
  /** Conflicts detected between user-reported entries or vs. chart inference */
  conflictsDetected: BilingualText[];
  /** Flags used by domain engines to switch framing safely */
  flags: {
    fatherDeceased: boolean;
    motherDeceased: boolean;
    bothParentsDeceased: boolean;
    orphanOrNonParental: boolean;
    adoptedOrFoster: boolean;
    parentsSeparatedOrEstranged: boolean;
    isSanyasiOrMonastic: boolean;
    isUnmarriedOrCelibate: boolean;
    noChildrenOrChildfree: boolean;
    isOnlyChild: boolean;
    nonMaterialPriority: boolean;
    retiredOrUnemployed: boolean;
  };
  /** 3-tier provenance reminder */
  factVsInferenceNote: BilingualText;
}

export function createEmptyLifeContext(): LifeContextProfile {
  return {
    parentalSituations: ['unknown'],
    fatherStatus: 'unknown',
    motherStatus: 'unknown',
    maritalSituation: 'unknown',
    childrenSituation: 'unknown',
    siblingSituation: 'unknown',
    careerSituation: 'unknown',
    spiritualLifestyle: 'unknown',
    propertySituation: 'unknown',
    foreignResidence: 'unknown',
    disabilityReported: 'not_disclosed',
    chronicHealthDisclosed: 'not_disclosed',
    timeline: [],
    customEntries: [],
  };
}

export function evaluateDomainContext(
  domainId: ProfessionalDomainId,
  profile?: LifeContextProfile | null,
): DomainContextEvaluation {
  const ctx = profile ?? createEmptyLifeContext();
  const parental = new Set<ParentalSituation>(ctx.parentalSituations ?? ['unknown']);
  const fatherDeceased = parental.has('father_deceased') || parental.has('both_deceased');
  const motherDeceased = parental.has('mother_deceased') || parental.has('both_deceased');
  const bothParentsDeceased = parental.has('both_deceased') || (fatherDeceased && motherDeceased);
  const orphanOrNonParental =
    parental.has('orphaned_childhood') ||
    parental.has('orphaned_adulthood') ||
    parental.has('institutional_upbringing') ||
    parental.has('unknown_biological_parentage');
  const adoptedOrFoster =
    parental.has('adopted') ||
    parental.has('foster_upbringing') ||
    parental.has('raised_by_grandparents_relatives');
  const parentsSeparatedOrEstranged =
    parental.has('parents_separated_divorced') || parental.has('estranged_from_parents');

  const isSanyasiOrMonastic =
    ctx.spiritualLifestyle === 'formal_renunciation_sanyasa' ||
    ctx.spiritualLifestyle === 'established_monastic' ||
    ctx.careerSituation === 'monastic_renunciate' ||
    ctx.maritalSituation === 'celibate_renunciate';

  const isUnmarriedOrCelibate =
    ctx.maritalSituation === 'unmarried' ||
    ctx.maritalSituation === 'celibate_renunciate' ||
    ctx.spiritualLifestyle === 'brahmacharya' ||
    isSanyasiOrMonastic;

  const noChildrenOrChildfree =
    ctx.childrenSituation === 'no_children' ||
    ctx.childrenSituation === 'voluntarily_childfree' ||
    isSanyasiOrMonastic;

  const isOnlyChild = ctx.siblingSituation === 'only_child';
  const nonMaterialPriority =
    ctx.propertySituation === 'non_material_lifestyle' || isSanyasiOrMonastic;
  const retiredOrUnemployed =
    ctx.careerSituation === 'retired' || ctx.careerSituation === 'unemployed';

  const considered: BilingualText[] = [];
  const unknownOrUndisclosed: string[] = [];
  const applicable: BilingualText[] = [];
  const suppressed: BilingualText[] = [];
  const guidance: BilingualText[] = [];
  const conflicts: BilingualText[] = [];

  // Track unknown/undisclosed honestly (Unknown NEVER treated as No)
  if (!ctx.parentalSituations?.length || parental.has('unknown') || parental.has('not_disclosed')) {
    unknownOrUndisclosed.push('parental_situation');
  }
  if (!ctx.maritalSituation || ctx.maritalSituation === 'unknown' || ctx.maritalSituation === 'not_disclosed') {
    unknownOrUndisclosed.push('marital_situation');
  }
  if (!ctx.childrenSituation || ctx.childrenSituation === 'unknown' || ctx.childrenSituation === 'not_disclosed') {
    unknownOrUndisclosed.push('children_situation');
  }
  if (!ctx.careerSituation || ctx.careerSituation === 'unknown' || ctx.careerSituation === 'not_disclosed') {
    unknownOrUndisclosed.push('career_situation');
  }
  if (!ctx.spiritualLifestyle || ctx.spiritualLifestyle === 'unknown' || ctx.spiritualLifestyle === 'not_disclosed') {
    unknownOrUndisclosed.push('spiritual_lifestyle');
  }

  // Detect internal user-reported conflicts without discarding history
  if (
    parental.has('both_alive') &&
    (fatherDeceased || motherDeceased || bothParentsDeceased)
  ) {
    conflicts.push({
      en: 'Conflict in user-reported parental status: "both_alive" combined with deceased parent flag. Clarify if essential; preserving both entries as conflicting_information.',
      hi: 'उपयोगकर्ता द्वारा दिए गए माता-पिता स्थिति में विरोधाभास है। पुष्टि आवश्यक होने पर ही स्पष्ट करें।',
    });
  }
  // Check timeline historical conflicts (e.g., multiple entries marked conflicting_information)
  for (const entry of [...(ctx.timeline ?? []), ...(ctx.customEntries ?? [])]) {
    if (entry.status === 'conflicting_information') {
      conflicts.push({
        en: `Temporal entry flagged as conflicting (${entry.category}: ${entry.key}).`,
        hi: `कालक्रम प्रविष्टि विरोधाभासी चिह्नित है (${entry.category}: ${entry.key})।`,
      });
    }
  }

  // Domain-specific applicability & suppression rules
  if (domainId === 'parents') {
    if (bothParentsDeceased) {
      considered.push({
        en: 'User-reported fact: Both parents are deceased.',
        hi: 'उपयोगकर्ता-प्रदत्त तथ्य: माता-पिता दोनों दिवंगत हैं।',
      });
      suppressed.push({
        en: 'Suppressed: Present-tense parental relationship predictions, future lifespan projections, and ongoing parental health warnings.',
        hi: 'निलंबित: वर्तमान-कालिक माता-पिता संबंध भविष्यवाणियाँ, आगामी आयु अनुमान व स्वास्थ्य चेतावनियाँ।',
      });
      guidance.push({
        en: 'Reframed to family history, upbringing legacy, ancestral influences, inheritance context, and emotional resilience.',
        hi: 'विश्लेषण को पारिवारिक इतिहास, संस्कार, पैतृक विरासत व भावनात्मक प्रभाव पर केंद्रित किया गया है।',
      });
      applicable.push({
        en: 'Ancestral lineage (D12), legacy/inheritance context, past family imprint',
        hi: 'पैतृक विरासत (D12), पारिवारिक इतिहास व संस्कार प्रभाव',
      });
    } else if (fatherDeceased || motherDeceased) {
      const whoEn = fatherDeceased ? 'Father' : 'Mother';
      const whoHi = fatherDeceased ? 'पिता' : 'माता';
      considered.push({
        en: `User-reported fact: ${whoEn} is deceased.`,
        hi: `उपयोगकर्ता-प्रदत्त तथ्य: ${whoHi} दिवंगत हैं।`,
      });
      suppressed.push({
        en: `Suppressed: Present-tense predictions, future lifespan, and recurring health warnings for ${whoEn}.`,
        hi: `निलंबित: ${whoHi} के लिए वर्तमान संबंध भविष्यवाणी, आगामी आयु व स्वास्थ्य चेतावनियाँ।`,
      });
      guidance.push({
        en: `Analyzing ${whoEn} solely as past-life history & family impact; keeping the living parent's direct indicators active where applicable.`,
        hi: `${whoHi} का विश्लेषण केवल पारिवारिक स्मृति/प्रभाव के रूप में; जीवित अभिभावक के संकेतक सक्रिय।`,
      });
    }
    if (orphanOrNonParental || adoptedOrFoster) {
      considered.push({
        en: `Non-traditional upbringing reported (${Array.from(parental).join(', ')}).`,
        hi: `गैर-पारंपरिक पालन-पोषण स्थिति (${Array.from(parental).join(', ')})।`,
      });
      suppressed.push({
        en: 'Suppressed: Forced standard biological-parent bonding narratives.',
        hi: 'निलंबित: जैविक माता-पिता से संबंधित सामान्य बंधन व्याख्याएँ।',
      });
      guidance.push({
        en: 'Biological lineage indicators (H4/H9/D12) are framed strictly as traditional symbolism — separate from adoptive/foster/actual caregiving environment.',
        hi: 'जैविक कुल संकेत (H4/H9/D12) को केवल पारंपरिक प्रतीक के रूप में देखें — दत्तक/पालक देखभाल से अलग।',
      });
    }
    if (parentsSeparatedOrEstranged) {
      considered.push({
        en: 'Parental separation/estrangement noted — absence is NEVER equated with death.',
        hi: 'माता-पिता में अलगाव/दूरी — अनुपस्थिति को कभी मृत्यु के समान नहीं माना जाता।',
      });
    }
  }

  if (domainId === 'siblings') {
    if (isOnlyChild) {
      considered.push({
        en: 'User-reported fact: Only child (no biological siblings).',
        hi: 'उपयोगकर्ता-प्रदत्त तथ्य: इकलौती संतान (कोई जैविक भाई-बहन नहीं)।',
      });
      suppressed.push({
        en: 'Suppressed: Sibling count, brother/sister temperament, and sibling career narratives.',
        hi: 'निलंबित: भाई-बहन संख्या, स्वभाव व करियर संबंधी व्याख्याएँ।',
      });
      guidance.push({
        en: 'H3/D3 retained solely for courage, initiative, communication, and peer/cousin-like alliances.',
        hi: 'तृतीय भाव/D3 को केवल साहस, पराक्रम, संवाद व समकक्ष संबंधों के लिए पढ़ें।',
      });
    }
    if (ctx.siblingSituation === 'deceased_sibling') {
      suppressed.push({
        en: 'Suppressed: Present-tense health/lifespan predictions for deceased sibling.',
        hi: 'निलंबित: दिवंगत भाई-बहन हेतु वर्तमान स्वास्थ्य/आयु अनुमान।',
      });
    }
  }

  if (domainId === 'children') {
    if (isSanyasiOrMonastic) {
      considered.push({
        en: 'Renunciate / monastic context reported — biological progeny not assumed.',
        hi: 'संन्यास/मठवासी जीवन संदर्भ — संतान की पूर्वधारणा नहीं।',
      });
      suppressed.push({
        en: 'Suppressed: Conventional childbirth-timing expectations.',
        hi: 'निलंबित: पारंपरिक संतान-जन्म समय अपेक्षाएँ।',
      });
      guidance.push({
        en: 'H5/D7 reframed toward discipleship, teaching, intellectual legacy, and spiritual mentorship.',
        hi: 'पंचम भाव/D7 को शिष्य-परंपरा, शिक्षण व आध्यात्मिक मार्गदर्शन के संदर्भ में पढ़ें।',
      });
    } else if (noChildrenOrChildfree) {
      considered.push({
        en: `User-reported children context: ${ctx.childrenSituation}.`,
        hi: `उपयोगकर्ता-प्रदत्त संतान स्थिति: ${ctx.childrenSituation}।`,
      });
      guidance.push({
        en: 'Do not assume childbearing is desired or medically required; frame H5/D7 around creativity, mentorship, and optional progeny symbolism.',
        hi: 'संतान-प्राप्ति की पूर्वधारणा न रखें; पंचम भाव को सृजन व मार्गदर्शन संदर्भ में भी देखें।',
      });
    } else if (ctx.childrenSituation === 'adoptive_parent') {
      considered.push({
        en: 'Adoptive parenthood context — distinguish nurturing relationship from biological conception.',
        hi: 'दत्तक अभिभावक संदर्भ — पालन-पोषण व जैविक संतान को अलग रखें।',
      });
    }
  }

  if (domainId === 'spouse-marriage' || domainId === 'marital-affairs' || domainId === 'sexuality-intimacy') {
    if (isSanyasiOrMonastic) {
      considered.push({
        en: 'Renunciate / celibate lifestyle reported — marital partnership is not applicable as a default expectation.',
        hi: 'संन्यास/ब्रह्मचर्य जीवनशैली — विवाह को सामान्य अपेक्षा के रूप में लागू नहीं किया गया है।',
      });
      suppressed.push({
        en: 'Suppressed: Assumed marriage timing, spouse-profession, and marital-conflict predictions.',
        hi: 'निलंबित: विवाह समय, जीवनसाथी व्यवसाय व दांपत्य कलह अनुमान।',
      });
      guidance.push({
        en: 'H7/D9 interpreted solely for broader interpersonal alliances, public interaction, and inner dharma balance.',
        hi: 'सप्तम भाव/D9 को केवल सार्वजनिक संवाद व आंतरिक धर्म-संतुलन के रूप में पढ़ें।',
      });
    } else if (ctx.maritalSituation && !['unknown', 'not_disclosed'].includes(ctx.maritalSituation)) {
      considered.push({
        en: `User-reported marital status: ${ctx.maritalSituation} (temporal history preserved in timeline).`,
        hi: `उपयोगकर्ता-प्रदत्त वैवाहिक स्थिति: ${ctx.maritalSituation}।`,
      });
      if (ctx.maritalSituation === 'unmarried') {
        guidance.push({
          en: 'Never assume the native is currently married; frame analysis as optional partnership themes.',
          hi: 'विवाहित होने की पूर्वधारणा न रखें।',
        });
      }
      if (ctx.maritalSituation === 'divorced' || ctx.maritalSituation === 'widowed') {
        suppressed.push({
          en: 'Suppressed: Present-tense ongoing spouse harmony assumptions for a prior marriage.',
          hi: 'निलंबित: पूर्व विवाह हेतु वर्तमान दांपत्य सामंजस्य पूर्वधारणाएँ।',
        });
      }
    }
  }

  if (domainId === 'profession-career') {
    if (isSanyasiOrMonastic) {
      considered.push({
        en: 'Monastic/renunciate vocation reported.',
        hi: 'संन्यास/मठवासी जीवनचर्या।',
      });
      guidance.push({
        en: 'Distinguish conventional corporate employment from spiritual service, teaching, ashram stewardship, or contemplative livelihood.',
        hi: 'नौकरी/व्यवसाय के बजाय आध्यात्मिक सेवा, शिक्षण व आश्रम-जीवन के संदर्भ में देखें।',
      });
    } else if (retiredOrUnemployed) {
      considered.push({
        en: `Career context: ${ctx.careerSituation}.`,
        hi: `करियर संदर्भ: ${ctx.careerSituation}।`,
      });
      guidance.push({
        en: 'Focus on skill renewal, advisory roles, stability, and practical transitions rather than assuming active corporate employment.',
        hi: 'सक्रिय नौकरी की पूर्वधारणा के बिना कौशल विकास, मार्गदर्शन व व्यावहारिक विकल्पों पर ध्यान दें।',
      });
    }
  }

  if (domainId === 'financial-wealth' || domainId === 'home-property' || domainId === 'vehicles-luxury') {
    if (nonMaterialPriority) {
      considered.push({
        en: 'Non-material / renunciate lifestyle priority reported.',
        hi: 'गैर-भौतिक / संन्यास जीवन प्राथमिकता।',
      });
      guidance.push({
        en: 'Do not assume property accumulation, vehicle ownership, or wealth maximization are life objectives.',
        hi: 'संपत्ति संग्रह या वाहन स्वामित्व को अनिवार्य जीवन लक्ष्य न मानें।',
      });
    }
  }

  if (domainId === 'sanyasa-renunciation') {
    applicable.push({
      en: 'Moksha Trikona (H4/H8/H12), H9, Ketu, Atmakaraka, Karakamsha, D20 Vimshamsha, Western H9/H12/Saturn/Neptune',
      hi: 'मोक्ष त्रिकोण (H4/H8/H12), नवम, केतु, आत्मकारक, कारकांश, D20 व वेस्टर्न H9/H12/शनि/नेपच्यून',
    });
    guidance.push({
      en: 'Distinguish spiritual inclination, vairagya, temporary withdrawal, voluntary simplicity, formal Sanyasa, and established monastic life. Never declare someone a Sanyasi from a single Yoga.',
      hi: 'आध्यात्मिक रुचि, वैराग्य, अस्थायी एकांत, सादा जीवन, औपचारिक संन्यास और मठवासी जीवन को स्पष्ट रूप से अलग रखें।',
    });
  }

  // Record historical timeline entries relevant to this domain
  const timelineCount = (ctx.timeline ?? []).length;
  if (timelineCount > 0) {
    considered.push({
      en: `${timelineCount} temporal life-history entry/entries preserved (past statuses are never overwritten by current status).`,
      hi: `${timelineCount} कालक्रम जीवन प्रविष्टियाँ सुरक्षित रखी गई हैं।`,
    });
  }

  return {
    domainId,
    consideredCircumstances: considered,
    unknownOrUndisclosed,
    applicableSections: applicable,
    suppressedRules: suppressed,
    contextualGuidance: guidance,
    conflictsDetected: conflicts,
    flags: {
      fatherDeceased,
      motherDeceased,
      bothParentsDeceased,
      orphanOrNonParental,
      adoptedOrFoster,
      parentsSeparatedOrEstranged,
      isSanyasiOrMonastic,
      isUnmarriedOrCelibate,
      noChildrenOrChildfree,
      isOnlyChild,
      nonMaterialPriority,
      retiredOrUnemployed,
    },
    factVsInferenceNote: {
      en: 'Strict 3-tier separation: (A) User-Reported Facts remain ground-truth real-world context; (B) Astronomical chart calculations are never altered by context; (C) Interpretative conclusions are adjusted or suppressed to stay relevant, respectful, and non-contradictory.',
      hi: 'तीन-स्तरीय पृथक्करण: (A) उपयोगकर्ता-प्रदत्त तथ्य वास्तविक संदर्भ हैं; (B) खगोलीय गणनाएँ अपरिवर्तित रहती हैं; (C) व्याख्याएँ संदर्भानुसार समायोजित या निलंबित की जाती हैं।',
    },
  };
}
