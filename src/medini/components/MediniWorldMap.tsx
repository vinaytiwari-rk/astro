import React, { useEffect, useMemo, useState } from 'react';
import { Crosshair, Focus, Maximize2, Pause, Play, Search, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MEDINI_CONTINENTS,
  MEDINI_COUNTRIES,
  projectLonLatToSvg,
  searchCountriesStatesAndCities,
  type MediniGeoSearchHit,
} from '../geography/globalGeographyCatalog';
import {
  CONTINENT_VIEWBOXES,
  getWorldAtlasCountryShapes,
} from '../geography/worldAtlasGeometry';
import { CURATED_HISTORICAL_EVENT_SEEDS } from '../events/historicalEventBaseline';
import { getCountryAstroProfile } from '../geography/countryRashiMetadata';
import type { ContinentId, MediniCountry, MediniRegionNode } from '../types';

interface MediniWorldMapProps {
  selectedContinent: ContinentId | 'all';
  selectedCountryId: string;
  regionsForCountry?: MediniRegionNode[];
  onSelectContinent?: (continent: ContinentId | 'all') => void;
  onSelectCountry: (countryId: string) => void;
  isHi?: boolean;
}

/**
 * Interactive Natural Earth 110m Vector World Atlas with complete India northern crown
 * (Jammu & Kashmir and Ladakh), integrated Country / State / City search, zoom, and pinning.
 */
