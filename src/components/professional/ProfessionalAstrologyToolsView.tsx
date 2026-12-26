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
  PLANET_HI,
  PROFESSIONAL_DOMAINS,
  computeAstrologerBriefing,
  computeBirthdayYearForecast,
  computeIntegratedLifeAnalysis,
  computeProfessionalDomainReport,
  createEmptyLifeContext,
  type EvidenceStrengthLabel,
  type LifeContextProfile,
  type ProfessionalDomainId,
  type SpiritualLifestyle,
  type MaritalSituation,
  type ChildrenSituation,
  type SiblingSituation,
  type CareerSituation,
  type PropertySituation,
  type ParentalSituation,
} from '../../astro/professional';
import { useLanguage } from '../../i18n/LanguageContext';

type ToolTab = ProfessionalDomainId | 'integrated' | 'briefing-qa' | 'birthday-forecast';

/** Exact attribute-level mapping (prevents duplicate bleed & strictly excludes attr_sexual_orientation / attr_palm_hand_type) */
const DOMAIN_ATTR_MAP: Record<ProfessionalDomainId, string[]> = {
  'self-personality': [
    'attr_face_shape', 'attr_skin_colour', 'attr_birthmark_mole', 'attr_voice',
    'attr_temperament', 'attr_first_impression_conjunctions', 'attr_janma_nakshatra_matrix',
    'attr_nadi_amsha_kp_sub',
  ],
  parents: [
    'attr_father_life', 'attr_mother_life', 'attr_family_moon_yogas_climate',
    'attr_parents_hardship', 'attr_parents_ancestral_upay',
  ],
  siblings: [
    'attr_sibling_count', 'attr_sibling_family_influence', 'attr_sibling_bonding',
    'attr_jaimini_bhratrikaraka_upay',
  ],
  'spouse-marriage': [
    'attr_marital_status', 'attr_marriage_timing_triggers', 'attr_spouse_location',
    'attr_marriage_nature', 'attr_upapada_marriage_sustenance', 'attr_d9_marriage_resilience_upay',
  ],
  'sexuality-intimacy': ['attr_bed_pleasure', 'attr_yoni_intimacy_harmony'],
  'marital-affairs': ['attr_multiple_marriage_yog', 'attr_divorce_separation_yog'],
  children: [
    'attr_children_yoga', 'attr_children_count_genders', 'attr_conceive_timing',
    'attr_saptamsha_d7_confirmation', 'attr_miscarriage_adoption', 'attr_santan_badha_remedies',
  ],
  'education-intelligence': [
    'attr_highest_education', 'attr_suitable_subjects', 'attr_education_hurdles',
    'attr_competitive_exams',
  ],
  'friends-social': ['attr_partnership_harmony'],
  'profession-career': [
    'attr_suitable_profession', 'attr_karaka_and_10th_lord_analysis', 'attr_job_vs_business',
  ],
  'financial-wealth': [
    'attr_financial_wealth_tier', 'attr_raja_dhana_indu_yogas', 'attr_investment_market_temperament',
  ],
  'health-vitality': [
    'attr_vulnerable_organs', 'attr_constitutional_immunity', 'attr_mental_nervous_health',
    'attr_ayurveda_dhatu_herbs', 'attr_accident_injury', 'attr_longevity_tier',
    'attr_enemies_litigation', 'attr_occult_secrets',
  ],
  'home-property': ['attr_real_estate', 'attr_vastu_entrance'],
  'vehicles-luxury': ['attr_vehicles'],
  'travel-migration': ['attr_foreign_travel'],
  'hobbies-interests': ['attr_hobbies_likes', 'attr_diet_taste', 'attr_lucky_colors', 'attr_lucky_numbers_days'],
  'sanyasa-renunciation': [
    'attr_moksha_path', 'attr_past_realm', 'attr_unfinished_karma',
    'attr_karmic_debts', 'attr_ishta_devata', 'attr_siddha_mantra_kavach',
  ],
  'life-events-timing': [
    'attr_vimshottari_golden_dashas', 'attr_dasha_chiddra_windows', 'attr_sade_sati_double_transit',
    'attr_shadbala_vimshopaka_power', 'attr_ashtakavarga_peak_weak', 'attr_d9_d10_vargottama_seal',
  ],
};

