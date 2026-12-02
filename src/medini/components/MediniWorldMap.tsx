import React, { useMemo, useState } from 'react';
import { Focus, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MEDINI_CONTINENTS,
  MEDINI_COUNTRIES,
  projectLonLatToSvg,
} from '../geography/globalGeographyCatalog';
import {
  CONTINENT_VIEWBOXES,
  getWorldAtlasCountryShapes,
} from '../geography/worldAtlasGeometry';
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
 * Interactive Natural Earth 110m SVG Vector World Atlas grounded strictly in equirectangular
 * coordinates (lon -180..+180 -> x 0..1000, lat +90..-90 -> y 0..500).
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

  const countryShapes = useMemo(() => getWorldAtlasCountryShapes(), []);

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

  const activeViewBox = useMemo(() => {
    if (focusCountryMode && selectedCountryMeta) {
      const boxW = Math.max(150, 340 / zoomScale);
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
  }, [focusCountryMode, selectedCountryMeta, selectedContinent, zoomScale]);

  const pinScale = activeViewBox.w / 1000;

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
              className={`av-medini-pill ${selectedContinent === 'all' && !focusCountryMode ? 'is-active' : ''}`}
              onClick={() => {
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
                className={`av-medini-pill ${selectedContinent === c.id ? 'is-active' : ''}`}
                onClick={() => {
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
            onClick={() => setZoomScale((z) => Math.min(4, Number((z + 0.6).toFixed(1))))}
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

      <svg
        viewBox={`${activeViewBox.x.toFixed(1)} ${activeViewBox.y.toFixed(1)} ${activeViewBox.w.toFixed(1)} ${activeViewBox.h.toFixed(1)}`}
        className="av-medini-world-svg"
        role="img"
        aria-label="Interactive Natural Earth Global Country Selector Map"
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

        {/* Natural Earth 177 Country Borders */}
        <g clipPath="url(#mediniGlobeClip)">
          {countryShapes.map((shape) => {
            const isSelected = shape.countryId === selectedCountryId;
            const isCatalogCountry = shape.countryId !== null;
            const fill = isSelected
              ? 'rgba(20, 184, 166, 0.62)'
              : isCatalogCountry
                ? 'rgba(15, 118, 110, 0.42)'
                : 'rgba(30, 58, 68, 0.68)';
            const stroke = isSelected
              ? '#5eead4'
              : isCatalogCountry
                ? 'rgba(94, 234, 212, 0.5)'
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
                    onSelectCountry(shape.countryId);
                  }
                }}
              >
                <title>
                  {isCatalogCountry
                    ? `${shape.name} (${shape.countryId}) — Click to select`
                    : shape.name}
                </title>
              </path>
            );
          })}
        </g>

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
              onClick={() => onSelectCountry(c.countryId)}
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
          <strong>{isHi ? 'सक्रिय देश:' : 'Active Selection:'}</strong>{' '}
          {isHi ? selectedCountryMeta.nameHi : selectedCountryMeta.nameEn} ({selectedCountryMeta.capitalCity},{' '}
          {selectedCountryMeta.latitude.toFixed(2)}°, {selectedCountryMeta.longitude.toFixed(2)}° ·{' '}
          {selectedCountryMeta.primaryTimezone})
        </span>
        <span>
          {hoveredCountryLabel
            ? hoveredCountryLabel
            : isHi
              ? 'Natural Earth 110m सदिश मानचित्र · किसी भी हाइलाइट किए गए देश पर क्लिक करें'
              : 'Natural Earth 110m Vector Atlas · Click any highlighted nation polygon or beacon'}
        </span>
      </div>
    </div>
  );
};