export const MediniWorldMap: React.FC<MediniWorldMapProps> = ({
  selectedContinent,
  selectedCountryId,
  regionsForCountry = [],
  onSelectContinent,
  onSelectCountry,
  isHi = false,
}) => {
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [focusCountryMode, setFocusCountryMode] = useState<boolean>(false);
  const [hoveredCountryLabel, setHoveredCountryLabel] = useState<string | null>(null);
  const [geoSearchQuery, setGeoSearchQuery] = useState<string>('');
  const [searchPin, setSearchPin] = useState<MediniGeoSearchHit | null>(null);
  const [mapLayer, setMapLayer] = useState<'rashi' | 'nakshatra' | 'events' | 'koorma'>('rashi');
  const [isTimelinePlaying, setIsTimelinePlaying] = useState<boolean>(false);
  const [timelineIdx, setTimelineIdx] = useState<number>(0);

  const geoEvents = useMemo(
    () =>
      CURATED_HISTORICAL_EVENT_SEEDS.filter(
        (ev) => typeof ev.latitude === 'number' && typeof ev.longitude === 'number',
      ).sort((a, b) => a.eventStartUtc.localeCompare(b.eventStartUtc)),
    [],
  );

  useEffect(() => {
    if (!isTimelinePlaying || mapLayer !== 'events' || geoEvents.length === 0) return undefined;
    const id = window.setInterval(() => {
      setTimelineIdx((prev) => (prev + 1) % geoEvents.length);
    }, 850);
    return () => window.clearInterval(id);
  }, [isTimelinePlaying, mapLayer, geoEvents.length]);

  const RASHI_LAYER_COLORS = ['#991b1b', '#065f46', '#1e40af', '#0f766e', '#9a3412', '#166534', '#3730a3', '#831843', '#92400e', '#115e59', '#1d4ed8', '#0e7490'];

  const countryShapes = useMemo(() => getWorldAtlasCountryShapes(), []);

  const searchHits = useMemo(
    () => (geoSearchQuery.trim().length >= 2 ? searchCountriesStatesAndCities(geoSearchQuery, 12) : []),
    [geoSearchQuery],
  );

  const selectedCountryMeta = useMemo(
    () => MEDINI_COUNTRIES.find((c) => c.countryId === selectedCountryId) ?? MEDINI_COUNTRIES[0],
    [selectedCountryId],
  );

  const visibleCountries: MediniCountry[] = useMemo(
    () =>
      selectedContinent === 'all'
        ? MEDINI_COUNTRIES
        : MEDINI_COUNTRIES.filter((c) => c.continent === selectedContinent),
    [selectedContinent],
  );

  const searchPinSvg = useMemo(
    () => (searchPin ? projectLonLatToSvg(searchPin.latitude, searchPin.longitude) : null),
    [searchPin],
  );

  const activeViewBox = useMemo(() => {
    if (searchPinSvg) {
      const boxW = Math.max(110, 260 / zoomScale);
      const boxH = boxW * 0.44;
      const cx = Math.min(Math.max(searchPinSvg.x, boxW / 2), 1000 - boxW / 2);
      const cy = Math.min(Math.max(searchPinSvg.y, 14 + boxH / 2), 420 - boxH / 2);
      return { x: cx - boxW / 2, y: cy - boxH / 2, w: boxW, h: boxH };
    }

    if (focusCountryMode && selectedCountryMeta) {
      const boxW = Math.max(130, 310 / zoomScale);
      const boxH = boxW * 0.44;
      const cx = Math.min(Math.max(selectedCountryMeta.svgX, boxW / 2), 1000 - boxW / 2);
      const cy = Math.min(Math.max(selectedCountryMeta.svgY, 14 + boxH / 2), 420 - boxH / 2);
      return { x: cx - boxW / 2, y: cy - boxH / 2, w: boxW, h: boxH };
    }

    const base = CONTINENT_VIEWBOXES[selectedContinent] ?? CONTINENT_VIEWBOXES.all;
    if (zoomScale <= 1.01) {
      return base;
    }
    const w = base.w / zoomScale;
    const h = base.h / zoomScale;
    const targetX = selectedContinent === 'all' && selectedCountryMeta ? selectedCountryMeta.svgX : base.x + base.w / 2;
    const targetY = selectedContinent === 'all' && selectedCountryMeta ? selectedCountryMeta.svgY : base.y + base.h / 2;
    const cx = Math.min(Math.max(targetX, w / 2), 1000 - w / 2);
    const cy = Math.min(Math.max(targetY, 14 + h / 2), 420 - h / 2);
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }, [searchPinSvg, focusCountryMode, selectedCountryMeta, selectedContinent, zoomScale]);

  const pinScale = activeViewBox.w / 1000;

  function handleSelectSearchHit(hit: MediniGeoSearchHit) {
    if (hit.countryId) {
      onSelectCountry(hit.countryId);
    }
    if (hit.kind === 'country') {
      setSearchPin(null);
      setFocusCountryMode(true);
      setZoomScale(1.4);
    } else {
      setFocusCountryMode(false);
      setSearchPin(hit);
      setZoomScale(1.8);
    }
    setGeoSearchQuery('');
  }

  return (
    <div className="av-medini-map-card">
      <div className="av-medini-map-toolbar" style={{ flexWrap: 'wrap', gap: '8px' }}>
        <span className="av-medini-map-title">
          {isHi ? 'इंटरएक्टिव विश्व व क्षेत्रीय चयन मानचित्र' : 'Interactive World & Regional Selection Map'}
        </span>

        {onSelectContinent && (
          <div className="av-medini-continent-pills">
            <button
              type="button"
              className={`av-medini-pill ${selectedContinent === 'all' && !focusCountryMode && !searchPin ? 'is-active' : ''}`}
              onClick={() => {
                setSearchPin(null);
                setFocusCountryMode(false);
                setZoomScale(1);
                onSelectContinent('all');
              }}
            >
              {isHi ? 'विश्व (All)' : 'World'}
            </button>
            {MEDINI_CONTINENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`av-medini-pill ${selectedContinent === c.id && !searchPin ? 'is-active' : ''}`}
                onClick={() => {
                  setSearchPin(null);
                  setFocusCountryMode(false);
                  setZoomScale(1);
                  onSelectContinent(c.id);
                }}
              >
                {isHi ? c.nameHi : c.nameEn}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto', alignItems: 'center' }}>
          <button
            type="button"
            className={`av-medini-pill ${focusCountryMode ? 'is-active' : ''}`}
            onClick={() => {
              setSearchPin(null);
              setFocusCountryMode((f) => !f);
              setZoomScale(1.4);
            }}
            title={isHi ? 'चयनित देश पर केंद्रित करें' : 'Focus Selected Country'}
          >
            <Focus size={12} /> {selectedCountryMeta.isoAlpha2}
          </button>
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => setZoomScale((z) => Math.min(5, Number((z + 0.6).toFixed(1))))}
            title="Zoom In"
            aria-label="Zoom In Map"
          >
            <ZoomIn size={12} />
          </button>
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.6).toFixed(1))))}
            title="Zoom Out"
            aria-label="Zoom Out Map"
          >
            <ZoomOut size={12} />
          </button>
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => {
              setSearchPin(null);
              setFocusCountryMode(false);
              setZoomScale(1);
            }}
            title="Reset Map View"
            aria-label="Reset Map View"
          >
            <Maximize2 size={12} />
          </button>
        </div>
      </div>

      {/* Map Layer Pills: Rashi | Nakshatra | Events | Koorma Chakra */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '11.5px', fontWeight: 700, opacity: 0.75 }}>
          {isHi ? 'मानचित्र परत:' : 'Map Layer:'}
        </span>
        {([
          { id: 'rashi', en: 'Rashi', hi: 'राशि' },
          { id: 'nakshatra', en: 'Nakshatra', hi: 'नक्षत्र' },
          { id: 'events', en: `Events (${CURATED_HISTORICAL_EVENT_SEEDS.length})`, hi: `घटनाएँ (${CURATED_HISTORICAL_EVENT_SEEDS.length})` },
          { id: 'koorma', en: 'Koorma Chakra', hi: 'कूर्म चक्र' },
        ] as const).map((layer) => (
          <button
            key={layer.id}
            type="button"
            className={`av-medini-pill ${mapLayer === layer.id ? 'is-active' : ''}`}
            onClick={() => setMapLayer(layer.id)}
          >
            {isHi ? layer.hi : layer.en}
          </button>
        ))}
      </div>

      {/* Universal Search: Country, State/Province, or City */}
      <div style={{ position: 'relative', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                opacity: 0.65,
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              aria-label={isHi ? 'देश, राज्य या शहर खोजें' : 'Search Country, State or City'}
              className="av-medini-input"
              style={{ width: '100%', paddingLeft: '32px', paddingRight: '30px' }}
              placeholder={
                isHi
                  ? 'देश, राज्य या शहर खोजें (उदा. India, Kashmir, Ladakh, Delhi, Tokyo, London)...'
                  : 'Search Country, State, or City (e.g. India, Kashmir, Ladakh, Maharashtra, Tokyo, New York)...'
              }
              value={geoSearchQuery}
              onChange={(e) => setGeoSearchQuery(e.target.value)}
            />
            {geoSearchQuery && (
              <button
                type="button"
                aria-label="Clear geography search"
                onClick={() => setGeoSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'inherit',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {searchPin && (
            <button
              type="button"
              className="av-medini-pill is-active"
              onClick={() => {
                setSearchPin(null);
                setZoomScale(1);
              }}
            >
              <Crosshair size={12} /> {isHi ? searchPin.labelHi : searchPin.labelEn} ×
            </button>
          )}
        </div>

        {searchHits.length > 0 && (
          <div
            role="listbox"
            aria-label="Country, State and City Search Results"
            style={{
              position: 'absolute',
              zIndex: 25,
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '4px',
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text, #1e293b)',
              border: '1px solid var(--border, #cbd5e1)',
              borderRadius: '10px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
              maxHeight: '260px',
              overflowY: 'auto',
            }}
          >
            {searchHits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                role="option"
                onClick={() => handleSelectSearchHit(hit)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 12px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid rgba(148,163,184,0.16)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  color: 'inherit',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '12.5px' }}>
                    {isHi ? hit.labelHi : hit.labelEn}
                  </div>
                  <div style={{ fontSize: '11px', opacity: 0.72 }}>{hit.subtitle}</div>
                </div>
                <span className="av-medini-pill" style={{ fontSize: '10px', textTransform: 'uppercase' }}>
                  {hit.kind}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {mapLayer === 'events' && geoEvents.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '6px 10px',
            marginBottom: '6px',
            borderRadius: '8px',
            background: 'rgba(15, 23, 42, 0.06)',
            border: '1px solid rgba(249, 115, 22, 0.35)',
            fontSize: '12px',
          }}
        >
          <button
            type="button"
            className="av-medini-btn-secondary"
            style={{ padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            onClick={() => setIsTimelinePlaying((v) => !v)}
          >
            {isTimelinePlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isTimelinePlaying ? (isHi ? 'रोकें' : 'Pause') : (isHi ? 'प्ले' : 'Play')}</span>
          </button>
          <input
            type="range"
            min={0}
            max={geoEvents.length - 1}
            value={timelineIdx}
            onChange={(e) => {
              setIsTimelinePlaying(false);
              setTimelineIdx(Number(e.target.value));
            }}
            style={{ flex: 1, minWidth: '140px', accentColor: '#f97316' }}
            aria-label={isHi ? 'घटना समयरेखा' : 'Events Timeline'}
          />
          <span className="mono" style={{ fontWeight: 700, color: '#ea580c' }}>
            {geoEvents[timelineIdx]?.eventStartUtc.slice(0, 10)} · {geoEvents[timelineIdx]?.title}
          </span>
        </div>
      )}

      <svg
        viewBox={`${activeViewBox.x.toFixed(1)} ${activeViewBox.y.toFixed(1)} ${activeViewBox.w.toFixed(1)} ${activeViewBox.h.toFixed(1)}`}
        className="av-medini-world-svg"
        role="img"
        aria-label="Interactive Global Country, State and City Selector Map"
      >
        <defs>
          <radialGradient id="mediniOceanGrad" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stopColor="#0f2f42" />
            <stop offset="65%" stopColor="#092130" />
            <stop offset="100%" stopColor="#05131d" />
          </radialGradient>
          <clipPath id="mediniGlobeClip">
            <rect x="0" y="0" width="1000" height="500" />
          </clipPath>
        </defs>

        {/* Deep Ocean Bathymetry Backdrop */}
        <rect x="0" y="0" width="1000" height="500" fill="url(#mediniOceanGrad)" />

        {/* Cartographic Graticule: Equator, Tropics & Meridians */}
        {[-30, 0, 30, 60].map((lat) => {
          const { y } = projectLonLatToSvg(lat, 0);
          return (
            <line
              key={`lat-${lat}`}
              x1="0"
              y1={y}
              x2="1000"
              y2={y}
              stroke={lat === 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.14)'}
              strokeWidth={(lat === 0 ? 1.1 : 0.6) * pinScale}
              strokeDasharray={lat === 0 ? '5 3' : undefined}
            />
          );
        })}
        {[-23.44, 23.44].map((tropicLat) => {
          const { y } = projectLonLatToSvg(tropicLat, 0);
          return (
            <line
              key={`tropic-${tropicLat}`}
              x1="0"
              y1={y}
              x2="1000"
              y2={y}
              stroke="rgba(251, 191, 36, 0.16)"
              strokeWidth={0.6 * pinScale}
              strokeDasharray="3 4"
            />
          );
        })}
        {[-120, -60, 0, 60, 120].map((lon) => {
          const { x } = projectLonLatToSvg(0, lon);
          return (
            <line
              key={`lon-${lon}`}
              x1={x}
              y1="0"
              x2={x}
              y2="500"
              stroke={lon === 0 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(148, 163, 184, 0.14)'}
              strokeWidth={(lon === 0 ? 1.0 : 0.6) * pinScale}
            />
          );
        })}

        {/* Natural Earth Borders + Opaque Survey-of-India Kashmir/Ladakh Overlay */}
        <g clipPath="url(#mediniGlobeClip)">
          {countryShapes.map((shape, idx) => {
            const isSelected = shape.countryId === selectedCountryId;
            const isCatalogCountry = shape.countryId !== null;
            const astroProfile = shape.countryId ? getCountryAstroProfile(shape.countryId) : null;
            const layerTint = astroProfile
              ? RASHI_LAYER_COLORS[astroProfile.rashiIndex % RASHI_LAYER_COLORS.length]
              : RASHI_LAYER_COLORS[idx % RASHI_LAYER_COLORS.length];
            const fill = isSelected
              ? '#0f766e'
              : isCatalogCountry
                ? (mapLayer === 'rashi' || mapLayer === 'nakshatra' || mapLayer === 'koorma' ? layerTint : '#114e4a')
                : '#1c333d';
            const stroke = isSelected
              ? '#5eead4'
              : isCatalogCountry
                ? 'rgba(94, 234, 212, 0.55)'
                : 'rgba(148, 163, 184, 0.28)';

            return (
              <path
                key={`${shape.isoNumeric}-${shape.name}`}
                d={shape.pathData}
                fill={fill}
                stroke={stroke}
                strokeWidth={(isSelected ? 1.35 : 0.6) * pinScale}
                style={{ cursor: isCatalogCountry ? 'pointer' : 'default', transition: 'fill 140ms ease' }}
                onMouseEnter={() => setHoveredCountryLabel(shape.name)}
                onMouseLeave={() => setHoveredCountryLabel(null)}
                onClick={() => {
                  if (shape.countryId) {
                    setSearchPin(null);
                    onSelectCountry(shape.countryId);
                  }
                }}
              >
                <title>
                  {isCatalogCountry && astroProfile
                    ? `${shape.name} (${shape.countryId}) · ${astroProfile.rashiName} / ${astroProfile.nakshatra} — Click to select`
                    : shape.name}
                </title>
              </path>
            );
          })}
        </g>

        {/* Events Layer Markers */}
        {mapLayer === 'events' && geoEvents.map((ev, eIdx) => {
            const pt = projectLonLatToSvg(ev.latitude!, ev.longitude!);
            const isActiveEv = eIdx === timelineIdx;
            return (
              <g key={`ev-dot-${eIdx}`}>
                {isActiveEv && (
                  <circle
                    className="av-medini-event-pulse"
                    cx={pt.x}
                    cy={pt.y}
                    r={7.5 * pinScale}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth={1.2 * pinScale}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={(isActiveEv ? 4.8 : 3.0) * pinScale}
                  fill={isActiveEv ? '#ea580c' : '#f97316'}
                  stroke="#ffffff"
                  strokeWidth={0.7 * pinScale}
                  opacity={isActiveEv ? 1 : 0.72}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setTimelineIdx(eIdx);
                    if (ev.countryId) onSelectCountry(ev.countryId);
                  }}
                >
                  <title>{`${ev.eventStartUtc.slice(0, 10)}: ${ev.title} (${ev.countryId})`}</title>
                </circle>
              </g>
            );
          })}

        {/* Sub-national Regional Pins for Active Country (States / Coastal / Agri / Borders) */}
        {regionsForCountry.map((reg) => {
          const { x, y } = projectLonLatToSvg(reg.latitude, reg.longitude);
          return (
            <g key={reg.regionId}>
              <circle
                cx={x}
                cy={y}
                r={3.2 * pinScale}
                fill="#fbbf24"
                stroke="#451a03"
                strokeWidth={0.7 * pinScale}
                opacity={0.92}
              >
                <title>{`${isHi ? reg.nameHi : reg.nameEn} (${reg.regionType})`}</title>
              </circle>
            </g>
          );
        })}

        {/* Capital City Interactive Beacons for Catalog Countries */}
        {visibleCountries.map((c) => {
          const isSelected = c.countryId === selectedCountryId;
          return (
            <g
              key={c.countryId}
              className="av-medini-country-pin"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() =>
                setHoveredCountryLabel(`${isHi ? c.nameHi : c.nameEn} — ${c.capitalCity} (${c.primaryTimezone})`)
              }
              onMouseLeave={() => setHoveredCountryLabel(null)}
              onClick={() => {
                setSearchPin(null);
                onSelectCountry(c.countryId);
              }}
            >
              {isSelected && (
                <circle
                  cx={c.svgX}
                  cy={c.svgY}
                  r={11.5 * pinScale}
                  fill="rgba(45, 212, 191, 0.22)"
                  stroke="#5eead4"
                  strokeWidth={1.3 * pinScale}
                />
              )}
              <circle
                cx={c.svgX}
                cy={c.svgY}
                r={(isSelected ? 5.2 : 3.6) * pinScale}
                fill={isSelected ? '#2dd4bf' : '#f8fafc'}
                stroke="#042f2e"
                strokeWidth={1.1 * pinScale}
              />
              <text
                x={c.svgX}
                y={c.svgY - 7.5 * pinScale}
                textAnchor="middle"
                fontSize={(isSelected ? 10.5 : 8.5) * pinScale}
                fontWeight={isSelected ? '800' : '700'}
                fill={isSelected ? '#ccfbf1' : '#e2e8f0'}
                style={{ paintOrder: 'stroke', stroke: '#042f2e', strokeWidth: `${2.2 * pinScale}px` }}
              >
                {c.isoAlpha2}
              </text>
              <title>
                {`${isHi ? c.nameHi : c.nameEn} (${c.capitalCity} · ${c.primaryTimezone})`}
              </title>
            </g>
          );
        })}

        {/* Searched State / City Highlight Pin */}
        {searchPin && searchPinSvg && (
          <g>
            <circle
              cx={searchPinSvg.x}
              cy={searchPinSvg.y}
              r={14 * pinScale}
              fill="rgba(251, 191, 36, 0.25)"
              stroke="#fbbf24"
              strokeWidth={1.5 * pinScale}
            />
            <circle
              cx={searchPinSvg.x}
              cy={searchPinSvg.y}
              r={5 * pinScale}
              fill="#fbbf24"
              stroke="#451a03"
              strokeWidth={1.2 * pinScale}
            />
            <text
              x={searchPinSvg.x}
              y={searchPinSvg.y - 10 * pinScale}
              textAnchor="middle"
              fontSize={10 * pinScale}
              fontWeight="800"
              fill="#fef3c7"
              style={{ paintOrder: 'stroke', stroke: '#451a03', strokeWidth: `${2.5 * pinScale}px` }}
            >
              {isHi ? searchPin.labelHi : searchPin.labelEn}
            </text>
          </g>
        )}
      </svg>

      {/* Bottom Cartographic Readout Strip */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11.5px',
          paddingTop: '6px',
          opacity: 0.85,
        }}
      >
        <span>
          <strong>{isHi ? 'सक्रिय स्थान:' : 'Active Selection:'}</strong>{' '}
          {searchPin
            ? `${isHi ? searchPin.labelHi : searchPin.labelEn} (${searchPin.latitude.toFixed(2)}°, ${searchPin.longitude.toFixed(2)}° · ${searchPin.timezone})`
            : `${isHi ? selectedCountryMeta.nameHi : selectedCountryMeta.nameEn} (${selectedCountryMeta.capitalCity}, ${selectedCountryMeta.latitude.toFixed(2)}°, ${selectedCountryMeta.longitude.toFixed(2)}° · ${selectedCountryMeta.primaryTimezone})`}
        </span>
        <span>
          {hoveredCountryLabel
            ? hoveredCountryLabel
            : isHi
              ? 'Survey of India पूर्ण मानचित्र (कश्मीर व लद्दाख सहित) · Natural Earth 110m सदिश एटलस'
              : 'Natural Earth 110m Vector Atlas (with complete India J&K & Ladakh boundary)'}
        </span>
      </div>
    </div>
  );
};
