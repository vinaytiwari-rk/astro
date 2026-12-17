import { NAKSHATRAS } from './constants';
import { scanLocalDayCandidateWindows } from './muhurtaCandidateEngine';
import { buildMuhurtaRuleContext, evaluateMuhurtaRules, type MuhurtaRule } from './muhurtaRuleEvaluator';
import type { ChartData } from './types';

export interface MuhurtaConstraintWindow {
  dateIso: string;
  startTimeLocal: string;
  endTimeLocal: string;
  score: number;
  nakshatra: string;
  tithiNumber: number;
  tarabalaGood: boolean;
  chandrabalaGood: boolean;
  bhadraFree: boolean;
  panchakaFree: boolean;
  siddhiYoga: string | null;
  reasons: string[];
}

const GOOD_TARA_OFFSETS = new Set([1, 3, 5, 7, 8]);
const GOOD_CHANDRA_HOUSES = new Set([1, 3, 6, 7, 10, 11]);

/**
 * Multi-constraint solver now consumes the canonical candidate-time scanner.
 * This is a personal-bala research profile, not a substitute for a selected
 * purpose's source-verified Shastra rule set.
 */
export function solveMultiConstraintMuhurta(
  chart: ChartData,
  startDateIso: string = chart.input.date,
  scanDays: number = 90,
): MuhurtaConstraintWindow[] {
  const natalMoon = chart.planets.find((p) => p.id === 'Moon');
  if (!natalMoon) return [];

  const totalDays = Math.min(90, Math.max(1, Math.floor(scanDays)));
  const results: MuhurtaConstraintWindow[] = [];

  for (let day = 0; day < totalDays; day += 1) {
    const date = new Date(`${startDateIso}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + day);
    const dateIso = date.toISOString().slice(0, 10);

    const scan = scanLocalDayCandidateWindows({
      dateIso,
      latitude: chart.input.latitude,
      longitude: chart.input.longitude,
      timezone: chart.input.timezone,
      city: chart.input.city,
      settings: chart.settings,
      sampleStepMinutes: 30,
      boundaryPrecisionMinutes: 1,
      evaluate: (candidate, candidateTimeUtcMs) => {
        const p = candidate.panchang;
        const moon = candidate.planets.find((planet) => planet.id === 'Moon');
        if (!moon) {
          return { eligible: false, score: 0, reasons: [], cautions: ['Moon position unavailable'], stateKey: 'missing-moon' };
        }

        const nakIdx = p.nakshatra.index;
        const taraOffset = ((nakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
        const tarabalaGood = GOOD_TARA_OFFSETS.has(taraOffset);
        const chandraHouse = ((moon.signIndex - natalMoon.signIndex + 12) % 12) + 1;
        const chandrabalaGood = GOOD_CHANDRA_HOUSES.has(chandraHouse);
        const bhadraFree = !p.karana.name.toLowerCase().includes('vishti');

        const nakshatraProgress = (moon.longitude % (360 / 27)) / (360 / 27);
        const panchakaFree = !(
          (nakIdx === 21 && nakshatraProgress >= 0.5) ||
          [22, 23, 24, 25].includes(nakIdx)
        );

        const weekday = (['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(p.vara.name));
        let siddhiYoga: string | null = null;
        if (weekday === 4 && nakIdx === 7) siddhiYoga = 'Guru Pushya Yoga';
        else if (weekday === 0 && nakIdx === 7) siddhiYoga = 'Ravi Pushya Yoga';
        else if (weekday === 0 && nakIdx === 12) siddhiYoga = 'Sarvartha Siddhi (Sun+Hasta)';
        else if (weekday === 3 && nakIdx === 3) siddhiYoga = 'Sarvartha Siddhi (Wed+Rohini)';

        const rules: MuhurtaRule[] = [
          { id: 'personal-tarabala', purpose: '*', effect: tarabalaGood ? 'score' : 'caution', weight: 18, confidence: 'unverified', evidence: { title: 'Traditional Navatara practice', status: 'tradition-dependent' }, reasonEn: 'Tarabala', reasonHi: 'ताराबल', evaluate: () => true },
          { id: 'personal-chandrabala', purpose: '*', effect: chandrabalaGood ? 'score' : 'caution', weight: 18, confidence: 'unverified', evidence: { title: 'Traditional Chandrabala practice', status: 'tradition-dependent' }, reasonEn: `Chandrabala H${chandraHouse}`, reasonHi: `चन्द्रबल भाव ${chandraHouse}`, evaluate: () => true },
          { id: 'bhadra-free', purpose: '*', effect: bhadraFree ? 'score' : 'caution', weight: 8, confidence: 'unverified', evidence: { title: 'Muhūrta tradition: Vishti Karaṇa', status: 'tradition-dependent' }, reasonEn: bhadraFree ? 'Bhadra-Free' : 'Vishti (Bhadra) active', reasonHi: bhadraFree ? 'भद्रा-मुक्त' : 'विष्टि (भद्रा) सक्रिय', evaluate: () => true },
          { id: 'panchaka-free', purpose: '*', effect: panchakaFree ? 'score' : 'caution', weight: 8, confidence: 'unverified', evidence: { title: 'Panchaka calculation tradition', status: 'tradition-dependent' }, reasonEn: panchakaFree ? 'Panchaka-Free' : 'Panchaka interval', reasonHi: panchakaFree ? 'पंचक-मुक्त' : 'पंचक काल', evaluate: () => true },
          ...(siddhiYoga ? [{ id: 'special-siddhi-yoga', purpose: '*' as const, effect: 'score' as const, weight: 12, confidence: 'unverified' as const, evidence: { title: 'Traditional Siddhi Yoga combinations', status: 'tradition-dependent' as const }, reasonEn: siddhiYoga, reasonHi: siddhiYoga, evaluate: () => true }] : []),
        ];
        const evaluated = evaluateMuhurtaRules(rules, {
          purpose: 'personal-constraint-solver',
          candidateTimeUtcMs,
          values: { ...buildMuhurtaRuleContext(candidate, 'personal-constraint-solver', candidateTimeUtcMs).values, tarabalaGood, chandrabalaGood, bhadraFree, panchakaFree, chandraHouse, siddhiYoga },
        });
        const score = 40 + evaluated.scoreDelta;
        const reasons = evaluated.reasonsEn;

        const tithiNumber = p.tithi.number;
        const stateKey = [
          p.tithi.paksha, tithiNumber, nakIdx, p.yoga.name, p.karana.name,
          tarabalaGood, chandrabalaGood, bhadraFree, panchakaFree, siddhiYoga ?? 'none',
        ].join('|');

        return {
          eligible: score >= 80,
          score: Math.min(100, score),
          reasons,
          cautions: evaluated.cautionsEn,
          stateKey,
        };
      },
    });

    for (const window of scan.windows) {
      const p = window.midpointChart.panchang;
      const moon = window.midpointChart.planets.find((planet) => planet.id === 'Moon');
      if (!moon) continue;
      const nakIdx = p.nakshatra.index;
      const taraOffset = ((nakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
      const chandraHouse = ((moon.signIndex - natalMoon.signIndex + 12) % 12) + 1;
      const weekday = (['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(p.vara.name));
      let siddhiYoga: string | null = null;
      if (weekday === 4 && nakIdx === 7) siddhiYoga = 'Guru Pushya Yoga';
      else if (weekday === 0 && nakIdx === 7) siddhiYoga = 'Ravi Pushya Yoga';
      else if (weekday === 0 && nakIdx === 12) siddhiYoga = 'Sarvartha Siddhi (Sun+Hasta)';
      else if (weekday === 3 && nakIdx === 3) siddhiYoga = 'Sarvartha Siddhi (Wed+Rohini)';

      results.push({
        dateIso,
        startTimeLocal: window.startTimeLocal,
        endTimeLocal: window.endTimeLocal,
        score: window.score,
        nakshatra: NAKSHATRAS[nakIdx].name,
        tithiNumber: p.tithi.number,
        tarabalaGood: GOOD_TARA_OFFSETS.has(taraOffset),
        chandrabalaGood: GOOD_CHANDRA_HOUSES.has(chandraHouse),
        bhadraFree: !p.karana.name.toLowerCase().includes('vishti'),
        panchakaFree: !(
          (nakIdx === 21 && (moon.longitude % (360 / 27)) / (360 / 27) >= 0.5) ||
          [22, 23, 24, 25].includes(nakIdx)
        ),
        siddhiYoga,
        reasons: window.reasons,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.dateIso.localeCompare(b.dateIso)).slice(0, 50);
}
