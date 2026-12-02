import React from 'react';
import {
  MEDINI_CONTINENTS,
  MEDINI_COUNTRIES,
  projectLonLatToSvg,
} from '../geography/globalGeographyCatalog';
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
 * Clean interactive SVG world map grounded strictly in equirectangular coordinates
 * (lon -180..+180 -> x 0..1000, lat +90..-90 -> y 0..500).
 */
export const MediniWorldMap: React.FC<MediniWorldMapProps> = ({
  selectedContinent,
  selectedCountryId,
  regionsForCountry = [],
  onSelectContinent,
  onSelectCountry,
  isHi = false,
}) => {
  const visibleCountries: MediniCountry[] =
    selectedContinent === 'all'
      ? MEDINI_COUNTRIES
      : MEDINI_COUNTRIES.filter((c) => c.continent === selectedContinent);

  return (
    <div className="av-medini-map-card">
      <div className="av-medini-map-toolbar">
        <span className="av-medini-map-title">
          {isHi ? 'इंटरएक्टिव विश्व व क्षेत्रीय चयन मानचित्र' : 'Interactive World & Regional Selection Map'}
        </span>
        {onSelectContinent && (
          <div className="av-medini-continent-pills">
            <button
              type="button"
              className={`av-medini-pill ${selectedContinent === 'all' ? 'is-active' : ''}`}
              onClick={() => onSelectContinent('all')}
            >
              {isHi ? 'विश्व (All)' : 'World'}
            </button>
            {MEDINI_CONTINENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`av-medini-pill ${selectedContinent === c.id ? 'is-active' : ''}`}
                onClick={() => onSelectContinent(c.id)}
              >
                {isHi ? c.nameHi : c.nameEn}
              </button>
            ))}
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 1000 500"
        className="av-medini-world-svg"
        role="img"
        aria-label="Interactive Global Country Selector Map"
      >
        <defs>
          <linearGradient id="mediniOceanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f293a" />
            <stop offset="100%" stopColor="#091b27" />
          </linearGradient>
        </defs>

        {/* Ocean Background */}
        <rect x="0" y="0" width="1000" height="500" rx="10" fill="url(#mediniOceanGrad)" />

        {/* Graticule Lat/Lon Grid */}
        {[-60, -30, 0, 30, 60].map((lat) => {
          const { y } = projectLonLatToSvg(lat, 0);
          return (
            <line
              key={`lat-${lat}`}
              x1="0"
              y1={y}
              x2="1000"
              y2={y}
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth={lat === 0 ? 1.2 : 0.7}
              strokeDasharray={lat === 0 ? '4 3' : undefined}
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
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth={lon === 0 ? 1.2 : 0.7}
            />
          );
        })}

        {/* Simplified Continental Landmass Silhouettes (Cartographic Visual Reference) */}
        <g fill="rgba(20, 83, 75, 0.55)" stroke="rgba(94, 234, 212, 0.3)" strokeWidth="1">
          {/* North America */}
          <path d="M80,75 L250,55 L340,95 L295,180 L235,210 L185,205 L145,160 Z" />
          {/* South America */}
          <path d="M270,245 L350,260 L385,320 L345,425 L310,450 L290,370 L255,305 Z" />
          {/* Europe */}
          <path d="M460,72 L575,65 L595,125 L545,148 L480,145 L465,112 Z" />
          {/* Africa */}
          <path d="M465,165 L560,162 L610,220 L585,335 L540,385 L505,325 L455,240 Z" />
          {/* Asia + India Peninsula */}
          <path d="M580,68 L845,75 L915,130 L875,205 L810,235 L745,220 L718,248 L692,208 L630,195 L585,155 Z" />
          {/* Indonesia / Maritime SE Asia */}
          <path d="M775,255 L865,258 L885,280 L795,282 Z" />
          {/* Australia */}
          <path d="M805,310 L905,315 L922,380 L875,405 L805,378 Z" />
        </g>

        {/* Sub-national Regional Pins for Active Country */}
        {regionsForCountry.map((reg) => {
          const { x, y } = projectLonLatToSvg(reg.latitude, reg.longitude);
          return (
            <circle
              key={reg.regionId}
              cx={x}
              cy={y}
              r={3.2}
              fill="#fbbf24"
              opacity={0.78}
            >
              <title>{isHi ? reg.nameHi : reg.nameEn}</title>
            </circle>
          );
        })}

        {/* Country Interactive Markers */}
        {visibleCountries.map((c) => {
          const isSelected = c.countryId === selectedCountryId;
          return (
            <g
              key={c.countryId}
              className="av-medini-country-pin"
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectCountry(c.countryId)}
            >
              {isSelected && (
                <circle
                  cx={c.svgX}
                  cy={c.svgY}
                  r={13}
                  fill="rgba(45, 212, 191, 0.25)"
                  stroke="#2dd4bf"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx={c.svgX}
                cy={c.svgY}
                r={isSelected ? 6.5 : 4.5}
                fill={isSelected ? '#2dd4bf' : '#e2e8f0'}
                stroke="#042f2e"
                strokeWidth="1.2"
              />
              <text
                x={c.svgX}
                y={c.svgY - 9}
                textAnchor="middle"
                fontSize={isSelected ? '11' : '9.5'}
                fontWeight={isSelected ? '800' : '600'}
                fill={isSelected ? '#99f6e4' : '#cbd5e1'}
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
    </div>
  );
};
