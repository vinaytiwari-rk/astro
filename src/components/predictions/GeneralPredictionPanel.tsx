import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crown,
  Flame,
  Gem,
  Heart,
  Home,
  Info,
  Layers,
  Search,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  computeLifeSnapshotDossierReport,
  SnapshotAttribute,
  SnapshotPillarGroup,
} from '../../astro/predictions/lifeSnapshotDossierEngine';
import type { ChartData } from '../../astro/types';
import { computeUnifiedDomainScore } from '../../astro/predictions/domainStrengthCore';
import { useLanguage } from '../../i18n/LanguageContext';

interface GeneralPredictionPanelProps {
  chart: ChartData;
}

export const GeneralPredictionPanel: React.FC<GeneralPredictionPanelProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [selectedPillarId, setSelectedPillarId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [collapsedPillars, setCollapsedPillars] = useState<Record<string, boolean>>({});

  const getAttrSignalTone = (valueEn: string): { tone: 'favorable' | 'caution' | 'balanced'; labelEn: string; labelHi: string } => {
    const v = valueEn.toLowerCase();
    if (/(high discord|vigilance|delayed|afflicted|friction|karmic paternal friction|shukra-kshaya|preventive vitality|heavy family obligations|caution|barren|pravrajya|multiple-union)/.test(v)) {
      return { tone: 'caution', labelEn: 'Watch / Remedy', labelHi: 'सजगता / उपाय' };
    }
    if (/(auspicious|strong|shatruhanta|bhagyodaya|single-marriage|ek-vivaha|purna ayus|poornayu|deergha ayus|apex|matru yoga|respected|wise mentor|favorable|warm, cooperative)/.test(v)) {
      return { tone: 'favorable', labelEn: 'Favorable', labelHi: 'शुभ / सबल' };
    }
    return { tone: 'balanced', labelEn: 'Balanced', labelHi: 'संतुलित' };
  };

  // Compute reports
  const snapshotReport = useMemo(() => computeLifeSnapshotDossierReport(chart), [chart]);
  const unifiedDomains = useMemo(
    () => [
      { id: 'career', labelEn: 'Career (H10/D10)', labelHi: 'करियर (H10/D10)', ...computeUnifiedDomainScore(chart, [10], ['Sun', 'Saturn', 'Mercury'], 'D10') },
      { id: 'marriage', labelEn: 'Marriage (H7/D9)', labelHi: 'विवाह (H7/D9)', ...computeUnifiedDomainScore(chart, [7], ['Venus', 'Jupiter'], 'D9') },
      { id: 'wealth', labelEn: 'Wealth (H2/H11/D2)', labelHi: 'धन (H2/H11/D2)', ...computeUnifiedDomainScore(chart, [2, 11], ['Jupiter'], 'D2') },
      { id: 'health', labelEn: 'Health (H1/H6/H8)', labelHi: 'स्वास्थ्य (H1/H6/H8)', ...computeUnifiedDomainScore(chart, [1, 6, 8], ['Sun', 'Moon'], 'D9') },
    ],
    [chart]
  );

  const { birthSummary, pillars } = snapshotReport;

  // Icons for 16 pillars
  const pillarIcons: Record<string, React.ReactNode> = {
    physical_persona: <User size={18} />,
    parents_ancestry: <Crown size={18} />,
    siblings_bhratri: <Flame size={18} />,
    spouse_marriage: <Heart size={18} />,
    children_progeny: <Users size={18} />,
    education_academics: <BookOpen size={18} />,
    career_wealth: <Briefcase size={18} />,
    health_crises_mysteries: <Activity size={18} />,
    assets_travel_moksha: <Home size={18} />,
    past_life_karma: <Clock size={18} />,
    ishta_devata_mantra: <Sparkles size={18} />,
    vastu_lifestyle: <Compass size={18} />,
    palmistry_gait: <Layers size={18} />,
    lucky_synergy_matrix: <Gem size={18} />,
    dasha_transit_milestones: <Calendar size={18} />,
    vargas_ashtakavarga_shadbala: <Award size={18} />,
  };

  const pillarFilterButtons = [
    { id: 'all', titleHi: 'सभी 16 आयाम (All 16)', titleEn: 'All 16 Pillars' },
    { id: 'physical_persona', titleHi: '1. देह लक्षण', titleEn: '1. Physical Persona' },
    { id: 'parents_ancestry', titleHi: '2. माता-पिता', titleEn: '2. Parents' },
    { id: 'siblings_bhratri', titleHi: '3. भाई-बहन', titleEn: '3. Siblings' },
    { id: 'spouse_marriage', titleHi: '4. दांपत्य व विवाह', titleEn: '4. Spouse & Marriage' },
    { id: 'children_progeny', titleHi: '5. संतान व वंश', titleEn: '5. Children' },
    { id: 'education_academics', titleHi: '6. शिक्षा व प्रतियोगिता', titleEn: '6. Education' },
    { id: 'career_wealth', titleHi: '7. करियर व धन', titleEn: '7. Career & Wealth' },
    { id: 'health_crises_mysteries', titleHi: '8. संकट व रहस्य', titleEn: '8. Adversities & Mysteries' },
    { id: 'assets_travel_moksha', titleHi: '9. संपत्ति व मोक्ष', titleEn: '9. Assets & Moksha' },
    { id: 'past_life_karma', titleHi: '10. पूर्वजन्म व ऋण', titleEn: '10. Past Life Karma' },
    { id: 'ishta_devata_mantra', titleHi: '11. इष्ट देव व मंत्र', titleEn: '11. Ishta Devata' },
    { id: 'vastu_lifestyle', titleHi: '12. गृह वास्तु व जीवनशैली', titleEn: '12. Vastu & Lifestyle' },
    { id: 'palmistry_gait', titleHi: '13. सामुद्रिक लक्षण', titleEn: '13. Palmistry & Gait' },
    { id: 'lucky_synergy_matrix', titleHi: '14. भाग्यशाली मैट्रिक्स', titleEn: '14. Lucky Synergy' },
    { id: 'dasha_transit_milestones', titleHi: '15. दशा-गोचर कालचक्र', titleEn: '15. Dasha & Transits' },
    { id: 'vargas_ashtakavarga_shadbala', titleHi: '16. वर्ग व षड्बल', titleEn: '16. Vargas & Shadbala' },
  ];

  // Filtered pillars based on pill and search query
  const filteredPillars = useMemo(() => {
    let list = selectedPillarId === 'all'
      ? pillars
      : pillars.filter((p) => p.id === selectedPillarId);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list
      .map((pillar) => {
        const matchingAttrs = pillar.attributes.filter(
          (a) =>
            a.titleEn.toLowerCase().includes(q) ||
            a.titleHi.toLowerCase().includes(q) ||
            a.valueEn.toLowerCase().includes(q) ||
            a.valueHi.toLowerCase().includes(q) ||
            a.explanationEn.toLowerCase().includes(q) ||
            a.explanationHi.toLowerCase().includes(q)
        );
        return {
          ...pillar,
          attributes: matchingAttrs,
        };
      })
      .filter((p) => p.attributes.length > 0);
  }, [pillars, selectedPillarId, searchQuery]);

  return (
    <div className="view-stack" style={{ gap: '16px' }}>
      {/* Top Main Dossier Header Banner */}
      <section className="card" style={{ borderLeft: '4px solid var(--accent)', padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={24} style={{ color: 'var(--accent)' }} />
              <span>
                {isHi
                  ? '360° संपूर्ण जीवन मैट्रिक्स स्नैपशॉट डॉसियर (360° Comprehensive Life Matrix)'
                  : '360° Comprehensive Life Matrix Snapshot Dossier'}
              </span>
            </h2>
            <p className="muted" style={{ margin: '8px 0 0', lineHeight: 1.6, fontSize: '13px', maxWidth: '880px' }}>
              {isHi
                ? `महर्षि पाराशर, कल्याण वर्मा, वराहमिहिर एवं जैमिनी के शास्त्रीय सूत्रों पर आधारित १६ मौलिक जीवन-स्तंभ, ${pillars.reduce((sum, p) => sum + p.attributes.length, 0)} प्रामाणिक शास्त्रीय लक्षण, ग्रह स्थिति-दृष्टि-युति (PAC) विश्लेषण एवं वर्ग कुंडलियों (D1 से D60) द्वारा प्रमाणित फलित।`
                : `Authoritative life prophecy encompassing 16 foundational pillars and ${pillars.reduce((sum, p) => sum + p.attributes.length, 0)} authentic classical attributes synthesized under Rishi traditions (Parashara, Saravali, Brihat Jataka, Jaimini), certified via PAC geometry and divisional charts (D1 through D60).`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-accent mono" style={{ fontSize: '12px', padding: '6px 12px', fontWeight: 700 }}>
              {isHi ? '16 जीवन आयाम सक्रिय' : '16 Life Pillars Active'}
            </span>
            <span className="badge badge-neutral mono" style={{ fontSize: '12px', padding: '6px 12px', fontWeight: 700 }}>
              {isHi
                ? `${pillars.reduce((sum, p) => sum + p.attributes.length, 0)} शास्त्रीय लक्षण`
                : `${pillars.reduce((sum, p) => sum + p.attributes.length, 0)} Classical Attributes`}
            </span>
          </div>
        </div>

        {/* Natal Horoscopic Anchor Summary Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '10px',
            marginTop: '16px',
            padding: '12px',
            background: 'var(--bg-subtle)',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            fontSize: '12px',
          }}
        >
          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'लग्न राशि' : 'Ascendant'}
            </div>
            <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
              {isHi ? birthSummary.lagnaSignHi : birthSummary.lagnaSignEn}
            </strong>{' '}
            <span className="muted" style={{ fontSize: '11px' }}>({birthSummary.lagnaDegStr})</span>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'चंद्र राशि' : 'Moon Sign'}
            </div>
            <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
              {isHi ? birthSummary.moonSignHi : birthSummary.moonSignEn}
            </strong>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'जन्म नक्षत्र' : 'Nakshatra'}
            </div>
            <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
              {isHi ? birthSummary.nakshatraHi : birthSummary.nakshatraEn}
            </strong>{' '}
            <span className="muted" style={{ fontSize: '11px' }}>({isHi ? `पाद ${birthSummary.pada}` : `Pada ${birthSummary.pada}`})</span>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'आत्मकारक (AK)' : 'Atmakaraka (AK)'}
            </div>
            <strong style={{ fontSize: '13px', color: '#b45309' }}>
              {isHi ? birthSummary.atmakarakaHi : birthSummary.atmakarakaEn}
            </strong>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'नवांश लग्न (D9)' : 'Navamsha (D9)'}
            </div>
            <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
              {isHi ? birthSummary.d9LagnaHi : birthSummary.d9LagnaEn}
            </strong>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'षष्ट्यंश देव (D60)' : 'D60 Deity'}
            </div>
            <strong style={{ fontSize: '12.5px', color: '#15803d' }}>
              {isHi ? birthSummary.d60DevataHi : birthSummary.d60DevataEn}
            </strong>
          </div>

          <div>
            <div className="muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
              {isHi ? 'केपी उप-स्वामी' : 'KP Sub-Lord'}
            </div>
            <strong style={{ fontSize: '13px', color: '#6d28d9' }}>
              {birthSummary.kpLagnaSubLord}
            </strong>
          </div>
        </div>

        {/* Canonical Unified Domain Scores Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '8px',
            marginTop: '10px',
          }}
        >
          {unifiedDomains.map((d) => (
            <div
              key={d.id}
              style={{
                padding: '8px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text)' }}>{isHi ? d.labelHi : d.labelEn}</div>
                <div className="muted" style={{ fontSize: '11px' }}>{isHi ? d.verdictHi : d.verdictEn}</div>
              </div>
              <span className="badge badge-accent mono" style={{ fontWeight: 800, fontSize: '12px' }}>
                {d.score}/100
              </span>
            </div>
          ))}
        </div>

        {/* 6-Tile Executive At-a-Glance Life Summary */}
        <div className="dossier-exec-grid">
          {[
            { pid: 'physical_persona', attrId: 'attr_temperament', labelEn: 'Persona & Mind', labelHi: 'व्यक्तित्व व मन' },
            { pid: 'parents_ancestry', attrId: 'attr_father_life', labelEn: 'Parents & Roots', labelHi: 'माता-पिता व कुल' },
            { pid: 'siblings_bhratri', attrId: 'attr_sibling_count', labelEn: 'Siblings', labelHi: 'भाई-बहन' },
            { pid: 'spouse_marriage', attrId: 'attr_marital_status', labelEn: 'Marriage', labelHi: 'विवाह व दांपत्य' },
            { pid: 'career_wealth', attrId: 'attr_financial_wealth_tier', labelEn: 'Career & Wealth', labelHi: 'करियर व धन' },
            { pid: 'health_crises_mysteries', attrId: 'attr_longevity_tier', labelEn: 'Health & Ayus', labelHi: 'स्वास्थ्य व आयु' },
          ].map((tile) => {
            const pObj = pillars.find((p) => p.id === tile.pid);
            const aObj = pObj?.attributes.find((a) => a.id === tile.attrId) || pObj?.attributes[0];
            if (!aObj) return null;
            const rawVal = (isHi ? aObj.valueHi : aObj.valueEn) ?? '';
            let shortVal = rawVal.split(';')[0].split('|')[0].trim();
            if ((shortVal.match(/\(/g)?.length ?? 0) > (shortVal.match(/\)/g)?.length ?? 0)) {
              shortVal += ')';
            }
            const sig = getAttrSignalTone(aObj.valueEn);
            return (
              <button
                key={tile.pid}
                type="button"
                className="dossier-exec-card"
                onClick={() => {
                  setSelectedPillarId(tile.pid);
                  setCollapsedPillars((prev) => ({ ...prev, [tile.pid]: false }));
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span className="dossier-exec-label">{isHi ? tile.labelHi : tile.labelEn}</span>
                  <span className={`signal-pill ${sig.tone}`}>{isHi ? sig.labelHi : sig.labelEn}</span>
                </div>
                <div className="dossier-exec-value">{shortVal}</div>
              </button>
            );
          })}
        </div>
      </section>


        <div className="view-stack" style={{ gap: '16px' }}>
          {/* Quick Pillar Filter Pills & Search */}
          <div
            className="card dossier-sticky-toolbar"
            style={{
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: 'var(--bg-elevated)',
            }}
          >
            {/* Search Input & Expand/Collapse Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: '1 1 260px' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isHi
                      ? 'किसी भी लक्षण या विषय को खोजें (उदा. चेहरा, विवाह, संतान, करियर, गुप्त धन, शिक्षा, तिल, रोग)...'
                      : 'Search any life attribute (e.g. face shape, spouse, career, children, mole, ivf, accident, wealth)...'
                  }
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 36px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-subtle)',
                    color: 'var(--text)',
                    fontSize: '13px',
                  }}
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setSearchQuery('')}
                  style={{ fontSize: '12px' }}
                >
                  {isHi ? 'हटाएं' : 'Clear'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  const allCollapsed = filteredPillars.every((p) => collapsedPillars[p.id]);
                  if (allCollapsed) {
                    setCollapsedPillars({});
                  } else {
                    const next: Record<string, boolean> = {};
                    for (const p of filteredPillars) next[p.id] = true;
                    setCollapsedPillars(next);
                  }
                }}
                style={{ fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                {filteredPillars.every((p) => collapsedPillars[p.id]) ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                <span>
                  {filteredPillars.every((p) => collapsedPillars[p.id])
                    ? isHi ? 'सभी खोलें' : 'Expand All'
                    : isHi ? 'सभी समेटें' : 'Collapse All'}
                </span>
              </button>
            </div>

            {/* Pillar Filter Pills */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
              }}
              role="tablist"
              aria-label={isHi ? '16 जीवन स्तंभ चयन' : '16 Pillar Filter'}
            >
              {pillarFilterButtons.map((btn) => {
                const isActive = selectedPillarId === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setSelectedPillarId(btn.id)}
                    style={{
                      fontSize: '12px',
                      padding: '4px 10px',
                      fontWeight: isActive ? 700 : 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    {btn.id !== 'all' && pillarIcons[btn.id]}
                    <span>{isHi ? btn.titleHi : btn.titleEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pillars List */}
          {filteredPillars.length === 0 ? (
            <div className="card" style={{ padding: '30px', textAlign: 'center' }}>
              <Info size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
              <p className="muted" style={{ margin: 0, fontSize: '14px' }}>
                {isHi
                  ? 'आपकी खोज के अनुसार कोई लक्षण नहीं मिला। कृपया अन्य शब्द का प्रयास करें।'
                  : 'No life attributes matched your search query. Try another keyword.'}
              </p>
            </div>
          ) : (
            filteredPillars.map((pillar) => {
              const icon = pillarIcons[pillar.id] || <Sparkles size={18} />;

              return (
                <article
                  key={pillar.id}
                  className="card"
                  style={{
                    padding: '20px',
                    borderLeft: '4px solid var(--accent)',
                    background: 'var(--bg-elevated)',
                  }}
                >
                  {/* Pillar Card Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: 'rgba(217, 119, 6, 0.12)',
                          color: 'var(--accent)',
                        }}
                      >
                        {icon}
                      </span>
                      <div>
                        <div
                          className="muted"
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                          }}
                        >
                          {isHi
                            ? `स्तंभ ${pillar.pillarNumber} / 16`
                            : `PILLAR ${pillar.pillarNumber} OF 16`}
                        </div>
                        <h3 style={{ margin: '2px 0 0', fontSize: '18px', fontWeight: 800 }}>
                          {isHi ? pillar.titleHi : pillar.titleEn}
                        </h3>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="badge badge-accent mono" style={{ fontSize: '11px', padding: '4px 10px' }}>
                        {pillar.attributes.length} {isHi ? 'सूक्ष्म लक्षण' : 'Attributes'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => setCollapsedPillars((prev) => ({ ...prev, [pillar.id]: !prev[pillar.id] }))}
                        aria-label={collapsedPillars[pillar.id] ? 'Expand pillar' : 'Collapse pillar'}
                        style={{ padding: '4px 8px' }}
                      >
                        {collapsedPillars[pillar.id] ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                      </button>
                    </div>
                  </div>

                  {!collapsedPillars[pillar.id] && (
                  <>
                  {/* Shastric Pillar Foundation Summary */}
                  <div
                    style={{
                      fontSize: '13px',
                      lineHeight: 1.6,
                      color: 'var(--text-muted)',
                      marginBottom: '16px',
                      padding: '8px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: '6px',
                      borderLeft: '3px solid var(--accent)',
                    }}
                  >
                    <strong style={{ color: 'var(--text)' }}>
                      {isHi ? 'शास्त्रीय विमर्श:' : 'Astrological Premise:'}
                    </strong>{' '}
                    {isHi ? pillar.summaryHi : pillar.summaryEn}
                  </div>

                  {/* Responsive Attributes Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                      gap: '14px',
                    }}
                  >
                    {pillar.attributes.map((attr) => {
                      const sig = getAttrSignalTone(attr.valueEn);
                      return (
                      <div
                        key={attr.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          background: 'var(--bg-subtle)',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          padding: '14px',
                          gap: '10px',
                        }}
                      >
                        {/* Attribute Header */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                          <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>
                            {isHi ? attr.titleHi : attr.titleEn}
                          </h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                            <span className={`signal-pill ${sig.tone}`}>
                              {isHi ? sig.labelHi : sig.labelEn}
                            </span>
                            <span
                              className="tag tag-varg"
                              style={{
                                fontSize: '10.5px',
                                whiteSpace: 'nowrap',
                                padding: '2px 6px',
                              }}
                            >
                              {attr.vargaRef}
                            </span>
                          </div>
                        </div>

                        {/* Bold Direct Prophetic Verdict */}
                        <div
                          style={{
                            padding: '8px 12px',
                            background: 'rgba(217, 119, 6, 0.08)',
                            borderLeft: '3px solid var(--accent)',
                            borderRadius: '4px',
                            fontWeight: 700,
                            fontSize: '13.5px',
                            lineHeight: 1.45,
                            color: 'var(--text)',
                          }}
                        >
                          {isHi ? attr.valueHi : attr.valueEn}
                        </div>

                        {/* Deep Prophetic Explanation Narrative */}
                        <div
                          style={{
                            fontSize: '12.5px',
                            lineHeight: 1.6,
                            color: 'var(--text)',
                          }}
                        >
                          {isHi ? attr.explanationHi : attr.explanationEn}
                        </div>

                        {/* Collapsible Shastric PAC Proof */}
                        <details
                          style={{
                            marginTop: 'auto',
                            paddingTop: '8px',
                            borderTop: '1px dashed var(--border)',
                          }}
                        >
                          <summary
                            style={{
                              cursor: 'pointer',
                              fontSize: '11.5px',
                              fontWeight: 650,
                              color: 'var(--accent)',
                              userSelect: 'none',
                            }}
                          >
                            {isHi
                              ? 'शास्त्रीय PAC प्रमाण व ज्योतिषीय आधार देखें'
                              : 'Inspect Classical PAC & Astrological Cause'}
                          </summary>
                          <div
                            style={{
                              marginTop: '8px',
                              padding: '8px 10px',
                              background: 'var(--bg-elevated)',
                              borderRadius: '6px',
                              fontSize: '11px',
                              lineHeight: 1.5,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                            }}
                          >
                            <div>
                              <strong>{isHi ? 'ग्रह स्थिति व दृष्टि (PAC):' : 'Planetary PAC Cause:'}</strong>{' '}
                              <span className="muted">{isHi ? attr.pacBasisHi : attr.pacBasisEn}</span>
                            </div>
                            <div>
                              <strong>{isHi ? 'शास्त्रीय ग्रंथ प्रमाण:' : 'Shastric Treatise Ref:'}</strong>{' '}
                              <span className="mono" style={{ color: '#b45309' }}>{attr.shastricRef}</span>
                            </div>
                            <div>
                              <strong>{isHi ? 'वर्ग कुंडली प्रमाण:' : 'Varga Confirmation:'}</strong>{' '}
                              <span className="mono" style={{ color: '#15803d' }}>{attr.vargaRef}</span>
                            </div>
                          </div>
                        </details>
                      </div>
                      );
                    })}
                  </div>
                  </>
                  )}
                </article>
              );
            })
          )}
        </div>
      {/* Classical Attribution Footer */}
      <section className="card" style={{ padding: '16px', background: 'var(--bg-elevated)', borderLeft: '4px solid var(--accent)' }}>
        <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
          {isHi ? 'शास्त्रीय ऋषि परंपरा व प्रामाणिक स्रोत (Classical Rishi Foundations)' : 'Classical Rishi Foundations & Authoritative Shastras'}
        </strong>
        <p className="muted" style={{ margin: '6px 0 0', fontSize: '12px', lineHeight: 1.65 }}>
          {isHi
            ? 'यह संपूर्ण जीवन फलादेश महर्षि पाराशर कृत बृहत्पाराशर होराशास्त्र, कल्याण वर्मा कृत सारावली, वराहमिहिर कृत बृहज्जातक, महर्षि जैमिनी कृत उपदेश सूत्र एवं मंत्रेश्वर कृत फलदीपिका के शाश्वत सूत्रों पर आधारित है। सभी गणनाएँ 100% स्थानीय वैदिक गणित व ग्रह स्थिति (PAC) द्वारा परिकलित हैं।'
            : 'This comprehensive life dossier is synthesized under the classical authority of Maharishi Parashara (Brihat Parashara Hora Shastra), Kalyana Varma (Saravali), Varahamihira (Brihat Jataka), Maharishi Jaimini (Upadesha Sutras), and Mantreswara (Phaladeepika). 100% computed via authentic local astronomical mathematics and PAC causality.'}
        </p>
      </section>
    </div>
  );
};
