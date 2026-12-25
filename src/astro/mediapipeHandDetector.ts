/**
 * Lazy-loaded 21-point MediaPipe HandLandmarker wrapper for AV Astro Vibe Palmistry.
 * Runs 100% client-side in Web & Capacitor Android WebView via WebAssembly — zero API keys,
 * palm photos never leave the device. Gracefully falls back when offline/blocked.
 */

import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { FingerRatioType } from './palmistryEngine';

export interface HandLandmarkPoint {
  x: number; // normalized 0..1 within analyzed frame
  y: number; // normalized 0..1 within analyzed frame
  z: number;
}

export interface DetectedHandResult {
  landmarks: HandLandmarkPoint[]; // 21 normalized points
  handedness: 'Left' | 'Right' | 'Unknown';
}

export type HandModelStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const HAND_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

let landmarkerInstance: HandLandmarker | null = null;
let loadPromise: Promise<HandLandmarker | null> | null = null;
let modelStatus: HandModelStatus = 'idle';

export function getHandModelStatus(): HandModelStatus {
  return modelStatus;
}

export async function ensureHandLandmarker(): Promise<HandLandmarker | null> {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadPromise) return loadPromise;

  modelStatus = 'loading';
  loadPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      let instance: HandLandmarker;
      try {
        instance = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          numHands: 1,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5,
        });
      } catch {
        // Fallback to CPU delegate on WebViews where GPU/WebGL delegate isn't supported
        instance = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          numHands: 1,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.5,
        });
      }
      landmarkerInstance = instance;
      modelStatus = 'ready';
      return instance;
    } catch {
      modelStatus = 'unavailable';
      loadPromise = null;
      return null;
    }
  })();

  return loadPromise;
}

function mapDetectionOutput(raw: ReturnType<HandLandmarker['detect']>): DetectedHandResult | null {
  const first = raw.landmarks?.[0];
  if (!first || first.length < 21) return null;
  const cat = raw.handednesses?.[0]?.[0]?.categoryName;
  const handedness: DetectedHandResult['handedness'] =
    cat === 'Left' ? 'Left' : cat === 'Right' ? 'Right' : 'Unknown';
  return {
    landmarks: first.map((p) => ({ x: p.x, y: p.y, z: p.z ?? 0 })),
    handedness,
  };
}

/**
 * Detects 21 hand landmarks on any static image/canvas (center-cropped square to match scanner CV).
 */
export async function detectHandOnSquareCanvas(
  canvas: HTMLCanvasElement,
): Promise<DetectedHandResult | null> {
  const lm = await ensureHandLandmarker();
  if (!lm) return null;
  try {
    return mapDetectionOutput(lm.detect(canvas));
  } catch {
    return null;
  }
}

/**
 * Synchronous detection helper when the model is already loaded (used by live camera loop).
 */
export function detectHandSync(canvas: HTMLCanvasElement): DetectedHandResult | null {
  if (!landmarkerInstance) return null;
  try {
    return mapDetectionOutput(landmarkerInstance.detect(canvas));
  } catch {
    return null;
  }
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Checks whether the detected 21 landmarks form a real, properly framed, open palm.
 */
export function evaluateOpenPalmFromLandmarks(
  detected: DetectedHandResult | null,
): {
  isReady: boolean;
  reasonEn: string;
  reasonHi: string;
} {
  if (!detected || detected.landmarks.length < 21) {
    return {
      isReady: false,
      reasonEn: 'No open palm detected — place hand in frame',
      reasonHi: 'हथेली नहीं मिली — अपनी खुली हथेली फ्रेम में रखें',
    };
  }

  const lm = detected.landmarks;
  const wrist = lm[0];
  const indexMcp = lm[5];
  const middleMcp = lm[9];
  const ringMcp = lm[13];
  const pinkyMcp = lm[17];

  // Check bounding size and centering of the hand
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const pt of lm) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }
  const spanW = maxX - minX;
  const spanH = maxY - minY;
  const maxSpan = Math.max(spanW, spanH);
  if (maxSpan < 0.36) {
    return {
      isReady: false,
      reasonEn: 'Move palm closer to the camera',
      reasonHi: 'हथेली को कैमरे के थोड़ा पास लाएँ',
    };
  }
  if (minX < 0.01 || maxX > 0.99 || minY < 0.01 || maxY > 0.99) {
    return {
      isReady: false,
      reasonEn: 'Move hand slightly back so full palm fits',
      reasonHi: 'पूरी हथेली फ्रेम में आने के लिए थोड़ा पीछे रखें',
    };
  }

  // Verify all 4 main fingers are extended (tip further from wrist than PIP & MCP)
  const fingerPairs: Array<[number, number, number]> = [
    [5, 6, 8],
    [9, 10, 12],
    [13, 14, 16],
    [17, 18, 20],
  ];
  let extendedCount = 0;
  for (const [mcpIdx, pipIdx, tipIdx] of fingerPairs) {
    const dMcp = dist(wrist, lm[mcpIdx]);
    const dPip = dist(wrist, lm[pipIdx]);
    const dTip = dist(wrist, lm[tipIdx]);
    if (dTip > dPip * 1.04 && dTip > dMcp * 1.25) {
      extendedCount++;
    }
  }
  if (extendedCount < 4) {
    return {
      isReady: false,
      reasonEn: 'Open all fingers flat toward camera',
      reasonHi: 'सभी उंगलियों को सीधा खोलकर दिखाएँ',
    };
  }

  // Check palm span width isn't edge-on / sideways
  const palmWidth = dist(indexMcp, pinkyMcp);
  const palmHeight = dist(wrist, middleMcp);
  if (palmHeight < 0.08 || palmWidth / palmHeight < 0.42) {
    return {
      isReady: false,
      reasonEn: 'Face your flat palm straight at camera',
      reasonHi: 'हथेली को बिल्कुल सीधा कैमरे की ओर रखें',
    };
  }

  // Check ring vs index not collapsed together sideways
  if (dist(indexMcp, ringMcp) < 0.04) {
    return {
      isReady: false,
      reasonEn: 'Flatten palm clearly in good light',
      reasonHi: 'अच्छी रोशनी में हथेली को सपाट रखें',
    };
  }

  return {
    isReady: true,
    reasonEn: 'Palm locked (21 pts) — tap Capture',
    reasonHi: 'हथेली सही से मिली — कैप्चर दबाएँ',
  };
}

