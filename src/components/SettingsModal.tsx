import React from 'react';
import { Sliders, X } from 'lucide-react';
import { AYANAMSA_META } from '../astro/constants';
import type {
  AyanamsaId,
  CalcSettings,
  ChartStyle,
  DashaYearType,
  HouseSystem,
  NodeMode,
} from '../astro/types';
import { useLanguage } from '../i18n/LanguageContext';

interface SettingsModalProps {
  open: boolean;
  settings: CalcSettings;
  onChange: (next: CalcSettings) => void;
  onClose: () => void;
  onCheckUpdates?: () => void;
  onReportBug?: () => void;
  onOpenBackupRestore?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onChange,
  onClose,
  onCheckUpdates,
  onReportBug,
  onOpenBackupRestore,
}) => {
  const { t } = useLanguage();
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Sliders size={18} />
            <h3>{t.settings.modalTitle}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="settings-stack">
          <label className="field">
            <span>{t.settings.ayanamsaLabel}</span>
            <select
              className="text-input"
              value={settings.ayanamsa}
              onChange={(e) =>
                onChange({ ...settings, ayanamsa: e.target.value as AyanamsaId })
              }
            >
              {(Object.keys(AYANAMSA_META) as AyanamsaId[]).map((k) => (
                <option key={k} value={k}>
                  {t.ayanamsaLabels[k] ?? AYANAMSA_META[k].label}
                </option>
              ))}
            </select>
            <span className="hint-text">
              {t.ayanamsaDescriptions[settings.ayanamsa] ?? AYANAMSA_META[settings.ayanamsa].description}
            </span>
          </label>

          <div className="settings-row-2">
            <label className="field">
              <span>{t.settings.chartStyleLabel}</span>
              <select
                className="text-input"
                value={settings.chartStyle}
                onChange={(e) =>
                  onChange({ ...settings, chartStyle: e.target.value as ChartStyle })
                }
              >
                <option value="north">{t.chartStyles.north}</option>
                <option value="south">{t.chartStyles.south}</option>
                <option value="east">{t.chartStyles.east}</option>
              </select>
            </label>

            <label className="field">
              <span>{t.settings.houseSystemLabel}</span>
              <select
                className="text-input"
                value={settings.houseSystem}
                onChange={(e) =>
                  onChange({ ...settings, houseSystem: e.target.value as HouseSystem })
                }
              >
                <option value="whole_sign">{t.houseSystems.whole_sign}</option>
                <option value="sripati">{t.houseSystems.sripati}</option>
                <option value="equal">{t.houseSystems.equal}</option>
              </select>
            </label>
          </div>

          <div className="settings-row-2">
            <label className="field">
              <span>{t.settings.lunarNodesLabel}</span>
              <select
                className="text-input"
                value={settings.nodeMode}
                onChange={(e) =>
                  onChange({ ...settings, nodeMode: e.target.value as NodeMode })
                }
              >
                <option value="mean">{t.settings.meanNode}</option>
                <option value="true">{t.settings.trueNode}</option>
              </select>
            </label>

            <label className="field">
              <span>{t.settings.dashaYearLabel}</span>
              <select
                className="text-input"
                value={settings.dashaYearType}
                onChange={(e) =>
                  onChange({ ...settings, dashaYearType: e.target.value as DashaYearType })
                }
              >
                <option value="tropical">{t.settings.solarYear}</option>
                <option value="sidereal">{t.settings.siderealYear}</option>
                <option value="savana">{t.settings.savanaYear}</option>
              </select>
            </label>
          </div>

          <div className="settings-row-2">
            <label className="field">
              <span>{t.settings.charaKarakasLabel}</span>
              <select
                className="text-input"
                value={settings.karakaCount}
                onChange={(e) =>
                  onChange({ ...settings, karakaCount: Number(e.target.value) as 7 | 8 })
                }
              >
                <option value={7}>{t.settings.sevenKarakas}</option>
                <option value={8}>{t.settings.eightKarakas}</option>
              </select>
            </label>

            <label className="field">
              <span>{t.settings.horaMethodLabel}</span>
              <select
                className="text-input"
                value={settings.horaMode}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    horaMode: e.target.value as CalcSettings['horaMode'],
                  })
                }
              >
                <option value="parashara">{t.settings.classicalHora}</option>
                <option value="samasaptama">{t.settings.samasaptamaHora}</option>
              </select>
            </label>
          </div>

          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={settings.includeOuterPlanets}
              onChange={(e) =>
                onChange({ ...settings, includeOuterPlanets: e.target.checked })
              }
            />
            <span>{t.settings.includeOuterPlanets}</span>
          </label>

          <label className="checkbox-inline" style={{ marginTop: '10px', alignItems: 'flex-start' }}>
            <input
              type="checkbox"
              checked={!!settings.topocentric}
              onChange={(e) =>
                onChange({
                  ...settings,
                  topocentric: e.target.checked,
                  coordinateSystem: e.target.checked ? 'topocentric' : 'geocentric',
                })
              }
              style={{ marginTop: '3px' }}
            />
            <div>
              <span style={{ fontWeight: 600 }}>
                {t.settings.topocentricTitle}
              </span>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {t.settings.topocentricHint}
              </div>
            </div>
          </label>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {onCheckUpdates && (
              <button type="button" className="btn btn-secondary" onClick={onCheckUpdates}>
                {t.settings.checkUpdates}
              </button>
            )}
            {onOpenBackupRestore && (
              <button type="button" className="btn btn-secondary" onClick={onOpenBackupRestore}>
                {t.settings.backupRestoreBtn}
              </button>
            )}
            {onReportBug && (
              <button type="button" className="btn btn-secondary" onClick={onReportBug}>
                {t.settings.reportBugBtn}
              </button>
            )}
          </div>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t.common.done}
          </button>
        </div>
      </div>
    </div>
  );
};
