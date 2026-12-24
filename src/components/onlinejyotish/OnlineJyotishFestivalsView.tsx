import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  Filter,
  MapPin,
  Moon,
  Printer,
  Sparkles,
  Sun,
} from 'lucide-react';
import { computeAnnualHinduCalendar, type HinduCalendarEvent } from '../../astro/panchangExtra';
import { getRollingAstroYearContext } from '../../astro/autoYearRollover';
import { formatDateDmy } from '../../astro/time';
import { useLanguage } from '../../i18n/LanguageContext';

interface OnlineJyotishFestivalsViewProps {
  onNavigate: (view: string, sub?: string) => void;
}

export const OnlineJyotishFestivalsView: React.FC<OnlineJyotishFestivalsViewProps> = ({
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const yearCtx = useMemo(() => getRollingAstroYearContext(new Date()), []);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'ekadashi' | 'pradosham' | 'sankashti' | 'purnima' | 'amavasya' | 'shivratri' | 'navratri' | 'major'>('all');
  const [selectedYear, setSelectedYear] = useState<number>(() => yearCtx.featuredYear);
  const [regionCode, setRegionCode] = useState<'IN' | 'US' | 'UK' | 'AU' | 'CA'>('IN');

  const REGION_LOCATIONS: Record<
    'IN' | 'US' | 'UK' | 'AU' | 'CA',
    { offsetMinutes: number; latitude: number; longitude: number; cityLabelEn: string; cityLabelHi: string; tzLabel: string }
  > = {
    IN: { offsetMinutes: 330, latitude: 28.6139, longitude: 77.209, cityLabelEn: 'New Delhi', cityLabelHi: 'नई दिल्ली', tzLabel: 'IST UTC+5:30' },
    US: { offsetMinutes: -300, latitude: 40.7128, longitude: -74.006, cityLabelEn: 'New York', cityLabelHi: 'न्यूयॉर्क', tzLabel: 'Fixed EST UTC-5:00' },
    UK: { offsetMinutes: 0, latitude: 51.5072, longitude: -0.1276, cityLabelEn: 'London', cityLabelHi: 'लंदन', tzLabel: 'Fixed GMT UTC+0:00' },
    AU: { offsetMinutes: 600, latitude: -33.8688, longitude: 151.2093, cityLabelEn: 'Sydney', cityLabelHi: 'सिडनी', tzLabel: 'Fixed AEST UTC+10:00' },
    CA: { offsetMinutes: -300, latitude: 43.6532, longitude: -79.3832, cityLabelEn: 'Toronto', cityLabelHi: 'टोरंटो', tzLabel: 'Fixed EST UTC-5:00' },
  };

  const annualEvents = useMemo(() => {
    const loc = REGION_LOCATIONS[regionCode];
    return computeAnnualHinduCalendar(selectedYear, 'lahiri', loc.offsetMinutes, loc.latitude, loc.longitude);
  }, [selectedYear, regionCode]);

  const filteredFestivals = useMemo(() => {
    return annualEvents.filter((f) => {
      if (selectedFilter === 'all') return true;
      if (selectedFilter === 'ekadashi') {
        return f.category === 'ekadashi' || f.nameEn.toLowerCase().includes('ekadashi') || f.nameHi.includes('एकादशी');
      }
      if (selectedFilter === 'pradosham') {
        return f.nameEn.toLowerCase().includes('pradosh') || f.nameHi.includes('प्रदोष');
      }
      if (selectedFilter === 'sankashti') {
        return f.category === 'sankashti' || f.nameEn.toLowerCase().includes('chaturthi') || f.nameHi.includes('चतुर्थी');
      }
      if (selectedFilter === 'purnima') {
        return f.nameEn.toLowerCase().includes('purnima') || f.nameHi.includes('पूर्णिमा');
      }
      if (selectedFilter === 'amavasya') {
        return f.nameEn.toLowerCase().includes('amavasya') || f.nameHi.includes('अमावस्या');
      }
      if (selectedFilter === 'shivratri') {
        return f.nameEn.toLowerCase().includes('shivratri') || f.nameHi.includes('शिवरात्रि');
      }
      if (selectedFilter === 'navratri') {
        return f.nameEn.toLowerCase().includes('navaratri') || f.nameEn.toLowerCase().includes('navratri') || f.nameEn.toLowerCase().includes('durga') || f.nameHi.includes('नवरात्रि') || f.nameHi.includes('दुर्गा');
      }
      if (selectedFilter === 'major') {
        return f.category === 'festival' || f.category === 'sankranti';
      }
      return true;
    });
  }, [annualEvents, selectedFilter]);

  return (
    <div className="oj-page-container">
      {/* Breadcrumb */}
      <nav className="oj-breadcrumbs" aria-label="Breadcrumb">
        <a href="#home" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>
          {isHi ? 'होम' : 'Home'}
        </a>
        <span className="oj-bc-sep">/</span>
        <span>{isHi ? 'पंचांग एवं पर्व' : 'Puja & Festivals'}</span>
        <span className="oj-bc-sep">/</span>
        <span className="oj-bc-current">{isHi ? 'हिंदू पर्व एवं व्रत कैलेंडर (Festivals)' : 'Hindu Festival Calendar'}</span>
      </nav>

      {/* Header Banner */}
      <div className="oj-page-header-card">
        <div className="oj-header-badge">
          {isHi ? 'दृक सिद्धांत आधारित हिंदू पर्व एवं व्रत · 100% निःशुल्क' : 'Drik Siddhanta Hindu Festivals & Vrats · 100% Free'}
        </div>
        <h1 className="oj-page-title">
          {isHi ? `हिंदू पर्व, व्रत एवं उत्सव कैलेंडर (${selectedYear})` : `Hindu Festival & Vrat Calendar (${selectedYear})`}
        </h1>
        <p className="oj-page-subtitle">
          {isHi
            ? 'एकादशी, प्रदोष व्रत, संकष्टी चतुर्थी, पूर्णिमा, अमावस्या, नवरात्रि, शिवरात्रि, दीपावली एवं संक्रांति की प्रामाणिक तिथियां।'
            : 'Authentic dates and tithis for Ekadashi, Pradosham, Sankashti Chaturthi, Purnima, Amavasya, Navaratri, and Sankranti.'}
        </p>

        {/* Filter Pills */}
        <div className="oj-panchang-control-bar">
          <div className="oj-btn-group">
            {[yearCtx.currentYear, yearCtx.nextYear, yearCtx.nextYear + 1].map((yr) => (
              <button
                key={yr}
                type="button"
                className={`oj-action-btn ${selectedYear === yr ? 'primary' : 'secondary'}`}
                onClick={() => setSelectedYear(yr)}
              >
                {yr}
              </button>
            ))}
          </div>

          <div className="oj-filter-pill-bar">
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('all')}
            >
              {isHi ? 'समस्त पर्व' : 'All Festivals'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'ekadashi' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('ekadashi')}
            >
              {isHi ? 'एकादशी व्रत' : 'Ekadashi Dates'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'pradosham' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('pradosham')}
            >
              {isHi ? 'प्रदोष व्रत' : 'Pradosham'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'sankashti' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('sankashti')}
            >
              {isHi ? 'संकष्टी चतुर्थी' : 'Sankashti'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'purnima' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('purnima')}
            >
              {isHi ? 'पूर्णिमा व्रत' : 'Purnima'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'amavasya' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('amavasya')}
            >
              {isHi ? 'अमावस्या' : 'Amavasya'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'shivratri' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('shivratri')}
            >
              {isHi ? 'मासिक शिवरात्रि' : 'Shivratri'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'navratri' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('navratri')}
            >
              {isHi ? 'नवरात्रि / दुर्गा पूजा' : 'Navratri / Durga Puja'}
            </button>
            <button
              type="button"
              className={`oj-varga-btn ${selectedFilter === 'major' ? 'is-active' : ''}`}
              onClick={() => setSelectedFilter('major')}
            >
              {isHi ? 'प्रमुख त्योहार / संक्रांति' : 'Diwali & Major'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap', fontSize: 12 }}>
            <strong>{isHi ? 'कैलेंडर क्षेत्र (Calendar Region):' : 'Calendar Region:'}</strong>
            {([
              ['IN', 'India (New Delhi · IST)'],
              ['US', 'US (New York · Fixed EST)'],
              ['UK', 'UK (London · Fixed GMT)'],
              ['AU', 'Australia (Sydney · Fixed AEST)'],
              ['CA', 'Canada (Toronto · Fixed EST)'],
            ] as const).map(([code, label]) => (
              <button
                key={code}
                type="button"
                className={`oj-varga-btn ${regionCode === code ? 'is-active' : ''}`}
                onClick={() => setRegionCode(code)}
              >
                {label}
              </button>
            ))}
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '11.5px', color: 'var(--text-muted, #64748b)' }}>
            {isHi
              ? `नोट: यह तालिका प्रतिनिधि शहर (${REGION_LOCATIONS[regionCode].cityLabelHi}, ${REGION_LOCATIONS[regionCode].tzLabel}) के निश्चित मानक समय पर आधारित है — डेलाइट सेविंग (DST) या देश के अन्य शहरों के लिए स्थानीय समायोजन लागू नहीं है।`
              : `Note: Dates and moonrise/tithi timings are calculated for a single representative city (${REGION_LOCATIONS[regionCode].cityLabelEn}, ${REGION_LOCATIONS[regionCode].tzLabel}) using a fixed standard-time offset (not DST-adjusted and not city-specific across other timezones).`}
          </p>
        </div>
      </div>

      {/* Festivals Table */}
      <div className="oj-card">
        <div className="oj-card-header">
          <h2>{isHi ? `पर्व एवं व्रत तालिका (${filteredFestivals.length} पर्व)` : `Festivals & Vrat Schedule (${filteredFestivals.length} Events)`}</h2>
        </div>
        <div className="oj-table-wrapper">
          <table className="oj-table">
            <thead>
              <tr>
                <th>{isHi ? 'दिनांक (DD-MM-YYYY)' : 'Date (DD-MM-YYYY)'}</th>
                <th>{isHi ? 'वार' : 'Day'}</th>
                <th>{isHi ? 'पर्व / व्रत का नाम' : 'Festival / Vrat'}</th>
                <th>{isHi ? 'श्रेणी' : 'Category'}</th>
                <th>{isHi ? 'तिथि विवरण' : 'Tithi Details'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredFestivals.map((f: HinduCalendarEvent, i: number) => {
                const d = new Date(f.date + 'T12:00:00Z');
                const dayOfWeek = d.toLocaleDateString(isHi ? 'hi-IN' : 'en-US', { weekday: 'short' });
                const isMajor = f.category === 'festival' || f.category === 'sankranti';
                return (
                  <tr key={i} className={isMajor ? 'oj-row-highlight' : ''}>
                    <td><strong>{formatDateDmy(f.date)}</strong></td>
                    <td>{dayOfWeek}</td>
                    <td>
                      <strong style={{ color: isMajor ? 'var(--primary-maroon)' : 'var(--accent)' }}>
                        {isHi ? f.nameHi : f.nameEn}
                      </strong>
                      {isMajor && <span className="oj-major-tag">{isHi ? 'प्रमुख' : 'Major'}</span>}
                    </td>
                    <td>
                      <span className="oj-badge-popular">
                        {f.category.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td>{isHi ? f.tithiNoteHi : f.tithiNoteEn}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
