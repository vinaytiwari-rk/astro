import React, { useMemo, useState } from 'react';
import { Compass, Globe, Layers, Orbit } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import { MediniSarvatobhadraSvg } from '../components/MediniSarvatobhadraSvg';
import {
  computeMonthlyLunationTrigger,
  computeMundaneAstrocartography,
  computeOuterPlanetCycles,
  computeTropicalIngressChart,
  type CardinalIngressType,
} from '../western/westernMundaneEngine';
import type { MediniSettings } from '../types';

export interface MediniWesternAndSbcViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

export const MediniWesternAndSbcView: React.FC<MediniWesternAndSbcViewProps> = ({ settings, isHi }) => {
  const [year, setYear] = useState<number>(settings.referenceEpochYear || 2026);
  const [ingressType, setIngressType] = useState<CardinalIngressType>('aries');

  const country = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0],
    [settings.selectedCountryId]
  );
  const offsetMinutes = country.countryId === 'IN' ? 330 : 0;

  const ingress = useMemo(
    () =>
      computeTropicalIngressChart({
        year,
        ingressType,
        latitude: country.latitude,
        longitude: country.longitude,
        timezone: country.primaryTimezone,
        offsetMinutes,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [year, ingressType, country, offsetMinutes, settings.ayanamsa, settings.nodeMode]
  );

  const lunation = useMemo(
    () =>
      computeMonthlyLunationTrigger({
        year,
        monthZeroIndexed: new Date().getUTCMonth(),
        ingressAscSignIdx: ingress.snapshot.ascendantSignIndex,
      }),
    [year, ingress.snapshot.ascendantSignIndex]
  );

  const outerCycles = useMemo(() => computeOuterPlanetCycles(Date.now()), []);
  const acgHits = useMemo(() => computeMundaneAstrocartography(Date.parse(ingress.ingressUtcIso)), [ingress.ingressUtcIso]);
  const sbcReport = useMemo(
    () => computeSarvatobhadraReport({ utcMs: Date.now(), ayanamsha: settings.ayanamsa, nodeMode: settings.nodeMode }),
    [settings.ayanamsa, settings.nodeMode]
  );

  return (
    <div className="av-medini-stack">
      {/* Western Cardinal Ingress + Lunation */}
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2>
              <Compass size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'वेस्टर्न मेदिनी टूलकिट + वैदिक सर्वतोभद्र चक्र (SBC)'
                : 'Western Mundane Toolkit + Vedic Sarvatobhadra Chakra (SBC)'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? `सक्रिय देश: ${country.nameHi} (${country.capitalCity}) · Aries/Cancer/Libra/Capricorn Ingress, Lunations, Great Conjunctions, Astrocartography व 28-नक्षत्र वेध`
                : `Active Country: ${country.nameEn} (${country.capitalCity}) · Cardinal Ingresses, Lunations, Great Conjunctions, Astrocartography & 28-Nakshatra SBC Vedha`}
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
                style={{ width: 84, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border, #cbd5e1)' }}
              />
            </label>
            <label className="av-medini-field-inline">
              <span>{isHi ? 'Ingress:' : 'Ingress:'}</span>
              <select value={ingressType} onChange={(e) => setIngressType(e.target.value as CardinalIngressType)}>
                <option value="aries">Aries 0° (Vernal Equinox)</option>
                <option value="cancer">Cancer 0° (Summer Solstice)</option>
                <option value="libra">Libra 0° (Autumnal Equinox)</option>
                <option value="capricorn">Capricorn 0° (Winter Solstice)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="av-medini-two-col" style={{ marginTop: 12 }}>
          <div className="av-medini-info-box">
            <strong>{isHi ? 'Cardinal Ingress कुंडली:' : 'Cardinal Ingress Chart:'}</strong>
            <p style={{ margin: '6px 0 4px' }}>{isHi ? ingress.summaryHi : ingress.summaryEn}</p>
            <p className="av-medini-muted" style={{ margin: 0 }}>{isHi ? ingress.modalityMeaningHi : ingress.modalityMeaningEn}</p>
          </div>
          <div className="av-medini-info-box">
            <strong>{isHi ? 'मासिक अमावस्या/पूर्णिमा (Lunation Trigger):' : 'Monthly Lunation (New & Full Moon):'}</strong>
            <p style={{ margin: '6px 0 0' }}>{isHi ? lunation.summaryHi : lunation.summaryEn}</p>
          </div>
        </div>
      </section>

      {/* Outer Planet Great Conjunctions */}
      <section className="av-medini-card">
        <h3>
          <Orbit size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'महायुति व बाह्य ग्रह चक्र (Great Conjunctions & Outer Cycles)' : 'Great Conjunctions & Outer-Planet Mundane Cycles'}
        </h3>
        <div className="av-medini-two-col" style={{ marginTop: 10 }}>
          {outerCycles.map((cyc) => (
            <div key={cyc.pair} className="av-medini-info-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>{isHi ? cyc.pairHi : cyc.pair}</span>
                <span className="av-medini-pill" style={{ fontSize: 11 }}>{cyc.aspectName}</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 12 }}>{isHi ? cyc.cycleEraHi : cyc.cycleEraEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mundane Astrocartography (ACG) */}
      <section className="av-medini-card">
        <h3>
          <Globe size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'मेदिनी एस्ट्रोकार्टोग्राफी (Astrocartography Angular Lines)' : 'Mundane Astrocartography (Active Capital Lines)'}
        </h3>
        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'राजधानी' : 'Capital'}</th>
                <th>{isHi ? 'ग्रह व रेखा' : 'Planet Line'}</th>
                <th>{isHi ? 'अंतर (Orb)' : 'Orb'}</th>
                <th>{isHi ? 'फल' : 'Mundane Signal'}</th>
              </tr>
            </thead>
            <tbody>
              {acgHits.map((h, i) => (
                <tr key={i}>
                  <td><strong>{h.capital}</strong></td>
                  <td>{h.planetId} ({h.lineType})</td>
                  <td>{h.orbDeg}°</td>
                  <td style={{ fontSize: 12 }}>{isHi ? h.meaningHi : h.meaningEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Vedic Sarvatobhadra Chakra (SBC) */}
      <section className="av-medini-card">
        <h3>
          <Layers size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'वैदिक सर्वतोभद्र चक्र (9×9 ग्रिड व 28-नक्षत्र वेध: देश व बाज़ार)' : 'Vedic Sarvatobhadra Chakra (9×9 Grid & 28-Nakshatra Vedha: Countries & Markets)'}
        </h3>
        <div style={{ margin: '12px 0' }}>
          <MediniSarvatobhadraSvg planets={ingress.snapshot.planets} hits={sbcReport.hits} isHi={isHi} />
        </div>
        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>{isHi ? 'देश / क्षेत्र' : 'Country / Sector'}</th>
                <th>{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                <th>{isHi ? 'वेध स्थिति' : 'Vedha Status'}</th>
              </tr>
            </thead>
            <tbody>
              {sbcReport.countryScores.map((cs) => (
                <tr key={cs.countryId}>
                  <td><strong>{isHi ? cs.nameHi : cs.nameEn}</strong></td>
                  <td>{cs.nakshatraName}</td>
                  <td style={{ fontSize: 12 }}>{isHi ? cs.statusHi : cs.statusEn}</td>
                </tr>
              ))}
              {sbcReport.commodityAlerts.map((ca, idx) => (
                <tr key={`com-${idx}`}>
                  <td><strong>{isHi ? ca.sectorHi : ca.sectorEn}</strong></td>
                  <td>{ca.nakshatraName}</td>
                  <td style={{ fontSize: 12 }}>{isHi ? ca.noteHi : ca.noteEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
