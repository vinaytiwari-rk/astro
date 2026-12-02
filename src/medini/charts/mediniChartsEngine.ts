import { SIGNS } from '../../astro/constants';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  computeConjunctionsAndWarsForYear,
  computeMediniEclipsesForYear,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniCalculationProvenance,
  type MediniGrahaYuddhaEvent,
  type MediniPlanetaryBody,
  type MediniSamvatsaraInfo,
} from '../astronomy/mediniCalculationEngine';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import { MEDINI_COUNTRIES, MEDINI_REGIONS } from '../geography/globalGeographyCatalog';
import type { CountryChartCandidate, MediniSettings } from '../types';

export type MediniChartKind =
  | 'mesha_sankranti'
  | 'samvatsara'
  | 'monthly_sankranti'
  | 'solar_eclipse'
  | 'lunar_eclipse'
  | 'planetary_conjunction'
  | 'planetary_war'
  | 'country_chart'
  | 'regional_chart';

export interface MediniChartMeta {
  kind: MediniChartKind;
  labelEn: string;
  labelHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const MEDINI_CHART_DEFINITIONS: MediniChartMeta[] = [
  {
    kind: 'mesha_sankranti',
    labelEn: '1. Mesha Sankranti Chart',
    labelHi: '1. मेष संक्रांति (सौर नववर्ष) कुंडली',
    descriptionEn: 'Annual solar entry into sidereal 0° Aries cast for selected country/region.',
    descriptionHi: 'सूर्य के निरयण मेष राशि (0°) प्रवेश क्षण की वार्षिक मेदिनी कुंडली।',
  },
  {
    kind: 'samvatsara',
    labelEn: '2. Samvatsara Annual Chart',
    labelHi: '2. संवत्सर (चैत्र प्रतिपदा) कुंडली',
    descriptionEn: 'Lunar New Year (Chaitra Shukla Pratipada) chart framing Samvatsara & Year-Lord.',
    descriptionHi: 'चैत्र शुक्ल प्रतिपदा, संवत्सर एवं वर्षेश (राजा/मंत्री) आधारित वार्षिक कुंडली।',
  },
  {
    kind: 'monthly_sankranti',
    labelEn: '3. Monthly Sankranti Chart',
    labelHi: '3. मासिक संक्रांति कुंडली',
    descriptionEn: 'Solar ingress into any selected zodiac sign for short-term monthly mundane trends.',
    descriptionHi: 'सूर्य के किसी भी मास की राशि में प्रवेश क्षण की मासिक मेदिनी कुंडली।',
  },
  {
    kind: 'solar_eclipse',
    labelEn: '4. Solar Eclipse Chart',
    labelHi: '4. सूर्य ग्रहण कुंडली',
    descriptionEn: 'Astronomical Solar Eclipse peak cast for chosen geographical coordinates.',
    descriptionHi: 'सूर्य ग्रहण के परमग्रास काल पर चयनित स्थान हेतु निर्मित कुंडली।',
  },
  {
    kind: 'lunar_eclipse',
    labelEn: '5. Lunar Eclipse Chart',
    labelHi: '5. चंद्र ग्रहण कुंडली',
    descriptionEn: 'Astronomical Lunar Eclipse peak cast for chosen geographical coordinates.',
    descriptionHi: 'चंद्र ग्रहण के परमग्रास काल पर चयनित स्थान हेतु निर्मित कुंडली।',
  },
  {
    kind: 'planetary_conjunction',
    labelEn: '6. Planetary Conjunction Chart',
    labelHi: '6. प्रमुख ग्रह युति कुंडली',
    descriptionEn: 'Exact close planetary conjunction moment in the selected year.',
    descriptionHi: 'चयनित वर्ष में प्रमुख ग्रहों की न्यूनतम कोणीय युति क्षण की कुंडली।',
  },
  {
    kind: 'planetary_war',
    labelEn: '7. Planetary War (Graha Yuddha) Chart',
    labelHi: '7. ग्रह युद्ध (Graha Yuddha) कुंडली',
    descriptionEn: 'Close (<1°) encounter among Mars, Mercury, Jupiter, Venus, or Saturn.',
    descriptionHi: 'मंगल, बुध, गुरु, शुक्र व शनि के मध्य <1° कोणीय युद्ध क्षण की कुंडली।',
  },
  {
    kind: 'country_chart',
    labelEn: '8. Country Foundation Chart',
    labelHi: '8. राष्ट्र स्थापना / संविधान कुंडली',
    descriptionEn: 'Sourced national candidate chart (respects historical time reliability notes).',
    descriptionHi: 'ऐतिहासिक स्रोत व समय-विश्वसनीयता सहित राष्ट्र की चयनित उम्मीदवार कुंडली।',
  },
  {
    kind: 'regional_chart',
    labelEn: '9. Regional Reference Chart',
    labelHi: '9. क्षेत्रीय (राज्य/जिला/कृषि/तट) कुंडली',
    descriptionEn: 'Exact chart cast for any State, District, City, Coastal, Agricultural, or Border zone.',
    descriptionHi: 'किसी भी राज्य, जिला, कृषि, तटीय या सीमा क्षेत्र हेतु निर्मित तात्कालिक कुंडली।',
  },
];

export interface MediniChartArtifact {
  chartId: string;
  kind: MediniChartKind;
  titleEn: string;
  titleHi: string;
  locationLabel: string;
  provenance: MediniCalculationProvenance;
  ascendantSignIndex: number;
  ascendantSignName: string;
  ascendantDms: string;
  mcSignName: string;
  planets: MediniPlanetaryBody[];
  grahaYuddhaActive: MediniGrahaYuddhaEvent[];
  specificDetails: Array<{ labelEn: string; labelHi: string; value: string }>;
  samvatsara?: MediniSamvatsaraInfo;
  chartDisclaimerEn: string;
  chartDisclaimerHi: string;
}

export interface BuildMediniChartOptions {
  kind: MediniChartKind;
  settings: MediniSettings;
  year?: number;
  sankrantiSignIndex?: number;
  countryChartId?: string;
  customCharts?: CountryChartCandidate[];
  regionId?: string | null;
  referenceDateIso?: string;
  referenceTimeHms?: string;
}

/**
 * Generates any of the 9 independent AV Medini chart artifacts strictly using
 * mundane coordinates, astronomical ephemeris events, and explicit provenance metadata.
 */
export function buildMediniChart(options: BuildMediniChartOptions): MediniChartArtifact {
  const { kind, settings } = options;
  const year = options.year ?? settings.referenceEpochYear ?? 2026;
  const country =
    MEDINI_COUNTRIES.find((c) => c.countryId === settings.selectedCountryId) || MEDINI_COUNTRIES[0];
  const targetRegionId = options.regionId !== undefined ? options.regionId : settings.selectedRegionId;
  const region = targetRegionId ? MEDINI_REGIONS.find((r) => r.regionId === targetRegionId) : undefined;

  const lat = region ? region.latitude : country.latitude;
  const lon = region ? region.longitude : country.longitude;
  const tz = region ? region.timezone : country.primaryTimezone;
  const locationLabel = region
    ? `${region.nameEn} (${country.nameEn})`
    : `${country.capitalCity}, ${country.nameEn}`;

  const offsetProbe = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', tz).offsetMinutes;

  if (kind === 'mesha_sankranti') {
    const sankrantis = computeYearlySankrantis({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetProbe });
    const mesha = sankrantis.find((s) => s.signIndex === 0) || sankrantis[0];
    const snap = computeMediniSnapshot({
      utcMs: mesha.ingressMs,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return {
      chartId: `medini_mesha_${year}_${country.countryId}`,
      kind,
      titleEn: `Mesha Sankranti ${year} — ${locationLabel}`,
      titleHi: `मेष संक्रांति ${year} — ${locationLabel}`,
      locationLabel,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      specificDetails: [
        { labelEn: 'Ingress Type', labelHi: 'संक्रांति', value: mesha.sankrantiNameEn },
        { labelEn: 'Weekday Lord (Varapesha)', labelHi: 'वारेश', value: mesha.weekdayLord },
        { labelEn: 'Chart Methodology', labelHi: 'पद्धति', value: 'Brihat Samhita / Solar Ingress Mundane Lagna' },
      ],
      chartDisclaimerEn: 'Mundane annual solar ingress chart. Interpreted solely via Samhita & Mundane rules, not natal horoscopy.',
      chartDisclaimerHi: 'यह वार्षिक मेदिनी संक्रांति कुंडली है; इसका विश्लेषण केवल मेदिनी व संहिता नियमों से किया जाता है।',
    };
  }

  if (kind === 'samvatsara') {
    const sam = computeMediniSamvatsara({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetProbe });
    const snap = computeMediniSnapshot({
      utcMs: Date.parse(sam.pratipadaUtcIso),
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return {
      chartId: `medini_samvat_${year}_${country.countryId}`,
      kind,
      titleEn: `Samvatsara ${sam.samvatsaraNameEn} (${year}) — ${locationLabel}`,
      titleHi: `संवत्सर ${sam.samvatsaraNameHi} (${year}) — ${locationLabel}`,
      locationLabel,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      samvatsara: sam,
      specificDetails: [
        { labelEn: '60-Year Samvatsara', labelHi: 'संवत्सर', value: `${sam.samvatsaraNameEn} (#${sam.samvatsaraIndex + 1}/60)` },
        { labelEn: 'Saka / Vikrama Era', labelHi: 'शक / विक्रम संवत्', value: `Saka ${sam.sakaYear} / Vikrama ${sam.vikramaYear}` },
        { labelEn: 'Year King (Raja) / Minister (Mantri)', labelHi: 'राजा / मंत्री ग्रह', value: `${sam.rajaLord} / ${sam.mantriLord}` },
      ],
      chartDisclaimerEn: 'Samvatsara calendar chart uses New Moon / Chaitra Pratipada alignment alongside 60-year Jovian cycle.',
      chartDisclaimerHi: 'संवत्सर कुंडली चैत्र शुक्ल प्रतिपदा तथा 60-वर्षीय बार्हस्पत्य चक्र पर आधारित है।',
    };
  }

  if (kind === 'monthly_sankranti') {
    const signTarget = options.sankrantiSignIndex ?? 9; // Makara default
    const sankrantis = computeYearlySankrantis({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetProbe });
    const match = sankrantis.find((s) => s.signIndex === signTarget) || sankrantis[0];
    const snap = computeMediniSnapshot({
      utcMs: match.ingressMs,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return {
      chartId: `medini_sankranti_${year}_s${match.signIndex}_${country.countryId}`,
      kind,
      titleEn: `${match.sankrantiNameEn} (${year}) — ${locationLabel}`,
      titleHi: `${match.sankrantiNameHi} (${year}) — ${locationLabel}`,
      locationLabel,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      specificDetails: [
        { labelEn: 'Solar Sign Entered', labelHi: 'सूर्य प्रवेश राशि', value: match.signName },
        { labelEn: 'Weekday Lord', labelHi: 'वारेश', value: match.weekdayLord },
      ],
      chartDisclaimerEn: 'Monthly solar ingress chart used for seasonal commodity, weather, and regional governance reviews.',
      chartDisclaimerHi: 'मासिक संक्रांति कुंडली ऋतु, वस्तु व क्षेत्रीय प्रशासन की मासिक समीक्षा हेतु प्रयुक्त होती है।',
    };
  }

  if (kind === 'solar_eclipse' || kind === 'lunar_eclipse') {
    const eclipses = computeMediniEclipsesForYear({
      year,
      latitude: lat,
      longitude: lon,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      offsetMinutes: offsetProbe,
    });
    const wanted = eclipses.find((e) => e.kind === kind) || eclipses[0];
    const peakMs = wanted ? wanted.peakMs : Date.UTC(year, 2, 20, 12, 0, 0);
    const snap = computeMediniSnapshot({
      utcMs: peakMs,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return {
      chartId: `medini_${kind}_${year}_${country.countryId}`,
      kind,
      titleEn: wanted
        ? `${kind === 'solar_eclipse' ? 'Solar Eclipse' : 'Lunar Eclipse'} (${wanted.eclipseClass}) · ${wanted.localDateDmy}`
        : `No Eclipse Found in ${year}`,
      titleHi: wanted
        ? `${kind === 'solar_eclipse' ? 'सूर्य ग्रहण' : 'चंद्र ग्रहण'} (${wanted.eclipseClass}) · ${wanted.localDateDmy}`
        : `${year} में ग्रहण नहीं मिला`,
      locationLabel,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      specificDetails: wanted
        ? [
            { labelEn: 'Eclipse Type', labelHi: 'ग्रहण प्रकार', value: wanted.eclipseClass },
            { labelEn: 'Sign & Nakshatra', labelHi: 'राशि व नक्षत्र', value: `${wanted.signName} · ${wanted.nakshatraName}` },
            { labelEn: 'Local Visibility', labelHi: 'स्थानीय दृश्यता', value: wanted.localVisibilityNote },
          ]
        : [],
      chartDisclaimerEn: 'Astronomical eclipse peak time verified mathematically. Regional classical notes depend on local eclipse path.',
      chartDisclaimerHi: 'ग्रहण का परमग्रास समय खगोलीय गणना पर आधारित है; क्षेत्रीय फल दृश्यता पथ पर निर्भर करता है।',
    };
  }

  if (kind === 'planetary_conjunction' || kind === 'planetary_war') {
    const scan = computeConjunctionsAndWarsForYear({
      year,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      offsetMinutes: offsetProbe,
      maxThresholdDeg: kind === 'planetary_war' ? 1.0 : 3.5,
    });
    const ev =
      kind === 'planetary_war'
        ? scan.wars[0]
        : scan.conjunctions[0];
    const evMs =
      ev && 'peakMs' in ev
        ? ev.peakMs
        : ev && 'peakUtcIso' in ev
          ? Date.parse(ev.peakUtcIso)
          : Date.UTC(year, 5, 15, 12, 0, 0);
    const snap = computeMediniSnapshot({
      utcMs: evMs,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
    });
    return {
      chartId: `medini_${kind}_${year}_${country.countryId}`,
      kind,
      titleEn: ev
        ? `${ev.planetA}–${ev.planetB} ${kind === 'planetary_war' ? 'Graha Yuddha' : 'Conjunction'} (${ev.signName})`
        : `${kind === 'planetary_war' ? 'No Graha Yuddha (<1°) in' : 'Reference Snapshot for'} ${year}`,
      titleHi: ev
        ? `${ev.planetA}–${ev.planetB} ${kind === 'planetary_war' ? 'ग्रह युद्ध' : 'युति'} (${ev.signName})`
        : `${year} संदर्भ स्थिति`,
      locationLabel,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      specificDetails: ev
        ? [
            { labelEn: 'Bodies', labelHi: 'ग्रह युग्म', value: `${ev.planetA} + ${ev.planetB}` },
            {
              labelEn: 'Minimum Separation',
              labelHi: 'न्यूनतम अंतर',
              value: `${'minSeparationDeg' in ev ? ev.minSeparationDeg : ev.angularSeparationDeg}°`,
            },
            { labelEn: 'Sign / Nakshatra', labelHi: 'राशि / नक्षत्र', value: `${ev.signName} · ${ev.nakshatraName}` },
          ]
        : [{ labelEn: 'Scan Scope', labelHi: 'परीक्षण सीमा', value: `${year} (<1° 5-Tara Graha threshold)` }],
      chartDisclaimerEn: 'Graha Yuddha strictly evaluates Mars, Mercury, Jupiter, Venus, and Saturn within 1.0° longitude separation.',
      chartDisclaimerHi: 'ग्रह युद्ध केवल मंगल, बुध, गुरु, शुक्र व शनि के मध्य 1° से कम कोणीय अंतर पर लागू होता है।',
    };
  }

  if (kind === 'country_chart') {
    const allCands = [...getCountryChartCandidates(country.countryId), ...(options.customCharts || [])];
    const cand =
      allCands.find((c) => c.chartId === options.countryChartId) ||
      allCands.find((c) => c.countryId === country.countryId) ||
      getCountryChartCandidates('IN')[0];
    const timeHms = cand.localTimeHms || '12:00:00';
    const { utcMs, offsetMinutes } = resolveUtcFromBirth(
      cand.eventDateIso,
      timeHms,
      cand.timezone,
      cand.utcOffsetMinutes
    );
    const snap = computeMediniSnapshot({
      utcMs,
      latitude: cand.latitude,
      longitude: cand.longitude,
      timezone: cand.timezone,
      utcOffsetMinutes: offsetMinutes,
      ayanamsha: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      validationStatus:
        cand.timeReliability === 'exact_recorded' ? 'computed_verified_math' : 'approximate_historical',
    });
    return {
      chartId: `medini_country_${cand.chartId}`,
      kind,
      titleEn: `${cand.labelEn} — ${cand.locationName}`,
      titleHi: `${cand.labelHi} — ${cand.locationName}`,
      locationLabel: cand.locationName,
      provenance: snap.provenance,
      ascendantSignIndex: snap.ascendantSignIndex,
      ascendantSignName: snap.ascendantSignName,
      ascendantDms: snap.ascendantDms,
      mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
      planets: snap.planets,
      grahaYuddhaActive: snap.grahaYuddhaActive,
      specificDetails: [
        { labelEn: 'Event Category', labelHi: 'घटना प्रकार', value: cand.eventType },
        { labelEn: 'Time Reliability', labelHi: 'समय विश्वसनीयता', value: cand.timeReliability },
        { labelEn: 'Historical Source', labelHi: 'ऐतिहासिक स्रोत', value: cand.historicalSource },
      ],
      chartDisclaimerEn: cand.uncertaintyNotesEn,
      chartDisclaimerHi: cand.uncertaintyNotesHi,
    };
  }

  // regional_chart
  const refDate = options.referenceDateIso || `${year}-01-01`;
  const refTime = options.referenceTimeHms || '12:00:00';
  const resolved = resolveUtcFromBirth(refDate, refTime, tz);
  const snap = computeMediniSnapshot({
    utcMs: resolved.utcMs,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    utcOffsetMinutes: resolved.offsetMinutes,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });

  return {
    chartId: `medini_region_${region?.regionId || country.countryId}_${refDate}`,
    kind: 'regional_chart',
    titleEn: `Regional Reference Chart — ${locationLabel}`,
    titleHi: `क्षेत्रीय संदर्भ कुंडली — ${locationLabel}`,
    locationLabel,
    provenance: snap.provenance,
    ascendantSignIndex: snap.ascendantSignIndex,
    ascendantSignName: snap.ascendantSignName,
    ascendantDms: snap.ascendantDms,
    mcSignName: SIGNS[Math.floor(snap.mcSidereal / 30) % 12].name,
    planets: snap.planets,
    grahaYuddhaActive: snap.grahaYuddhaActive,
    specificDetails: [
      { labelEn: 'Region Type', labelHi: 'क्षेत्र प्रकार', value: region?.regionType || 'country_capital' },
      { labelEn: 'Source Registry', labelHi: 'स्रोत', value: region?.sourceName || country.sourceName },
    ],
    chartDisclaimerEn: 'Localized horizon Ascendant/MC calculated for chosen administrative, agricultural, coastal, or border coordinates.',
    chartDisclaimerHi: 'चयनित राज्य, जिला, कृषि, तटीय या सीमा क्षेत्र के निर्देशांकों के अनुसार लग्न व दशम भाव गणना।',
  };
}
