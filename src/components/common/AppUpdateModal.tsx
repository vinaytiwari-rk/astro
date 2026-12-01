import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  startInPlaceAppUpdate,
  type UpdateCheckResult,
} from '../../utils/appUpdater';

interface AppUpdateModalProps {
  open: boolean;
  onClose: () => void;
  updateState: UpdateCheckResult | null;
  checking: boolean;
  onRecheck: () => void;
}

interface DownloadProgressEventDetail {
  status: 'downloading' | 'installing' | 'error' | 'permission_required';
  percent: number;
  message?: string;
}

export const AppUpdateModal: React.FC<AppUpdateModalProps> = ({
  open,
  onClose,
  updateState,
  checking,
  onRecheck,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [progress, setProgress] = useState<DownloadProgressEventDetail | null>(null);
  const [permissionNotice, setPermissionNotice] = useState(false);

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<DownloadProgressEventDetail>).detail;
      if (detail) {
        setProgress(detail);
      }
    };
    window.addEventListener('av-apk-progress', handler);
    return () => window.removeEventListener('av-apk-progress', handler);
  }, []);

  if (!open) return null;

  const installed = updateState?.installed;
  const remote = updateState?.remote;
  const hasUpdate = Boolean(updateState?.hasUpdate);

  const handleInstall = () => {
    setPermissionNotice(false);
    const res = startInPlaceAppUpdate(remote ?? null);
    if (res.needsPermission) {
      setPermissionNotice(true);
    } else if (res.startedNative) {
      setProgress({ status: 'downloading', percent: 5 });
    }
  };

  return (
    <div
      className="modal-backdrop update-modal-backdrop"
      onClick={onClose}
      style={{ zIndex: 1200 }}
    >
      <div
        className="modal-card modal-md"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '460px',
          width: '92vw',
          borderRadius: '18px',
          overflow: 'hidden',
          border: '1px solid var(--border)',
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            padding: '18px 20px',
            background: 'linear-gradient(135deg, #2a1205 0%, #5c2808 55%, #8b4513 100%)',
            color: '#fffaf0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#fff1c2',
                color: '#422006',
                border: '1px solid rgba(255, 241, 194, 0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {hasUpdate ? <Sparkles size={20} /> : <Smartphone size={20} />}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#fffaf0', lineHeight: 1.3, textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}>
                {hasUpdate
                  ? isHi ? 'नया ऐप अपडेट उपलब्ध है!' : 'New App Update Available'
                  : isHi ? 'ऐप संस्करण व अपडेट' : 'App Version & Updates'}
              </h3>
              <div style={{ fontSize: '12px', opacity: 1, color: '#ffedc2', textShadow: '0 1px 2px rgba(0,0,0,0.45)' }}>
                {installed
                  ? `AV Astro Vibe v${installed.version} (Build ${installed.buildCode})`
                  : 'AV Astro Vibe'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
            style={{ color: '#fef3c7' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Version Comparison Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              fontSize: '12.5px',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {isHi ? 'वर्तमान संस्करण' : 'Installed Version'}
              </div>
              <strong style={{ color: 'var(--text)' }}>
                v{installed?.version || '1.1.0'} (Build {installed?.buildCode || 2})
              </strong>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {isHi ? 'नवीनतम संस्करण' : 'Latest Release'}
              </div>
              <strong style={{ color: hasUpdate ? '#15803d' : 'var(--text)' }}>
                {remote ? `v${remote.version} (Build ${remote.buildCode})` : checking ? 'Checking...' : 'Synced'}
              </strong>
            </div>
          </div>

          {/* Data-Safe Guarantee */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '9px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(22, 163, 74, 0.08)',
              border: '1px solid rgba(22, 163, 74, 0.25)',
              fontSize: '12px',
              lineHeight: 1.45,
              color: 'var(--text)',
            }}
          >
            <ShieldCheck size={17} style={{ color: '#16a34a', flexShrink: 0, marginTop: '1px' }} />
            <span>
              {isHi
                ? 'डायरेक्ट इन-प्लेस अपडेट: पुराना ऐप अनइंस्टॉल (Uninstall) करने की आवश्यकता नहीं है। आपकी सभी सेव कुंडलियां और डेटा सुरक्षित रहेंगे।'
                : 'In-place update: You do NOT need to uninstall the old app. Installing updates right on top keeps all saved Kundlis, profiles, and settings intact.'}
            </span>
          </div>

          {/* Release Notes */}
          {remote?.notes && remote.notes.length > 0 && (
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--text)' }}>
                {isHi ? 'इस अपडेट में क्या नया है:' : "What's Included:"}
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '18px',
                  fontSize: '12.5px',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                }}
              >
                {remote.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Progress Bar (Android Download) */}
          {progress && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  fontWeight: 600,
                  marginBottom: '6px',
                }}
              >
                <span>
                  {progress.status === 'downloading'
                    ? isHi ? 'अपडेट पैकेज डाउनलोड हो रहा है...' : 'Downloading Update Package...'
                    : progress.status === 'installing'
                      ? isHi ? 'इंस्टॉलर खुल रहा है — कृपया "Update" पर टैप करें' : 'Opening Installer — tap "Update"'
                      : progress.message || 'Download notice'}
                </span>
                <span>{progress.percent}%</span>
              </div>
              <div
                style={{
                  height: '6px',
                  borderRadius: '999px',
                  background: 'var(--border)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Math.max(5, progress.percent))}%`,
                    height: '100%',
                    background: progress.status === 'error' ? '#ef4444' : '#16a34a',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </div>
          )}

          {permissionNotice && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                fontSize: '12px',
                color: 'var(--text)',
              }}
            >
              {isHi
                ? 'कृपया खुली हुई सेटिंग्स में "Allow from this source" चालू करें और पुनः "Install Update" दबाएं।'
                : 'Please enable "Allow from this source" in the opened Android settings screen, then tap Install Update again.'}
            </div>
          )}

          {updateState?.error && (
            <div style={{ fontSize: '12px', color: '#dc2626' }}>{updateState.error}</div>
          )}

          {!hasUpdate && !checking && !updateState?.error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12.5px',
                color: '#15803d',
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={16} />
              <span>
                {isHi
                  ? 'आप नवीनतम संस्करण का उपयोग कर रहे हैं।'
                  : 'You are on the latest version.'}
              </span>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div
          style={{
            padding: '12px 20px 16px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onRecheck}
            disabled={checking}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={13} className={checking ? 'spin' : ''} />
            <span>{checking ? (isHi ? 'जांच जारी...' : 'Checking...') : (isHi ? 'पुनः जांचें' : 'Check Now')}</span>
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn btn-sm btn-secondary" onClick={onClose}>
              {isHi ? 'बाद में' : 'Later'}
            </button>
            {(hasUpdate || !installed?.isNativeAndroid) && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleInstall}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={14} />
                <span>
                  {installed?.isNativeAndroid
                    ? isHi ? 'अपडेट इंस्टॉल करें' : 'Install Update'
                    : isHi ? 'वेब ऐप अपडेट व रीलोड करें' : 'Update & Reload App'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
