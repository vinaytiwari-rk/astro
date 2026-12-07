import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, Download, Upload, X } from 'lucide-react';
import type { BirthInput, CalcSettings } from '../astro/types';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguage } from '../i18n/translations';
import { formatDateDmy } from '../astro/time';
import {
  applyBackupRestore,
  collectLocalBackup,
  downloadBackupJsonFile,
  validateAndPreviewBackup,
  type BackupConflictStrategy,
  type BackupPreviewSummary,
} from '../utils/backupRestore';
import {
  exportProfilesToCsv,
  parseCsvBirthProfiles,
  parseJhdChart,
} from '../utils/chartImporters';

interface BackupRestoreModalProps {
  open: boolean;
  onClose: () => void;
  profiles: BirthInput[];
  activeProfileId: string;
  settings: CalcSettings;
  theme: 'light' | 'dark';
  onRestoreComplete: (restored: {
    profiles: BirthInput[];
    activeId: string;
    settings: CalcSettings;
    theme: 'light' | 'dark';
    language: AppLanguage;
  }) => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  open,
  onClose,
  profiles,
  activeProfileId,
  settings,
  theme,
  onRestoreComplete,
}) => {
  const { lang, setLang, t } = useLanguage();
  const isHi = lang === 'hi';

  const [preview, setPreview] = useState<BackupPreviewSummary | null>(null);
  const [strategy, setStrategy] = useState<BackupConflictStrategy>('merge_skip_existing');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleExport = () => {
    const payload = collectLocalBackup({
      profiles,
      activeProfileId,
      settings,
      theme,
      language: lang,
    });
    downloadBackupJsonFile(payload);
    setStatusMessage(
      isHi
        ? `स्थानीय बैकअप फ़ाइल निर्यात हो गई (${profiles.length} कुंडलियाँ सहेजी गईं)।`
        : `Local JSON backup exported (${profiles.length} saved profiles included).`
    );
  };

  const handleExportCsv = () => {
    const csv = exportProfilesToCsv(profiles);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `av-astro-profiles-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage(
      isHi ? `CSV निर्यात पूर्ण (${profiles.length} कुंडलियाँ)।` : `CSV exported (${profiles.length} profiles).`,
    );
  };

  const handleJhdOrCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const imported: BirthInput[] = [];
    for (const file of files) {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.jhd')) {
        const parsed = parseJhdChart(text, file.name);
        if (parsed) imported.push(parsed);
      } else {
        const { profiles: csvList } = parseCsvBirthProfiles(text);
        imported.push(...csvList);
      }
    }
    if (imported.length === 0) {
      setStatusMessage(isHi ? 'कोई मान्य .jhd या .csv कुंडली नहीं मिली।' : 'No valid .jhd or .csv charts found.');
      return;
    }
    const merged = [...profiles, ...imported];
    onRestoreComplete({
      profiles: merged,
      activeId: imported[0].id,
      settings,
      theme,
      language: lang,
    });
    setStatusMessage(
      isHi
        ? `${imported.length} JHora (.jhd) / CSV कुंडलियाँ सफलतापूर्वक आयात की गईं।`
        : `Imported ${imported.length} JHora (.jhd) / CSV chart(s) and activated ${imported[0].name}.`,
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);
    setConfirmReplace(false);
    try {
      const text = await file.text();
      setPreview(validateAndPreviewBackup(text, profiles));
    } catch {
      setPreview({
        valid: false,
        error: isHi ? 'फ़ाइल पढ़ने में त्रुटि आई।' : 'Unable to read backup file.',
        profileCount: 0,
        existingDuplicateCount: 0,
        scopedRecordCount: 0,
        exportedAtIso: '',
      });
    }
  };

  const handleApplyRestore = () => {
    if (!preview?.valid || !preview.payload) return;
    const res = applyBackupRestore(preview.payload, profiles, strategy);
    setLang(res.nextLanguage);
    onRestoreComplete({
      profiles: res.nextProfiles,
      activeId: res.nextActiveId,
      settings: res.nextSettings,
      theme: res.nextTheme,
      language: res.nextLanguage,
    });
    setStatusMessage(
      isHi
        ? `पुनर्स्थापना पूर्ण: ${res.importedCount} कुंडलियाँ आयात की गईं।`
        : `Restore completed: ${res.importedCount} profiles restored locally.`
    );
    setPreview(null);
    setConfirmReplace(false);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Database size={18} />
            <h3>{isHi ? 'बैकअप एवं रिस्टोर केंद्र (Backup & Restore)' : 'Backup & Restore Center'}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="settings-stack">
          <p className="hint-text" style={{ margin: 0 }}>
            {isHi
              ? 'यह केंद्र केवल आपके डिवाइस पर स्थानीय JSON बैकअप फ़ाइल बनाता और पढ़ता है। कोई बाहरी क्लाउड सर्वर उपयोग नहीं किया जाता।'
              : 'Local Device Storage Only: Export or restore a versioned JSON archive of all profiles, settings, theme, language, and diary logs. No remote cloud sync server is claimed or used.'}
          </p>

          <div
            style={{
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              background: 'var(--bg-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
                {isHi ? 'स्थानीय डेटा बैकअप निर्यात करें' : 'Export Full Local Backup'}
              </strong>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {isHi
                  ? `${profiles.length} कुंडलियाँ, सेटिंग्स एवं जीवन घटना नोट्स शामिल`
                  : `${profiles.length} saved Kundli profiles, preferences & research diaries`}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleExport}>
                <Download size={14} />
                <span>{isHi ? 'JSON बैकअप' : 'Export JSON'}</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
                <Download size={14} />
                <span>{isHi ? 'CSV निर्यात' : 'Export CSV'}</span>
              </button>
            </div>
          </div>

          <div
            style={{
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <label className="field" style={{ margin: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                <Upload size={14} />
                {isHi ? 'JHora (.jhd) या बल्क CSV आयात करें' : 'Import JHora (.jhd) or Bulk CSV Charts'}
              </span>
              <input type="file" accept=".jhd,.csv,text/csv,text/plain" multiple onChange={handleJhdOrCsvImport} />
            </label>
          </div>

          <div
            style={{
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <label className="field" style={{ margin: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Upload size={14} />
                {isHi ? 'बैकअप फ़ाइल से डेटा पुनः लोड करें (.json)' : 'Import from Backup File (.json)'}
              </span>
              <input type="file" accept=".json,application/json" onChange={handleFileChange} />
            </label>

            {preview && !preview.valid && (
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: 'rgba(239, 68, 68, 0.08)',
                  color: '#b91c1c',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <AlertTriangle size={15} />
                <span>{preview.error}</span>
              </div>
            )}

            {preview?.valid && preview.payload && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#065f46' }}>
                  {isHi ? 'बैकअप सत्यापित' : 'Backup Verified'} · {formatDateDmy(preview.exportedAtIso.slice(0, 10))}
                </div>
                <div>
                  {isHi
                    ? `प्रोफ़ाइल: ${preview.profileCount} · पहले से मौजूद: ${preview.existingDuplicateCount} · डायरी रिकॉर्ड: ${preview.scopedRecordCount}`
                    : `Profiles: ${preview.profileCount} · Matching existing IDs: ${preview.existingDuplicateCount} · Notes/Events groups: ${preview.scopedRecordCount}`}
                </div>

                <label className="field" style={{ margin: 0 }}>
                  <span>{isHi ? 'डुप्लिकेट कुंडलियों का प्रबंधन' : 'Conflict Handling Strategy'}</span>
                  <select
                    className="text-input"
                    value={strategy}
                    onChange={(e) => {
                      setStrategy(e.target.value as BackupConflictStrategy);
                      setConfirmReplace(false);
                    }}
                  >
                    <option value="merge_skip_existing">
                      {isHi ? 'मर्ज करें (केवल नई कुंडलियाँ जोड़ें)' : 'Merge & Skip Existing IDs (Recommended)'}
                    </option>
                    <option value="merge_rename_duplicates">
                      {isHi ? 'मर्ज करें व डुप्लिकेट नाम बदलकर रखें' : 'Merge & Keep Duplicates Renamed'}
                    </option>
                    <option value="replace_all">
                      {isHi ? 'सभी वर्तमान कुंडलियाँ बदलें (Overwrite)' : 'Replace All Local Profiles (Overwrite)'}
                    </option>
                  </select>
                </label>

                {strategy === 'replace_all' && (
                  <label className="checkbox-inline" style={{ color: '#b91c1c' }}>
                    <input
                      type="checkbox"
                      checked={confirmReplace}
                      onChange={(e) => setConfirmReplace(e.target.checked)}
                    />
                    <span>
                      {isHi
                        ? 'पुष्टि करें: मेरी वर्तमान सूची बैकअप फ़ाइल से प्रतिस्थापित हो जाएगी।'
                        : 'Confirm overwrite: replace my existing saved profiles list.'}
                    </span>
                  </label>
                )}

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={strategy === 'replace_all' && !confirmReplace}
                  onClick={handleApplyRestore}
                >
                  <CheckCircle2 size={14} />
                  <span>{isHi ? 'पुनर्स्थापना लागू करें' : 'Confirm & Apply Restore'}</span>
                </button>
              </div>
            )}
          </div>

          {statusMessage && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: '8px',
                background: 'rgba(37, 99, 235, 0.08)',
                color: 'var(--text)',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {statusMessage}
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t.common.done}
          </button>
        </div>
      </div>
    </div>
  );
};
