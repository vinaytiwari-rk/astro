import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  PenTool,
  Printer,
  RotateCcw,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { scanHandwritingOffline, type GraphologyCvResult } from '../../astro/graphologyCv';
import {
  computeGraphologyReading,
  computeKundaliGraphologySync,
  DEFAULT_GRAPHOLOGY_INPUT,
  LETTER_TRAIT_LABELS,
  type BaselineType,
  type ConnectingStrokeType,
  type GraphologyInput,
  type LetterTraitId,
  type LetterWidthType,
  type LineSpacingType,
  type MarginType,
  type MovementType,
  type PenLiftsQualityType,
  type PenPressureType,
  type SignatureExtraId,
  type SignatureStyleType,
  type SlantType,
  type SpacingType,
  type TallShortRatioType,
  type WordEndingType,
  type WritingInstrumentType,
  type WritingPositionType,
  type WritingSizeType,
  type WritingSpeedType,
  type ZoneDominanceType,
} from '../../astro/graphologyEngine';
import type { ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerAppPrint } from '../../utils/printHelper';

interface GraphologyViewProps {
  chart: ChartData;
}

export const GraphologyView: React.FC<GraphologyViewProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const nativeName = chart.input.name || (isHi ? 'जातक' : 'Native');

  const [mode, setMode] = useState<'scanner' | 'manual'>('scanner');
  const [selectedSample, setSelectedSample] = useState<'handwriting' | 'signature' | null>(null);
  const [input, setInput] = useState<GraphologyInput>(DEFAULT_GRAPHOLOGY_INPUT);
  const [hasManualInput, setHasManualInput] = useState(false);
  const [cvResult, setCvResult] = useState<GraphologyCvResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [reportTab, setReportTab] = useState<'profile' | 'signature' | 'therapy' | 'sync'>('profile');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const applyCvResult = (res: GraphologyCvResult): boolean => {
    if (!res.quality.isUsable) {
      setCvResult(null);
      setScanError(
        isHi
          ? (res.quality.warningHi ?? 'कोई स्पष्ट लिखावट या हस्ताक्षर नहीं मिला।')
          : (res.quality.warningEn ?? 'No clear handwriting or signature detected.'),
      );
      return false;
    }
    setScanError(null);
    setCvResult(res);
    setInput((prev) => ({
      ...prev,
      ...res.detectedInput,
      signatureExtras: res.detectedInput.signatureExtras?.length ? res.detectedInput.signatureExtras : prev.signatureExtras,
    }));
    return true;
  };

  const startLiveCamera = async () => {
    setScanError(null);
    if (!selectedSample) {
      setScanError(
        isHi
          ? 'कृपया पहले "हस्तलेखन (Handwriting)" या "हस्ताक्षर (Signature)" चुनें।'
          : 'Please select Handwriting Sample or Signature first (tap again to unselect).',
      );
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setScanError(isHi ? 'लाइव कैमरा उपलब्ध नहीं है। कृपया फोटो अपलोड करें।' : 'Live camera unavailable. Please upload a photo.');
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
      setScanError(isHi ? 'कैमरा अनुमति नहीं मिली। कृपया फोटो अपलोड करें।' : 'Camera permission denied. Please use photo upload.');
    }
  };

  const captureFromCamera = () => {
    if (!videoRef.current || !selectedSample) return;
    try {
      const res = scanHandwritingOffline(videoRef.current, selectedSample);
      if (applyCvResult(res)) stopCamera();
    } catch {
      setScanError(isHi ? 'फोटो स्कैन करने में त्रुटि हुई।' : 'Failed to scan camera frame.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSample) return;
    setScanError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const res = scanHandwritingOffline(img, selectedSample);
          applyCvResult(res);
        } catch {
          setScanError(isHi ? 'फोटो प्रोसेस करने में त्रुटि हुई।' : 'Failed to process image.');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateInput = <K extends keyof GraphologyInput>(k: K, v: GraphologyInput[K]) => {
    setHasManualInput(true);
    setInput((prev) => ({ ...prev, [k]: v }));
  };

  const toggleLetterTrait = (id: LetterTraitId) => {
    setHasManualInput(true);
    setInput((prev) => ({
      ...prev,
      letterTraits: prev.letterTraits.includes(id)
        ? prev.letterTraits.filter((x) => x !== id)
        : [...prev.letterTraits, id],
    }));
  };

  const toggleSigExtra = (id: SignatureExtraId) => {
    setHasManualInput(true);
    setInput((prev) => ({
      ...prev,
      signatureExtras: prev.signatureExtras.includes(id)
        ? prev.signatureExtras.filter((x) => x !== id)
        : [...prev.signatureExtras, id],
    }));
  };

  const handleReset = () => {
    stopCamera();
    setSelectedSample(null);
    setCvResult(null);
    setScanError(null);
    setHasManualInput(false);
    setInput(DEFAULT_GRAPHOLOGY_INPUT);
  };

  const showReading = Boolean(cvResult || hasManualInput);
  const report = useMemo(() => computeGraphologyReading(input), [input]);
  const kundaliSync = useMemo(() => computeKundaliGraphologySync(chart, input), [chart, input]);

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '16px' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          border: '1.5px solid #f59e0b',
          borderRadius: '14px',
          padding: '18px 20px',
          marginBottom: '18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <PenTool size={20} color="#b45309" />
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 900, color: '#78350f' }}>
              {isHi
                ? 'ग्राफोलॉजी — हस्तलेखन, हस्ताक्षर विश्लेषण एवं ग्राफोथेरेपी'
                : 'Graphology — Handwriting, Signature Analysis & Graphotherapy'}
            </h1>
          </div>
          <p style={{ margin: 0, fontSize: '12.5px', color: '#92400e' }}>
            {isHi
              ? `जातक: ${nativeName} | 100% ऑफलाइन विश्लेषण (Bart Baggett, D. John Antony & Sheila Lowe के शास्त्रीय नियमों पर आधारित)`
              : `Native: ${nativeName} | 100% Offline Analysis (Baseline, Slant, Zones, Signature & 21–66 Day Graphotherapy)`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }} className="no-print">
          <button
            type="button"
            onClick={() => void triggerAppPrint(`AV Astro Vibe - Graphology (${nativeName})`)}
            style={{
              background: '#ffffff',
              color: '#78350f',
              border: '1px solid #d97706',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '12px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <Printer size={14} />
            <span>{isHi ? 'प्रिंट' : 'Print'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              background: '#fef2f2',
              color: '#991b1b',
              border: '1px solid #fca5a5',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '12px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={14} />
            <span>{isHi ? 'रीसेट' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }} className="no-print">
        <button
          type="button"
          onClick={() => setMode('scanner')}
          style={{
            padding: '9px 16px',
            borderRadius: '10px',
            fontWeight: 800,
            fontSize: '13px',
            border: mode === 'scanner' ? '2px solid #b45309' : '1px solid #e2e8f0',
            background: mode === 'scanner' ? '#b45309' : '#ffffff',
            color: mode === 'scanner' ? '#ffffff' : '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            cursor: 'pointer',
          }}
        >
          <Camera size={15} />
          <span>{isHi ? 'कैमरा / फोटो स्कैनर (100% फ्री)' : 'Camera / Photo Scanner (100% Free)'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setMode('manual');
          }}
          style={{
            padding: '9px 16px',
            borderRadius: '10px',
            fontWeight: 800,
            fontSize: '13px',
            border: mode === 'manual' ? '2px solid #b45309' : '1px solid #e2e8f0',
            background: mode === 'manual' ? '#b45309' : '#ffffff',
            color: mode === 'manual' ? '#ffffff' : '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            cursor: 'pointer',
          }}
        >
          <Sparkles size={15} />
          <span>{isHi ? 'मैनुअल ग्राफोलॉजी विशेषज्ञ' : 'Manual Trait & Signature Builder'}</span>
        </button>
      </div>

      {/* Scanner Panel */}
      {mode === 'scanner' && (
        <section
          className="no-print"
          style={{
            background: '#ffffff',
            border: '2px solid #f59e0b',
            borderRadius: '12px',
            padding: '18px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#78350f' }}>
                {isHi ? 'सफेद कागज़ पर लिखावट या हस्ताक्षर स्कैन करें' : 'Scan Handwriting or Signature on White Paper'}
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748b' }}>
                {isHi
                  ? 'पहले नीचे से प्रकार चुनें (दोबारा टैप करने पर unselect होगा)। सादा कागज़ होने पर स्कैन स्वीकार नहीं होगा।'
                  : 'Tap once to select Sample Type, tap again to unselect. Blank paper is automatically rejected.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  if (selectedSample === 'handwriting') {
                    setSelectedSample(null);
                    if (cameraOpen) stopCamera();
                  } else {
                    setScanError(null);
                    setSelectedSample('handwriting');
                  }
                }}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: selectedSample === 'handwriting' ? '1.5px solid #92400e' : '1px solid #cbd5e1',
                  background: selectedSample === 'handwriting' ? '#d97706' : '#ffffff',
                  color: selectedSample === 'handwriting' ? '#ffffff' : '#334155',
                  cursor: 'pointer',
                }}
              >
                {isHi ? 'हस्तलेखन (Handwriting)' : 'Handwriting Sample'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedSample === 'signature') {
                    setSelectedSample(null);
                    if (cameraOpen) stopCamera();
                  } else {
                    setScanError(null);
                    setSelectedSample('signature');
                  }
                }}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: selectedSample === 'signature' ? '1.5px solid #92400e' : '1px solid #cbd5e1',
                  background: selectedSample === 'signature' ? '#d97706' : '#ffffff',
                  color: selectedSample === 'signature' ? '#ffffff' : '#334155',
                  cursor: 'pointer',
                }}
              >
                {isHi ? 'हस्ताक्षर (Signature)' : 'Signature Sample'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={cameraOpen ? captureFromCamera : startLiveCamera}
              style={{
                background: '#b45309',
                color: '#ffffff',
                border: 'none',
                padding: '9px 15px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Video size={15} />
              <span>{cameraOpen ? (isHi ? 'फोटो कैप्चर करें' : 'Capture & Analyze') : (isHi ? 'लाइव कैमरा खोलें' : 'Open Live Camera')}</span>
            </button>
            {cameraOpen && (
              <button
                type="button"
                onClick={stopCamera}
                style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  border: '1px solid #fca5a5',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <X size={15} />
                <span>{isHi ? 'बंद करें' : 'Close'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!selectedSample) {
                  setScanError(isHi ? 'कृपया पहले हस्तलेखन या हस्ताक्षर चुनें।' : 'Please select Handwriting or Signature first.');
                  return;
                }
                fileInputRef.current?.click();
              }}
              style={{
                background: '#fffbeb',
                color: '#78350f',
                border: '1.5px solid #d97706',
                padding: '9px 15px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Upload size={15} />
              <span>{isHi ? 'फोटो अपलोड करें' : 'Upload Photo'}</span>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} style={{ display: 'none' }} />
          </div>

          {scanError && (
            <div style={{ padding: '10px 12px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', fontSize: '12px', marginBottom: '12px' }}>
              {scanError}
            </div>
          )}

          {cameraOpen && (
            <div style={{ position: 'relative', maxWidth: '340px', margin: '0 auto 14px', borderRadius: '12px', overflow: 'hidden', border: '2px solid #d97706', background: '#000' }}>
              <video ref={videoRef} playsInline muted style={{ width: '100%', display: 'block', aspectRatio: '1 / 1', objectFit: 'cover' }} />
              <div
                style={{
                  position: 'absolute',
                  inset: '14%',
                  border: '2px dashed #fbbf24',
                  borderRadius: '10px',
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  paddingBottom: '8px',
                }}
              >
                <span style={{ background: 'rgba(0,0,0,0.65)', color: '#fef3c7', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '6px' }}>
                  {selectedSample === 'signature'
                    ? (isHi ? 'हस्ताक्षर इस बॉक्स में रखें' : 'Align Signature Inside Box')
                    : (isHi ? '३–५ पंक्तियाँ इस बॉक्स में रखें' : 'Align 3–5 Written Lines Inside Box')}
                </span>
              </div>
            </div>
          )}

          {cvResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div>
                <img
                  src={cvResult.annotatedDataUrl}
                  alt="Analyzed handwriting"
                  style={{ width: '100%', maxWidth: '290px', borderRadius: '10px', border: '2px solid #d97706' }}
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setCvResult(null);
                      void startLiveCamera();
                    }}
                    style={{
                      background: '#b45309',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <RotateCcw size={13} />
                    <span>{isHi ? 'दोबारा कैप्चर (Recapture)' : 'Recapture'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      background: '#fffbeb',
                      color: '#78350f',
                      border: '1px solid #d97706',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={13} />
                    <span>{isHi ? 'नई फोटो' : 'New Upload'}</span>
                  </button>
                </div>
              </div>
              <div style={{ background: '#fffbeb', padding: '12px', borderRadius: '8px', border: '1px solid #fde68a', fontSize: '12px', color: '#78350f', lineHeight: 1.7 }}>
                <div style={{ fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="#16a34a" />
                  <span>{isHi ? 'स्कैन से मापे गए वास्तविक मान:' : 'Measured Geometric Parameters:'}</span>
                </div>
                <div>• {isHi ? 'आधार-रेखा कोण:' : 'Baseline Slope:'} <strong>{cvResult.baselineAngleDeg}°</strong> ({input.baseline.replace(/_/g, ' ')})</div>
                <div>• {isHi ? 'अक्षर झुकाव (Slant):' : 'Stroke Slant:'} <strong>{cvResult.slantAngleDeg}°</strong> ({input.slant.replace(/_/g, ' ')})</div>
                <div>• {isHi ? 'बायाँ / दायाँ हाशिया:' : 'Left / Right Margin:'} <strong>{cvResult.leftMarginPct}% / {cvResult.rightMarginPct}%</strong></div>
                <div>• {isHi ? 'पेन दबाव व स्याही:' : 'Pressure & Ink:'} <strong>{input.pressure} ({cvResult.quality.inkCoveragePct}%)</strong></div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Manual Graphology Builder (Also usable to refine CV results!) */}
      <details open={mode === 'manual'} style={{ marginBottom: '20px', background: '#fffdf7', border: '1px solid #fde68a', borderRadius: '10px', padding: '14px' }} className="no-print">
        <summary style={{ fontWeight: 800, fontSize: '13px', color: '#78350f', cursor: 'pointer' }}>
          {mode === 'manual'
            ? (isHi ? 'हस्तलेखन व हस्ताक्षर लक्षण चुनें (Manual Assessment)' : 'Select Handwriting & Signature Traits (Manual Assessment)')
            : (isHi ? 'वैकल्पिक: अक्षर व हस्ताक्षर के बारीक लक्षण जोड़ें (t-bar, i-dot, Signature)' : 'Optional: Fine-Tune Letter & Signature Traits (t-bar, i-dot, Signature)')}
        </summary>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'आधार-रेखा (Baseline)' : 'Baseline'}</label>
            <select value={input.baseline} onChange={(e) => updateInput('baseline', e.target.value as BaselineType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="straight_stable">{isHi ? 'सीधी व स्थिर' : 'Straight / Stable'}</option>
              <option value="ascending_optimistic">{isHi ? 'ऊपर उठती (आशावादी)' : 'Ascending (Optimistic)'}</option>
              <option value="descending_fatigued">{isHi ? 'नीचे गिरती (थकान)' : 'Descending (Fatigued)'}</option>
              <option value="convex_quitter">{isHi ? 'उत्तल (उठकर गिरना)' : 'Convex (Rises then Drops)'}</option>
              <option value="concave_resilient">{isHi ? 'अवतल (गिरकर उठना)' : 'Concave (Dips then Rises)'}</option>
              <option value="erratic_moody">{isHi ? 'लहराती / अस्थिर' : 'Erratic / Moody'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'झुकाव (Slant)' : 'Emotional Slant'}</label>
            <select value={input.slant} onChange={(e) => updateInput('slant', e.target.value as SlantType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="vertical_ab">{isHi ? 'सीधा (AB — तर्क प्रधान)' : 'Vertical (AB — Logical)'}</option>
              <option value="moderate_right_cd">{isHi ? 'हल्का दायाँ (CD — संतुलित)' : 'Moderate Right (CD — Ambivert)'}</option>
              <option value="strong_right_de">{isHi ? 'गहरा दायाँ (DE — भावुक)' : 'Strong Right (DE — Expressive)'}</option>
              <option value="leftward_fa">{isHi ? 'बायाँ झुकाव (FA — अंतर्मुखी)' : 'Leftward (FA — Reserved)'}</option>
              <option value="variable_mixed">{isHi ? 'परिवर्तनशील' : 'Variable / Mixed'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'आकार (Size)' : 'Writing Size'}</label>
            <select value={input.size} onChange={(e) => updateInput('size', e.target.value as WritingSizeType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="large">{isHi ? 'बड़ा (व्यापक दृष्टि)' : 'Large (Expressive)'}</option>
              <option value="medium">{isHi ? 'मध्यम (संतुलित)' : 'Medium (Balanced)'}</option>
              <option value="small">{isHi ? 'छोटा (एकाग्रता)' : 'Small (Concentration)'}</option>
              <option value="microscopic">{isHi ? 'अति सूक्ष्म' : 'Microscopic'}</option>
              <option value="mixed">{isHi ? 'मिश्रित' : 'Mixed Size'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'पेन दबाव (Pressure)' : 'Pen Pressure'}</label>
            <select value={input.pressure} onChange={(e) => updateInput('pressure', e.target.value as PenPressureType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="heavy">{isHi ? 'गहरा दबाव' : 'Heavy'}</option>
              <option value="medium_healthy">{isHi ? 'मध्यम व स्वस्थ' : 'Medium (Healthy)'}</option>
              <option value="light">{isHi ? 'हल्का दबाव' : 'Light'}</option>
              <option value="uneven">{isHi ? 'असमान' : 'Uneven'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'हाशिया (Margins)' : 'Margins'}</label>
            <select value={input.margin} onChange={(e) => updateInput('margin', e.target.value as MarginType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="balanced_all_around">{isHi ? 'संतुलित चारों ओर' : 'Balanced All Around'}</option>
              <option value="wide_left">{isHi ? 'चौड़ा बायाँ हाशिया' : 'Wide Left Margin'}</option>
              <option value="narrow_left">{isHi ? 'संकरा बायाँ हाशिया' : 'Narrow Left Margin'}</option>
              <option value="crushed_right">{isHi ? 'दायाँ किनारा सटा हुआ' : 'Crushed Right Margin'}</option>
              <option value="no_margins">{isHi ? 'कोई हाशिया नहीं' : 'No Margins'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'अक्षर व शब्द दूरी' : 'Spacing'}</label>
            <select value={input.spacing} onChange={(e) => updateInput('spacing', e.target.value as SpacingType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="balanced">{isHi ? 'संतुलित' : 'Balanced'}</option>
              <option value="wide_words">{isHi ? 'शब्दों में अधिक दूरी' : 'Wide Word Spacing'}</option>
              <option value="narrow_cramped">{isHi ? 'संकरी / भरी दूरी' : 'Narrow / Cramped'}</option>
              <option value="wide_letters">{isHi ? 'अक्षरों में अधिक दूरी' : 'Wide Letter Spacing'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'प्रमुख क्षेत्र (Zones)' : 'Zone Dominance'}</label>
            <select value={input.dominantZone} onChange={(e) => updateInput('dominantZone', e.target.value as ZoneDominanceType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="balanced_zones">{isHi ? 'तीनों क्षेत्र संतुलित' : 'Balanced Three Zones'}</option>
              <option value="upper_dominant">{isHi ? 'ऊपरी क्षेत्र (विचार/आदर्श)' : 'Upper Dominant (Ideals)'}</option>
              <option value="middle_dominant">{isHi ? 'मध्य क्षेत्र (सामाजिक)' : 'Middle Dominant (Social)'}</option>
              <option value="lower_dominant">{isHi ? 'निचला क्षेत्र (भौतिक/ऊर्जा)' : 'Lower Dominant (Physical)'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'जोड़ शैली (Connectors)' : 'Connecting Strokes'}</label>
            <select value={input.connectingStrokes} onChange={(e) => updateInput('connectingStrokes', e.target.value as ConnectingStrokeType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="garlands">{isHi ? 'गार्लैंड (U-आकार — मिलनसार)' : 'Garlands (Warm)'}</option>
              <option value="arcades">{isHi ? 'आर्केड (मेहराब — औपचारिक)' : 'Arcades (Formal)'}</option>
              <option value="angles">{isHi ? 'कोणीय (तीव्र/विश्लेषक)' : 'Angles (Analytical)'}</option>
              <option value="threading">{isHi ? 'थ्रेडिंग (तेज गति)' : 'Threading (Fast)'}</option>
              <option value="wavyline">{isHi ? 'वेवीलाइन (परिपक्व व लचीला मिश्रण)' : 'Wavyline (Versatile Mix)'}</option>
              <option value="print_cursive_mix">{isHi ? 'प्रिंट-कर्सिव मिश्रित' : 'Print–Cursive Mix'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'अक्षर चौड़ाई (Width)' : 'Letter Width'}</label>
            <select value={input.letterWidth ?? 'normal'} onChange={(e) => updateInput('letterWidth', e.target.value as LetterWidthType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="normal">{isHi ? 'सामान्य (संतुलित)' : 'Normal (Balanced)'}</option>
              <option value="wide">{isHi ? 'चौड़े अक्षर (महत्वाकांक्षा)' : 'Wide Letters (Open/Ambitious)'}</option>
              <option value="narrow">{isHi ? 'संकुचित अक्षर (संयम/एकाग्रता)' : 'Narrow Letters (Caution/Focus)'}</option>
              <option value="alternating">{isHi ? 'परिवर्तनशील चौड़ाई' : 'Alternating Width'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'पंक्तियों के बीच दूरी' : 'Line Spacing'}</label>
            <select value={input.lineSpacing ?? 'normal'} onChange={(e) => updateInput('lineSpacing', e.target.value as LineSpacingType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="normal">{isHi ? 'सामान्य (व्यवस्थित सोच)' : 'Normal (Clear Thinking)'}</option>
              <option value="crowded_tangled">{isHi ? 'सटी / उलझी पंक्तियाँ' : 'Crowded / Tangled Lines'}</option>
              <option value="far_apart">{isHi ? 'अधिक दूर पंक्तियाँ' : 'Far-Apart Lines (Isolated)'}</option>
              <option value="irregular">{isHi ? 'असमान दूरी' : 'Irregular Line Spacing'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'शब्दों का अंत (Word Ending)' : 'Word-Ending Trend'}</label>
            <select value={input.wordEnding ?? 'steady'} onChange={(e) => updateInput('wordEnding', e.target.value as WordEndingType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="steady">{isHi ? 'स्थिर आकार' : 'Steady Size'}</option>
              <option value="decreasing">{isHi ? 'अंत में छोटा होना (कूटनीति)' : 'Decreasing (Tact / Waning)'}</option>
              <option value="increasing">{isHi ? 'अंत में बड़ा होना (प्रभाव)' : 'Increasing (Self-Assertion)'}</option>
              <option value="widening">{isHi ? 'अंत में चौड़ा होना' : 'Widening Endings'}</option>
              <option value="narrowing">{isHi ? 'अंत में संकुचित होना' : 'Narrowing (Restraint)'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'लेखन गति (Speed)' : 'Writing Speed'}</label>
            <select value={input.writingSpeed ?? 'average_calm'} onChange={(e) => updateInput('writingSpeed', e.target.value as WritingSpeedType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="average_calm">{isHi ? 'मध्यम (शांत व संतुलित मन)' : 'Average (Calm & Balanced)'}</option>
              <option value="fast_mind">{isHi ? 'तेज गति (तीव्र विचार)' : 'Fast (Quick Mind)'}</option>
              <option value="slow_deliberate">{isHi ? 'धीमी / सचेत (सतर्क व सटीक)' : 'Slow (Careful & Methodical)'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'लेखन मुद्रा (Posture)' : 'Writing Position (Posture)'}</label>
            <select value={input.writingPosition ?? 'seated_desk'} onChange={(e) => updateInput('writingPosition', e.target.value as WritingPositionType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="seated_desk">{isHi ? 'मेज़-कुर्सी पर बैठकर (मानक)' : 'Seated at Desk (Standard)'}</option>
              <option value="standing_unsupported">{isHi ? 'खड़े होकर / बिना सहारे' : 'Standing / Unsupported'}</option>
              <option value="lying_reclined">{isHi ? 'लेटकर / झुककर' : 'Lying / Reclined'}</option>
              <option value="hurried_on_lap">{isHi ? 'गोद में रखकर / जल्दबाज़ी में' : 'On Lap / Hurried'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'लेखन उपकरण (Pen Type)' : 'Writing Instrument'}</label>
            <select value={input.writingInstrument ?? 'ballpoint'} onChange={(e) => updateInput('writingInstrument', e.target.value as WritingInstrumentType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="ballpoint">{isHi ? 'बॉलपॉइंट पेन' : 'Ballpoint Pen'}</option>
              <option value="gel_roller">{isHi ? 'जेल / रोलरबॉल पेन' : 'Gel / Rollerball Pen'}</option>
              <option value="fountain_nib">{isHi ? 'फाउंटेन / निब पेन' : 'Fountain / Nib Pen'}</option>
              <option value="marker_felt">{isHi ? 'मार्कर / फेल्ट-टिप' : 'Marker / Felt-Tip'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'लेखन गति-तंत्र (Movement)' : 'Writing Movement'}</label>
            <select value={input.movementType ?? 'forearm_smooth'} onChange={(e) => updateInput('movementType', e.target.value as MovementType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="forearm_smooth">{isHi ? 'अग्रबाहु/कोहनी गति (सहज व तेज)' : 'Forearm / Elbow (Smooth & Rapid)'}</option>
              <option value="wrist_inclined">{isHi ? 'कलाई गति (झुकी व तेज)' : 'Wrist Movement (Inclined)'}</option>
              <option value="finger_restricted">{isHi ? 'उँगली गति (सीमित व ठहराव)' : 'Finger Movement (Restricted)'}</option>
              <option value="shoulder_broad">{isHi ? 'कंधे की गति (बड़े स्ट्रोक्स)' : 'Shoulder / Full-Arm'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'लंबाई अनुपात (Tall/Short Ratio)' : 'Tall / Short Letter Ratio'}</label>
            <select value={input.tallShortRatio ?? 'normal_copybook'} onChange={(e) => updateInput('tallShortRatio', e.target.value as TallShortRatioType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="normal_copybook">{isHi ? 'सामान्य अनुपात (संतुलित)' : 'Normal Copybook Ratio'}</option>
              <option value="high_tall_ratio">{isHi ? 'उच्च अनुपात (ऊँचे लूप्स)' : 'High Ratio (Extended Loops)'}</option>
              <option value="low_compact_ratio">{isHi ? 'संकुचित अनुपात (व्यावहारिक)' : 'Low / Compact Ratio'}</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'पेन-लिफ्ट व लाइन गुणवत्ता' : 'Pen Lifts & Line Quality'}</label>
            <select value={input.penLiftsQuality ?? 'natural_fluent'} onChange={(e) => updateInput('penLiftsQuality', e.target.value as PenLiftsQualityType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="natural_fluent">{isHi ? 'सहज व प्रवाहमय (Natural Fluent)' : 'Natural & Fluent'}</option>
              <option value="frequent_lifts_hesitation">{isHi ? 'बार-बार पेन उठाना / ठहराव' : 'Frequent Pen Lifts / Hesitation'}</option>
              <option value="patching_retouching">{isHi ? 'पैचिंग / दोबारा कलम चलाना' : 'Patching / Retouching'}</option>
              <option value="tremor_slow_drawn">{isHi ? 'धीमी / कंपनयुक्त / खींची रेखा' : 'Slow / Tremulous / Drawn'}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '3px' }}>{isHi ? 'हस्ताक्षर शैली (Signature Style)' : 'Signature Style'}</label>
            <select value={input.signatureStyle} onChange={(e) => updateInput('signatureStyle', e.target.value as SignatureStyleType)} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #fcd34d', fontSize: '12px' }}>
              <option value="matches_writing">{isHi ? 'लिखावट के समान (प्रामाणिक)' : 'Matches Writing (Authentic)'}</option>
              <option value="larger_than_writing">{isHi ? 'लिखावट से बड़ा (महत्वाकांक्षा)' : 'Larger than Writing (Ambitious)'}</option>
              <option value="smaller_than_writing">{isHi ? 'लिखावट से छोटा (विनम्र)' : 'Smaller than Writing (Modest)'}</option>
              <option value="ascending_sig">{isHi ? 'ऊपर उठता हस्ताक्षर' : 'Ascending Signature'}</option>
              <option value="descending_sig">{isHi ? 'नीचे जाता हस्ताक्षर' : 'Descending Signature'}</option>
              <option value="legible_sig">{isHi ? 'स्पष्ट पठनीय' : 'Clear Legible'}</option>
              <option value="illegible_sig">{isHi ? 'अस्पष्ट / शैलीगत' : 'Illegible / Stylized'}</option>
            </select>
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '4px' }}>{isHi ? 'हस्ताक्षर विशेष चिह्न:' : 'Signature Markings:'}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(
                [
                  { id: 'underscored', en: 'Underscored', hi: 'नीचे रेखा' },
                  { id: 'strikethrough_slash', en: 'Name Slashed/Crossed', hi: 'नाम कटा हुआ' },
                  { id: 'end_period', en: 'Period After Name', hi: 'अंत में बिंदु' },
                  { id: 'large_capitals', en: 'Large Capitals', hi: 'बड़े प्रथम अक्षर' },
                  { id: 'creative_flourish', en: 'Creative Flourish', hi: 'कलात्मक घुमाव' },
                ] as Array<{ id: SignatureExtraId; en: string; hi: string }>
              ).map((ex) => {
                const active = input.signatureExtras.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleSigExtra(ex.id)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: '14px',
                      fontSize: '11px',
                      fontWeight: 700,
                      border: active ? '1.5px solid #b45309' : '1px solid #cbd5e1',
                      background: active ? '#fde68a' : '#ffffff',
                      color: active ? '#78350f' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {active ? '✓ ' : ''}{isHi ? ex.hi : ex.en}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#78350f', marginBottom: '5px' }}>
            {isHi ? 'विशेष अक्षर लक्षण (t-bar, i-dot, m/n, o/a, y/g):' : 'Specific Letter Traits (t-bar, i-dot, m/n, o/a, y/g):'}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(Object.keys(LETTER_TRAIT_LABELS) as LetterTraitId[]).map((tid) => {
              const active = input.letterTraits.includes(tid);
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => toggleLetterTrait(tid)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: '14px',
                    fontSize: '11px',
                    fontWeight: 700,
                    border: active ? '1.5px solid #92400e' : '1px solid #cbd5e1',
                    background: active ? '#fed7aa' : '#ffffff',
                    color: active ? '#7c2d12' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {active ? '✓ ' : ''}{isHi ? LETTER_TRAIT_LABELS[tid].hi : LETTER_TRAIT_LABELS[tid].en}
                </button>
              );
            })}
          </div>
        </div>
      </details>

      {/* Honest Empty State before scan or manual input */}
      {!showReading && (
        <div
          style={{
            padding: '28px 20px',
            borderRadius: '12px',
            background: '#fffbeb',
            border: '2px dashed #f59e0b',
            textAlign: 'center',
            color: '#78350f',
          }}
        >
          <div style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>
            {isHi
              ? 'फलादेश देखने के लिए हस्तलेखन या हस्ताक्षर की फोटो स्कैन करें (या मैनुअल विकल्प चुनें)'
              : 'Scan your Handwriting / Signature photo above (or use the Manual Trait Builder) to view your Graphology Reading'}
          </div>
          <div style={{ fontSize: '12.5px', color: '#92400e' }}>
            {isHi
              ? 'बिना लिखावट/हस्ताक्षर देखे कोई भी अनुमानित या नकली फलादेश नहीं दिखाया जाता।'
              : 'No pre-filled or placeholder analysis is displayed until real handwriting or trait input is provided.'}
          </div>
        </div>
      )}

      {/* 4-Tab Report */}
      {showReading && (
        <div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }} className="no-print">
            {(
              [
                { id: 'profile', en: '1. Personality Profile (6 Domains)', hi: '१. व्यक्तित्व विश्लेषण (६ क्षेत्र)' },
                { id: 'signature', en: '2. Signature & Letter Traits', hi: '२. हस्ताक्षर व अक्षर लक्षण' },
                { id: 'therapy', en: '3. Graphotherapy (21–66 Days)', hi: '३. ग्राफोथेरेपी (२१–६६ दिन उपाय)' },
                { id: 'sync', en: '4. Kundali × Graphology Sync', hi: '४. कुंडली × ग्राफोलॉजी मिलान' },
              ] as const
            ).map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setReportTab(tb.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 800,
                  border: reportTab === tb.id ? '1.5px solid #b45309' : '1px solid #e2e8f0',
                  background: reportTab === tb.id ? '#fef3c7' : '#ffffff',
                  color: reportTab === tb.id ? '#78350f' : '#475569',
                  cursor: 'pointer',
                }}
              >
                {isHi ? tb.hi : tb.en}
              </button>
            ))}
          </div>

          {reportTab === 'profile' && (
            <div className="space-y-4">
              <div style={{ background: '#fffdf7', border: '1.5px solid #f59e0b', borderRadius: '8px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#78350f', marginBottom: '8px' }}>
                  {isHi
                    ? 'शास्त्रीय ग्राफोलॉजी के ३ स्तंभ: सामान्य लक्षण, विशिष्ट लक्षण एवं संयुक्त परिणाम'
                    : 'Three Pillars of Graphology: General Signs, Particular Signs & Resultants'}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div style={{ padding: '10px', borderRadius: '6px', background: '#fffbeb', border: '1px solid #fde68a' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#92400e', marginBottom: '4px' }}>
                      {isHi ? '१. सामान्य लक्षण (General Signs)' : '1. General Signs'}
                    </div>
                    <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--text)', lineHeight: 1.5 }}>
                      {isHi ? report.threeSections.generalSignsHi : report.threeSections.generalSignsEn}
                    </p>
                  </div>
                  <div style={{ padding: '10px', borderRadius: '6px', background: '#fffbeb', border: '1px solid #fde68a' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#92400e', marginBottom: '4px' }}>
                      {isHi ? '२. विशिष्ट लक्षण (Particular Signs)' : '2. Particular Signs'}
                    </div>
                    <p style={{ margin: 0, fontSize: '11.5px', color: 'var(--text)', lineHeight: 1.5 }}>
                      {isHi ? report.threeSections.particularSignsHi : report.threeSections.particularSignsEn}
                    </p>
                  </div>
                  <div style={{ padding: '10px', borderRadius: '6px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#166534', marginBottom: '4px' }}>
                      {isHi ? '३. संयुक्त परिणाम (Resultants)' : '3. Resultants'}
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '11.5px', color: '#1e293b', lineHeight: 1.5 }}>
                      {(isHi ? report.threeSections.resultantsHi : report.threeSections.resultantsEn).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px 14px', fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1e293b', marginBottom: '6px' }}>
                  {isHi
                    ? 'फोरेंसिक संदर्भ, लेखन मुद्रा व उपकरण संतुलन (ACE-V / ASB 070)'
                    : 'Forensic Context, Posture & Instrument Calibration (ACE-V / ASB 070)'}
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <strong>{isHi ? 'मुद्रा व पेन प्रभाव: ' : 'Posture & Pen Impact: '}</strong>
                  {isHi ? report.forensicContext.postureAndToolNoteHi : report.forensicContext.postureAndToolNoteEn}
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <strong>{isHi ? 'वर्ग बनाम व्यक्तिगत लक्षण: ' : 'Class vs. Individual (F-V-C-R): '}</strong>
                  {isHi ? report.forensicContext.classVsIndividualHi : report.forensicContext.classVsIndividualEn}
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <strong>{isHi ? 'गति व 5S प्रोफ़ाइल: ' : 'Movement & 5S Profile: '}</strong>
                  {isHi ? report.forensicContext.movementAnd5SHi : report.forensicContext.movementAnd5SEn}
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <strong>{isHi ? 'पेन-लिफ्ट व सेगमेंटेशन: ' : 'Pen Lifts & Segmentation: '}</strong>
                  {isHi ? report.forensicContext.penLiftAndSegmentationHi : report.forensicContext.penLiftAndSegmentationEn}
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <strong>{isHi ? '३ वैज्ञानिक शाखाएँ: ' : '3 Scientific Branches: '}</strong>
                  {isHi ? report.forensicContext.umbrellaLanesHi : report.forensicContext.umbrellaLanesEn}
                </div>
                <div style={{ marginBottom: '4px', color: '#475569' }}>
                  {isHi ? report.forensicContext.reproductionNoticeHi : report.forensicContext.reproductionNoticeEn}
                </div>
                <div style={{ color: '#475569' }}>
                  {isHi ? report.forensicContext.lineQualityCaveatHi : report.forensicContext.lineQualityCaveatEn}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.domains.map((dm) => (
                <div key={dm.id} style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '14px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#78350f', marginBottom: '3px' }}>
                    {isHi ? dm.titleHi : dm.titleEn}
                  </div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#b45309', marginBottom: '6px' }}>
                    {isHi ? dm.basisHi : dm.basisEn}
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text)', lineHeight: 1.55 }}>
                    {isHi ? dm.analysisHi : dm.analysisEn}
                  </p>
                </div>
              ))}
              </div>
            </div>
          )}

          {reportTab === 'signature' && (
            <div className="space-y-4">
              <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '8px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#78350f', marginBottom: '4px' }}>
                  {isHi ? 'हस्ताक्षर मूल्यांकन (Signature Verdict)' : 'Signature Analysis Verdict'}
                </div>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#78350f', lineHeight: 1.6 }}>
                  {isHi ? report.signatureVerdictHi : report.signatureVerdictEn}
                </p>
              </div>
              <div style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#78350f', marginBottom: '8px' }}>
                  {isHi ? 'अक्षर-संरचना निष्कर्ष (Letter Traits)' : 'Detected Letter Trait Insights'}
                </div>
                {(isHi ? report.letterInsightsHi : report.letterInsightsEn).length === 0 ? (
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                    {isHi ? 'कोई विशेष अक्षर लक्षण चयनित नहीं है।' : 'No specific letter traits selected.'}
                  </p>
                ) : (
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--text)', lineHeight: 1.65 }}>
                    {(isHi ? report.letterInsightsHi : report.letterInsightsEn).map((txt, i) => (
                      <li key={i}>{txt}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {reportTab === 'therapy' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.graphotherapyPlan.map((ex) => (
                <div key={ex.id} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#166534' }}>{isHi ? ex.titleHi : ex.titleEn}</span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: '#ffffff', color: '#15803d', border: '1px solid #bbf7d0' }}>
                      {isHi ? ex.durationHi : ex.durationEn}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', marginBottom: '5px' }}>
                    {isHi ? `लक्ष्य गुण: ${ex.targetTraitHi}` : `Target Trait: ${ex.targetTraitEn}`}
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#1e293b', lineHeight: 1.55 }}>
                    {isHi ? ex.practiceHi : ex.practiceEn}
                  </p>
                </div>
              ))}
            </div>
          )}

          {reportTab === 'sync' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {kundaliSync.map((item) => (
                <div key={item.planet} style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#78350f' }}>
                      {isHi ? item.planetHi : item.planet} ({item.shadbalaRatio}x)
                    </span>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#b45309' }}>
                      {isHi ? item.statusHi : item.statusEn}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {isHi ? item.graphologyLinkHi : item.graphologyLinkEn}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
