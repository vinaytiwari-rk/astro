import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, Globe, Layers, Orbit, Scale, Search } from 'lucide-react';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import { MediniSarvatobhadraSvg } from '../components/MediniSarvatobhadraSvg';
import {
  MEDINI_TECHNIQUE_REGISTRY,
  type TechniqueTradition,
} from '../registry/techniqueRegistry';
import { computeMultiSystemConsensus } from '../traditions/multiSystemConsensusEngine';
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
  const [traditionFilter, setTraditionFilter] = useState<'all' | TechniqueTradition>('all');
  const [techQuery, setTechQuery] = useState<string>('');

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

  const consensus = useMemo(
    () =>
      computeMultiSystemConsensus({
        year,
        latitude: country.latitude,
        longitude: country.longitude,
        timezone: country.primaryTimezone,
        offsetMinutes,
        ayanamsha: settings.ayanamsa,
        nodeMode: settings.nodeMode,
      }),
    [year, country, offsetMinutes, settings.ayanamsa, settings.nodeMode]
  );

  const filteredTechniques = useMemo(() => {
    const q = techQuery.trim().toLowerCase();
    return MEDINI_TECHNIQUE_REGISTRY.filter((entry) => {
      if (traditionFilter !== 'all' && entry.tradition !== traditionFilter) return false;
      if (!q) return true;
      return (
        entry.techniqueId.toLowerCase().includes(q) ||
        entry.name.toLowerCase().includes(q) ||
        entry.astrologer.toLowerCase().includes(q) ||
        entry.book.toLowerCase().includes(q) ||
        entry.eventCategories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [traditionFilter, techQuery]);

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

      {/* Multi-Tradition Mundane Lab */}
      <section className="av-medini-card">
        <h3>
          <Scale size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi
            ? 'बहु-परंपरा मेदिनी प्रयोगशाला (भारतीय · हेलेनिस्टिक · फ़ारसी-अरबी · मध्यकालीन · आधुनिक)'
            : 'Multi-Tradition Mundane Lab (Indian · Hellenistic · Persian-Arabic · Medieval · Modern)'}
        </h3>
        <p style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
          {isHi
            ? 'प्रत्येक परंपरा का स्वतंत्र निष्कर्ष बिना किसी अपारदर्शी अंकों के — सहमति व मतभेद स्पष्ट रूप से।'
            : 'Independent outputs from 5 historical traditions without opaque weighted scoring — agreements and contradictions surfaced transparently.'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 10,
            marginTop: 12,
          }}
        >
          {consensus.traditionOutputs.map((t) => (
            <div
              key={t.traditionId}
              style={{
                border: '1px solid var(--av-border, rgba(148,163,184,0.25))',
                borderRadius: 8,
                padding: 10,
                background: 'rgba(15,23,42,0.28)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 12.5 }}>{isHi ? t.traditionNameHi : t.traditionNameEn}</strong>
                <span
                  style={{
                    fontSize: 10.5,
                    padding: '2px 7px',
                    borderRadius: 999,
                    textTransform: 'uppercase',
                    background:
                      t.stance === 'caution'
                        ? 'rgba(239,68,68,0.18)'
                        : t.stance === 'constructive'
                          ? 'rgba(34,197,94,0.18)'
                          : 'rgba(234,179,8,0.18)',
                    color:
                      t.stance === 'caution'
                        ? '#fca5a5'
                        : t.stance === 'constructive'
                          ? '#86efac'
                          : '#fde047',
                  }}
                >
                  {t.stance}
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                {isHi ? t.headlineHi : t.headlineEn}
              </div>
              <p style={{ fontSize: 11.5, opacity: 0.88, marginTop: 4, lineHeight: 1.45 }}>
                {isHi ? t.detailsHi : t.detailsEn}
              </p>
              <div style={{ fontSize: 10.5, opacity: 0.65, marginTop: 6 }}>{t.methodologyNoteEn}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 10,
            marginTop: 12,
          }}
        >
          <div style={{ padding: 10, borderRadius: 8, background: 'rgba(34,197,94,0.08)' }}>
            <strong style={{ fontSize: 12 }}>
              {isHi ? 'साझा संकेत (Convergence)' : 'Common Themes (Convergence)'}
            </strong>
            <ul style={{ margin: '6px 0 0 16px', fontSize: 12, lineHeight: 1.5 }}>
              {(isHi ? consensus.commonThemesHi : consensus.commonThemesEn).map((line, idx) => (
                <li key={`ct-${idx}`}>{line}</li>
              ))}
            </ul>
          </div>
          <div style={{ padding: 10, borderRadius: 8, background: 'rgba(245,158,11,0.08)' }}>
            <strong style={{ fontSize: 12 }}>
              {isHi ? 'विरोधाभासी संकेत (Contradictions)' : 'Conflicting Indications (Divergence)'}
            </strong>
            <ul style={{ margin: '6px 0 0 16px', fontSize: 12, lineHeight: 1.5 }}>
              {(isHi ? consensus.conflictingIndicationsHi : consensus.conflictingIndicationsEn).map((line, idx) => (
                <li key={`ci-${idx}`}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ marginTop: 10, fontSize: 11, opacity: 0.72 }}>
          {(isHi ? consensus.experimentalNotesHi : consensus.experimentalNotesEn).join(' ')}
        </div>
      </section>

      {/* Technique Encyclopedia Registry */}
      <section className="av-medini-card">
        <h3>
          <BookOpen size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {isHi ? 'मेदिनी तकनीक विश्वकोश रजिस्ट्री (Technique Registry)' : 'Medini Technique Encyclopedia Registry'}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={13} style={{ position: 'absolute', left: 9, top: 9, opacity: 0.6 }} />
            <input
              type="text"
              value={techQuery}
              onChange={(e) => setTechQuery(e.target.value)}
              placeholder={isHi ? 'तकनीक, आचार्य या ग्रंथ खोजें...' : 'Search technique ID, astrologer, book, category...'}
              style={{ width: '100%', padding: '6px 10px 6px 28px', borderRadius: 6, fontSize: 12 }}
            />
          </div>
          <select
            value={traditionFilter}
            onChange={(e) => setTraditionFilter(e.target.value as 'all' | TechniqueTradition)}
            style={{ padding: '6px 10px', borderRadius: 6, fontSize: 12 }}
          >
            <option value="all">{isHi ? 'सभी परंपराएँ' : 'All Traditions'}</option>
            <option value="indian_samhita">Indian Samhita</option>
            <option value="hellenistic">Hellenistic</option>
            <option value="persian_arabic">Persian-Arabic</option>
            <option value="medieval">Medieval</option>
            <option value="modern_western">Modern Western</option>
          </select>
        </div>

        <div className="av-medini-table-wrap" style={{ marginTop: 10 }}>
          <table className="av-medini-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{isHi ? 'तकनीक व स्रोत' : 'Technique & Classical Source'}</th>
                <th>{isHi ? 'सूत्र / पद्धति' : 'Formula & Scope'}</th>
                <th>{isHi ? 'सत्यापन व स्थिति' : 'Validation & Status'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredTechniques.map((entry) => (
                <tr key={entry.techniqueId}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11.5 }}>{entry.techniqueId}</td>
                  <td style={{ fontSize: 12 }}>
                    <strong>{entry.name}</strong>
                    <div style={{ opacity: 0.78, fontSize: 11 }}>
                      {entry.astrologer} · {entry.book} ({entry.chapter})
                    </div>
                  </td>
                  <td style={{ fontSize: 11.5 }}>
                    <div>{entry.formula}</div>
                    <div style={{ opacity: 0.7, fontSize: 10.5, marginTop: 2 }}>{entry.limitations}</div>
                  </td>
                  <td style={{ fontSize: 11 }}>
                    <div>{entry.sourceValidation}</div>
                    <div style={{ opacity: 0.75 }}>{entry.implementationStatus}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
