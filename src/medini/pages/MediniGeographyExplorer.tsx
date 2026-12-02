import React, { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import {
  MEDINI_CONTINENTS,
  MEDINI_COUNTRIES,
  MEDINI_REGIONS,
  searchGlobalCitiesForMedini,
} from '../geography/globalGeographyCatalog';
import type { ContinentId, MediniRegionType } from '../types';

interface MediniGeographyExplorerProps {
  selectedCountryId: string;
  onSelectCountry: (countryId: string) => void;
  isHi: boolean;
}

const REGION_TYPES: Array<{ id: MediniRegionType | 'all'; labelEn: string; labelHi: string }> = [
  { id: 'all', labelEn: 'All Levels', labelHi: 'सभी स्तर' },
  { id: 'continent', labelEn: 'Continents', labelHi: 'महाद्वीप' },
  { id: 'state', labelEn: 'States / Provinces', labelHi: 'राज्य / प्रांत' },
  { id: 'district', labelEn: 'Districts / Counties', labelHi: 'जिले' },
  { id: 'agricultural_region', labelEn: 'Agricultural Belts', labelHi: 'कृषि क्षेत्र' },
  { id: 'coastal_region', labelEn: 'Coastal Zones', labelHi: 'तटीय क्षेत्र' },
  { id: 'border_region', labelEn: 'Border Regions', labelHi: 'सीमा क्षेत्र' },
];

export const MediniGeographyExplorer: React.FC<MediniGeographyExplorerProps> = ({
  selectedCountryId,
  onSelectCountry,
  isHi,
}) => {
  const [continentFilter, setContinentFilter] = useState<ContinentId | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<MediniRegionType | 'all'>('all');
  const [countryFilter, setCountryFilter] = useState<string>(selectedCountryId || 'ALL');
  const [cityQuery, setCityQuery] = useState('');

  const filteredRegions = useMemo(() => {
    return MEDINI_REGIONS.filter((r) => {
      if (typeFilter !== 'all' && r.regionType !== typeFilter) return false;
      if (countryFilter !== 'ALL' && r.countryId !== countryFilter && r.regionType !== 'continent' && r.regionType !== 'world') {
        return false;
      }
      if (continentFilter !== 'all') {
        if (r.regionId === `cont_${continentFilter}`) return true;
        const parentCountry = MEDINI_COUNTRIES.find((c) => c.countryId === r.countryId);
        if (!parentCountry || parentCountry.continent !== continentFilter) return false;
      }
      return true;
    });
  }, [continentFilter, typeFilter, countryFilter]);

  const atlasCityResults = useMemo(() => {
    if (cityQuery.trim().length < 2) return [];
    const countryName =
      countryFilter !== 'ALL'
        ? MEDINI_COUNTRIES.find((c) => c.countryId === countryFilter)?.nameEn
        : undefined;
    return searchGlobalCitiesForMedini(cityQuery.trim(), countryName, 16);
  }, [cityQuery, countryFilter]);

  return (
    <div className="av-medini-stack">
      <div className="av-medini-workspace-card">
        <div className="av-medini-workspace-badge">
          <MapPin size={14} />
          <span>{isHi ? 'वैश्विक भूगोल व क्षेत्रीय पदानुक्रम' : 'GLOBAL GEOGRAPHY & ADMINISTRATIVE HIERARCHY'}</span>
        </div>
        <h1 className="av-medini-workspace-title">
          {isHi ? 'क्षेत्रीय विश्लेषण (विश्व · महाद्वीप · देश · राज्य · जिला · कृषि/तटीय/सीमा)' : 'Regional Analysis (World → Continent → Country → State → District → City)'}
        </h1>

        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <select
            aria-label="Continent Filter"
            className="av-medini-input"
            value={continentFilter}
            onChange={(e) => setContinentFilter(e.target.value as ContinentId | 'all')}
          >
            <option value="all">{isHi ? 'सभी महाद्वीप' : 'All Continents'}</option>
            {MEDINI_CONTINENTS.map((c) => (
              <option key={c.id} value={c.id}>{isHi ? c.nameHi : c.nameEn}</option>
            ))}
          </select>

          <select
            aria-label="Country Filter"
            className="av-medini-input"
            value={countryFilter}
            onChange={(e) => {
              setCountryFilter(e.target.value);
              if (e.target.value !== 'ALL') onSelectCountry(e.target.value);
            }}
          >
            <option value="ALL">{isHi ? 'सभी देश (विश्व स्तर)' : 'All Countries (Global)'}</option>
            {MEDINI_COUNTRIES.map((c) => (
              <option key={c.countryId} value={c.countryId}>{isHi ? c.nameHi : c.nameEn}</option>
            ))}
          </select>

          <select
            aria-label="Region Type Filter"
            className="av-medini-input"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as MediniRegionType | 'all')}
          >
            {REGION_TYPES.map((rt) => (
              <option key={rt.id} value={rt.id}>{isHi ? rt.labelHi : rt.labelEn}</option>
            ))}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '220px' }}>
            <Search size={14} />
            <input
              type="text"
              className="av-medini-input"
              style={{ flex: 1 }}
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder={isHi ? 'विश्व का कोई भी शहर या जिला खोजें (जैसे Tokyo, Lucknow)...' : 'Search any global city or district (e.g. Tokyo, Varanasi, Chicago)...'}
            />
          </div>
        </div>

        {/* Live Atlas Results */}
        {atlasCityResults.length > 0 && (
          <div>
            <strong style={{ display: 'block', marginBottom: '6px', fontSize: '12.5px' }}>
              {isHi ? `वैश्विक एटलस मिलान (${atlasCityResults.length})` : `Global Atlas City / District Matches (${atlasCityResults.length})`}
            </strong>
            <div className="av-medini-status-grid">
              {atlasCityResults.map((node) => (
                <div key={node.regionId} className="av-medini-info-box">
                  <strong>{node.nameEn}</strong>
                  <p>
                    Lat {node.latitude.toFixed(3)}°, Lon {node.longitude.toFixed(3)}° · {node.timezone} · {node.sourceName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Structured Regions Grid */}
        <div className="av-medini-status-grid">
          {filteredRegions.map((reg) => (
            <div key={reg.regionId} className="av-medini-info-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                <strong>{isHi ? reg.nameHi : reg.nameEn}</strong>
                <span className="av-medini-pill is-static">{reg.regionType}</span>
              </div>
              <p>
                ID: <code>{reg.regionId}</code> · {reg.latitude.toFixed(2)}°, {reg.longitude.toFixed(2)}° · {reg.timezone}
              </p>
              <p>{isHi ? 'स्रोत:' : 'Source:'} {reg.sourceName}{reg.validFrom ? ` · Valid since ${reg.validFrom}` : ''}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
