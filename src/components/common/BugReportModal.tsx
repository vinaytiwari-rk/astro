import React, { useEffect, useMemo, useState } from 'react';
import { Bug, Check, Copy, Download, Info, ShieldCheck, X } from 'lucide-react';
import type { CalcSettings } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  buildBugReportPayload,
  downloadBugReportJson,
  formatBugReportMarkdown,
  type BugCategory,
} from '../../utils/bugReporter';
import type { ErrorBoundaryDiagnostics } from './ViewErrorBoundary';

interface BugReportModalProps {
  open: boolean;
  onClose: () => void;
  currentView: string;
  settings: CalcSettings;
  initialDiagnostics?: ErrorBoundaryDiagnostics | null;
}

export const BugReportModal: React.FC<BugReportModalProps> = ({
  open,
  onClose,
  currentView,
  settings,
  initialDiagnostics,
}) => {
  const { lang, t } = useLanguage();
  const br = t.bugReport;

  const [category, setCategory] = useState<BugCategory>('ui');
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState('');
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [includeSettings, setIncludeSettings] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && initialDiagnostics) {
      setCategory('crash');
      setTitle(`[${initialDiagnostics.viewKey}] ${initialDiagnostics.errorMessage.slice(0, 80)}`);
    } else if (!open) {
      setCopied(false);
    }
  }, [open, initialDiagnostics]);

  const payload = useMemo(
    () =>
      buildBugReportPayload({
        category,
        title,
        stepsToReproduce: steps,
        includeDiagnostics,
        includeSettingsMetadata: includeSettings,
        currentView: initialDiagnostics?.viewKey || currentView,
        language: lang,
        errorMessage: initialDiagnostics?.errorMessage,
        componentStack: initialDiagnostics?.componentStack,
        settings,
      }),
    [category, title, steps, includeDiagnostics, includeSettings, initialDiagnostics, currentView, lang, settings]
  );

  if (!open) return null;

  const handleCopySummary = async () => {
    const md = formatBugReportMarkdown(payload);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Bug size={18} />
            <h3>{br.modalTitle}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="settings-stack">
          <p className="hint-text" style={{ margin: 0 }}>{br.introNote}</p>

          <label className="field">
            <span>{br.categoryLabel}</span>
            <select
              className="text-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as BugCategory)}
            >
              <option value="calculation">{br.categories.calculation}</option>
              <option value="ui">{br.categories.ui}</option>
              <option value="translation">{br.categories.translation}</option>
              <option value="print">{br.categories.print}</option>
              <option value="crash">{br.categories.crash}</option>
              <option value="other">{br.categories.other}</option>
            </select>
          </label>

          <label className="field">
            <span>{br.titleLabel}</span>
            <input
              type="text"
              className="text-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={br.titlePlaceholder}
            />
          </label>

          <label className="field">
            <span>{br.stepsLabel}</span>
            <textarea
              className="text-input"
              rows={3}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder={br.stepsPlaceholder}
            />
          </label>

          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={includeDiagnostics}
              onChange={(e) => setIncludeDiagnostics(e.target.checked)}
            />
            <span>{br.consentLogs}</span>
          </label>

          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={includeSettings}
              onChange={(e) => setIncludeSettings(e.target.checked)}
            />
            <span>{br.includeChartMeta}</span>
          </label>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '9px 11px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.08)',
              fontSize: '12px',
              color: 'var(--text-muted)',
            }}
          >
            <ShieldCheck size={16} style={{ color: '#059669', flexShrink: 0, marginTop: '1px' }} />
            <span>{br.privacyNote}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              padding: '9px 11px',
              borderRadius: '8px',
              background: 'rgba(59, 130, 246, 0.08)',
              fontSize: '12px',
              color: 'var(--text-muted)',
            }}
          >
            <Info size={16} style={{ color: '#2563eb', flexShrink: 0, marginTop: '1px' }} />
            <span>{br.backendNotice}</span>
          </div>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleCopySummary}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? br.copied : br.copySummary}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => downloadBugReportJson(payload)}
          >
            <Download size={14} />
            <span>{br.downloadJson}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
