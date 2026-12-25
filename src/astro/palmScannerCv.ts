/**
 * 100% Offline, Zero-AI Deterministic Computer Vision Palm Scanner
 * Uses pure HTML5 Canvas image processing (YCbCr skin segmentation,
 * local contrast normalization, multi-directional Sobel/crease energy mapping,
 * and Samudrika Shastra anatomical zone geometry) — zero neural networks,
 * zero external APIs, zero internet required.
 */

import type {
  CheiroHandType,
  ChildrenLinesType,
  FingerKnotsType,
  FingerRatioType,
  HandColorType,
  HeadLineOriginType,
  MinorFormationId,
  PalmConsistencyType,
  PalmistryAnswers,
  SamudrikaSignId,
  ThumbType,
} from './palmistryEngine';
import {
  buildPalmBasis,
  getInnerPalmPolygon,
  getLandmarkFingerRatio,
  getLandmarkMountPositions,
  getLandmarkPalmAspect,
  mapPalmUV,
  pointInPolygon,
  type HandLandmarkPoint,
} from './mediapipeHandDetector';

export interface PalmPoint {
  x: number; // normalized 0..1 within cropped/aligned palm frame
  y: number; // normalized 0..1
}

export interface DetectedPalmLine {
  id: 'life' | 'head' | 'heart' | 'fate' | 'sun' | 'marriage' | 'health' | 'travel';
  labelEn: string;
  labelHi: string;
  color: string;
  confidence: number; // 0..100
  strength: 'Deep & Clear' | 'Moderate' | 'Faint / Broken' | 'Not Clearly Visible';
  featureStatus?: 'observed' | 'uncertain' | 'unavailable';
  points: PalmPoint[];
}

export interface PalmTransformOptions {
  zoom?: number; // 0.6..2.2
  rotateDeg?: number; // -180..180
  offsetX?: number; // -0.5..0.5
  offsetY?: number; // -0.5..0.5
  mirrorHorizontal?: boolean;
}

export interface DetectedMountMetric {
  id: 'jupiter' | 'saturn' | 'sun' | 'mercury' | 'venus' | 'moon' | 'mars_upper' | 'mars_lower' | 'ketu';
  labelEn: string;
  labelHi: string;
  planetEn: string;
  planetHi: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  score: number; // 0..100
  status: 'Prominent' | 'Balanced' | 'Flat';
}

export interface PalmScanQuality {
  brightness: number; // 0..255
  contrast: number; // 0..100
  skinCoveragePct: number; // 0..100
  blurScore?: number; // 0..100 Laplacian sharpness score on skin region
  isUsable: boolean;
  warningEn?: string;
  warningHi?: string;
}

export interface LivePalmReadiness {
  isReady: boolean;
  skinCoveragePct: number;
  brightness: number;
  contrast: number;
  blurScore: number;
  creasePct: number;
  reasonEn: string;
  reasonHi: string;
}

export interface PalmCvAutoDetected {
  cheiroHandType: Exclude<CheiroHandType, 'auto'>;
  palmConsistency: PalmConsistencyType;
  thumbType: ThumbType;
  fingerRatio: FingerRatioType;
  handColor: HandColorType;
  fingerKnots: FingerKnotsType;
  headLineOrigin: HeadLineOriginType;
  childrenLines: ChildrenLinesType;
  minorFormations: MinorFormationId[];
  signs: SamudrikaSignId[];
}

export interface PalmCvScanResult {
  activeHand: 'right' | 'left';
  answers: PalmistryAnswers;
  autoDetected: PalmCvAutoDetected;
  lines: DetectedPalmLine[];
  mounts: DetectedMountMetric[];
  quality: PalmScanQuality;
  palmAspectRatio: number; // height / width of detected palm skin region
  handColor: 'pink' | 'white_pale' | 'red_ruddy' | 'yellow_bilious';
  moneyTriangleDetected: boolean;
  manibandhaCount: number; // 1..4 wrist bracelets
  cleanDataUrl: string;
  annotatedDataUrl: string;
  usedLandmarks?: boolean;
}

const ANALYSIS_SIZE = 380;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function isSkinPixel(r: number, g: number, b: number): boolean {
  // YCbCr + chroma rules calibrated for diverse real skin tones under warm/cool lighting
  // while strictly rejecting white/gray paper, walls, and dark backgrounds
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;
  if (chroma < 16 || maxC < 55) return false;
  const sat = chroma / maxC;
  if (sat < 0.14 || sat > 0.78) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  return y > 45 && y < 245 && cb >= 72 && cb <= 132 && cr >= 131 && cr <= 182 && r > b + 10;
}

/**
 * Lightweight, 100% real-time frame readiness checker for the full-screen camera.
 * Returns GREEN (`isReady: true`) ONLY when an actual open palm with real skin tone,
 * adequate lighting, focus sharpness, and visible interior crease detail fills the frame.
 * Zero fake detection: plain paper, blank walls, dark rooms, or blurry frames stay RED.
 */
export function analyzeLivePalmReadiness(
  video: HTMLVideoElement,
  scratchCanvas?: HTMLCanvasElement,
): LivePalmReadiness {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) {
    return {
      isReady: false,
      skinCoveragePct: 0,
      brightness: 0,
      contrast: 0,
      blurScore: 0,
      creasePct: 0,
      reasonEn: 'Waiting for camera...',
      reasonHi: 'कैमरा शुरू हो रहा है...',
    };
  }

  const size = 144;
  const canvas = scratchCanvas ?? document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      isReady: false,
      skinCoveragePct: 0,
      brightness: 0,
      contrast: 0,
      blurScore: 0,
      creasePct: 0,
      reasonEn: 'Camera frame unavailable',
      reasonHi: 'कैमरा फ्रेम उपलब्ध नहीं है',
    };
  }

  const side = Math.min(vw, vh);
  const sx = Math.max(0, (vw - side) / 2);
  const sy = Math.max(0, (vh - side) / 2);
  ctx.drawImage(video, sx, sy, side, side, 0, 0, size, size);

  const data = ctx.getImageData(0, 0, size, size).data;
  const gray = new Float32Array(size * size);
  const skin = new Uint8Array(size * size);

  let skinCount = 0;
  let centerSkinCount = 0;
  let centerTotal = 0;
  let lumSum = 0;
  let lumSq = 0;
  const cLo = Math.round(size * 0.2);
  const cHi = Math.round(size * 0.8);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      gray[idx] = lum;
      lumSum += lum;
      lumSq += lum * lum;
      const isCenter = x >= cLo && x <= cHi && y >= cLo && y <= cHi;
      if (isCenter) centerTotal++;
      if (isSkinPixel(r, g, b)) {
        skin[idx] = 1;
        skinCount++;
        if (isCenter) centerSkinCount++;
      }
    }
  }

  const totalPx = size * size;
  const meanLum = lumSum / totalPx;
  const stdDev = Math.sqrt(Math.max(0, lumSq / totalPx - meanLum * meanLum));
  const contrast = Math.round(clamp((stdDev / 70) * 100, 0, 100));
  const skinCoveragePct = Math.round((skinCount / totalPx) * 100);
  const centerSkinPct = centerTotal > 0 ? Math.round((centerSkinCount / centerTotal) * 100) : 0;

  // Sharpness (Laplacian std) & valley/crease density inside skin pixels
  let lapSum = 0;
  let lapSq = 0;
  let lapCnt = 0;
  let valleyHits = 0;
  for (let y = 3; y < size - 3; y += 2) {
    for (let x = 3; x < size - 3; x += 2) {
      const idx = y * size + x;
      if (!skin[idx]) continue;
      const c = gray[idx];
      const lap = 4 * c - gray[idx - 1] - gray[idx + 1] - gray[idx - size] - gray[idx + size];
      lapSum += lap;
      lapSq += lap * lap;
      lapCnt++;

      // Check narrow dark crease valley against local ring neighbors
      const nAvg =
        (gray[idx - 3] + gray[idx + 3] + gray[idx - 3 * size] + gray[idx + 3 * size]) * 0.25;
      if (nAvg - c > 5.5) valleyHits++;
    }
  }
  const lapMean = lapCnt > 0 ? lapSum / lapCnt : 0;
  const lapVar = lapCnt > 0 ? Math.max(0, lapSq / lapCnt - lapMean * lapMean) : 0;
  const blurScore = Math.round(clamp(Math.sqrt(lapVar) * 2.5, 0, 100));
  const creasePct = lapCnt > 0 ? Math.round((valleyHits / lapCnt) * 100) : 0;

  if (meanLum < 45) {
    return {
      isReady: false,
      skinCoveragePct,
      brightness: Math.round(meanLum),
      contrast,
      blurScore,
      creasePct,
      reasonEn: 'Too dark — move to brighter light',
      reasonHi: 'रोशनी कम है — तेज रोशनी में जाएँ',
    };
  }
  if (skinCoveragePct < 20 || centerSkinPct < 35) {
    return {
      isReady: false,
      skinCoveragePct,
      brightness: Math.round(meanLum),
      contrast,
      blurScore,
      creasePct,
      reasonEn: 'Place your open palm inside the frame',
      reasonHi: 'अपनी खुली हथेली फ्रेम के अंदर रखें',
    };
  }
  if (skinCoveragePct > 94) {
    return {
      isReady: false,
      skinCoveragePct,
      brightness: Math.round(meanLum),
      contrast,
      blurScore,
      creasePct,
      reasonEn: 'Move hand slightly back to fit palm',
      reasonHi: 'हथेली को थोड़ा पीछे रखें',
    };
  }
  if (blurScore < 6) {
    return {
      isReady: false,
      skinCoveragePct,
      brightness: Math.round(meanLum),
      contrast,
      blurScore,
      creasePct,
      reasonEn: 'Hold steady — image is blurry',
      reasonHi: 'हाथ स्थिर रखें — फोटो धुंधली है',
    };
  }
  if (contrast < 16 || creasePct < 4) {
    return {
      isReady: false,
      skinCoveragePct,
      brightness: Math.round(meanLum),
      contrast,
      blurScore,
      creasePct,
      reasonEn: 'Show palm lines clearly in even light',
      reasonHi: 'हथेली की रेखाएँ स्पष्ट रोशनी में दिखाएँ',
    };
  }

  return {
    isReady: true,
    skinCoveragePct,
    brightness: Math.round(meanLum),
    contrast,
    blurScore,
    creasePct,
    reasonEn: 'Palm detected — tap Capture',
    reasonHi: 'हथेली सही है — कैप्चर दबाएँ',
  };
}

