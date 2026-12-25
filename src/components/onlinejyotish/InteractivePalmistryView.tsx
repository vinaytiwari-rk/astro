import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  Flame,
  Heart,
  HelpCircle,
  Info,
  Printer,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Upload,
  User,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  computeComprehensiveSamudrikaReading,
  computeDualHandComparison,
  computeKundaliPalmistrySync,
  computeMinorLinesSummary,
  DEFAULT_PALMISTRY_ANSWERS,
  MINOR_FORMATIONS,
  NAIL_DIAGNOSTICS,
  SAMUDRIKA_SIGNS,
  type CheiroHandType,
  type ChildrenLinesType,
  type ExtendedSamudrikaReport,
  type FingerGapType,
  type FingerKnotsType,
  type FingerRatioType,
  type FingertipChakraId,
  type HandColorType,
  type HeadLineOriginType,
  type LalaatRekhaType,
  type LineDensityType,
  type MinorFormationId,
  type NailType,
  type PadatalaSignType,
  type PalmistryAnswers,
  type PalmConsistencyType,
  type SamudrikaPrakritiType,
  type SamudrikaSignId,
  type SixFingerType,
  type ThumbType,
  type VoiceGaitType,
} from '../../astro/palmistryEngine';
import {
  analyzeAllNineMounts,
  analyzeAllPalmLinesDeep,
  analyzeGhanshyamDasSamudrika,
  analyzeHastRekhayanYogasAndCautions,
  analyzeKundaliPalmLifeCheckers,
  analyzeMountSignMatrix,
  analyzeVedicSamudrikaAndKaraLakkhana,
  CHEIRO_HAND_LABELS,
  FINGER_RATIO_LABELS,
  HAND_COLOR_LABELS,
  HEAD_ORIGIN_LABELS,
  KNOTS_LABELS,
  THUMB_LABELS,
} from '../../astro/palmistryClassicalRules';
import {
  analyzeLivePalmReadiness,
  buildSquarePalmCanvas,
  getEditableDefaultLinePoints,
  reclassifyFromEditedGeometry,
  scanPalmImageOffline,
  simplifyLineControlPoints,
  type DetectedPalmLine,
  type LivePalmReadiness,
  type PalmCvScanResult,
  type PalmTransformOptions,
} from '../../astro/palmScannerCv';
import {
  detectHandOnSquareCanvas,
  detectHandSync,
  ensureHandLandmarker,
  evaluateOpenPalmFromLandmarks,
  getHandModelStatus,
  type HandLandmarkPoint,
} from '../../astro/mediapipeHandDetector';
import { analyzePalmOnline } from '../../astro/onlinePalmVision';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerAppPrint } from '../../utils/printHelper';

interface InteractivePalmistryViewProps {
  chart: ChartData;
  onNavigate?: (view: string) => void;
}

// ==========================================
// PALM SVG ILLUSTRATION COMPONENT
// Renders authentic hand diagrams with highlighted red lines
// modeled directly on classical Samudrika palmistry charts
// ==========================================
interface PalmSvgProps {
  type: 'heart' | 'head' | 'life' | 'fate' | 'sun' | 'marriage' | 'shape' | 'hand';
  variant: string;
  isRightHand?: boolean;
}

