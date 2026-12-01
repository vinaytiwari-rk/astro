import React, { useMemo, useState } from 'react';
import { Search, Star, Zap, Eye, Info, GitBranch, Layers, Users, ArrowDownRight } from 'lucide-react';
import type { ChartData, PlanetId, SevenPlanetId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';

interface MobilePlanetaryDetailsScreenProps {
  chart: ChartData;
}

const PLANET_ORDER: PlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu',
  'Uranus', 'Neptune', 'Pluto',
];
const SEVEN_PLANETS: SevenPlanetId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const VARGA_IDS = ['D1', 'D9', 'D10', 'D7', 'D12', 'D60'] as const;

const angularSeparation = (a: number, b: number) => {
  const raw = Math.abs(a - b) % 360;
  return Math.min(raw, 360 - raw);
};

export const MobilePlanetaryDetailsScreen: React.FC<MobilePlanetaryDetailsScreenProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId>('Sun');
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState<'details' | 'aspects' | 'relationships'>('details');

  const planets = useMemo(() => {
    const ordered = chart.planets.filter((planet) => planet.id !== 'Asc').sort((a, b) => PLANET_ORDER.indexOf(a.id as PlanetId) - PLANET_ORDER.indexOf(b.id as PlanetId));
    const query = search.trim().toLocaleLowerCase();
    if (!query) return ordered;
    return ordered.filter((planet) => [
      trPlanet(planet.id, lang), planet.shortLabel, planet.signName, trSign(planet.signIndex, lang),
      planet.nakshatraName, planet.dignity,
    ].some((value) => value.toLocaleLowerCase().includes(query)));
  }, [chart.planets, lang, search]);

  const selectedPlanet = chart.planets.find((planet) => planet.id === selectedPlanetId) ?? chart.planets.find((planet) => planet.id !== 'Asc') ?? chart.planets[0];
  const planetAspects = chart.aspects.filter((aspect) => aspect.from === selectedPlanet.id);
  const receivedAspects = chart.aspects.filter((aspect) => aspect.to === selectedPlanet.id);

  const sameSignPlanets = chart.planets
    .filter((planet) => planet.id !== selectedPlanet.id && planet.id !== 'Asc' && planet.signIndex === selectedPlanet.signIndex)
    .sort((a, b) => angularSeparation(selectedPlanet.longitude, a.longitude) - angularSeparation(selectedPlanet.longitude, b.longitude));
  const sameHousePlanets = chart.planets.filter((planet) =>
    planet.id !== selectedPlanet.id && planet.id !== 'Asc' && planet.houseNumber === selectedPlanet.houseNumber,
  );

  const dispositorChain = useMemo(() => {
    const chain: PlanetId[] = [];
    const visited = new Set<string>([selectedPlanet.id]);
    let current = selectedPlanet;
    for (let step = 0; step < 9; step += 1) {
      const lordId = current.signLord;
      if (!lordId || visited.has(lordId)) break;
      chain.push(lordId);
      visited.add(lordId);
      const next = chart.planets.find((planet) => planet.id === lordId);
      if (!next) break;
      current = next;
    }
    return chain;
  }, [chart.planets, selectedPlanet]);

  const dignityLabel = (value: string) => {
    if (!isHi) return value;
    const labels: Record<string, string> = {
      Exalted: 'उच्च', Moolatrikona: 'मूलत्रिकोण', 'Own Sign': 'स्वराशि',
      'Great Friend': 'अधिमित्र', Friend: 'मित्र', Neutral: 'सम', Enemy: 'शत्रु',
      'Great Enemy': 'अधिशत्रु', Debilitated: 'नीच', '-': '—',
    };
    return labels[value] ?? value;
  };

  const facts = [
    { label: isHi ? 'राशि' : 'Sign', value: trSign(selectedPlanet.signIndex, lang) },
    { label: isHi ? 'अंश' : 'Degree', value: selectedPlanet.dms },
    { label: isHi ? 'भाव' : 'House', value: `${selectedPlanet.houseNumber} (${isHi ? 'राशि भाव' : 'Rasi'} ${selectedPlanet.rasiHouseNumber})` },
    { label: isHi ? 'नक्षत्र' : 'Nakshatra', value: `${selectedPlanet.nakshatraName} · ${isHi ? 'पाद' : 'Pada'} ${selectedPlanet.pada}` },
    { label: isHi ? 'नक्षत्र स्वामी' : 'Nakshatra Lord', value: trPlanet(selectedPlanet.nakshatraLord, lang) },
    { label: isHi ? 'राशि स्वामी' : 'Sign Lord', value: trPlanet(selectedPlanet.signLord, lang) },
    { label: isHi ? 'नवांश राशि' : 'Navamsha Sign', value: trSign(chart.divisionalCharts.D9.placements.find((p) => p.id === selectedPlanet.id)?.signIndex ?? selectedPlanet.signIndex, lang) },
    { label: isHi ? 'गति (°/दिन)' : 'Speed (°/day)', value: selectedPlanet.speedDegPerDay.toFixed(4) },
    { label: isHi ? 'अयनांश देशांतर' : 'Sidereal Longitude', value: `${selectedPlanet.longitude.toFixed(5)}°` },
    { label: isHi ? 'चेष्टा / अवस्था' : 'Dignity', value: dignityLabel(selectedPlanet.dignity) },
    { label: isHi ? 'चर कारक' : 'Chara Karaka', value: selectedPlanet.charaKaraka ?? '—' },
    { label: isHi ? 'अवस्था' : 'Avastha', value: selectedPlanet.avasta ?? '—' },
  ];

  return (
    <main className="av-mobile-planets" aria-label={isHi ? 'ग्रहों का विस्तृत विवरण' : 'Planetary details'}>
      <header className="av-mobile-planets-heading">
        <span className="av-mobile-eyebrow"><Star size={13} /> {isHi ? 'जन्म कुंडली विश्लेषण' : 'Birth Chart Analysis'}</span>
        <h1>{isHi ? 'ग्रह एवं संबंध विश्लेषण' : 'Planetary Relationship Explorer'}</h1>
        <p>{chart.input.name} · {isHi ? 'लग्न' : 'Ascendant'}: {trSign(chart.ascendant.signIndex, lang)}</p>
      </header>

      <div className="av-mobile-planet-search">
        <Search size={17} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isHi ? 'ग्रह, राशि या नक्षत्र खोजें' : 'Search planet, sign or nakshatra'} />
      </div>

      <section className="av-mobile-planet-picker" aria-label={isHi ? 'ग्रह चुनें' : 'Select planet'}>
        {planets.map((planet) => (
          <button key={planet.id} type="button" className={selectedPlanet.id === planet.id ? 'is-active' : ''} onClick={() => setSelectedPlanetId(planet.id as PlanetId)}>
            <strong>{trPlanet(planet.id, lang)}</strong>
            <span>{trSign(planet.signIndex, lang)} · {planet.houseNumber}</span>
            {planet.isRetrograde && <small>{isHi ? 'वक्री' : 'Retrograde'}</small>}
          </button>
        ))}
        {planets.length === 0 && <p className="av-mobile-planet-empty">{isHi ? 'कोई ग्रह नहीं मिला।' : 'No matching planets.'}</p>}
      </section>

      <section className="av-mobile-selected-planet">
        <div className="av-mobile-selected-planet-top">
          <div>
            <span className="av-mobile-eyebrow">{isHi ? 'चयनित ग्रह' : 'Selected Planet'}</span>
            <h2>{trPlanet(selectedPlanet.id, lang)}</h2>
            <p>{trSign(selectedPlanet.signIndex, lang)} · {selectedPlanet.dms}</p>
          </div>
          <div className="av-mobile-planet-symbol"><Star size={22} /></div>
        </div>
        <div className="av-mobile-planet-chips">
          <span>{selectedPlanet.isRetrograde ? (isHi ? 'वक्री' : 'Retrograde') : (isHi ? 'मार्गी' : 'Direct')}</span>
          {selectedPlanet.isCombust && <span>{isHi ? 'अस्त' : 'Combust'}</span>}
          {selectedPlanet.isVargottama && <span>{isHi ? 'वर्गोत्तम' : 'Vargottama'}</span>}
          <span>{dignityLabel(selectedPlanet.dignity)}</span>
        </div>
      </section>

      <div className="av-mobile-planet-tabs">
        <button type="button" className={activeSection === 'details' ? 'is-active' : ''} onClick={() => setActiveSection('details')}>
          <Info size={15} /> {isHi ? 'विवरण' : 'Details'}
        </button>
        <button type="button" className={activeSection === 'aspects' ? 'is-active' : ''} onClick={() => setActiveSection('aspects')}>
          <Eye size={15} /> {isHi ? 'दृष्टियाँ' : 'Aspects'} ({planetAspects.length + receivedAspects.length})
        </button>
        <button type="button" className={activeSection === 'relationships' ? 'is-active' : ''} onClick={() => setActiveSection('relationships')}>
          <GitBranch size={15} /> {isHi ? 'संबंध' : 'Relationships'}
        </button>
      </div>

      {activeSection === 'details' ? (
        <section className="av-mobile-planet-facts">
          <div className="av-mobile-planet-facts-title"><Zap size={16} /><h3>{isHi ? 'ग्रह का विस्तृत विवरण' : 'Planetary Details'}</h3></div>
          {facts.map((fact) => <div className="av-mobile-planet-fact-row" key={fact.label}><span>{fact.label}</span><strong>{fact.value}</strong></div>)}
        </section>
      ) : activeSection === 'aspects' ? (
        <>
          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><Eye size={16} /><h3>{isHi ? 'इस ग्रह से बनने वाली दृष्टियाँ' : 'Aspects Cast by This Planet'}</h3></div>
            {planetAspects.length ? planetAspects.map((aspect, index) => (
              <div className="av-mobile-aspect-row" key={`cast-${aspect.to}-${aspect.type}-${index}`}>
                <div><strong>{trPlanet(aspect.to, lang)}</strong><span>{aspect.type}</span></div>
                <div><strong>{aspect.strengthPercent.toFixed(1)}%</strong><span>{isHi ? 'दृष्टि बल' : 'Strength'}</span></div>
                <small>{isHi ? 'अंतर' : 'Orb'}: {aspect.orbDeg.toFixed(2)}°</small>
              </div>
            )) : <p className="av-mobile-planet-no-aspects">{isHi ? 'इस ग्रह द्वारा कोई दृष्टि डेटा उपलब्ध नहीं है।' : 'No outgoing aspect data available.'}</p>}
          </section>
          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><ArrowDownRight size={16} /><h3>{isHi ? 'इस ग्रह पर पड़ने वाली दृष्टियाँ' : 'Aspects Received by This Planet'}</h3></div>
            {receivedAspects.length ? receivedAspects.map((aspect, index) => (
              <div className="av-mobile-aspect-row" key={`received-${aspect.from}-${aspect.type}-${index}`}>
                <div><strong>{trPlanet(aspect.from, lang)}</strong><span>{aspect.type}</span></div>
                <div><strong>{aspect.strengthPercent.toFixed(1)}%</strong><span>{isHi ? 'दृष्टि बल' : 'Strength'}</span></div>
                <small>{isHi ? 'अंतर' : 'Orb'}: {aspect.orbDeg.toFixed(2)}°</small>
              </div>
            )) : <p className="av-mobile-planet-no-aspects">{isHi ? 'इस ग्रह पर पड़ने वाली दृष्टि का डेटा उपलब्ध नहीं है।' : 'No incoming aspect data available.'}</p>}
          </section>
        </>
      ) : (
        <>
          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><Users size={16} /><h3>{isHi ? 'एक ही राशि में स्थित ग्रह' : 'Planets in the Same Sign'}</h3></div>
            <p className="av-mobile-relationship-note">{isHi ? 'ये ग्रह चयनित ग्रह के साथ एक ही राशि में हैं। इसे अपने-आप सटीक अंश-युति न समझें; अंशांतर नीचे दिया है।' : 'These planets share the selected planet’s sign. Same-sign placement alone does not imply a close degree conjunction; separation is shown.'}</p>
            {sameSignPlanets.length ? sameSignPlanets.map((planet) => (
              <button type="button" className="av-mobile-relationship-row" key={planet.id} onClick={() => setSelectedPlanetId(planet.id as PlanetId)}>
                <span><strong>{trPlanet(planet.id, lang)}</strong><small>{trSign(planet.signIndex, lang)} · {planet.dms}</small></span>
                <b>{angularSeparation(selectedPlanet.longitude, planet.longitude).toFixed(2)}° {isHi ? 'अंतर' : 'apart'}</b>
              </button>
            )) : <p className="av-mobile-planet-no-aspects">{isHi ? 'इस राशि में अन्य ग्रह नहीं हैं।' : 'No other planet shares this sign.'}</p>}
          </section>

          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><Layers size={16} /><h3>{isHi ? 'एक ही भाव में ग्रह' : 'Planets in the Same House'}</h3></div>
            {sameHousePlanets.length ? sameHousePlanets.map((planet) => (
              <button type="button" className="av-mobile-relationship-row" key={planet.id} onClick={() => setSelectedPlanetId(planet.id as PlanetId)}>
                <span><strong>{trPlanet(planet.id, lang)}</strong><small>{trSign(planet.signIndex, lang)} · {planet.dms}</small></span>
                <b>{isHi ? `भाव ${planet.houseNumber}` : `House ${planet.houseNumber}`}</b>
              </button>
            )) : <p className="av-mobile-planet-no-aspects">{isHi ? 'इस भाव में अन्य ग्रह नहीं हैं।' : 'No other planet shares this house.'}</p>}
          </section>

          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><GitBranch size={16} /><h3>{isHi ? 'राशि स्वामी की श्रृंखला (Dispositor Chain)' : 'Dispositor Chain'}</h3></div>
            <p className="av-mobile-relationship-note">{isHi ? 'हर चरण में वर्तमान ग्रह की राशि के स्वामी को आगे दिखाया गया है। चक्र बनने पर श्रृंखला वहीं रुकती है।' : 'Each step follows the sign lord of the current planet. The chain stops when a loop is reached.'}</p>
            <div className="av-mobile-dispositor-chain">
              <strong>{trPlanet(selectedPlanet.id, lang)}</strong>
              {dispositorChain.map((planetId, index) => <React.Fragment key={`${planetId}-${index}`}><ArrowDownRight size={14} /><strong>{trPlanet(planetId, lang)}</strong></React.Fragment>)}
              {dispositorChain.length === 0 && <small>{isHi ? 'आगे की श्रृंखला उपलब्ध नहीं है।' : 'No further dispositor data available.'}</small>}
            </div>
          </section>

          <section className="av-mobile-planet-facts">
            <div className="av-mobile-planet-facts-title"><Layers size={16} /><h3>{isHi ? 'विभिन्न वर्ग कुंडलियों में स्थिति' : 'Divisional Chart Comparison'}</h3></div>
            <div className="av-mobile-varga-grid">
              {VARGA_IDS.map((vargaId) => {
                const placement = chart.divisionalCharts[vargaId]?.placements.find((item) => item.id === selectedPlanet.id);
                return <div className="av-mobile-varga-cell" key={vargaId}>
                  <strong>{vargaId}</strong>
                  {placement ? <><span>{trSign(placement.signIndex, lang)}</span><small>{isHi ? 'वर्ग लग्न से भाव' : 'House from varga lagna'}: {placement.houseFromVargaLagna}</small></> : <small>—</small>}
                </div>;
              })}
            </div>
          </section>

          {SEVEN_PLANETS.includes(selectedPlanet.id as SevenPlanetId) && (
            <section className="av-mobile-planet-facts">
              <div className="av-mobile-planet-facts-title"><Users size={16} /><h3>{isHi ? 'नैसर्गिक ग्रह मैत्री' : 'Planetary Friendship'}</h3></div>
              {SEVEN_PLANETS.filter((id) => id !== selectedPlanet.id).map((otherId) => (
                <div className="av-mobile-planet-fact-row" key={otherId}>
                  <span>{trPlanet(otherId, lang)}</span>
                  <strong>{chart.maitriMatrix[selectedPlanet.id as SevenPlanetId]?.[otherId] ?? '—'}</strong>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      <p className="av-mobile-planet-disclaimer">{isHi ? 'यह विश्लेषण मौजूदा कुंडली गणना से प्राप्त डेटा पर आधारित है। यह स्क्रीन केवल संबंधों को व्यवस्थित रूप में दिखाती है; कोई नई ग्रह-गणना या फलादेश नियम लागू नहीं करती।' : 'This explorer uses values already present in the calculated chart. It organizes planetary relationships without changing any astronomical calculations or prediction rules.'}</p>
    </main>
  );
};
