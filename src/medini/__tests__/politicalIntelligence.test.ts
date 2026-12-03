import { describe, expect, it } from 'vitest';
import {
  BUILTIN_POLITICAL_PARTIES,
  BUILTIN_POLITICAL_PERSONS,
} from '../politics/politicalCatalog';
import {
  classifyPoliticalDecisionCategory,
  matchPoliticalEntities,
  normalizePoliticalRssItems,
} from '../intelligence/politicalRssEngine';
import {
  evaluateDecisionSnapshot,
  evaluatePartyMomentum,
  evaluatePersonDecisionWindow,
} from '../politics/politicalAstroEngine';
import type { MediniSettings } from '../types';

const TEST_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('Medini Politics, Parties, Leaders & RSS Decisions Engine', () => {
  it('catalogs both national and regional parties and political persons', () => {
    const national = BUILTIN_POLITICAL_PARTIES.filter((p) => p.scope === 'national');
    const regional = BUILTIN_POLITICAL_PARTIES.filter((p) => p.scope === 'regional');
    expect(national.length).toBeGreaterThanOrEqual(6);
    expect(regional.length).toBeGreaterThanOrEqual(10);
    expect(BUILTIN_POLITICAL_PERSONS.length).toBeGreaterThanOrEqual(10);
  });

  it('matches political parties and leaders from RSS text and classifies decisions', () => {
    const sampleItems = [
      {
        title: 'Cabinet clears key Parliament Bill after PM Narendra Modi chairs meeting',
        summary: 'Union Cabinet approved the legislation ahead of the winter session.',
        publishedUtc: '2026-12-03T10:00:00Z',
        link: 'https://example.com/1',
      },
      {
        title: 'DMK and Congress finalize seat-sharing alliance in Tamil Nadu',
        summary: 'M. K. Stalin met state leaders to announce the coalition formula.',
        publishedUtc: '2026-12-03T09:00:00Z',
        link: 'https://example.com/2',
      },
    ];

    const normalized = normalizePoliticalRssItems(
      'the_hindu_national',
      sampleItems,
      BUILTIN_POLITICAL_PARTIES,
      BUILTIN_POLITICAL_PERSONS,
    );

    expect(normalized).toHaveLength(2);
    expect(normalized[0].decisionCategory).toBe('policy_bill');
    expect(normalized[0].matchedPersonIds).toContain('P_MODI');
    expect(normalized[0].matchedPartyIds).toContain('IN_BJP');

    expect(normalized[1].decisionCategory).toBe('alliance_split');
    expect(normalized[1].matchedPartyIds).toContain('IN_DMK');
    expect(normalized[1].matchedPartyIds).toContain('IN_INC');
    expect(normalized[1].matchedPersonIds).toContain('P_STALIN');
  });

  it('respects timePrecision and omits ascendant when birth/founding time is date-only', () => {
    const dateOnlyParty = BUILTIN_POLITICAL_PARTIES.find((p) => p.partyId === 'IN_BJP')!;
    const partyOutlook = evaluatePartyMomentum(dateOnlyParty, TEST_SETTINGS, Date.UTC(2026, 5, 1));
    expect(partyOutlook.referenceAscendant).toBeNull();
    expect(['Positive', 'Mixed', 'Caution']).toContain(partyOutlook.stance);
    expect(partyOutlook.factorsEn.length).toBeGreaterThanOrEqual(1);

    const verifiedOathLeader = BUILTIN_POLITICAL_PERSONS.find((p) => p.personId === 'P_MODI')!;
    const leaderOutlook = evaluatePersonDecisionWindow(verifiedOathLeader, TEST_SETTINGS, Date.UTC(2026, 5, 1));
    expect(leaderOutlook.referenceAscendant).not.toBeNull();
    expect(['Positive', 'Mixed', 'Caution']).toContain(leaderOutlook.stance);
  });

  it('computes decision timing snapshot for RSS items', () => {
    const matched = matchPoliticalEntities(
      'Supreme Court issues notice on Election Commission order',
      BUILTIN_POLITICAL_PARTIES,
      BUILTIN_POLITICAL_PERSONS,
    );
    expect(matched.matchedPartyIds).toEqual([]);
    expect(classifyPoliticalDecisionCategory('Supreme Court issues notice on Election Commission order')).toBe(
      'judicial_ec_action',
    );

    const snap = evaluateDecisionSnapshot(
      {
        id: 'd1',
        title: 'Cabinet clears bill',
        summary: 'Summary',
        publishedAtUtc: '2026-12-03T10:00:00Z',
        publishedDateDmy: '03-12-2026',
        feedId: 'pib_india',
        feedLabel: 'PIB India',
        trustTier: 'official_agency',
        decisionCategory: 'policy_bill',
        matchedPartyIds: ['IN_BJP'],
        matchedPersonIds: ['P_MODI'],
        countryId: 'IN',
      },
      TEST_SETTINGS,
    );
    expect(snap.moonSign.length).toBeGreaterThan(2);
    expect(['Positive', 'Mixed', 'Caution']).toContain(snap.tone);
  });
});
