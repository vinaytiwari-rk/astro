import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  ChevronRight,
  ExternalLink,
  Filter,
  Library,
  Layers,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import bphsData from '../../data/classical_bphs.json';
import gargaData from '../../data/classical_gargahora.json';
import horaData from '../../data/classical_horasara.json';
import saravaliData from '../../data/classical_saravali.json';
import significationsData from '../../data/classical_significations.json';
import {
  getAll1001ParasharaYogas,
  search1001ParasharaYogas,
  type ParasharaYogaItem,
} from '../../astro/predictions/parashara1001YogasEngine';
import type { ChartData } from '../../astro/types';

export interface ParasharaClassicalTextsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations';
  initialCategory?: string;
  chart?: ChartData;
}

export const ParasharaClassicalTextsModal: React.FC<ParasharaClassicalTextsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'yogas',
  initialCategory = 'All',
  chart,
}) => {
  const [activeTab, setActiveTab] = useState<'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations'>(
    initialTab
  );

  // 1001 Yogas state
  const [yogaQuery, setYogaQuery] = useState('');
  const [selectedYogaCategory, setSelectedYogaCategory] = useState<string>(initialCategory);
  const [selectedYoga, setSelectedYoga] = useState<ParasharaYogaItem | null>(null);

  // Scripture chapters state
  const [selectedBphsChapter, setSelectedBphsChapter] = useState(1);
  const [bphsSearch, setBphsSearch] = useState('');
  const [selectedSaraChapter, setSelectedSaraChapter] = useState(1);
  const [selectedHoraChapter, setSelectedHoraChapter] = useState(1);
  const [selectedGargaChapter, setSelectedGargaChapter] = useState(1);

  // Significations state
  const [selectedSignifCat, setSelectedSignifCat] = useState('Bhava');
  const [selectedSignifItem, setSelectedSignifItem] = useState('');

  // Synchronize tab and category when props change or modal opens
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
    if (initialCategory) {
      setSelectedYogaCategory(initialCategory);
      if (initialTab === 'significations' && significationsData[initialCategory as keyof typeof significationsData]) {
        setSelectedSignifCat(initialCategory);
      }
    }
  }, [initialTab, initialCategory, isOpen]);

  // Synchronize item selection when category changes
  useEffect(() => {
    const items = Object.keys(significationsData[selectedSignifCat as keyof typeof significationsData] || {});
    if (items.length > 0) {
      setSelectedSignifItem(items[0]);
    } else {
      setSelectedSignifItem('');
    }
  }, [selectedSignifCat]);

  // 1001 Yogas filtered
  const filteredYogas = useMemo(() => {
    return search1001ParasharaYogas(yogaQuery, selectedYogaCategory);
  }, [yogaQuery, selectedYogaCategory]);

  const yogaCategories = useMemo(() => {
    const set = new Set<string>();
    const all = getAll1001ParasharaYogas();
    all.forEach((y) => set.add(y.category));
    return ['All', ...Array.from(set)];
  }, []);

  // BPHS chapters filtered
  const filteredBphs = useMemo(() => {
    if (!bphsSearch.trim()) return bphsData;
    const q = bphsSearch.toLowerCase();
    return bphsData.filter(
      (ch) => ch.title.toLowerCase().includes(q) || ch.text.toLowerCase().includes(q)
    );
  }, [bphsSearch]);

  const currentBphsChapter = useMemo(() => {
    return bphsData.find((ch) => ch.chapterNumber === selectedBphsChapter) || bphsData[0];
  }, [selectedBphsChapter]);

  const currentSaraChapter = useMemo(() => {
    return saravaliData.find((ch) => ch.chapterNumber === selectedSaraChapter) || saravaliData[0];
  }, [selectedSaraChapter]);

  const currentHoraChapter = useMemo(() => {
    return horaData.find((ch) => ch.chapterNumber === selectedHoraChapter) || horaData[0];
  }, [selectedHoraChapter]);

  const currentGargaChapter = useMemo(() => {
    return gargaData.find((ch) => ch.chapterNumber === selectedGargaChapter) || gargaData[0];
  }, [selectedGargaChapter]);

  // Significations categories
  const signifCategories = Object.keys(significationsData);
  const currentSignifItems = (significationsData as any)[selectedSignifCat] || {};
  const currentSignifKeys = Object.keys(currentSignifItems);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <div className="av-classical-modal" onClick={(e) => e.stopPropagation()}>
        {/* Top Header */}
        <div className="av-classical-modal-header">
          <div className="av-classical-modal-header-left">
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#c59b27', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Library size={18} />
            </div>
            <div>
              <div className="av-classical-modal-title">
                <h2>Vedic Classical Scriptures & 1001 Yogas Library</h2>
                <span className="av-classical-badge">Authentic Shastric Edition</span>
              </div>
              <div className="av-classical-subtitle">
                Canonical Scriptures: Brihat Parashara Hora Shastra (101 Ch), Saravali (56 Ch), Hora Sara (32 Ch), Garga Hora (6 Ch) & 1,001 Classical Yogas
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="av-classical-close-btn"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="av-classical-modal-tabs">
          <button
            type="button"
            onClick={() => setActiveTab('yogas')}
            className={`av-classical-tab-btn ${activeTab === 'yogas' ? 'is-active' : ''}`}
          >
            <Sparkles size={14} />
            <span>1001 Classical Yogas Engine</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bphs')}
            className={`av-classical-tab-btn ${activeTab === 'bphs' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} />
            <span>Brihat Parashara Hora Shastra (101 Ch)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saravali')}
            className={`av-classical-tab-btn ${activeTab === 'saravali' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} />
            <span>Saravali (56 Ch)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('horasara')}
            className={`av-classical-tab-btn ${activeTab === 'horasara' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} />
            <span>Hora Sara (32 Ch)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gargahora')}
            className={`av-classical-tab-btn ${activeTab === 'gargahora' ? 'is-active' : ''}`}
          >
            <BookOpen size={14} />
            <span>Garga Hora (6 Ch)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('significations')}
            className={`av-classical-tab-btn ${activeTab === 'significations' ? 'is-active' : ''}`}
          >
            <Layers size={14} />
            <span>Classical Significations (13 Topics)</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="av-classical-modal-body">
          {/* TAB 1: 1001 YOGAS */}
          {activeTab === 'yogas' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              {/* Left sidebar: Filter and list */}
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter">
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="Search 1,001 Yogas (name, condition, source)..."
                      value={yogaQuery}
                      onChange={(e) => setYogaQuery(e.target.value)}
                      className="av-classical-search-input"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                    <span>Category:</span>
                    <select
                      value={selectedYogaCategory}
                      onChange={(e) => setSelectedYogaCategory(e.target.value)}
                      className="av-select-xs"
                      style={{ padding: '3px 6px', fontSize: 11 }}
                    >
                      {yogaCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--pl-accent-gold, #c59b27)', fontWeight: 600 }}>
                    Showing {filteredYogas.length} of 1,001 Yogas
                  </div>
                </div>

                <div className="av-classical-list">
                  {filteredYogas.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedYoga(item)}
                      className={`av-classical-list-item ${selectedYoga?.id === item.id ? 'is-active' : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <span style={{ fontWeight: 600 }}>
                          #{item.id}. {item.name}
                        </span>
                        <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: 'rgba(0,0,0,0.06)' }}>
                          {item.source.split(' ')[0]}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 11, opacity: 0.75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.condition}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Yoga details */}
              <div className="av-classical-content">
                {selectedYoga ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--pl-accent-gold, #c59b27)' }}>
                        <span>#{selectedYoga.id}</span>
                        <span>•</span>
                        <span>{selectedYoga.category}</span>
                      </div>
                      <h3 className="av-classical-content-title" style={{ border: 'none', margin: '4px 0 6px 0', padding: 0 }}>
                        {selectedYoga.name}
                      </h3>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Classical Source: <strong>{selectedYoga.source}</strong>
                      </div>
                      {selectedYoga.ruleCode && (
                        <div style={{ marginTop: 8, fontSize: 11, fontFamily: 'monospace', background: 'rgba(0,0,0,0.06)', padding: '2px 8px', borderRadius: 4, display: 'inline-block' }}>
                          Classical Engine Rule: {selectedYoga.ruleCode}
                        </div>
                      )}
                    </div>

                    <div className="av-classical-box">
                      <div className="av-classical-box-title">
                        Astronomical Condition / Shloka Reference
                      </div>
                      <p className="av-classical-box-text">
                        {selectedYoga.condition}
                      </p>
                    </div>

                    <div className="av-classical-box" style={{ background: 'rgba(0,0,0,0.03)', borderColor: 'var(--border)' }}>
                      <div className="av-classical-box-title" style={{ color: 'var(--text)' }}>
                        Classical Phala / Result Description
                      </div>
                      <p className="av-classical-box-text">
                        {selectedYoga.result}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 0.6 }}>
                    <Sparkles size={40} style={{ color: 'var(--pl-accent-gold, #c59b27)', marginBottom: 8 }} />
                    <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Select a Yoga from the list to view its complete classical rule & effects</p>
                    <p style={{ fontSize: 12, marginTop: 4 }}>Over 1,001 yogas from Brihat Parashara Hora Shastra, Saravali, Hora Sara, and Phaladeepika</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BPHS CHAPTERS */}
          {activeTab === 'bphs' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter">
                  <input
                    type="text"
                    placeholder="Search 101 BPHS Chapters..."
                    value={bphsSearch}
                    onChange={(e) => setBphsSearch(e.target.value)}
                    className="av-classical-search-input"
                  />
                </div>
                <div className="av-classical-list">
                  {filteredBphs.map((ch) => (
                    <button
                      key={ch.chapterNumber}
                      type="button"
                      onClick={() => setSelectedBphsChapter(ch.chapterNumber)}
                      className={`av-classical-list-item ${selectedBphsChapter === ch.chapterNumber ? 'is-active' : ''}`}
                    >
                      Chapter {ch.chapterNumber}: {ch.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="av-classical-content">
                <h3 className="av-classical-content-title">
                  Chapter {currentBphsChapter.chapterNumber}: {currentBphsChapter.title}
                </h3>
                <div style={{ fontSize: 13, lineHeight: 1.7, fontFamily: 'serif', whiteSpace: 'pre-wrap' }}>
                  {currentBphsChapter.text}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SARAVALI */}
          {activeTab === 'saravali' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter" style={{ fontWeight: 600, fontSize: 12 }}>
                  Saravali by Kalyana Varma (56 Chapters)
                </div>
                <div className="av-classical-list">
                  {saravaliData.map((ch) => (
                    <button
                      key={ch.chapterNumber}
                      type="button"
                      onClick={() => setSelectedSaraChapter(ch.chapterNumber)}
                      className={`av-classical-list-item ${selectedSaraChapter === ch.chapterNumber ? 'is-active' : ''}`}
                    >
                      Chapter {ch.chapterNumber}: {ch.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="av-classical-content">
                <h3 className="av-classical-content-title">
                  Saravali Chapter {currentSaraChapter.chapterNumber}: {currentSaraChapter.title}
                </h3>
                <div style={{ fontSize: 13, lineHeight: 1.7, fontFamily: 'serif', whiteSpace: 'pre-wrap' }}>
                  {currentSaraChapter.text}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HORA SARA */}
          {activeTab === 'horasara' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter" style={{ fontWeight: 600, fontSize: 12 }}>
                  Hora Sara by Prithuyasas (32 Chapters)
                </div>
                <div className="av-classical-list">
                  {horaData.map((ch) => (
                    <button
                      key={ch.chapterNumber}
                      type="button"
                      onClick={() => setSelectedHoraChapter(ch.chapterNumber)}
                      className={`av-classical-list-item ${selectedHoraChapter === ch.chapterNumber ? 'is-active' : ''}`}
                    >
                      Chapter {ch.chapterNumber}: {ch.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="av-classical-content">
                <h3 className="av-classical-content-title">
                  Hora Sara Chapter {currentHoraChapter.chapterNumber}: {currentHoraChapter.title}
                </h3>
                <div style={{ fontSize: 13, lineHeight: 1.7, fontFamily: 'serif', whiteSpace: 'pre-wrap' }}>
                  {currentHoraChapter.text}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: GARGA HORA */}
          {activeTab === 'gargahora' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter" style={{ fontWeight: 600, fontSize: 12 }}>
                  Garga Hora by Sage Gargacharya (6 Chapters)
                </div>
                <div className="av-classical-list">
                  {gargaData.map((ch) => (
                    <button
                      key={ch.chapterNumber}
                      type="button"
                      onClick={() => setSelectedGargaChapter(ch.chapterNumber)}
                      className={`av-classical-list-item ${selectedGargaChapter === ch.chapterNumber ? 'is-active' : ''}`}
                    >
                      {ch.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="av-classical-content">
                <h3 className="av-classical-content-title">
                  {currentGargaChapter.title}
                </h3>
                <div style={{ fontSize: 13, lineHeight: 1.7, fontFamily: 'serif', whiteSpace: 'pre-wrap' }}>
                  {currentGargaChapter.text}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SIGNIFICATIONS */}
          {activeTab === 'significations' && (
            <div style={{ display: 'flex', gap: 16, width: '100%', height: '100%', overflow: 'hidden' }}>
              <div className="av-classical-sidebar">
                <div className="av-classical-sidebar-filter">
                  <select
                    value={selectedSignifCat}
                    onChange={(e) => {
                      setSelectedSignifCat(e.target.value);
                      setSelectedSignifItem('');
                    }}
                    className="av-select-xs"
                    style={{ padding: '4px 8px', fontSize: 12, fontWeight: 600 }}
                  >
                    {signifCategories.map((c) => (
                      <option key={c} value={c}>
                        Category: {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="av-classical-list">
                  {currentSignifKeys.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedSignifItem(key)}
                      className={`av-classical-list-item ${selectedSignifItem === key ? 'is-active' : ''}`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div className="av-classical-content">
                <h3 className="av-classical-content-title">
                  {selectedSignifCat}: {selectedSignifItem || 'Select an item'}
                </h3>
                {selectedSignifItem ? (
                  <div
                    style={{ fontSize: 13, lineHeight: 1.8, fontFamily: 'serif', whiteSpace: 'pre-wrap', color: 'var(--text, #1e293b)' }}
                  >
                    {currentSignifItems[selectedSignifItem]}
                  </div>
                ) : (
                  <p style={{ fontSize: 12, opacity: 0.6 }}>Select an item from the list to view its classical significations.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
