import React, { useMemo, useState } from 'react';
import {
  computeArudhaVargaComparison,
  computeJaiminiExtended,
  computeParashariJaiminiConvergence,
} from '../../astro/pdfGapEngines';
import type { ChartData } from '../../astro/types';
import { formatDateDmy } from '../../astro/time';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet } from '../../i18n/translations';

interface Props {
  chart: ChartData;
  nowMs?: number;
}

export const JaiminiExtendedDashasTab: React.FC<Props> = ({ chart, nowMs }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [defaultNowMs] = useState<number>(() => Date.now());
  const ext = useMemo(() => computeJaiminiExtended(chart, nowMs ?? defaultNowMs), [chart, nowMs, defaultNowMs]);

  return (
    <div className="jm-section">
      <h2 className="jm-section-title">
        {isHi
          ? 'जैमिनी राजयोग मैट्रिक्स (AK · AmK · PK · DK)'
          : 'Jaimini Raja Yoga Pairwise Matrix (AK · AmK · PK · DK)'}
      </h2>
      <div className="jm-table-wrap" style={{ marginBottom: 18 }}>
        <table className="jm-table">
          <thead>
            <tr>
              <th>{isHi ? 'युग्म' : 'Pair'}</th>
              <th>{isHi ? 'ग्रह' : 'Planets'}</th>
              <th>{isHi ? 'संबंध' : 'Relation'}</th>
              <th>{isHi ? 'स्थिति' : 'Status'}</th>
              <th>{isHi ? 'महत्व' : 'Significance'}</th>
            </tr>
          </thead>
          <tbody>
            {ext.rajaYogaMatrix.map((row) => (
              <tr key={row.pairKey} className={row.isFormed ? 'jm-row-ak' : ''}>
                <td><strong>{row.pairKey}</strong></td>
                <td>
                  {row.planetA ? trPlanet(row.planetA, lang) : '—'} –{' '}
                  {row.planetB ? trPlanet(row.planetB, lang) : '—'}
                </td>
                <td>{isHi ? row.relationHi : row.relation}</td>
                <td>
                  <span className={`jm-badge ${row.isFormed ? 'jm-badge-pos' : 'jm-badge-neu'}`}>
                    {row.isFormed ? (isHi ? 'निर्मित' : 'Formed') : (isHi ? 'नहीं' : 'Not Formed')}
                  </span>
                </td>
                <td className="small-cell">{isHi ? row.significanceHi : row.significanceEn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="jm-section-title">
        {isHi ? 'पदक्रम चर दशा (Padakrama Chara Dasha)' : 'Padakrama Chara Dasha'}
      </h3>
      <div className="jm-table-wrap" style={{ marginBottom: 18 }}>
        <table className="jm-table">
          <thead>
            <tr>
              <th>#</th>
              <th>{isHi ? 'राशि' : 'Sign'}</th>
              <th>{isHi ? 'स्वामी' : 'Lord'}</th>
              <th>{isHi ? 'वर्ष' : 'Years'}</th>
              <th>{isHi ? 'प्रारंभ' : 'Start'}</th>
              <th>{isHi ? 'समाप्ति' : 'End'}</th>
            </tr>
          </thead>
          <tbody>
            {ext.padakramaCharaDasha.map((p) => (
              <tr key={p.order} className={p.isCurrent ? 'jm-row-ak' : ''}>
                <td className="mono">{p.order}</td>
                <td><strong>{isHi ? p.signHi : p.signName}</strong>{p.isCurrent ? ' ★' : ''}</td>
                <td>{trPlanet(p.lord, lang)}</td>
                <td className="mono">{p.years}</td>
                <td className="mono">{formatDateDmy(p.startDate)}</td>
                <td className="mono">{formatDateDmy(p.endDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="jm-section-title">
        {isHi ? 'नवांश दशा (Navamsha Dasha)' : 'Navamsha Dasha (from D9 Lagna)'}
      </h3>
      <div className="jm-table-wrap">
        <table className="jm-table">
          <thead>
            <tr>
              <th>#</th>
              <th>{isHi ? 'D9 राशि' : 'D9 Sign'}</th>
              <th>{isHi ? 'वर्ष' : 'Years'}</th>
              <th>{isHi ? 'प्रारंभ' : 'Start'}</th>
              <th>{isHi ? 'समाप्ति' : 'End'}</th>
            </tr>
          </thead>
          <tbody>
            {ext.navamshaDasha.map((p) => (
              <tr key={p.order} className={p.isCurrent ? 'jm-row-ak' : ''}>
                <td className="mono">{p.order}</td>
                <td><strong>{isHi ? p.signHi : p.signName}</strong>{p.isCurrent ? ' ★' : ''}</td>
                <td className="mono">{p.years}</td>
                <td className="mono">{formatDateDmy(p.startDate)}</td>
                <td className="mono">{formatDateDmy(p.endDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ArudhaVargaComparisonTab: React.FC<{ chart: ChartData }> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const rows = useMemo(() => computeArudhaVargaComparison(chart), [chart]);

  return (
    <div className="jm-section">
      <h2 className="jm-section-title">
        {isHi
          ? 'आरुढ़ पद बनाम भाव (D1 · D9 · D10) एवं अपवाद ऑडिट'
          : 'Arudha Padas vs Bhava (D1 · D9 · D10) & Exception Audit'}
      </h2>
      <p className="jm-section-desc">
        {isHi
          ? 'यदि पद उसी भाव में पड़े या 7वें भाव में पड़े, तो शास्त्रीय अपवाद के अनुसार उससे 10वाँ भाव लिया जाता है।'
          : 'Classical Jaimini exception rule: if the calculated pada falls in the same bhava or the 7th from it, the 10th sign from that position is taken.'}
      </p>
      <div className="jm-table-wrap">
        <table className="jm-table">
          <thead>
            <tr>
              <th>{isHi ? 'पद' : 'Pada'}</th>
              <th>{isHi ? 'भाव (D1)' : 'Bhava (D1)'}</th>
              <th>{isHi ? 'स्वामी' : 'Lord'}</th>
              <th>{isHi ? 'D1 पद (लग्न से)' : 'D1 Pada (House)'}</th>
              <th>{isHi ? 'D9 पद' : 'D9 Pada'}</th>
              <th>{isHi ? 'D10 पद' : 'D10 Pada'}</th>
              <th>{isHi ? 'अपवाद नियम' : 'Exception Audit'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.house}>
                <td><strong>{r.label}</strong> (H{r.house})</td>
                <td>{isHi ? r.bhavaSignHi : r.bhavaSignEn}</td>
                <td>{trPlanet(r.lord, lang)}</td>
                <td>
                  <strong>{isHi ? r.d1PadaSignHi : r.d1PadaSignEn}</strong> (H{r.d1HouseFromLagna})
                </td>
                <td>{isHi ? r.d9PadaSignHi : r.d9PadaSignEn}</td>
                <td>{isHi ? r.d10PadaSignHi : r.d10PadaSignEn}</td>
                <td>
                  <span className={`jm-badge ${r.exceptionApplied === 'None' ? 'jm-badge-neu' : 'jm-badge-pos'}`}>
                    {isHi ? r.exceptionAppliedHi : r.exceptionApplied}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ParashariJaiminiConvergenceTab: React.FC<{ chart: ChartData }> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const rows = useMemo(() => computeParashariJaiminiConvergence(chart), [chart]);

  return (
    <div className="jm-section">
      <h2 className="jm-section-title">
        {isHi
          ? 'पाराशरी बनाम जैमिनी समन्वय जांच'
          : 'Parashari vs Jaimini Side-by-Side Convergence Check'}
      </h2>
      <p className="jm-section-desc">
        {isHi
          ? 'प्रमुख जीवन क्षेत्रों के लिए पाराशरी भावेश, जैमिनी कारक और आरुढ़ पद (D1/D9/D10) की एक साथ तुलना।'
          : 'Side-by-side comparison of Parashari house lords, Jaimini Chara Karakas, and Arudha Padas (D1/D9/D10) across core life domains.'}
      </p>
      <div className="jm-table-wrap">
        <table className="jm-table">
          <thead>
            <tr>
              <th>{isHi ? 'जीवन क्षेत्र' : 'Life Domain'}</th>
              <th>{isHi ? 'पाराशरी संकेत' : 'Parashari'}</th>
              <th>{isHi ? 'जैमिनी कारक' : 'Jaimini Karaka'}</th>
              <th>{isHi ? 'आरुढ़ पद (D1/D9/D10)' : 'Arudha (D1/D9/D10)'}</th>
              <th>{isHi ? 'सहमति' : 'Convergence'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.domainEn}>
                <td><strong>{isHi ? r.domainHi : r.domainEn}</strong></td>
                <td className="small-cell">{isHi ? r.parashariHi : r.parashariEn}</td>
                <td className="small-cell">{isHi ? r.jaiminiHi : r.jaiminiEn}</td>
                <td className="small-cell">{isHi ? r.arudhaHi : r.arudhaEn}</td>
                <td>
                  <span
                    className={`jm-badge ${
                      r.convergence === 'Strong Agreement'
                        ? 'jm-badge-pos'
                        : r.convergence === 'Mixed / Complementary'
                          ? 'jm-badge-neu'
                          : 'jm-badge-neg'
                    }`}
                  >
                    {isHi ? r.convergenceHi : r.convergence}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
