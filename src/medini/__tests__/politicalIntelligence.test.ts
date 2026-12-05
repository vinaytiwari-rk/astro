import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveMediniApiUrl } from '../mediniApiBase';
import {
  BUILTIN_POLITICAL_PARTIES,
  BUILTIN_POLITICAL_PERSONS,
  deletePoliticalParty,
  deletePoliticalPerson,
  loadAllPoliticalParties,
  loadAllPoliticalPersons,
  upsertPoliticalParty,
  upsertPoliticalPerson,
} from '../politics/politicalCatalog';
import {
  deleteHistoricalEvent,
  loadHistoricalEvents,
  updateHistoricalEvent,
} from '../events/historicalEventStore';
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
    const dateOnlyParty = BUILTIN_POLITICAL_PARTIES.find((p) => p.partyId === 'IN_INC')!;
    const partyOutlook = evaluatePartyMomentum(dateOnlyParty, TEST_SETTINGS, Date.UTC(2026, 5, 1));
    expect(partyOutlook.referenceAscendant).toBeNull();
    expect(['Positive', 'Mixed', 'Caution']).toContain(partyOutlook.stance);
    expect(partyOutlook.factorsEn.length).toBeGreaterThanOrEqual(1);

    const bjp = BUILTIN_POLITICAL_PARTIES.find((p) => p.partyId === 'IN_BJP')!;
    const bjpOutlook = evaluatePartyMomentum(bjp, TEST_SETTINGS, Date.UTC(2026, 5, 1));
    expect(bjpOutlook.referenceAscendant).toBe('Gemini');

    const modi = BUILTIN_POLITICAL_PERSONS.find((p) => p.personId === 'P_MODI')!;
    expect(modi.birthDateIso.startsWith('1950-09-17')).toBe(true);
    expect(modi.birthPlace).toContain('Vadnagar');
    const leaderOutlook = evaluatePersonDecisionWindow(modi, TEST_SETTINGS, Date.UTC(2026, 5, 1));
    expect(leaderOutlook.referenceAscendant).toBeNull();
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

  describe('Edit and Delete CRUD for Parties, Persons & Historical Events', () => {
    beforeEach(() => {
      const store = new Map<string, string>();
      vi.stubGlobal('localStorage', {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
        clear: () => store.clear(),
      });
    });

    it('supports editing and deleting political parties and persons', () => {
      const bjp = loadAllPoliticalParties().find((p) => p.partyId === 'IN_BJP')!;
      upsertPoliticalParty({ ...bjp, headquartersCity: 'New Delhi HQ' });
      expect(loadAllPoliticalParties().find((p) => p.partyId === 'IN_BJP')?.headquartersCity).toBe('New Delhi HQ');

      deletePoliticalParty('IN_BSP');
      expect(loadAllPoliticalParties().some((p) => p.partyId === 'IN_BSP')).toBe(false);

      const rahul = loadAllPoliticalPersons().find((p) => p.personId === 'P_RAHUL')!;
      upsertPoliticalPerson({ ...rahul, roleEn: 'LoP Lok Sabha (Edited)' });
      expect(loadAllPoliticalPersons().find((p) => p.personId === 'P_RAHUL')?.roleEn).toBe('LoP Lok Sabha (Edited)');

      deletePoliticalPerson('P_STARMER');
      expect(loadAllPoliticalPersons().some((p) => p.personId === 'P_STARMER')).toBe(false);
    });

    it('supports editing and deleting historical events', () => {
      const events = loadHistoricalEvents();
      expect(events.length).toBeGreaterThan(0);
      const target = events[0];

      const updated = updateHistoricalEvent(target.id, { title: 'Updated Event Title', severity: 'critical' });
      const found = updated.find((e) => e.id === target.id);
      expect(found?.title).toBe('Updated Event Title');
      expect(found?.severity).toBe('critical');

      const afterDelete = deleteHistoricalEvent(target.id);
      expect(afterDelete.some((e) => e.id === target.id)).toBe(false);
    });

    it('resolves Medini RSS & API URLs to Vercel origin on mobile Capacitor and keeps relative paths on Vercel', () => {
      const path = '/api/medini/providers?provider=rss&feed=pib_india';
      expect(resolveMediniApiUrl(path, { protocol: 'https:', hostname: 'localhost' })).toBe(
        'https://astrovibeav.vercel.app/api/medini/providers?provider=rss&feed=pib_india',
      );
      expect(resolveMediniApiUrl(path, { protocol: 'capacitor:', hostname: 'localhost' })).toBe(
        'https://astrovibeav.vercel.app/api/medini/providers?provider=rss&feed=pib_india',
      );
      expect(resolveMediniApiUrl(path, { protocol: 'https:', hostname: 'astrovibeav.vercel.app' })).toBe(path);
    });
  });
});
