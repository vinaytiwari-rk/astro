/**
 * Online AI Vision palm analysis client.
 * Calls the secure Vercel serverless route (/api/palm-analyze) so no API key is ever
 * bundled into the client or APK. Falls back cleanly when offline or unconfigured.
 */

import { Capacitor } from '@capacitor/core';
import type { DetectedMountMetric, DetectedPalmLine, PalmCvScanResult } from './palmScannerCv';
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

const PROD_API_BASE = 'https://astrovibeav.vercel.app';

export function resolvePalmApiUrl(): string {
  if (typeof window === 'undefined') return `${PROD_API_BASE}/api/palm-analyze`;
  try {
    if (Capacitor.isNativePlatform()) {
      return `${PROD_API_BASE}/api/palm-analyze`;
    }
  } catch {
    // ignore
  }
  const host = window.location?.hostname || '';
  if (host === 'localhost' || host === '127.0.0.1') {
    return `${PROD_API_BASE}/api/palm-analyze`;
  }
  return '/api/palm-analyze';
}

const LINE_META: Record<
  DetectedPalmLine['id'],
  { labelEn: string; labelHi: string; color: string }
> = {
  life: { labelEn: 'Life Line', labelHi: 'जीवन रेखा', color: '#dc2626' },
  head: { labelEn: 'Head Line', labelHi: 'मस्तिष्क रेखा', color: '#2563eb' },
  heart: { labelEn: 'Heart Line', labelHi: 'हृदय रेखा', color: '#db2777' },
  fate: { labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', color: '#d97706' },
  sun: { labelEn: 'Sun Line', labelHi: 'सूर्य रेखा', color: '#059669' },
  marriage: { labelEn: 'Marriage Line', labelHi: 'विवाह रेखा', color: '#7c3aed' },
  health: { labelEn: 'Health (Mercury) Line', labelHi: 'स्वास्थ्य (बुध) रेखा', color: '#0891b2' },
  travel: { labelEn: 'Travel Lines (Moon)', labelHi: 'विदेश यात्रा रेखा', color: '#ea580c' },
};

const MOUNT_META: Record<
  DetectedMountMetric['id'],
  { labelEn: string; labelHi: string; planetEn: string; planetHi: string; x: number; y: number }
> = {
  jupiter: { labelEn: 'Jupiter Mount', labelHi: 'गुरु पर्वत', planetEn: 'Jupiter', planetHi: 'बृहस्पति', x: 0.34, y: 0.28 },
  saturn: { labelEn: 'Saturn Mount', labelHi: 'शनि पर्वत', planetEn: 'Saturn', planetHi: 'शनि', x: 0.49, y: 0.25 },
  sun: { labelEn: 'Sun Mount', labelHi: 'सूर्य पर्वत', planetEn: 'Sun', planetHi: 'सूर्य', x: 0.64, y: 0.27 },
  mercury: { labelEn: 'Mercury Mount', labelHi: 'बुध पर्वत', planetEn: 'Mercury', planetHi: 'बुध', x: 0.75, y: 0.32 },
  mars_lower: { labelEn: 'Lower Mars', labelHi: 'निम्न मंगल', planetEn: 'Mars', planetHi: 'मंगल', x: 0.32, y: 0.48 },
  mars_upper: { labelEn: 'Upper Mars', labelHi: 'उच्च मंगल', planetEn: 'Mars', planetHi: 'मंगल', x: 0.74, y: 0.50 },
  venus: { labelEn: 'Venus Mount', labelHi: 'शुक्र पर्वत', planetEn: 'Venus', planetHi: 'शुक्र', x: 0.30, y: 0.70 },
  moon: { labelEn: 'Moon Mount', labelHi: 'चंद्र पर्वत', planetEn: 'Moon', planetHi: 'चंद्र', x: 0.72, y: 0.70 },
  ketu: { labelEn: 'Ketu Mount', labelHi: 'केतु क्षेत्र', planetEn: 'Ketu', planetHi: 'केतु', x: 0.52, y: 0.83 },
};

function clamp01(v: unknown, fallback = 0.5): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0.02, Math.min(0.98, n));
}

function pick<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

export interface OnlinePalmResult {
  ok: true;
  scan: PalmCvScanResult;
  detectedHand: 'left' | 'right';
}

export interface OnlinePalmError {
  ok: false;
  error: string;
  code?: string;
}

