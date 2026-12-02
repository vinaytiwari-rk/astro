import React from 'react';
import { Database, RefreshCw, Settings } from 'lucide-react';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import type { MediniBackendHealth, MediniSettings } from '../types';

interface MediniSettingsPanelProps {
  settings: MediniSettings;
  backendHealth: MediniBackendHealth;
  onUpdateSettings: (next: MediniSettings) => void;
  onReprobeBackend: () => void;
  isHi: boolean;
}

export const MediniSettingsPanel: React.FC<MediniSettingsPanelProps> = ({
  settings,
  backendHealth,
  onUpdateSettings,
  onReprobeBackend,
  isHi,
}) => {
  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <Settings size={14} />
          <span>{isHi ? 'मेदिनी सेटिंग्स व डेटा स्रोत स्थिति' : 'MEDINI ENGINE SETTINGS & DATA SOURCES'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi ? 'अयनांश, डेटाबेस एवं प्रदाता नीति' : 'Ayanamsha, Schema Status & External Source Registry'}
        </h1>

        <div className="av-medini-status-grid">
          <div className="av-medini-info-box">
            <strong>{isHi ? 'मेदिनी गणना सेटिंग्स (व्यक्तिगत ऐप से स्वतंत्र)' : 'Independent Medini Ephemeris Settings'}</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600 }}>
                {isHi ? 'अयनांश (Ayanamsha):' : 'Ayanamsha:'}
                <select
                  className="av-medini-input"
                  style={{ width: '100%', marginTop: '4px' }}
                  value={settings.ayanamsa}
                  onChange={(e) => onUpdateSettings({ ...settings, ayanamsa: e.target.value as AyanamsaId })}
                >
                  <option value="lahiri">Lahiri (Chitra)</option>
                  <option value="true_chitra">True Chitra</option>
                  <option value="raman">B.V. Raman</option>
                  <option value="kp">KP</option>
                  <option value="tropical">Tropical (Sayana)</option>
                </select>
              </label>

              <label style={{ fontSize: '12px', fontWeight: 600 }}>
                {isHi ? 'राहु/केतु गणना (Node Mode):' : 'Lunar Node Mode:'}
                <select
                  className="av-medini-input"
                  style={{ width: '100%', marginTop: '4px' }}
                  value={settings.nodeMode}
                  onChange={(e) => onUpdateSettings({ ...settings, nodeMode: e.target.value as NodeMode })}
                >
                  <option value="mean">Mean Node (Madhya)</option>
                  <option value="true">True Node (Spashta)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="av-medini-info-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>
                <Database size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                PostgreSQL Schema (`medini`)
              </strong>
              <button type="button" className="av-medini-pill" onClick={onReprobeBackend}>
                <RefreshCw size={12} /> {isHi ? 'जांचें' : 'Probe'}
              </button>
            </div>
            <p>
              <strong>Mode:</strong> {backendHealth.storageMode} ·{' '}
              <strong>DATABASE_URL:</strong> {backendHealth.postgresConfigured ? 'Configured' : 'Not Configured'}
            </p>
            <p>{backendHealth.note}</p>
            <p style={{ fontSize: '11.5px' }}>
              DDL: <code>db/medini_schema.sql</code> (21 isolated tables including immutable forecasts & audit logs).
            </p>
          </div>
        </div>

        {/* External Provider Honesty Table */}
        <div>
          <strong style={{ display: 'block', marginBottom: '8px', fontSize: '13px' }}>
            {isHi ? 'प्रस्तावित वैज्ञानिक व ऐतिहासिक डेटा प्रदाता (Phase 6 एकीकरण नीति)' : 'Scientific & Official Data Provider Policy (Phase 6 Pipeline)'}
          </strong>
          <div className="av-medini-status-grid">
            {[
              { name: 'NASA / JPL Horizons', status: 'Pending Phase 6 Verification', scope: 'Astronomical cross-check (ephemeris ephemerides / eclipses)' },
              { name: 'USGS Earthquake API', status: 'Public REST API Available', scope: 'Historical seismic catalog with magnitude, UTC & coordinates' },
              { name: 'World Bank Open Data', status: 'Public REST API Available', scope: 'GDP, CPI inflation & commodity indicators by ISO country' },
              { name: 'NOAA / IMD Weather & Monsoon', status: 'NOAA API / Manual Import for Restricted Feeds', scope: 'Precipitation & climate baseline comparison (terms-respecting)' },
            ].map((prov) => (
              <div key={prov.name} className="av-medini-info-box">
                <strong>{prov.name}</strong>
                <p style={{ fontWeight: 700, color: '#0f766e' }}>{prov.status}</p>
                <p>{prov.scope}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
