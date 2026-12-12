import React, { useMemo, useState } from 'react';
import { Compass, Search, Sparkles, Star } from 'lucide-react';
import {
  TARAMANDALA_12_VITHIS,
  VEDIC_MYTH_SKY_EXAMPLES,
} from '../../astro/taramandalaAtlas';
import { useLanguage } from '../../i18n/LanguageContext';

export const TaramandalaAtlasView: React.FC = () => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [selectedVithi, setSelectedVithi] = useState<'all' | number>('all');
  const [query, setQuery] = useState('');

  const filteredVithis = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TARAMANDALA_12_VITHIS.filter((v) => selectedVithi === 'all' || v.number === selectedVithi)
      .map((v) => {
        if (!q) return v;
        const matchesVithi =
          v.roman.toLowerCase().includes(q) ||
          v.rasiEn.toLowerCase().includes(q) ||
          v.rasiSanskrit.toLowerCase().includes(q) ||
          v.rasiHi.includes(q);
        if (matchesVithi) return v;
        const mandalas = v.mandalas.filter(
          (m) =>
            m.sanskritName.toLowerCase().includes(q) ||
            m.iauConstellation.toLowerCase().includes(q) ||
            m.nakshatras.some((n) => n.toLowerCase().includes(q)) ||
            m.keyStars.some((s) => s.toLowerCase().includes(q)),
        );
        return { ...v, mandalas };
      })
      .filter((v) => v.mandalas.length > 0);
  }, [selectedVithi, query]);

  const totalMandalas = useMemo(
    () => TARAMANDALA_12_VITHIS.reduce((acc, v) => acc + v.mandalas.length, 0),
    [],
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header / Source Attribution */}
      <div className="oj-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <Compass size={13} />
              <span>{isHi ? 'खगोलीय तारा-मानचित्र संदर्भ (12 वीथियाँ)' : 'CELESTIAL STAR-ATLAS REFERENCE (12 VĪTHIS)'}</span>
            </div>
            <h2 style={{ margin: '4px 0', fontSize: 20, color: 'var(--text)' }}>
              {isHi
                ? '12-वीथि तारामंडल एवं नक्षत्र एटलस (कालिनाथ मुखर्जी · एन. सी. लाहिड़ी भूमिका)'
                : '12-Vīthi Tāramāṇḍala & Nakṣatra Star-Atlas'}
            </h2>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {isHi
                ? 'आधार ग्रंथ: "Popular Hindu Astronomy: Tāramāṇḍalas and Nakṣatras" (1969 संस्करण, एन. सी. लाहिड़ी की भूमिका सहित) — कुल 12 वीथियों में संस्कृत मंडल ↔ आधुनिक IAU तारामंडल, 27 नक्षत्र + अभिजित व प्रमुख योगतारा।'
                : `Grounded in Kalinath Mukherji’s Popular Hindu Astronomy (1969 ed., Foreword by N. C. Lahiri) — ${totalMandalas} Sanskrit Maṇḍalas mapped to IAU constellations, all 27 Nakṣatras + Abhijit, and classical Yogatārās.`}
            </p>
          </div>

          <div style={{ position: 'relative', minWidth: 220, flex: '0 1 260px' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'नक्षत्र, मंडल, तारा या IAU खोजें...' : 'Search Maṇḍala, IAU, Nakṣatra, star...'}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '7px 10px 7px 30px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
                color: 'var(--text)',
                fontSize: 12.5,
              }}
            />
          </div>
        </div>

        {/* 12 Vithi Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`oj-varga-btn ${selectedVithi === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedVithi('all')}
          >
            {isHi ? 'सभी 12 वीथियाँ' : 'All 12 Vīthis'}
          </button>
          {TARAMANDALA_12_VITHIS.map((v) => (
            <button
              key={v.number}
              type="button"
              className={`oj-varga-btn ${selectedVithi === v.number ? 'is-active' : ''}`}
              onClick={() => setSelectedVithi(v.number)}
            >
              {v.roman}. {isHi ? v.rasiHi : v.rasiSanskrit}
            </button>
          ))}
        </div>
      </div>

      {/* Vithi Grid */}
      {filteredVithis.map((v) => (
        <section key={v.number} className="oj-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16, color: 'var(--text)' }}>
              {isHi
                ? `वीथि ${v.roman} — ${v.rasiHi} (${v.rasiSanskrit} / ${v.rasiEn})`
                : `Vīthi ${v.roman} — ${v.rasiSanskrit} (${v.rasiEn})`}
            </h3>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
              {v.mandalas.length} {isHi ? 'मंडल' : 'Maṇḍalas'} · {v.pagesRef}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            {v.mandalas.map((m) => (
              <div
                key={`${v.number}-${m.sanskritName}`}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: `1px solid ${m.isZodiacRasi ? 'var(--accent)' : 'var(--border)'}`,
                  background: m.isZodiacRasi ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                  <strong style={{ fontSize: 13.5 }}>{m.sanskritName}</strong>
                  <span style={{ fontSize: 10.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{m.pagesRef}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  IAU: <strong style={{ color: 'var(--text)' }}>{m.iauConstellation}</strong>
                </div>

                {m.nakshatras.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                    {m.nakshatras.map((nk) => (
                      <span
                        key={nk}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: 'var(--good-soft, rgba(21,128,61,0.12))',
                          color: 'var(--good, #15803d)',
                          border: '1px solid var(--good, #15803d)',
                        }}
                      >
                        <Star size={10} /> {nk}
                      </span>
                    ))}
                  </div>
                )}

                {m.keyStars.length > 0 && (
                  <div style={{ fontSize: 11.5, marginTop: 6, color: 'var(--text)' }}>
                    <strong>{isHi ? 'प्रमुख तारे / योगतारा:' : 'Key Stars / Yogatārās:'}</strong>{' '}
                    {m.keyStars.join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Vedic Myths -> Sky Section */}
      <section className="oj-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
          <Sparkles size={16} color="var(--accent)" />
          <h3 style={{ margin: 0, fontSize: 15.5, color: 'var(--text)' }}>
            {isHi ? 'वैदिक आख्यानों का खगोलीय आधार (Introduction, pp. 7–63)' : 'Astronomical Basis of Vedic Myths (Introduction, pp. 7–63)'}
          </h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
          {VEDIC_MYTH_SKY_EXAMPLES.map((ex) => (
            <div
              key={ex.id}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <strong style={{ fontSize: 13 }}>{isHi ? ex.titleHi : ex.titleEn}</strong>
                <span style={{ fontSize: 10.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{ex.pagesRef}</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 700, marginTop: 2 }}>
                {ex.skyEquivalent}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>
                {isHi ? ex.noteHi : ex.noteEn}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
