import React, { useMemo, useState } from 'react';
import { Printer, X } from 'lucide-react';
import {
  computeAvakahadaChakra,
  computeBhavaChalitPlacements,
  computeGhatakChakra,
} from '../astro/avakahadaChalit';
import { SIGNS } from '../astro/constants';
import { computeFullLalKitabReport } from '../astro/lalKitabExtended';
import { generatePredictionReport } from '../astro/predictions/engine';
import { buildSpecializedAstrologySuite } from '../astro/predictions/specialized';
import { computeGemstoneAndRudraksha } from '../astro/rashifalBabyRudraksha';
import { computeShadPhalaHouses } from '../astro/shadPhalaEngine';
import { computeVarshaphala12MonthlyCharts } from '../astro/workstationUtils';
import { formatDateDmy, formatDateTimeDmyAmPm, formatLocalDateTimeFromUtc } from '../astro/time';
import type { ChartData, ChartStyle } from '../astro/types';
import {
  localizePredictionReportHi,
  localizeSpecializedSuiteHi,
  trBadge,
} from '../i18n/hindiPredictions';
import {
  trPlanet,
  trPlanetShort,
  trSign,
  trTerm,
  UI_TEXT,
  type AppLanguage,
} from '../i18n/translations';
import { ParamayusLockBanner } from './ParamayusLockBanner';
import { ParasharaBookletFolios } from './ParasharaBookletFolios';
import { VedicChartSvg } from './VedicChartSvg';
import { PatrikaBookFullPrintEdition } from './predictions/PatrikaBookContent';
import { loadAstrologerBrand, saveAstrologerBrand } from '../utils/dailyAlertsAndCache';
import { triggerAppPrint } from '../utils/printHelper';

interface KundaliBookletModalProps {
  open: boolean;
  onClose: () => void;
  chart: ChartData;
  chartStyle: ChartStyle;
  language: AppLanguage;
}

