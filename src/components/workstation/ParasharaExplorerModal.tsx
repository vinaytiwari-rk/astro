import React, { useMemo, useState } from 'react';
import { Compass, Eye, Shield, Sparkles, Star, X } from 'lucide-react';
import { NINE_GRAHAS, SEVEN_PLANETS, SIGNS } from '../../astro/constants';
import type { ChartData, NineGrahaId } from '../../astro/types';
import { trPlanet, trSign, type AppLanguage } from '../../i18n/translations';

interface ParasharaExplorerModalProps {
  open: boolean;
  onClose: () => void;
  chart: ChartData;
  lang: AppLanguage;
  initialTab?: 'graha' | 'bhava';
  initialPlanet?: NineGrahaId;
  initialHouse?: number;
}

const BHAVA_NAMES_HI: Record<number, { name: string; significations: string }> = {
  1: { name: '१. तनु भाव (Lagna / 1st House)', significations: 'देह, स्वास्थ्य, रूप, रंग, स्वभाव, दीर्घायु, आत्मबल' },
  2: { name: '२. धन भाव (2nd House)', significations: 'संचित धन, कुटुंब, वाणी, प्रारंभिक शिक्षा, मुख, भोजन, नेत्र' },
  3: { name: '३. सहज / भ्राता भाव (3rd House)', significations: 'अनुज भ्राता-भगिनी, पराक्रम, साहस, लेखन, लघु यात्राएं, संचार' },
  4: { name: '४. सुख / बंधु भाव (4th House)', significations: 'माता, गृह, भूमि, वाहन, मानसिक शांति, हृदय, पैतृक संपत्ति' },
  5: { name: '५. सुत / पुत्र भाव (5th House)', significations: 'संतान, पूर्वपुण्य, मेधा, बुद्धि, मंत्र दीक्षा, उच्च विद्या, प्रेम' },
  6: { name: '६. रिपु / शत्रु भाव (6th House)', significations: 'रोग, ऋण, शत्रु, प्रतिस्पर्धा, दैनिक कार्य, मातुल, मुकदमे' },
  7: { name: '७. जाया / कलत्र भाव (7th House)', significations: 'जीवनसाथी, दांपत्य सुख, व्यावसायिक साझेदारी, काम, जनसंपर्क' },
  8: { name: '८. रन्ध्र / आयु भाव (8th House)', significations: 'आयु, मृत्यु, गुप्त ज्ञान, वसीयत, अचानक धन, संकट, परिवर्तन' },
  9: { name: '९. धर्म / भाग्य भाव (9th House)', significations: 'भाग्य, धर्म, पिता, गुरु, तीर्थयात्रा, उच्च चिंतन, दैवीय कृपा' },
  10: { name: '१०. कर्म भाव (10th House)', significations: 'आजीविका, पद, प्रतिष्ठा, शासन, मान-सम्मान, नेतृत्व, पिता का कर्म' },
  11: { name: '११. आय / लाभ भाव (11th House)', significations: 'समस्त कामना सिद्धि, लाभ, ज्येष्ठ भ्राता, मित्र मंडली, स्थाई आय' },
  12: { name: '१२. व्यय / मोक्ष भाव (12th House)', significations: 'मोक्ष, विदेश वास, शय्या सुख, दान, व्यय, चिकित्सा, एकांत' },
};

