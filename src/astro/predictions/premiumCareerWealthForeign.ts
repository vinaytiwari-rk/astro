import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';

export interface CareerNicheScore {
  id: string;
  titleEn: string;
  titleHi: string;
  fitScore: number;
  drivers: string[];
}

export interface CareerNicheReport {
  jobVsBusiness: 'Strong Entrepreneurship / Business' | 'Balanced (Corporate Leadership + Side Venture)' | 'Structured Service / High-Authority Job';
  jobVsBusinessHi: string;
  amatyakaraka: NineGrahaId;
  tenthLord: SevenPlanetId;
  d10LagnaSign: string;
  topNiches: CareerNicheScore[];
  allNiches: CareerNicheScore[];
  breakthroughWindows: Array<{ year: number; dasha: string; reasonEn: string }>;
}

export interface WealthAndPropertyReport {
  induLagnaSign: string;
  wealthStyleEn: string;
  wealthStyleHi: string;
  tradingRiskLevel: 'High Speculative Fit' | 'Moderate / Disciplined Investing Only' | 'Low Risk — Prefer Fixed Assets & Real Estate';
  tradingRiskHi: string;
  d2Score: number;
  d4PropertyScore: number;
  propertyWindows10Yr: Array<{ year: number; dasha: string; score: number; noteEn: string }>;
}

export interface ForeignSettlementReport {
  settlementLikelihood: 'High Permanent Settlement / PR Potential' | 'Long-Term Work / Multi-Year Stay' | 'Periodic Short International Travel';
  settlementLikelihoodHi: string;
  score: number;
  charaSignRatioPct: number;
  likelyDirectionEn: string;
  likelyDirectionHi: string;
  visaBreakthroughWindows: Array<{ year: number; dasha: string; reasonEn: string }>;
}

const CAREER_NICHES: Array<{
  id: string;
  titleEn: string;
  titleHi: string;
  planets: NineGrahaId[];
  houses: number[];
}> = [
  { id: 'software_ai', titleEn: 'Software Engineering, AI & Deep Tech', titleHi: 'सॉफ्टवेयर, AI एवं तकनीक', planets: ['Mercury', 'Rahu', 'Saturn'], houses: [10, 11, 5] },
  { id: 'data_analytics', titleEn: 'Data Science, Quantitative Research & FinTech', titleHi: 'डेटा साइंस व क्वांट रिसर्च', planets: ['Mercury', 'Ketu', 'Jupiter'], houses: [5, 8, 10] },
  { id: 'medicine_surgery', titleEn: 'Medicine, Surgery & Healthcare', titleHi: 'चिकित्सा एवं शल्य-चिकित्सा', planets: ['Sun', 'Mars', 'Ketu'], houses: [6, 8, 10] },
  { id: 'law_judiciary', titleEn: 'Law, Judiciary & Policy Advisory', titleHi: 'विधि, न्याय एवं नीति सलाह', planets: ['Jupiter', 'Saturn', 'Sun'], houses: [6, 9, 10] },
  { id: 'finance_banking', titleEn: 'Finance, Investment Banking & Wealth Mgmt', titleHi: 'वित्त, बैंकिंग एवं निवेश प्रबंधन', planets: ['Jupiter', 'Venus', 'Mercury'], houses: [2, 11, 10] },
  { id: 'govt_ias', titleEn: 'Government, Civil Services & Administration', titleHi: 'प्रशासनिक सेवा एवं राजकार्य', planets: ['Sun', 'Jupiter', 'Mars'], houses: [1, 9, 10] },
  { id: 'entrepreneurship', titleEn: 'Entrepreneurship, Startups & Independent Business', titleHi: 'उद्यमिता एवं स्वतंत्र व्यापार', planets: ['Mars', 'Rahu', 'Mercury'], houses: [3, 7, 11] },
  { id: 'real_estate', titleEn: 'Real Estate, Infrastructure & Construction', titleHi: 'रियल एस्टेट एवं निर्माण', planets: ['Mars', 'Saturn', 'Venus'], houses: [4, 10, 11] },
  { id: 'media_film', titleEn: 'Media, Film, Music & Entertainment', titleHi: 'मीडिया, कला एवं मनोरंजन', planets: ['Venus', 'Moon', 'Rahu'], houses: [3, 5, 10] },
  { id: 'teaching_research', titleEn: 'Academia, Teaching & Scientific Research', titleHi: 'शिक्षण, शोध एवं अकादमिक कार्य', planets: ['Jupiter', 'Mercury', 'Ketu'], houses: [5, 9, 4] },
  { id: 'consulting_astro', titleEn: 'Advisory, Psychology & Occult/Astrology', titleHi: 'परामर्श, मनोविज्ञान एवं ज्योतिष', planets: ['Ketu', 'Jupiter', 'Moon'], houses: [8, 9, 12] },
  { id: 'aviation_logistics', titleEn: 'Aviation, Global Trade & Logistics', titleHi: 'विमानन, आयात-निर्यात व लॉजिस्टिक्स', planets: ['Rahu', 'Moon', 'Mercury'], houses: [3, 9, 12] },
  { id: 'pharma_biotech', titleEn: 'Pharma, Chemistry & Biotech', titleHi: 'फार्मा, रसायन एवं बायोटेक', planets: ['Moon', 'Mars', 'Rahu'], houses: [6, 8, 12] },
  { id: 'architecture_design', titleEn: 'Architecture, UX/Product Design & Luxury', titleHi: 'आर्किटेक्चर, डिज़ाइन व लग्ज़री', planets: ['Venus', 'Mars', 'Saturn'], houses: [4, 5, 10] },
  { id: 'sales_marketing', titleEn: 'Sales, Brand Strategy & Public Relations', titleHi: 'मार्केटिंग, सेल्स व जनसंपर्क', planets: ['Mercury', 'Venus', 'Rahu'], houses: [3, 7, 11] },
  { id: 'defense_security', titleEn: 'Defense, Armed Forces & Cybersecurity', titleHi: 'रक्षा, सुरक्षा एवं साइबर सुरक्षा', planets: ['Mars', 'Sun', 'Saturn'], houses: [3, 6, 10] },
  { id: 'hospitality', titleEn: 'Hospitality, Culinary & Travel Industry', titleHi: 'हॉस्पिटैलिटी, पाक-कला व पर्यटन', planets: ['Moon', 'Venus', 'Jupiter'], houses: [2, 4, 12] },
  { id: 'agriculture', titleEn: 'Agri-Business, Food Supply & Ecology', titleHi: 'कृषि व्यवसाय एवं खाद्य आपूर्ति', planets: ['Moon', 'Saturn', 'Mars'], houses: [4, 6, 11] },
  { id: 'energy_mining', titleEn: 'Energy, Metals, Oil & Heavy Industry', titleHi: 'ऊर्जा, खनन एवं भारी उद्योग', planets: ['Saturn', 'Mars', 'Sun'], houses: [8, 10, 11] },
  { id: 'social_ngo', titleEn: 'Social Impact, NGOs & Spiritual Leadership', titleHi: 'समाज-सेवा एवं आध्यात्मिक नेतृत्व', planets: ['Jupiter', 'Saturn', 'Ketu'], houses: [9, 11, 12] },
];