export const KundaliBookletModal: React.FC<KundaliBookletModalProps> = ({
  open,
  onClose,
  chart,
  chartStyle,
  language,
}) => {
  const [printSections, setPrintSections] = useState({
    coverBasics: true,
    coreCharts: true,
    strengthsDasha: true,
    shadPhala: true,
    monthlyVarsha: true,
    yogasDoshas: true,
    lifeBranches: true,
    remediesVarsha: true,
    patrikaEdition: true,
    vargaFolios: true,
  });

  const [astrologerFooter, setAstrologerFooter] = useState<string>(() => {
    try {
      return localStorage.getItem('av_astrologer_footer_v1') || '';
    } catch {
      return '';
    }
  });

  const [studioBrand, setStudioBrand] = useState(() => loadAstrologerBrand());

  const handleUpdateBrand = (field: 'studioName' | 'tagline', val: string) => {
    setStudioBrand((prev) => {
      const next = { ...prev, [field]: val };
      saveAstrologerBrand(next);
      return next;
    });
  };

  const handleSaveFooter = (val: string) => {
    setAstrologerFooter(val);
    try {
      localStorage.setItem('av_astrologer_footer_v1', val);
    } catch {
      // ignore
    }
  };

  const bundle = useMemo(() => {
    if (!open) return null;
    const rawReport = generatePredictionReport(chart);
    const report =
      language === 'hi' ? localizePredictionReportHi(rawReport, chart) : rawReport;
    const rawSpec = buildSpecializedAstrologySuite(chart);
    const spec =
      language === 'hi' ? localizeSpecializedSuiteHi(rawSpec, chart) : rawSpec;
    const moon = chart.planets.find((p) => p.id === 'Moon')!;
    const avakahada = computeAvakahadaChakra(chart);
    const ghatak = computeGhatakChakra(moon.signIndex);
    const chalit = computeBhavaChalitPlacements(chart);
    const lkFull = computeFullLalKitabReport(chart, new Date().getFullYear());
    const gemReport = computeGemstoneAndRudraksha(chart);
    const shadPhala = computeShadPhalaHouses(chart);
    const monthlyVarsha = computeVarshaphala12MonthlyCharts(chart, new Date().getFullYear());
    return {
      report,
      spec,
      avakahada,
      ghatak,
      chalit,
      lkFull,
      gemReport,
      shadPhala,
      monthlyVarsha,
      moon,
    };
  }, [open, chart, language]);

  if (!open || !bundle) return null;

  const { report, spec, avakahada, ghatak, chalit, lkFull, gemReport, shadPhala, monthlyVarsha, moon } = bundle;
  const t = UI_TEXT[language];
  const isHi = language === 'hi';

  // Reader-first wording: explain the traditional indication without presenting
  // an internal synthesis score as a real-world probability.
  const plainVerdict = (verdict: string) => {
    if (isHi) {
      switch (verdict) {
        case 'Highly Auspicious':
          return 'इस क्षेत्र में सहयोगी संकेत मजबूत हैं। अवसर मिलें तो तैयारी और सही निर्णय से उनका लाभ उठाएँ।';
        case 'Favorable':
          return 'इस क्षेत्र में अनुकूल संकेत हैं, लेकिन परिणाम प्रयास, परिस्थिति और निर्णयों पर भी निर्भर करेंगे।';
        case 'Balanced / Mixed':
          return 'इस क्षेत्र में अच्छे और चुनौतीपूर्ण—दोनों तरह के संकेत हैं। जल्दबाजी के बजाय संतुलित योजना रखें।';
        default:
          return 'इस क्षेत्र में अधिक धैर्य और व्यावहारिक तैयारी की जरूरत दिखती है। इसे निश्चित असफलता न समझें।';
      }
    }
    switch (verdict) {
      case 'Highly Auspicious':
        return 'The chart shows comparatively supportive indications here. Prepare well and make use of opportunities when they arise.';
      case 'Favorable':
        return 'There are favorable indications, though outcomes also depend on effort, circumstances, and decisions.';
      case 'Balanced / Mixed':
        return 'Both supportive and challenging indications appear. Avoid rushing and use a balanced plan.';
      default:
        return 'This area may require more patience and practical preparation. This does not mean certain failure.';
    }
  };

  const plainDashaNote = () => {
    const f = report.dashaForecast.favorability;
    if (isHi) {
      if (f === 'Very Favorable' || f === 'Supportive') return 'इस समय को आगे बढ़ने, अवसर पहचानने और योजनाबद्ध प्रयास करने के लिए उपयोग करें।';
      if (f === 'Challenging') return 'इस समय बड़े फैसलों में जल्दबाजी न करें; दस्तावेज, समय-सीमा और आर्थिक योजना पर विशेष ध्यान दें।';
      return 'यह मिला-जुला समय हो सकता है। अच्छे अवसरों के साथ कुछ बदलाव या अतिरिक्त जिम्मेदारियाँ भी आ सकती हैं।';
    }
    if (f === 'Very Favorable' || f === 'Supportive') return 'Use this period to pursue opportunities and make steady, well-planned progress.';
    if (f === 'Challenging') return 'Avoid rushed major decisions; pay extra attention to documents, deadlines, and financial planning.';
    return 'This may be a mixed period, bringing opportunities alongside changes or added responsibilities.';
  };

  const handlePrint = () => {
    triggerAppPrint(`${chart.input.name || 'Janam'} - AV Astro Vibe Patrika`);
  };

  const toBadges = (varga: 'D1' | 'D9' | 'D10') =>
    chart.divisionalCharts[varga].placements.map((p) => ({
      id: p.id,
      label: trPlanetShort(p.id, language),
      signIndex: p.signIndex,
      isLagna: p.id === 'Asc',
      isRetrograde: p.isRetrograde,
      dignity: p.dignity,
    }));

  const chalitBadges = chalit.placements.map((cp) => ({
    id: cp.id,
    label: trPlanetShort(cp.id, language),
    signIndex: cp.chalitDisplaySignIndex,
    isLagna: cp.id === 'Asc',
    isRetrograde: cp.isRetrograde,
  }));

  return (
    <div className="modal-backdrop print-booklet-backdrop" onClick={onClose}>
      <div className="print-page-frame" />
      <div
        className="modal-card modal-lg booklet-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header no-print">
          <h3>
            {isHi
              ? 'AV Astro Vibe · बृहत् जन्म पत्रिका (कस्टम प्रिंट चयन)'
              : 'AV Astro Vibe · Complete Print Sheet Designer (PDF)'}
          </h3>
          <div className="toolbar-group">
            <button type="button" className="btn btn-primary btn-sm" onClick={handlePrint}>
              <Printer size={14} />
              {t.common.printPdf}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label={t.common.close}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Unified Print Sheet Designer + Modular Report Builder Presets */}
        <div className="no-print av-print-picker">
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', width: '100%', marginBottom: '6px' }}>
            <strong className="av-print-picker-lbl">
              {isHi ? 'रिपोर्ट बिल्डर प्रीसेट:' : 'Report Presets:'}
            </strong>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setPrintSections({
                  coverBasics: true,
                  coreCharts: true,
                  strengthsDasha: true,
                  shadPhala: true,
                  monthlyVarsha: true,
                  yogasDoshas: true,
                  lifeBranches: true,
                  remediesVarsha: true,
                  patrikaEdition: true,
                  vargaFolios: true,
                })
              }
            >
              {isHi ? 'संपूर्ण पत्रिका (All)' : 'Full Brihat Patrika'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setPrintSections({
                  coverBasics: true,
                  coreCharts: true,
                  strengthsDasha: true,
                  shadPhala: false,
                  monthlyVarsha: false,
                  yogasDoshas: false,
                  lifeBranches: false,
                  remediesVarsha: false,
                  patrikaEdition: false,
                  vargaFolios: false,
                })
              }
            >
              {isHi ? 'कुंडली व दशा सार' : 'Charts & Dasha Focus'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setPrintSections({
                  coverBasics: true,
                  coreCharts: true,
                  strengthsDasha: false,
                  shadPhala: false,
                  monthlyVarsha: false,
                  yogasDoshas: true,
                  lifeBranches: true,
                  remediesVarsha: true,
                  patrikaEdition: true,
                  vargaFolios: false,
                })
              }
            >
              {isHi ? 'फलादेश व उपाय विशेष' : 'Predictions & Remedies'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setPrintSections({
                  coverBasics: true,
                  coreCharts: false,
                  strengthsDasha: false,
                  shadPhala: false,
                  monthlyVarsha: false,
                  yogasDoshas: false,
                  lifeBranches: false,
                  remediesVarsha: false,
                  patrikaEdition: false,
                  vargaFolios: false,
                })
              }
            >
              {isHi ? 'न्यूनतम कवर शीट' : 'Cover Only'}
            </button>
          </div>
          <strong className="av-print-picker-lbl">
            {isHi ? 'प्रिंट पृष्ठ चुनें:' : 'Print Sections:'}
          </strong>
          {(
            [
              ['coverBasics', isHi ? 'कवर व पंचांग' : 'Cover & Panchang'],
              ['coreCharts', isHi ? 'D1/D9/D10 चक्र' : 'D1/Chalit/D9/D10'],
              ['strengthsDasha', isHi ? 'षड्बल/SAV/दशा' : 'Shadbala/SAV/Dasha'],
              ['shadPhala', isHi ? 'षड्फल 12-भाव' : 'Shad Phala 12 Houses'],
              ['monthlyVarsha', isHi ? '12-मासिक वर्षफल' : '12-Mo Varsha Charts'],
              ['yogasDoshas', isHi ? 'योग व दोष' : 'Yogas & Doshas'],
              ['lifeBranches', isHi ? 'जीवन स्तंभ' : 'Life Pillars'],
              ['remediesVarsha', isHi ? 'वर्षफल व उपाय' : 'Varsha & Remedies'],
              ['patrikaEdition', isHi ? '360° संपूर्ण पत्रिका' : 'Full Patrika Edition'],
              ['vargaFolios', isHi ? 'षोडशवर्ग फोलियो' : 'Vargas & Synthesis Folio'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="av-print-chk">
              <input
                type="checkbox"
                checked={printSections[key]}
                onChange={() =>
                  setPrintSections((prev) => ({ ...prev, [key]: !prev[key] }))
                }
              />
              <span>{label}</span>
            </label>
          ))}
          <input
            type="text"
            className="av-input-xs"
            style={{ minWidth: '170px' }}
            placeholder={isHi ? 'ब्रांड / स्टूडियो नाम...' : 'Studio / Brand Name...'}
            value={studioBrand.studioName}
            onChange={(e) => handleUpdateBrand('studioName', e.target.value)}
          />
          <input
            type="text"
            className="av-input-xs"
            style={{ minWidth: '170px' }}
            placeholder={isHi ? 'टैगलाइन...' : 'Studio Tagline...'}
            value={studioBrand.tagline}
            onChange={(e) => handleUpdateBrand('tagline', e.target.value)}
          />
          <input
            type="text"
            className="av-input-xs"
            style={{ minWidth: '210px' }}
            placeholder={isHi ? 'ज्योतिषी नाम / संपर्क (फ़ुटर के लिए)...' : 'Prepared by / Astrologer Studio footer...'}
            value={astrologerFooter}
            onChange={(e) => handleSaveFooter(e.target.value)}
          />
        </div>

        <div className="booklet-body">
          {/* PAGE 1: Cover, Birth Particulars, Panchang, Avakahada & Ghatak */}
          {printSections.coverBasics && (
            <>
          <div className="booklet-cover">
            <img src="/logo.png" alt={studioBrand.studioName || 'AV Astro Vibe'} className="booklet-logo" />
            <div className="booklet-letterhead">
              <strong>{studioBrand.studioName || 'AV Astro Vibe'}</strong>
              <span> · {studioBrand.tagline || 'LIVE IN PRESENT'}</span>
              <div className="muted small-text">Prepared with Traditional Vedic, KP, Nadi &amp; Lal Kitab Siddhanta</div>
            </div>
            <div className="booklet-om">ॐ श्री गणेशाय नमः</div>
            <h2>
              {isHi ? 'बृहत् जन्म पत्रिका' : 'Brihat Janam Patrika'} · {chart.input.name}
            </h2>
            <p className="mono">
              {formatDateTimeDmyAmPm(chart.input.date, chart.input.time)} · {chart.input.city} (
              {chart.input.latitude.toFixed(2)}°N, {chart.input.longitude.toFixed(2)}°E)
            </p>
            <p>
              {t.common.lagna}: <strong>{trSign(chart.ascendant.signIndex, language)}</strong> ·{' '}
              {isHi ? 'जन्म राशि' : 'Moon Sign'}:{' '}
              <strong>{trSign(moon.signIndex, language)}</strong> (
              {trTerm(chart.panchang.nakshatra.name, language)}{' '}
              {isHi ? 'च' : 'P'}
              {chart.panchang.nakshatra.pada}) · {t.common.ayanamsa}:{' '}
              <span className="mono">{chart.ayanamsaDms}</span>
            </p>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h3>{isHi ? 'पंचांग एवं सूर्योदय विवरण' : 'Birth Panchang & Muhurta Details'}</h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <tbody>
                  <tr>
                    <td>{isHi ? 'वार (दिन)' : 'Weekday (Vara)'}</td>
                    <td><strong>{trTerm(chart.panchang.vara.name, language)}</strong></td>
                    <td>{isHi ? 'तिथि एवं पक्ष' : 'Tithi & Paksha'}</td>
                    <td>
                      <strong>
                        {trTerm(chart.panchang.tithi.name, language)} (
                        {trTerm(chart.panchang.tithi.paksha, language)})
                      </strong>
                    </td>
                  </tr>
                  <tr>
                    <td>{isHi ? 'योग' : 'Nitya Yoga'}</td>
                    <td><strong>{trTerm(chart.panchang.yoga.name, language)}</strong></td>
                    <td>{isHi ? 'करण' : 'Karana'}</td>
                    <td><strong>{trTerm(chart.panchang.karana.name, language)}</strong></td>
                  </tr>
                  <tr>
                    <td>{isHi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset'}</td>
                    <td className="mono">
                      {chart.panchang.sunriseLocal} / {chart.panchang.sunsetLocal}
                    </td>
                    <td>{isHi ? 'राहुकाल / अभिजीत' : 'Rahu Kalam / Abhijit'}</td>
                    <td className="mono">
                      {chart.panchang.rahuKalam} · {chart.panchang.abhijitMuhurta}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="pred-top-grid">
            <section className="panel">
              <div className="panel-header">
                <h3>{isHi ? 'अवकहड़ा चक्र' : 'Avakahada Chakra'}</h3>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <tbody>
                    <tr>
                      <td>{isHi ? 'पाया (चंद्र आधार)' : 'Paya (Moon Foot)'}</td>
                      <td><strong>{isHi ? avakahada.payaHi : avakahada.payaEn}</strong></td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'वर्ण / वश्य / योनि' : 'Varna / Vashya / Yoni'}</td>
                      <td>
                        <strong>
                          {trTerm(avakahada.varna, language)} / {trTerm(avakahada.vashya, language)} /{' '}
                          {trTerm(avakahada.yoni, language)}
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'गण / नाड़ी / तत्व' : 'Gana / Nadi / Tatva'}</td>
                      <td>
                        <strong>
                          {trTerm(avakahada.gana, language)} / {trTerm(avakahada.nadi, language)} /{' '}
                          {isHi ? avakahada.tatvaHi : avakahada.tatvaEn}
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'नामाक्षर (वर्ण अक्षर)' : 'Name Syllable'}</td>
                      <td>
                        <strong className="tag tag-karaka">
                          {avakahada.nameSyllableHi} ({avakahada.nameSyllableEn})
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'जन्म दशा शेष' : 'Birth Dasha Balance'}</td>
                      <td>
                        <strong>
                          {trPlanet(avakahada.birthDashaLord, language)} ·{' '}
                          {isHi ? avakahada.remDashaHi : avakahada.remDashaEn}
                        </strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h3>{isHi ? 'घातक चक्र (सावधानी समय)' : 'Ghatak Chakra (Inauspicious Triggers)'}</h3>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <tbody>
                    <tr>
                      <td>{isHi ? 'घातक राशि व लग्न' : 'Ghatak Rashi & Lagna'}</td>
                      <td>
                        <strong>
                          {trSign(ghatak.rashiIndex, language)} / {trSign(ghatak.lagnaIndex, language)}
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'घातक वार व मास' : 'Ghatak Vara & Month'}</td>
                      <td>
                        <strong>
                          {trTerm(ghatak.varaEn, language)} / {trTerm(ghatak.monthEn, language)}
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'घातक तिथि व प्रहर' : 'Ghatak Tithi & Prahar'}</td>
                      <td>
                        <strong>
                          {trTerm(ghatak.tithiEn, language)} · {trTerm(ghatak.praharEn, language)}
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>{isHi ? 'घातक नक्षत्र / योग / करण' : 'Nakshatra / Yoga / Karana'}</td>
                      <td>
                        <strong>
                          {trTerm(ghatak.nakshatraEn, language)} / {trTerm(ghatak.yogaEn, language)} /{' '}
                          {trTerm(ghatak.karanaEn, language)}
                        </strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>

            </>
          )}

          {/* PAGE 2: 4 Core Charts (D1, Bhava Chalit, D9, D10) + Planet Table */}
          {printSections.coreCharts && (
            <>
          <div className="print-page-break is-primary-break" />

          <div className="dual-chart-grid">
            <VedicChartSvg
              title={`${isHi ? 'लग्न कुंडली (D1 राशि)' : 'Lagna / Rasi (D1)'} — ${trSign(chart.ascendant.signIndex, language)}`}
              style={chartStyle}
              lagnaSignIndex={chart.ascendant.signIndex}
              items={toBadges('D1')}
              showDownload={false}
              centerLabel={isHi ? 'D1 लग्न' : 'D1 RASI'}
            />
            <VedicChartSvg
              title={`${isHi ? 'भाव चलित (श्रीपति)' : 'Bhava Chalit (Sripati)'} — ${trSign(chart.ascendant.signIndex, language)}`}
              style={chartStyle}
              lagnaSignIndex={chart.ascendant.signIndex}
              items={chalitBadges}
              showDownload={false}
              centerLabel={isHi ? 'भाव चलित' : 'CHALIT'}
            />
            <VedicChartSvg
              title={`${isHi ? 'नवांश कुंडली (D9)' : 'Navamsa (D9)'} — ${trSign(chart.divisionalCharts.D9.lagnaSignIndex, language)}`}
              style={chartStyle}
              lagnaSignIndex={chart.divisionalCharts.D9.lagnaSignIndex}
              items={toBadges('D9')}
              showDownload={false}
              centerLabel={isHi ? 'D9 नवांश' : 'D9 NAVAMSA'}
            />
            <VedicChartSvg
              title={`${isHi ? 'दशमांश कुंडली (D10 करियर)' : 'Dasamsa (D10 Career)'} — ${trSign(chart.divisionalCharts.D10.lagnaSignIndex, language)}`}
              style={chartStyle}
              lagnaSignIndex={chart.divisionalCharts.D10.lagnaSignIndex}
              items={toBadges('D10')}
              showDownload={false}
              centerLabel={isHi ? 'D10 कर्म' : 'D10 KARMA'}
            />
          </div>

          <section className="panel">
            <div className="panel-header">
              <h3>{isHi ? 'ग्रह स्पष्ट एवं नक्षत्र स्थिति तालिका' : 'Planetary Positions & Nakshatra Details'}</h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.common.body}</th>
                    <th>{t.common.sign}</th>
                    <th>{t.common.degree}</th>
                    <th>{t.common.nakshatra}</th>
                    <th>{isHi ? 'नक्षत्रेश' : 'StarL'}</th>
                    <th>{t.common.house}</th>
                    <th>{t.common.dignity}</th>
                  </tr>
                </thead>
                <tbody>
                  {[chart.ascendant, ...chart.planets].map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{trPlanet(b.id, language)}</strong>
                        {b.isRetrograde && b.id !== 'Rahu' && b.id !== 'Ketu'
                          ? isHi ? ' (व)' : ' (R)'
                          : ''}
                        {b.isCombust ? (isHi ? ' [अस्त]' : ' [C]') : ''}
                      </td>
                      <td>{trSign(b.signIndex, language)}</td>
                      <td className="mono">{b.dms}</td>
                      <td>
                        {trTerm(b.nakshatraName, language)} {isHi ? 'च' : 'P'}
                        {b.pada}
                      </td>
                      <td>{trPlanetShort(b.nakshatraLord, language)}</td>
                      <td className="mono">{t.common.house}{b.rasiHouseNumber}</td>
                      <td>{trTerm(b.dignity, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

            </>
          )}

          {/* PAGE 3: Shadbala, Sarvashtakavarga (SAV), & Full Vimshottari Mahadasha */}
          {printSections.strengthsDasha && (
            <>
          <div className="print-page-break" />

          <div className="pred-top-grid">
            <section className="panel">
              <div className="panel-header">
                <h3>{isHi ? 'षड्बल ग्रह शक्ति (Shadbala)' : 'Shadbala Planetary Strength'}</h3>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.common.planet}</th>
                      <th>{isHi ? 'विरूप' : 'Virupas'}</th>
                      <th>{isHi ? 'युद्ध' : 'Yuddha'}</th>
                      <th>{isHi ? 'रूप' : 'Rupas'}</th>
                      <th>{isHi ? 'न्यूनतम' : 'Req'}</th>
                      <th>{isHi ? 'अनुपात' : 'Ratio'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.shadbala.map((s) => (
                      <tr key={s.planet}>
                        <td><strong>{trPlanet(s.planet, language)}</strong></td>
                        <td className="mono">{s.totalVirupas.toFixed(1)}</td>
                        <td className="mono">{s.yuddhaBala.toFixed(1)}</td>
                        <td className="mono">{s.totalRupas.toFixed(2)}</td>
                        <td className="mono">{s.requiredRupas.toFixed(1)}</td>
                        <td>
                          <span className={`tag ${s.isStrong ? 'tag-varg' : 'tag-combust'}`}>
                            {s.ratio.toFixed(2)}x
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h3>{isHi ? 'विंशोत्तरी महादशा चक्र (120 वर्ष)' : 'Vimshottari Mahadasha Timeline (120Y)'}</h3>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{isHi ? 'स्वामी' : 'Lord'}</th>
                      <th>{isHi ? 'प्रारंभ' : 'Start'}</th>
                      <th>{isHi ? 'समाप्ति' : 'End'}</th>
                      <th>{isHi ? 'वर्ष' : 'Yrs'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.vimshottari.map((d, idx) => {
                      const isCurr = Date.now() >= d.startMs && Date.now() < d.endMs;
                      return (
                        <tr key={`${d.lord}-${idx}`} className={isCurr ? 'active-row' : ''}>
                          <td>
                            <strong>{trPlanet(d.lord, language)}</strong>
                            {isCurr && (
                              <span className="tag tag-karaka" style={{ marginLeft: 6 }}>
                                {isHi ? 'वर्तमान' : 'Current'}
                              </span>
                            )}
                          </td>
                          <td className="mono">
                            {formatDateDmy(formatLocalDateTimeFromUtc(d.startMs, chart.offsetMinutesUsed).slice(0, 10))}
                          </td>
                          <td className="mono">
                            {formatDateDmy(formatLocalDateTimeFromUtc(d.endMs, chart.offsetMinutesUsed).slice(0, 10))}
                          </td>
                          <td className="mono">{(d.durationDays / 365.2425).toFixed(1)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h3>
                {isHi
                  ? `सर्वाष्टकवर्ग बिंदु (SAV योग = ${chart.ashtakavarga.totalBindus})`
                  : `Sarvashtakavarga Bindus by Sign (Total SAV = ${chart.ashtakavarga.totalBindus})`}
              </h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    {SIGNS.map((s) => (
                      <th key={s.index}>{trSign(s.index, language).slice(0, 4)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {chart.ashtakavarga.sarva.map((pts, idx) => (
                      <td key={idx} className="mono">
                        <strong className={pts >= 30 ? 'tone-text-high' : pts <= 24 ? 'tone-text-low' : ''}>
                          {pts}
                        </strong>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

            </>
          )}

          {/* PAGE 4: 10 Kundali Doshas & Classical Yogas */}
          <div className="print-page-break" />

          {report.paramayus.exceeded ? (
            <ParamayusLockBanner status={report.paramayus} />
          ) : (
            <>
          {printSections.yogasDoshas && (
            <>
          <section className="panel">
            <div className="panel-header">
              <h3>
                {isHi
                  ? `दस प्रमुख कुंडली दोष जांच (${report.kundaliDoshas.presentCount} सक्रिय)`
                  : `10 Classical Kundali Dosha Check (${report.kundaliDoshas.presentCount} Active)`}
              </h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{isHi ? 'दोष' : 'Dosha'}</th>
                    <th>{t.common.status}</th>
                    <th>{isHi ? 'स्थिति व परिहार / उपाय' : 'Finding, Mitigation & Remedy'}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.kundaliDoshas.doshas.map((d) => (
                    <tr key={d.name}>
                      <td><strong>{d.name}</strong></td>
                      <td>
                        <span
                          className={`tag ${
                            d.status === 'Present'
                              ? 'tag-combust'
                              : d.status === 'Mitigated (Cancelled)'
                                ? 'tag-retro'
                                : 'tag-varg'
                          }`}
                        >
                          {trBadge(d.status, language)}
                        </span>
                      </td>
                      <td className="wrap-cell">
                        {d.trigger} — <em>{d.mitigation}</em>
                        {d.status !== 'Clear' && ` (${isHi ? 'उपाय:' : 'Upay:'} ${d.remedy})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {chart.yogas.length > 0 && (
            <section className="panel">
              <div className="panel-header">
                <h3>{isHi ? 'कुंडली में निर्मित प्रमुख राजयोग व शुभ योग' : 'Notable Classical Yogas Detected'}</h3>
              </div>
              <div className="two-col-split-pad">
                <div className="pred-bullets">
                  {chart.yogas.slice(0, 8).map((y, idx) => (
                    <div key={idx}>
                      <strong>
                        {y.name} ({y.planets.map((p) => trPlanet(p, language)).join(', ')}):
                      </strong>{' '}
                      {y.description}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

            </>
          )}

          {/* PAGE 5: Life Pillars, Specialized Branches & Family Heritage */}
          {printSections.lifeBranches && (
            <>
          <div className="print-page-break" />

          <section className="panel">
            <div className="panel-header">
              <h3>{isHi ? 'जीवन संश्लेषण, अष्ट स्तंभ एवं विशेष ज्योतिष शाखाएँ' : 'Life Pillars, Specialized Branches & Family Insight'}</h3>
            </div>
            <div className="pred-card-body">
              <p>{report.lagnaProfile.temperament}</p>
              <div className="pred-bullets">
                <div className="reader-first-intro">
                  <strong>{isHi ? 'आसान भाषा में आपकी कुंडली का संकेत' : 'Your chart, in everyday language'}</strong>
                  <p>
                    {isHi
                      ? 'नीचे हर जीवन-क्षेत्र का निष्कर्ष सरल भाषा में दिया गया है। ये पारंपरिक ज्योतिषीय संकेत हैं—घटना की गारंटी या सफलता/असफलता का प्रतिशत नहीं।'
                      : 'Each area is explained in plain language. These are traditional astrological indications—not guarantees or percentages of success or failure.'}
                  </p>
                </div>
                {report.lifeDomains.map((d) => (
                  <div key={d.id}>
                    <strong>{d.title}:</strong>{' '}
                    {plainVerdict(d.verdict)}
                    <details className="prediction-technical-detail" open>
                      <summary>{isHi ? 'ज्योतिषीय आधार देखें' : 'See astrological basis'}</summary>
                      <p>{d.summary}</p>
                      <p>{d.details.join(' ')}</p>
                    </details>
                  </div>
                ))}
                <div>
                  <strong>{isHi ? 'वित्त एवं संपत्ति:' : 'Financial Astrology:'}</strong>{' '}
                  {spec.financial.induLagnaNote} {spec.financial.wealthStyle}
                </div>
                <div>
                  <strong>{isHi ? 'शिक्षा व करियर:' : 'Education & Career:'}</strong>{' '}
                  {spec.education.d24Note} {spec.career.d10Summary}
                </div>
                <div>
                  <strong>{isHi ? 'दांपत्य, संतान एवं परिवार:' : 'Marriage, Progeny & Childhood:'}</strong>{' '}
                  {spec.marriage.spouseProfile} {report.familyReport.childhood.balyaSummary}
                </div>
                <div>
                  <strong>{isHi ? 'चिकित्सा एवं स्वास्थ्य:' : 'Medical Astrology:'}</strong>{' '}
                  {spec.medical.dominantPrakriti} — {spec.medical.d6ShashthamsaNote}
                </div>
                <div>
                  <strong>
                    {isHi
                      ? `वर्तमान दशा (${formatDateDmy(report.dashaForecast.targetDate)}):`
                      : `Active Dasha (${formatDateDmy(report.dashaForecast.targetDate)}):`}
                  </strong>{' '}
                  {report.dashaForecast.summary}
                  <p>{plainDashaNote()}</p>
                </div>
                <div>
                  <strong>{isHi ? 'प्रमुख इष्टदेव व स्वामी ग्रह:' : 'Main Deity (Ishta Devata) & Governing Planet:'}</strong>{' '}
                  {isHi ? report.lifeEventsLedger.deityAndMainPlanet.ishtaDevataHi : report.lifeEventsLedger.deityAndMainPlanet.ishtaDevataEn} ·{' '}
                  {isHi ? report.lifeEventsLedger.deityAndMainPlanet.mainPlanetHi : report.lifeEventsLedger.deityAndMainPlanet.mainPlanetEn}
                </div>
                <div>
                  <strong>{isHi ? 'गंडमूल एवं आयु-बल (अल्पायु जांच):' : 'Gandmool Nakshatra & Longevity Assessment:'}</strong>{' '}
                  {isHi ? report.lifeEventsLedger.payaAndGandmool.gandmoolReadingHi : report.lifeEventsLedger.payaAndGandmool.gandmoolReadingEn} ·{' '}
                  {isHi ? report.lifeEventsLedger.longevity.categoryHi : report.lifeEventsLedger.longevity.categoryEn}
                </div>
                <div>
                  <strong>{isHi ? 'ग्रह युति व दुर्घटना सावधानी:' : 'Conjunctions (Yuti) & Accident Watch:'}</strong>{' '}
                  {isHi ? report.yutiReport.summaryHi : report.yutiReport.summaryEn} ·{' '}
                  {isHi ? report.lifeEventsLedger.accidentProfile.riskTypesHi : report.lifeEventsLedger.accidentProfile.riskTypesEn}
                </div>
                <div>
                  <strong>{isHi ? 'भावात् भावम् व ग्रह दृष्टि सारांश:' : 'Bhavat Bhavam & Aspects (Drishti):'}</strong>{' '}
                  {isHi ? report.bhavatBhavamReport.summaryHi : report.bhavatBhavamReport.summaryEn} ·{' '}
                  {isHi ? report.drishtiReport.summaryHi : report.drishtiReport.summaryEn}
                </div>
                <div>
                  <strong>{isHi ? 'भृगु नंदी नाड़ी (BNN) करियर व विवाह:' : 'Bhrigu Nandi Nadi (Career & Marriage):'}</strong>{' '}
                  {isHi ? report.bhriguNandiNadi.karmaCareerHi : report.bhriguNandiNadi.karmaCareerEn} ·{' '}
                  {isHi ? report.bhriguNandiNadi.marriageNadiHi : report.bhriguNandiNadi.marriageNadiEn}
                </div>
                {report.lifeEventsLedger.qaLedger.map((q) => (
                  <div key={q.id}>
                    <strong>{isHi ? q.titleHi : q.titleEn}:</strong>{' '}
                    {isHi ? q.answerHi : q.answerEn}
                  </div>
                ))}
              </div>
            </div>
          </section>

            </>
          )}

          {/* PAGE 6: Varshaphala, Lal Kitab, Gemstones & Rudraksha Remedies */}
          {printSections.remediesVarsha && (
            <>
          <div className="print-page-break" />

          <section className="panel">
            <div className="panel-header">
              <h3>
                {isHi
                  ? 'वर्षफल, लाल किताब टेवा एवं रत्न–रुद्राक्ष परामर्श'
                  : 'Annual Varshaphala, Lal Kitab Teva, Gemstones & Rudraksha'}
              </h3>
            </div>
            <div className="pred-card-body">
              <div className="pred-bullets">
                <div>
                  <strong>
                    {isHi ? `वार्षिक वर्षफल (${report.varshaphala.year}):` : `Varshaphala (${report.varshaphala.year}):`}
                  </strong>{' '}
                  {report.varshaphala.annualSummary}
                </div>
                <div>
                  <strong>{isHi ? 'लाल किताब टेवा वर्ग:' : 'Lal Kitab Teva Classification:'}</strong>{' '}
                  {isHi ? lkFull.tevaTypeHi : lkFull.tevaTypeEn} —{' '}
                  {isHi ? lkFull.tevaReasonHi : lkFull.tevaReasonEn}
                </div>
                <div>
                  <strong>{isHi ? 'जीवन रत्न (लग्नेश):' : 'Life Stone (Jeevan Ratna):'}</strong>{' '}
                  {isHi ? gemReport.lifeStone.stoneHi : gemReport.lifeStone.stoneEn} ·{' '}
                  {isHi ? gemReport.lifeStone.metalHi : gemReport.lifeStone.metalEn} ·{' '}
                  {isHi ? gemReport.lifeStone.dayHi : gemReport.lifeStone.dayEn}
                </div>
                <div>
                  <strong>{isHi ? 'भाग्य व पुण्य रत्न:' : 'Lucky & Benefic Stones:'}</strong>{' '}
                  {isHi ? gemReport.luckyStone.stoneHi : gemReport.luckyStone.stoneEn},{' '}
                  {isHi ? gemReport.beneficStone.stoneHi : gemReport.beneficStone.stoneEn}
                </div>
                <div>
                  <strong>{isHi ? 'त्याज्य रत्न (दुस्थान):' : 'Gemstones to Avoid:'}</strong>{' '}
                  {(isHi ? gemReport.avoidStonesHi : gemReport.avoidStonesEn).join('; ') ||
                    (isHi ? 'कोई मुख्य निषेध नहीं' : 'No strong contraindications')}
                </div>
                <div>
                  <strong>{isHi ? 'अनुशंसित रुद्राक्ष:' : 'Recommended Rudraksha:'}</strong>{' '}
                  {isHi ? gemReport.primaryRudraksha.titleHi : gemReport.primaryRudraksha.titleEn} ·{' '}
                  {isHi ? gemReport.secondaryRudraksha.titleHi : gemReport.secondaryRudraksha.titleEn}{' '}
                  ({gemReport.primaryRudraksha.mantra})
                </div>
              </div>
            </div>
          </section>
            </>
          )}
            </>
          )}

          {printSections.patrikaEdition && (
          <PatrikaBookFullPrintEdition
            chart={chart}
            chartStyle={chartStyle}
            report={report}
            language={language}
          />
          )}

          {printSections.vargaFolios && (
          <ParasharaBookletFolios
            chart={chart}
            chartStyle={chartStyle}
            language={language}
          />
          )}

          {printSections.shadPhala && (
            <>
              <div className="print-page-break" />
              <section className="panel">
                <div className="panel-header">
                  <h3>
                    {isHi
                      ? 'षड्फल द्वादश भाव बल एवं जीवन क्षेत्र विश्लेषण'
                      : 'Shad Phala — 12-House Strength & Domain Analysis'}
                  </h3>
                </div>
                <div className="table-scroll">
                  <table className="data-table pl-compact-table">
                    <thead>
                      <tr>
                        <th>{isHi ? 'भाव' : 'House'}</th>
                        <th>{isHi ? 'जीवन क्षेत्र' : 'Domain'}</th>
                        <th>{isHi ? 'राशि / स्वामी' : 'Sign / Lord'}</th>
                        <th>{isHi ? 'SAV' : 'SAV'}</th>
                        <th>{isHi ? 'स्कोर' : 'Score'}</th>
                        <th>{isHi ? 'शास्त्रीय प्रभाव' : 'Effect'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shadPhala.map((row) => (
                        <tr key={row.house}>
                          <td className="mono"><strong>H{row.house}</strong></td>
                          <td><strong>{isHi ? row.domainHi : row.domainEn}</strong></td>
                          <td>{row.signName} ({trPlanetShort(row.lord, language)})</td>
                          <td className="mono">{row.savBindus}</td>
                          <td className="mono"><strong>{row.shadPhalaScore > 0 ? `+${row.shadPhalaScore}` : row.shadPhalaScore}</strong></td>
                          <td>{isHi ? row.readingHi : row.readingEn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {printSections.monthlyVarsha && (
            <>
              <div className="print-page-break" />
              <section className="panel">
                <div className="panel-header">
                  <h3>
                    {isHi
                      ? `वार्षिक ताजिक 12-मासिक कुंडली चक्र (${new Date().getFullYear()})`
                      : `Varshaphala 12 Monthly Progression Charts (${new Date().getFullYear()})`}
                  </h3>
                </div>
                <div className="pl-varga-grid">
                  {monthlyVarsha.map((m) => (
                    <div key={m.monthNumber} className="pl-varga-cell">
                      <VedicChartSvg
                        title={`M${m.monthNumber} · ${m.dateDmy}`}
                        subtitle={`Muntha: ${m.munthaSignName}`}
                        style={chartStyle}
                        lagnaSignIndex={m.chart.ascendant.signIndex}
                        items={[
                          { id: 'Asc', label: 'As', signIndex: m.chart.ascendant.signIndex, isLagna: true },
                          ...m.chart.planets.map((p) => ({
                            id: p.id,
                            label: trPlanetShort(p.id, language),
                            signIndex: p.signIndex,
                            isRetrograde: p.isRetrograde,
                          })),
                        ]}
                        centerLabel={`M${m.monthNumber}`}
                        compact
                        showDownload={false}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          <footer className="booklet-footer">
            <div>
              <strong>AV Astro Vibe</strong> · Vedic Astrological Systems
              {astrologerFooter.trim() ? ` · ${astrologerFooter.trim()}` : ''}
            </div>
            <div className="small-text muted">Prepared with Traditional Vedic, KP, Nadi &amp; Lal Kitab Siddhanta · Comprehensive Jyotish Dossier</div>
          </footer>
        </div>
      </div>
    </div>
  );
};