/**
 * Computes multi-scale, 4-direction crease energy map from locally contrast-normalized
 * Gaussian-denoised luminance: dark narrow valleys (palm lines) stand out strongly
 * across diverse indoor lighting while suppressing skin pore noise.
 */
function buildCreaseMap(gray: Float32Array, skin: Uint8Array, w: number, h: number): Float32Array {
  // Adaptive contrast stretch over skin pixels so faint lines gain dynamic range
  let sMin = 255;
  let sMax = 0;
  for (let i = 0; i < w * h; i++) {
    if (!skin[i]) continue;
    if (gray[i] < sMin) sMin = gray[i];
    if (gray[i] > sMax) sMax = gray[i];
  }
  const sSpan = Math.max(25, sMax - sMin);
  const normGray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    normGray[i] = skin[i] ? clamp(((gray[i] - sMin) / sSpan) * 220 + 20, 0, 255) : gray[i];
  }

  const smooth = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      smooth[idx] =
        (normGray[(y - 1) * w + (x - 1)] + 2 * normGray[(y - 1) * w + x] + normGray[(y - 1) * w + (x + 1)] +
          2 * normGray[y * w + (x - 1)] + 4 * normGray[idx] + 2 * normGray[y * w + (x + 1)] +
          normGray[(y + 1) * w + (x - 1)] + 2 * normGray[(y + 1) * w + x] + normGray[(y + 1) * w + (x + 1)]) / 16;
    }
  }

  const crease = new Float32Array(w * h);
  const rInner = 4;
  const rOuter = 9;
  for (let y = rOuter + 1; y < h - rOuter - 1; y++) {
    for (let x = rOuter + 1; x < w - rOuter - 1; x++) {
      const idx = y * w + x;
      if (!skin[idx]) continue;

      const c = smooth[idx];
      // 4-direction dark-valley filter (0°, 90°, 45°, 135°) catches thin palm lines crisply
      const d = 4;
      const v0 = Math.max(0, (smooth[idx - d] + smooth[idx + d]) * 0.5 - c);
      const v90 = Math.max(0, (smooth[idx - d * w] + smooth[idx + d * w]) * 0.5 - c);
      const v45 = Math.max(0, (smooth[idx - d * w + d] + smooth[idx + d * w - d]) * 0.5 - c);
      const v135 = Math.max(0, (smooth[idx - d * w - d] + smooth[idx + d * w + d]) * 0.5 - c);
      const valleyDir = Math.max(v0, v90, v45, v135);

      let sumInner = 0;
      let cntInner = 0;
      for (let dy = -rInner; dy <= rInner; dy += 2) {
        for (let dx = -rInner; dx <= rInner; dx += 2) {
          const nIdx = (y + dy) * w + (x + dx);
          if (skin[nIdx]) {
            sumInner += smooth[nIdx];
            cntInner++;
          }
        }
      }
      let sumOuter = 0;
      let cntOuter = 0;
      for (let dy = -rOuter; dy <= rOuter; dy += 3) {
        for (let dx = -rOuter; dx <= rOuter; dx += 3) {
          const nIdx = (y + dy) * w + (x + dx);
          if (skin[nIdx]) {
            sumOuter += smooth[nIdx];
            cntOuter++;
          }
        }
      }
      if (cntInner < 4 || cntOuter < 6) continue;
      const valleyFine = Math.max(0, sumInner / cntInner - c);
      const valleyDeep = Math.max(0, sumOuter / cntOuter - c);

      const gx =
        -smooth[(y - 1) * w + (x - 1)] + smooth[(y - 1) * w + (x + 1)]
        - 2 * smooth[y * w + (x - 1)] + 2 * smooth[y * w + (x + 1)]
        - smooth[(y + 1) * w + (x - 1)] + smooth[(y + 1) * w + (x + 1)];
      const gy =
        -smooth[(y - 1) * w + (x - 1)] - 2 * smooth[(y - 1) * w + x] - smooth[(y - 1) * w + (x + 1)]
        + smooth[(y + 1) * w + (x - 1)] + 2 * smooth[(y + 1) * w + x] + smooth[(y + 1) * w + (x + 1)];
      const grad = Math.sqrt(gx * gx + gy * gy) * 0.16;

      crease[idx] = valleyDir * 0.85 + valleyFine * 0.65 + valleyDeep * 0.65 + grad * 0.35;
    }
  }
  return crease;
}

/**
 * Traces a smooth curve through an expected Samudrika anatomical band by
 * finding the strongest crease pixel along perpendicular slices.
 */