const PalmIllustrationSvg: React.FC<PalmSvgProps> = ({ type, variant, isRightHand = true }) => {
  // SVG coordinates:
  // Palm center: ~60, 80
  // Wrist: ~50, 130 to 70, 130
  // Thumb: extends left (for right hand) from (35, 90) to (18, 70)
  // Index finger: (38, 48) to (42, 18)
  // Middle finger: (52, 45) to (57, 10)
  // Ring finger: (68, 47) to (73, 16)
  // Little finger: (84, 55) to (88, 30)

  return (
    <svg
      viewBox="0 0 120 145"
      className="w-24 h-28 mx-auto filter drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
      style={{ overflow: 'visible', transform: isRightHand ? 'scaleX(-1)' : undefined }}
    >
      {/* Palm & Hand Outline */}
      <path
        d="M 45 135 
           C 30 132, 28 115, 28 98 
           C 25 90, 14 78, 12 68 
           C 10 58, 20 54, 25 62 
           C 28 68, 32 78, 35 75 
           L 35 45 
           C 35 34, 45 34, 46 45 
           L 47 42 
           C 48 30, 59 30, 60 42 
           L 61 44 
           C 62 33, 73 33, 74 44 
           L 75 52 
           C 76 43, 87 45, 87 56 
           C 87 75, 88 95, 84 110 
           C 81 125, 75 135, 45 135 Z"
        fill="#fef3c7"
        stroke="#d97706"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Palm Mount Guidelines (subtle) */}
      {/* Wrist bracelet lines */}
      <path d="M 42 131 C 55 133, 68 133, 78 131" stroke="#f59e0b" strokeWidth="1" strokeDasharray="1 1" fill="none" opacity="0.6" />
      <path d="M 44 134 C 55 136, 67 136, 76 134" stroke="#f59e0b" strokeWidth="1" strokeDasharray="1 1" fill="none" opacity="0.6" />

      {/* Baseline faint crease lines */}
      <path d="M 33 78 C 42 85, 45 110, 48 128" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
      <path d="M 32 76 C 50 82, 70 85, 84 88" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
      <path d="M 85 68 C 70 66, 52 64, 42 55" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />

      {/* ======================================================== */}
      {/* SPECIFIC RED HIGHLIGHTED LINE ACCORDING TO QUESTION TYPE */}
      {/* ======================================================== */}

      {/* 1. HEART LINE VARIANTS */}
      {type === 'heart' && (
        <>
          {variant === 'under_jupiter' && (
            // Reaches high onto Jupiter mount (index finger base)
            <path
              d="M 86 68 C 70 66, 50 63, 40 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'between_jupiter_saturn' && (
            // Terminates neatly between index and middle fingers
            <path
              d="M 86 68 C 70 66, 52 64, 48 44"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'under_saturn' && (
            // Terminates under middle finger (Saturn)
            <path
              d="M 86 68 C 72 66, 60 63, 56 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'trident' && (
            // Trident fork at the end
            <g stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M 86 68 C 70 66, 55 64, 50 50" />
              <path d="M 50 50 L 40 44" />
              <path d="M 50 50 L 48 40" />
              <path d="M 50 50 L 55 42" />
            </g>
          )}
          {variant === 'drooping_head' && (
            // Curved downward towards head line
            <path
              d="M 86 68 C 70 66, 55 72, 42 80"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </>
      )}

      {/* 2. HEAD LINE VARIANTS */}
      {type === 'head' && (
        <>
          {variant === 'sloping_moon' && (
            // Sloping downward gently to Moon mount
            <path
              d="M 33 76 C 48 80, 65 88, 76 112"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'straight_mars' && (
            // Straight across to Upper Mars
            <path
              d="M 33 76 C 50 79, 70 82, 85 84"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'writers_fork' && (
            // Writer's fork at terminal
            <g stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M 33 76 C 50 80, 65 85, 75 92" />
              <path d="M 75 92 L 84 88" />
              <path d="M 75 92 L 80 102" />
            </g>
          )}
          {variant === 'short' && (
            // Short line ending under middle finger
            <path
              d="M 33 76 C 44 78, 52 80, 58 82"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </>
      )}

      {/* 3. LIFE LINE VARIANTS */}
      {type === 'life' && (
        <>
          {variant === 'deep_long' && (
            // Deep, long curve around Venus mount to wrist
            <path
              d="M 33 74 C 44 80, 48 105, 50 130"
              stroke="#dc2626"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'forked_moon' && (
            // Forked branch curving to Moon mount
            <g stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M 33 74 C 44 80, 48 105, 48 120" />
              <path d="M 48 110 C 56 115, 66 120, 72 125" />
              <path d="M 48 120 L 50 130" />
            </g>
          )}
          {variant === 'short_faint' && (
            // Short life line ending mid-palm
            <path
              d="M 33 74 C 40 80, 45 92, 46 102"
              stroke="#dc2626"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'chained_islands' && (
            // Chained segments or islands
            <path
              d="M 33 74 C 44 80, 48 105, 50 130"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeDasharray="4 3"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </>
      )}

      {/* 4. FATE LINE VARIANTS */}
      {type === 'fate' && (
        <>
          {variant === 'from_wrist_to_saturn' && (
            // Direct from wrist to Saturn mount
            <path
              d="M 58 130 L 56 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'from_moon' && (
            // Originates from Mount of Moon (lower right) to Saturn
            <path
              d="M 76 122 C 68 105, 60 75, 56 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'from_lifeline' && (
            // Rising from Life line
            <path
              d="M 46 95 C 50 85, 54 65, 56 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'starts_after_35' && (
            // Prominent only from head line (age 35) upward
            <path
              d="M 58 84 L 56 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'broken_faint' && (
            // Broken segments
            <g stroke="#dc2626" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M 58 128 L 58 105" />
              <path d="M 56 95 L 56 75" />
              <path d="M 55 65 L 55 48" />
            </g>
          )}
        </>
      )}

      {/* 5. SUN LINE VARIANTS */}
      {type === 'sun' && (
        <>
          {variant === 'prominent_deep' && (
            // Deep line running straight to Sun mount (ring finger)
            <path
              d="M 69 110 L 68 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'upper_palm_only' && (
            // Short line under ring finger only
            <path
              d="M 68 70 L 68 46"
              stroke="#dc2626"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {variant === 'subtle_absent' && (
            // Very faint dashed line
            <path
              d="M 68 65 L 68 48"
              stroke="#dc2626"
              strokeWidth="1.5"
              strokeDasharray="2 2"
              strokeLinecap="round"
              fill="none"
              opacity="0.5"
            />
          )}
        </>
      )}

      {/* 6. MARRIAGE LINE VARIANTS */}
      {type === 'marriage' && (
        <>
          {variant === 'single_deep' && (
            // Single deep line on edge below little finger
            <line x1="88" y1="62" x2="78" y2="62" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          )}
          {variant === 'multiple_lines' && (
            // Multiple parallel lines
            <g stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round">
              <line x1="88" y1="58" x2="80" y2="58" />
              <line x1="88" y1="63" x2="78" y2="63" />
              <line x1="88" y1="68" x2="82" y2="68" />
            </g>
          )}
          {variant === 'forked_end' && (
            // Forked end towards palm center
            <g stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" fill="none">
              <line x1="88" y1="62" x2="82" y2="62" />
              <path d="M 82 62 L 76 59" />
              <path d="M 82 62 L 76 65" />
            </g>
          )}
          {variant === 'curved_down' && (
            // Curving downward towards heart line
            <path d="M 88 60 C 83 60, 78 64, 76 68" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          )}
        </>
      )}

      {/* 7. HAND SHAPE VARIANTS */}
      {type === 'shape' && (
        <>
          {variant === 'earth' && (
            // Square palm indicator
            <rect x="36" y="52" width="46" height="46" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="3 2" />
          )}
          {variant === 'air' && (
            // Long fingers indicator
            <line x1="57" y1="10" x2="57" y2="45" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="2 2" />
          )}
          {variant === 'fire' && (
            // Rectangular long palm indicator
            <rect x="36" y="48" width="46" height="58" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="3 2" />
          )}
          {variant === 'water' && (
            // Long palm + long fingers
            <rect x="36" y="48" width="46" height="58" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="3 2" />
          )}
        </>
      )}
    </svg>
  );
};

export const InteractivePalmistryView: React.FC<InteractivePalmistryViewProps> = ({
  chart,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const nativeName = chart.input.name || 'जातक';

  // Questionnaire & Scanner state
  const [palmMode, setPalmMode] = useState<'scanner' | 'wizard'>('scanner');
  const [selectedHand, setSelectedHand] = useState<'right' | 'left' | null>(null);
  const [hasWizardInput, setHasWizardInput] = useState(false);
  const [reportTab, setReportTab] = useState<'domains' | 'mounts' | 'lines' | 'sync'>('domains');
  const [answers, setAnswers] = useState<PalmistryAnswers>(DEFAULT_PALMISTRY_ANSWERS);
  const [selectedSigns, setSelectedSigns] = useState<SamudrikaSignId[]>([]);
  const [thumbType, setThumbType] = useState<ThumbType>('firm_balanced');
  const [fingerRatio, setFingerRatio] = useState<FingerRatioType>('balanced');
  const [cheiroHandType, setCheiroHandType] = useState<CheiroHandType>('auto');
  const [palmConsistency, setPalmConsistency] = useState<PalmConsistencyType>('elastic_firm');
  const [nailType, setNailType] = useState<NailType>('smooth_pink');
  const [handColor, setHandColor] = useState<HandColorType>('pink');
  const [fingerKnots, setFingerKnots] = useState<FingerKnotsType>('smooth');
  const [fingertipChakras, setFingertipChakras] = useState<FingertipChakraId[]>([]);
  const [fingerGap, setFingerGap] = useState<FingerGapType>('moderate_gap');
  const [lineDensity, setLineDensity] = useState<LineDensityType>('balanced_clear');
  const [lalaatRekha, setLalaatRekha] = useState<LalaatRekhaType>('not_checked');
  const [sixFingers, setSixFingers] = useState<SixFingerType>('standard_five');
  const [samudrikaPrakriti, setSamudrikaPrakriti] = useState<SamudrikaPrakritiType>('auto_from_palm');
  const [voiceGait, setVoiceGait] = useState<VoiceGaitType>('not_checked');
  const [padatala, setPadatala] = useState<PadatalaSignType>('not_checked');
  const [headLineOrigin, setHeadLineOrigin] = useState<HeadLineOriginType>('joined_life');
  const [childrenLines, setChildrenLines] = useState<ChildrenLinesType>('two');
  const [selectedFormations, setSelectedFormations] = useState<MinorFormationId[]>([]);
  const [scanResult, setScanResult] = useState<PalmCvScanResult | null>(null);
  const [autoScanBackup, setAutoScanBackup] = useState<PalmCvScanResult | null>(null);
  const [rightScan, setRightScan] = useState<PalmCvScanResult | null>(null);
  const [leftScan, setLeftScan] = useState<PalmCvScanResult | null>(null);
  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [photoTransform, setPhotoTransform] = useState<PalmTransformOptions>({ zoom: 1, rotateDeg: 0, offsetX: 0, offsetY: 0 });
  const [highlightedLineId, setHighlightedLineId] = useState<DetectedPalmLine['id'] | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [editOverlay, setEditOverlay] = useState(false);
  const [dragTarget, setDragTarget] = useState<
    | { kind: 'mount'; mountId: string }
    | { kind: 'line'; lineId: DetectedPalmLine['id']; pointIdx: number }
    | null
  >(null);
  const [liveReadiness, setLiveReadiness] = useState<LivePalmReadiness | null>(null);
  const [traceEditorOpen, setTraceEditorOpen] = useState(false);
  const [traceMode, setTraceMode] = useState<'line' | 'mount'>('line');
  const [activeTraceLineId, setActiveTraceLineId] = useState<DetectedPalmLine['id']>('life');
  const [activeTraceMountId, setActiveTraceMountId] = useState<string>('jupiter');
  const [isDrawingStroke, setIsDrawingStroke] = useState(false);
  const [liveStrokePts, setLiveStrokePts] = useState<Array<{ x: number; y: number }>>([]);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [scanSource, setScanSource] = useState<'online_ai' | 'landmarks' | 'fallback' | null>(null);
  const traceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const traceImgRef = useRef<HTMLImageElement | null>(null);
  const traceSvgRef = useRef<SVGSVGElement | null>(null);
  const lastLiveLandmarksRef = useRef<HandLandmarkPoint[] | undefined>(undefined);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const liveScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlaySvgRef = useRef<SVGSVGElement | null>(null);

  const storeHandScan = (res: PalmCvScanResult): boolean => {
    if (!res.quality.isUsable) {
      setScanResult(null);
      setAutoScanBackup(null);
      setScanError(
        isHi
          ? (res.quality.warningHi ?? 'हथेली स्पष्ट नहीं मिली। कृपया खुली हथेली फ्रेम के अंदर रखकर दोबारा स्कैन करें।')
          : (res.quality.warningEn ?? 'No clear open palm detected. Align your palm inside the frame in bright light and retry.'),
      );
      return false;
    }
    setScanError(null);
    setScanResult(res);
    setAutoScanBackup(res);
    setEditOverlay(false);
    setAnswers(res.answers);
    setHandColor(res.autoDetected.handColor);
    setCheiroHandType(res.autoDetected.cheiroHandType);
    setPalmConsistency(res.autoDetected.palmConsistency);
    setThumbType(res.autoDetected.thumbType);
    setFingerRatio(res.autoDetected.fingerRatio);
    setFingerKnots(res.autoDetected.fingerKnots);
    setHeadLineOrigin(res.autoDetected.headLineOrigin);
    setChildrenLines(res.autoDetected.childrenLines);
    setSelectedFormations(res.autoDetected.minorFormations);
    setSelectedSigns(res.autoDetected.signs);
    if (res.activeHand === 'right') setRightScan(res);
    else setLeftScan(res);
    return true;
  };

  const commitEditedScan = (next: PalmCvScanResult) => {
    const reclassified = reclassifyFromEditedGeometry(next, next.lines, next.mounts);
    setScanResult(reclassified);
    setAnswers(reclassified.answers);
    setHeadLineOrigin(reclassified.autoDetected.headLineOrigin);
    if (reclassified.activeHand === 'right') setRightScan(reclassified);
    else setLeftScan(reclassified);
  };

  const getNormalizedSvgPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = overlaySvgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width)),
      y: Math.max(0.02, Math.min(0.98, (clientY - rect.top) / rect.height)),
    };
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragTarget || !scanResult) return;
    const pt = getNormalizedSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (dragTarget.kind === 'mount') {
      const nextMounts = scanResult.mounts.map((m) =>
        m.id === dragTarget.mountId ? { ...m, x: pt.x, y: pt.y } : m
      );
      setScanResult({ ...scanResult, mounts: nextMounts });
    } else {
      const nextLines = scanResult.lines.map((ln) => {
        if (ln.id !== dragTarget.lineId) return ln;
        const pts = ln.points.map((p, idx) => (idx === dragTarget.pointIdx ? pt : p));
        return { ...ln, points: pts, strength: ln.strength === 'Not Clearly Visible' ? 'Moderate' as const : ln.strength, featureStatus: 'observed' as const };
      });
      setScanResult({ ...scanResult, lines: nextLines });
    }
  };

  const handleOverlayPointerUp = () => {
    if (!dragTarget || !scanResult) {
      setDragTarget(null);
      return;
    }
    setDragTarget(null);
    commitEditedScan(scanResult);
  };

  const toggleEditOverlay = () => {
    if (!scanResult) return;
    if (!editOverlay) {
      // Simplify traced curves to clean draggable control points (up to 5 per line)
      const simplifiedLines = scanResult.lines.map((ln) => ({
        ...ln,
        points: ln.points.length > 5 ? simplifyLineControlPoints(ln.points, 5) : ln.points,
      }));
      setScanResult({ ...scanResult, lines: simplifiedLines });
      setShowOverlay(true);
      setEditOverlay(true);
    } else {
      setEditOverlay(false);
    }
  };

  const addMissingLineForDrag = (lineId: DetectedPalmLine['id']) => {
    if (!scanResult) return;
    const pts = getEditableDefaultLinePoints(lineId, scanResult.activeHand);
    const nextLines = scanResult.lines.map((ln) =>
      ln.id === lineId
        ? { ...ln, points: pts, strength: 'Moderate' as const, featureStatus: 'observed' as const, confidence: Math.max(ln.confidence, 60) }
        : ln
    );
    commitEditedScan({ ...scanResult, lines: nextLines });
    setHighlightedLineId(lineId);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setLiveReadiness(null);
  };

  useEffect(() => {
    if (!cameraOpen) return;
    if (!liveScratchCanvasRef.current) {
      liveScratchCanvasRef.current = document.createElement('canvas');
    }
    // Kick off lazy 21-point MediaPipe HandLandmarker download in the background
    void ensureHandLandmarker();

    const id = window.setInterval(() => {
      const video = videoRef.current;
      const scratch = liveScratchCanvasRef.current;
      if (!video || !scratch || !video.videoWidth || !video.videoHeight) return;

      if (getHandModelStatus() === 'ready') {
        try {
          const sq = buildSquarePalmCanvas(video);
          const detected = detectHandSync(sq);
          lastLiveLandmarksRef.current = detected?.landmarks;
          const ev = evaluateOpenPalmFromLandmarks(detected);
          setLiveReadiness({
            isReady: ev.isReady,
            skinCoveragePct: 0,
            brightness: 0,
            contrast: 0,
            blurScore: 0,
            creasePct: 0,
            reasonEn: ev.reasonEn,
            reasonHi: ev.reasonHi,
          });
          return;
        } catch {
          // Fall back gracefully to pixel readiness checker
        }
      }
      lastLiveLandmarksRef.current = undefined;
      const r = analyzeLivePalmReadiness(video, scratch);
      setLiveReadiness({
        ...r,
        reasonEn:
          getHandModelStatus() === 'loading'
            ? `${r.reasonEn} (Loading 21-pt AI...)`
            : r.reasonEn,
        reasonHi:
          getHandModelStatus() === 'loading'
            ? `${r.reasonHi} (21-पॉइंट लोड हो रहा है...)`
            : r.reasonHi,
      });
    }, 240);
    return () => window.clearInterval(id);
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const startLiveCamera = async () => {
    setScanError(null);
    if (!selectedHand) {
      setScanError(
        isHi
          ? 'कृपया पहले दायां (Right) या बायां (Left) हाथ चुनें। (दोबारा टैप करके unselect भी कर सकते हैं।)'
          : 'Please tap Right Hand or Left Hand first (tap again to unselect).',
      );
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setScanError(isHi ? 'इस ब्राउज़र में लाइव कैमरा उपलब्ध नहीं है। कृपया फोटो अपलोड का उपयोग करें।' : 'Live camera API unavailable here. Please use Upload Palm Photo.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setScanError(isHi ? 'कैमरा अनुमति नहीं मिली या कैमरा व्यस्त है। कृपया फोटो अपलोड चुनें।' : 'Camera permission denied or unavailable. Please use Upload Palm Photo.');
    }
  };

  const captureFromCamera = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      setUploadedImg(null);
      setAnalyzingPhoto(true);
      setScanError(null);
      const sqCanvas = buildSquarePalmCanvas(video);
      const dataUrl = sqCanvas.toDataURL('image/jpeg', 0.88);
      const handHint: 'left' | 'right' | 'auto' = selectedHand ?? 'auto';

      // 1. Try Online AI Vision first (reads actual thin palm lines & auto-detects Left/Right)
      const online = await analyzePalmOnline(dataUrl, handHint);
      if (online.ok) {
        setSelectedHand(online.detectedHand);
        setScanSource('online_ai');
        if (storeHandScan(online.scan)) {
          stopCamera();
        }
        return;
      }

      // 2. Graceful offline fallback using MediaPipe 21-pt landmarks + local CV
      let lms = lastLiveLandmarksRef.current;
      if (!lms || lms.length < 21) {
        const det = await detectHandOnSquareCanvas(sqCanvas);
        lms = det?.landmarks;
      }
      const fallbackHand = selectedHand ?? answers.activeHand;
      const res = scanPalmImageOffline(video, fallbackHand, undefined, lms);
      setScanSource(res.usedLandmarks ? 'landmarks' : 'fallback');
      if (storeHandScan(res)) {
        if (online.code === 'MISSING_API_KEY') {
          setScanError(
            isHi
              ? 'ऑनलाइन AI के लिए Vercel में GEMINI_API_KEY अभी सेट नहीं है — ऑफलाइन स्कैन चलाया गया।'
              : 'Online AI Vision key (GEMINI_API_KEY) is not set on Vercel yet — used offline scan.',
          );
        } else {
          setScanError(
            isHi
              ? `ऑनलाइन स्कैन उपलब्ध नहीं (${online.error}) — ऑफलाइन स्कैन चलाया गया।`
              : `Online scan unavailable (${online.error}) — used offline scan.`,
          );
        }
        stopCamera();
      }
    } catch {
      setScanError(isHi ? 'कैमरा फ्रेम स्कैन करने में त्रुटि हुई।' : 'Could not analyze camera frame.');
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        void (async () => {
          try {
            setAnalyzingPhoto(true);
            const resetTf: PalmTransformOptions = { zoom: 1, rotateDeg: 0, offsetX: 0, offsetY: 0 };
            setUploadedImg(img);
            setPhotoTransform(resetTf);
            const sqCanvas = buildSquarePalmCanvas(img, resetTf);
            const dataUrl = sqCanvas.toDataURL('image/jpeg', 0.88);
            const handHint: 'left' | 'right' | 'auto' = selectedHand ?? 'auto';

            // 1. Try Online AI Vision first
            const online = await analyzePalmOnline(dataUrl, handHint);
            if (online.ok) {
              setSelectedHand(online.detectedHand);
              setScanSource('online_ai');
              storeHandScan(online.scan);
              return;
            }

            // 2. Fallback to MediaPipe 21-pt + local CV
            const det = await detectHandOnSquareCanvas(sqCanvas);
            const fallbackHand = selectedHand ?? answers.activeHand;
            const res = scanPalmImageOffline(img, fallbackHand, resetTf, det?.landmarks);
            setScanSource(res.usedLandmarks ? 'landmarks' : 'fallback');
            storeHandScan(res);
            if (online.code === 'MISSING_API_KEY') {
              setScanError(
                isHi
                  ? 'ऑनलाइन AI के लिए Vercel में GEMINI_API_KEY अभी सेट नहीं है — ऑफलाइन स्कैन चलाया गया।'
                  : 'Online AI Vision key (GEMINI_API_KEY) is not set on Vercel yet — used offline scan.',
              );
            } else {
              setScanError(
                isHi
                  ? `ऑनलाइन स्कैन उपलब्ध नहीं (${online.error}) — ऑफलाइन स्कैन चलाया गया।`
                  : `Online scan unavailable (${online.error}) — used offline scan.`,
              );
            }
          } catch {
            setScanError(isHi ? 'फोटो स्कैन करने में त्रुटि हुई।' : 'Failed to process palm image.');
          } finally {
            setAnalyzingPhoto(false);
          }
        })();
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Load clean palm image into HTML5 canvas editor ref whenever opened
  useEffect(() => {
    if (!traceEditorOpen || !scanResult) return;
    const img = new Image();
    img.onload = () => {
      traceImgRef.current = img;
      const c = traceCanvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const size = c.width;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
    };
    img.src = scanResult.cleanDataUrl;
  }, [traceEditorOpen, scanResult?.cleanDataUrl]);

  // Repaint smooth HTML5 Canvas Trace/Mount editor on every state change
  useEffect(() => {
    if (!traceEditorOpen || !scanResult) return;
    const c = traceCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const size = c.width;
    ctx.clearRect(0, 0, size, size);
    if (traceImgRef.current) {
      ctx.drawImage(traceImgRef.current, 0, 0, size, size);
    }

    // Draw Mounts
    for (const m of scanResult.mounts) {
      const isAct = traceMode === 'mount' && activeTraceMountId === m.id;
      ctx.save();
      ctx.globalAlpha = traceMode === 'mount' ? (isAct ? 1 : 0.78) : 0.35;
      ctx.beginPath();
      ctx.arc(m.x * size, m.y * size, isAct ? size * 0.056 : size * 0.038, 0, Math.PI * 2);
      ctx.fillStyle = isAct ? 'rgba(245, 158, 11, 0.5)' : 'rgba(15, 23, 42, 0.42)';
      ctx.fill();
      ctx.lineWidth = isAct ? 4 : 2;
      ctx.strokeStyle = isAct ? '#fde047' : '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(size * 0.03)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isHi ? m.planetHi.slice(0, 2) : m.planetEn.slice(0, 2), m.x * size, m.y * size);
      ctx.restore();
    }

    // Draw Saved Lines
    for (const ln of scanResult.lines) {
      if (ln.points.length < 2) continue;
      const isAct = traceMode === 'line' && activeTraceLineId === ln.id;
      ctx.save();
      ctx.globalAlpha = traceMode === 'line' ? (isAct ? 1 : 0.45) : 0.35;
      ctx.beginPath();
      ctx.moveTo(ln.points[0].x * size, ln.points[0].y * size);
      for (let i = 1; i < ln.points.length; i++) {
        ctx.lineTo(ln.points[i].x * size, ln.points[i].y * size);
      }
      ctx.strokeStyle = ln.color;
      ctx.lineWidth = isAct ? 8 : 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Draw Live Finger Stroke
    if (isDrawingStroke && liveStrokePts.length >= 2) {
      const strokeColor = scanResult.lines.find((l) => l.id === activeTraceLineId)?.color ?? '#22c55e';
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(liveStrokePts[0].x * size, liveStrokePts[0].y * size);
      for (let i = 1; i < liveStrokePts.length; i++) {
        ctx.lineTo(liveStrokePts[i].x * size, liveStrokePts[i].y * size);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }, [traceEditorOpen, scanResult, traceMode, activeTraceLineId, activeTraceMountId, isDrawingStroke, liveStrokePts, isHi]);

  const getCanvasNormPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const c = traceCanvasRef.current;
    if (!c) return null;
    const rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width)),
      y: Math.max(0.02, Math.min(0.98, (clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasStart = (clientX: number, clientY: number) => {
    if (!scanResult) return;
    const pt = getCanvasNormPoint(clientX, clientY);
    if (!pt) return;
    if (traceMode === 'mount') {
      const nextMounts = scanResult.mounts.map((m) =>
        m.id === activeTraceMountId ? { ...m, x: pt.x, y: pt.y } : m
      );
      commitEditedScan({ ...scanResult, mounts: nextMounts });
      return;
    }
    setIsDrawingStroke(true);
    setLiveStrokePts([pt]);
  };

  const handleCanvasMove = (clientX: number, clientY: number) => {
    if (!isDrawingStroke || traceMode !== 'line') return;
    const pt = getCanvasNormPoint(clientX, clientY);
    if (!pt) return;
    setLiveStrokePts((prev) => {
      const last = prev[prev.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.01) return prev;
      return [...prev, pt];
    });
  };

  const handleCanvasEnd = () => {
    if (!isDrawingStroke || !scanResult) {
      setIsDrawingStroke(false);
      setLiveStrokePts([]);
      return;
    }
    setIsDrawingStroke(false);
    if (liveStrokePts.length >= 2) {
      const smoothed = smoothResampleStroke(liveStrokePts, 10);
      const nextLines = scanResult.lines.map((ln) =>
        ln.id === activeTraceLineId
          ? {
              ...ln,
              points: smoothed,
              strength: 'Moderate' as const,
              featureStatus: 'observed' as const,
              confidence: 100,
            }
          : ln
      );
      commitEditedScan({ ...scanResult, lines: nextLines });
      setHighlightedLineId(activeTraceLineId);
    }
    setLiveStrokePts([]);
  };

  const getTraceSvgPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = traceSvgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width)),
      y: Math.max(0.02, Math.min(0.98, (clientY - rect.top) / rect.height)),
    };
  };

  const smoothResampleStroke = (pts: Array<{ x: number; y: number }>, target = 10) => {
    if (pts.length <= 2) return pts;
    const out: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < target; i++) {
      const idx = Math.round((i / (target - 1)) * (pts.length - 1));
      out.push(pts[idx]);
    }
    return out.map((p, i) => {
      if (i === 0 || i === out.length - 1) return p;
      return {
        x: (out[i - 1].x + p.x + out[i + 1].x) / 3,
        y: (out[i - 1].y + p.y + out[i + 1].y) / 3,
      };
    });
  };

  const handleTracePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!scanResult) return;
    const pt = getTraceSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (traceMode === 'mount') {
      const nextMounts = scanResult.mounts.map((m) =>
        m.id === activeTraceMountId ? { ...m, x: pt.x, y: pt.y } : m
      );
      commitEditedScan({ ...scanResult, mounts: nextMounts });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawingStroke(true);
    setLiveStrokePts([pt]);
  };

  const handleTracePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawingStroke || traceMode !== 'line') return;
    const pt = getTraceSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    setLiveStrokePts((prev) => {
      const last = prev[prev.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.012) return prev;
      return [...prev, pt];
    });
  };

  const handleTracePointerUp = () => {
    if (!isDrawingStroke || !scanResult) {
      setIsDrawingStroke(false);
      setLiveStrokePts([]);
      return;
    }
    setIsDrawingStroke(false);
    if (liveStrokePts.length >= 2) {
      const smoothed = smoothResampleStroke(liveStrokePts, 10);
      const nextLines = scanResult.lines.map((ln) =>
        ln.id === activeTraceLineId
          ? {
              ...ln,
              points: smoothed,
              strength: 'Moderate' as const,
              featureStatus: 'observed' as const,
              confidence: 100,
            }
          : ln
      );
      commitEditedScan({ ...scanResult, lines: nextLines });
      setHighlightedLineId(activeTraceLineId);
    }
    setLiveStrokePts([]);
  };

  const clearTraceLine = (lineId: DetectedPalmLine['id']) => {
    if (!scanResult) return;
    const nextLines = scanResult.lines.map((ln) =>
      ln.id === lineId
        ? { ...ln, points: [], strength: 'Not Clearly Visible' as const, featureStatus: 'unavailable' as const, confidence: 0 }
        : ln
    );
    commitEditedScan({ ...scanResult, lines: nextLines });
  };

  const applyTransformAndRescan = (nextTf: PalmTransformOptions) => {
    setPhotoTransform(nextTf);
    if (!uploadedImg) return;
    try {
      const res = scanPalmImageOffline(uploadedImg, answers.activeHand, nextTf);
      storeHandScan(res);
    } catch {
      /* ignore transient canvas transform error */
    }
  };

  const toggleSign = (signId: SamudrikaSignId) => {
    setSelectedSigns((prev) =>
      prev.includes(signId) ? prev.filter((s) => s !== signId) : [...prev, signId]
    );
  };

  const toggleFormation = (fId: MinorFormationId) => {
    setSelectedFormations((prev) =>
      prev.includes(fId) ? prev.filter((f) => f !== fId) : [...prev, fId]
    );
  };

  // Computed report + Dual-Hand + Kundali Sync
  const report: ExtendedSamudrikaReport = useMemo(() => {
    return computeComprehensiveSamudrikaReading(answers, {
      signs: selectedSigns,
      thumbType,
      fingerRatio,
      cheiroHandType,
      palmConsistency,
      nailType,
      minorFormations: selectedFormations,
      handColor,
      fingerKnots,
      headLineOrigin,
      childrenLines,
      moneyTriangleDetected: scanResult?.moneyTriangleDetected,
      manibandhaCount: scanResult?.manibandhaCount,
    });
  }, [
    answers,
    selectedSigns,
    thumbType,
    fingerRatio,
    cheiroHandType,
    palmConsistency,
    nailType,
    selectedFormations,
    handColor,
    fingerKnots,
    headLineOrigin,
    childrenLines,
    scanResult,
  ]);

  const kundaliSync = useMemo(() => {
    if (!scanResult) return null;
    return computeKundaliPalmistrySync(scanResult.mounts, chart);
  }, [scanResult, chart]);

  const dualHandReport = useMemo(() => {
    if (!leftScan || !rightScan) return null;
    return computeDualHandComparison(leftScan.lines, rightScan.lines);
  }, [leftScan, rightScan]);

  const minorLinesReport = useMemo(() => {
    if (!scanResult) return null;
    return computeMinorLinesSummary({
      moneyTriangleDetected: scanResult.moneyTriangleDetected,
      manibandhaCount: scanResult.manibandhaCount,
    });
  }, [scanResult]);

  const mountsDeep = useMemo(() => {
    return analyzeAllNineMounts(scanResult?.mounts);
  }, [scanResult]);

  const linesDeep = useMemo(() => {
    const strengths: Record<string, string> = {};
    if (scanResult) {
      for (const ln of scanResult.lines) strengths[ln.id] = ln.strength;
    }
    return analyzeAllPalmLinesDeep(
      answers,
      headLineOrigin,
      scanResult?.moneyTriangleDetected ?? false,
      scanResult?.manibandhaCount ?? 3,
      scanResult ? strengths : undefined,
    );
  }, [answers, headLineOrigin, scanResult]);

  const mountSignMatrix = useMemo(() => {
    return analyzeMountSignMatrix(scanResult?.mounts, selectedSigns, selectedFormations);
  }, [scanResult, selectedSigns, selectedFormations]);

  const hastRekhayanSynthesis = useMemo(() => {
    return analyzeHastRekhayanYogasAndCautions({
      answers,
      mounts: scanResult?.mounts,
      signs: selectedSigns,
      formations: selectedFormations,
      fingerKnots,
      manibandhaCount: scanResult?.manibandhaCount ?? 3,
      moneyTriangleDetected: scanResult?.moneyTriangleDetected ?? false,
    });
  }, [answers, scanResult, selectedSigns, selectedFormations, fingerKnots]);

  const vedicKaraLakkhana = useMemo(() => {
    return [
      ...analyzeVedicSamudrikaAndKaraLakkhana({
        fingertipChakras,
        fingerGap,
        lineDensity,
        lalaatRekha,
        signs: selectedSigns,
        formations: selectedFormations,
      }),
      ...analyzeGhanshyamDasSamudrika({
        answers,
        sixFingers,
        prakriti: samudrikaPrakriti,
        voiceGait,
        padatala,
        signs: selectedSigns,
      }),
    ];
  }, [fingertipChakras, fingerGap, lineDensity, lalaatRekha, selectedSigns, selectedFormations, answers, sixFingers, samudrikaPrakriti, voiceGait, padatala]);

  const kundaliLifeCheckers = useMemo(() => {
    return analyzeKundaliPalmLifeCheckers({
      chart,
      answers,
      mounts: scanResult?.mounts,
      signs: selectedSigns,
      fingerRatio,
      moneyTriangleDetected: scanResult?.moneyTriangleDetected ?? false,
      fingertipChakras,
      childrenLines,
      formations: selectedFormations,
    });
  }, [chart, answers, scanResult, selectedSigns, fingerRatio, fingertipChakras, childrenLines, selectedFormations]);

  const handleUpdate = <K extends keyof PalmistryAnswers>(key: K, val: PalmistryAnswers[K]) => {
    setHasWizardInput(true);
    setAnswers((prev) => ({ ...prev, [key]: val }));
  };

  const handlePrint = () => {
    void triggerAppPrint(`AV Astro Vibe - Palmistry (${chart.input.name})`);
  };

  const handleReset = () => {
    setSelectedHand(null);
    setHasWizardInput(false);
    setAnswers(DEFAULT_PALMISTRY_ANSWERS);
    setSelectedSigns([]);
    setThumbType('firm_balanced');
    setFingerRatio('balanced');
    setCheiroHandType('auto');
    setPalmConsistency('elastic_firm');
    setNailType('smooth_pink');
    setHandColor('pink');
    setFingerKnots('smooth');
    setFingertipChakras([]);
    setFingerGap('moderate_gap');
    setLineDensity('balanced_clear');
    setLalaatRekha('not_checked');
    setSixFingers('standard_five');
    setSamudrikaPrakriti('auto_from_palm');
    setVoiceGait('not_checked');
    setPadatala('not_checked');
    setHeadLineOrigin('joined_life');
    setChildrenLines('two');
    setSelectedFormations([]);
    setScanResult(null);
    setRightScan(null);
    setLeftScan(null);
    setUploadedImg(null);
    setHighlightedLineId(null);
    setScanError(null);
  };

  return (
    <div className="oj-page-container">
      {/* Breadcrumb */}
      <nav className="oj-breadcrumbs no-print" aria-label="Breadcrumb">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            if (onNavigate) onNavigate('home');
          }}
        >
          {isHi ? 'होम' : 'Home'}
        </a>
        <span className="oj-bc-sep">/</span>
        <span className="oj-bc-current">
          {isHi ? 'इंटरैक्टिव सामुद्रिक हस्तरेखा प्रश्नावली' : 'Interactive Samudrika Palmistry'}
        </span>
      </nav>

      {/* Classical Golden Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fde68a 100%)',
          border: '2px solid #d97706',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 6px 18px rgba(180, 83, 9, 0.12)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#d97706',
                color: '#ffffff',
                padding: '3px 10px',
                borderRadius: '14px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                marginBottom: '8px',
              }}
            >
              <Compass size={13} />
              <span>{isHi ? 'सामुद्रिक शास्त्र एवं हस्तरेखा विज्ञान' : 'Samudrika Shastra & Cheiromancy'}</span>
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: '24px',
                fontWeight: 900,
                color: '#78350f',
                fontFamily: 'serif',
                letterSpacing: '0.3px',
              }}
            >
              {isHi ? 'हस्तरेखा दर्पण: पूछ-पूछ कर सम्पूर्ण फलकथन' : 'YOUR PALM REVEALS YOU'}
            </h1>
            <p
              style={{
                margin: '8px 0 0 0',
                fontSize: '13px',
                color: '#92400e',
                lineHeight: 1.6,
                maxWidth: '850px',
              }}
            >
              {isHi
                ? `जातक: ${nativeName} | बायां हाथ आपका जन्मजात प्रारब्ध व संचित संस्कार दर्शाता है, जबकि दायां हाथ वर्तमान पुरुषार्थ व कर्म फल। नीचे दिए गए हथेली चित्रों को देखकर अपनी रेखाओं का चयन करें और जानिए अपना सम्पूर्ण भविष्य।`
                : `Native: ${nativeName} | Your left hand reveals the potential you are born with and your right hand reveals what you have done with it. Select the visual hand illustrations matching your palm lines to uncover authentic Samudrika Shastra life predictions.`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} className="no-print">
            <button
              type="button"
              onClick={handlePrint}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid #d97706',
                color: '#78350f',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Printer size={14} />
              <span>{isHi ? 'प्रिंट रिपोर्ट' : 'Print Reading'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} />
              <span>{isHi ? 'रीसेट' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode Tabs: Offline Camera Scanner vs Manual Samudrika Wizard */}
      <div className="no-print" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={() => setPalmMode('scanner')}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: palmMode === 'scanner' ? '2px solid #b45309' : '1px solid var(--border)',
            background: palmMode === 'scanner' ? '#fef3c7' : 'var(--bg-card)',
            color: palmMode === 'scanner' ? '#78350f' : 'var(--text)',
            fontWeight: 800,
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
          }}
        >
          <Camera size={16} />
          <span>{isHi ? 'कैमरा / फोटो हस्त स्कैनर (100% निःशुल्क व ऑफलाइन)' : 'Camera / Photo Palm Scanner (100% Free & Offline)'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setPalmMode('wizard');
          }}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: palmMode === 'wizard' ? '2px solid #b45309' : '1px solid var(--border)',
            background: palmMode === 'wizard' ? '#fef3c7' : 'var(--bg-card)',
            color: palmMode === 'wizard' ? '#78350f' : 'var(--text)',
            fontWeight: 800,
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
          }}
        >
          <BookOpen size={16} />
          <span>{isHi ? 'मैनुअल सामुद्रिक प्रश्नावली (9 चरण)' : 'Manual Samudrika Wizard (9 Steps)'}</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* OFFLINE CAMERA / PHOTO CV PALM SCANNER                   */}
      {/* ======================================================== */}
      {palmMode === 'scanner' && (
        <div className="space-y-6 no-print mb-8">
          <section
            style={{
              background: 'var(--bg-card)',
              border: '2px solid #f59e0b',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 4px 14px rgba(180, 83, 9, 0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#78350f' }}>
                  {isHi ? 'ऑनलाइन AI + ऑफलाइन हथेली स्कैनर' : 'Online AI Vision + Offline Palm Scanner'}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isHi
                    ? 'अच्छी रोशनी में खुली हथेली की फोटो लें या अपलोड करें। ऑनलाइन AI आपकी असली रेखाएँ व 9 पर्वत पहचानकर फलादेश देगा।'
                    : 'Capture or upload a well-lit open palm photo. Online AI Vision inspects real lines, 9 mounts & auto-detects Left/Right hand (with offline fallback).'}
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '100%', maxWidth: '420px' }}>
                <button
                  type="button"
                  aria-pressed={selectedHand === 'left'}
                  onClick={() => {
                    setScanError(null);
                    setSelectedHand('left');
                    setAnswers((prev) => ({ ...prev, activeHand: 'left' }));
                    setScanResult(leftScan ?? null);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '12px 10px',
                    borderRadius: '12px',
                    border: selectedHand === 'left' ? '3px solid #16a34a' : '2px solid #cbd5e1',
                    background: selectedHand === 'left' ? '#dcfce7' : '#ffffff',
                    color: selectedHand === 'left' ? '#14532d' : '#334155',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    boxShadow: selectedHand === 'left' ? '0 4px 12px rgba(22, 163, 74, 0.25)' : 'none',
                  }}
                >
                  <span>{isHi ? '👈 बायां हाथ (Left)' : '👈 Left Hand'}</span>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: selectedHand === 'left' ? '#16a34a' : '#f1f5f9', color: selectedHand === 'left' ? '#ffffff' : '#64748b' }}>
                    {selectedHand === 'left' ? (isHi ? '✓ चुना गया' : '✓ SELECTED') : (leftScan ? (isHi ? 'स्कैन मौजूद' : 'Scanned') : (isHi ? 'चुनने के लिए टैप' : 'Tap to select'))}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={selectedHand === 'right'}
                  onClick={() => {
                    setScanError(null);
                    setSelectedHand('right');
                    setAnswers((prev) => ({ ...prev, activeHand: 'right' }));
                    setScanResult(rightScan ?? null);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '12px 10px',
                    borderRadius: '12px',
                    border: selectedHand === 'right' ? '3px solid #16a34a' : '2px solid #cbd5e1',
                    background: selectedHand === 'right' ? '#dcfce7' : '#ffffff',
                    color: selectedHand === 'right' ? '#14532d' : '#334155',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    boxShadow: selectedHand === 'right' ? '0 4px 12px rgba(22, 163, 74, 0.25)' : 'none',
                  }}
                >
                  <span>{isHi ? '👉 दायां हाथ (Right)' : '👉 Right Hand'}</span>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: selectedHand === 'right' ? '#16a34a' : '#f1f5f9', color: selectedHand === 'right' ? '#ffffff' : '#64748b' }}>
                    {selectedHand === 'right' ? (isHi ? '✓ चुना गया' : '✓ SELECTED') : (rightScan ? (isHi ? 'स्कैन मौजूद' : 'Scanned') : (isHi ? 'चुनने के लिए टैप' : 'Tap to select'))}
                  </span>
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={cameraOpen ? captureFromCamera : startLiveCamera}
                style={{
                  background: '#b45309',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                }}
              >
                <Video size={15} />
                <span>
                  {cameraOpen
                    ? (isHi ? 'फोटो कैप्चर व स्कैन करें' : 'Capture & Scan Palm')
                    : (isHi ? 'लाइव कैमरा खोलें' : 'Open Live Camera')}
                </span>
              </button>
              {cameraOpen && (
                <button
                  type="button"
                  onClick={stopCamera}
                  style={{
                    background: '#fee2e2',
                    color: '#991b1b',
                    border: '1px solid #fca5a5',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <X size={15} />
                  <span>{isHi ? 'कैमरा बंद करें' : 'Close Camera'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!selectedHand) {
                    setScanError(
                      isHi
                        ? 'कृपया पहले दायां (Right) या बायां (Left) हाथ चुनें। (दोबारा टैप करके unselect भी कर सकते हैं।)'
                        : 'Please tap Right Hand or Left Hand first (tap again to unselect).',
                    );
                    return;
                  }
                  fileInputRef.current?.click();
                }}
                style={{
                  background: '#fffbeb',
                  color: '#78350f',
                  border: '1.5px solid #d97706',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                }}
              >
                <Upload size={15} />
                <span>{isHi ? 'हथेली की फोटो अपलोड करें' : 'Upload / Take Palm Photo'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
            </div>

            {scanError && (
              <div style={{ padding: '10px 12px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', fontSize: '12px', marginBottom: '12px' }}>
                {scanError}
              </div>
            )}

            {cameraOpen && (
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 9999,
                  background: '#000',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />

                {/* Clean Full-Screen Red/Green Palm Readiness Outline — NO fake hand or fake lines */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '84px 18px 140px 18px',
                    borderRadius: '24px',
                    border: `4px solid ${liveReadiness?.isReady ? '#22c55e' : '#ef4444'}`,
                    boxShadow: liveReadiness?.isReady
                      ? '0 0 28px rgba(34, 197, 94, 0.55), inset 0 0 0 1px rgba(34, 197, 94, 0.4)'
                      : '0 0 24px rgba(239, 68, 68, 0.45), inset 0 0 0 1px rgba(239, 68, 68, 0.35)',
                    pointerEvents: 'none',
                    transition: 'border-color 180ms ease, box-shadow 180ms ease',
                  }}
                />

                {/* Top Camera Controls */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '18px 16px 12px',
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 100%)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedHand('right');
                        setAnswers((prev) => ({ ...prev, activeHand: 'right' }));
                      }}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: '1.5px solid rgba(255,255,255,0.65)',
                        background: (selectedHand ?? answers.activeHand) === 'right' ? '#d97706' : 'rgba(0,0,0,0.45)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {isHi ? 'दायां' : 'Right'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedHand('left');
                        setAnswers((prev) => ({ ...prev, activeHand: 'left' }));
                      }}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: '1.5px solid rgba(255,255,255,0.65)',
                        background: (selectedHand ?? answers.activeHand) === 'left' ? '#d97706' : 'rgba(0,0,0,0.45)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {isHi ? 'बायां' : 'Left'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={stopCamera}
                    aria-label={isHi ? 'कैमरा बंद करें' : 'Close camera'}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '999px',
                      border: '1.5px solid rgba(255,255,255,0.6)',
                      background: 'rgba(0,0,0,0.55)',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Bottom Status + Shutter Bar */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    marginTop: 'auto',
                    padding: '14px 16px 28px',
                    background: 'linear-gradient(0deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      background: liveReadiness?.isReady ? 'rgba(22, 163, 74, 0.92)' : 'rgba(220, 38, 38, 0.92)',
                      color: '#fff',
                      fontSize: '13px',
                      fontWeight: 800,
                      letterSpacing: '0.2px',
                      textAlign: 'center',
                      maxWidth: '92vw',
                    }}
                  >
                    {isHi
                      ? (liveReadiness?.reasonHi ?? 'अपनी खुली हथेली फ्रेम के अंदर रखें')
                      : (liveReadiness?.reasonEn ?? 'Place your open palm inside the frame')}
                  </div>

                  {scanError && (
                    <div
                      style={{
                        padding: '5px 12px',
                        borderRadius: '8px',
                        background: 'rgba(127, 29, 29, 0.9)',
                        color: '#fecaca',
                        fontSize: '11px',
                        textAlign: 'center',
                        maxWidth: '90vw',
                      }}
                    >
                      {scanError}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={analyzingPhoto}
                    onClick={() => { void captureFromCamera(); }}
                    aria-label={isHi ? 'फोटो कैप्चर करें' : 'Capture palm photo'}
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '999px',
                      border: `4px solid ${liveReadiness?.isReady ? '#22c55e' : '#ffffff'}`,
                      background: liveReadiness?.isReady ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255,255,255,0.2)',
                      padding: '5px',
                      cursor: analyzingPhoto ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: analyzingPhoto ? 0.65 : 1,
                    }}
                  >
                    <span
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '999px',
                        background: liveReadiness?.isReady ? '#22c55e' : '#ffffff',
                        display: 'block',
                      }}
                    />
                  </button>
                </div>
              </div>
            )}

            {analyzingPhoto && (
              <div style={{ padding: '10px 12px', borderRadius: '8px', background: '#eff6ff', border: '1px solid #60a5fa', color: '#1e40af', fontSize: '12px', fontWeight: 700, marginBottom: '12px' }}>
                {isHi ? 'ऑनलाइन AI हथेली विश्लेषण चल रहा है...' : 'Analyzing palm lines & mounts online...'}
              </div>
            )}

            {scanResult && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#78350f' }}>
                        {editOverlay
                          ? (isHi ? 'पर्वत/रेखा बिंदु को खींचें:' : 'Drag dots to adjust:')
                          : (isHi ? 'स्कैन की गई हथेली:' : 'Scanned Palm:')}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: '999px',
                          background: scanSource === 'online_ai' ? '#dbeafe' : scanResult.usedLandmarks ? '#dcfce7' : '#fef3c7',
                          color: scanSource === 'online_ai' ? '#1d4ed8' : scanResult.usedLandmarks ? '#166534' : '#92400e',
                          border: `1px solid ${scanSource === 'online_ai' ? '#93c5fd' : scanResult.usedLandmarks ? '#86efac' : '#fcd34d'}`,
                        }}
                      >
                        {scanSource === 'online_ai'
                          ? (isHi ? '✨ ऑनलाइन AI स्कैन' : '✨ Online AI Vision')
                          : scanResult.usedLandmarks
                            ? (isHi ? '✓ 21-पॉइंट लॉक्ड' : '✓ 21-pt Locked')
                            : (isHi ? 'ऑफलाइन कंटूर मोड' : 'Fallback Contour')}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowOverlay(true);
                          setTraceMode('line');
                          setTraceEditorOpen(true);
                        }}
                        style={{
                          padding: '5px 11px',
                          borderRadius: '6px',
                          border: '1.5px solid #15803d',
                          background: '#16a34a',
                          color: '#ffffff',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {isHi ? '✎ उंगली से रेखा बनाएँ' : '✎ Trace / Fix (Full Screen)'}
                      </button>
                      <button
                        type="button"
                        onClick={toggleEditOverlay}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: editOverlay ? '1.5px solid #15803d' : '1px solid #d97706',
                          background: editOverlay ? '#dcfce7' : '#ffffff',
                          color: editOverlay ? '#166534' : '#78350f',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {editOverlay
                          ? (isHi ? '✓ पूर्ण' : '✓ Done')
                          : (isHi ? 'डॉट ड्रैग' : 'Drag Dots')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowOverlay((v) => !v)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid #d97706',
                          background: showOverlay ? '#fef3c7' : '#ffffff',
                          color: '#78350f',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {showOverlay
                          ? (isHi ? 'मूल फोटो' : 'Original Photo')
                          : (isHi ? 'ओवरले दिखाएँ' : 'Show Overlay')}
                      </button>
                    </div>
                  </div>
                  <div style={{ position: 'relative', width: '100%', maxWidth: '340px', borderRadius: '10px', overflow: 'hidden', border: editOverlay ? '2px solid #16a34a' : '2px solid #d97706', touchAction: editOverlay ? 'none' : 'auto' }}>
                    <img
                      src={scanResult.cleanDataUrl}
                      alt="Scanned palm"
                      draggable={false}
                      style={{ width: '100%', display: 'block', userSelect: 'none' }}
                    />
                    {showOverlay && (
                    <svg
                      ref={overlaySvgRef}
                      viewBox="0 0 1 1"
                      preserveAspectRatio="none"
                      onPointerMove={handleOverlayPointerMove}
                      onPointerUp={handleOverlayPointerUp}
                      onPointerCancel={handleOverlayPointerUp}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        pointerEvents: editOverlay ? 'auto' : 'none',
                        touchAction: editOverlay ? 'none' : 'auto',
                        cursor: editOverlay ? 'grab' : 'default',
                      }}
                    >
                      {scanResult.mounts.map((m) => (
                        <g key={m.id}>
                          <circle
                            cx={m.x}
                            cy={m.y}
                            r={editOverlay ? 0.048 : 0.04}
                            fill={m.status === 'Prominent' ? 'rgba(245, 158, 11, 0.30)' : 'rgba(148, 163, 184, 0.18)'}
                            stroke={editOverlay ? '#16a34a' : m.status === 'Prominent' ? '#f59e0b' : 'rgba(255,255,255,0.55)'}
                            strokeWidth={editOverlay ? 0.006 : 0.004}
                            onPointerDown={(e) => {
                              if (!editOverlay) return;
                              e.stopPropagation();
                              overlaySvgRef.current?.setPointerCapture(e.pointerId);
                              setDragTarget({ kind: 'mount', mountId: m.id });
                            }}
                          />
                          {editOverlay && (
                            <text
                              x={m.x}
                              y={m.y + 0.012}
                              fontSize="0.028"
                              fontWeight="700"
                              textAnchor="middle"
                              fill="#ffffff"
                              style={{ pointerEvents: 'none', textShadow: '0 0 3px #000' }}
                            >
                              {isHi ? m.planetHi.slice(0, 2) : m.planetEn.slice(0, 2)}
                            </text>
                          )}
                        </g>
                      ))}
                      {scanResult.lines.map((ln) => {
                        if (ln.points.length < 2 || (!editOverlay && ln.strength === 'Not Clearly Visible')) return null;
                        const isHiLine = highlightedLineId === ln.id;
                        const dimmed = highlightedLineId !== null && !isHiLine;
                        const d = ln.points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(3)} ${pt.y.toFixed(3)}`).join(' ');
                        return (
                          <g key={ln.id}>
                            <path
                              d={d}
                              fill="none"
                              stroke={ln.color}
                              strokeWidth={isHiLine ? 0.018 : 0.01}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity={dimmed ? 0.3 : 0.95}
                              strokeDasharray={ln.strength === 'Faint / Broken' ? '0.015 0.012' : undefined}
                            />
                            {editOverlay && ln.points.map((pt, pIdx) => (
                              <circle
                                key={`${ln.id}-${pIdx}`}
                                cx={pt.x}
                                cy={pt.y}
                                r={0.022}
                                fill="#ffffff"
                                stroke={ln.color}
                                strokeWidth={0.007}
                                style={{ cursor: 'grab' }}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  overlaySvgRef.current?.setPointerCapture(e.pointerId);
                                  setHighlightedLineId(ln.id);
                                  setDragTarget({ kind: 'line', lineId: ln.id, pointIdx: pIdx });
                                }}
                              />
                            ))}
                          </g>
                        );
                      })}
                    </svg>
                    )}
                  </div>

                  {editOverlay && (
                    <div style={{ marginTop: '8px', maxWidth: '340px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        {scanResult.lines
                          .filter((ln) => ln.points.length < 2)
                          .map((ln) => (
                            <button
                              key={`add-${ln.id}`}
                              type="button"
                              onClick={() => addMissingLineForDrag(ln.id)}
                              style={{
                                padding: '3px 8px',
                                borderRadius: '999px',
                                border: `1px dashed ${ln.color}`,
                                background: '#fff',
                                color: ln.color,
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              + {isHi ? ln.labelHi : ln.labelEn}
                            </button>
                          ))}
                      </div>
                      {autoScanBackup && (
                        <button
                          type="button"
                          onClick={() => {
                            commitEditedScan(autoScanBackup);
                            setEditOverlay(false);
                          }}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#475569',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {isHi ? 'ऑटो स्कैन पर रीसेट करें' : 'Reset to Auto-Detect'}
                        </button>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px', maxWidth: '300px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setScanResult(null);
                        setHighlightedLineId(null);
                        void startLiveCamera();
                      }}
                      style={{
                        background: '#b45309',
                        color: '#ffffff',
                        border: 'none',
                        padding: '7px 12px',
                        borderRadius: '7px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <RotateCcw size={13} />
                      <span>{isHi ? 'दोबारा कैप्चर करें (Recapture)' : 'Recapture (Camera)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        background: '#fffbeb',
                        color: '#78350f',
                        border: '1px solid #d97706',
                        padding: '7px 12px',
                        borderRadius: '7px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <Upload size={13} />
                      <span>{isHi ? 'नई फोटो चुनें' : 'Retake Upload'}</span>
                    </button>
                  </div>

                  {uploadedImg && (
                    <div style={{ marginTop: '10px', padding: '10px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a', maxWidth: '300px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                        {isHi ? 'फोटो संरेखण (Zoom / Rotate):' : 'Photo Alignment (Zoom / Rotate):'}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px' }}>
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span>{isHi ? 'ज़ूम:' : 'Zoom:'} {(photoTransform.zoom ?? 1).toFixed(1)}x</span>
                          <input
                            type="range"
                            min={0.7}
                            max={2.0}
                            step={0.1}
                            value={photoTransform.zoom ?? 1}
                            onChange={(e) => applyTransformAndRescan({ ...photoTransform, zoom: Number(e.target.value) })}
                          />
                        </label>
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span>{isHi ? 'घुमाएँ:' : 'Rotate:'} {photoTransform.rotateDeg ?? 0}°</span>
                          <input
                            type="range"
                            min={-180}
                            max={180}
                            step={15}
                            value={photoTransform.rotateDeg ?? 0}
                            onChange={(e) => applyTransformAndRescan({ ...photoTransform, rotateDeg: Number(e.target.value) })}
                          />
                        </label>
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span>{isHi ? 'क्षैतिज खिसकाएँ:' : 'Pan X:'} {Math.round((photoTransform.offsetX ?? 0) * 100)}%</span>
                          <input
                            type="range"
                            min={-0.35}
                            max={0.35}
                            step={0.05}
                            value={photoTransform.offsetX ?? 0}
                            onChange={(e) => applyTransformAndRescan({ ...photoTransform, offsetX: Number(e.target.value) })}
                          />
                        </label>
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span>{isHi ? 'ऊर्ध्वाधर खिसकाएँ:' : 'Pan Y:'} {Math.round((photoTransform.offsetY ?? 0) * 100)}%</span>
                          <input
                            type="range"
                            min={-0.35}
                            max={0.35}
                            step={0.05}
                            value={photoTransform.offsetY ?? 0}
                            onChange={(e) => applyTransformAndRescan({ ...photoTransform, offsetY: Number(e.target.value) })}
                          />
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(photoTransform.mirrorHorizontal)}
                            onChange={(e) => applyTransformAndRescan({ ...photoTransform, mirrorHorizontal: e.target.checked })}
                          />
                          <span>{isHi ? 'सेल्फी / मिरर फ्लिप (Mirror Horizontal)' : 'Mirror Horizontal (Selfie / Flipped Photo)'}</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {isHi
                      ? `रोशनी: ${scanResult.quality.brightness}/255 · कंट्रास्ट: ${scanResult.quality.contrast}% · स्पष्टता: ${scanResult.quality.blurScore ?? 0}% · त्वचा क्षेत्र: ${scanResult.quality.skinCoveragePct}%`
                      : `Brightness: ${scanResult.quality.brightness}/255 · Contrast: ${scanResult.quality.contrast}% · Sharpness: ${scanResult.quality.blurScore ?? 0}% · Skin Area: ${scanResult.quality.skinCoveragePct}%`}
                  </div>
                  {scanResult.quality.warningEn && (
                    <div style={{ marginTop: '6px', padding: '8px', borderRadius: '6px', background: '#fffbeb', border: '1px solid #f59e0b', color: '#92400e', fontSize: '11.5px' }}>
                      ⚠ {isHi ? scanResult.quality.warningHi : scanResult.quality.warningEn}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f' }}>
                    {isHi ? 'पता चलीं प्रमुख व सूक्ष्म रेखाएँ (टैप कर हाईलाइट करें):' : 'Detected Major & Minor Lines (Tap to Highlight):'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {scanResult.lines.map((ln) => {
                      const active = highlightedLineId === ln.id;
                      return (
                        <button
                          key={ln.id}
                          type="button"
                          onClick={() => setHighlightedLineId(active ? null : ln.id)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: '8px',
                            border: active ? `2px solid ${ln.color}` : '1px solid #fde68a',
                            background: active ? '#fef3c7' : '#fffdf7',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ width: 10, height: 10, borderRadius: '50%', background: ln.color, display: 'inline-block' }} />
                              {isHi ? ln.labelHi : ln.labelEn}
                            </span>
                            <span style={{ fontSize: '10.5px', color: '#78350f' }}>{ln.confidence}%</span>
                          </div>
                          <div style={{ fontSize: '11px', color: '#92400e', marginTop: '2px' }}>
                            {isHi
                              ? ln.strength === 'Deep & Clear'
                                ? 'गहरी व स्पष्ट'
                                : ln.strength === 'Moderate'
                                  ? 'मध्यम स्पष्टता'
                                  : ln.strength === 'Faint / Broken'
                                    ? 'हल्की / खंडित'
                                    : 'फोटो में स्पष्ट नहीं (नीचे से चुनें)'
                              : ln.strength}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {minorLinesReport && (
                    <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#ecfdf5', border: '1px solid #6ee7b7', fontSize: '11.5px', color: '#065f46' }}>
                      <div><strong>{isHi ? minorLinesReport.moneyHi : minorLinesReport.moneyEn}</strong></div>
                      <div style={{ marginTop: '3px' }}>{isHi ? minorLinesReport.manibandhaHi : minorLinesReport.manibandhaEn}</div>
                    </div>
                  )}

                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f', marginTop: '10px' }}>
                    {isHi ? '9 सामुद्रिक पर्वत (ग्रह बल स्थिति):' : '9 Samudrika Mounts (Planetary Prominence):'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {scanResult.mounts.map((m) => (
                      <div key={m.id} style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #fde68a', background: m.status === 'Prominent' ? '#fef3c7' : '#ffffff', fontSize: '11px' }}>
                        <div style={{ fontWeight: 700, color: '#78350f' }}>{isHi ? m.labelHi : m.labelEn}</div>
                        <div style={{ color: '#92400e', fontSize: '10px' }}>
                          {isHi
                            ? m.status === 'Prominent'
                              ? 'उभरा हुआ (प्रबल)'
                              : m.status === 'Balanced'
                                ? 'संतुलित'
                                : 'दबा हुआ (सामान्य)'
                            : m.status}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Inline Manual Line Correction */}
                  <details style={{ marginTop: '10px', padding: '8px 10px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a' }}>
                    <summary style={{ fontSize: '12px', fontWeight: 800, color: '#78350f', cursor: 'pointer' }}>
                      {isHi ? '✏️ रेखाओं में मैन्युअल सुधार करें (Manual Line Correction)' : '✏️ Manual Line Correction (Adjust Major Lines)'}
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2" style={{ fontSize: '11.5px' }}>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{isHi ? 'जीवन रेखा' : 'Life Line'}</span>
                        <select value={answers.lifeLine} onChange={(e) => setAnswers((p) => ({ ...p, lifeLine: e.target.value as any }))} style={{ minHeight: 38, padding: '4px 6px', borderRadius: 6, border: '1px solid #fcd34d' }}>
                          <option value="deep_long">{isHi ? 'गहरी व लंबी' : 'Deep & Long'}</option>
                          <option value="forked_moon">{isHi ? 'चंद्र पर्वत की ओर द्विशाखित' : 'Forked to Moon'}</option>
                          <option value="chained_islands">{isHi ? 'जंजीरनुमा / द्वीप' : 'Chained / Islands'}</option>
                          <option value="short_faint">{isHi ? 'हल्की / छोटी' : 'Short / Faint'}</option>
                        </select>
                      </label>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{isHi ? 'मस्तिष्क रेखा' : 'Head Line'}</span>
                        <select value={answers.headLine} onChange={(e) => setAnswers((p) => ({ ...p, headLine: e.target.value as any }))} style={{ minHeight: 38, padding: '4px 6px', borderRadius: 6, border: '1px solid #fcd34d' }}>
                          <option value="straight_mars">{isHi ? 'सीधी (व्यावहारिक)' : 'Straight / Practical'}</option>
                          <option value="sloping_moon">{isHi ? 'चंद्र की ओर झुकी' : 'Sloping to Moon'}</option>
                          <option value="writers_fork">{isHi ? 'द्विशाखित (Writer Fork)' : 'Forked End'}</option>
                          <option value="short">{isHi ? 'छोटी / सीधी' : 'Short'}</option>
                        </select>
                      </label>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{isHi ? 'हृदय रेखा' : 'Heart Line'}</span>
                        <select value={answers.heartLine} onChange={(e) => setAnswers((p) => ({ ...p, heartLine: e.target.value as any }))} style={{ minHeight: 38, padding: '4px 6px', borderRadius: 6, border: '1px solid #fcd34d' }}>
                          <option value="between_jupiter_saturn">{isHi ? 'गुरु-शनि के मध्य' : 'Between Jupiter & Saturn'}</option>
                          <option value="under_jupiter">{isHi ? 'गुरु पर्वत के नीचे' : 'Under Jupiter'}</option>
                          <option value="under_saturn">{isHi ? 'शनि पर्वत के नीचे' : 'Under Saturn'}</option>
                          <option value="trident">{isHi ? 'त्रिशूल अंत' : 'Trident End'}</option>
                        </select>
                      </label>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{isHi ? 'भाग्य रेखा' : 'Fate Line'}</span>
                        <select value={answers.fateLine} onChange={(e) => setAnswers((p) => ({ ...p, fateLine: e.target.value as any }))} style={{ minHeight: 38, padding: '4px 6px', borderRadius: 6, border: '1px solid #fcd34d' }}>
                          <option value="from_wrist_to_saturn">{isHi ? 'मणिबंध से शनि तक' : 'Wrist to Saturn'}</option>
                          <option value="from_moon">{isHi ? 'चंद्र पर्वत से' : 'From Moon'}</option>
                          <option value="from_lifeline">{isHi ? 'जीवन रेखा से' : 'From Life Line'}</option>
                          <option value="starts_after_35">{isHi ? '35 के बाद आरंभ' : 'Starts After 35'}</option>
                          <option value="broken_faint">{isHi ? 'हल्की / खंडित / अनुपस्थित' : 'Faint / Absent'}</option>
                        </select>
                      </label>
                    </div>
                  </details>
                </div>
              </div>
            )}

            {/* Auto-Detected Summary + Optional Collapsed Manual Fine-Tuning */}
            {scanResult && (
              <div style={{ marginTop: '14px', padding: '12px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fcd34d', fontSize: '12px', color: '#78350f' }}>
                <div style={{ fontWeight: 800, marginBottom: '6px' }}>
                  {isHi
                    ? '✓ फोटो से स्वचालित पहचाने गए हस्त-लक्षण (Auto-Detected):'
                    : '✓ Auto-Detected From Your Palm Photo:'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '11px' }}>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `हस्त: ${CHEIRO_HAND_LABELS[scanResult.autoDetected.cheiroHandType].hi}`
                      : `Hand: ${CHEIRO_HAND_LABELS[scanResult.autoDetected.cheiroHandType].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `अंगूठा: ${THUMB_LABELS[scanResult.autoDetected.thumbType].hi}`
                      : `Thumb: ${THUMB_LABELS[scanResult.autoDetected.thumbType].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `उँगलियाँ: ${FINGER_RATIO_LABELS[scanResult.autoDetected.fingerRatio].hi}`
                      : `Fingers: ${FINGER_RATIO_LABELS[scanResult.autoDetected.fingerRatio].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `रंग: ${HAND_COLOR_LABELS[scanResult.autoDetected.handColor].hi}`
                      : `Color: ${HAND_COLOR_LABELS[scanResult.autoDetected.handColor].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `गाँठें: ${KNOTS_LABELS[scanResult.autoDetected.fingerKnots].hi}`
                      : `Knots: ${KNOTS_LABELS[scanResult.autoDetected.fingerKnots].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi
                      ? `मस्तिष्क उद्गम: ${HEAD_ORIGIN_LABELS[scanResult.autoDetected.headLineOrigin].hi}`
                      : `Head Origin: ${HEAD_ORIGIN_LABELS[scanResult.autoDetected.headLineOrigin].en}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi ? `गौण रेखाएँ: ${scanResult.autoDetected.minorFormations.length}` : `Minor Formations: ${scanResult.autoDetected.minorFormations.length}`}
                  </span>
                  <span style={{ background: '#fef3c7', padding: '3px 8px', borderRadius: '10px', border: '1px solid #fde68a' }}>
                    {isHi ? `विशेष चिह्न: ${scanResult.autoDetected.signs.length}` : `Signs: ${scanResult.autoDetected.signs.length}`}
                  </span>
                </div>
              </div>
            )}

            {/* Optional Advanced Manual Override & Back-of-Hand Nails Check */}
            <details style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed #fcd34d' }}>
              <summary style={{ cursor: 'pointer', fontSize: '12.5px', fontWeight: 800, color: '#78350f', marginBottom: '10px' }}>
                {isHi
                  ? 'वैकल्पिक: सूक्ष्म हस्त-सुधार एवं नाखून जाँच (Advanced Manual Adjustment)'
                  : 'Optional: Manual Fine-Tuning & Back-of-Hand Nails Check (Advanced)'}
              </summary>
              <div style={{ marginTop: '10px' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                    {isHi ? 'अंगूठे का प्रकार (Thumb Will & Logic):' : 'Thumb Shape (Will & Logic):'}
                  </label>
                  <select
                    className="oj-input"
                    value={thumbType}
                    onChange={(e) => setThumbType(e.target.value as ThumbType)}
                    style={{ width: '100%' }}
                  >
                    <option value="firm_balanced">{isHi ? 'दृढ़ व संतुलित (Firm & Balanced)' : 'Firm & Balanced (Strong Will & Logic)'}</option>
                    <option value="flexible_back">{isHi ? 'पीछे की ओर मुड़ने वाला लचीला (Flexible)' : 'Flexible / Back-Bending'}</option>
                    <option value="paddle_will">{isHi ? 'पैडल आकार (अत्यधिक संकल्प शक्ति)' : 'Paddle-Shaped (Strong Will)'}</option>
                    <option value="stiff_practical">{isHi ? 'सीधा व सतर्क (Stiff Practical)' : 'Stiff / Straight & Practical'}</option>
                    <option value="short_impulsive">{isHi ? 'छोटा व हृदय-प्रधान (Short / Instinctive)' : 'Short / Heart-Governed'}</option>
                    <option value="clubbed_intense">{isHi ? 'गदाकार / मोटा पोर (Clubbed Intense)' : 'Clubbed / Intense Will'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                    {isHi ? 'तर्जनी बनाम अनामिका लंबाई (Finger Ratio):' : 'Index vs. Ring Finger Length:'}
                  </label>
                  <select
                    className="oj-input"
                    value={fingerRatio}
                    onChange={(e) => setFingerRatio(e.target.value as FingerRatioType)}
                    style={{ width: '100%' }}
                  >
                    <option value="balanced">{isHi ? 'समान / संतुलित (Balanced)' : 'Balanced'}</option>
                    <option value="index_longer">{isHi ? 'तर्जनी (गुरु) लंबी — नेतृत्व' : 'Index (Jupiter) Longer — Leadership'}</option>
                    <option value="ring_longer">{isHi ? 'अनामिका (सूर्य) लंबी — यश व कला' : 'Ring (Sun) Longer — Fame & Art'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                    {isHi ? '7-प्रकार हस्त आकृति (Cheirognomy):' : '7 Classical Hand Types:'}
                  </label>
                  <select
                    className="oj-input"
                    value={cheiroHandType}
                    onChange={(e) => setCheiroHandType(e.target.value as CheiroHandType)}
                    style={{ width: '100%' }}
                  >
                    <option value="auto">{isHi ? 'स्वचालित (रेखा/अनुपात से)' : 'Auto (From Palm Shape)'}</option>
                    <option value="square">{isHi ? 'वर्गाकार (Square / उपयोगी)' : 'Square (Useful / Methodical)'}</option>
                    <option value="spatulate">{isHi ? 'चपटाकार (Spatulate / कर्मशील)' : 'Spatulate (Active / Inventive)'}</option>
                    <option value="philosophic">{isHi ? 'दार्शनिक (Philosophic / ग्रंथियुक्त)' : 'Philosophic (Knotty / Analytical)'}</option>
                    <option value="conic">{isHi ? 'शंक्वाकार (Conic / कलात्मक)' : 'Conic (Artistic / Charming)'}</option>
                    <option value="psychic">{isHi ? 'आदर्शवादी (Psychic / सूक्ष्म)' : 'Psychic (Idealistic / Intuitive)'}</option>
                    <option value="elementary">{isHi ? 'प्रारंभिक (Elementary / सरल)' : 'Elementary (Grounded / Endurance)'}</option>
                    <option value="mixed">{isHi ? 'मिश्रित (Mixed / बहुमुखी)' : 'Mixed (Versatile / Adaptable)'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                    {isHi ? 'हथेली की बनावट (Consistency):' : 'Palm Consistency:'}
                  </label>
                  <select
                    className="oj-input"
                    value={palmConsistency}
                    onChange={(e) => setPalmConsistency(e.target.value as PalmConsistencyType)}
                    style={{ width: '100%' }}
                  >
                    <option value="elastic_firm">{isHi ? 'लचीली व सुगठित (Elastic / Balanced)' : 'Elastic & Firm (Balanced Energy)'}</option>
                    <option value="hard">{isHi ? 'कठोर (Hard / परिश्रमी)' : 'Hard (Tireless Action)'}</option>
                    <option value="soft_flabby">{isHi ? 'कोमल (Soft / आरामप्रिय)' : 'Soft / Pliable (Comfort-Loving)'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                    {isHi ? 'नाखून व स्वास्थ्य लक्षण (Nails):' : 'Nails (Health & Temperament):'}
                  </label>
                  <select
                    className="oj-input"
                    value={nailType}
                    onChange={(e) => setNailType(e.target.value as NailType)}
                    style={{ width: '100%' }}
                  >
                    {(Object.keys(NAIL_DIAGNOSTICS) as NailType[]).map((nk) => (
                      <option key={nk} value={nk}>
                        {isHi ? NAIL_DIAGNOSTICS[nk].labelHi : NAIL_DIAGNOSTICS[nk].labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350f', marginBottom: '5px' }}>
                    {isHi ? 'हथेली का रंग (Benham Ch.7):' : 'Palm Color (Benham):'}
                  </label>
                  <select className="oj-input" value={handColor} onChange={(e) => setHandColor(e.target.value as HandColorType)} style={{ width: '100%' }}>
                    <option value="pink">{isHi ? 'गुलाबी (Pink / स्वस्थ)' : 'Pink (Balanced Flow)'}</option>
                    <option value="white_pale">{isHi ? 'सफेद / फीकी (White / शांत)' : 'White / Pale (Reserved)'}</option>
                    <option value="red_ruddy">{isHi ? 'लालिमायुक्त (Red / ऊर्जावान)' : 'Red / Ruddy (Intense)'}</option>
                    <option value="yellow_bilious">{isHi ? 'पीली (Yellow / पित्त-प्रधान)' : 'Yellow / Bilious'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350f', marginBottom: '5px' }}>
                    {isHi ? 'उँगलियों की गाँठें (Knots):' : 'Finger Knots (Benham):'}
                  </label>
                  <select className="oj-input" value={fingerKnots} onChange={(e) => setFingerKnots(e.target.value as FingerKnotsType)} style={{ width: '100%' }}>
                    <option value="smooth">{isHi ? 'चिकनी (Smooth / अंतर्ज्ञानी)' : 'Smooth (Intuitive)'}</option>
                    <option value="mental_knot">{isHi ? 'प्रथम गाँठ (दार्शनिक)' : '1st Knot (Philosophic)'}</option>
                    <option value="material_knot">{isHi ? 'द्वितीय गाँठ (व्यवस्थित)' : '2nd Knot (Organized)'}</option>
                    <option value="both_knots">{isHi ? 'दोनों गाँठें (शोध/तर्क)' : 'Both Knots (Analytical)'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350f', marginBottom: '5px' }}>
                    {isHi ? 'मस्तिष्क रेखा का प्रारंभ:' : 'Head Line Origin:'}
                  </label>
                  <select className="oj-input" value={headLineOrigin} onChange={(e) => setHeadLineOrigin(e.target.value as HeadLineOriginType)} style={{ width: '100%' }}>
                    <option value="joined_life">{isHi ? 'जीवन रेखा से जुड़ी (सतर्क)' : 'Joined to Life Line'}</option>
                    <option value="separated_independent">{isHi ? 'अलग (स्वतंत्र निर्णय)' : 'Separated (Independent)'}</option>
                    <option value="wide_gap">{isHi ? 'बड़ा अंतराल (साहसी/निडर)' : 'Wide Gap (Bold/Unconventional)'}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350f', marginBottom: '5px' }}>
                    {isHi ? 'संतान रेखाएँ (बुध पर्वत):' : 'Children Lines (Mercury):'}
                  </label>
                  <select className="oj-input" value={childrenLines} onChange={(e) => setChildrenLines(e.target.value as ChildrenLinesType)} style={{ width: '100%' }}>
                    <option value="two">{isHi ? '२ स्पष्ट रेखाएँ' : '2 Clear Lines'}</option>
                    <option value="one">{isHi ? '१ स्पष्ट रेखा' : '1 Clear Line'}</option>
                    <option value="three_plus">{isHi ? '३ या अधिक रेखाएँ' : '3+ Lines'}</option>
                    <option value="none">{isHi ? 'अस्पष्ट / कम' : 'Faint / Not Clear'}</option>
                  </select>
                </div>
              </div>

              <div style={{ fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '8px' }}>
                {isHi ? 'सूक्ष्म रेखाएँ, वलय व चतुष्कोण (Minor Lines & Rings):' : 'Minor Lines, Rings & Quadrangle (Optional):'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                {MINOR_FORMATIONS.map((f) => {
                  const active = selectedFormations.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFormation(f.id)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '16px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        border: active ? '1.5px solid #92400e' : '1px solid #e2e8f0',
                        background: active ? '#fed7aa' : '#ffffff',
                        color: active ? '#7c2d12' : '#475569',
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : ''}{isHi ? f.labelHi : f.labelEn}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '8px' }}>
                {isHi ? 'हथेली पर विशेष सामुद्रिक चिह्न (यदि दिखें तो चुनें):' : 'Special Samudrika Signs Observed on Palm (Optional):'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {SAMUDRIKA_SIGNS.map((sign) => {
                  const active = selectedSigns.includes(sign.id);
                  return (
                    <button
                      key={sign.id}
                      type="button"
                      onClick={() => toggleSign(sign.id)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '16px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        border: active ? '1.5px solid #b45309' : '1px solid #e2e8f0',
                        background: active ? '#fde68a' : '#ffffff',
                        color: active ? '#78350f' : '#475569',
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : ''}{isHi ? sign.labelHi : sign.labelEn}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed #fde68a' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#78350f', marginBottom: '6px' }}>
                  {isHi
                    ? 'अङ्गुलि चक्र (Whorl), छिद्र व ललाट रेखा (कर-लक्खणं एवं अङ्गविद्या):'
                    : 'Fingertip Chakras, Finger Gaps & Forehead Lalaat-Rekha (Vedic Kara-Lakkhana):'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {(
                    [
                      { id: 'thumb', en: 'Thumb Chakra', hi: 'अंगूठा चक्र' },
                      { id: 'index', en: 'Index Chakra', hi: 'तर्जनी चक्र' },
                      { id: 'middle', en: 'Middle Chakra', hi: 'मध्यमा चक्र' },
                      { id: 'ring', en: 'Ring Chakra', hi: 'अनामिका चक्र' },
                      { id: 'little', en: 'Little Chakra', hi: 'कनिष्ठा चक्र' },
                    ] as Array<{ id: FingertipChakraId; en: string; hi: string }>
                  ).map((fc) => {
                    const active = fingertipChakras.includes(fc.id);
                    return (
                      <button
                        key={fc.id}
                        type="button"
                        onClick={() =>
                          setFingertipChakras((prev) =>
                            prev.includes(fc.id) ? prev.filter((x) => x !== fc.id) : [...prev, fc.id],
                          )
                        }
                        style={{
                          padding: '4px 9px',
                          borderRadius: '14px',
                          fontSize: '11px',
                          fontWeight: 700,
                          border: active ? '1.5px solid #047857' : '1px solid #e2e8f0',
                          background: active ? '#d1fae5' : '#ffffff',
                          color: active ? '#065f46' : '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        {active ? '✓ ' : ''}{isHi ? fc.hi : fc.en}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'उँगलियों के बीच अंतर (छिद्र)' : 'Finger Gaps (When Closed)'}
                    </label>
                    <select
                      value={fingerGap}
                      onChange={(e) => setFingerGap(e.target.value as FingerGapType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="moderate_gap">{isHi ? 'सामान्य (संतुलित)' : 'Moderate (Balanced)'}</option>
                      <option value="tight_no_gap">{isHi ? 'सटी हुई (बिना छिद्र — संचय)' : 'Tight / No Gaps (Savings)'}</option>
                      <option value="wide_gaps">{isHi ? 'अधिक अंतराल (खर्चीला स्वभाव)' : 'Visible Gaps (Generous)'}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'रेखा घनत्व (कर-लक्खणं)' : 'Palm Line Density'}
                    </label>
                    <select
                      value={lineDensity}
                      onChange={(e) => setLineDensity(e.target.value as LineDensityType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="balanced_clear">{isHi ? 'संतुलित व स्पष्ट' : 'Balanced & Clear'}</option>
                      <option value="few_deep">{isHi ? 'अल्प-रेखा (कम व गहरी)' : 'Few Deep Lines (Alpa-Rekha)'}</option>
                      <option value="many_fine_network">{isHi ? 'अति-रेखा (सूक्ष्म जाल)' : 'Many Fine Lines (Bahu-Rekha)'}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'ललाट रेखा (कपाल-दर्शन)' : 'Forehead Lines (Lalaat-Rekha)'}
                    </label>
                    <select
                      value={lalaatRekha}
                      onChange={(e) => setLalaatRekha(e.target.value as LalaatRekhaType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="not_checked">{isHi ? 'चयनित नहीं' : 'Not Checked'}</option>
                      <option value="one_clear">{isHi ? '१ स्पष्ट रेखा' : '1 Clear Line'}</option>
                      <option value="two_clear">{isHi ? '२ स्पष्ट रेखाएँ' : '2 Clear Lines'}</option>
                      <option value="three_clear">{isHi ? '३ रेखाएँ (त्रि-रेखा)' : '3 Lines (Tri-Rekha)'}</option>
                      <option value="four_plus">{isHi ? '४ या अधिक रेखाएँ' : '4+ Fine Lines'}</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-2.5">
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'अंगुली संख्या (षडंगुली)' : 'Finger Count (Shashthanguli)'}
                    </label>
                    <select
                      value={sixFingers}
                      onChange={(e) => setSixFingers(e.target.value as SixFingerType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="standard_five">{isHi ? '५ उँगलियाँ (सामान्य)' : '5 Fingers (Standard)'}</option>
                      <option value="six_fingers_shashthanguli">{isHi ? '६ उँगलियाँ (षडंगुली योग)' : '6 Fingers (Shashthanguli)'}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'त्रिगुण / पञ्चमहाभूत प्रकृति' : 'Triguna / Mahabhuta Prakriti'}
                    </label>
                    <select
                      value={samudrikaPrakriti}
                      onChange={(e) => setSamudrikaPrakriti(e.target.value as SamudrikaPrakritiType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="auto_from_palm">{isHi ? 'हथेली से स्वचालित' : 'Auto from Palm'}</option>
                      <option value="sattva_pradhan">{isHi ? 'सत्त्व-प्रधान' : 'Sattva-Pradhana'}</option>
                      <option value="rajas_pradhan">{isHi ? 'राजस-प्रधान' : 'Rajas-Pradhana'}</option>
                      <option value="tamas_pradhan">{isHi ? 'तमस-प्रधान (दृढ़ सहनशील)' : 'Tamas-Pradhana'}</option>
                      <option value="prithvi_jala">{isHi ? 'पृथ्वी–जल प्रकृति' : 'Prithvi–Jala'}</option>
                      <option value="agni_vayu_akasha">{isHi ? 'अग्नि–वायु–आकाश प्रकृति' : 'Agni–Vayu–Akasha'}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'स्वर एवं चाल (सप्तसार)' : 'Voice & Gait (Anga-Samudrika)'}
                    </label>
                    <select
                      value={voiceGait}
                      onChange={(e) => setVoiceGait(e.target.value as VoiceGaitType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="not_checked">{isHi ? 'चयनित नहीं' : 'Not Checked'}</option>
                      <option value="gambhir_hans">{isHi ? 'गंभीर स्वर व हंस/गज चाल' : 'Gambhir Voice & Hans/Gaja Gait'}</option>
                      <option value="tejasvi_simha">{isHi ? 'तेजस्वी स्वर व सिंह चाल' : 'Commanding Voice & Simha Gait'}</option>
                      <option value="madhur_mayur">{isHi ? 'मधुर स्वर व मयूर चाल' : 'Melodious Voice & Mayur Gait'}</option>
                      <option value="chanchal_laghu">{isHi ? 'त्वरित वाणी व चंचल चाल' : 'Fast Speech & Hurried Gait'}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>
                      {isHi ? 'पादतल चिह्न (पैर के तलवे)' : 'Foot-Sole (Padatala Signs)'}
                    </label>
                    <select
                      value={padatala}
                      onChange={(e) => setPadatala(e.target.value as PadatalaSignType)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #fcd34d', background: '#fff', fontSize: '11.5px' }}
                    >
                      <option value="not_checked">{isHi ? 'चयनित नहीं' : 'Not Checked'}</option>
                      <option value="padma_chakra_dhwaja">{isHi ? 'पद्म / चक्र / ध्वजा' : 'Padma / Chakra / Dhwaja'}</option>
                      <option value="matsya_ankush">{isHi ? 'मत्स्य / अंकुश' : 'Matsya / Ankush'}</option>
                      <option value="plain_balanced">{isHi ? 'कोमल व सम तलवा' : 'Soft, Even & Warm Sole'}</option>
                    </select>
                  </div>
                </div>
              </div>
              </div>
            </details>
          </section>
        </div>
      )}

      {/* ======================================================== */}
      {/* VISUAL ILLUSTRATED QUESTIONNAIRE (Matching askastrologer) */}
      {/* ======================================================== */}
      {palmMode === 'wizard' && (
      <div className="space-y-8 no-print mb-10">

        {/* STEP 1: Hand Selection */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              1
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'सक्रिय हाथ का चयन करें (Select Hand to Read)' : 'Select the hand to read your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'दायां हाथ सक्रिय कर्म, वर्तमान दशा व उपार्जित भाग्य दर्शाता है। बायां हाथ जन्मजात क्षमता, अवचेतन मन व संचित प्रारब्ध दर्शाता है।'
              : 'Your right hand shows how you have lived and applied your willpower, whereas your left hand reveals inner feelings, desires, and innate blueprint.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            <button
              type="button"
              onClick={() => handleUpdate('activeHand', 'right')}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                answers.activeHand === 'right'
                  ? 'border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-400/30'
                  : 'border-slate-200 bg-white hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-slate-800">{isHi ? 'दायां हाथ (Right Hand)' : 'Right Hand'}</span>
                {answers.activeHand === 'right' && <CheckCircle2 className="w-5 h-5 text-amber-600" />}
              </div>
              <p className="text-xs text-slate-600 m-0">
                {isHi ? 'पुरुषार्थ, सक्रिय कर्म, वर्तमान दिशा एवं अर्जित उपलब्धियां' : 'Present action, practical reality, and earned achievements'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleUpdate('activeHand', 'left')}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                answers.activeHand === 'left'
                  ? 'border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-400/30'
                  : 'border-slate-200 bg-white hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-slate-800">{isHi ? 'बायां हाथ (Left Hand)' : 'Left Hand'}</span>
                {answers.activeHand === 'left' && <CheckCircle2 className="w-5 h-5 text-amber-600" />}
              </div>
              <p className="text-xs text-slate-600 m-0">
                {isHi ? 'जन्मजात संस्कार, संचित प्रारब्ध, आंतरिक भावनाएं व मूल स्वभाव' : 'Innate potential, subconscious instincts, and karmic traits'}
              </p>
            </button>
          </div>
        </section>

        {/* STEP 2: Hand Shape */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              2
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'हथेली का आकार व तत्व (Hand Element & Shape)' : 'Select the shape of your palm & fingers'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'अपनी हथेली के चौकोर अथवा आयताकार आकार और अंगुलियों की लंबाई के आधार पर निकटतम चित्र चुनें:'
              : 'Compare the length of your fingers relative to your palm to identify your elemental temperament:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                id: 'earth',
                code: 'A',
                titleHi: 'पृथ्वी हस्त (Earth Hand)',
                titleEn: 'Earth Hand',
                descHi: 'चौकोर हथेली, छोटी दृढ़ अंगुलियां (व्यावहारिक)',
                descEn: 'Square palm with short sturdy fingers',
              },
              {
                id: 'air',
                code: 'B',
                titleHi: 'वायु हस्त (Air Hand)',
                titleEn: 'Air Hand',
                descHi: 'चौकोर हथेली, लंबी बौद्धिक अंगुलियां (संवादी)',
                descEn: 'Square palm with long intellectual fingers',
              },
              {
                id: 'fire',
                code: 'C',
                titleHi: 'अग्नि हस्त (Fire Hand)',
                titleEn: 'Fire Hand',
                descHi: 'आयताकार हथेली, छोटी गतिशील अंगुलियां (ऊर्जावान)',
                descEn: 'Long rectangular palm with short dynamic fingers',
              },
              {
                id: 'water',
                code: 'D',
                titleHi: 'जल हस्त (Water Hand)',
                titleEn: 'Water Hand',
                descHi: 'आयताकार हथेली, लंबी सुकोमल अंगुलियां (संवेदनशील)',
                descEn: 'Long palm with slender intuitive fingers',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('handType', item.id as PalmistryAnswers['handType'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.handType === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.handType === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="shape" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 3: Heart Line (लाल हृदय रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              3
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'हृदय रेखा का अंत (Heart Line in Your Palm)' : 'Select the Heart Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'हृदय रेखा (चित्र में लाल रंग से प्रदर्शित) कनिष्ठा के नीचे से प्रारंभ होकर हथेली के ऊपरी भाग में जाती है। देखें कि आपकी रेखा कहां समाप्त होती है:'
              : 'The Heart Line (shown in red) runs across the top of the palm below the fingers. Choose the diagram matching its terminal path:'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              {
                id: 'between_jupiter_saturn',
                code: 'A',
                titleHi: 'गुरु व शनि के मध्य',
                titleEn: 'Between Jupiter & Saturn',
                descHi: 'संतुलित, यथार्थवादी एवं परिपक्व प्रेम',
                descEn: 'Ideal emotional balance',
              },
              {
                id: 'under_jupiter',
                code: 'B',
                titleHi: 'गुरु पर्वत के ऊपर',
                titleEn: 'Mount of Jupiter',
                descHi: 'अत्यंत निष्ठावान, पवित्र व आदर्शवादी प्रेम',
                descEn: 'Noble devotion & fidelity',
              },
              {
                id: 'trident',
                code: 'C',
                titleHi: 'अंत में त्रिशूल चिन्ह',
                titleEn: 'Trident Terminal',
                descHi: 'शिव-शक्ति योग — दुर्लभ सौभाग्य व समृद्धि',
                descEn: 'Sacred trident of fortune',
              },
              {
                id: 'under_saturn',
                code: 'D',
                titleHi: 'शनि पर्वत के नीचे',
                titleEn: 'Under Saturn Mount',
                descHi: 'व्यावहारिक, आत्मनिर्भर व यथार्थवादी',
                descEn: 'Pragmatic & self-reliant',
              },
              {
                id: 'drooping_head',
                code: 'E',
                titleHi: 'नीचे मस्तिष्क रेखा की ओर',
                titleEn: 'Drooping to Head Line',
                descHi: 'अति-संवेदनशील, भावनाओं में बहने वाला',
                descEn: 'Emotional vulnerability',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('heartLine', item.id as PalmistryAnswers['heartLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.heartLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.heartLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="heart" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 4: Head Line (लाल मस्तिष्क रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              4
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'मस्तिष्क रेखा की बनावट (Head Line in Your Palm)' : 'Select the Head Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'मस्तिष्क रेखा (चित्र में लाल रंग से प्रदर्शित) तर्जनी और अंगूठे के बीच से प्रारंभ होकर हथेली के बीच से गुजरती है:'
              : 'The Head Line (shown in red) governs mental processing, intellect, and creativity. Choose its curve:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                id: 'sloping_moon',
                code: 'A',
                titleHi: 'चंद्र पर्वत की ओर ढलवां',
                titleEn: 'Sloping to Moon Mount',
                descHi: 'रचनात्मक, कल्पनाशील, दूरदर्शी व कलात्मक',
                descEn: 'Imaginative & intuitive mind',
              },
              {
                id: 'straight_mars',
                code: 'B',
                titleHi: 'मंगल मैदान की ओर सीधी',
                titleEn: 'Straight across to Mars',
                descHi: 'तार्किक, व्यावहारिक, एकाग्र व सांख्यिकीय',
                descEn: 'Logical & realistic thinker',
              },
              {
                id: 'writers_fork',
                code: 'C',
                titleHi: 'अंत में लेखकीय द्विशाखा',
                titleEn: "Writer's Fork Terminal",
                descHi: 'बहुमुखी प्रतिभा, कूटनीति व संवादी चातुर्य',
                descEn: 'Versatile communicative genius',
              },
              {
                id: 'short',
                code: 'D',
                titleHi: 'छोटी व त्वरित रेखा',
                titleEn: 'Short & Direct Line',
                descHi: 'तुरंत निर्णय लेने वाला, सीधे परिणाम प्रिय',
                descEn: 'Pragmatic & rapid decision maker',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('headLine', item.id as PalmistryAnswers['headLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.headLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.headLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="head" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 5: Life Line (लाल जीवन रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              5
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'जीवन रेखा की स्थिति (Life Line in Your Palm)' : 'Select the Life Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'जीवन रेखा (चित्र में लाल रंग से प्रदर्शित) अंगूठे के आधार (शुक्र पर्वत) को घेरती हुई नीचे कलाई की ओर जाती है:'
              : 'The Life Line (shown in red) curves around the base of the thumb, reflecting physical stamina and vitality:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                id: 'deep_long',
                code: 'A',
                titleHi: 'गहरी, स्पष्ट व लंबी चाप',
                titleEn: 'Deep & Long Unbroken Arc',
                descHi: 'असीम जीवन ऊर्जा, उत्कृष्ट रोग प्रतिरोधक बल',
                descEn: 'Exceptional vitality & full longevity',
              },
              {
                id: 'forked_moon',
                code: 'B',
                titleHi: 'अंत में चंद्र की ओर द्विशाखा',
                titleEn: 'Forked towards Moon Mount',
                descHi: 'विदेश यात्रा, सुदूर निवास एवं स्थान परिवर्तन',
                descEn: 'Extensive travel & foreign relocation',
              },
              {
                id: 'short_faint',
                code: 'C',
                titleHi: 'छोटी अथवा हल्की रेखा',
                titleEn: 'Short or Faint Line',
                descHi: 'संवेदनशील प्राणशक्ति, नियमित दिनचर्या आवश्यक',
                descEn: 'Sensitive stamina, needs disciplined care',
              },
              {
                id: 'chained_islands',
                code: 'D',
                titleHi: 'द्वीप चिन्ह अथवा श्रृंखलाकार',
                titleEn: 'Chained or Islanded Segments',
                descHi: 'तनाव संवेदनशील कालखंड, योग व ध्यान हितकारी',
                descEn: 'Stress intervals; meditation restorative',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('lifeLine', item.id as PalmistryAnswers['lifeLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.lifeLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.lifeLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="life" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 6: Fate Line (लाल भाग्य रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              6
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'भाग्य रेखा का उद्गम (Fate Line / Destiny Path)' : 'Select the Fate Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'भाग्य रेखा (चित्र में लाल रंग से प्रदर्शित) कलाई अथवा हथेली के निचले भाग से मध्यमा अंगुली (शनि पर्वत) की ओर जाती है:'
              : 'The Fate Line (shown in red) rises vertically to Mount of Saturn, revealing career momentum and prime rise age:'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              {
                id: 'from_wrist_to_saturn',
                code: 'A',
                titleHi: 'कलाई से सीधे शनि पर्वत',
                titleEn: 'Wrist straight to Saturn',
                descHi: 'अखंड लक्ष्मी भाग्य योग — कम आयु से स्पष्ट दिशा',
                descEn: 'Unbroken early destiny flow',
              },
              {
                id: 'from_moon',
                code: 'B',
                titleHi: 'चंद्र पर्वत से उदय',
                titleEn: 'Rising from Moon Mount',
                descHi: 'जनता के सहयोग, कला, मीडिया या विवाह से भाग्योदय',
                descEn: 'Public favor & partnerships',
              },
              {
                id: 'from_lifeline',
                code: 'C',
                titleHi: 'जीवन रेखा से प्रस्फुटित',
                titleEn: 'Rising from Life Line',
                descHi: 'स्वावलंबन — स्वयं के पसीने से निर्मित सफलता',
                descEn: 'Self-made fortune through toil',
              },
              {
                id: 'starts_after_35',
                code: 'D',
                titleHi: '३५ वर्ष की आयु के बाद',
                titleEn: 'Starts after age 35',
                descHi: 'जीवन के उत्तरार्ध में अकूत धन-संपत्ति संचय',
                descEn: 'Exponential mature rise',
              },
              {
                id: 'broken_faint',
                code: 'E',
                titleHi: 'खंडित अथवा कई टुकड़ों में',
                titleEn: 'Broken / Segmented',
                descHi: 'बहुआयामी स्वतंत्र उद्यम व कार्यक्षेत्र परिवर्तन',
                descEn: 'Dynamic versatile career pivots',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('fateLine', item.id as PalmistryAnswers['fateLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.fateLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.fateLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="fate" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 7: Sun Line (लाल सूर्य रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              7
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'सूर्य रेखा / कीर्ति रेखा (Sun Line in Your Palm)' : 'Select the Sun Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'सूर्य रेखा (चित्र में लाल रंग से प्रदर्शित) अनामिका (Ring finger) के नीचे स्थित होती है, जो राज्य सम्मान व ख्याति दर्शाती है:'
              : 'The Sun Line (shown in red) under the ring finger signifies public fame, artistic brilliance, and state honor:'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
            {[
              {
                id: 'prominent_deep',
                code: 'A',
                titleHi: 'गहरी, स्पष्ट व प्रमुख रेखा',
                titleEn: 'Prominent & Deep Line',
                descHi: 'राज्य सम्मान, उच्च पद, समाज में निर्विवाद कीर्ति',
                descEn: 'Executive prestige & public fame',
              },
              {
                id: 'upper_palm_only',
                code: 'B',
                titleHi: 'केवल ऊपरी हथेली में संक्षिप्त रेखा',
                titleEn: 'Upper Palm Segment Only',
                descHi: 'जीवन के उत्तरार्ध (आयु ४०+) में प्रतिष्ठा व सम्मान',
                descEn: 'Mature acclaim after age 40',
              },
              {
                id: 'subtle_absent',
                code: 'C',
                titleHi: 'सूक्ष्म अथवा अनुपस्थित',
                titleEn: 'Subtle or Absent Line',
                descHi: 'शांत, व्यावहारिक व दिखावे से दूर रहकर कार्यसिद्धि',
                descEn: 'Quiet mastery without need for spotlight',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('sunLine', item.id as PalmistryAnswers['sunLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.sunLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.sunLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="sun" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* STEP 8: Marriage Line (लाल विवाह रेखा) */}
        <section
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                background: '#78350f',
                color: '#ffffff',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              8
            </span>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--text)' }}>
              {isHi ? 'विवाह रेखा (Marriage Line under Little Finger)' : 'Select the Marriage Line in your palm'}
            </h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isHi
              ? 'विवाह रेखा (चित्र में लाल रंग से प्रदर्शित) कनिष्ठिका के ठीक नीचे हथेली के बाहरी किनारे पर क्षैतिज रेखा के रूप में स्थित होती है:'
              : 'The Marriage Line (shown in red) lies on the outer edge under the Mercury (little) finger, revealing union dynamics:'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                id: 'single_deep',
                code: 'A',
                titleHi: 'एक ही गहरी व सीधी रेखा',
                titleEn: 'Single Deep Straight Line',
                descHi: 'आजीवन एकनिष्ठ, स्थायी व सुखद दांपत्य',
                descEn: 'Lifelong faithful marital companionship',
              },
              {
                id: 'multiple_lines',
                code: 'B',
                titleHi: 'दो या अधिक समानांतर रेखाएं',
                titleEn: 'Multiple Parallel Lines',
                descHi: 'जीवन में एकाधिक प्रगाढ़ भावनात्मक संबंध',
                descEn: 'Multiple deep romantic connections',
              },
              {
                id: 'forked_end',
                code: 'C',
                titleHi: 'अंत में द्विशाखा',
                titleEn: 'Forked Terminal End',
                descHi: 'वैचारिक मतभेद अथवा व्यावसायिक यात्रा दूरी',
                descEn: 'Temporary career travel distance',
              },
              {
                id: 'curved_down',
                code: 'D',
                titleHi: 'नीचे हृदय रेखा की ओर झुकी',
                titleEn: 'Curved down to Heart Line',
                descHi: 'जीवनसाथी के स्वास्थ्य व संवेदनशीलता का ध्यान आवश्यक',
                descEn: 'Partner empathy & health mindfulness',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUpdate('marriageLine', item.id as PalmistryAnswers['marriageLine'])}
                className={`p-3 rounded-lg border-2 text-center transition-all group flex flex-col justify-between ${
                  answers.marriageLine === item.id
                    ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                      ({item.code})
                    </span>
                    {answers.marriageLine === item.id && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <PalmIllustrationSvg type="marriage" variant={item.id} />
                </div>
                <div className="mt-2 text-left">
                  <div className="font-bold text-xs text-slate-800">{isHi ? item.titleHi : item.titleEn}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? item.descHi : item.descEn}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

      </div>
      )}

      {/* ======================================================== */}
      {/* YOUR PALM READING OUTPUT (Only shown after Photo/Wizard) */}
      {/* ======================================================== */}
      {(palmMode === 'scanner' ? !scanResult : !hasWizardInput) ? (
        <div
          style={{
            background: '#fffbeb',
            border: '2px dashed #d97706',
            borderRadius: '12px',
            padding: '28px 20px',
            textAlign: 'center',
            color: '#78350f',
          }}
        >
          <Camera size={28} className="mx-auto mb-2 text-amber-700" />
          <div style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>
            {palmMode === 'scanner'
              ? isHi
                ? 'फलादेश देखने के लिए पहले अपनी हथेली की फोटो स्कैन या अपलोड करें'
                : 'Capture or Upload Your Palm Photo First to Generate Reading'
              : isHi
                ? 'फलादेश देखने के लिए ऊपर अपनी हथेली की रेखाओं का चयन करें'
                : 'Select Your Palm Line Patterns Above to Generate Reading'}
          </div>
          <p style={{ margin: 0, fontSize: '12.5px', color: '#92400e', maxWidth: '580px', marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5 }}>
            {palmMode === 'scanner'
              ? isHi
                ? 'बिना हथेली देखे कोई भी अनुमान नहीं दिखाया जाता। ऊपर कैमरा खोलें या स्पष्ट रोशनी में खुली हथेली की फोटो चुनें।'
                : 'No pre-filled or guessed predictions are shown without analyzing your actual palm. Open Live Camera or Upload a clear open-palm photo above.'
              : isHi
                ? 'ऊपर दिए गए चरणों में से अपनी हथेली से मेल खाती आकृतियों पर क्लिक करें।'
                : 'Click the visual hand illustrations above that match your palm.'}
          </p>
        </div>
      ) : (
      <div
        style={{
          background: '#fffdf5',
          border: '2px solid #b45309',
          borderRadius: '12px',
          padding: '28px',
          boxShadow: '0 8px 24px rgba(180, 83, 9, 0.12)',
        }}
      >
        <div style={{ borderBottom: '2px solid #fde68a', paddingBottom: '16px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '22px',
                  fontWeight: 900,
                  color: '#78350f',
                  fontFamily: 'serif',
                }}
              >
                {isHi ? 'आपका हस्तरेखा फलादेश (Your Palm Reading)' : 'Your Palm Reading'}
              </h2>
              <span style={{ fontSize: '12px', color: '#92400e', fontWeight: 600 }}>
                {isHi ? `जातक: ${nativeName} | सामुद्रिक शास्त्र सम्मत शास्त्रीय विश्लेषण` : `Native: ${nativeName} | Classical Samudrika Shastra Assessment`}
              </span>
            </div>
            <span
              style={{
                background: '#fef3c7',
                border: '1px solid #f59e0b',
                color: '#78350f',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              {answers.activeHand === 'right' ? (isHi ? 'दायां हाथ (सक्रिय कर्म)' : 'Right Hand (Active)') : (isHi ? 'बायां हाथ (प्रारब्ध)' : 'Left Hand (Innate)')}
            </span>
          </div>
        </div>

        {/* 1. Classification & Temperament */}
        <div style={{ marginBottom: '20px', background: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1px solid #fef08a' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 'bold', color: '#b45309' }}>
            {isHi ? report.handClassificationHi : report.handClassificationEn}
          </h3>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text)', lineHeight: 1.6 }}>
            {isHi ? report.temperamentAndPersonalityHi : report.temperamentAndPersonalityEn}
          </p>

          {/* Prime Age Highlight Badge */}
          <div
            style={{
              marginTop: '14px',
              background: '#fef3c7',
              border: '1px solid #f59e0b',
              padding: '10px 14px',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: '#92400e' }}>
                {isHi ? 'महा-भाग्योदय स्वर्ण काल आयु' : 'Prime Destiny Breakthrough Age'}
              </span>
              <div style={{ fontSize: '12px', color: '#78350f' }}>
                {isHi ? 'भाग्य रेखा व मस्तिष्क रेखा के समन्वय से निर्धारित सर्वोच्च उत्थान' : 'Peak career inflection age'}
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#b45309', fontFamily: 'monospace' }}>
              {report.primeDestinyRiseAge} <span style={{ fontSize: '12px', fontWeight: 400 }}>{isHi ? 'वर्ष' : 'Yrs'}</span>
            </div>
          </div>
        </div>

        {/* 2. Auspicious Formations & Yogas */}
        {report.samudrikaYogasIdentifiedHi.length > 0 && (
          <div style={{ marginBottom: '20px', background: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1px solid #fef08a' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Award size={16} className="text-amber-600" />
              <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#78350f' }}>
                {isHi ? 'हस्त में उपस्थित सामुद्रिक शुभ योग' : 'Identified Auspicious Palm Yogas'}
              </h4>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {report.samudrikaYogasIdentifiedHi.map((yoga, idx) => (
                <span
                  key={idx}
                  style={{
                    background: '#fef3c7',
                    border: '1px solid #fde68a',
                    color: '#78350f',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <CheckCircle2 size={12} className="text-amber-700" />
                  {isHi ? yoga : report.samudrikaYogasIdentifiedEn[idx] || yoga}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Clean 4-Tab Navigation for Detailed Palmistry Report */}
        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
          {[
            { id: 'domains', labelHi: '१. सभी १२ जीवन क्षेत्र (विस्तृत)', labelEn: '1. All 12 Life Domains' },
            { id: 'mounts', labelHi: '२. ९ ग्रह पर्वत व एस्ट्रो-पामिस्ट्री', labelEn: '2. 9 Mounts & Astro-Palmistry' },
            { id: 'lines', labelHi: '३. रेखाएँ व आयु-चक्र (४–७०+)', labelEn: '3. Lines & Age Timeline' },
            { id: 'sync', labelHi: '४. बायां × दायां × जन्म कुंडली', labelEn: '4. Dual-Hand & Kundali Sync' },
          ].map((tb) => {
            const active = reportTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setReportTab(tb.id as 'domains' | 'mounts' | 'lines' | 'sync')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  border: active ? '2px solid #b45309' : '1px solid #fde68a',
                  background: active ? '#d97706' : '#ffffff',
                  color: active ? '#ffffff' : '#78350f',
                }}
              >
                {isHi ? tb.labelHi : tb.labelEn}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ALL 12 LIFE DOMAINS + PROFESSIONS + REMEDIES */}
        {reportTab === 'domains' && (
          <div>
            <div style={{ marginBottom: '16px', background: '#fffbeb', padding: '12px 14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#78350f', marginBottom: '6px' }}>
                {isHi ? 'हस्त रेखाओं के अनुसार सर्वश्रेष्ठ आजीविका / कार्यक्षेत्र:' : 'Best-Suited Professions & Vocations (From Your Palm):'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(isHi ? report.professionsHi : report.professionsEn).map((prof, idx) => (
                  <span key={idx} style={{ background: '#fef3c7', color: '#78350f', padding: '4px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 700, border: '1px solid #fcd34d' }}>
                    {prof}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
              {report.lifeDomains.map((dom) => (
                <div
                  key={dom.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #fde68a',
                    borderRadius: '8px',
                    padding: '14px',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#78350f', marginBottom: '5px' }}>
                    {isHi ? dom.titleHi : dom.titleEn}
                  </div>
                  <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text)', lineHeight: 1.6 }}>
                    {isHi ? dom.predictionHi : dom.predictionEn}
                  </p>
                </div>
              ))}
            </div>

            {/* Matched Classical Remedies & Yogic Mudras */}
            <div style={{ background: '#fef3c7', padding: '14px 18px', borderRadius: '8px', border: '1px solid #f59e0b' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Sparkles size={15} className="text-amber-700" />
                <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#78350f' }}>
                  {isHi ? 'सामुद्रिक शास्त्रीय उपाय एवं योग-मुद्रा' : 'Classical Samudrika Remedies & Yogic Mudras'}
                </h4>
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#78350f', lineHeight: 1.6 }}>
                {isHi ? report.classicalRemediesHi : report.classicalRemediesEn}
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: ALL 9 MOUNTS + RADIAL/ULNAR + ASTRO-PALMISTRY */}
        {reportTab === 'mounts' && (
          <div>
            <div style={{ marginBottom: '14px', padding: '12px 14px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #f59e0b' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f', marginBottom: '4px' }}>
                {isHi ? 'रेडियल बनाम अलनर हस्त-पक्ष एवं एस्ट्रो-पामिस्ट्री' : 'Radial vs. Ulnar Balance & Astro-Palmistry Polarity'}
              </div>
              <p style={{ margin: '0 0 6px', fontSize: '12px', color: 'var(--text)', lineHeight: 1.55 }}>
                {isHi ? mountsDeep.radialVsUlnarHi : mountsDeep.radialVsUlnarEn}
              </p>
              <p style={{ margin: 0, fontSize: '12px', color: '#92400e', lineHeight: 1.55 }}>
                {isHi ? report.astroPalmistryHi : report.astroPalmistryEn}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mountsDeep.items.map((mt) => (
                <div key={mt.id} style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f' }}>
                      {isHi ? mt.nameHi : mt.nameEn}
                    </span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: mt.statusEn === 'Prominent' ? '#fef3c7' : '#f8fafc', color: '#92400e', border: '1px solid #fde68a' }}>
                      {isHi ? mt.statusHi : mt.statusEn}
                    </span>
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#b45309', fontWeight: 700, marginBottom: '5px' }}>
                    {isHi ? `राशि/तत्व: ${mt.zodiacHi}` : `Zodiac/Element: ${mt.zodiacEn}`}
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)', lineHeight: 1.55 }}>
                    {isHi ? mt.readingHi : mt.readingEn}
                  </p>
                </div>
              ))}
            </div>

            {mountSignMatrix.length > 0 && (
              <div style={{ marginTop: '14px', padding: '14px', borderRadius: '8px', background: '#fffdf7', border: '1px solid #f59e0b' }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 800, color: '#78350f' }}>
                  {isHi
                    ? 'पर्वत × चिह्न संयुक्त फल (कीरो एवं हस्त-रेखायन)'
                    : 'Mount × Sign Classical Matrix (Cheiro & Hast-Rekhayan)'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {mountSignMatrix.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '6px',
                        background: item.tone === 'auspicious' ? '#f0fdf4' : '#fffbeb',
                        border: `1px solid ${item.tone === 'auspicious' ? '#bbf7d0' : '#fde68a'}`,
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 800, color: item.tone === 'auspicious' ? '#166534' : '#92400e', marginBottom: '3px' }}>
                        {isHi ? item.titleHi : item.titleEn}
                      </div>
                      <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--text)', lineHeight: 1.5 }}>
                        {isHi ? item.effectHi : item.effectEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LINE-BY-LINE DEEP ANALYSIS + MINOR FORMATIONS + BENHAM AGE TIMELINE */}
        {reportTab === 'lines' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
              {linesDeep.map((ln) => (
                <div key={ln.id} style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f' }}>
                      {isHi ? ln.nameHi : ln.nameEn}
                    </span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: '#fef3c7', color: '#92400e' }}>
                      {isHi ? ln.observedHi : ln.observedEn}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)', lineHeight: 1.55 }}>
                    {isHi ? ln.detailHi : ln.detailEn}
                  </p>
                </div>
              ))}
            </div>

            {/* Minor Lines, Rings & Special Signs */}
            {((isHi ? report.minorFormationsSummaryHi : report.minorFormationsSummaryEn).length > 0 ||
              (isHi ? report.signsSummaryHi : report.signsSummaryEn).length > 0) && (
              <div style={{ marginBottom: '16px', background: '#fffbeb', padding: '14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 800, color: '#78350f' }}>
                  {isHi ? 'गौण रेखाएँ, वलय एवं विशेष सामुद्रिक चिह्न' : 'Minor Lines, Rings & Special Samudrika Marks'}
                </h4>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#78350f', lineHeight: 1.6 }}>
                  {(isHi ? report.minorFormationsSummaryHi : report.minorFormationsSummaryEn).map((txt, i) => (
                    <li key={`mf-${i}`}>{txt}</li>
                  ))}
                  {(isHi ? report.signsSummaryHi : report.signsSummaryEn).map((txt, i) => (
                    <li key={`sg-${i}`}>{txt}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Indian Anubhav-Siddha Samudrika Yogas & Travel/Health Cautions */}
            {(hastRekhayanSynthesis.yogas.length > 0 || hastRekhayanSynthesis.travelAndCautions.length > 0) && (
              <div style={{ marginBottom: '16px', background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 800, color: '#78350f' }}>
                  {isHi
                    ? 'हस्त-रेखायन अनुभव-सिद्ध योग एवं यात्रा/स्वास्थ्य संकेत'
                    : 'Classical Samudrika Yogas, Overseas Travel & Health Cautions'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {[...hastRekhayanSynthesis.yogas, ...hastRekhayanSynthesis.travelAndCautions].map((yg) => (
                    <div
                      key={yg.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '6px',
                        background: yg.tone === 'auspicious' ? '#f0fdf4' : '#fffbeb',
                        border: `1px solid ${yg.tone === 'auspicious' ? '#bbf7d0' : '#fde68a'}`,
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 800, color: yg.tone === 'auspicious' ? '#166534' : '#92400e', marginBottom: '2px' }}>
                        {isHi ? yg.nameHi : yg.nameEn}
                      </div>
                      <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#6b7280', marginBottom: '4px' }}>
                        {isHi ? yg.basisHi : yg.basisEn}
                      </div>
                      <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--text)', lineHeight: 1.5 }}>
                        {isHi ? yg.meaningHi : yg.meaningEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Vedic Samudrika & Kara-Lakkhana Synthesis */}
            {vedicKaraLakkhana.length > 0 && (
              <div style={{ marginBottom: '16px', background: '#fffdf7', padding: '14px', borderRadius: '8px', border: '1px solid #f59e0b' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 800, color: '#78350f' }}>
                  {isHi
                    ? 'वैदिक सामुद्रिक शास्त्र, कर-लक्खणं एवं अङ्गविद्या फलादेश'
                    : 'Vedic Samudrika Shastra, Kara-Lakkhana & Anga Vidya Findings'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {vedicKaraLakkhana.map((vk) => (
                    <div
                      key={vk.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '6px',
                        background: vk.tone === 'auspicious' ? '#f0fdf4' : '#fffbeb',
                        border: `1px solid ${vk.tone === 'auspicious' ? '#bbf7d0' : '#fde68a'}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: vk.tone === 'auspicious' ? '#166534' : '#92400e' }}>
                          {isHi ? vk.titleHi : vk.titleEn}
                        </span>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: '#6b7280' }}>
                          {isHi ? vk.sourceHi : vk.sourceEn}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--text)', lineHeight: 1.5 }}>
                        {isHi ? vk.detailHi : vk.detailEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Benham Age-Timing Roadmap */}
            <div style={{ background: 'var(--bg-card)', padding: '14px', borderRadius: '8px', border: '1px solid #fef08a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <Calendar size={15} className="text-amber-600" />
                <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 'bold', color: '#78350f' }}>
                  {isHi ? 'बेनहम काल-गणना: आयु-वार जीवन घटनाएँ (४ से ७०+ वर्ष)' : 'Benham & Vedic Age-Timing Roadmap (4–70+ Years)'}
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                {report.sevenYearTimeline.map((band, idx) => (
                  <div key={idx} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #fde68a', background: '#fffdf7' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#b45309' }}>{band.ageBand}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text)', marginTop: '2px', lineHeight: 1.5 }}>
                      {isHi ? band.focusHi : band.focusEn}
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {report.majorTurningPoints.map((tp, idx) => (
                  <div key={`tp-${idx}`} style={{ background: '#fffdf5', border: '1px solid #fde68a', padding: '8px 10px', borderRadius: '6px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <span style={{ background: '#d97706', color: '#ffffff', padding: '2px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {tp.age} {isHi ? 'वर्ष' : 'Yrs'}
                    </span>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)', lineHeight: 1.5 }}>
                      {isHi ? tp.predictionHi : tp.predictionEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DUAL-HAND & KUNDALI SYNC */}
        {reportTab === 'sync' && (
          <div>
            {!dualHandReport && !kundaliSync && (
              <div style={{ padding: '16px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a', fontSize: '12.5px', color: '#78350f' }}>
                {isHi
                  ? 'दोनों हाथों (बायां व दायां) और जन्म कुंडली के मिलान हेतु ऊपर कैमरा/फोटो स्कैनर से अपने बाएं और दाएं दोनों हाथों की फोटो स्कैन करें।'
                  : 'Scan both your Left and Right palm photos above to unlock Dual-Hand Prarabdha vs. Karma comparison and Janam Kundli × Palm Mounts cross-verification.'}
              </div>
            )}

            {dualHandReport && (
              <div style={{ marginBottom: '16px', background: '#fffbeb', padding: '16px', borderRadius: '8px', border: '1.5px solid #d97706' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#78350f' }}>
                    {isHi ? 'दोनों हाथों का तुलनात्मक विश्लेषण (बायां प्रारब्ध बनाम दायां कर्म)' : 'Dual-Hand Comparison (Left Prarabdha vs. Right Karma)'}
                  </h4>
                  <span style={{ background: '#d97706', color: '#fff', padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700 }}>
                    {isHi ? 'प्रारब्ध बनाम पुरुषार्थ' : 'Innate vs. Active'}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#78350f', fontWeight: 600, lineHeight: 1.6 }}>
                  {isHi ? dualHandReport.verdictHi : dualHandReport.verdictEn}
                </p>
                {(isHi ? dualHandReport.highlightsHi : dualHandReport.highlightsEn).length > 0 && (
                  <ul style={{ margin: '8px 0 0', paddingLeft: '18px', fontSize: '12px', color: '#92400e' }}>
                    {(isHi ? dualHandReport.highlightsHi : dualHandReport.highlightsEn).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {kundaliSync && (
              <div style={{ marginBottom: '16px', background: 'var(--bg-card)', padding: '16px', borderRadius: '8px', border: '1.5px solid #f59e0b' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 'bold', color: '#78350f' }}>
                  {isHi ? `जन्म कुंडली × हस्तरेखा पर्वत मिलान (${nativeName})` : `Janam Kundli × Palm Mounts Cross-Check (${nativeName})`}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {kundaliSync.map((item) => (
                    <div key={item.planet} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #fde68a', background: '#fffdf7' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#78350f' }}>
                        <span>{isHi ? item.planetHi : item.planet}</span>
                        <span style={{ fontSize: '11px', color: '#b45309' }}>
                          {isHi ? item.alignmentStatusHi : item.alignmentStatus}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px', lineHeight: 1.45 }}>
                        {isHi ? item.noteHi : item.noteEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1.5px solid #fde68a' }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 'bold', color: '#78350f' }}>
                {isHi
                  ? 'कुंडली + हस्तरेखा जीवन परीक्षक (सरकारी नौकरी, धन-कर्ज, विवाह, मकान व ग्रह-दशा उपाय)'
                  : 'Kundali + Palm Life Checkers (Govt Job, Wealth/Debt, Marriage, Property & Planet Karma)'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {kundaliLifeCheckers.map((chk) => {
                  const bg = chk.tone === 'auspicious' ? '#f0fdf4' : chk.tone === 'caution' ? '#fffbeb' : '#f8fafc';
                  const brd = chk.tone === 'auspicious' ? '#bbf7d0' : chk.tone === 'caution' ? '#fde68a' : '#e2e8f0';
                  const titleClr = chk.tone === 'auspicious' ? '#166534' : chk.tone === 'caution' ? '#92400e' : '#1e293b';
                  return (
                    <div key={chk.id} style={{ padding: '12px', borderRadius: '8px', background: bg, border: `1px solid ${brd}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 800, color: titleClr }}>
                          {isHi ? chk.titleHi : chk.titleEn}
                        </span>
                        <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: '#ffffff', color: titleClr, border: `1px solid ${brd}`, whiteSpace: 'nowrap' }}>
                          {isHi ? chk.verdictHi : chk.verdictEn}
                        </span>
                      </div>
                      <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', marginBottom: '5px' }}>
                        {isHi ? chk.basisHi : chk.basisEn}
                      </div>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)', lineHeight: 1.55 }}>
                        {isHi ? chk.guidanceHi : chk.guidanceEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Full-Screen Easy 1-Finger Line Trace & Tap-to-Place Mount Editor */}
      {traceEditorOpen && scanResult && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: '#0f172a',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Top Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.14)', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setTraceMode('line')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.35)',
                  background: traceMode === 'line' ? '#16a34a' : 'transparent',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {isHi ? 'रेखा बनाएँ (Draw Line)' : 'Trace Lines'}
              </button>
              <button
                type="button"
                onClick={() => setTraceMode('mount')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.35)',
                  background: traceMode === 'mount' ? '#d97706' : 'transparent',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {isHi ? 'पर्वत रखें (Tap Mount)' : 'Tap Mounts'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setTraceEditorOpen(false);
                setIsDrawingStroke(false);
                setLiveStrokePts([]);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                border: 'none',
                background: '#22c55e',
                color: '#052e16',
                fontSize: '12px',
                fontWeight: 800,
              }}
            >
              {isHi ? '✓ सेव' : '✓ Done'}
            </button>
          </div>

          {/* Instruction Hint */}
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#fde68a', padding: '6px 12px', fontWeight: 600 }}>
            {traceMode === 'line'
              ? (isHi ? 'नीचे रेखा चुनें और फोटो पर अपनी 1 उंगली से सीधा रेखा खींच दें' : 'Pick a line below, then swipe 1 finger directly over it on your palm')
              : (isHi ? 'नीचे ग्रह चुनें और फोटो पर उसकी जगह 1 बार टैप करें' : 'Pick a planet mount below, then tap once where it sits on your palm')}
          </div>

          {/* Full-Width Interactive HTML5 Canvas Palm Editor (native touch for Android WebView) */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', minHeight: 0, overflow: 'hidden' }}>
            <div style={{ position: 'relative', width: 'min(94vw, 68vh)', aspectRatio: '1 / 1', borderRadius: '12px', overflow: 'hidden', border: '2px solid #f59e0b', touchAction: 'none', background: '#000' }}>
              <canvas
                ref={traceCanvasRef}
                width={640}
                height={640}
                onTouchStart={(e) => {
                  e.preventDefault();
                  const t = e.touches[0];
                  if (t) handleCanvasStart(t.clientX, t.clientY);
                }}
                onTouchMove={(e) => {
                  e.preventDefault();
                  const t = e.touches[0];
                  if (t) handleCanvasMove(t.clientX, t.clientY);
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  handleCanvasEnd();
                }}
                onTouchCancel={handleCanvasEnd}
                onMouseDown={(e) => handleCanvasStart(e.clientX, e.clientY)}
                onMouseMove={(e) => handleCanvasMove(e.clientX, e.clientY)}
                onMouseUp={handleCanvasEnd}
                onMouseLeave={handleCanvasEnd}
                style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: 'crosshair' }}
              />
            </div>
          </div>

          {/* Bottom Picker Bar */}
          <div style={{ padding: '10px 12px 18px', borderTop: '1px solid rgba(255,255,255,0.14)', background: '#020617' }}>
            {traceMode === 'line' ? (
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', alignItems: 'center' }}>
                {scanResult.lines.map((ln) => {
                  const selected = activeTraceLineId === ln.id;
                  return (
                    <button
                      key={`pick-l-${ln.id}`}
                      type="button"
                      onClick={() => setActiveTraceLineId(ln.id)}
                      style={{
                        flexShrink: 0,
                        padding: '7px 11px',
                        borderRadius: '999px',
                        border: `2px solid ${ln.color}`,
                        background: selected ? ln.color : 'rgba(255,255,255,0.08)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {isHi ? ln.labelHi : ln.labelEn} {ln.points.length >= 2 ? '✓' : ''}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => clearTraceLine(activeTraceLineId)}
                  style={{
                    flexShrink: 0,
                    padding: '7px 11px',
                    borderRadius: '999px',
                    border: '1px solid #f87171',
                    background: 'rgba(239, 68, 68, 0.2)',
                    color: '#fecaca',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  {isHi ? 'साफ़ करें' : 'Clear'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px' }}>
                {scanResult.mounts.map((m) => {
                  const selected = activeTraceMountId === m.id;
                  return (
                    <button
                      key={`pick-m-${m.id}`}
                      type="button"
                      onClick={() => setActiveTraceMountId(m.id)}
                      style={{
                        flexShrink: 0,
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: selected ? '2px solid #fde047' : '1px solid rgba(255,255,255,0.35)',
                        background: selected ? '#d97706' : 'rgba(255,255,255,0.08)',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {isHi ? m.planetHi : m.planetEn}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