export async function analyzePalmOnline(
  imageDataUrl: string,
  handHint: 'left' | 'right' | 'auto',
): Promise<OnlinePalmResult | OnlinePalmError> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35_000);
    const res = await fetch(resolvePalmApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageDataUrl, handHint }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      code?: string;
      analysis?: Record<string, unknown>;
    } | null;

    if (!res.ok || !data?.ok || !data.analysis) {
      if (data?.code === 'MISSING_API_KEY') {
        return {
          ok: false,
          error:
            'Online AI palm vision needs a valid GEMINI_API_KEY (starting with AIza...) configured in Vercel Environment Variables. You can continue using on-device camera scan and manual line adjustment.',
          code: 'MISSING_API_KEY',
        };
      }
      return {
        ok: false,
        error: data?.error || `Online vision unavailable (${res.status})`,
        code: data?.code,
      };
    }

    const a = data.analysis;
    const isPalmVisible = a.isPalmVisible !== false;
    const detectedHand: 'left' | 'right' =
      a.detectedHand === 'left' || a.detectedHand === 'right'
        ? a.detectedHand
        : handHint === 'left' || handHint === 'right'
          ? handHint
          : 'right';

    if (!isPalmVisible) {
      return {
        ok: true,
        detectedHand,
        scan: {
          activeHand: detectedHand,
          answers: {
            activeHand: detectedHand,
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
            handColor: 'pink',
            fingerKnots: 'smooth',
            headLineOrigin: 'joined_life',
            childrenLines: 'none',
            minorFormations: [],
            signs: [],
          },
          lines: [],
          mounts: [],
          quality: {
            brightness: 0,
            contrast: 0,
            skinCoveragePct: 0,
            isUsable: false,
            warningEn:
              typeof a.qualityWarningEn === 'string' && a.qualityWarningEn
                ? a.qualityWarningEn
                : 'No clear open palm detected in the photo. Please retake in bright light.',
            warningHi:
              typeof a.qualityWarningHi === 'string' && a.qualityWarningHi
                ? a.qualityWarningHi
                : 'फोटो में खुली हथेली स्पष्ट नहीं मिली। कृपया अच्छी रोशनी में दोबारा फोटो लें।',
          },
          palmAspectRatio: 1,
          handColor: 'pink',
          moneyTriangleDetected: false,
          manibandhaCount: 0,
          cleanDataUrl: imageDataUrl,
          annotatedDataUrl: imageDataUrl,
          usedLandmarks: false,
        },
      };
    }

    const rawLines = Array.isArray(a.lines) ? a.lines : [];
    const lineIds = Object.keys(LINE_META) as DetectedPalmLine['id'][];
    const lines: DetectedPalmLine[] = lineIds.map((id) => {
      const found = rawLines.find((item) => item && typeof item === 'object' && (item as { id?: string }).id === id) as
        | {
            strength?: unknown;
            featureStatus?: unknown;
            confidence?: unknown;
            points?: Array<{ x?: unknown; y?: unknown }>;
          }
        | undefined;
      const meta = LINE_META[id];
      const strength = pick<DetectedPalmLine['strength']>(
        found?.strength,
        ['Deep & Clear', 'Moderate', 'Faint / Broken', 'Not Clearly Visible'],
        'Not Clearly Visible',
      );
      const pts =
        strength !== 'Not Clearly Visible' && Array.isArray(found?.points)
          ? found.points
              .slice(0, 12)
              .map((p) => ({ x: clamp01(p.x), y: clamp01(p.y) }))
          : [];
      const confRaw = Number(found?.confidence ?? 0);
      const confidence = pts.length >= 2 && Number.isFinite(confRaw) ? Math.max(0, Math.min(100, Math.round(confRaw))) : 0;
      return {
        id,
        labelEn: meta.labelEn,
        labelHi: meta.labelHi,
        color: meta.color,
        strength,
        featureStatus: pick<NonNullable<DetectedPalmLine['featureStatus']>>(found?.featureStatus, ['observed', 'uncertain', 'unavailable'], pts.length >= 2 ? 'observed' : 'unavailable'),
        confidence,
        points: pts,
      };
    });

    const rawMounts = Array.isArray(a.mounts) ? a.mounts : [];
    const mountIds = Object.keys(MOUNT_META) as DetectedMountMetric['id'][];
    const mounts: DetectedMountMetric[] = mountIds.map((id) => {
      const meta = MOUNT_META[id];
      const found = rawMounts.find((item) => item && typeof item === 'object' && (item as { id?: string }).id === id) as
        | { x?: unknown; y?: unknown; score?: unknown; status?: unknown }
        | undefined;
      const scoreRaw = Number(found?.score ?? 58);
      const score = Number.isFinite(scoreRaw) ? Math.max(20, Math.min(98, Math.round(scoreRaw))) : 58;
      const status = pick<DetectedMountMetric['status']>(
        found?.status,
        ['Prominent', 'Balanced', 'Flat'],
        score >= 70 ? 'Prominent' : score >= 50 ? 'Balanced' : 'Flat',
      );
      return {
        id,
        labelEn: meta.labelEn,
        labelHi: meta.labelHi,
        planetEn: meta.planetEn,
        planetHi: meta.planetHi,
        x: found?.x !== undefined ? clamp01(found.x, meta.x) : meta.x,
        y: found?.y !== undefined ? clamp01(found.y, meta.y) : meta.y,
        score,
        status,
      };
    });

    const answers: PalmistryAnswers = {
      activeHand: detectedHand,
      handType: pick(a.handType, ['earth', 'air', 'fire', 'water'], 'earth'),
      lifeLine: pick(a.lifeLine, ['deep_long', 'forked_moon', 'short_faint', 'chained_islands'], 'deep_long'),
      headLine: pick(a.headLine, ['sloping_moon', 'straight_mars', 'writers_fork', 'short'], 'sloping_moon'),
      heartLine: pick(a.heartLine, ['under_jupiter', 'between_jupiter_saturn', 'under_saturn', 'trident', 'drooping_head'], 'between_jupiter_saturn'),
      fateLine: pick(a.fateLine, ['from_wrist_to_saturn', 'from_moon', 'from_lifeline', 'starts_after_35', 'broken_faint'], 'from_wrist_to_saturn'),
      sunLine: pick(a.sunLine, ['prominent_deep', 'upper_palm_only', 'subtle_absent'], 'subtle_absent'),
      mountVenusJupiter: pick(a.mountVenusJupiter, ['both_prominent', 'venus_dominant', 'jupiter_dominant', 'flat_moderate'], 'flat_moderate'),
      marriageLine: pick(a.marriageLine, ['single_deep', 'multiple_lines', 'forked_end', 'curved_down'], 'single_deep'),
    };

    const handColor = pick<HandColorType>(a.handColor, ['pink', 'white_pale', 'red_ruddy', 'yellow_bilious'], 'pink');
    const manibandhaRaw = Number(a.manibandhaCount ?? 2);
    const manibandhaCount = Number.isFinite(manibandhaRaw) ? Math.max(0, Math.min(4, Math.round(manibandhaRaw))) : 2;

    const scan: PalmCvScanResult = {
      activeHand: detectedHand,
      answers,
      autoDetected: {
        cheiroHandType: pick<Exclude<CheiroHandType, 'auto'>>(a.cheiroHandType, ['elementary', 'square', 'spatulate', 'philosophic', 'conic', 'psychic', 'mixed'], 'square'),
        palmConsistency: pick<PalmConsistencyType>(a.palmConsistency, ['soft_flabby', 'elastic_firm', 'hard'], 'elastic_firm'),
        thumbType: pick<ThumbType>(a.thumbType, ['paddle_will', 'firm_balanced', 'stiff_practical', 'flexible_back', 'short_impulsive'], 'firm_balanced'),
        fingerRatio: pick<FingerRatioType>(a.fingerRatio, ['index_longer', 'ring_longer', 'balanced'], 'balanced'),
        handColor,
        fingerKnots: pick<FingerKnotsType>(a.fingerKnots, ['smooth', 'mental_knot', 'material_knot', 'both_knots'], 'smooth'),
        headLineOrigin: pick<HeadLineOriginType>(a.headLineOrigin, ['joined_life', 'separated_independent', 'wide_gap'], 'joined_life'),
        childrenLines: pick<ChildrenLinesType>(a.childrenLines, ['none', 'one', 'two', 'three_plus'], 'two'),
        minorFormations: Array.isArray(a.minorFormations) ? (a.minorFormations as MinorFormationId[]) : [],
        signs: Array.isArray(a.signs) ? (a.signs as SamudrikaSignId[]) : [],
      },
      lines,
      mounts,
      quality: {
        brightness: 150,
        contrast: 80,
        skinCoveragePct: 70,
        blurScore: 85,
        isUsable: true,
      },
      palmAspectRatio: 1.2,
      handColor,
      moneyTriangleDetected: Boolean(a.moneyTriangleDetected),
      manibandhaCount,
      cleanDataUrl: imageDataUrl,
      annotatedDataUrl: imageDataUrl,
      usedLandmarks: true,
    };

    return { ok: true, scan, detectedHand };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error calling online palm vision',
      code: 'NETWORK_ERROR',
    };
  }
}