/**
 * Local palm coordinate frame:
 *   u in [0..1]: Index MCP (0) -> Pinky MCP (1)
 *   v in [0..1]: Knuckle ridge midpoint (0) -> Wrist (1)
 */
export interface PalmBasis {
  origin: { x: number; y: number };
  uVec: { x: number; y: number };
  vVec: { x: number; y: number };
}

export function buildPalmBasis(landmarks: HandLandmarkPoint[]): PalmBasis {
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];
  const uVec = { x: pinkyMcp.x - indexMcp.x, y: pinkyMcp.y - indexMcp.y };
  const knuckleMid = {
    x: (indexMcp.x + pinkyMcp.x) * 0.5,
    y: (indexMcp.y + pinkyMcp.y) * 0.5,
  };
  const vVec = { x: wrist.x - knuckleMid.x, y: wrist.y - knuckleMid.y };
  // Origin corresponds to u=0, v=0 (Index MCP corner)
  return {
    origin: { x: indexMcp.x, y: indexMcp.y },
    uVec,
    vVec,
  };
}

export function mapPalmUV(basis: PalmBasis, u: number, v: number): { x: number; y: number } {
  return {
    x: basis.origin.x + u * basis.uVec.x + v * basis.vVec.x,
    y: basis.origin.y + u * basis.uVec.y + v * basis.vVec.y,
  };
}

/**
 * Returns a strict polygon enclosing ONLY the inner palm surface
 * (excluding fingers, edges, wrist cuff, and background).
 */
export function getInnerPalmPolygon(landmarks: HandLandmarkPoint[]): Array<{ x: number; y: number }> {
  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];
  return [
    wrist,
    thumbCmc,
    thumbMcp,
    indexMcp,
    middleMcp,
    ringMcp,
    pinkyMcp,
  ].map((p) => ({ x: p.x, y: p.y }));
}

export function pointInPolygon(
  x: number,
  y: number,
  polygon: Array<{ x: number; y: number }>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Exact 9 Samudrika Mount coordinates anchored directly to MediaPipe hand landmarks.
 */
export function getLandmarkMountPositions(
  landmarks: HandLandmarkPoint[],
): Record<
  'jupiter' | 'saturn' | 'sun' | 'mercury' | 'venus' | 'moon' | 'mars_upper' | 'mars_lower' | 'ketu',
  { x: number; y: number }
> {
  const basis = buildPalmBasis(landmarks);
  const lerp = (a: HandLandmarkPoint, b: HandLandmarkPoint, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  return {
    jupiter: lerp(indexMcp, wrist, 0.14),
    saturn: lerp(middleMcp, wrist, 0.12),
    sun: lerp(ringMcp, wrist, 0.14),
    mercury: lerp(pinkyMcp, wrist, 0.15),
    mars_lower: mapPalmUV(basis, 0.06, 0.36),
    mars_upper: mapPalmUV(basis, 0.96, 0.40),
    venus: {
      x: (thumbCmc.x + thumbMcp.x + wrist.x + mapPalmUV(basis, 0.22, 0.65).x) * 0.25,
      y: (thumbCmc.y + thumbMcp.y + wrist.y + mapPalmUV(basis, 0.22, 0.65).y) * 0.25,
    },
    moon: mapPalmUV(basis, 0.86, 0.72),
    ketu: mapPalmUV(basis, 0.50, 0.86),
  };
}

/**
 * Computes real finger length ratio directly from MCP→TIP Euclidean lengths.
 */
export function getLandmarkFingerRatio(landmarks: HandLandmarkPoint[]): FingerRatioType {
  const indexLen = dist(landmarks[5], landmarks[8]);
  const ringLen = dist(landmarks[13], landmarks[16]);
  const diff = (indexLen - ringLen) / Math.max(0.01, (indexLen + ringLen) * 0.5);
  if (diff > 0.045) return 'index_longer';
  if (diff < -0.045) return 'ring_longer';
  return 'balanced';
}

/**
 * Computes anatomical aspect ratio (palm height / palm width) from real landmarks.
 */
export function getLandmarkPalmAspect(landmarks: HandLandmarkPoint[]): number {
  const width = dist(landmarks[5], landmarks[17]);
  const height = dist(landmarks[0], landmarks[9]);
  return Number((height / Math.max(0.01, width)).toFixed(2));
}
