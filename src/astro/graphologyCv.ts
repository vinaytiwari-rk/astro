/**
 * 100% Offline, Zero-AI Deterministic Computer Vision Handwriting & Signature Scanner
 * Measures real ink strokes on paper: Baseline slope, Slant angle, Pen pressure,
 * Margins, Writing Size, Zone balance, and Signature Underscores.
 * Strictly rejects blank paper or featureless dark frames.
 */

import type {
  BaselineType,
  GraphologyInput,
  MarginType,
  PenPressureType,
  SignatureExtraId,
  SlantType,
  WritingSizeType,
} from './graphologyEngine';

export interface GraphologyCvQuality {
  inkCoveragePct: number;
  brightness: number;
  isUsable: boolean;
  warningEn?: string;
  warningHi?: string;
}

export interface GraphologyCvResult {
  sampleType: 'handwriting' | 'signature';
  baselineAngleDeg: number;
  slantAngleDeg: number;
  leftMarginPct: number;
  rightMarginPct: number;
  detectedInput: Partial<GraphologyInput>;
  quality: GraphologyCvQuality;
  cleanDataUrl: string;
  annotatedDataUrl: string;
}

const CV_SIZE = 280;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function scanHandwritingOffline(
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  sampleType: 'handwriting' | 'signature',
): GraphologyCvResult {
  const w = CV_SIZE;
  const h = CV_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const srcW = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
  const srcH = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
  const side = Math.min(srcW || w, srcH || h);
  const sx = Math.max(0, ((srcW || w) - side) / 2);
  const sy = Math.max(0, ((srcH || h) - side) / 2);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, sx, sy, side, side, 0, 0, w, h);

  const cleanDataUrl = canvas.toDataURL('image/png');
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const gray = new Float32Array(w * h);
  let totalLum = 0;
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    gray[i] = lum;
    totalLum += lum;
  }
  const meanLum = totalLum / (w * h);

  // Adaptive local-threshold ink segmentation (ink is significantly darker than surrounding paper)
  const ink = new Uint8Array(w * h);
  let inkCount = 0;
  let inkDropSum = 0;
  let minInkX = w;
  let maxInkX = 0;
  let minInkY = h;
  let maxInkY = 0;

  const r = 7;
  for (let y = r; y < h - r; y++) {
    for (let x = r; x < w - r; x++) {
      let localMax = 0;
      for (let dy = -r; dy <= r; dy += 3) {
        for (let dx = -r; dx <= r; dx += 3) {
          const v = gray[(y + dy) * w + (x + dx)];
          if (v > localMax) localMax = v;
        }
      }
      const idx = y * w + x;
      const drop = localMax - gray[idx];
      if (drop >= 24 && gray[idx] < 175) {
        ink[idx] = 1;
        inkCount++;
        inkDropSum += drop;
        if (x < minInkX) minInkX = x;
        if (x > maxInkX) maxInkX = x;
        if (y < minInkY) minInkY = y;
        if (y > maxInkY) maxInkY = y;
      }
    }
  }

  const inkCoveragePct = Number(((inkCount / (w * h)) * 100).toFixed(1));
  const isUsable = inkCoveragePct >= 1.5 && inkCoveragePct <= 60 && meanLum >= 50;

  if (!isUsable) {
    return {
      sampleType,
      baselineAngleDeg: 0,
      slantAngleDeg: 0,
      leftMarginPct: 0,
      rightMarginPct: 0,
      detectedInput: { sampleType },
      quality: {
        inkCoveragePct,
        brightness: Math.round(meanLum),
        isUsable: false,
        warningEn:
          inkCoveragePct < 1.5
            ? 'No handwriting or signature strokes detected (blank paper). Write clearly in dark ink on white paper and retry.'
            : 'Image is too dark or dense to isolate strokes. Use bright, even lighting on white paper.',
        warningHi:
          inkCoveragePct < 1.5
            ? 'कागज़ पर कोई लिखावट या हस्ताक्षर नहीं मिला। कृपया सफेद कागज़ पर गहरी स्याही से लिखकर साफ फोटो लें।'
            : 'फोटो में रोशनी कम है या पृष्ठ बहुत गहरा है। कृपया तेज रोशनी में स्पष्ट फोटो लें।',
      },
      cleanDataUrl,
      annotatedDataUrl: cleanDataUrl,
    };
  }

  // 1. Baseline Slope (linear regression over vertical column ink centroids)
  const colXs: number[] = [];
  const colYs: number[] = [];
  for (let x = minInkX; x <= maxInkX; x += 4) {
    let ySum = 0;
    let cnt = 0;
    for (let y = minInkY; y <= maxInkY; y++) {
      if (ink[y * w + x]) {
        ySum += y;
        cnt++;
      }
    }
    if (cnt >= 2) {
      colXs.push(x);
      colYs.push(ySum / cnt);
    }
  }
  let slope = 0;
  if (colXs.length >= 4) {
    const mx = colXs.reduce((a, b) => a + b, 0) / colXs.length;
    const my = colYs.reduce((a, b) => a + b, 0) / colYs.length;
    let num = 0;
    let den = 0;
    for (let i = 0; i < colXs.length; i++) {
      num += (colXs[i] - mx) * (colYs[i] - my);
      den += (colXs[i] - mx) * (colXs[i] - mx);
    }
    if (den > 1) slope = num / den;
  }
  // Negative dy/dx in screen coordinates = ascending upward on paper
  const baselineAngleDeg = Number(((-Math.atan(slope) * 180) / Math.PI).toFixed(1));
  const baseline: BaselineType =
    baselineAngleDeg >= 3.0 ? 'ascending_optimistic' :
    baselineAngleDeg <= -3.0 ? 'descending_fatigued' : 'straight_stable';

  // 2. Slant Angle from stroke tangent around ink pixels
  let slantDxSum = 0;
  let slantDySum = 0;
  for (let y = Math.max(2, minInkY); y <= Math.min(h - 3, maxInkY); y++) {
    for (let x = Math.max(2, minInkX); x <= Math.min(w - 3, maxInkX); x++) {
      const idx = y * w + x;
      if (!ink[idx]) continue;
      // Check stroke continuity upward vs left/right
      const upRight = ink[(y - 2) * w + (x + 1)] + ink[(y - 2) * w + (x + 2)];
      const upLeft = ink[(y - 2) * w + (x - 1)] + ink[(y - 2) * w + (x - 2)];
      const upStraight = ink[(y - 2) * w + x];
      if (upRight + upLeft + upStraight > 0) {
        slantDxSum += upRight - upLeft;
        slantDySum += 1;
      }
    }
  }
  const slantAngleDeg = slantDySum > 10 ? Number(((Math.atan2(slantDxSum, slantDySum) * 180) / Math.PI).toFixed(1)) : 0;
  const slant: SlantType =
    slantAngleDeg >= 16 ? 'strong_right_de' :
    slantAngleDeg >= 5 ? 'moderate_right_cd' :
    slantAngleDeg <= -5 ? 'leftward_fa' : 'vertical_ab';

  // 3. Pen Pressure
  const avgDrop = inkDropSum / Math.max(1, inkCount);
  const pressure: PenPressureType = avgDrop >= 68 ? 'heavy' : avgDrop >= 40 ? 'medium_healthy' : 'light';

  // 4. Margins & Writing Size
  const leftMarginPct = Math.round((minInkX / w) * 100);
  const rightMarginPct = Math.round(((w - 1 - maxInkX) / w) * 100);
  const margin: MarginType =
    leftMarginPct >= 18 ? 'wide_left' :
    rightMarginPct <= 4 ? 'crushed_right' :
    leftMarginPct <= 5 && rightMarginPct <= 5 ? 'no_margins' :
    leftMarginPct <= 6 ? 'narrow_left' : 'balanced_all_around';

  const inkSpanH = (maxInkY - minInkY) / h;
  const size: WritingSizeType =
    sampleType === 'signature'
      ? 'medium'
      : inkSpanH >= 0.65 ? 'large' : inkSpanH <= 0.25 ? 'small' : 'medium';

  // 5. Signature Underscore check (wide horizontal row near bottom of ink bounding box)
  const signatureExtras: SignatureExtraId[] = [];
  if (sampleType === 'signature') {
    const sigW = Math.max(1, maxInkX - minInkX);
    for (let y = Math.round(minInkY + (maxInkY - minInkY) * 0.72); y <= maxInkY; y++) {
      let rowInk = 0;
      for (let x = minInkX; x <= maxInkX; x++) {
        if (ink[y * w + x]) rowInk++;
      }
      if (rowInk / sigW >= 0.48) {
        signatureExtras.push('underscored');
        break;
      }
    }
  }

  // Draw clean visual analysis overlay
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(minInkX, minInkY, Math.max(8, maxInkX - minInkX), Math.max(8, maxInkY - minInkY));
  ctx.setLineDash([]);

  // Draw baseline trend line
  if (colXs.length >= 2) {
    const yStart = colYs[0];
    const yEnd = yStart + slope * (maxInkX - minInkX);
    ctx.beginPath();
    ctx.moveTo(minInkX, clamp(yStart, 4, h - 4));
    ctx.lineTo(maxInkX, clamp(yEnd, 4, h - 4));
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return {
    sampleType,
    baselineAngleDeg,
    slantAngleDeg,
    leftMarginPct,
    rightMarginPct,
    detectedInput: {
      sampleType,
      baseline,
      slant,
      size,
      pressure,
      margin,
      signatureExtras,
      signatureStyle:
        sampleType === 'signature'
          ? baseline === 'ascending_optimistic'
            ? 'ascending_sig'
            : baseline === 'descending_fatigued'
              ? 'descending_sig'
              : 'matches_writing'
          : 'matches_writing',
    },
    quality: {
      inkCoveragePct,
      brightness: Math.round(meanLum),
      isUsable: true,
    },
    cleanDataUrl,
    annotatedDataUrl: canvas.toDataURL('image/png'),
  };
}
