import { describe, expect, it } from 'vitest';
import { computeCountrySimpleOutlook, MAIN_PREDICTION_COUNTRIES } from '../forecasts/countryOutlookEngine';

describe('Medini Dynamic Forecasts & Kurma Vibhaga Sensitivity', () => {
  const india = MAIN_PREDICTION_COUNTRIES.find((c) => c.countryId === 'IN')!;

  it('produces distinct Daily, Weekly, Monthly & Annual regional/weather outputs for India', () => {
    const outlook = computeCountrySimpleOutlook({
      country: india,
      utcMs: Date.UTC(2026, 11, 14, 6, 0, 0),
    });

    expect(outlook.daily.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.weekly.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.monthly.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.annual.sections.length).toBeGreaterThanOrEqual(5);

    const dailyRegions = outlook.daily.sections[2].detailEn;
    const annualRegions = outlook.annual.sections[2].detailEn;
    expect(dailyRegions).not.toEqual(annualRegions);

    // Sapta-Nadi Chakra should be included in weather items
    expect(outlook.daily.sections[1].items?.[0]?.labelEn).toContain('Sapta-Nadi Chakra');
  });

  it('changes weather, seasonal & planetary digest dynamically across winter vs summer dates', () => {
    const winter = computeCountrySimpleOutlook({
      country: india,
      utcMs: Date.UTC(2026, 11, 14, 6, 0, 0), // Dec -> Winter
    });
    const summer = computeCountrySimpleOutlook({
      country: india,
      utcMs: Date.UTC(2026, 4, 20, 6, 0, 0), // May -> Summer
    });

    const winterWeather = winter.daily.sections[1].items?.map((i) => i.textEn).join(' ') ?? '';
    const summerWeather = summer.daily.sections[1].items?.map((i) => i.textEn).join(' ') ?? '';

    expect(winterWeather).toContain('Winter');
    expect(summerWeather).toContain('Summer');
    expect(winterWeather).not.toEqual(summerWeather);
  });
});
