import React, { useEffect, useState } from 'react';

export interface MediniYearControlProps {
  year: number;
  onChangeYear: (nextYear: number) => void;
  minYear?: number;
  maxYear?: number;
  isHi?: boolean;
}

export const MediniYearControl: React.FC<MediniYearControlProps> = ({
  year,
  onChangeYear,
  minYear = 1800,
  maxYear = 2300,
  isHi = false,
}) => {
  const [draft, setDraft] = useState<string>(String(year));

  useEffect(() => {
    setDraft(String(year));
  }, [year]);

  const commitDraft = (raw: string) => {
    const parsed = parseInt(raw.trim(), 10);
    if (Number.isFinite(parsed) && parsed >= minYear && parsed <= maxYear) {
      onChangeYear(parsed);
      setDraft(String(parsed));
    } else {
      setDraft(String(year));
    }
  };

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <button
        type="button"
        className="av-medini-pill"
        title={isHi ? 'पिछला वर्ष' : 'Previous Year'}
        onClick={() => onChangeYear(Math.max(minYear, year - 1))}
        style={{ padding: '4px 8px', fontWeight: 700 }}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        maxLength={4}
        className="av-medini-input"
        aria-label={isHi ? 'वर्ष' : 'Year'}
        style={{ width: 68, textAlign: 'center', fontFamily: 'monospace' }}
        value={draft}
        onChange={(e) => {
          const val = e.target.value.replace(/[^0-9]/g, '');
          setDraft(val);
          if (val.length === 4) {
            const parsed = parseInt(val, 10);
            if (parsed >= minYear && parsed <= maxYear) {
              onChangeYear(parsed);
            }
          }
        }}
        onBlur={() => commitDraft(draft)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitDraft(draft);
          }
        }}
      />
      <button
        type="button"
        className="av-medini-pill"
        title={isHi ? 'अगला वर्ष' : 'Next Year'}
        onClick={() => onChangeYear(Math.min(maxYear, year + 1))}
        style={{ padding: '4px 8px', fontWeight: 700 }}
      >
        +
      </button>
    </div>
  );
};
