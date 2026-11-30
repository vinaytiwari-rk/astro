import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, ChartNoAxesCombined, Info, Layers3 } from 'lucide-react';
import { DIVISIONAL_META } from '../../astro/constants';
import type { ChartData, ChartStyle, DivisionalChartId } from '../../astro/types';
import { VedicChartSvg, type ChartBadgeItem } from '../../components/VedicChartSvg';
import { ArrowRight } from 'lucide-react';

interface MobileKundaliScreenProps {
  chart: ChartData;
  chartStyle: ChartStyle;
  onChangeChartStyle: (style: ChartStyle) => void;
  onNavigate: (view: string, sub?: string) => void;
}

const VARGA_IDS: DivisionalChartId[] = [
  'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10',
  'D11', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
];

const FEATURED_VARGAS: DivisionalChartId[] = ['D1', 'D9', 'D10'];

export const MobileKundaliScreen: React.FC<MobileKundaliScreenProps> = ({
  chart,
  chartStyle,
  onChangeChartStyle,
  onNavigate,
}) => {
  const [selectedVarga, setSelectedVarga] = useState<DivisionalChartId>('D1');
  const selectedChart = chart.divisionalCharts[selectedVarga];
  const selectedMeta = DIVISIONAL_META.find((item) => item.id === selectedVarga);

  const chartItems: ChartBadgeItem[] = useMemo(() => selectedChart.placements.map((placement) => ({
    id: placement.id,
    label: placement.shortLabel,
    signIndex: placement.signIndex,
    houseNumber: placement.houseFromVargaLagna,
    isLagna: placement.id === 'Asc',
    isRetrograde: placement.isRetrograde,
    isCombust: placement.isCombust,
    dignity: placement.dignity,
    tooltip: `${placement.shortLabel}: ${placement.signName} ${placement.dms}`,
  })), [selectedChart]);

  const planetRows = selectedChart.placements.filter((placement) => placement.id !== 'Asc');

  return (
    <main className="av-mobile-kundali" aria-label="जन्म कुंडली">
      <header className="av-mobile-kundali-heading">
        <div>
          <span className="av-mobile-eyebrow"><Layers3 size={13} /> वैदिक ज्योतिष चार्ट</span>
          <h1>जन्म कुंडली</h1>
          <p>{chart.input.name} · {chart.ascendant.signName} लग्न</p>
        </div>
        <div className="av-mobile-kundali-style">
          <label htmlFor="av-mobile-chart-style">चार्ट शैली</label>
          <select
            id="av-mobile-chart-style"
            value={chartStyle}
            onChange={(event) => onChangeChartStyle(event.target.value as ChartStyle)}
          >
            <option value="north">उत्तर भारतीय</option>
            <option value="south">दक्षिण भारतीय</option>
            <option value="east">पूर्वी भारतीय</option>
          </select>
        </div>
      </header>

      <section className="av-mobile-varga-selector" aria-label="वर्ग कुंडली चुनें">
        <div className="av-mobile-varga-featured">
          {FEATURED_VARGAS.map((id) => (
            <button
              key={id}
              type="button"
              className={selectedVarga === id ? 'is-active' : ''}
              onClick={() => setSelectedVarga(id)}
            >
              {id}
              <span>{DIVISIONAL_META.find((item) => item.id === id)?.name ?? id}</span>
            </button>
          ))}
        </div>
        <label htmlFor="av-mobile-varga-select">अन्य वर्ग कुंडली</label>
        <select
          id="av-mobile-varga-select"
          value={selectedVarga}
          onChange={(event) => setSelectedVarga(event.target.value as DivisionalChartId)}
        >
          {VARGA_IDS.map((id) => {
            const meta = DIVISIONAL_META.find((item) => item.id === id);
            return <option key={id} value={id}>{id} — {meta?.name ?? id}</option>;
          })}
        </select>
      </section>

      <section className="av-mobile-kundali-chart-card">
        <div className="av-mobile-kundali-chart-title">
          <div>
            <span>{selectedVarga} · {selectedChart.sanskritName}</span>
            <h2>{selectedChart.name}</h2>
          </div>
          <span className="av-mobile-chart-style-tag">{chartStyle === 'north' ? 'North' : chartStyle === 'south' ? 'South' : 'East'}</span>
        </div>
        <div className="av-mobile-kundali-svg">
          <VedicChartSvg
            title={`${selectedVarga} — ${selectedChart.name}`}
            subtitle={selectedChart.signification}
            style={chartStyle}
            lagnaSignIndex={selectedChart.lagnaSignIndex}
            items={chartItems}
            centerLabel={selectedVarga}
            showDownload
          />
        </div>
        <div className="av-mobile-kundali-signification">
          <Info size={15} />
          <span>{selectedMeta?.signification ?? selectedChart.signification}</span>
        </div>
      </section>

      <button type="button" className="av-mobile-planetary-cta" onClick={() => onNavigate('planetary-details')}>
        <span><strong>ग्रहों की विस्तृत स्थिति</strong><small>राशि, भाव, नक्षत्र, अंश और दृष्टियाँ</small></span>
        <ArrowRight size={18} />
      </button>

      <section className="av-mobile-planet-table-card">
        <div className="av-mobile-planet-table-heading">
          <div><span className="av-mobile-eyebrow">ग्रहों का विवरण</span><h2>{selectedVarga} ग्रह स्थिति</h2></div>
          <ArrowLeftRight size={18} />
        </div>
        <div className="av-mobile-planet-table-scroll">
          <table>
            <thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>भाव</th><th>स्थिति</th></tr></thead>
            <tbody>
              {planetRows.map((planet) => (
                <tr key={planet.id}>
                  <td><strong>{planet.shortLabel}</strong></td>
                  <td>{planet.signName}</td>
                  <td>{planet.dms}</td>
                  <td>{planet.houseFromVargaLagna}</td>
                  <td>
                    <span className={`av-mobile-planet-status ${planet.isRetrograde ? 'retro' : ''}`}>
                      {planet.isRetrograde ? 'वक्री' : 'मार्गी'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
