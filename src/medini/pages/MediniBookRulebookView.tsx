import React, { useMemo, useState } from 'react';
import { BookOpen, CloudRain, Compass, Layers } from 'lucide-react';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';
import type { MediniSettings } from '../types';

interface MediniBookRulebookViewProps {
  settings?: MediniSettings;
  isHi: boolean;
}

export const MediniBookRulebookView: React.FC<MediniBookRulebookViewProps> = ({ settings, isHi }) => {
  const [year, setYear] = useState<number>(settings?.referenceEpochYear || new Date().getUTCFullYear());
  const [month, setMonth] = useState<number>(new Date().getUTCMonth());

  const report = useMemo(
    () =>
      evaluateMediniBookRulebook({
        year,
        monthZeroIndexed: month,
        ayanamsha: settings?.ayanamsa || 'lahiri',
        nodeMode: settings?.nodeMode || 'mean',
      }),
    [year, month, settings?.ayanamsa, settings?.nodeMode]
  );

  return (
    <div className="av-medini-stack" style={{ marginTop: 14 }}>
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h3>
              <BookOpen size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'मेदिनीय ज्योतिष.pdf (117 पृष्ठ) — अध्यायवार नियम मूल्यांकन (Chapters 1–11)'
                : 'Mediniya Jyotish Book Rulebook (Chapters 1–11) — Live Rule Evaluation'}
            </h3>
            <p className="av-medini-muted" style={{ fontSize: 12 }}>
              {isHi
                ? 'प्रत्येक नियम मूल Rule ID, पृष्ठ संख्या व सत्यापन स्थिति के साथ अलग-अलग दिखाया गया है।'
                : 'Every classical rule evaluated independently with Rule ID, page citation, and validation status.'}
            </p>
          </div>
          <div className="av-medini-filter-row">
            <label className="av-medini-field-inline">
              <span>{isHi ? 'वर्ष:' : 'Year:'}</span>
              <input
                type="number"
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(Math.min(2100, Math.max(1900, Number(e.target.value) || 2026)))}
                style={{ width: 80, padding: '5px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
              />
            </label>
            <label className="av-medini-field-inline">
              <span>{isHi ? 'मास:' : 'Month:'}</span>
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {Array.from({ length: 12 }).map((_, idx) => (
                  <option key={idx} value={idx}>
                    {new Date(Date.UTC(2026, idx, 1)).toLocaleString('en-US', { month: 'short' })}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Ch 1 + Ch 6 Summary */}
        <div className="av-medini-two-col" style={{ marginTop: 10 }}>
          <div className="av-medini-info-box">
            <strong>
              <Compass size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {isHi ? 'अध्याय 1: संवत्सर समूह व अंग वेध (M1-004, M1-006)' : 'Chapter 1: Samvatsara Group & Anga (M1-004, M1-006)'}
            </strong>
            <p style={{ margin: '6px 0 4px', fontSize: 12.5 }}>
              <strong>{isHi ? 'समूह अधिपति:' : '20-Yr Group Lord:'}</strong> {report.samvatsaraGroupLord.group} → {report.samvatsaraGroupLord.lord}
            </p>
            {report.angaAfflictions.length === 0 ? (
              <p className="av-medini-muted" style={{ margin: 0, fontSize: 12 }}>
                {isHi ? 'संवत्सर अंग नक्षत्रों (शरीर/नाभि/हृदय/पुष्प) में कोई क्रूर वेध नहीं।' : 'No malefic occupation in Samvatsara Anga Nakshatras.'}
              </p>
            ) : (
              <ul style={{ margin: '4px 0 0 16px', padding: 0, fontSize: 12 }}>
                {report.angaAfflictions.map((a, i) => (
                  <li key={i}>
                    <strong>[{a.ruleId}] {isHi ? a.titleHi : a.titleEn}:</strong> {isHi ? a.indicationHi : a.indicationEn} ({a.astrologicalBasis})
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="av-medini-info-box">
            <strong>
              <CloudRain size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {isHi ? 'अध्याय 6: नक्षत्र संख्या बोधक व ग्रह योग (M6-003..018)' : 'Chapter 6: Nakshatra Sankhya Bodhak & Rain Yogas'}
            </strong>
            <p style={{ margin: '6px 0 4px', fontSize: 12.5 }}>
              <strong>Sun/Moon Category:</strong> {report.nakshatraSankhyaBodhak.sunCategory} / {report.nakshatraSankhyaBodhak.moonCategory} ·{' '}
              <strong>Gender:</strong> {report.nakshatraSankhyaBodhak.sunGender} + {report.nakshatraSankhyaBodhak.moonGender}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 12 }}>
              {isHi ? report.nakshatraSankhyaBodhak.resultHi : report.nakshatraSankhyaBodhak.resultEn}
            </p>
            {report.planetaryRainfallYogas.map((y) => (
              <div key={y.ruleId} style={{ fontSize: 12, marginTop: 4 }}>
                • <code>{y.ruleId}</code> ({y.pageRef}): {isHi ? y.indicationHi : y.indicationEn}
              </div>
            ))}
            {report.prashnaRainfall.map((p) => (
              <div key={p.ruleId} style={{ fontSize: 12, marginTop: 4, color: '#b45309' }}>
                • <code>{p.ruleId}</code> ({p.pageRef}): {isHi ? p.indicationHi : p.indicationEn}
              </div>
            ))}
          </div>
        </div>

        {/* Chapter 10: Monthly Graha Char Table */}
        <div style={{ marginTop: 12 }}>
          <strong style={{ fontSize: 13 }}>
            <Layers size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            {isHi
              ? `अध्याय 10: मासिक ग्रहचार व वस्तु तेजी-मंदी (Conflicting Signals: ${report.conflictingTrendsCount})`
              : `Chapter 10: Monthly Graha Char Commodity Signals (Conflicting Signals: ${report.conflictingTrendsCount})`}
          </strong>
          <div className="av-medini-table-wrap" style={{ marginTop: 8 }}>
            <table className="av-medini-table">
              <thead>
                <tr>
                  <th>{isHi ? 'ग्रह' : 'Planet'}</th>
                  <th>{isHi ? 'राशि व नक्षत्र (चरण)' : 'Sign & Nakshatra (Pada)'}</th>
                  <th>{isHi ? 'गति' : 'Motion'}</th>
                  <th>{isHi ? 'संकेत' : 'Trend'}</th>
                  <th>{isHi ? 'पुस्तक आधारित फल (पृष्ठ 87–112)' : 'Source Indication (p. 87–112)'}</th>
                </tr>
              </thead>
              <tbody>
                {report.grahaCharMonthly.map((g) => (
                  <tr key={g.ruleId}>
                    <td><strong>{g.planetId}</strong></td>
                    <td>{g.signName} · {g.nakshatraName} ({g.pada})</td>
                    <td>{g.motionState}</td>
                    <td><span className="av-medini-pill" style={{ fontSize: 11 }}>{g.commodityTrend}</span></td>
                    <td style={{ fontSize: 12 }}>{isHi ? g.indicationHi : g.indicationEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