export function computeCareerNicheReport(chart: ChartData): CareerNicheReport {
  const tenthLord = SIGNS[(chart.ascendant.signIndex + 9) % 12].lord;
  const amk = chart.planets.find((p) => p.charaKaraka === 'AmK')?.id as NineGrahaId | undefined ?? tenthLord;
  const d10 = chart.divisionalCharts.D10;
  const d10LagnaSign = SIGNS[d10.lagnaSignIndex].name;

  const strongPlanets = new Set(
    chart.planets
      .filter((p) => ['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend'].includes(p.dignity))
      .map((p) => p.id),
  );

  const allNiches: CareerNicheScore[] = CAREER_NICHES.map((niche) => {
    let score = 52;
    const drivers: string[] = [];

    for (const pl of niche.planets) {
      const body = chart.planets.find((p) => p.id === pl);
      if (body && [1, 5, 9, 10, 11].includes(body.rasiHouseNumber)) {
        score += 8;
        drivers.push(`${pl} in H${body.rasiHouseNumber}`);
      }
      if (strongPlanets.has(pl)) {
        score += 7;
        drivers.push(`${pl} strong`);
      }
      if (pl === tenthLord || pl === amk) {
        score += 10;
        drivers.push(`${pl === tenthLord ? '10th Lord' : 'AmK'} match`);
      }
    }

    const d10Strong = d10.placements.filter(
      (x) => niche.planets.includes(x.id as NineGrahaId) && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(x.dignity),
    );
    if (d10Strong.length > 0) {
      score += 8;
      drivers.push(`D-10 ${d10Strong[0].id}`);
    }

    return {
      id: niche.id,
      titleEn: niche.titleEn,
      titleHi: niche.titleHi,
      fitScore: Math.min(97, Math.max(40, Math.round(score))),
      drivers: drivers.slice(0, 4),
    };
  }).sort((a, b) => b.fitScore - a.fitScore);

  const h7Count = chart.planets.filter((p) => [3, 7, 11].includes(p.rasiHouseNumber)).length;
  const h610Count = chart.planets.filter((p) => [6, 10].includes(p.rasiHouseNumber)).length;
  const jobVsBusiness: CareerNicheReport['jobVsBusiness'] =
    h7Count > h610Count + 1
      ? 'Strong Entrepreneurship / Business'
      : h610Count > h7Count + 1
        ? 'Structured Service / High-Authority Job'
        : 'Balanced (Corporate Leadership + Side Venture)';
  const jobVsBusinessHi =
    jobVsBusiness === 'Strong Entrepreneurship / Business'
      ? 'स्वतंत्र व्यापार व उद्यमिता (Business) अत्यंत अनुकूल'
      : jobVsBusiness === 'Structured Service / High-Authority Job'
        ? 'उच्च पदस्थ सेवा व कॉर्पोरेट/राजकीय कार्य (Job) श्रेष्ठ'
        : 'संतुलित (उच्च कॉर्पोरेट नेतृत्व + स्वतंत्र उद्यम दोनों अनुकूल)';

  const nowYear = new Date().getFullYear();
  const breakthroughWindows: CareerNicheReport['breakthroughWindows'] = [];
  for (let y = nowYear; y < nowYear + 8; y += 1) {
    const tMs = Date.UTC(y, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = path[0]?.lord ?? 'Sun';
    const ad = path[1]?.lord ?? md;
    if ([tenthLord, amk, 'Jupiter', 'Rahu', 'Sun'].includes(ad) || md === tenthLord) {
      breakthroughWindows.push({
        year: y,
        dasha: `${md} → ${ad}`,
        reasonEn: `${ad} Antardasha activates 10th/AmK career axis.`,
      });
    }
  }

  return {
    jobVsBusiness,
    jobVsBusinessHi,
    amatyakaraka: amk,
    tenthLord,
    d10LagnaSign,
    topNiches: allNiches.slice(0, 5),
    allNiches,
    breakthroughWindows: breakthroughWindows.slice(0, 5),
  };
}

const INDU_KALAS: Record<SevenPlanetId, number> = {
  Sun: 30, Moon: 16, Mars: 6, Mercury: 8, Jupiter: 10, Venus: 12, Saturn: 1,
};

export function computeWealthAndPropertyReport(chart: ChartData): WealthAndPropertyReport {
  const l9 = SIGNS[(chart.ascendant.signIndex + 8) % 12].lord;
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const moon9Lord = SIGNS[(moon.signIndex + 8) % 12].lord;
  const kalaSum = (INDU_KALAS[l9] + INDU_KALAS[moon9Lord]) % 12 || 12;
  const induSignIdx = (moon.signIndex + kalaSum - 1) % 12;
  const induLagnaSign = SIGNS[induSignIdx].name;

  const h2Sav = chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 1) % 12] ?? 28;
  const h4Sav = chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 3) % 12] ?? 28;
  const h11Sav = chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 10) % 12] ?? 28;

  const d2Jup = chart.divisionalCharts.D2.placements.find((p) => p.id === 'Jupiter')?.dignity ?? 'Neutral';
  const d4Mars = chart.divisionalCharts.D4.placements.find((p) => p.id === 'Mars')?.dignity ?? 'Neutral';
  const d2Score = Math.min(95, Math.max(40, 55 + (h2Sav + h11Sav - 56) + (['Exalted', 'Own Sign'].includes(d2Jup) ? 14 : 4)));
  const d4PropertyScore = Math.min(95, Math.max(40, 54 + (h4Sav - 28) * 2 + (['Exalted', 'Own Sign'].includes(d4Mars) ? 14 : 4)));

  const h5Planets = chart.planets.filter((p) => p.rasiHouseNumber === 5 || p.rasiHouseNumber === 11);
  const hasRahu5 = chart.planets.some((p) => p.id === 'Rahu' && [5, 8, 11].includes(p.rasiHouseNumber));
  const tradingRiskLevel: WealthAndPropertyReport['tradingRiskLevel'] =
    h5Planets.length >= 2 && !hasRahu5
      ? 'High Speculative Fit'
      : d4PropertyScore > d2Score
        ? 'Low Risk — Prefer Fixed Assets & Real Estate'
        : 'Moderate / Disciplined Investing Only';

  const tradingRiskHi =
    tradingRiskLevel === 'High Speculative Fit'
      ? 'शेयर/ट्रेडिंग में उच्च क्षमता (जोखिम प्रबंधन सहित)'
      : tradingRiskLevel === 'Low Risk — Prefer Fixed Assets & Real Estate'
        ? 'कम जोखिम — भूमि, भवन एवं दीर्घकालिक संपत्ति (Real Estate) श्रेष्ठ'
        : 'मध्यम — अनुशासित दीर्घकालिक निवेश (SIP/Index) अनुकूल';

  const nowYear = new Date().getFullYear();
  const l4 = SIGNS[(chart.ascendant.signIndex + 3) % 12].lord;
  const l11 = SIGNS[(chart.ascendant.signIndex + 10) % 12].lord;
  const propertyWindows10Yr: WealthAndPropertyReport['propertyWindows10Yr'] = [];

  for (let y = nowYear; y < nowYear + 10; y += 1) {
    const tMs = Date.UTC(y, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = path[0]?.lord ?? 'Sun';
    const ad = path[1]?.lord ?? md;
    const hit = [l4, l11, 'Venus', 'Mars', 'Jupiter'].includes(ad) || md === l4;
    if (hit) {
      propertyWindows10Yr.push({
        year: y,
        dasha: `${md} → ${ad}`,
        score: ad === l4 || ad === 'Mars' ? 88 : 78,
        noteEn: `${ad} sub-period activates H4/H11 fixed-asset & vehicle Yoga.`,
      });
    }
  }

  return {
    induLagnaSign,
    wealthStyleEn: `Indu Lagna in ${induLagnaSign} with H2 (${h2Sav}) & H11 (${h11Sav}) SAV bindus favors ${d4PropertyScore >= d2Score ? 'tangible real-estate & compounding assets' : 'cashflow, advisory & multi-stream income'}.`,
    wealthStyleHi: `इन्दु लग्न (${induLagnaSign}) एवं द्वितीय (${h2Sav})/एकादश (${h11Sav}) अष्टकवर्ग ${d4PropertyScore >= d2Score ? 'स्थायी भूमि-भवन संपत्ति' : 'बहु-आयामी आय प्रवाह'} का संकेत देते हैं।`,
    tradingRiskLevel,
    tradingRiskHi,
    d2Score,
    d4PropertyScore,
    propertyWindows10Yr: propertyWindows10Yr.slice(0, 6),
  };
}

