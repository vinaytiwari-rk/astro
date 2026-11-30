import React, { useMemo, useState } from 'react';
import { Search, Star, Zap, Eye, Info } from 'lucide-react';
import type { ChartData, PlanetId } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trPlanet, trSign } from '../../i18n/translations';

interface MobilePlanetaryDetailsScreenProps {
  chart: ChartData;
}

const PLANET_ORDER: PlanetId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu',
  'Uranus', 'Neptune', 'Pluto',
];

export const MobilePlanetaryDetailsScreen: React.FC<MobilePlanetaryDetailsScreenProps> = ({ chart }) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId>(
    (chart.planets.find((planet) => planet.id === 'Sun')?.id ?? chart.planets[0]?.id ?? 'Sun') as PlanetId
  );
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState<'details' | 'aspects'>('details');

  const planets = useMemo(() => {
    const ordered = chart.planets.filter((planet) => planet.id !== 'Asc').sort((a, b) => PLANET_ORDER.indexOf(a.id) - PLANET_ORDER.indexOf(b.id));
    const query = search.trim().toLocaleLowerCase();
    if (!query) return ordered;
    return ordered.filter((planet) => [
      trPlanet(planet.id, lang), planet.shortLabel, planet.signName, trSign(planet.signIndex, lang),
      planet.nakshatraName, planet.dignity,
    ].some((value) => value.toLocaleLowerCase().includes(query)));
  }, [chart.planets, lang, search]);

  const selectedPlanet = chart.planets.find((planet) => planet.id === selectedPlanetId) ?? chart.planets[0];
  const planetAspects = chart.aspects.filter((aspect) => aspect.from === selectedPlanet.id);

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
        <h1>{isHi ? 'ग्रह स्थिति' : 'Planetary Positions'}</h1>
        <p>{chart.input.name} · {isHi ? 'लग्न' : 'Ascendant'}: {trSign(chart.ascendant.signIndex, lang)}</p>
      </header>

      <div className="av-mobile-planet-search">
        <Search size={17} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isHi ? 'ग्रह, राशि या नक्षत्र खोजें' : 'Search planet, sign or nakshatra'} />
      </div>

      <section className="av-mobile-planet-picker" aria-label={isHi ? 'ग्रह चुनें' : 'Select planet'}>
        {planets.map((planet) => (
          <button
            key={planet.id}
            type="button"
            className={selectedPlanet.id === planet.id ? 'is-active' : ''}
            onClick={() => setSelectedPlanetId(planet.id)}
          >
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
          <Info size={15} /> {isHi ? 'विस्तृत स्थिति' : 'Details'}
        </button>
        <button type="button" className={activeSection === 'aspects' ? 'is-active' : ''} onClick={() => setActiveSection('aspects')}>
          <Eye size={15} /> {isHi ? 'दृष्टियाँ' : 'Aspects'} ({planetAspects.length})
        </button>
      </div>

      {activeSection === 'details' ? (
        <section className="av-mobile-planet-facts">
          <div className="av-mobile-planet-facts-title"><Zap size={16} /><h3>{isHi ? 'ग्रह का विस्तृत विवरण' : 'Planetary Details'}</h3></div>
          {facts.map((fact) => (
            <div className="av-mobile-planet-fact-row" key={fact.label}>
              <span>{fact.label}</span><strong>{fact.value}</strong>
            </div>
          ))}
        </section>
      ) : (
        <section className="av-mobile-planet-facts">
          <div className="av-mobile-planet-facts-title"><Eye size={16} /><h3>{isHi ? 'इस ग्रह से बनने वाली दृष्टियाँ' : 'Aspects Cast by This Planet'}</h3></div>
          {planetAspects.length ? planetAspects.map((aspect, index) => (
            <div className="av-mobile-aspect-row" key={`${aspect.to}-${aspect.type}-${index}`}>
              <div><strong>{trPlanet(aspect.to, lang)}</strong><span>{aspect.type}</span></div>
              <div><strong>{aspect.strengthPercent.toFixed(1)}%</strong><span>{isHi ? 'दृष्टि बल' : 'Strength'}</span></div>
              <small>{isHi ? 'अंतर' : 'Orb'}: {aspect.orbDeg.toFixed(2)}°</small>
            </div>
          )) : <p className="av-mobile-planet-no-aspects">{isHi ? 'इस ग्रह के लिए दृष्टि डेटा उपलब्ध नहीं है।' : 'No aspect data available for this planet.'}</p>}
        </section>
      )}

      <p className="av-mobile-planet-disclaimer">{isHi ? 'यह विवरण वर्तमान जन्म-कुंडली गणना से लिया गया है। दृष्टि सूची में केवल इंजन द्वारा उपलब्ध कराए गए पहलू दिखाए जाते हैं।' : 'Values are read from the current chart calculation. Only aspects supplied by the existing engine are shown.'}</p>
    </main>
  );
};
