import React, { useState } from 'react';
import { Compass, Hash, Sparkles, X, Zap } from 'lucide-react';
import { lookupKpHorary } from '../../astro/kpHorary';
import { trPlanet, trSign, type AppLanguage } from '../../i18n/translations';

interface KpHoraryModalProps {
  open: boolean;
  onClose: () => void;
  lang: AppLanguage;
}

export const KpHoraryModal: React.FC<KpHoraryModalProps> = ({ open, onClose, lang }) => {
  const isHi = lang === 'hi';
  const [horaryNum, setHoraryNum] = useState<number>(1);

  if (!open) return null;

  const entry = lookupKpHorary(horaryNum);

  return (
    <div className="av-btr-backdrop" onClick={onClose}>
      <div
        className="av-btr-sheet"
        style={{
          maxWidth: '560px',
          margin: '0 auto',
          borderRadius: '16px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="av-btr-handle" />
        <div className="av-btr-header">
          <div className="av-btr-title">
            <Zap size={18} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
            <span>{isHi ? 'के.पी. प्रश्न १–२४९ बॉक्स (KP 1-249 Horary)' : 'KP 1-249 Horary Quick Box'}</span>
          </div>
          <button
            type="button"
            className="icon-tool-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Input & Quick Pick */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
            {isHi ? '१ से २४९ के बीच प्रश्न अंक दर्ज करें:' : 'Enter Horary Number (1 to 249):'}
          </label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="number"
              min={1}
              max={249}
              value={horaryNum}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (!isNaN(val) && val >= 1 && val <= 249) {
                  setHoraryNum(val);
                }
              }}
              className="av-input-xs"
              style={{
                height: '42px',
                fontSize: '18px',
                fontWeight: 800,
                textAlign: 'center',
                width: '120px',
              }}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setHoraryNum(Math.floor(Math.random() * 249) + 1)}
              style={{ height: '42px' }}
            >
              <Sparkles size={14} />
              <span>{isHi ? 'यादृच्छिक (Random)' : 'Random'}</span>
            </button>
          </div>
        </div>

        {/* Quick Common Numbers */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {[1, 9, 27, 45, 93, 108, 144, 189, 216, 249].map((n) => (
            <button
              key={n}
              type="button"
              className={`av-step-btn ${horaryNum === n ? 'is-commit' : ''}`}
              onClick={() => setHoraryNum(n)}
              style={{ height: '26px' }}
            >
              #{n}
            </button>
          ))}
        </div>

        {/* Result Card */}
        {entry && (
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              border: '1.5px solid var(--pl-accent-gold, #c59b27)',
              background: 'var(--bg-card)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span
                style={{
                  fontSize: '18px',
                  fontWeight: 900,
                  color: 'var(--pl-accent-gold, #c59b27)',
                }}
              >
                #{entry.horaryNumber}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 700 }}>
                {trSign(entry.signIndex, lang)} ({entry.signName})
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
                fontSize: '12px',
              }}
            >
              <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                <strong>{isHi ? 'राशि स्वामी (Sign Lord):' : 'Sign Lord:'}</strong>{' '}
                {trPlanet(entry.signLord, lang)}
              </div>
              <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                <strong>{isHi ? 'नक्षत्र (Star):' : 'Nakshatra:'}</strong>{' '}
                {entry.nakshatraName}
              </div>
              <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                <strong>{isHi ? 'नक्षत्र स्वामी (Star Lord):' : 'Star Lord:'}</strong>{' '}
                {trPlanet(entry.nakshatraLord, lang)}
              </div>
              <div
                style={{
                  padding: '6px 8px',
                  border: '1.5px solid var(--pl-accent-gold, #c59b27)',
                  borderRadius: '6px',
                  background: 'rgba(197, 155, 39, 0.1)',
                }}
              >
                <strong style={{ color: 'var(--pl-accent-gold, #c59b27)' }}>
                  {isHi ? 'के.पी. उप-स्वामी (Sub-Lord):' : 'KP Sub-Lord:'}
                </strong>{' '}
                <span style={{ fontWeight: 800 }}>{trPlanet(entry.subLord, lang)}</span>
              </div>
            </div>

            <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <strong>{isHi ? 'अंश विस्तार (Span):' : 'Degree Span:'}</strong>{' '}
              {entry.fromDms} → {entry.toDms} ({entry.spanDms})
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