function traceZoneCurve(
  crease: Float32Array,
  skin: Uint8Array,
  w: number,
  h: number,
  guidePoints: PalmPoint[],
  searchRadiusNorm: number,
  isRightHand: boolean,
): { points: PalmPoint[]; anchorPoints: PalmPoint[]; meanEnergy: number; continuity: number } {
  const mirrorX = (nx: number) => (isRightHand ? 1 - nx : nx);
  const observed: PalmPoint[] = [];
  const anchors: PalmPoint[] = [];
  let totalEnergy = 0;
  let strongHits = 0;
  const rPx = Math.max(4, Math.round(searchRadiusNorm * w));

  const samples = 18;
  let prevX: number | null = null;
  let prevY: number | null = null;
  for (let s = 0; s <= samples; s++) {
    const t = s / samples;
    const segFloat = t * (guidePoints.length - 1);
    const i0 = Math.min(guidePoints.length - 2, Math.floor(segFloat));
    const frac = segFloat - i0;
    const gx = mirrorX(guidePoints[i0].x * (1 - frac) + guidePoints[i0 + 1].x * frac);
    const gy = guidePoints[i0].y * (1 - frac) + guidePoints[i0 + 1].y * frac;

    const cx = clamp(Math.round(gx * w), 1, w - 2);
    const cy = clamp(Math.round(gy * h), 1, h - 2);

    let bestX = cx;
    let bestY = cy;
    let bestVal = -1;

    for (let dy = -rPx; dy <= rPx; dy++) {
      const py = cy + dy;
      if (py < 1 || py >= h - 1) continue;
      for (let dx = -rPx; dx <= rPx; dx++) {
        const px = cx + dx;
        if (px < 1 || px >= w - 1) continue;
        const idx = py * w + px;
        if (!skin[idx]) continue;
        const distPenalty = 1 - Math.sqrt(dx * dx + dy * dy) / (rPx * 1.75);
        // Smoothness bias: favor pixels close to the previous tracked point on this crease
        let contBonus = 1;
        if (prevX !== null && prevY !== null) {
          const stepDist = Math.sqrt((px - prevX) ** 2 + (py - prevY) ** 2);
          contBonus = Math.max(0.55, 1.25 - stepDist / (rPx * 2.4));
        }
        const val = crease[idx] * Math.max(0.35, distPenalty) * contBonus;
        if (val > bestVal) {
          bestVal = val;
          bestX = px;
          bestY = py;
        }
      }
    }

    if (bestVal > 5.5) strongHits++;
    totalEnergy += Math.max(0, bestVal);
    if (bestVal >= 3.8) {
      prevX = bestX;
      prevY = bestY;
      const pt = { x: bestX / w, y: bestY / h };
      observed.push(pt);
      anchors.push(pt);
    } else {
      prevX = null;
      prevY = null;
      anchors.push({ x: gx, y: gy });
    }
  }

  const continuity = strongHits / (samples + 1);
  const meanEnergy = totalEnergy / (samples + 1);
  const observedRatio = observed.length / (samples + 1);

  // Never invent or snap missing lines to fixed templates: emit points ONLY when actual crease evidence exists
  const smoothed =
    observedRatio >= 0.35 && meanEnergy >= 3.8
      ? observed.map((pt, idx) => {
          if (idx === 0 || idx === observed.length - 1) return pt;
          return {
            x: (observed[idx - 1].x + pt.x + observed[idx + 1].x) / 3,
            y: (observed[idx - 1].y + pt.y + observed[idx + 1].y) / 3,
          };
        })
      : [];

  return {
    points: smoothed,
    anchorPoints: anchors,
    meanEnergy,
    continuity,
  };
}

function measureMountProminence(
  gray: Float32Array,
  crease: Float32Array,
  skin: Uint8Array,
  w: number,
  h: number,
  nx: number,
  ny: number,
  isRightHand: boolean,
): number {
  const cx = clamp(Math.round((isRightHand ? 1 - nx : nx) * w), 8, w - 9);
  const cy = clamp(Math.round(ny * h), 8, h - 9);
  let lumSum = 0;
  let creaseSum = 0;
  let cnt = 0;
  for (let dy = -10; dy <= 10; dy += 2) {
    for (let dx = -10; dx <= 10; dx += 2) {
      const idx = (cy + dy) * w + (cx + dx);
      if (!skin[idx]) continue;
      lumSum += gray[idx];
      creaseSum += crease[idx];
      cnt++;
    }
  }
  if (cnt < 8) return 55;
  const meanLum = lumSum / cnt;
  const meanCrease = creaseSum / cnt;
  // Prominent mounts reflect slightly more diffuse light and have fewer cross-hatch grilles
  const raw = 58 + (meanLum - 120) * 0.22 - Math.max(0, meanCrease - 10) * 1.1;
  return Math.round(clamp(raw, 28, 96));
}

/**
 * Builds the exact center-cropped square canvas used by both MediaPipe 21-point
 * hand detection and the deterministic crease/mount CV pipeline.
 */
export function buildSquarePalmCanvas(
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  transform?: PalmTransformOptions,
): HTMLCanvasElement {
  const w = ANALYSIS_SIZE;
  const h = ANALYSIS_SIZE;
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
  const zoom = clamp(transform?.zoom ?? 1, 0.6, 2.2);
  const rotateRad = ((transform?.rotateDeg ?? 0) * Math.PI) / 180;
  const offsetX = clamp(transform?.offsetX ?? 0, -0.5, 0.5);
  const offsetY = clamp(transform?.offsetY ?? 0, -0.5, 0.5);
  const mirrorH = transform?.mirrorHorizontal ? -1 : 1;

  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.translate(w / 2 + offsetX * w, h / 2 + offsetY * h);
  ctx.rotate(rotateRad);
  ctx.scale(mirrorH * zoom, zoom);
  ctx.drawImage(source, sx, sy, side, side, -w / 2, -h / 2, w, h);
  ctx.restore();
  return canvas;
}

/**
 * Runs 100% offline deterministic Computer Vision palm scan on an image element.
 * When `landmarks` (21 MediaPipe hand points) are supplied, crease analysis is
 * strictly restricted to the inner palm polygon and all mounts/curves follow the
 * actual tilted palm geometry instead of a guessed bounding box.
 */
