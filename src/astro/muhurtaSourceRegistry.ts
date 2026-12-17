import type { MuhurtaPurpose } from './muhurtaFinder';

export type MuhurtaSourceStatus = 'primary-text-reference' | 'astronomical-definition' | 'tradition-dependent' | 'needs-edition-check';

export interface MuhurtaSourceReference {
  title: string;
  section: string;
  verse?: string;
  url: string;
  status: MuhurtaSourceStatus;
  note: string;
}

/**
 * Evidence registry for purpose-specific Muhurta rules.
 * A citation here identifies a textual passage; it does not assert that every
 * existing PURPOSE_META array has been faithfully transcribed from that passage.
 * Rule-level validation requires a separate mapping from each condition to the
 * exact Sanskrit words, edition/page, interpretation and regional tradition.
 */
export const PURPOSE_SOURCE_REFERENCES: Partial<Record<MuhurtaPurpose, MuhurtaSourceReference[]>> = {
  nishkramana: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.15',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'needs-edition-check',
    note: 'Materially conflicting witnesses: the university scan/VedicPupil give a combined cradle and fourth-month/travel-time reading; Astro-Fusion reports a distinct third-month Śukla-night reading attributed to a Joshi edition. Do not merge variants or apply hard filters until the selected print edition/recension is identified.',
  }],
  mundan: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.31–5.34',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'needs-edition-check',
    note: '5.31 gives year, tithi, Uttarāyaṇa, weekday, nakṣatra-class, Lagna/Navāṃśa and eighth-house conditions; 5.32 is a Tara/Chandra exception; 5.33–5.34 add maternal/eldest-child and ancillary grooming restrictions. The compressed Lagna compound and source edition require collation before implementation.',
  }],
  pumsavana: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.10',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'primary-text-reference',
    note: 'Verse gives the third-month timing for puṃsavana and describes a later Viṣṇu worship rule. The preceding-factor cross-reference must be resolved from the full chapter before encoding all filters.',
  }],
  jatakarma: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.11',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'primary-text-reference',
    note: 'Describes tithi/day/nakṣatra conditions for jāta-karma and related infant rites; the verse groups several rites and should not be assumed to define every rite identically.',
  }],
  annaprashana: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: 'Annaprāśana passage; exact verse number to be checked against the selected edition',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'needs-edition-check',
    note: 'The available transcription contains a dedicated first-feeding rule, but its exact verse numbering and variant readings must be confirmed before importing a machine rule.',
  }],
  vidyarambha: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.37',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'primary-text-reference',
    note: 'Specifies fifth-year timing, a set of tithis/nakṣatras, a good non-movable lagna and benefic weekday. This is direct evidence that lagna is part of the rule, not merely display metadata.',
  }],
  upanayana: [{
    title: 'Muhūrta Cintāmaṇi — Saṃskāra Prakaraṇa',
    section: 'Chapter 5',
    verse: '5.39–5.40',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'primary-text-reference',
    note: 'Includes age conventions and tithi/nakṣatra/weekday/time-of-day conditions. Social-varṇa prescriptions are historically situated and must not be silently turned into modern eligibility restrictions.',
  }],
  marriage: [{
    title: 'Muhūrta Cintāmaṇi — Vivāha Prakaraṇa',
    section: 'Vivāha Prakaraṇa (Chapter 6)',
    verse: '6.94 (passage on assessing the strength of Venus, Sun, lagna, 7th lord and Moon)',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'primary-text-reference',
    note: 'This passage identifies marriage-related significators whose strength should be assessed. It is not, by itself, a complete list of marriage dates or exclusions.',
  }],
  vadhu_pravesh: [{
    title: 'Muhūrta Cintāmaṇi — Vivāha Prakaraṇa',
    section: 'Chapter 6',
    verse: 'Bride-entry passage; verify exact verse number and variant reading in the selected edition',
    url: 'https://karmasakha.com/texts/muhurta-chintamani',
    status: 'needs-edition-check',
    note: 'The e-text contains a bride-entry rule and explicitly records a variant reading. Do not encode the weekday/nakṣatra list until the printed reading is checked.',
  }],
};

export const PANCHANGA_ASTRONOMY_SOURCE: MuhurtaSourceReference = {
  title: 'Rashtriya Panchang — Positional Astronomy and Panchanga Explanation',
  section: 'Explanation: tithi, nakṣatra, yoga, karaṇa and sunrise/sunset conventions',
  url: 'https://packolkata.imd.gov.in/panchang/en/explanation',
  status: 'astronomical-definition',
  note: 'Official IMD explanation of the astronomical definitions and timing conventions. It validates computation definitions, not the ritual-specific auspiciousness rules.',
};

export const GENERAL_MUHURTA_SOURCE_POLICY = {
  requireLocalSunriseSunset: true,
  requireCandidateTimeEvaluation: true,
  requirePurposeSpecificRule: true,
  requireEditionAndVerseForHardExclusion: true,
  allowUncitedHardExclusion: false,
  note: 'A source reference is not sufficient by itself: each implemented filter must cite the exact textual condition and record its interpretation and tradition.',
} as const;