interface ProfessionalAstrologyToolsViewProps {
  chart: ChartData;
  initialDomain?: ToolTab;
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

  const [selected, setSelected] = useState<ToolTab>(initialDomain);
  const [contextOpen, setContextOpen] = useState(false);
  const [showTechnicalProof, setShowTechnicalProof] = useState(false);
  const [lifeContext, setLifeContext] = useState<LifeContextProfile>(() => createEmptyLifeContext());
  const [forecastDateIso, setForecastDateIso] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const domainReport = useMemo(() => {
    if (selected === 'integrated' || selected === 'briefing-qa' || selected === 'birthday-forecast') return null;
    return computeProfessionalDomainReport(chart, selected, { lifeContext });
  }, [chart, selected, lifeContext]);

  const integratedReport = useMemo(() => {
    if (selected !== 'integrated') return null;
    return computeIntegratedLifeAnalysis(chart, { lifeContext });
  }, [chart, selected, lifeContext]);

  const briefingReport = useMemo(() => {
    if (selected !== 'briefing-qa') return null;
    return computeAstrologerBriefing(chart);
  }, [chart, selected]);

  const birthdayReport = useMemo(() => {
    if (selected !== 'birthday-forecast') return null;
    return computeBirthdayYearForecast(chart, forecastDateIso);
  }, [chart, selected, forecastDateIso]);

