import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import {
  detectClassicalYogas,
  type DetectedClassicalYoga,
} from '../predictions/classicalYogasKb';
import {
  evaluate1001ParasharaYogas,
  type ParasharaYogaItem,
} from '../predictions/parashara1001YogasEngine';
import type { ChartData } from '../types';
import {
  evaluateClassicalTextRules,
  type EvaluatedClassicalRule,
} from './classicalTextRulesLibrary';

export interface UnifiedRuleTraceItem {
  ruleId: string;
  origin: 'Structured Shastra' | '1001 Yoga DB' | 'Bhanga Yoga Engine';
  name: string;
  nameHi: string;
  category: string;
  treatiseOrSource: string;
  conditions: string;
  exceptionsOrBhanga: string;
  opposingSignals: string;
  status: 'Active' | 'Partial / Bhanga' | 'Inactive';
  statusDetail: string;
}

export interface DetectedRuleConflict {
  id: string;
  severity: 'Conflict' | 'Warning' | 'Resolved by Bhanga';
  titleEn: string;
  titleHi: string;
  ruleA: string;
  ruleB: string;
  explanationEn: string;
  explanationHi: string;
  resolutionEn: string;
  resolutionHi: string;
}

export interface BenchmarkRuleAuditRow {
  chartName: string;
  activeShastricRules: number;
  active1001Yogas: number;
  conflictsFound: number;
  passedAssertions: boolean;
}

export interface RuleTestingReport {
  totalStructuredRules: number;
  activeStructuredRules: number;
  partialStructuredRules: number;
  total1001YogasEvaluated: number;
  active1001YogasCount: number;
  detectedBhangaYogasCount: number;
  conflicts: DetectedRuleConflict[];
  traceItems: UnifiedRuleTraceItem[];
  activeClassicalYogas: DetectedClassicalYoga[];
}

