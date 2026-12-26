/**
 * Professional Astrology Tools — Multi-Method Vedic & Western Analysis UI
 *
 * Replaces the retired "360° Comprehensive Life Matrix Snapshot Dossier".
 * Preserves AV Astro Vibe's light cream/saffron aesthetic (NO dark headers).
 * Works cleanly on both Desktop Web and Android/Mobile.
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { ChartData } from '../../astro/types';
import { computeLifeSnapshotDossierReport } from '../../astro/predictions/lifeSnapshotDossierEngine';
import {
  PROFESSIONAL_DOMAINS,
  computeIntegratedLifeAnalysis,
  computeProfessionalDomainReport,
  createEmptyLifeContext,
  type EvidenceStrengthLabel,
  type LifeContextProfile,
  type ParentalSituation,
  type ProfessionalDomainId,
  type SpiritualLifestyle,
  type MaritalSituation,
  type ChildrenSituation,
  type SiblingSituation,
  type CareerSituation,
  type PropertySituation,
} from '../../astro/professional';
import { useLanguage } from '../../i18n/LanguageContext';

interface ProfessionalAstrologyToolsViewProps {
  chart: ChartData;
  initialDomain?: ProfessionalDomainId | 'integrated' | 'deep-75';
}

function getEvidenceBadgeStyle(label: EvidenceStrengthLabel): React.CSSProperties {
  if (label === 'Strong Traditional Indicators') {
    return { background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' };
  }
  if (label === 'Moderate Traditional Indicators') {
    return { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' };
  }
  if (label === 'Conflicting Indicators') {
    return { background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' };
  }
  if (label === 'Insufficient Evidence') {
    return { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' };
  }
  return { background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' };
}

export const ProfessionalAstrologyToolsView: React.FC<ProfessionalAstrologyToolsViewProps> = ({
  chart,
  initialDomain = 'parents',
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [selected, setSelected] = useState<ProfessionalDomainId | 'integrated' | 'deep-75'>(initialDomain);
  const [contextOpen, setContextOpen] = useState(false);
  const [showTechnicalProof, setShowTechnicalProof] = useState(false);
  const [lifeContext, setLifeContext] = useState<LifeContextProfile>(() => createEmptyLifeContext());
  const [deepPillarFilter, setDeepPillarFilter] = useState<string>('all');

  const domainReport = useMemo(() => {
    if (selected === 'integrated' || selected === 'deep-75') return null;
    return computeProfessionalDomainReport(chart, selected, { lifeContext });
  }, [chart, selected, lifeContext]);

  const integratedReport = useMemo(() => {
    if (selected !== 'integrated') return null;
    return computeIntegratedLifeAnalysis(chart, { lifeContext });
  }, [chart, selected, lifeContext]);

  const deepDossier = useMemo(() => {
    if (selected !== 'deep-75') return null;
    return computeLifeSnapshotDossierReport(chart);
  }, [chart, selected]);

  const setParental = (val: ParentalSituation) =>
    setLifeContext((prev) => ({ ...prev, parentalSituations: [val] }));

  return (
    <div className="view-stack" style={{ gap: '14px' }}>
      {/* Clean Light Header — No Dark Banners */}
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              <span>{isHi ? 'प्रोफेशनल ज्योतिष विश्लेषण उपकरण' : 'Professional Astrology Tools'}</span>
            </h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '12px', lineHeight: 1.5 }}>
              {isHi
                ? '18 स्वतंत्र जीवन-क्षेत्र मॉड्यूल · वैदिक (निरयण) व वेस्टर्न (सायण) स्वतंत्र गणना · अंतर-क्षेत्रीय व समय-संवेदनशीलता इंजन'
                : '18 independent life-domain modules · Independent Vedic & Western calculations · Context & Birth-Time Sensitivity Engines'}
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setContextOpen((o) => !o)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}
          >
            <UserCheck size={14} />
            <span>{isHi ? 'ज्योतिषी परामर्श संदर्भ (वैकल्पिक)' : 'Astrologer Consultation Context (Optional)'}</span>
            {contextOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Optional Privacy-Respecting Life Circumstances Panel */}
        {contextOpen && (
          <div
            style={{
              marginTop: '12px',
              padding: '12px',
              background: 'var(--bg-subtle)',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '10px',
              fontSize: '12px',
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'माता-पिता / पालन-पोषण' : 'Parents / Upbringing'}</span>
              <select
                value={lifeContext.parentalSituations?.[0] ?? 'unknown'}
                onChange={(e) => setParental(e.target.value as ParentalSituation)}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="both_alive">{isHi ? 'दोनों जीवित' : 'Both Biological Parents Alive'}</option>
                <option value="father_deceased">{isHi ? 'पिता दिवंगत' : 'Father Deceased'}</option>
                <option value="mother_deceased">{isHi ? 'माता दिवंगत' : 'Mother Deceased'}</option>
                <option value="both_deceased">{isHi ? 'दोनों दिवंगत' : 'Both Parents Deceased'}</option>
                <option value="orphaned_childhood">{isHi ? 'बाल्यावस्था में अनाथ' : 'Orphaned (Childhood)'}</option>
                <option value="orphaned_adulthood">{isHi ? 'वयस्क अवस्था में अनाथ' : 'Orphaned (Adulthood)'}</option>
                <option value="adopted">{isHi ? 'दत्तक (Adopted)' : 'Adopted'}</option>
                <option value="foster_upbringing">{isHi ? 'पालक अभिभावक' : 'Foster-Parent Upbringing'}</option>
                <option value="single_parent">{isHi ? 'एकल अभिभावक' : 'Single-Parent Upbringing'}</option>
                <option value="parents_separated_divorced">{isHi ? 'माता-पिता अलग/तलाकशुदा' : 'Parents Separated / Divorced'}</option>
                <option value="estranged_from_parents">{isHi ? 'माता-पिता से दूरी' : 'Estranged from Parents'}</option>
                <option value="raised_by_grandparents_relatives">{isHi ? 'दादा-दादी/रिश्तेदारों द्वारा' : 'Raised by Grandparents / Relatives'}</option>
                <option value="institutional_upbringing">{isHi ? 'संस्थागत पालन-पोषण' : 'Institutional Upbringing'}</option>
                <option value="unknown_biological_parentage">{isHi ? 'जैविक माता-पिता अज्ञात' : 'Unknown Biological Parentage'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'वैवाहिक स्थिति' : 'Marital Status'}</span>
              <select
                value={lifeContext.maritalSituation ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, maritalSituation: e.target.value as MaritalSituation }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="unmarried">{isHi ? 'अविवाहित' : 'Unmarried'}</option>
                <option value="married">{isHi ? 'विवाहित' : 'Married'}</option>
                <option value="divorced">{isHi ? 'तलाकशुदा' : 'Divorced'}</option>
                <option value="widowed">{isHi ? 'विधवा/विधुर' : 'Widowed'}</option>
                <option value="remarried">{isHi ? 'पुनर्विवाहित' : 'Remarried'}</option>
                <option value="separated">{isHi ? 'अलग' : 'Separated'}</option>
                <option value="celibate_renunciate">{isHi ? 'ब्रह्मचर्य / संन्यासी' : 'Celibate / Renunciate'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'संतान स्थिति' : 'Children'}</span>
              <select
                value={lifeContext.childrenSituation ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, childrenSituation: e.target.value as ChildrenSituation }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="has_children">{isHi ? 'संतान है' : 'Has Children'}</option>
                <option value="no_children">{isHi ? 'संतान नहीं' : 'No Children'}</option>
                <option value="voluntarily_childfree">{isHi ? 'स्वेच्छा से निस्संतान' : 'Voluntarily Childfree'}</option>
                <option value="adoptive_parent">{isHi ? 'दत्तक अभिभावक' : 'Adoptive Parent'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'भाई-बहन' : 'Siblings'}</span>
              <select
                value={lifeContext.siblingSituation ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, siblingSituation: e.target.value as SiblingSituation }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="has_siblings">{isHi ? 'भाई-बहन हैं' : 'Has Siblings'}</option>
                <option value="only_child">{isHi ? 'इकलौती संतान' : 'Only Child'}</option>
                <option value="step_siblings">{isHi ? 'सौतेले भाई-बहन' : 'Step-Siblings'}</option>
                <option value="deceased_sibling">{isHi ? 'दिवंगत भाई-बहन' : 'Deceased Sibling'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'करियर / जीवनचर्या' : 'Career / Livelihood'}</span>
              <select
                value={lifeContext.careerSituation ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, careerSituation: e.target.value as CareerSituation }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="employed">{isHi ? 'नौकरी' : 'Employed'}</option>
                <option value="business_self_employed">{isHi ? 'व्यवसाय / स्व-रोज़गार' : 'Business / Self-Employed'}</option>
                <option value="student">{isHi ? 'विद्यार्थी' : 'Student'}</option>
                <option value="homemaking">{isHi ? 'गृहस्थ सेवा' : 'Homemaking'}</option>
                <option value="unemployed">{isHi ? 'बेरोज़गार / संक्रमण' : 'Unemployed / In Transition'}</option>
                <option value="retired">{isHi ? 'सेवानिवृत्त' : 'Retired'}</option>
                <option value="monastic_renunciate">{isHi ? 'मठवासी / संन्यासी' : 'Monastic / Renunciate'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'आध्यात्मिक / संन्यास स्थिति' : 'Spiritual / Renunciation'}</span>
              <select
                value={lifeContext.spiritualLifestyle ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, spiritualLifestyle: e.target.value as SpiritualLifestyle }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="householder">{isHi ? 'गृहस्थ जीवन' : 'Householder'}</option>
                <option value="spiritual_inclination">{isHi ? 'आध्यात्मिक रुचि' : 'Spiritual Inclination'}</option>
                <option value="vairagya_detachment">{isHi ? 'वैराग्य' : 'Vairagya / Detachment'}</option>
                <option value="temporary_withdrawal">{isHi ? 'अस्थायी एकांत' : 'Temporary Withdrawal'}</option>
                <option value="voluntary_simplicity">{isHi ? 'सादा जीवन' : 'Voluntary Simplicity'}</option>
                <option value="brahmacharya">{isHi ? 'ब्रह्मचर्य' : 'Brahmacharya'}</option>
                <option value="formal_renunciation_sanyasa">{isHi ? 'औपचारिक संन्यास' : 'Formal Sanyasa'}</option>
                <option value="established_monastic">{isHi ? 'स्थापित मठवासी जीवन' : 'Established Monastic Life'}</option>
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontWeight: 600 }}>{isHi ? 'आवास / संपत्ति' : 'Housing / Property'}</span>
              <select
                value={lifeContext.propertySituation ?? 'unknown'}
                onChange={(e) => setLifeContext((p) => ({ ...p, propertySituation: e.target.value as PropertySituation }))}
                style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' }}
              >
                <option value="unknown">{isHi ? 'अज्ञात / नहीं बताया' : 'Unknown / Not Disclosed'}</option>
                <option value="owns_property">{isHi ? 'स्वयं की संपत्ति' : 'Owns Property'}</option>
                <option value="rented_housing">{isHi ? 'किराए का आवास' : 'Rented Housing'}</option>
                <option value="inherited_only">{isHi ? 'केवल पैतृक' : 'Inherited Only'}</option>
                <option value="non_material_lifestyle">{isHi ? 'गैर-भौतिक जीवनशैली' : 'Non-Material Lifestyle'}</option>
                <option value="relocating">{isHi ? 'स्थान परिवर्तन' : 'Relocating'}</option>
              </select>
            </label>
          </div>
        )}

        {/* Domain Selector Grid (16 independent tools + Integrated Life Analysis) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '6px',
            marginTop: '12px',
          }}
        >
          {PROFESSIONAL_DOMAINS.map((d) => {
            const active = selected === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelected(d.id)}
                style={{
                  textAlign: 'left',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: active ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                  background: active ? 'var(--accent-soft, #fff7ed)' : 'var(--bg-card, #fff)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: active ? 700 : 500,
                  color: 'var(--text)',
                }}
              >
                <span className="muted" style={{ fontSize: '10px', marginRight: '5px' }}>{d.code}.</span>
                {isHi ? d.titleHi : d.titleEn}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSelected('deep-75')}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              borderRadius: '8px',
              border: selected === 'deep-75' ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: selected === 'deep-75' ? 'var(--accent-soft, #fff7ed)' : '#fff7ed',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text)',
            }}
          >
            <Sparkles size={12} style={{ marginRight: '5px', verticalAlign: 'middle', color: 'var(--accent)' }} />
            {isHi ? 'गहन कुंडली फलादेश (75+ बिंदु)' : 'Deep Kundali Reading (75+ Points)'}
          </button>
          <button
            type="button"
            onClick={() => setSelected('integrated')}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              borderRadius: '8px',
              border: selected === 'integrated' ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: selected === 'integrated' ? 'var(--accent-soft, #fff7ed)' : 'var(--bg-subtle)',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text)',
            }}
          >
            <Layers size={12} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
            {isHi ? 'एकीकृत जीवन विश्लेषण' : 'Integrated Life Analysis'}
          </button>
        </div>
      </section>

      {/* Deep 75+ Point Kundali Reading (Cleaned 16-Pillar Micro-Analysis) */}
      {deepDossier && (
        <section className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} style={{ color: 'var(--accent)' }} />
                {isHi ? 'गहन कुंडली फलादेश (16 जीवन-स्तंभ · 75+ सूक्ष्म विश्लेषण)' : 'Deep Kundali Reading (16 Life Pillars · 75+ Micro-Insights)'}
              </h3>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: '12px' }}>
                {isHi
                  ? 'पूर्णतः कुंडली-आधारित विस्तृत भविष्यवाणियाँ — सभी सुधारित/सत्यापित सीमाओं सहित (कोई चिकित्सकीय निदान या काल्पनिक दावा नहीं)।'
                  : 'Full chart-driven micro-predictions across 16 life pillars with all DOS-01..DOS-14 safety & accuracy fixes applied.'}
              </p>
            </div>
            <select
              value={deepPillarFilter}
              onChange={(e) => setDeepPillarFilter(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '12px' }}
            >
              <option value="all">{isHi ? 'सभी 16 स्तंभ दिखाएँ' : 'Show All 16 Pillars'}</option>
              {deepDossier.pillars.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.pillarNumber}. {isHi ? p.titleHi : p.titleEn}
                </option>
              ))}
            </select>
          </div>
          {deepDossier.pillars
            .filter((p) => deepPillarFilter === 'all' || p.id === deepPillarFilter)
            .map((pillar) => (
              <div key={pillar.id} style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 4px', fontSize: '14.5px', fontWeight: 700 }}>
                  {pillar.pillarNumber}. {isHi ? pillar.titleHi : pillar.titleEn}
                </h4>
                <p className="muted" style={{ margin: '0 0 10px', fontSize: '12px', lineHeight: 1.5 }}>
                  {isHi ? pillar.summaryHi : pillar.summaryEn}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '8px' }}>
                  {pillar.attributes.map((attr) => (
                    <div
                      key={attr.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'var(--bg-card, #fff)',
                        border: '1px solid var(--border)',
                        fontSize: '12.5px',
                        lineHeight: 1.55,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--accent)', marginBottom: '3px' }}>
                        {isHi ? attr.titleHi : attr.titleEn}
                      </div>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                        {isHi ? attr.valueHi : attr.valueEn}
                      </div>
                      <div className="muted" style={{ fontSize: '11.5px' }}>
                        {isHi ? attr.explanationHi : attr.explanationEn}
                      </div>
                      {attr.shastricRef && (
                        <div className="muted" style={{ fontSize: '10.5px', marginTop: '4px' }}>
                          {attr.shastricRef}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </section>
      )}

      {/* Integrated Life Analysis View */}
      {integratedReport && (
        <section className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
            {isHi ? 'एकीकृत बहु-पद्धति जीवन विश्लेषण' : 'Integrated Multi-Method Life Analysis'}
          </h3>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.6 }}>
            {isHi ? integratedReport.overallOverview.hi : integratedReport.overallOverview.en}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
            {integratedReport.domainSummaries.map((s) => (
              <div
                key={s.domain.id}
                onClick={() => setSelected(s.domain.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: 'var(--bg-card, #fff)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <strong style={{ fontSize: '13px' }}>{isHi ? s.domain.titleHi : s.domain.titleEn}</strong>
                  <span style={{ ...getEvidenceBadgeStyle(s.evidenceStrength), fontSize: '10px', padding: '2px 6px', borderRadius: '999px', fontWeight: 600 }}>
                    {s.evidenceStrength.replace(' Traditional Indicators', '')}
                  </span>
                </div>
                <p className="muted" style={{ margin: '6px 0 0', fontSize: '11.5px', lineHeight: 1.45 }}>
                  {isHi ? s.headlineHi : s.headlineEn}
                </p>
              </div>
            ))}
          </div>

          {/* Cross-Domain Intelligence: Birth-Time Sensitivity + Repeating Patterns + Delayed Results */}
          {integratedReport.crossDomain && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
              <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12px' }}>
                <strong style={{ display: 'block', marginBottom: '4px' }}>
                  {isHi ? 'जन्म-समय संवेदनशीलता व विश्वसनीयता (±1, ±2, ±5, ±10 मिनट)' : 'Birth-Time Sensitivity & Chart Reliability (±1, ±2, ±5, ±10 min)'}
                </strong>
                <div className="muted" style={{ marginBottom: '6px' }}>
                  {isHi ? integratedReport.crossDomain.birthTimeSensitivity.summaryHi : integratedReport.crossDomain.birthTimeSensitivity.summaryEn}
                </div>
                {integratedReport.crossDomain.birthTimeSensitivity.rows.length > 0 && (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                          <th style={{ padding: '3px 6px' }}>Offset</th>
                          <th style={{ padding: '3px 6px' }}>D1 Lagna</th>
                          <th style={{ padding: '3px 6px' }}>D9</th>
                          <th style={{ padding: '3px 6px' }}>D10</th>
                          <th style={{ padding: '3px 6px' }}>D12</th>
                          <th style={{ padding: '3px 6px' }}>D20</th>
                          <th style={{ padding: '3px 6px' }}>D24</th>
                          <th style={{ padding: '3px 6px' }}>D60</th>
                        </tr>
                      </thead>
                      <tbody>
                        {integratedReport.crossDomain.birthTimeSensitivity.rows.map((row) => (
                          <tr key={row.offsetMinutes} style={{ borderBottom: '1px solid var(--border)' }}>
                            <td style={{ padding: '3px 6px', fontWeight: 600 }}>{row.label}</td>
                            <td style={{ padding: '3px 6px', color: row.lagnaChanged ? '#991b1b' : '#065f46' }}>{row.lagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d9LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d9LagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d10LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d10LagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d12LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d12LagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d20LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d20LagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d24LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d24LagnaChanged ? 'FLIP' : 'OK'}</td>
                            <td style={{ padding: '3px 6px', color: row.d60LagnaChanged ? '#991b1b' : '#065f46' }}>{row.d60LagnaChanged ? 'FLIP' : 'OK'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {integratedReport.crossDomain.repeatingPatterns.length > 0 && (
                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>
                    {isHi ? 'आवर्ती जीवन पैटर्न (संरचनात्मक प्रमाण)' : 'Repeating Life Patterns (Structural Evidence)'}
                  </strong>
                  {integratedReport.crossDomain.repeatingPatterns.map((p) => (
                    <div key={p.id} style={{ marginTop: '4px' }}>
                      • <strong>{isHi ? p.labelHi : p.labelEn}:</strong> {isHi ? p.evidenceBasisHi : p.evidenceBasisEn}
                    </div>
                  ))}
                </div>
              )}

              {integratedReport.crossDomain.delayedResults.length > 0 && (
                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>
                    {isHi ? 'विलंब संकेत व सावधानी कारक' : 'Traditional Delay Indicators'}
                  </strong>
                  {integratedReport.crossDomain.delayedResults.slice(0, 6).map((d) => (
                    <div key={d.domainId} style={{ marginTop: '3px' }}>
                      • <strong>{isHi ? d.domainTitleHi : d.domainTitleEn}:</strong> {(isHi ? d.delayFactorsHi : d.delayFactorsEn).join('; ')}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Individual Domain 12-Section Report */}
      {domainReport && (
        <div className="view-stack" style={{ gap: '12px' }}>
          {/* 1. Executive Summary + 11. Evidence Strength */}
          <section className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                {domainReport.domain.code}. {isHi ? domainReport.domain.titleHi : domainReport.domain.titleEn}
              </h3>
              <span style={{ ...getEvidenceBadgeStyle(domainReport.evidenceStrength), fontSize: '11px', padding: '4px 10px', borderRadius: '999px', fontWeight: 700 }}>
                {domainReport.evidenceStrength}
              </span>
            </div>
            <p style={{ margin: '8px 0 4px', fontSize: '13px', lineHeight: 1.6 }}>
              {isHi ? domainReport.executiveSummary.hi : domainReport.executiveSummary.en}
            </p>
            <p className="muted" style={{ margin: 0, fontSize: '11.5px' }}>
              {isHi ? domainReport.evidenceStrengthReason.hi : domainReport.evidenceStrengthReason.en}
            </p>

            {/* Context Considered Strip */}
            {domainReport.contextReport &&
              (domainReport.contextReport.consideredCircumstances.length > 0 ||
                domainReport.contextReport.suppressedRules.length > 0 ||
                domainReport.contextReport.conflictsDetected.length > 0) && (
                <div style={{ marginTop: '10px', padding: '10px 12px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', fontSize: '12px' }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <UserCheck size={14} />
                    {isHi ? 'संदर्भ-आधारित समायोजन (तथ्य बनाम गणना)' : 'Context-Aware Adjustment (Facts vs. Calculation)'}
                  </div>
                  {domainReport.contextReport.consideredCircumstances.map((c, i) => (
                    <div key={i}>• {isHi ? c.hi : c.en}</div>
                  ))}
                  {domainReport.contextReport.suppressedRules.map((s, i) => (
                    <div key={i} style={{ color: '#92400e' }}>⊘ {isHi ? s.hi : s.en}</div>
                  ))}
                  {domainReport.contextReport.conflictsDetected.map((c, i) => (
                    <div key={i} style={{ color: '#991b1b', fontWeight: 600 }}>⚠ {isHi ? c.hi : c.en}</div>
                  ))}
                </div>
              )}
          </section>

          {/* 2. Plain-Language Predictions FIRST (Human-Readable Reading) */}
          <section className="card" style={{ padding: '16px', borderLeft: '4px solid var(--accent)' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} style={{ color: 'var(--accent)' }} />
              {isHi ? 'आपका फलादेश (मुख्य भविष्यवाणियाँ)' : 'Your Reading (Key Predictions)'}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {domainReport.mainFindings
                .filter((f) => f.id.startsWith('pred-'))
                .map((f) => (
                  <div
                    key={f.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'var(--bg-card, #fff)',
                      border: '1px solid var(--border)',
                      fontSize: '13.5px',
                      lineHeight: 1.6,
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--text)' }}>
                      {isHi ? f.titleHi : f.titleEn}
                    </div>
                    <div style={{ color: 'var(--text)' }}>{isHi ? f.findingHi : f.findingEn}</div>
                    <div className="muted" style={{ marginTop: '5px', fontSize: '11.5px' }}>
                      <strong>{isHi ? 'ज्योतिषीय आधार:' : 'Basis:'}</strong> {isHi ? f.whyHi : f.whyEn}
                    </div>
                  </div>
                ))}
            </div>
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span className="muted" style={{ fontSize: '11.5px' }}>
                {isHi
                  ? 'निष्कर्ष के पीछे वैदिक, वेस्टर्न, वर्ग कुंडली व दशा की पूरी गणना देखें:'
                  : 'Inspect the underlying Vedic, Western, divisional-chart & Dasha proof:'}
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => setShowTechnicalProof((v) => !v)}
                style={{ fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <BookOpen size={13} />
                {showTechnicalProof
                  ? isHi ? 'तकनीकी गणना छुपाएँ' : 'Hide Technical Calculations & Proof'
                  : isHi ? 'तकनीकी गणना व प्रमाण दिखाएँ' : 'Show Technical Calculations & Proof'}
                {showTechnicalProof ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
            </div>
          </section>

          {/* Collapsible Technical Proof (Vedic + Western + Tables + Sources) */}
          {showTechnicalProof && (
            <div className="view-stack" style={{ gap: '12px' }}>
              <section className="card" style={{ padding: '14px 16px' }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700 }}>
                  {isHi ? 'भाव-आधारित तकनीकी विवरण' : 'Technical House & Karaka Breakdown'}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {domainReport.mainFindings
                    .filter((f) => !f.id.startsWith('pred-'))
                    .map((f) => (
                      <div key={f.id} style={{ padding: '10px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12.5px' }}>
                        <div style={{ fontWeight: 700 }}>{isHi ? f.titleHi : f.titleEn}</div>
                        <div style={{ marginTop: '2px' }}>{isHi ? f.findingHi : f.findingEn}</div>
                        <div className="muted" style={{ marginTop: '3px', fontSize: '11.5px' }}>
                          <strong>{isHi ? 'कारण:' : 'Why:'}</strong> {isHi ? f.whyHi : f.whyEn}
                        </div>
                      </div>
                    ))}
                </div>
              </section>

          {/* 3. Vedic Classical & 4. Western Tropical (Strictly Separate) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
            <section className="card" style={{ padding: '14px 16px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Compass size={15} />
                {isHi ? 'वैदिक शास्त्रीय विश्लेषण (निरयण)' : 'Vedic Classical Analysis (Sidereal)'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                {domainReport.vedicAnalysis.housesEvaluated.map((h) => (
                  <div key={h.house} style={{ padding: '6px 8px', borderRadius: '6px', background: 'var(--bg-subtle)' }}>
                    <strong>H{h.house} ({isHi ? h.signHi : h.signEn})</strong> — {h.strengthTier} · {isHi ? 'स्वामी' : 'Lord'} {h.lord} H{h.lordHouse} ({h.lordDignity})
                    {h.savBindus !== null ? ` · SAV ${h.savBindus}` : ''}
                  </div>
                ))}
                {(isHi ? domainReport.vedicAnalysis.jaiminiNotesHi : domainReport.vedicAnalysis.jaiminiNotesEn).map((n, i) => (
                  <div key={i} className="muted">• {n}</div>
                ))}
              </div>
              {domainReport.vedicAnalysis.derivedHouses.length > 0 && (
                <div style={{ marginTop: '10px', fontSize: '11.5px' }}>
                  <strong>{isHi ? 'व्युत्पन्न भाव (Bhavat-Bhavam):' : 'Derived Houses (Bhavat-Bhavam):'}</strong>
                  {domainReport.vedicAnalysis.derivedHouses.map((d, i) => (
                    <div key={i} className="muted" style={{ marginTop: '2px' }}>
                      • {isHi ? d.labelHi : d.labelEn}: <code>{d.formulaStr}</code>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card" style={{ padding: '14px 16px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Compass size={15} />
                {isHi ? 'वेस्टर्न / हेलेनिस्टिक विश्लेषण (सायण)' : 'Western / Hellenistic Analysis (Tropical)'}
              </h4>
              <div className="muted" style={{ fontSize: '11px', marginBottom: '6px' }}>
                {domainReport.westernAnalysis.houseSystemLabel} · {isHi ? domainReport.westernAnalysis.sectHi : domainReport.westernAnalysis.sect}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                <div>{isHi ? domainReport.westernAnalysis.profectionSummaryHi : domainReport.westernAnalysis.profectionSummaryEn}</div>
                <div className="muted">{isHi ? domainReport.westernAnalysis.lotSummaryHi : domainReport.westernAnalysis.lotSummaryEn}</div>
                {domainReport.westernAnalysis.focusPlacements.slice(0, 4).map((p) => (
                  <div key={p.body} style={{ padding: '4px 8px', background: 'var(--bg-subtle)', borderRadius: '6px' }}>
                    <strong>{p.body}</strong>: {isHi ? p.signHi : p.sign} {p.degreeStr} (H{p.house}) · {p.essentialDignity}
                  </div>
                ))}
                {domainReport.westernAnalysis.keyAspects.slice(0, 3).map((a, i) => (
                  <div key={i} className="muted">• {a.pair} (orb {a.orbDeg}°) — {a.nature}</div>
                ))}
              </div>
            </section>
          </div>

          {/* 5. Planetary Evidence + 6. Divisional Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
            <section className="card" style={{ padding: '14px 16px', overflowX: 'auto' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700 }}>
                {isHi ? 'ग्रह प्रमाण तालिका' : 'Supporting Planetary Evidence'}
              </h4>
              <table style={{ width: '100%', fontSize: '11.5px', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '4px' }}>{isHi ? 'ग्रह' : 'Body'}</th>
                    <th style={{ padding: '4px' }}>{isHi ? 'राशि/भाव' : 'Sign/H'}</th>
                    <th style={{ padding: '4px' }}>{isHi ? 'अवस्था' : 'Dignity'}</th>
                    <th style={{ padding: '4px' }}>Shadbala</th>
                  </tr>
                </thead>
                <tbody>
                  {domainReport.planetaryEvidence.map((p) => (
                    <tr key={p.body} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '4px', fontWeight: 600 }}>{isHi ? p.roleHi : p.roleEn}</td>
                      <td style={{ padding: '4px' }}>{isHi ? p.signHi : p.sign} {p.degreeStr} (H{p.house})</td>
                      <td style={{ padding: '4px' }}>{p.dignity}{p.isRetrograde ? ' (R)' : ''}{p.isCombust ? ' (C)' : ''}</td>
                      <td style={{ padding: '4px' }}>{p.shadbalaRatio !== null ? `${p.shadbalaRatio}x` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="card" style={{ padding: '14px 16px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700 }}>
                {isHi ? 'वर्ग कुंडली प्रमाण' : 'Divisional Chart Evidence'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                {domainReport.divisionalEvidence.map((dv, i) => (
                  <div key={`${dv.varga}-${dv.focusHouse}-${i}`} style={{ padding: '6px 8px', borderRadius: '6px', background: 'var(--bg-subtle)' }}>
                    <strong>{isHi ? dv.nameHi : dv.nameEn}</strong> · H{dv.focusHouse} ({isHi ? dv.houseSignHi : dv.houseSignEn}) — {isHi ? 'स्वामी' : 'Lord'} {dv.houseLord} in H{dv.lordHouseInVarga ?? '?'} ({dv.lordDignityInVarga})
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 7. Timing Windows */}
          <section className="card" style={{ padding: '14px 16px' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} />
              {isHi ? 'दशा व समय विश्लेषण' : 'Dasha & Timing Analysis'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px', fontSize: '12px' }}>
              {domainReport.timingAnalysis.map((t, i) => (
                <div key={i} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>{t.system}</div>
                  <div style={{ fontWeight: 600 }}>{isHi ? t.labelHi : t.labelEn}</div>
                  <div className="muted" style={{ fontSize: '11px' }}>{t.periodStr}</div>
                  <div style={{ marginTop: '3px', fontSize: '11.5px' }}>{isHi ? t.detailHi : t.detailEn}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Supporting vs Contradictory + 9. Classical Source Refs + 10. Final Synthesis + 12. Limitations */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            <section className="card" style={{ padding: '14px 16px', fontSize: '12px' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '13.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={14} style={{ color: '#059669' }} />
                {isHi ? 'सहायक कारक' : 'Supporting Indicators'}
              </h4>
              {domainReport.supportingFactors.length === 0 ? (
                <div className="muted">{isHi ? 'कोई प्रमुख सहायक कारक नहीं।' : 'No strong supporting indicators logged.'}</div>
              ) : (
                domainReport.supportingFactors.map((s, i) => <div key={i} style={{ marginTop: '4px' }}>• {isHi ? s.hi : s.en}</div>)
              )}
            </section>

            <section className="card" style={{ padding: '14px 16px', fontSize: '12px' }}>
              <h4 style={{ margin: '0 0 6px', fontSize: '13.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} style={{ color: '#d97706' }} />
                {isHi ? 'चुनौतीपूर्ण / विपरीत कारक' : 'Contradictory / Caution Indicators'}
              </h4>
              {domainReport.contradictoryFactors.length === 0 ? (
                <div className="muted">{isHi ? 'कोई प्रमुख विरोधाभास नहीं।' : 'No major contradictory indicators logged.'}</div>
              ) : (
                domainReport.contradictoryFactors.map((c, i) => <div key={i} style={{ marginTop: '4px' }}>• {isHi ? c.hi : c.en}</div>)
              )}
            </section>
          </div>

          <section className="card" style={{ padding: '14px 16px', fontSize: '12px' }}>
            <h4 style={{ margin: '0 0 6px', fontSize: '13.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={14} />
              {isHi ? 'शास्त्रीय संदर्भ व सत्यापन स्थिति' : 'Classical Source References & Verification Status'}
            </h4>
            {domainReport.classicalReferences.map((r) => (
              <div key={r.id} style={{ padding: '6px 8px', borderRadius: '6px', background: 'var(--bg-subtle)', marginTop: '6px' }}>
                <strong>{r.text}</strong> ({r.tradition}) —{' '}
                <span style={{ fontWeight: 700, color: r.status === 'source_verified' ? '#065f46' : '#92400e' }}>
                  {r.status === 'source_verified' ? 'Source Verified' : 'Source Verification Pending'}
                </span>
                <div className="muted" style={{ fontSize: '11px', marginTop: '2px' }}>{r.interpretation}</div>
              </div>
            ))}
            <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--border)' }}>
              <strong>{isHi ? 'अंतिम संश्लेषण:' : 'Final Synthesis:'}</strong>{' '}
              {isHi ? domainReport.finalSynthesis.hi : domainReport.finalSynthesis.en}
            </div>
            <div className="muted" style={{ marginTop: '8px', fontSize: '11.5px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                <ShieldCheck size={13} /> {isHi ? 'सीमाएँ व अस्वीकरण:' : 'Limitations & Disclaimers:'}
              </div>
              {domainReport.limitations.map((l, i) => <div key={i}>• {isHi ? l.hi : l.en}</div>)}
            </div>
          </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