const BHAVA_NAMES_EN: Record<number, { name: string; significations: string }> = {
  1: { name: '1. Tanu Bhava (Lagna / 1st House)', significations: 'Physical self, health, temperament, longevity, vitality' },
  2: { name: '2. Dhana Bhava (2nd House)', significations: 'Accumulated wealth, family lineage, speech, early learning, food' },
  3: { name: '3. Sahaja Bhava (3rd House)', significations: 'Siblings, courage, prowess, writing, short travels, initiative' },
  4: { name: '4. Sukha Bhava (4th House)', significations: 'Mother, home, land, vehicles, inner happiness, ancestral roots' },
  5: { name: '5. Suta Bhava (5th House)', significations: 'Progeny, past merits (Purvapunya), intellect, mantra, creative power' },
  6: { name: '6. Ripu Bhava (6th House)', significations: 'Enemies, debts, diseases, competition, daily service, litigation' },
  7: { name: '7. Jaya Bhava (7th House)', significations: 'Spouse, marriage partner, business alliances, public interface' },
  8: { name: '8. Randhra Bhava (8th House)', significations: 'Longevity, occult wisdom, sudden windfalls, transformations, vulnerabilities' },
  9: { name: '9. Dharma Bhava (9th House)', significations: 'Destiny, spiritual virtue, father, guru, pilgrimage, divine grace' },
  10: { name: '10. Karma Bhava (10th House)', significations: 'Career, profession, social authority, fame, executive leadership' },
  11: { name: '11. Labha Bhava (11th House)', significations: 'Gains, fulfillment of desires, elder siblings, network circles' },
  12: { name: '12. Vyaya Bhava (12th House)', significations: 'Expenditures, foreign relocation, subconscious, bed pleasures, liberation' },
};

function computeBaalaadiAvastha(degInSign: number, signIndex: number, isHi: boolean): string {
  const isOdd = signIndex % 2 === 0; // 0=Aries (Odd 1st sign), 1=Taurus (Even 2nd sign)
  const span = Math.floor(degInSign / 6);
  // Odd signs: 0: Baala, 1: Kumara, 2: Yuva, 3: Vriddha, 4: Mrita
  // Even signs: 0: Mrita, 1: Vriddha, 2: Yuva, 3: Kumara, 4: Baala
  const avasthaIdx = isOdd ? span : 4 - span;
  const names = [
    { en: 'Baala (Infant · 25%)', hi: 'बाल्यावस्था (२५%)' },
    { en: 'Kumara (Youth · 50%)', hi: 'कुमारावस्था (५०%)' },
    { en: 'Yuva (Adult · 100%)', hi: 'युवावस्था (१००%)' },
    { en: 'Vriddha (Aged · 10%)', hi: 'वृद्धावस्था (१०%)' },
    { en: 'Mrita (Dead · 0%)', hi: 'मृतावस्था (०%)' },
  ];
  const safeIdx = Math.max(0, Math.min(4, avasthaIdx));
  return isHi ? names[safeIdx].hi : names[safeIdx].en;
}

