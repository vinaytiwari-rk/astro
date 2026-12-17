import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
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

export interface DownloadProgressEventDetail {
  status: 'downloading' | 'downloaded' | 'installing' | 'completed' | 'error' | 'permission_required';
  percent?: number;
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
  const hasCheckError = Boolean(updateState?.error);
  const hasDownloadError = progress?.status === 'error';
  const isFailed = hasDownloadError || (hasCheckError && !checking);
  const isInProgress =
    progress?.status === 'downloading' ||
    progress?.status === 'downloaded' ||
    progress?.status === 'installing';

  const numericPercent =
    progress && typeof progress.percent === 'number' && Number.isFinite(progress.percent) && progress.percent > 0
      ? Math.min(100, Math.round(progress.percent))
      : null;

  const handleInstall = () => {
    setPermissionNotice(false);
    const res = startInPlaceAppUpdate(remote ?? null);
    if (res.needsPermission) {
      setPermissionNotice(true);
      setProgress({ status: 'permission_required' });
    } else if (res.startedNative) {
      setProgress({ status: 'downloading' });
    }
  };

  const handleRetry = () => {
    setProgress(null);
    setPermissionNotice(false);
    if (hasCheckError || !remote) {
      onRecheck();
    } else {
      handleInstall();
    }
  };

  const statusChipText = checking
    ? isHi
      ? 'जांच जारी...'
      : 'Checking...'
    : progress?.status === 'downloading'
      ? isHi
        ? 'डाउनलोड जारी'
        : 'Downloading'
      : progress?.status === 'downloaded'
        ? isHi
          ? 'डाउनलोड पूर्ण'
          : 'Downloaded'
        : progress?.status === 'installing'
          ? isHi
            ? 'इंस्टॉल जारी'
            : 'Installing'
          : progress?.status === 'completed'
            ? isHi
              ? 'अपडेट पूर्ण'
              : 'Completed'
            : isFailed
              ? isHi
                ? 'विफल'
                : 'Failed'
              : hasUpdate
                ? isHi
                  ? 'अपडेट उपलब्ध'
                  : 'Update Available'
                : isHi
                  ? 'अद्यतन (Up to Date)'
                  : 'Up to Date';