export function computeForeignSettlementReport(chart: ChartData): ForeignSettlementReport {
  const charaCount = chart.planets.filter((p) => [0, 3, 6, 9].includes(p.signIndex)).length;
  const charaSignRatioPct = Math.round((charaCount / Math.max(1, chart.planets.length)) * 100);
  const rahu = chart.planets.find((p) => p.id === 'Rahu')!;
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const l12 = SIGNS[(chart.ascendant.signIndex + 11) % 12].lord;
  const l9 = SIGNS[(chart.ascendant.signIndex + 8) % 12].lord;
  const l12Body = chart.planets.find((p) => p.id === l12)!;
  const l9Body = chart.planets.find((p) => p.id === l9)!;

  let score = 45;
  if ([9, 12, 4, 7].includes(rahu.rasiHouseNumber)) score += 16;
  if ([9, 12, 3].includes(moon.rasiHouseNumber)) score += 10;
  if ([9, 12, 10, 7].includes(l12Body.rasiHouseNumber)) score += 10;
  if ([12, 9].includes(l9Body.rasiHouseNumber)) score += 10;
  if (charaSignRatioPct >= 35) score += 10;
  score = Math.min(96, score);

  const settlementLikelihood: ForeignSettlementReport['settlementLikelihood'] =
    score >= 76
      ? 'High Permanent Settlement / PR Potential'
      : score >= 58
        ? 'Long-Term Work / Multi-Year Stay'
        : 'Periodic Short International Travel';
  const settlementLikelihoodHi =
    score >= 76
      ? 'विदेश में स्थायी निवास (PR / Settlement) का प्रबल योग'
      : score >= 58
        ? 'विदेश में दीर्घकालिक कार्य व प्रवास योग'
        : 'अल्पकालिक विदेश यात्राएं अनुकूल';

  const nowYear = new Date().getFullYear();
  const visaBreakthroughWindows: ForeignSettlementReport['visaBreakthroughWindows'] = [];
  for (let y = nowYear; y < nowYear + 8; y += 1) {
    const tMs = Date.UTC(y, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = path[0]?.lord ?? 'Sun';
    const ad = path[1]?.lord ?? md;
    if ([l12, l9, 'Rahu', 'Moon', 'Venus'].includes(ad)) {
      visaBreakthroughWindows.push({
        year: y,
        dasha: `${md} → ${ad}`,
        reasonEn: `${ad} activates 9th/12th foreign-horizon axis.`,
      });
    }
  }

  return {
    settlementLikelihood,
    settlementLikelihoodHi,
    score,
    charaSignRatioPct,
    likelyDirectionEn: 'North-West / Westward overseas corridors (Rahu-Moon axis)',
    likelyDirectionHi: 'वायव्य (उत्तर-पश्चिम) या पश्चिम दिशा के विदेश क्षेत्र अनुकूल',
    visaBreakthroughWindows: visaBreakthroughWindows.slice(0, 5),
  };
}