export const ParasharaExplorerModal: React.FC<ParasharaExplorerModalProps> = ({
  open,
  onClose,
  chart,
  lang,
  initialTab = 'graha',
  initialPlanet = 'Sun',
  initialHouse = 1,
}) => {
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<'graha' | 'bhava'>(initialTab);
  const [selectedPlanet, setSelectedPlanet] = useState<NineGrahaId>(initialPlanet);
  const [selectedHouse, setSelectedHouse] = useState<number>(initialHouse);

  const planetData = useMemo(() => {
    const pl = chart.planets.find((p) => p.id === selectedPlanet);
    if (!pl) return null;
    const shadbalaRow = chart.shadbala?.find((s) => s.planet === selectedPlanet);
    const d9Pl = chart.divisionalCharts.D9.placements.find((x) => x.id === selectedPlanet);
    return {
      planet: pl,
      shadbala: shadbalaRow,
      d9Placement: d9Pl,
    };
  }, [chart, selectedPlanet]);

  const houseData = useMemo(() => {
    const ascSign = chart.ascendant.signIndex;
    const rasiSignIdx = (ascSign + selectedHouse - 1) % 12;
    const signMeta = SIGNS[rasiSignIdx];
    const lord = signMeta.lord;
    const lordPl = chart.planets.find((p) => p.id === lord);
    const lordPlacedHouse = lordPl ? ((lordPl.signIndex - ascSign + 12) % 12) + 1 : 1;
    const residentPlanets = chart.planets.filter((p) => ((p.signIndex - ascSign + 12) % 12) + 1 === selectedHouse);
    const savBindus = chart.ashtakavarga?.sarva?.[rasiSignIdx] ?? 28;

    return {
      houseNumber: selectedHouse,
      signIndex: rasiSignIdx,
      signName: signMeta.name,
      lord,
      lordPlacement: lordPl,
      lordPlacedHouse,
      residentPlanets,
      savBindus,
    };
  }, [chart, selectedHouse]);

  if (!open) return null;

  return (
    <div className="av-btr-backdrop" onClick={onClose}>
      <div
        className="av-btr-sheet"
        style={{
          maxWidth: '780px',
          margin: '0 auto',
          borderRadius: '16px',
          maxHeight: '90vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="av-btr-handle" />
        <div className="av-btr-header">
          <div className="av-btr-title">
            <Sparkles size={18} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
            <span>
              {isHi
                ? 'पाराशर शास्त्रीय अन्वेषक (Parashara Explorer)'
                : "Parashara's Classical Explorer"}
            </span>
          </div>
          <button
            type="button"
            className="icon-tool-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher: Graha Explorer vs Bhava Explorer */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'graha' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('graha')}
            style={{ flex: 1, height: '36px', fontWeight: 700 }}
          >
            <Star size={14} />
            <span>{isHi ? 'ग्रह अन्वेषक (Graha Explorer)' : 'Graha Explorer (Planets)'}</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'bhava' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('bhava')}
            style={{ flex: 1, height: '36px', fontWeight: 700 }}
          >
            <Compass size={14} />
            <span>{isHi ? 'भाव अन्वेषक (Bhava Explorer)' : 'Bhava Explorer (12 Houses)'}</span>
          </button>
        </div>

        {/* SECTION 1: GRAHA EXPLORER */}
        {activeTab === 'graha' && (
          <div>
            {/* Planet Selector Pills */}
            <div
              style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                marginBottom: '14px',
                padding: '6px',
                background: 'rgba(148, 163, 184, 0.08)',
                borderRadius: '8px',
              }}
            >
              {NINE_GRAHAS.map((p) => {
                const isSel = selectedPlanet === p;
                return (
                  <button
                    key={p}
                    type="button"
                    className={`av-step-btn ${isSel ? 'is-commit' : ''}`}
                    onClick={() => setSelectedPlanet(p)}
                    style={{
                      height: '30px',
                      padding: '0 10px',
                      fontWeight: isSel ? 700 : 500,
                    }}
                  >
                    {trPlanet(p, lang)}
                  </button>
                );
              })}
            </div>

            {planetData && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Planet Key Card */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '8px',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--pl-menu-text, var(--text))' }}>
                        {trPlanet(planetData.planet.id, lang)} ({planetData.planet.id})
                        {planetData.planet.isRetrograde && (
                          <span style={{ color: '#b91c1c', marginLeft: '6px', fontSize: '12px' }}>
                            [वक्र / Retrograde]
                          </span>
                        )}
                      </h3>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {trSign(planetData.planet.signIndex, lang)} · {planetData.planet.dms} · {planetData.planet.nakshatraName} (पद {planetData.planet.pada})
                      </span>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: 'rgba(197, 155, 39, 0.16)',
                          color: 'var(--pl-accent-gold, #c59b27)',
                          fontWeight: 700,
                          fontSize: '12px',
                        }}
                      >
                        {planetData.planet.dignity || 'Neutral'}
                      </span>
                    </div>
                  </div>

                  {/* 5-Box Classical Metric Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                      gap: '8px',
                      fontSize: '11.5px',
                    }}
                  >
                    <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <strong>{isHi ? 'षड्बल सामर्थ्य:' : 'Shadbala Rupas:'}</strong>{' '}
                      {planetData.shadbala?.totalRupas.toFixed(2) ?? '6.00'} R
                      <span style={{ display: 'block', fontSize: '10.5px', color: 'var(--text-muted)' }}>
                        {planetData.shadbala ? `${(planetData.shadbala.ratio * 100).toFixed(0)}% of required strength` : 'N/A'}
                      </span>
                    </div>

                    <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <strong>{isHi ? 'इष्ट / कष्ट फल:' : 'Ishta / Kashta:'}</strong>{' '}
                      {planetData.shadbala
                        ? `${planetData.shadbala.ishtaPhala.toFixed(1)} / ${planetData.shadbala.kashtaPhala.toFixed(1)}`
                        : 'N/A'}
                      <span style={{ display: 'block', fontSize: '10.5px', color: planetData.shadbala?.isStrong ? '#15803d' : '#b45309' }}>
                        {planetData.shadbala?.isStrong ? (isHi ? 'बली ग्रह (Strong)' : 'Strong') : (isHi ? 'मध्यम / अल्प' : 'Moderate')}
                      </span>
                    </div>

                    <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <strong>{isHi ? 'बालादि अवस्था:' : 'Baalaadi Avastha:'}</strong>{' '}
                      {computeBaalaadiAvastha(planetData.planet.degreeInSign, planetData.planet.signIndex, isHi)}
                    </div>

                    <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <strong>{isHi ? 'चर कारक:' : 'Chara Karaka:'}</strong>{' '}
                      {planetData.planet.charaKaraka || 'General'}
                    </div>

                    <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <strong>{isHi ? 'नवांश (D9):' : 'Navamsha (D9):'}</strong>{' '}
                      {planetData.d9Placement ? `${planetData.d9Placement.signName}` : '-'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: BHAVA EXPLORER */}
        {activeTab === 'bhava' && (
          <div>
            {/* 12 House Selector Buttons */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                gap: '6px',
                marginBottom: '14px',
              }}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => {
                const isSel = selectedHouse === h;
                return (
                  <button
                    key={h}
                    type="button"
                    className={`av-step-btn ${isSel ? 'is-commit' : ''}`}
                    onClick={() => setSelectedHouse(h)}
                    style={{
                      height: '32px',
                      fontWeight: isSel ? 700 : 500,
                    }}
                  >
                    H{h}
                  </button>
                );
              })}
            </div>

            {/* Bhava Detail Card */}
            <div
              style={{
                padding: '14px',
                borderRadius: '10px',
                border: '1.5px solid var(--border)',
                background: 'var(--bg-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
                  {isHi
                    ? BHAVA_NAMES_HI[houseData.houseNumber].name
                    : BHAVA_NAMES_EN[houseData.houseNumber].name}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isHi
                    ? BHAVA_NAMES_HI[houseData.houseNumber].significations
                    : BHAVA_NAMES_EN[houseData.houseNumber].significations}
                </p>
              </div>

              {/* House Metrics */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '8px',
                  fontSize: '11.5px',
                }}
              >
                <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                  <strong>{isHi ? 'भाव राशि व स्वामी:' : 'Sign & Lord:'}</strong>{' '}
                  {houseData.signName} ({trPlanet(houseData.lord, lang)})
                </div>

                <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                  <strong>{isHi ? 'भावेश स्थिति:' : 'Lord Placement:'}</strong>{' '}
                  {trPlanet(houseData.lord, lang)} in H{houseData.lordPlacedHouse}
                </div>

                <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                  <strong>{isHi ? 'सर्वाष्टकवर्ग (SAV):' : 'SAV Bindus:'}</strong>{' '}
                  <span style={{ color: houseData.savBindus >= 28 ? '#15803d' : '#b91c1c', fontWeight: 800 }}>
                    {houseData.savBindus} बिंदु
                  </span>
                </div>

                <div style={{ padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '6px' }}>
                  <strong>{isHi ? 'भाव वर्गीकरण:' : 'House Category:'}</strong>{' '}
                  {[1, 4, 7, 10].includes(houseData.houseNumber)
                    ? isHi ? 'केंद्र भाव (Kendra)' : 'Kendra (Pillar)'
                    : [5, 9].includes(houseData.houseNumber)
                    ? isHi ? 'त्रिकोण भाव (Trikona)' : 'Trikona (Fortune)'
                    : [6, 8, 12].includes(houseData.houseNumber)
                    ? isHi ? 'त्रिक / दुःस्थान (Trik)' : 'Dusthana (Vulnerability)'
                    : isHi ? 'पणफर / अपोक्लिम' : 'Panaphara'}
                </div>
              </div>

              {/* Occupants */}
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                <strong>{isHi ? 'भाव में स्थित ग्रह:' : 'Resident Planets:'}</strong>{' '}
                {houseData.residentPlanets.length > 0
                  ? houseData.residentPlanets.map((p) => trPlanet(p.id, lang)).join(', ')
                  : isHi
                  ? 'कोई ग्रह नहीं (खाली भाव)'
                  : 'None (Unoccupied)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
