import { describe, expect, it } from 'vitest';
import { scanHandwritingOffline } from '../graphologyCv';
import {
  computeGraphologyReading,
  computeKundaliGraphologySync,
  DEFAULT_GRAPHOLOGY_INPUT,
} from '../graphologyEngine';
import type { ChartData } from '../types';

describe('Graphology, Signature & Graphotherapy Engine', () => {
  it('computes 6-domain profile, letter traits, signature verdict, and 21-66 day Graphotherapy plan', () => {
    const report = computeGraphologyReading({
      ...DEFAULT_GRAPHOLOGY_INPUT,
      baseline: 'descending_fatigued',
      slant: 'strong_right_de',
      connectingStrokes: 'angles',
      letterTraits: ['low_t_bar', 'double_loop_o', 'close_i_dots'],
      signatureStyle: 'descending_sig',
      signatureExtras: ['strikethrough_slash'],
      letterWidth: 'wide',
      lineSpacing: 'crowded_tangled',
      wordEnding: 'decreasing',
      writingSpeed: 'fast_mind',
    });

    expect(report.domains).toHaveLength(6);
    expect(report.threeSections.generalSignsEn).toContain('Inclined (Right) Slant');
    expect(report.threeSections.generalSignsEn).toContain('Crowded/Tangled Lines');
    expect(report.threeSections.generalSignsEn).toContain('Fast Writing Speed');
    expect(report.threeSections.particularSignsEn).toContain('Decreasing word endings');
    expect(report.threeSections.resultantsEn.some((r) => r.includes('Wide Letters + Right Slant'))).toBe(true);
    expect(report.emotionalGaugeEn).toContain('DE / E+');
    expect(report.signatureVerdictEn).toContain('Slash/strikethrough');
    expect(report.graphotherapyPlan.some((g) => g.id === 'gt_t_bar')).toBe(true);
    expect(report.graphotherapyPlan.some((g) => g.id === 'gt_baseline')).toBe(true);
    expect(report.graphotherapyPlan.some((g) => g.id === 'gt_signature_clean')).toBe(true);
    expect(report.graphotherapyPlan.some((g) => g.id === 'gt_garlands')).toBe(true);
  });

  it('syncs Kundali Shadbala with Graphology traits across 5 core planets', () => {
    const mockChart = {
      shadbala: [
        { planet: 'Mercury', ratio: 1.2, isStrong: true },
        { planet: 'Sun', ratio: 0.85, isStrong: false },
        { planet: 'Moon', ratio: 1.05, isStrong: true },
        { planet: 'Mars', ratio: 1.15, isStrong: true },
        { planet: 'Saturn', ratio: 0.9, isStrong: false },
      ],
    } as unknown as ChartData;

    const sync = computeKundaliGraphologySync(mockChart, DEFAULT_GRAPHOLOGY_INPUT);
    expect(sync).toHaveLength(5);
    expect(sync.find((s) => s.planet === 'Mercury')?.statusEn).toContain('Amplified');
    expect(sync.find((s) => s.planet === 'Sun')?.statusEn).toContain('Graphotherapy Active');
  });

  it('rejects blank white paper and measures real ink strokes on synthetic signature', () => {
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
        fillRect: () => {},
        drawImage: () => {},
        strokeRect: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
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

    const whiteCanvas = makeCanvas(() => [250, 250, 250, 255]);
    (globalThis as { document?: unknown }).document = { createElement: () => whiteCanvas };
    try {
      const blankRes = scanHandwritingOffline(whiteCanvas, 'handwriting');
      expect(blankRes.quality.isUsable).toBe(false);
    } finally {
      (globalThis as { document?: unknown }).document = origDoc;
    }

    // Synthetic dark blue/black signature with underscore on white paper
    const sigCanvas = makeCanvas((x, y) => {
      const inWord = x >= 40 && x <= 230 && y >= 110 && y <= 145 && ((x + y) % 7 < 2 || y === 130);
      const onUnderscore = x >= 45 && x <= 225 && y >= 165 && y <= 168;
      if (inWord || onUnderscore) return [25, 30, 55, 255];
      return [248, 248, 248, 255];
    });
    (globalThis as { document?: unknown }).document = { createElement: () => sigCanvas };
    try {
      const sigRes = scanHandwritingOffline(sigCanvas, 'signature');
      expect(sigRes.quality.isUsable).toBe(true);
      expect(sigRes.detectedInput.signatureExtras).toContain('underscored');
    } finally {
      (globalThis as { document?: unknown }).document = origDoc;
      (globalThis as { HTMLVideoElement?: unknown }).HTMLVideoElement = origVideo;
    }
  });

  it('handles wavyline connectors, upper_retraced/lower_cradle traits, and signature discrepancy warnings', () => {
    const report = computeGraphologyReading({
      ...DEFAULT_GRAPHOLOGY_INPUT,
      connectingStrokes: 'wavyline',
      letterTraits: ['upper_retraced', 'lower_cradle'],
      signatureStyle: 'illegible_sig',
      baseline: 'descending_fatigued',
    });

    expect(report.domains[0]?.analysisEn).toContain('Wavyline Connectors');
    expect(report.letterInsightsEn.some((s) => s.includes('Retraced Upper Strokes'))).toBe(true);
    expect(report.letterInsightsEn.some((s) => s.includes('Cradle Lower Strokes'))).toBe(true);
    expect(report.domains[3]?.analysisEn).toContain('Public-vs-Private Gap');
    expect(report.domains[5]?.analysisEn).toContain('temporary physical fatigue');
  });

  it('calibrates forensic context for writing position (Kumari et al.) and writing instrument (ACE-V)', () => {
    const report = computeGraphologyReading({
      ...DEFAULT_GRAPHOLOGY_INPUT,
      writingPosition: 'standing_unsupported',
      writingInstrument: 'marker_felt',
    });

    expect(report.forensicContext.postureAndToolNoteEn).toContain('Kumari et al. 2024');
    expect(report.forensicContext.postureAndToolNoteEn).toContain('Marker / Felt-Tip Pen');
    expect(report.forensicContext.classVsIndividualEn).toContain('F–V–C–R');
    expect(report.forensicContext.lineQualityCaveatEn).toContain('ASB 070:2022');
  });

  it('includes ENFSI movement/5S/ratio profile, photo caveat, and supportive emotional care note', () => {
    const report = computeGraphologyReading({
      ...DEFAULT_GRAPHOLOGY_INPUT,
      movementType: 'finger_restricted',
      tallShortRatio: 'high_tall_ratio',
      baseline: 'descending_fatigued',
      size: 'small',
      pressure: 'uneven',
    });

    expect(report.forensicContext.movementAnd5SEn).toContain('Finger Movement');
    expect(report.forensicContext.movementAnd5SEn).toContain('High Tall-to-Short Ratio');
    expect(report.forensicContext.reproductionNoticeEn).toContain('Original vs. Photo Limitation');
    expect(report.domains[5]?.analysisEn).toContain('Emotional Care Note');
  });

  it('evaluates pen lifts / patching segmentation and 3-branch umbrella context', () => {
    const report = computeGraphologyReading({
      ...DEFAULT_GRAPHOLOGY_INPUT,
      penLiftsQuality: 'patching_retouching',
    });

    expect(report.forensicContext.penLiftAndSegmentationEn).toContain('Patching / Retouching');
    expect(report.forensicContext.umbrellaLanesEn).toContain('ANSI/ASB 011 & 070');
  });
});