  const releasedDmy = remote?.releasedAt ? formatDateDmy(remote.releasedAt.slice(0, 10)) : null;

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
          maxWidth: '500px',
          width: '94vw',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '18px',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          background: 'var(--bg-elevated)',
          boxShadow: '0 22px 60px rgba(0, 0, 0, 0.35)',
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
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'rgba(255, 241, 194, 0.95)',
                color: '#451a03',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {hasUpdate ? <Sparkles size={21} /> : <Smartphone size={21} />}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800, color: '#fffaf0', lineHeight: 1.25 }}>
                  {hasUpdate
                    ? isHi
                      ? 'नया ऐप अपडेट उपलब्ध है'
                      : 'New App Update Available'
                    : isHi
                      ? 'ऐप संस्करण व अपडेट'
                      : 'Application Updates'}
                </h3>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: isFailed
                      ? 'rgba(239, 68, 68, 0.28)'
                      : hasUpdate
                        ? 'rgba(34, 197, 94, 0.25)'
                        : 'rgba(255, 241, 194, 0.2)',
                    color: '#fffaf0',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                >
                  {statusChipText}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#fde68a', marginTop: '3px' }}>
                AV Astro Vibe {installed ? `v${installed.version} (${installed.buildCode})` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            style={{ color: '#fef3c7', flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            overflowY: 'auto',
          }}
        >
          {/* Side-by-Side Version Comparison */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: '12px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {isHi ? 'वर्तमान संस्करण' : 'Current Version'}
              </div>
              <strong style={{ fontSize: '14px', color: 'var(--text)', display: 'block', marginTop: '2px' }}>
                v{installed?.version || '1.0.0'}
              </strong>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {isHi ? `संस्करण अंक ${installed?.buildCode ?? '-'}` : `Code ${installed?.buildCode ?? '-'}`}
              </span>
            </div>

            <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>
                {isHi ? 'उपलब्ध संस्करण' : 'Available Version'}
              </div>
              <strong
                style={{
                  fontSize: '14px',
                  color: hasUpdate ? '#15803d' : isFailed ? '#dc2626' : 'var(--text)',
                  display: 'block',
                  marginTop: '2px',
                }}
              >
                {checking
                  ? isHi
                    ? 'जांच जारी...'
                    : 'Checking...'
                  : remote
                    ? `v${remote.version}`
                    : isHi
                      ? 'जानकारी अनुपलब्ध'
                      : 'Unavailable'}
              </strong>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {remote
                  ? isHi
                    ? `संस्करण अंक ${remote.buildCode}`
                    : `Code ${remote.buildCode}`
                  : isHi
                    ? 'इंटरनेट जांचें'
                    : 'Verify network'}
              </span>
            </div>
          </div>

          {releasedDmy && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <Calendar size={13} />
              <span>
                {isHi ? `रिलीज़ दिनांक: ${releasedDmy}` : `Release Date: ${releasedDmy}`}
              </span>
            </div>
          )}

          {/* Data-Safe Guarantee */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(22, 163, 74, 0.08)',
              border: '1px solid rgba(22, 163, 74, 0.25)',
              fontSize: '12.2px',
              lineHeight: 1.5,
              color: 'var(--text)',
            }}
          >
            <ShieldCheck size={17} style={{ color: '#16a34a', flexShrink: 0, marginTop: '2px' }} />
            <span>
              {isHi
                ? 'डेटा-सुरक्षित अपडेट: पुराना ऐप अनइंस्टॉल (Uninstall) करने की आवश्यकता नहीं है। आपकी सभी कुंडलियां व सेटिंग्स सुरक्षित रहेंगी।'
                : 'Data-safe update: No need to uninstall your current app. All saved Kundlis, profiles, and settings remain safely preserved.'}
            </span>
          </div>

          {/* Release Highlights */}
          {remote?.notes && remote.notes.length > 0 && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--text)' }}>
                {isHi ? 'इस संस्करण में क्या नया है:' : "What's New:"}
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '18px',
                  fontSize: '12.2px',
                  lineHeight: 1.55,
                  color: 'var(--text-muted)',
                }}
              >
                {remote.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Honest Progress & Native Install State */}
          {progress && (
            <div
              style={{
                padding: '12px',
                borderRadius: '10px',
                background: progress.status === 'error' ? 'rgba(220, 38, 38, 0.08)' : 'var(--bg-subtle)',
                border: `1px solid ${progress.status === 'error' ? 'rgba(220, 38, 38, 0.3)' : 'var(--border)'}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12.2px',
                  fontWeight: 700,
                  marginBottom: isInProgress ? '8px' : '0',
                  color: progress.status === 'error' ? '#dc2626' : 'var(--text)',
                }}
              >
                <span>
                  {progress.status === 'downloading'
                    ? isHi
                      ? 'अपडेट पैकेज डाउनलोड हो रहा है...'
                      : 'Downloading update package...'
                    : progress.status === 'downloaded'
                      ? isHi
                        ? 'अपडेट डाउनलोड पूर्ण — इंस्टॉल तैयार है'
                        : 'Update downloaded — ready to install'
                      : progress.status === 'installing'
                        ? isHi
                          ? 'इंस्टॉलर खुल रहा है — कृपया "Update" दबाएं'
                          : 'Opening installer — tap "Update" to complete'
                        : progress.status === 'completed'
                          ? isHi
                            ? 'अपडेट सफलतापूर्वक पूर्ण हुआ।'
                            : 'Update completed successfully.'
                          : progress.status === 'permission_required'
                            ? isHi
                              ? 'इंस्टॉलेशन अनुमति आवश्यक है'
                              : 'Installation permission needed'
                            : progress.message?.includes('404')
                              ? isHi
                                ? `v${remote?.version || ''} APK अभी GitHub पर तैयार/अपलोड हो रहा है (HTTP 404)। कृपया १–२ मिनट बाद पुनः प्रयास करें।`
                                : `v${remote?.version || ''} APK is still building or uploading on GitHub (HTTP 404). Please retry in 1–2 minutes.`
                              : isHi
                                ? 'अपडेट डाउनलोड या इंस्टॉल करने में समस्या आई। कृपया पुनः प्रयास करें।'
                                : progress.message || 'Update could not be completed. Please retry.'}
                </span>
                {numericPercent !== null && <span>{numericPercent}%</span>}
              </div>

              {progress.status === 'error' && remote?.releasePageUrl && (
                <div style={{ marginTop: '8px', fontSize: '12px' }}>
                  <a
                    href={remote.releasePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#b45309', fontWeight: 700, textDecoration: 'underline' }}
                  >
                    {isHi ? 'GitHub रिलीज़ पृष्ठ खोलें →' : 'Open GitHub Release Page →'}
                  </a>
                </div>
              )}

              {isInProgress && (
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
                      width: numericPercent !== null ? `${numericPercent}%` : '45%',
                      height: '100%',
                      background: '#16a34a',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Android Unknown Sources Permission Helper */}
          {permissionNotice && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                fontSize: '12px',
                lineHeight: 1.5,
                color: 'var(--text)',
              }}
            >
              {isHi
                ? 'कृपया खुली हुई Android सेटिंग्स में "Allow from this source" चालू करें और वापस आकर पुनः "अपडेट इंस्टॉल करें" दबाएं।'
                : 'Please enable "Allow from this source" in Android Settings, then return here and tap Install Update again.'}
            </div>
          )}

          {/* Check Error Notice */}
          {hasCheckError && !checking && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'rgba(220, 38, 38, 0.08)',
                border: '1px solid rgba(220, 38, 38, 0.25)',
                fontSize: '12.2px',
                color: '#dc2626',
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>
                {isHi
                  ? 'अपडेट सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचकर पुनः प्रयास करें।'
                  : updateState?.error || 'Could not reach the update server. Please check your connection and try again.'}
              </span>
            </div>
          )}

          {/* Already Up to Date State */}
          {!hasUpdate && !checking && !hasCheckError && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'rgba(22, 163, 74, 0.08)',
                fontSize: '12.5px',
                color: '#15803d',
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={16} />
              <span>
                {isHi
                  ? 'आप नवीनतम संस्करण का उपयोग कर रहे हैं।'
                  : 'You are using the latest version.'}
              </span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '12px 20px 16px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            background: 'var(--bg-subtle)',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={onRecheck}
            disabled={checking || progress?.status === 'downloading'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={13} className={checking ? 'spin' : ''} />
            <span>
              {checking
                ? isHi
                  ? 'जांच जारी...'
                  : 'Checking...'
                : isHi
                  ? 'पुनः जांचें'
                  : 'Check Again'}
            </span>
          </button>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-secondary" onClick={onClose}>
              {isHi ? 'बंद करें' : 'Close'}
            </button>

            {isFailed && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleRetry}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <RotateCcw size={13} />
                <span>{isHi ? 'पुनः प्रयास करें' : 'Retry'}</span>
              </button>
            )}

            {!isFailed && (hasUpdate || !installed?.isNativeAndroid) && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleInstall}
                disabled={progress?.status === 'downloading'}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={14} />
                <span>
                  {installed?.isNativeAndroid
                    ? isHi
                      ? 'अपडेट इंस्टॉल करें'
                      : 'Install Update'
                    : isHi
                      ? 'वेब ऐप रीलोड व अपडेट करें'
                      : 'Update & Reload'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