export function detectRuleConflicts(
  chart: ChartData,
  structuredRules: EvaluatedClassicalRule[],
  yogas1001: ParasharaYogaItem[]
): DetectedRuleConflict[] {
  const conflicts: DetectedRuleConflict[] = [];

  const rajayogaRule = structuredRules.find((r) => r.ruleId === 'RULE-BPHS-01');
  const debPlanets = chart.planets.filter((p) => p.dignity === 'Debilitated');
  const neechabhangaRule = structuredRules.find((r) => r.ruleId === 'RULE-BPHS-04');

  // Conflict 1: Debilitated involved planet vs Active Rajayoga or Pancha Mahapurusha
  if (rajayogaRule?.evaluation.status === 'Active' && debPlanets.length > 0) {
    const involvesDeb = debPlanets.some((d) =>
      rajayogaRule.evaluation.involvedPlanets.includes(d.id as any)
    );
    if (involvesDeb) {
      conflicts.push({
        id: 'CONF-RAJA-DEB',
        severity: neechabhangaRule?.evaluation.status === 'Active' ? 'Resolved by Bhanga' : 'Conflict',
        titleEn: 'Rajayoga Promise vs Planetary Debilitation',
        titleHi: 'राजयोग बल बनाम नीच ग्रह अवरोध',
        ruleA: 'RULE-BPHS-01 (Rajayoga)',
        ruleB: 'RULE-BPHS-04 (Debilitation / Neechabhanga)',
        explanationEn: `Rajayoga activates involving ${debPlanets.map((d) => d.id).join(', ')}, creating tension between high ambition and early confidence tests.`,
        explanationHi: `राजयोग में शामिल ग्रह (${debPlanets.map((d) => d.id).join(', ')}) नीच अवस्था में हैं, जिससे प्रारंभिक प्रयास के बाद ही स्थिर सफलता मिलती है।`,
        resolutionEn:
          neechabhangaRule?.evaluation.status === 'Active'
            ? 'Resolved via Neechabhanga: success arrives strongly in the latter half of Dasha.'
            : 'Focus on supporting the dispositor and checking D9 Navamsha dignity.',
        resolutionHi:
          neechabhangaRule?.evaluation.status === 'Active'
            ? 'नीचभंग सक्रिय होने से दशा के उत्तरार्ध में पूर्ण राजयोग फलित होगा।'
            : 'नवांश (D9) बल और राशि स्वामी के उपाय से संतुलन बनेगा।',
      });
    }
  }

  // Conflict 2: Gajakesari / Lunar Yoga vs Kemadruma Bhanga check
  const gaja = structuredRules.find((r) => r.ruleId === 'RULE-BPHS-02');
  const kem = structuredRules.find((r) => r.ruleId === 'RULE-BJ-01');
  if (gaja?.evaluation.status === 'Partial / Bhanga' || kem?.evaluation.status === 'Partial / Bhanga') {
    conflicts.push({
      id: 'CONF-LUNAR-POLARITY',
      severity: 'Warning',
      titleEn: 'Lunar Support vs Combust / Flanking Sensitivity',
      titleHi: 'चंद्र योग बनाम केमद्रुम / अस्त संवेदनशीलता',
      ruleA: 'RULE-BPHS-02 (Gajakesari)',
      ruleB: 'RULE-BJ-01 (Lunar Flanking / Kemadruma)',
      explanationEn: 'Lunar prosperity signals coexist with Moon flanking or Jupiter combustion sensitivity.',
      explanationHi: 'चंद्र-गुरु के शुभ संयोग के साथ मानसिक संवेदनशीलता या अस्त अवस्था का मिश्रित प्रभाव है।',
      resolutionEn: 'Verify Moon strength by Paksha Bala and Kendra benefic support before predicting uninterrupted emotional ease.',
      resolutionHi: 'शुक्ल/कृष्ण पक्ष बल तथा केंद्र शुभ ग्रहों का प्रभाव देखकर ही फलादेश निश्चित करें।',
    });
  }

  // Conflict 3: Marriage Harmony vs Manglik / Kuja Dosha
  const marriageRule = structuredRules.find((r) => r.ruleId === 'RULE-JP-01');
  const kujaRule = structuredRules.find((r) => r.ruleId === 'RULE-JP-02');
  if (
    marriageRule?.evaluation.status === 'Active' &&
    kujaRule &&
    kujaRule.evaluation.status !== 'Inactive'
  ) {
    conflicts.push({
      id: 'CONF-MARRIAGE-KUJA',
      severity: kujaRule.evaluation.status === 'Partial / Bhanga' ? 'Resolved by Bhanga' : 'Conflict',
      titleEn: '7th House Blessing vs Mars Kuja Heat',
      titleHi: 'सप्तमेश शुभत्व बनाम मांगलिक ऊर्जा',
      ruleA: 'RULE-JP-01 (7th/Venus Harmony)',
      ruleB: 'RULE-JP-02 (Kuja Dosha)',
      explanationEn: kujaRule.evaluation.statusReasonEn,
      explanationHi: kujaRule.evaluation.statusReasonHi,
      resolutionEn:
        kujaRule.evaluation.status === 'Partial / Bhanga'
          ? 'Classical Parihara (cancellation) neutralizes harsh Mars friction while preserving passionate bond.'
          : 'Balance assertive Mars temperament via partner chart Mars/7th synchronization.',
      resolutionHi:
        kujaRule.evaluation.status === 'Partial / Bhanga'
          ? 'मांगलिक दोष भंग (परिहार) लागू है, अतः दांपत्य आधार सुरक्षित रहता है।'
          : 'कुंडली मिलान में जीवनसाथी की कुंडली से मंगल संतुलन अवश्य जांचें।',
    });
  }

  // Conflict 4: Positive vs Arishta/Dosha active 1001 Yogas count check
  const activePositiveYogas = yogas1001.filter(
    (y) => !/dosha|arishta|daridra|kemadruma/i.test(`${y.category} ${y.name}`)
  );
  const activeDoshaYogas = yogas1001.filter((y) =>
    /dosha|arishta|daridra|kemadruma/i.test(`${y.category} ${y.name}`)
  );
  if (activePositiveYogas.length > 0 && activeDoshaYogas.length > 0) {
    conflicts.push({
      id: 'CONF-DUAL-YOGA-BALANCE',
      severity: 'Warning',
      titleEn: `Co-existing Benefic (${activePositiveYogas.length}) & Challenging (${activeDoshaYogas.length}) 1001-Yoga Signatures`,
      titleHi: `1001 योगों में शुभ (${activePositiveYogas.length}) एवं चुनौतीपूर्ण (${activeDoshaYogas.length}) संकेतों का सह-अस्तित्व`,
      ruleA: `PL7-${activePositiveYogas[0].id} (${activePositiveYogas[0].name})`,
      ruleB: `PL7-${activeDoshaYogas[0].id} (${activeDoshaYogas[0].name})`,
      explanationEn: 'Charts naturally hold both elevating yogas and cautionary combinations; Dasha lord ownership decides which manifests when.',
      explanationHi: 'एक ही कुंडली में शुभ योग और अरिष्ट/दोष दोनों हो सकते हैं; सक्रिय दशा तय करती है कि किस काल में कौन-सा फल प्रबल होगा।',
      resolutionEn: 'Inspect Shadbala + Dasha Timing rather than reading isolated positive or negative yogas unconditionally.',
      resolutionHi: 'केवल एक योग पढ़कर निर्णय न लें — षड्बल तथा वर्तमान दशा/अंतर्दशा के साथ तुलना करें।',
    });
  }

  // Conflict 5: Weak Shadbala (< 1.0 ratio) on weak Lagna Lord
  const lagnaSign = chart.ascendant.signIndex;
  const lagnaLord = chart.planets.find((p) => p.id === chart.ascendant.signLord);
  const sbLagna = chart.shadbala.find((s) => s.planet === lagnaLord?.id);
  if (lagnaLord && sbLagna && sbLagna.ratio < 1.0) {
    conflicts.push({
      id: 'CONF-LAGNA-SHADBALA',
      severity: 'Warning',
      titleEn: `Ascendant Lord (${lagnaLord.id}) Below Full Shadbala Threshold (${sbLagna.ratio.toFixed(2)}x)`,
      titleHi: `लग्नेश (${lagnaLord.id}) का षड्बल अनुपात 1.0 से कम (${sbLagna.ratio.toFixed(2)}x)`,
      ruleA: `Lagna Sign ${lagnaSign + 1}`,
      ruleB: 'Shadbala Rupa Minimum',
      explanationEn: 'Strong planetary yogas deliver best long-term execution when the Ascendant lord achieves >= 1.0 Shadbala ratio.',
      explanationHi: 'अन्य राजयोगों को पूर्ण रूप से धारण करने हेतु लग्नेश को बल/उपाय का सहयोग देना लाभकारी रहेगा।',
      resolutionEn: 'Cross-check D9 strength and Vargottama status before assuming weakness.',
      resolutionHi: 'नवांश बल और वर्गोत्तम स्थिति की जांच करके समग्र क्षमता का आकलन करें।',
    });
  }

  return conflicts;
}

