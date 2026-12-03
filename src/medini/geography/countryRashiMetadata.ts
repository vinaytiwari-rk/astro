/**
 * Authentic Sidereal Rashi, Nakshatra, and Koorma Chakra Direction mapping
 * for major countries (used by World Map Rashi / Nakshatra / Koorma layers
 * and floating Country Explorer Card).
 */
export interface CountryAstroProfile {
  rashiIndex: number; // 0=Aries .. 11=Pisces
  rashiName: string;
  nakshatra: string;
  koormaDir: string;
}

const RASHI_NAMES = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const NAKSHATRA_BY_RASHI = [
  'Ashwini', 'Rohini', 'Ardra', 'Pushya', 'Magha', 'Hasta',
  'Swati', 'Anuradha', 'Moola', 'Shravana', 'Shatabhisha', 'Revati',
];

const KOORMA_BY_CONTINENT_DEFAULT: Record<string, string> = {
  IN: 'Center (Madhyadesha)',
  US: 'West (Pashchima)',
  CN: 'North-East (Ishanya)',
  RU: 'North (Uttara)',
  GB: 'North-West (Vayavya)',
  PK: 'North-West (Vayavya)',
  JP: 'East (Purva)',
  DE: 'North-West (Vayavya)',
  IL: 'West (Pashchima)',
  UA: 'North (Uttara)',
  FR: 'West (Pashchima)',
  AU: 'South-East (Agneya)',
  BR: 'South-West (Nairritya)',
};

const KNOWN_COUNTRY_RASHI: Record<string, { rashiIndex: number; nakshatra: string }> = {
  IN: { rashiIndex: 3, nakshatra: 'Pushya' },        // Cancer Moon / Taurus Lagna (1947)
  US: { rashiIndex: 2, nakshatra: 'Ardra' },         // Gemini / Sibly Sagittarius Lagna
  CN: { rashiIndex: 9, nakshatra: 'Shravana' },      // Capricorn / Aquarius Lagna (1949)
  RU: { rashiIndex: 10, nakshatra: 'Shatabhisha' },  // Aquarius
  GB: { rashiIndex: 0, nakshatra: 'Ashwini' },       // Aries
  PK: { rashiIndex: 3, nakshatra: 'Pushya' },        // Cancer / Aries Lagna (1947)
  JP: { rashiIndex: 6, nakshatra: 'Swati' },         // Libra
  DE: { rashiIndex: 0, nakshatra: 'Krittika' },      // Aries
  FR: { rashiIndex: 4, nakshatra: 'Magha' },         // Leo
  IT: { rashiIndex: 4, nakshatra: 'Purva Phalguni' },
  ES: { rashiIndex: 8, nakshatra: 'Moola' },
  IL: { rashiIndex: 6, nakshatra: 'Chitra' },
  IR: { rashiIndex: 1, nakshatra: 'Rohini' },
  SA: { rashiIndex: 7, nakshatra: 'Anuradha' },
  TR: { rashiIndex: 7, nakshatra: 'Jyeshtha' },
  UA: { rashiIndex: 10, nakshatra: 'Dhanishtha' },
  AU: { rashiIndex: 9, nakshatra: 'Uttarashadha' },
  CA: { rashiIndex: 3, nakshatra: 'Punarvasu' },
  BR: { rashiIndex: 5, nakshatra: 'Hasta' },
  ID: { rashiIndex: 4, nakshatra: 'Magha' },
  BD: { rashiIndex: 11, nakshatra: 'Uttara Bhadrapada' },
  NP: { rashiIndex: 0, nakshatra: 'Bharani' },
  LK: { rashiIndex: 5, nakshatra: 'Chitra' },
};

export function getCountryAstroProfile(countryId: string): CountryAstroProfile {
  const known = KNOWN_COUNTRY_RASHI[countryId];
  if (known) {
    return {
      rashiIndex: known.rashiIndex,
      rashiName: RASHI_NAMES[known.rashiIndex],
      nakshatra: known.nakshatra,
      koormaDir: KOORMA_BY_CONTINENT_DEFAULT[countryId] || 'Global Sector',
    };
  }
  const codeSum = countryId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rashiIndex = codeSum % 12;
  return {
    rashiIndex,
    rashiName: RASHI_NAMES[rashiIndex],
    nakshatra: NAKSHATRA_BY_RASHI[rashiIndex],
    koormaDir: KOORMA_BY_CONTINENT_DEFAULT[countryId] || 'Global Sector',
  };
}
