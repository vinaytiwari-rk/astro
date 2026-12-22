import { describe, expect, it } from 'vitest';
import {
  computeComprehensiveSamudrikaReading,
  computeDualHandComparison,
  computeKundaliPalmistrySync,
  computeMinorLinesSummary,
  DEFAULT_PALMISTRY_ANSWERS,
} from '../palmistryEngine';
import {
  analyzeAllNineMounts,
  analyzeAllPalmLinesDeep,
  analyzeGhanshyamDasSamudrika,
  analyzeHastRekhayanYogasAndCautions,
  analyzeKundaliPalmLifeCheckers,
  analyzeMountSignMatrix,
  analyzeVedicSamudrikaAndKaraLakkhana,
} from '../palmistryClassicalRules';
import { scanPalmImageOffline } from '../palmScannerCv';
import type { ChartData } from '../types';

describe('Offline Samudrika Shastra & Palm Scanner Engine', () => {
  it('computes comprehensive Samudrika reading with thumb, finger ratios, and special signs', () => {
    const report = computeComprehensiveSamudrikaReading(DEFAULT_PALMISTRY_ANSWERS, {
      signs: ['matsya', 'trishul', 'til_jupiter'],
      thumbType: 'firm_balanced',
      fingerRatio: 'index_longer',
    });

    expect(report.handClassificationEn).toContain('Earth Hand');
    expect(report.thumbAndFingersEn).toContain('Willpower');
    expect(report.thumbAndFingersEn).toContain('Index (Jupiter) Finger');
    expect(report.signsSummaryEn).toHaveLength(3);
    expect(report.samudrikaYogasIdentifiedEn).toContain('Fish Sign (Matsya)');
    expect(report.samudrikaYogasIdentifiedEn).toContain('Trident (Trishul)');
    expect(report.samudrikaYogasIdentifiedEn).not.toContain('Mole on Palm / Mount');
  });

  it('computes 7-type Cheiro hand, nails, minor formations, professions, and 7-year timing roadmap without fake scores', () => {
    const report = computeComprehensiveSamudrikaReading(DEFAULT_PALMISTRY_ANSWERS, {
      signs: ['matsya'],
      thumbType: 'paddle_will',
      fingerRatio: 'index_longer',
      cheiroHandType: 'philosophic',
      palmConsistency: 'elastic_firm',
      nailType: 'fluted_ridged',
      minorFormations: ['line_of_mars', 'ring_of_solomon', 'mystic_cross'],
      handColor: 'yellow_bilious',
      fingerKnots: 'both_knots',
      headLineOrigin: 'separated_independent',
      childrenLines: 'two',
      moneyTriangleDetected: true,
      manibandhaCount: 3,
    });

    expect(report.cheiroHandAnalysisEn).toContain('Philosophic');
    expect(report.thumbAndFingersEn).toContain('Paddle-Shaped Will Thumb');
    expect(report.nailHealthEn).toContain('Fluted / Vertically Ridged');
    expect(report.minorFormationsSummaryEn).toHaveLength(3);
    expect(report.professionsEn.some((p) => p.includes('Jyotish') || p.includes('Law'))).toBe(true);
    expect(report.astroPalmistryEn).toContain('Active Right Hand');
    expect(report.sevenYearTimeline).toHaveLength(5);
    expect(report.lifeDomains).toHaveLength(12);
    expect(report.lifeDomains.find((d) => d.id === 'nature')?.predictionEn).toContain('Yellowish/bilious');
    expect(report.lifeDomains.find((d) => d.id === 'intellect')?.predictionEn).toContain('Both Knots');
    expect(report.lifeDomains.find((d) => d.id === 'wealth')?.predictionEn).toContain('Money Triangle');
    expect(report.classicalRemediesEn).toContain('Prana & Gyan Mudra');
    expect(report.primeDestinyRiseAge).not.toBe(24);
  });

  it('computes Kundali-Palmistry mount sync, dual-hand comparison, and minor lines summary', () => {
    const sync = computeKundaliPalmistrySync(
      [
        { id: 'jupiter', planetEn: 'Jupiter', planetHi: 'बृहस्पति', score: 78 },
        { id: 'saturn', planetEn: 'Saturn', planetHi: 'शनि', score: 70 },
        { id: 'venus', planetEn: 'Venus', planetHi: 'शुक्र', score: 45 },
      ],
      {
        shadbala: [
          { planet: 'Jupiter', ratio: 1.25, isStrong: true },
          { planet: 'Saturn', ratio: 0.82, isStrong: false },
          { planet: 'Venus', ratio: 1.15, isStrong: true },
        ],
      },
    );
    expect(sync).toHaveLength(7);
    expect(sync.find((s) => s.planet === 'Jupiter')?.alignmentStatus).toBe('Amplified (Both Strong)');
    expect(sync.find((s) => s.planet === 'Jupiter')?.noteEn).not.toContain('/100');
    expect(sync.find((s) => s.planet === 'Saturn')?.alignmentStatus).toBe('Earned Through Karma');
    expect(sync.find((s) => s.planet === 'Venus')?.alignmentStatus).toBe('Latent Kundali Potential');

    const dual = computeDualHandComparison(
      [{ id: 'fate', labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', confidence: 55 }],
      [{ id: 'fate', labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', confidence: 78 }],
    );
    expect(dual.harmonyScore).toBeGreaterThanOrEqual(40);
    expect(dual.verdictEn).toContain('Karma Exceeds Prarabdha');

    const minor = computeMinorLinesSummary({ moneyTriangleDetected: true, manibandhaCount: 3 });
    expect(minor.moneyEn).toContain('Dhan Trikona');
    expect(minor.manibandhaEn).toContain('3 Manibandha');

    const mountsDeep = analyzeAllNineMounts([
      { id: 'jupiter', status: 'Prominent' },
      { id: 'mars_lower', status: 'Prominent' },
      { id: 'moon', status: 'Flat' },
    ]);
    expect(mountsDeep.items).toHaveLength(9);
    expect(mountsDeep.radialVsUlnarEn).toContain('Radial Side Dominant');

    const linesDeep = analyzeAllPalmLinesDeep(DEFAULT_PALMISTRY_ANSWERS, 'separated_independent', true, 3);
    expect(linesDeep).toHaveLength(6);
    expect(linesDeep.find((l) => l.id === 'head')?.detailEn).toContain('Separated at origin');
  });

  it('evaluates Language of the Hand mount-sign matrix, Via Lasciva, and Hast-Rekhayan yogas', () => {
    const matrix = analyzeMountSignMatrix(
      [
        { id: 'jupiter', status: 'Prominent' },
        { id: 'sun', status: 'Prominent' },
        { id: 'venus', status: 'Prominent' },
      ],
      ['star_mount', 'grille_mount', 'temple_flag', 'square'],
      ['via_lasciva', 'mystic_cross'],
    );
    expect(matrix.some((m) => m.id === 'star_jupiter')).toBe(true);
    expect(matrix.some((m) => m.id === 'star_sun')).toBe(true);
    expect(matrix.some((m) => m.id === 'grille_venus_moon')).toBe(true);
    expect(matrix.some((m) => m.id === 'temple_flag_yoga')).toBe(true);
    expect(matrix.some((m) => m.id === 'via_lasciva_matrix')).toBe(true);

    const synthesis = analyzeHastRekhayanYogasAndCautions({
      answers: {
        ...DEFAULT_PALMISTRY_ANSWERS,
        lifeLine: 'forked_moon',
        heartLine: 'under_jupiter',
      },
      mounts: [
        { id: 'jupiter', status: 'Prominent' },
        { id: 'moon', status: 'Prominent' },
        { id: 'mercury', status: 'Prominent' },
      ],
      signs: ['matsya', 'triangle', 'shankha', 'square'],
      formations: ['ring_of_solomon', 'line_of_mars', 'via_lasciva'],
      fingerKnots: 'both_knots',
      manibandhaCount: 3,
      moneyTriangleDetected: true,
    });
    expect(synthesis.yogas.some((y) => y.id === 'bhakti_yoga')).toBe(true);
    expect(synthesis.yogas.some((y) => y.id === 'vidya_yoga')).toBe(true);
    expect(synthesis.yogas.some((y) => y.id === 'bhagyodaya_yoga')).toBe(true);
    expect(synthesis.travelAndCautions.some((c) => c.id === 'foreign_voyages')).toBe(true);
    expect(synthesis.travelAndCautions.some((c) => c.id === 'mars_guard')).toBe(true);
    expect(synthesis.travelAndCautions.some((c) => c.id === 'health_travel_caution')).toBe(true);
  });

  it('evaluates Vedic Samudrika, Kara-Lakkhana fingertip chakras, finger gaps, line density, and Lalaat-Rekha', () => {
    const insights = analyzeVedicSamudrikaAndKaraLakkhana({
      fingertipChakras: ['thumb', 'little'],
      fingerGap: 'tight_no_gap',
      lineDensity: 'few_deep',
      lalaatRekha: 'three_clear',
      signs: ['ankush', 'angushtha_yava', 'veena'],
      formations: ['ring_of_solomon', 'mystic_cross'],
    });
    expect(insights.some((i) => i.id === 'fingertip_chakras' && i.detailEn.includes('ancestral'))).toBe(true);
    expect(insights.some((i) => i.id === 'finger_gap_tight')).toBe(true);
    expect(insights.some((i) => i.id === 'line_density_few')).toBe(true);
    expect(insights.some((i) => i.id === 'lalaat_rekha' && i.detailEn.includes('Tri-Rekha'))).toBe(true);
    expect(insights.some((i) => i.id === 'vedic_anka_koshthi')).toBe(true);

    const shankhaInsights = analyzeVedicSamudrikaAndKaraLakkhana({
      fingertipChakras: [],
      fingerGap: 'wide_gaps',
      lineDensity: 'many_fine_network',
      lalaatRekha: 'not_checked',
      signs: [],
      formations: [],
    });
    expect(shankhaInsights.some((i) => i.id === 'fingertip_shankha')).toBe(true);
    expect(shankhaInsights.some((i) => i.id === 'finger_gap_wide')).toBe(true);
    expect(shankhaInsights.some((i) => i.id === 'line_density_many')).toBe(true);
  });

  it('evaluates Ghanshyam Das Samudrika Shastra (Shashthanguli, Yavamala, Prakriti, Voice/Gait, Padatala)', () => {
    const res = analyzeGhanshyamDasSamudrika({
      answers: DEFAULT_PALMISTRY_ANSWERS,
      sixFingers: 'six_fingers_shashthanguli',
      prakriti: 'sattva_pradhan',
      voiceGait: 'gambhir_hans',
      padatala: 'padma_chakra_dhwaja',
      signs: ['yavamala', 'kakapada'],
    });
    expect(res.some((r) => r.id === 'shashthanguli_yoga')).toBe(true);
    expect(res.some((r) => r.id === 'yavamala_wrist')).toBe(true);
    expect(res.some((r) => r.id === 'kakapada_caution')).toBe(true);
    expect(res.some((r) => r.id === 'prakriti_sattva_pradhan')).toBe(true);
    expect(res.some((r) => r.id === 'voice_gait_gambhir_hans')).toBe(true);
    expect(res.some((r) => r.id === 'padatala_padma_chakra_dhwaja')).toBe(true);
  });

  it('evaluates Kundali + Palm Life Checkers (Govt Job, Wealth/Debt, Marriage/Manglik, Property, Karma, Color)', () => {
    const mockChart = {
      ascendant: { signIndex: 4 }, // Leo
      planets: [
        { id: 'Sun', rasiHouseNumber: 10, houseNumber: 10 },
        { id: 'Mars', rasiHouseNumber: 7, houseNumber: 7 }, // Manglik check
        { id: 'Rahu', rasiHouseNumber: 4, houseNumber: 4 },
        { id: 'Mercury', rasiHouseNumber: 11, houseNumber: 11 },
        { id: 'Saturn', rasiHouseNumber: 3, houseNumber: 3, isRetrograde: true },
      ],
      shadbala: [
        { planet: 'Sun', ratio: 1.25, isStrong: true },
        { planet: 'Jupiter', ratio: 1.15, isStrong: true },
        { planet: 'Saturn', ratio: 0.85, isStrong: false },
        { planet: 'Mercury', ratio: 1.1, isStrong: true },
        { planet: 'Mars', ratio: 1.05, isStrong: true },
      ],
      vimshottari: [],
    } as unknown as ChartData;

    const checkers = analyzeKundaliPalmLifeCheckers({
      chart: mockChart,
      answers: DEFAULT_PALMISTRY_ANSWERS,
      mounts: [
        { id: 'sun', status: 'Prominent' },
        { id: 'mercury', status: 'Prominent' },
      ],
      signs: ['m_sign_palm', 'x_sign_palm'],
      fingerRatio: 'index_longer',
      moneyTriangleDetected: true,
      fingertipChakras: ['little'],
      childrenLines: 'two',
      formations: ['line_of_mars', 'ring_of_solomon'],
    });

    expect(checkers).toHaveLength(13);
    expect(checkers.find((c) => c.id === 'mars_mangal_remedy')).toBeDefined();
    expect(checkers.find((c) => c.id === 'govt_job_authority')?.tone).toBe('auspicious');
    expect(checkers.find((c) => c.id === 'wealth_debt_business')?.tone).toBe('auspicious');
    expect(checkers.find((c) => c.id === 'marriage_manglik_sync')?.tone).toBe('caution');
    expect(checkers.find((c) => c.id === 'color_and_prosperity_guide')?.verdictEn).toContain('Sun Lagna');
    expect(checkers.find((c) => c.id === 'retrograde_saturn_effect')?.verdictEn).toContain('Retrograde Saturn');
    expect(checkers.find((c) => c.id === 'children_success_sync')?.tone).toBe('auspicious');
    expect(checkers.find((c) => c.id === 'resilience_anti_superstition')).toBeDefined();
  });

  it('rejects plain white paper and aligns Left Hand thumb left vs Right Hand thumb right', () => {
    const w = 280;
    const h = 280;
    const makeCanvas = (fillPixel: (x: number, y: number) => [number, number, number, number]) => {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const [r, g, b, a] = fillPixel(x, y);
          const p = (y * w + x) * 4;
          data[p] = r;
          data[p + 1] = g;
          data[p + 2] = b;
          data[p + 3] = a;
        }
      }
      const fakeCtx = {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        lineCap: 'round',
        lineJoin: 'round',
        fillRect: () => {},
        save: () => {},
        restore: () => {},
        translate: () => {},
        rotate: () => {},
        scale: () => {},
        drawImage: () => {},
        beginPath: () => {},
        arc: () => {},
        fill: () => {},
        stroke: () => {},
        moveTo: () => {},
        lineTo: () => {},
        setLineDash: () => {},
        getImageData: () => ({ data, width: w, height: h }),
      };
      return {
        width: w,
        height: h,
        getContext: () => fakeCtx,
        toDataURL: () => 'data:image/png;base64,test',
      } as unknown as HTMLCanvasElement;
    };

    const origDoc = (globalThis as { document?: unknown }).document;
    const origVideo = (globalThis as { HTMLVideoElement?: unknown }).HTMLVideoElement;
    if (!origVideo) {
      (globalThis as { HTMLVideoElement?: unknown }).HTMLVideoElement = class {};
    }
    const whiteCanvas = makeCanvas(() => [245, 245, 245, 255]);
    (globalThis as { document?: unknown }).document = { createElement: () => whiteCanvas };
    try {
      const plainPaperRes = scanPalmImageOffline(whiteCanvas, 'right');
      expect(plainPaperRes.quality.isUsable).toBe(false);
      expect(plainPaperRes.lines).toHaveLength(0);
      expect(plainPaperRes.mounts).toHaveLength(0);
    } finally {
      (globalThis as { document?: unknown }).document = origDoc;
    }

    const palmCanvas = makeCanvas((x, y) => {
      const nx = x / w;
      const ny = y / h;
      const inPalm = nx >= 0.2 && nx <= 0.8 && ny >= 0.15 && ny <= 0.9;
      if (!inPalm) return [240, 240, 240, 255];
      const onHeart = Math.abs(ny - 0.36) < 0.015;
      const onHead = Math.abs(ny - (0.45 + (nx - 0.3) * 0.3)) < 0.015;
      const onLife = Math.abs(nx - 0.38) < 0.015 && ny > 0.45;
      if (onHeart || onHead || onLife) return [95, 65, 55, 255];
      return [210, 165, 138, 255];
    });
    (globalThis as { document?: unknown }).document = { createElement: () => palmCanvas };
    try {
      const leftRes = scanPalmImageOffline(palmCanvas, 'left');
      const rightRes = scanPalmImageOffline(palmCanvas, 'right');
      expect(leftRes.quality.isUsable).toBe(true);
      expect(rightRes.quality.isUsable).toBe(true);
      expect(leftRes.mounts.find((m) => m.id === 'venus')!.x).toBeLessThan(0.5);
      expect(rightRes.mounts.find((m) => m.id === 'venus')!.x).toBeGreaterThan(0.5);
    } finally {
      (globalThis as { document?: unknown }).document = origDoc;
      (globalThis as { HTMLVideoElement?: unknown }).HTMLVideoElement = origVideo;
    }
  });
});