  // Merged 75+ deep micro-insights matched strictly by attribute ID (zero cross-domain bleed!)
  const mergedDossierAttrs = useMemo(() => {
    if (selected === 'integrated' || selected === 'briefing-qa' || selected === 'birthday-forecast') return [];
    const allowed = new Set(DOMAIN_ATTR_MAP[selected] || []);
    if (allowed.size === 0) return [];
    const dossier = computeLifeSnapshotDossierReport(chart);
    return dossier.pillars
      .flatMap((p) => p.attributes)
      .filter((a) => allowed.has(a.id));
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
            onClick={() => setSelected('briefing-qa')}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              borderRadius: '8px',
              border: selected === 'briefing-qa' ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: selected === 'briefing-qa' ? 'var(--accent-soft, #fff7ed)' : '#fff7ed',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text)',
            }}
          >
            <Sparkles size={12} style={{ marginRight: '5px', verticalAlign: 'middle', color: 'var(--accent)' }} />
            {isHi ? 'ज्योतिषी ब्रीफिंग व सवाल-जवाब' : "Astrologer's Briefing & Q&A"}
          </button>
          <button
            type="button"
            onClick={() => setSelected('birthday-forecast')}
            style={{
              textAlign: 'left',
              padding: '8px 10px',
              borderRadius: '8px',
              border: selected === 'birthday-forecast' ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              background: selected === 'birthday-forecast' ? 'var(--accent-soft, #fff7ed)' : '#fff7ed',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text)',
            }}
          >
            <Calendar size={12} style={{ marginRight: '5px', verticalAlign: 'middle', color: 'var(--accent)' }} />
            {isHi ? 'आज के जन्मदिन का वार्षिक फल' : "Today's Birthday Year Forecast"}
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

      {/* Page 1: Astrologer's Opening Briefing & Dynamic Q&A */}
      {briefingReport && (
        <div className="view-stack" style={{ gap: '12px' }}>
          <section className="card" style={{ padding: '16px', borderLeft: '4px solid var(--accent)' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={17} style={{ color: 'var(--accent)' }} />
              {isHi ? 'ज्योतिषी का प्रारंभिक विश्लेषण (बिना पूछे 6 मुख्य बातें)' : "Astrologer's Opening Briefing (6 Things Read Upfront)"}
            </h3>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: '12px' }}>
              {isHi ? briefingReport.disclaimerHi : briefingReport.disclaimerEn}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
              {briefingReport.openingCards.map((c) => (
                <div key={c.id} style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12.5px', lineHeight: 1.55 }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)' }}>
                    {c.order}. {isHi ? c.titleHi : c.titleEn}
                  </div>
                  <div style={{ fontWeight: 700, margin: '3px 0' }}>{isHi ? c.headlineHi : c.headlineEn}</div>
                  <div>{isHi ? c.detailHi : c.detailEn}</div>
                  <div className="muted" style={{ fontSize: '10.5px', marginTop: '5px' }}>{c.basisEn}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: '16px' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '15.5px', fontWeight: 700 }}>
              {isHi ? 'प्रमुख सवाल-जवाब (कुंडली से सीधे उत्तर)' : 'Direct Q&A (Common Questions Answered From This Chart)'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {briefingReport.qaItems.map((q) => (
                <div key={q.id} style={{ padding: '11px 14px', borderRadius: '10px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border)', fontSize: '13px', lineHeight: 1.55 }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--text)' }}>
                    <span className="muted" style={{ fontSize: '10.5px', marginRight: '6px' }}>[{q.tag}]</span>
                    {isHi ? q.questionHi : q.questionEn}
                  </div>
                  <div>{isHi ? q.answerHi : q.answerEn}</div>
                  <div className="muted" style={{ fontSize: '10.5px', marginTop: '4px' }}>{q.basisEn}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Page 2: Today's Birthday Solar-Year Forecast */}
      {birthdayReport && (
        <section className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '4px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={17} style={{ color: 'var(--accent)' }} />
                {isHi ? 'जन्मदिन वार्षिक फलादेश (सौर वर्ष व जीवित गोचर)' : "Today's Birthday Solar-Year Forecast"}
              </h3>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: '12px' }}>
                {birthdayReport.isBirthdayToday
                  ? isHi ? '🎉 आज आपका जन्मदिन है! यह आपके नए सौर वर्ष का लाइव फलादेश है।' : '🎉 Happy Birthday! Live forecast for your new solar year starting today.'
                  : isHi
                    ? `जन्मतिथि: ${birthdayReport.birthDateIso} · अगले जन्मदिन में ${birthdayReport.daysUntilNextBirthday} दिन शेष · आज की तिथि: ${birthdayReport.targetDateIso}`
                    : `Birth Date: ${birthdayReport.birthDateIso} · ${birthdayReport.daysUntilNextBirthday} days to next birthday · Forecast Date: ${birthdayReport.targetDateIso}`}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="date"
                aria-label={isHi ? 'फलादेश तिथि चुनें' : 'Select Forecast Date'}
                value={forecastDateIso}
                onChange={(e) => e.target.value && setForecastDateIso(e.target.value)}
                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '12px' }}
              />
              <span style={{ background: '#fff7ed', color: '#9a3412', border: '1px solid #fed7aa', fontSize: '11px', padding: '4px 10px', borderRadius: '999px', fontWeight: 700 }}>
                {isHi ? `आयु ${birthdayReport.solarYearAge} · वर्ष-स्वामी ${birthdayReport.lordOfYearHi}` : `Age ${birthdayReport.solarYearAge} · Lord: ${birthdayReport.lordOfYear}`}
              </span>
            </div>
          </div>

          <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '13.5px', lineHeight: 1.6 }}>
            {isHi ? birthdayReport.yearThemeHi : birthdayReport.yearThemeEn}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px', fontSize: '12px' }}>
            <div style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-card, #fff)' }}>
              <div className="muted" style={{ fontSize: '10.5px', fontWeight: 700 }}>{isHi ? 'सक्रिय विंशोत्तरी दशा' : 'Active Vimshottari Dasha'}</div>
              <div style={{ fontWeight: 700, marginTop: '2px' }}>{isHi ? birthdayReport.activeDashaHi : birthdayReport.activeDashaEn}</div>
              <div className="muted" style={{ fontSize: '11px' }}>{birthdayReport.activeDashaWindow}</div>
            </div>
            <div style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-card, #fff)' }}>
              <div className="muted" style={{ fontSize: '10.5px', fontWeight: 700 }}>{isHi ? 'साढ़े साती स्थिति' : 'Sade Sati Status'}</div>
              <div style={{ fontWeight: 700, marginTop: '2px' }}>{isHi ? birthdayReport.sadeSatiLabelHi : birthdayReport.sadeSatiLabelEn}</div>
            </div>
            {birthdayReport.transits.map((t) => (
              <div key={t.planet} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-card, #fff)' }}>
                <div className="muted" style={{ fontSize: '10.5px', fontWeight: 700 }}>
                  {isHi ? `गोचर ${PLANET_HI[t.planet] || t.planet}` : `Live Transit ${t.planet}`}
                </div>
                <div style={{ fontWeight: 700, marginTop: '2px' }}>{isHi ? t.signHi : t.signName} {t.degreeInSign}°</div>
                <div className="muted" style={{ fontSize: '11px' }}>
                  {isHi ? `लग्न से भाव ${t.houseFromLagna} · चंद्र से भाव ${t.houseFromMoon}` : `H${t.houseFromLagna} Lagna · H${t.houseFromMoon} Moon`}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' }}>
            {birthdayReport.domainOutlooks.map((o) => (
              <div key={o.areaEn} style={{ padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12.5px', lineHeight: 1.5 }}>
                <div style={{ fontWeight: 700, marginBottom: '3px', color: o.tone === 'favorable' ? '#065f46' : o.tone === 'caution' ? '#92400e' : 'var(--text)' }}>
                  {isHi ? o.areaHi : o.areaEn}
                </div>
                <div>{isHi ? o.outlookHi : o.outlookEn}</div>
              </div>
            ))}
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '11.5px' }}>
            {isHi ? birthdayReport.disclaimerHi : birthdayReport.disclaimerEn}
          </p>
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>
                    {isHi ? 'जीवन चरण (विंशोत्तरी महादशा)' : 'Life Phase Transitions (Mahadasha)'}
                  </strong>
                  {integratedReport.crossDomain.lifePhases.map((lp, i) => (
                    <div key={i} style={{ marginTop: '2px' }}>
                      • <strong>{isHi ? lp.phaseHi : lp.phaseEn}:</strong> {isHi ? lp.focusHi : lp.focusEn}
                    </div>
                  ))}
                </div>

                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>
                    {isHi ? 'प्रमुख संबंध गतिशीलता' : 'Relationship Dynamics Overview'}
                  </strong>
                  {integratedReport.crossDomain.relationshipDynamics.map((rd, i) => (
                    <div key={i} style={{ marginTop: '2px' }}>
                      • <strong>{isHi ? rd.relationHi : rd.relationEn}</strong> ({rd.houseBasis}) — {rd.strengthTier.replace(' Traditional Indicators', '')}
                    </div>
                  ))}
                </div>
              </div>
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

            {/* Merged Deep Micro-Insights (from the cleaned 16-Pillar / 75+ Point engine — NO duplicate tab!) */}
            {mergedDossierAttrs.length > 0 && (
              <div style={{ marginTop: '14px' }}>
                <h5 style={{ margin: '0 0 8px', fontSize: '13.5px', fontWeight: 700 }}>
                  {isHi ? 'विस्तृत सूक्ष्म संकेत (इसी क्षेत्र के 75+ बिंदु)' : 'Detailed Micro-Insights (Merged Into This Domain)'}
                </h5>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '8px' }}>
                  {mergedDossierAttrs.map((attr) => (
                    <div
                      key={attr.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border)',
                        fontSize: '12.5px',
                        lineHeight: 1.5,
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--accent)', marginBottom: '2px' }}>
                        {isHi ? attr.titleHi : attr.titleEn}
                      </div>
                      <div style={{ fontWeight: 600, marginBottom: '3px' }}>
                        {isHi ? attr.valueHi : attr.valueEn}
                      </div>
                      <div className="muted" style={{ fontSize: '11.5px' }}>
                        {isHi ? attr.explanationHi : attr.explanationEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