export function scanPalmImageOffline(
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  activeHand: 'right' | 'left',
  transform?: PalmTransformOptions,
  landmarks?: HandLandmarkPoint[],
): PalmCvScanResult {
  const w = ANALYSIS_SIZE;
  const h = ANALYSIS_SIZE;
  const canvas = buildSquarePalmCanvas(source, transform);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  const cleanDataUrl = canvas.toDataURL('image/png');
  const hasLandmarks = Boolean(landmarks && landmarks.length >= 21);
  const innerPoly = hasLandmarks && landmarks ? getInnerPalmPolygon(landmarks) : null;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const gray = new Float32Array(w * h);
  const skin = new Uint8Array(w * h);

  let skinCount = 0;
  let rSkinSum = 0;
  let gSkinSum = 0;
  let bSkinSum = 0;
  let lumTotal = 0;
  let lumSqTotal = 0;
  let minSkinX = w;
  let maxSkinX = 0;
  let minSkinY = h;
  let maxSkinY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const idx = y * w + x;
      gray[idx] = lum;
      lumTotal += lum;
      lumSqTotal += lum * lum;
      if (innerPoly ? pointInPolygon(x / w, y / h, innerPoly) : isSkinPixel(r, g, b)) {
        skin[idx] = 1;
        skinCount++;
        rSkinSum += r;
        gSkinSum += g;
        bSkinSum += b;
        if (x < minSkinX) minSkinX = x;
        if (x > maxSkinX) maxSkinX = x;
        if (y < minSkinY) minSkinY = y;
        if (y > maxSkinY) maxSkinY = y;
      }
    }
  }

  const meanR = skinCount > 0 ? rSkinSum / skinCount : 175;
  const meanG = skinCount > 0 ? gSkinSum / skinCount : 140;
  const meanB = skinCount > 0 ? bSkinSum / skinCount : 125;
  const handColor: PalmCvScanResult['handColor'] =
    meanR - meanB > 58 && meanG - meanB > 35
      ? 'yellow_bilious'
      : meanR - meanG > 46
        ? 'red_ruddy'
        : meanR > 195 && meanG > 180 && meanB > 170
          ? 'white_pale'
          : 'pink';

  const totalPx = w * h;
  const meanLum = lumTotal / totalPx;
  const variance = Math.max(0, lumSqTotal / totalPx - meanLum * meanLum);
  const stdDev = Math.sqrt(variance);
  const skinCoveragePct = Math.round((skinCount / totalPx) * 100);
  const contrast = Math.round(clamp((stdDev / 70) * 100, 5, 100));

  let warningEn: string | undefined;
  let warningHi: string | undefined;
  if (!hasLandmarks && skinCoveragePct < 18) {
    warningEn = 'No open palm detected (plain paper or background). Place your open palm inside the frame in bright light.';
    warningHi = 'हथेली नहीं मिली (सादा कागज़ या खाली बैकग्राउंड)। कृपया अच्छी रोशनी में अपनी खुली हथेली फ्रेम के अंदर रखें।';
  } else if (meanLum < 40) {
    warningEn = 'Photo is too dark for clear crease detection. Use brighter lighting.';
    warningHi = 'फोटो में रोशनी कम है जिससे बारीक रेखाएँ स्पष्ट नहीं दिख रहीं।';
  } else if (!hasLandmarks && contrast < 14) {
    warningEn = 'Surface has too little contrast/detail (plain or blurry). Hold steady in clear light.';
    warningHi = 'सतह में पर्याप्त रेखाएँ/कंट्रास्ट नहीं मिला। कृपया स्पष्ट रोशनी में हथेली की फोटो लें।';
  }

  // Never fake skin mask when no palm is present; return empty lines immediately
  if ((!hasLandmarks && skinCoveragePct < 18) || meanLum < 40 || (!hasLandmarks && contrast < 14)) {
    const emptyQuality: PalmScanQuality = {
      brightness: Math.round(meanLum),
      contrast,
      skinCoveragePct,
      isUsable: false,
      warningEn,
      warningHi,
    };
    return {
      activeHand,
      answers: {
        activeHand,
        handType: 'earth',
        lifeLine: 'deep_long',
        heartLine: 'between_jupiter_saturn',
        headLine: 'sloping_moon',
        fateLine: 'from_wrist_to_saturn',
        sunLine: 'subtle_absent',
        mountVenusJupiter: 'flat_moderate',
        marriageLine: 'single_deep',
      },
      autoDetected: {
        cheiroHandType: 'square',
        palmConsistency: 'elastic_firm',
        thumbType: 'firm_balanced',
        fingerRatio: 'balanced',
        handColor,
        fingerKnots: 'smooth',
        headLineOrigin: 'joined_life',
        childrenLines: 'none',
        minorFormations: [],
        signs: [],
      },
      lines: [],
      mounts: [],
      quality: emptyQuality,
      palmAspectRatio: 1,
      handColor,
      moneyTriangleDetected: false,
      manibandhaCount: 0,
      cleanDataUrl,
      annotatedDataUrl: cleanDataUrl,
    };
  }

  const skinWidth = Math.max(40, maxSkinX - minSkinX);
  const skinHeight = Math.max(40, maxSkinY - minSkinY);
  const palmAspectRatio =
    hasLandmarks && landmarks
      ? getLandmarkPalmAspect(landmarks)
      : Number((skinHeight / skinWidth).toFixed(2));
  const handType: PalmistryAnswers['handType'] =
    palmAspectRatio >= 1.38 ? 'water' :
    palmAspectRatio >= 1.24 ? 'fire' :
    palmAspectRatio >= 1.12 ? 'air' : 'earth';

  const crease = buildCreaseMap(gray, skin, w, h);
  const isRightHand = activeHand === 'right';
  const traceMirror = hasLandmarks ? false : isRightHand;
  const palmBasis = hasLandmarks && landmarks ? buildPalmBasis(landmarks) : null;

  // Normalize guide coordinates to the REAL tilted 21-point palm basis when available,
  // or fall back to bounding-box scaling when running offline without landmarks.
  const bx0 = clamp(minSkinX / w, 0, 0.35);
  const by0 = clamp(minSkinY / h, 0, 0.35);
  const bw = clamp(skinWidth / w, 0.45, 1 - bx0);
  const bh = clamp(skinHeight / h, 0.45, 1 - by0);
  const fitBox = (pts: PalmPoint[]): PalmPoint[] =>
    pts.map((pt) => ({
      x: clamp(bx0 + pt.x * bw, 0.04, 0.96),
      y: clamp(by0 + pt.y * bh, 0.04, 0.96),
    }));
  const fitUV = (uvPts: Array<{ u: number; v: number }>, fallbackPts: PalmPoint[]): PalmPoint[] =>
    palmBasis
      ? uvPts.map((p) => {
          const mapped = mapPalmUV(palmBasis, p.u, p.v);
          return { x: clamp(mapped.x, 0.02, 0.98), y: clamp(mapped.y, 0.02, 0.98) };
        })
      : fitBox(fallbackPts);

  // Classical Samudrika Anatomical Guide Curves anchored to real palm landmarks
  const lifeTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 0.06, v: 0.25 }, { u: 0.32, v: 0.42 }, { u: 0.40, v: 0.64 }, { u: 0.34, v: 0.88 }],
      [{ x: 0.30, y: 0.44 }, { x: 0.42, y: 0.56 }, { x: 0.46, y: 0.71 }, { x: 0.41, y: 0.85 }],
    ),
    hasLandmarks ? 0.055 : 0.075, traceMirror,
  );
  const headTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 0.06, v: 0.27 }, { u: 0.38, v: 0.34 }, { u: 0.68, v: 0.44 }, { u: 0.90, v: 0.56 }],
      [{ x: 0.31, y: 0.45 }, { x: 0.48, y: 0.49 }, { x: 0.64, y: 0.55 }, { x: 0.74, y: 0.62 }],
    ),
    hasLandmarks ? 0.05 : 0.065, traceMirror,
  );
  const heartTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 0.96, v: 0.22 }, { u: 0.66, v: 0.19 }, { u: 0.36, v: 0.16 }, { u: 0.12, v: 0.11 }],
      [{ x: 0.76, y: 0.39 }, { x: 0.61, y: 0.37 }, { x: 0.46, y: 0.35 }, { x: 0.34, y: 0.31 }],
    ),
    hasLandmarks ? 0.05 : 0.065, traceMirror,
  );
  const fateTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 0.50, v: 0.90 }, { u: 0.49, v: 0.66 }, { u: 0.46, v: 0.40 }, { u: 0.40, v: 0.16 }],
      [{ x: 0.52, y: 0.86 }, { x: 0.52, y: 0.68 }, { x: 0.51, y: 0.50 }, { x: 0.50, y: 0.31 }],
    ),
    hasLandmarks ? 0.05 : 0.07, traceMirror,
  );
  const sunTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 0.68, v: 0.58 }, { u: 0.68, v: 0.38 }, { u: 0.68, v: 0.18 }],
      [{ x: 0.63, y: 0.66 }, { x: 0.64, y: 0.50 }, { x: 0.64, y: 0.33 }],
    ),
    hasLandmarks ? 0.045 : 0.055, traceMirror,
  );
  const marriageTrace = traceZoneCurve(
    crease, skin, w, h,
    fitUV(
      [{ u: 1.00, v: 0.14 }, { u: 0.84, v: 0.14 }],
      [{ x: 0.78, y: 0.34 }, { x: 0.72, y: 0.34 }],
    ),
    hasLandmarks ? 0.035 : 0.04, traceMirror,
  );

  // Derive Samudrika PalmistryAnswers from measured geometric & crease properties
  const headEndDrop = headTrace.anchorPoints[headTrace.anchorPoints.length - 1].y - headTrace.anchorPoints[0].y;
  const heartEndX = isRightHand
    ? heartTrace.anchorPoints[heartTrace.anchorPoints.length - 1].x
    : 1 - heartTrace.anchorPoints[heartTrace.anchorPoints.length - 1].x;

  const lifeLine: PalmistryAnswers['lifeLine'] =
    lifeTrace.continuity < 0.35 ? 'short_faint' :
    lifeTrace.continuity < 0.55 ? 'chained_islands' :
    lifeTrace.anchorPoints[lifeTrace.anchorPoints.length - 1].x > (isRightHand ? 0.46 : 0.54) ? 'forked_moon' : 'deep_long';

  const headLine: PalmistryAnswers['headLine'] =
    headTrace.continuity < 0.32 ? 'short' :
    headEndDrop > 0.14 ? 'sloping_moon' :
    headEndDrop > 0.08 ? 'writers_fork' : 'straight_mars';

  const heartLine: PalmistryAnswers['heartLine'] =
    heartEndX < 0.37 ? 'under_jupiter' :
    heartEndX < 0.45 ? 'between_jupiter_saturn' :
    heartTrace.meanEnergy > 11 ? 'trident' : 'under_saturn';

  // Improved Fate Line classification: distinguish wrist, Moon, Life-branch, after-35, and faint/broken
  const fateBaseX = isRightHand ? fateTrace.anchorPoints[0].x : 1 - fateTrace.anchorPoints[0].x;
  const fateLowerEnergy = fateTrace.anchorPoints.slice(0, 6).reduce((acc, pt) => {
    const px = clamp(Math.round(pt.x * w), 1, w - 2);
    const py = clamp(Math.round(pt.y * h), 1, h - 2);
    return acc + crease[py * w + px];
  }, 0) / 6;
  const fateUpperEnergy = fateTrace.anchorPoints.slice(10).reduce((acc, pt) => {
    const px = clamp(Math.round(pt.x * w), 1, w - 2);
    const py = clamp(Math.round(pt.y * h), 1, h - 2);
    return acc + crease[py * w + px];
  }, 0) / Math.max(1, fateTrace.points.length - 10);

  const fateLine: PalmistryAnswers['fateLine'] =
    fateTrace.continuity < 0.28 ? 'broken_faint' :
    fateLowerEnergy < 3.5 && fateUpperEnergy >= 4.5 ? 'starts_after_35' :
    fateBaseX > 0.55 ? 'from_moon' :
    fateBaseX < 0.47 ? 'from_lifeline' : 'from_wrist_to_saturn';

  const sunLine: PalmistryAnswers['sunLine'] =
    sunTrace.continuity >= 0.55 && sunTrace.meanEnergy >= 7.5 ? 'prominent_deep' :
    sunTrace.continuity >= 0.32 ? 'upper_palm_only' : 'subtle_absent';

  const marriageLine: PalmistryAnswers['marriageLine'] =
    marriageTrace.meanEnergy >= 7 ? 'single_deep' :
    marriageTrace.continuity >= 0.4 ? 'multiple_lines' : 'forked_end';

  // Measure all 9 Samudrika Mounts
  const mountDefs: Array<{
    id: DetectedMountMetric['id'];
    labelEn: string;
    labelHi: string;
    planetEn: string;
    planetHi: string;
    nx: number;
    ny: number;
  }> = [
    { id: 'jupiter', labelEn: 'Jupiter Mount', labelHi: 'गुरु पर्वत', planetEn: 'Jupiter', planetHi: 'बृहस्पति', nx: 0.34, ny: 0.28 },
    { id: 'saturn', labelEn: 'Saturn Mount', labelHi: 'शनि पर्वत', planetEn: 'Saturn', planetHi: 'शनि', nx: 0.49, ny: 0.25 },
    { id: 'sun', labelEn: 'Sun Mount', labelHi: 'सूर्य पर्वत', planetEn: 'Sun', planetHi: 'सूर्य', nx: 0.64, ny: 0.27 },
    { id: 'mercury', labelEn: 'Mercury Mount', labelHi: 'बुध पर्वत', planetEn: 'Mercury', planetHi: 'बुध', nx: 0.75, ny: 0.32 },
    { id: 'mars_lower', labelEn: 'Lower Mars', labelHi: 'निम्न मंगल', planetEn: 'Mars', planetHi: 'मंगल', nx: 0.32, ny: 0.48 },
    { id: 'mars_upper', labelEn: 'Upper Mars', labelHi: 'उच्च मंगल', planetEn: 'Mars', planetHi: 'मंगल', nx: 0.74, ny: 0.50 },
    { id: 'venus', labelEn: 'Venus Mount', labelHi: 'शुक्र पर्वत', planetEn: 'Venus', planetHi: 'शुक्र', nx: 0.30, ny: 0.70 },
    { id: 'moon', labelEn: 'Moon Mount', labelHi: 'चंद्र पर्वत', planetEn: 'Moon', planetHi: 'चंद्र', nx: 0.72, ny: 0.70 },
    { id: 'ketu', labelEn: 'Ketu Mount', labelHi: 'केतु क्षेत्र', planetEn: 'Ketu', planetHi: 'केतु', nx: 0.52, ny: 0.83 },
  ];

  const lmMounts = hasLandmarks && landmarks ? getLandmarkMountPositions(landmarks) : null;
  const mounts: DetectedMountMetric[] = mountDefs.map((m) => {
    const pos = lmMounts
      ? { x: clamp(lmMounts[m.id].x, 0.04, 0.96), y: clamp(lmMounts[m.id].y, 0.04, 0.96) }
      : (() => {
          const fitted = fitBox([{ x: m.nx, y: m.ny }])[0];
          return { x: isRightHand ? 1 - fitted.x : fitted.x, y: fitted.y };
        })();
    const score = measureMountProminence(
      gray,
      crease,
      skin,
      w,
      h,
      lmMounts ? pos.x : (isRightHand ? 1 - pos.x : pos.x),
      pos.y,
      lmMounts ? false : isRightHand,
    );
    const status: DetectedMountMetric['status'] = score >= 70 ? 'Prominent' : score >= 50 ? 'Balanced' : 'Flat';
    return {
      id: m.id,
      labelEn: m.labelEn,
      labelHi: m.labelHi,
      planetEn: m.planetEn,
      planetHi: m.planetHi,
      x: pos.x,
      y: pos.y,
      score,
      status,
    };
  });

  const jupScore = mounts.find((m) => m.id === 'jupiter')?.score ?? 60;
  const venScore = mounts.find((m) => m.id === 'venus')?.score ?? 60;
  const mountVenusJupiter: PalmistryAnswers['mountVenusJupiter'] =
    jupScore >= 66 && venScore >= 66 ? 'both_prominent' :
    venScore > jupScore + 6 ? 'venus_dominant' :
    jupScore > venScore + 6 ? 'jupiter_dominant' : 'flat_moderate';

  const toStrength = (c: number, e: number, hasPts: boolean): DetectedPalmLine['strength'] =>
    !hasPts || c < 0.22 || e < 3.2 ? 'Not Clearly Visible' : c >= 0.58 ? 'Deep & Clear' : c >= 0.36 ? 'Moderate' : 'Faint / Broken';
  const toFeatureStatus = (c: number, e: number, hasPts: boolean): DetectedPalmLine['featureStatus'] =>
    !hasPts || c < 0.22 || e < 3.2 ? 'unavailable' : c >= 0.40 ? 'observed' : 'uncertain';
  const toConf = (c: number, hasPts: boolean, cap: number) =>
    hasPts ? Math.round(clamp(c * 100, 10, cap)) : 0;

  const lines: DetectedPalmLine[] = [
    {
      id: 'life', labelEn: 'Life Line', labelHi: 'जीवन रेखा', color: '#dc2626',
      confidence: toConf(lifeTrace.continuity, lifeTrace.points.length > 0, 96),
      strength: toStrength(lifeTrace.continuity, lifeTrace.meanEnergy, lifeTrace.points.length > 0),
      featureStatus: toFeatureStatus(lifeTrace.continuity, lifeTrace.meanEnergy, lifeTrace.points.length > 0),
      points: lifeTrace.points,
    },
    {
      id: 'head', labelEn: 'Head Line', labelHi: 'मस्तिष्क रेखा', color: '#2563eb',
      confidence: toConf(headTrace.continuity, headTrace.points.length > 0, 95),
      strength: toStrength(headTrace.continuity, headTrace.meanEnergy, headTrace.points.length > 0),
      featureStatus: toFeatureStatus(headTrace.continuity, headTrace.meanEnergy, headTrace.points.length > 0),
      points: headTrace.points,
    },
    {
      id: 'heart', labelEn: 'Heart Line', labelHi: 'हृदय रेखा', color: '#db2777',
      confidence: toConf(heartTrace.continuity, heartTrace.points.length > 0, 95),
      strength: toStrength(heartTrace.continuity, heartTrace.meanEnergy, heartTrace.points.length > 0),
      featureStatus: toFeatureStatus(heartTrace.continuity, heartTrace.meanEnergy, heartTrace.points.length > 0),
      points: heartTrace.points,
    },
    {
      id: 'fate', labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', color: '#d97706',
      confidence: toConf(fateTrace.continuity, fateTrace.points.length > 0, 94),
      strength: toStrength(fateTrace.continuity, fateTrace.meanEnergy, fateTrace.points.length > 0),
      featureStatus: toFeatureStatus(fateTrace.continuity, fateTrace.meanEnergy, fateTrace.points.length > 0),
      points: fateTrace.points,
    },
    {
      id: 'sun', labelEn: 'Sun Line', labelHi: 'सूर्य रेखा', color: '#059669',
      confidence: toConf(sunTrace.continuity, sunTrace.points.length > 0, 92),
      strength: toStrength(sunTrace.continuity, sunTrace.meanEnergy, sunTrace.points.length > 0),
      featureStatus: toFeatureStatus(sunTrace.continuity, sunTrace.meanEnergy, sunTrace.points.length > 0),
      points: sunTrace.points,
    },
    {
      id: 'marriage', labelEn: 'Marriage Line', labelHi: 'विवाह रेखा', color: '#7c3aed',
      confidence: toConf(marriageTrace.continuity, marriageTrace.points.length > 0, 90),
      strength: toStrength(marriageTrace.continuity, marriageTrace.meanEnergy, marriageTrace.points.length > 0),
      featureStatus: toFeatureStatus(marriageTrace.continuity, marriageTrace.meanEnergy, marriageTrace.points.length > 0),
      points: marriageTrace.points,
    },
  ];

  // Health (Mercury) Line, Travel Lines & Manibandha (Wrist Bracelets)
  const healthTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.45, y: 0.78 }, { x: 0.59, y: 0.61 }, { x: 0.73, y: 0.37 }]),
    0.055, isRightHand,
  );
  const travelTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.77, y: 0.72 }, { x: 0.67, y: 0.74 }]),
    0.045, isRightHand,
  );
  const wristTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.36, y: 0.90 }, { x: 0.52, y: 0.91 }, { x: 0.66, y: 0.90 }]),
    0.04, isRightHand,
  );

  lines.push(
    {
      id: 'health', labelEn: 'Health (Mercury) Line', labelHi: 'स्वास्थ्य (बुध) रेखा', color: '#0891b2',
      confidence: toConf(healthTrace.continuity, healthTrace.points.length > 0, 92),
      strength: toStrength(healthTrace.continuity, healthTrace.meanEnergy, healthTrace.points.length > 0),
      featureStatus: toFeatureStatus(healthTrace.continuity, healthTrace.meanEnergy, healthTrace.points.length > 0),
      points: healthTrace.points,
    },
    {
      id: 'travel', labelEn: 'Travel Lines (Moon)', labelHi: 'विदेश यात्रा रेखा', color: '#ea580c',
      confidence: toConf(travelTrace.continuity, travelTrace.points.length > 0, 90),
      strength: toStrength(travelTrace.continuity, travelTrace.meanEnergy, travelTrace.points.length > 0),
      featureStatus: toFeatureStatus(travelTrace.continuity, travelTrace.meanEnergy, travelTrace.points.length > 0),
      points: travelTrace.points,
    },
  );

  // Money Triangle (Dhan Trikona) formed by Head + Fate + Health/Mercury intersection
  const moneyTriangleDetected =
    headTrace.continuity >= 0.4 &&
    fateTrace.continuity >= 0.4 &&
    healthTrace.continuity >= 0.35;

  const manibandhaCount = wristTrace.meanEnergy >= 11 ? 3 : wristTrace.meanEnergy >= 6.5 ? 2 : 1;

  // --- Full Automatic Feature Extraction from Palm Geometry & Creases ---
  // 1. Finger Ratio: compare topmost skin pixel Y in Index column vs Ring column
  const measureColumnTopY = (normXStart: number, normXEnd: number): number => {
    const xA = Math.round((isRightHand ? 1 - normXEnd : normXStart) * w);
    const xB = Math.round((isRightHand ? 1 - normXStart : normXEnd) * w);
    let minY = h;
    for (let y = 2; y < Math.round(h * 0.45); y++) {
      for (let x = clamp(xA, 1, w - 2); x <= clamp(xB, 1, w - 2); x++) {
        if (skin[y * w + x]) {
          if (y < minY) minY = y;
        }
      }
    }
    return minY;
  };
  const indexTopY = measureColumnTopY(0.28, 0.40);
  const ringTopY = measureColumnTopY(0.57, 0.69);
  const fingerRatio: FingerRatioType =
    hasLandmarks && landmarks
      ? getLandmarkFingerRatio(landmarks)
      : indexTopY < ringTopY - 4 ? 'index_longer' : ringTopY < indexTopY - 4 ? 'ring_longer' : 'balanced';

  // 2. Thumb Geometry: width & spread in thumb zone
  let thumbSkinPx = 0;
  let thumbZonePx = 0;
  const txA = Math.round((isRightHand ? 0.72 : 0.06) * w);
  const txB = Math.round((isRightHand ? 0.94 : 0.28) * w);
  for (let y = Math.round(h * 0.40); y < Math.round(h * 0.72); y++) {
    for (let x = txA; x <= txB; x++) {
      thumbZonePx++;
      if (skin[y * w + x]) thumbSkinPx++;
    }
  }
  const thumbFill = thumbZonePx > 0 ? thumbSkinPx / thumbZonePx : 0.35;
  const thumbType: ThumbType =
    thumbFill > 0.58 ? 'paddle_will' :
    thumbFill > 0.45 ? 'firm_balanced' :
    thumbFill > 0.32 ? 'stiff_practical' :
    thumbFill > 0.20 ? 'flexible_back' : 'short_impulsive';

  // 3. Palm Consistency & Crease Density
  let palmCreaseSum = 0;
  let palmSkinPx = 0;
  for (let y = Math.round(h * 0.36); y < Math.round(h * 0.76); y++) {
    for (let x = Math.round(w * 0.30); x < Math.round(w * 0.70); x++) {
      const idx = y * w + x;
      if (skin[idx]) {
        palmSkinPx++;
        palmCreaseSum += crease[idx];
      }
    }
  }
  const avgPalmCrease = palmSkinPx > 0 ? palmCreaseSum / palmSkinPx : 3.0;
  const palmConsistency: PalmConsistencyType =
    avgPalmCrease >= 4.2 ? 'hard' : avgPalmCrease >= 2.2 ? 'elastic_firm' : 'soft_flabby';

  // 4. Finger Knots (joint crease energy at upper & middle phalange bands)
  const measureBandEnergy = (yA: number, yB: number): number => {
    let sum = 0;
    let cnt = 0;
    for (let y = Math.round(h * yA); y < Math.round(h * yB); y++) {
      for (let x = Math.round(w * 0.28); x < Math.round(w * 0.74); x++) {
        if (skin[y * w + x]) {
          sum += crease[y * w + x];
          cnt++;
        }
      }
    }
    return cnt > 10 ? sum / cnt : 0;
  };
  const upperJointE = measureBandEnergy(0.13, 0.19);
  const midJointE = measureBandEnergy(0.20, 0.26);
  const fingerKnots: FingerKnotsType =
    upperJointE >= 3.8 && midJointE >= 3.8 ? 'both_knots' :
    upperJointE >= 3.8 ? 'mental_knot' :
    midJointE >= 3.8 ? 'material_knot' : 'smooth';

  // 5. 7-Type Cheiro Hand Classification
  const cheiroHandType: Exclude<CheiroHandType, 'auto'> =
    palmAspectRatio >= 1.40 ? 'psychic' :
    palmAspectRatio >= 1.28 ? 'conic' :
    fingerKnots !== 'smooth' && palmAspectRatio >= 1.15 ? 'philosophic' :
    palmAspectRatio >= 1.16 ? 'spatulate' :
    avgPalmCrease < 2.0 ? 'elementary' : 'square';

  // 6. Head Line Origin relative to Life Line start
  const originGap = Math.abs(headTrace.anchorPoints[0].y - lifeTrace.anchorPoints[0].y);
  const headLineOrigin: HeadLineOriginType =
    originGap > 0.055 ? 'wide_gap' : originGap > 0.025 ? 'separated_independent' : 'joined_life';

  // 7. Children Lines above Marriage zone
  const childTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.73, y: 0.28 }, { x: 0.73, y: 0.33 }]),
    0.03, isRightHand,
  );
  const childrenLines: ChildrenLinesType =
    childTrace.meanEnergy >= 7.5 ? 'three_plus' :
    childTrace.meanEnergy >= 5.0 ? 'two' :
    childTrace.meanEnergy >= 3.2 ? 'one' : 'none';

  // 8. Minor Lines, Rings & Quadrangle (CV-verified)
  const marsLineTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.28, y: 0.48 }, { x: 0.36, y: 0.62 }, { x: 0.38, y: 0.78 }]),
    0.045, isRightHand,
  );
  const girdleTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.38, y: 0.29 }, { x: 0.54, y: 0.31 }, { x: 0.68, y: 0.29 }]),
    0.04, isRightHand,
  );
  const intuitionTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.76, y: 0.70 }, { x: 0.71, y: 0.54 }, { x: 0.74, y: 0.38 }]),
    0.045, isRightHand,
  );
  const solomonTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.29, y: 0.27 }, { x: 0.35, y: 0.29 }, { x: 0.40, y: 0.27 }]),
    0.035, isRightHand,
  );
  const saturnRingTrace = traceZoneCurve(
    crease, skin, w, h,
    fitBox([{ x: 0.44, y: 0.24 }, { x: 0.50, y: 0.26 }, { x: 0.55, y: 0.24 }]),
    0.035, isRightHand,
  );
  const quadMidGap = headTrace.anchorPoints[1].y - heartTrace.anchorPoints[1].y;
  const minorFormations: MinorFormationId[] = [];
  if (marsLineTrace.continuity >= 0.40 && marsLineTrace.meanEnergy >= 5.5) minorFormations.push('line_of_mars');
  if (girdleTrace.continuity >= 0.38 && girdleTrace.meanEnergy >= 5.5) minorFormations.push('girdle_of_venus');
  if (intuitionTrace.continuity >= 0.40 && intuitionTrace.meanEnergy >= 5.5) minorFormations.push('line_of_intuition');
  if (solomonTrace.continuity >= 0.44 && solomonTrace.meanEnergy >= 6.0) minorFormations.push('ring_of_solomon');
  if (saturnRingTrace.continuity >= 0.44 && saturnRingTrace.meanEnergy >= 6.0) minorFormations.push('ring_of_saturn');
  if (quadMidGap >= 0.145) minorFormations.push('wide_quadrangle');
  else if (quadMidGap <= 0.085) minorFormations.push('narrow_quadrangle');

  // Mystic Cross energy in Quadrangle center
  const mysticX = Math.round((isRightHand ? 0.48 : 0.52) * w);
  const mysticY = Math.round(0.43 * h);
  if (skin[mysticY * w + mysticX] && crease[mysticY * w + mysticX] >= 9.0) {
    minorFormations.push('mystic_cross');
  }

  // 9. Samudrika Signs auto-detected
  const signs: SamudrikaSignId[] = [];
  if (moneyTriangleDetected) signs.push('triangle');
  const saturnMount = mounts.find((m) => m.id === 'saturn');
  if (saturnMount && saturnMount.score >= 76 && crease[Math.round(saturnMount.y * h) * w + Math.round(saturnMount.x * w)] >= 9.5) {
    signs.push('cross_saturn');
  }

  const autoDetected: PalmCvAutoDetected = {
    cheiroHandType,
    palmConsistency,
    thumbType,
    fingerRatio,
    handColor,
    fingerKnots,
    headLineOrigin,
    childrenLines,
    minorFormations,
    signs,
  };

  // Compute Laplacian sharpness (blurScore 0..100) over skin pixels
  let lapSum = 0;
  let lapSq = 0;
  let lapCnt = 0;
  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 2) {
      const idx = y * w + x;
      if (!skin[idx]) continue;
      const lap = 4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - w] - gray[idx + w];
      lapSum += lap;
      lapSq += lap * lap;
      lapCnt++;
    }
  }
  const lapMean = lapCnt > 0 ? lapSum / lapCnt : 0;
  const lapVar = lapCnt > 0 ? Math.max(0, lapSq / lapCnt - lapMean * lapMean) : 0;
  const blurScore = Math.round(clamp(Math.sqrt(lapVar) * 2.5, 0, 100));

  const visibleMajorLines = [lifeTrace, headTrace, heartTrace, fateTrace].filter(
    (tr) => tr.points.length > 0 && tr.continuity >= 0.22 && tr.meanEnergy >= 3.2,
  ).length;
  const quality: PalmScanQuality = {
    brightness: Math.round(meanLum),
    contrast,
    skinCoveragePct,
    blurScore,
    isUsable: visibleMajorLines >= 2 && blurScore >= 4,
    warningEn:
      visibleMajorLines < 2 || blurScore < 4
        ? 'No clear palm lines detected (smooth/blank surface or blur). Place your open palm clearly in bright light.'
        : contrast < 22
          ? 'Low contrast / slight blur detected. Hold steady and retry for sharper lines.'
          : undefined,
    warningHi:
      visibleMajorLines < 2 || blurScore < 4
        ? 'स्पष्ट हस्तरेखाएँ नहीं मिलीं (सादा पृष्ठ या धुंधली फोटो)। कृपया तेज रोशनी में हथेली की स्पष्ट फोटो लें।'
        : contrast < 22
          ? 'फोटो में कंट्रास्ट कम है। बेहतर परिणाम के लिए स्पष्ट रोशनी में दोबारा प्रयास करें।'
          : undefined,
  };

  if (!quality.isUsable) {
    return {
      activeHand,
      answers: {
        activeHand,
        handType,
        lifeLine: 'deep_long',
        heartLine: 'between_jupiter_saturn',
        headLine: 'sloping_moon',
        fateLine: 'from_wrist_to_saturn',
        sunLine: 'subtle_absent',
        mountVenusJupiter: 'flat_moderate',
        marriageLine: 'single_deep',
      },
      autoDetected: {
        cheiroHandType: 'square',
        palmConsistency: 'elastic_firm',
        thumbType: 'firm_balanced',
        fingerRatio: 'balanced',
        handColor,
        fingerKnots: 'smooth',
        headLineOrigin: 'joined_life',
        childrenLines: 'none',
        minorFormations: [],
        signs: [],
      },
      lines: [],
      mounts: [],
      quality,
      palmAspectRatio,
      handColor,
      moneyTriangleDetected: false,
      manibandhaCount: 0,
      cleanDataUrl,
      annotatedDataUrl: cleanDataUrl,
    };
  }

  // Draw annotated overlay onto canvas for immediate visual verification
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const m of mounts) {
    ctx.beginPath();
    ctx.arc(m.x * w, m.y * h, 11, 0, Math.PI * 2);
    ctx.fillStyle = m.status === 'Prominent' ? 'rgba(217, 119, 6, 0.25)' : 'rgba(148, 163, 184, 0.16)';
    ctx.fill();
    ctx.strokeStyle = m.status === 'Prominent' ? '#f59e0b' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (const line of lines) {
    if (line.points.length < 2 || line.strength === 'Not Clearly Visible') continue;
    ctx.beginPath();
    ctx.moveTo(line.points[0].x * w, line.points[0].y * h);
    for (let i = 1; i < line.points.length; i++) {
      ctx.lineTo(line.points[i].x * w, line.points[i].y * h);
    }
    ctx.strokeStyle = line.color;
    ctx.lineWidth = line.strength === 'Deep & Clear' ? 3 : 2;
    ctx.setLineDash(line.strength === 'Faint / Broken' ? [4, 3] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  return {
    activeHand,
    answers: {
      activeHand,
      handType,
      lifeLine,
      heartLine,
      headLine,
      fateLine,
      sunLine,
      mountVenusJupiter,
      marriageLine,
    },
    autoDetected,
    lines,
    mounts,
    quality,
    palmAspectRatio,
    handColor,
    moneyTriangleDetected,
    manibandhaCount,
    cleanDataUrl,
    annotatedDataUrl: canvas.toDataURL('image/png'),
    usedLandmarks: hasLandmarks,
  };
}

/**
 * Provides clean initial control points when a user manually adds a line
 * that wasn't auto-detected so they can drag it to match their real palm.
 */
export function getEditableDefaultLinePoints(
  lineId: DetectedPalmLine['id'],
  activeHand: 'right' | 'left',
): PalmPoint[] {
  const isRight = activeHand === 'right';
  const m = (pts: PalmPoint[]) => pts.map((p) => ({ x: isRight ? 1 - p.x : p.x, y: p.y }));
  switch (lineId) {
    case 'life':
      return m([{ x: 0.30, y: 0.44 }, { x: 0.42, y: 0.56 }, { x: 0.46, y: 0.71 }, { x: 0.41, y: 0.85 }]);
    case 'head':
      return m([{ x: 0.31, y: 0.45 }, { x: 0.48, y: 0.49 }, { x: 0.64, y: 0.55 }, { x: 0.74, y: 0.62 }]);
    case 'heart':
      return m([{ x: 0.76, y: 0.39 }, { x: 0.61, y: 0.37 }, { x: 0.46, y: 0.35 }, { x: 0.34, y: 0.31 }]);
    case 'fate':
      return m([{ x: 0.52, y: 0.86 }, { x: 0.52, y: 0.68 }, { x: 0.51, y: 0.50 }, { x: 0.50, y: 0.31 }]);
    case 'sun':
      return m([{ x: 0.63, y: 0.66 }, { x: 0.64, y: 0.50 }, { x: 0.64, y: 0.33 }]);
    case 'marriage':
      return m([{ x: 0.78, y: 0.34 }, { x: 0.72, y: 0.34 }]);
    case 'health':
      return m([{ x: 0.45, y: 0.78 }, { x: 0.59, y: 0.61 }, { x: 0.73, y: 0.37 }]);
    case 'travel':
      return m([{ x: 0.77, y: 0.72 }, { x: 0.67, y: 0.74 }]);
  }
}

/**
 * Downsamples a traced line into up to 5 evenly-spaced draggable control points.
 */
export function simplifyLineControlPoints(points: PalmPoint[], maxPts = 5): PalmPoint[] {
  if (points.length <= maxPts) return points.map((p) => ({ ...p }));
  const out: PalmPoint[] = [];
  for (let i = 0; i < maxPts; i++) {
    const idx = Math.round((i / (maxPts - 1)) * (points.length - 1));
    out.push({ ...points[idx] });
  }
  return out;
}

/**
 * Re-evaluates Samudrika PalmistryAnswers from user-dragged lines & mounts so that
 * manual adjustments dynamically update every life prediction in real time.
 */
export function reclassifyFromEditedGeometry(
  base: PalmCvScanResult,
  lines: DetectedPalmLine[],
  mounts: DetectedMountMetric[],
): PalmCvScanResult {
  const isRight = base.activeHand === 'right';
  const toLeftSpace = (x: number) => (isRight ? 1 - x : x);
  const byId = (id: DetectedPalmLine['id']) => lines.find((l) => l.id === id);

  const life = byId('life');
  const head = byId('head');
  const heart = byId('heart');
  const fate = byId('fate');
  const sun = byId('sun');

  let lifeLine = base.answers.lifeLine;
  if (life && life.points.length >= 2) {
    const endX = toLeftSpace(life.points[life.points.length - 1].x);
    const lenY = life.points[life.points.length - 1].y - life.points[0].y;
    lifeLine = lenY < 0.2 ? 'short_faint' : endX > 0.48 ? 'forked_moon' : 'deep_long';
  }

  let headLine = base.answers.headLine;
  if (head && head.points.length >= 2) {
    const drop = head.points[head.points.length - 1].y - head.points[0].y;
    const spanX = Math.abs(head.points[head.points.length - 1].x - head.points[0].x);
    headLine = spanX < 0.18 ? 'short' : drop > 0.14 ? 'sloping_moon' : drop > 0.08 ? 'writers_fork' : 'straight_mars';
  }

  let heartLine = base.answers.heartLine;
  if (heart && heart.points.length >= 2) {
    const endX = toLeftSpace(heart.points[heart.points.length - 1].x);
    heartLine = endX < 0.37 ? 'under_jupiter' : endX < 0.46 ? 'between_jupiter_saturn' : 'under_saturn';
  }

  let fateLine = base.answers.fateLine;
  if (fate && fate.points.length >= 2) {
    const startPt = fate.points[0];
    const baseX = toLeftSpace(startPt.x);
    fateLine = startPt.y < 0.62 ? 'starts_after_35' : baseX > 0.56 ? 'from_moon' : baseX < 0.46 ? 'from_lifeline' : 'from_wrist_to_saturn';
  }

  let sunLine = base.answers.sunLine;
  if (sun && sun.points.length >= 2) {
    const spanY = Math.abs(sun.points[sun.points.length - 1].y - sun.points[0].y);
    sunLine = spanY >= 0.25 ? 'prominent_deep' : spanY >= 0.1 ? 'upper_palm_only' : 'subtle_absent';
  }

  const jupScore = mounts.find((m) => m.id === 'jupiter')?.score ?? 60;
  const venScore = mounts.find((m) => m.id === 'venus')?.score ?? 60;
  const mountVenusJupiter: PalmistryAnswers['mountVenusJupiter'] =
    jupScore >= 66 && venScore >= 66 ? 'both_prominent' :
    venScore > jupScore + 6 ? 'venus_dominant' :
    jupScore > venScore + 6 ? 'jupiter_dominant' : 'flat_moderate';

  const headOriginGap =
    head && life && head.points.length > 0 && life.points.length > 0
      ? Math.abs(head.points[0].y - life.points[0].y)
      : 0;
  const headLineOrigin: HeadLineOriginType =
    headOriginGap > 0.055 ? 'wide_gap' : headOriginGap > 0.025 ? 'separated_independent' : 'joined_life';

  return {
    ...base,
    lines,
    mounts,
    answers: {
      ...base.answers,
      lifeLine,
      headLine,
      heartLine,
      fateLine,
      sunLine,
      mountVenusJupiter,
    },
    autoDetected: {
      ...base.autoDetected,
      headLineOrigin,
    },
  };
}