export function runRuleTestingSuite(chart: ChartData): RuleTestingReport {
  const structuredRules = evaluateClassicalTextRules(chart);
  const eval1001 = evaluate1001ParasharaYogas(chart);
  const detectedYogas = detectClassicalYogas(chart);
  const conflicts = detectRuleConflicts(chart, structuredRules, eval1001.activeYogas);

  const structuredTrace: UnifiedRuleTraceItem[] = structuredRules.map((r) => ({
    ruleId: r.ruleId,
    origin: 'Structured Shastra',
    name: r.titleEn,
    nameHi: r.titleHi,
    category: r.category,
    treatiseOrSource: `${r.treatise} (${r.citation})`,
    conditions: r.conditionsEn,
    exceptionsOrBhanga: r.exceptionsBhangaEn,
    opposingSignals:
      conflicts
        .filter((c) => c.ruleA.includes(r.ruleId) || c.ruleB.includes(r.ruleId))
        .map((c) => c.titleEn)
        .join(' | ') || 'None detected in current chart',
    status: r.evaluation.status,
    statusDetail: r.evaluation.statusReasonEn,
  }));

  const yoga1001Trace: UnifiedRuleTraceItem[] = eval1001.activeYogas.map((y) => ({
    ruleId: `PL7-YOGA-${String(y.id).padStart(4, '0')}`,
    origin: '1001 Yoga DB',
    name: y.name,
    nameHi: y.name,
    category: y.category,
    treatiseOrSource: y.source || 'Brihat Parashara / PL7',
    conditions: y.condition,
    exceptionsOrBhanga: y.ruleCode ? `Formula Rule: ${y.ruleCode}` : 'Verify Dasha & Shadbala activation',
    opposingSignals:
      /dosha|arishta|daridra|kemadruma/i.test(`${y.category} ${y.name}`)
        ? 'Caution signal — evaluate benefic rescue & Bhanga'
        : 'None unless key graha is combust/debilitated',
    status: 'Active',
    statusDetail: y.matchReason || y.result,
  }));

  const bhangaTrace: UnifiedRuleTraceItem[] = detectedYogas.slice(0, 40).map((dy) => ({
    ruleId: `BHANGA-YOGA-${String(dy.id).padStart(3, '0')}`,
    origin: 'Bhanga Yoga Engine',
    name: dy.name,
    nameHi: dy.nameHi,
    category: dy.category,
    treatiseOrSource: dy.source,
    conditions: dy.conditionEn,
    exceptionsOrBhanga: dy.bhangaReasonEn || dy.bhangaStatus || 'Verified cleanly',
    opposingSignals:
      dy.bhangaStatus === 'Bhanga' || dy.bhangaStatus === 'Partial'
        ? dy.bhangaReasonEn || 'Partial cancellation active'
        : 'Clean unbroken yoga',
    status: dy.bhangaStatus === 'Bhanga' || dy.bhangaStatus === 'Partial' ? 'Partial / Bhanga' : 'Active',
    statusDetail: dy.resultEn,
  }));

  const activeStructuredRules = structuredRules.filter((r) => r.evaluation.status === 'Active').length;
  const partialStructuredRules = structuredRules.filter((r) => r.evaluation.status === 'Partial / Bhanga').length;

  return {
    totalStructuredRules: structuredRules.length,
    activeStructuredRules,
    partialStructuredRules,
    total1001YogasEvaluated: eval1001.allYogas.length,
    active1001YogasCount: eval1001.totalActive,
    detectedBhangaYogasCount: detectedYogas.length,
    conflicts,
    traceItems: [...structuredTrace, ...bhangaTrace, ...yoga1001Trace],
    activeClassicalYogas: detectedYogas,
  };
}

export function runBenchmarkSampleSuite(): BenchmarkRuleAuditRow[] {
  return SAMPLE_CHARTS.slice(0, 5).map((sample) => {
    const c = calculateChart(sample, DEFAULT_SETTINGS);
    const rules = evaluateClassicalTextRules(c);
    const y1001 = evaluate1001ParasharaYogas(c);
    const conflicts = detectRuleConflicts(c, rules, y1001.activeYogas);
    const activeRules = rules.filter((r) => r.evaluation.status === 'Active').length;
    return {
      chartName: sample.name,
      activeShastricRules: activeRules,
      active1001Yogas: y1001.totalActive,
      conflictsFound: conflicts.length,
      passedAssertions: rules.length >= 12 && y1001.allYogas.length >= 900,
    };
  });
}
