import { formatDateDmy } from '../../astro/time';
import { resolveMediniApiUrl } from '../mediniApiBase';
import type { PoliticalPartyEntry, PoliticalPersonEntry } from '../politics/politicalCatalog';
import type { RawRssParsedItem } from './globalEventConnectors';
import type { SourceTrustTier } from './eventTaxonomy';

export type PoliticalDecisionCategory =
  | 'policy_bill'
  | 'alliance_split'
  | 'appointment_resignation'
  | 'election_campaign'
  | 'judicial_ec_action'
  | 'general_politics';

export interface PoliticalRssDecision {
  id: string;
  title: string;
  summary: string;
  link?: string;
  publishedAtUtc: string;
  publishedDateDmy: string;
  feedId: string;
  feedLabel: string;
  trustTier: SourceTrustTier;
  decisionCategory: PoliticalDecisionCategory;
  matchedPartyIds: string[];
  matchedPersonIds: string[];
  countryId: string;
}

export interface PoliticalRssFetchResult {
  decisions: PoliticalRssDecision[];
  errors: Array<{ feedId: string; error: string }>;
  fetchedAtUtc: string;
}

const POLITICAL_DECISIONS_STORAGE_KEY = 'av_medini_political_decisions_v1';

export const POLITICAL_RSS_FEEDS: ReadonlyArray<{
  feedId: string;
  labelEn: string;
  labelHi: string;
  trustTier: SourceTrustTier;
}> = [
  {
    feedId: 'pib_india',
    labelEn: 'PIB India Official Press Releases',
    labelHi: 'PIB भारत सरकार आधिकारिक प्रेस विज्ञप्ति',
    trustTier: 'official_agency',
  },
  {
    feedId: 'the_hindu_national',
    labelEn: 'The Hindu National & Politics',
    labelHi: 'द हिंदू राष्ट्रीय व राजनीति',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'the_hindu_international',
    labelEn: 'The Hindu International',
    labelHi: 'द हिंदू अंतरराष्ट्रीय',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'the_hindu_states',
    labelEn: 'The Hindu States Politics',
    labelHi: 'द हिंदू राज्य राजनीति',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'toi_india',
    labelEn: 'Times of India National',
    labelHi: 'टाइम्स ऑफ इंडिया राष्ट्रीय',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'ndtv_india',
    labelEn: 'NDTV India News',
    labelHi: 'NDTV भारत समाचार',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'ndtv_khabar',
    labelEn: 'NDTV Khabar (Hindi)',
    labelHi: 'NDTV खबर (हिंदी)',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'bhaskar_4587',
    labelEn: 'Dainik Bhaskar National (Hindi)',
    labelHi: 'दैनिक भास्कर राष्ट्रीय (हिंदी)',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'bhaskar_1051',
    labelEn: 'Dainik Bhaskar Politics (Hindi)',
    labelHi: 'दैनिक भास्कर राजनीति (हिंदी)',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'google_news_in',
    labelEn: 'Google News India',
    labelHi: 'गूगल न्यूज़ भारत',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'nyt_world',
    labelEn: 'NYTimes World Politics',
    labelHi: 'NYTimes विश्व राजनीति',
    trustTier: 'wire_aggregator',
  },
  {
    feedId: 'bbc_world',
    labelEn: 'BBC World Politics & News',
    labelHi: 'BBC विश्व राजनीति व समाचार',
    trustTier: 'wire_aggregator',
  },
];

export function classifyPoliticalDecisionCategory(text: string): PoliticalDecisionCategory {
  const t = text.toLowerCase();
  if (/(supreme court|high court|election commission|eci|verdict|bail|notice|disqualif|floor test|सुप्रीम कोर्ट|हाई कोर्ट|चुनाव आयोग|फैसला|जमानत)/.test(t)) {
    return 'judicial_ec_action';
  }
  if (/(bill|parliament|lok sabha|rajya sabha|cabinet|ordinance|policy|budget|gst|amendment|act|scheme|संसद|लोकसभा|राज्यसभा|कैबिनेट|विधेयक|बजट|नीति|अध्यादेश)/.test(t)) {
    return 'policy_bill';
  }
  if (/(alliance|coalition|seat-sharing|seat sharing|split|merger|india bloc|nda|tie-up|गठबंधन|सीट बंटवारा|विभाजन|विलय)/.test(t)) {
    return 'alliance_split';
  }
  if (/(resign|resignation|appoint|swearing-in|oath|portfolio|minister|governor|speaker|expelled|इस्तीफा|शपथ|नियुक्ति|मंत्रिमंडल|राज्यपाल)/.test(t)) {
    return 'appointment_resignation';
  }
  if (/(election|poll|manifesto|campaign|candidate|constituency|bypoll|voting|ballot|चुनाव|मतदान|प्रचार|उम्मीदवार|घोषणापत्र)/.test(t)) {
    return 'election_campaign';
  }
  return 'general_politics';
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasAliasMatch(textLower: string, alias: string): boolean {
  const clean = alias.trim().toLowerCase();
  if (!clean) return false;
  if (clean.length <= 4) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(clean)}([^a-z0-9]|$)`, 'i');
    return re.test(textLower);
  }
  return textLower.includes(clean);
}

export function matchPoliticalEntities(
  text: string,
  parties: ReadonlyArray<PoliticalPartyEntry>,
  persons: ReadonlyArray<PoliticalPersonEntry>,
): { matchedPartyIds: string[]; matchedPersonIds: string[] } {
  const lower = text.toLowerCase();
  const matchedPartyIds = new Set<string>();
  const matchedPersonIds = new Set<string>();

  for (const person of persons) {
    if (person.aliases.some((a) => hasAliasMatch(lower, a))) {
      matchedPersonIds.add(person.personId);
      if (person.partyId) matchedPartyIds.add(person.partyId);
    }
  }

  for (const party of parties) {
    if (party.aliases.some((a) => hasAliasMatch(lower, a))) {
      matchedPartyIds.add(party.partyId);
    }
  }

  return {
    matchedPartyIds: Array.from(matchedPartyIds),
    matchedPersonIds: Array.from(matchedPersonIds),
  };
}

function isPoliticsRelevant(text: string, matchedPartyIds: string[], matchedPersonIds: string[]): boolean {
  if (matchedPartyIds.length > 0 || matchedPersonIds.length > 0) return true;
  return /(parliament|cabinet|prime minister|chief minister|election|minister|bill|party|opposition|governor|senate|congress|president|संसद|कैबिनेट|प्रधानमंत्री|मुख्यमंत्री|चुनाव|सरकार|मंत्री|भाजपा|कांग्रेस|विपक्ष)/.test(
    text.toLowerCase(),
  );
}

export function normalizePoliticalRssItems(
  feedId: string,
  items: ReadonlyArray<RawRssParsedItem>,
  parties: ReadonlyArray<PoliticalPartyEntry>,
  persons: ReadonlyArray<PoliticalPersonEntry>,
): PoliticalRssDecision[] {
  const feedMeta = POLITICAL_RSS_FEEDS.find((f) => f.feedId === feedId) || POLITICAL_RSS_FEEDS[0];
  const results: PoliticalRssDecision[] = [];

  items.forEach((item, idx) => {
    const combined = `${item.title || ''} ${item.summary || ''}`;
    const { matchedPartyIds, matchedPersonIds } = matchPoliticalEntities(combined, parties, persons);
    if (!isPoliticsRelevant(combined, matchedPartyIds, matchedPersonIds)) return;

    const parsedMs = item.publishedUtc ? Date.parse(item.publishedUtc) : NaN;
    const publishedAtUtc = Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : new Date().toISOString();
    const publishedDateDmy = formatDateDmy(publishedAtUtc.slice(0, 10));
    const slug = (item.title || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 36);

    const inferredCountry =
      matchedPartyIds.some((id) => id.startsWith('US_'))
        ? 'US'
        : matchedPartyIds.some((id) => id.startsWith('UK_'))
          ? 'GB'
          : 'IN';

    results.push({
      id: `pol-${feedId}-${idx}-${slug}`,
      title: item.title || 'Political Update',
      summary: item.summary || `Political update from ${feedMeta.labelEn}.`,
      link: item.link,
      publishedAtUtc,
      publishedDateDmy,
      feedId,
      feedLabel: feedMeta.labelEn,
      trustTier: feedMeta.trustTier,
      decisionCategory: classifyPoliticalDecisionCategory(combined),
      matchedPartyIds,
      matchedPersonIds,
      countryId: inferredCountry,
    });
  });

  return results;
}

export function loadStoredPoliticalDecisions(): PoliticalRssDecision[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(POLITICAL_DECISIONS_STORAGE_KEY) : null;
    return raw ? (JSON.parse(raw) as PoliticalRssDecision[]) : [];
  } catch {
    return [];
  }
}

export function deletePoliticalDecision(decisionId: string): PoliticalRssDecision[] {
  const next = loadStoredPoliticalDecisions().filter((d) => d.id !== decisionId);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(POLITICAL_DECISIONS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function persistPoliticalDecisions(decisions: PoliticalRssDecision[]): PoliticalRssDecision[] {
  const seen = new Set<string>();
  const deduped: PoliticalRssDecision[] = [];
  for (const d of decisions) {
    const key = d.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(d);
  }
  const sorted = deduped
    .sort((a, b) => Date.parse(b.publishedAtUtc) - Date.parse(a.publishedAtUtc))
    .slice(0, 120);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(POLITICAL_DECISIONS_STORAGE_KEY, JSON.stringify(sorted));
    }
  } catch {
    // ignore storage quota errors
  }
  return sorted;
}

export async function fetchPoliticalRssDecisions(
  parties: ReadonlyArray<PoliticalPartyEntry>,
  persons: ReadonlyArray<PoliticalPersonEntry>,
  feedIds: ReadonlyArray<string> = POLITICAL_RSS_FEEDS.map((f) => f.feedId),
): Promise<PoliticalRssFetchResult> {
  const fetchedAtUtc = new Date().toISOString();
  const collected: PoliticalRssDecision[] = [];
  const errors: Array<{ feedId: string; error: string }> = [];

  const settled = await Promise.allSettled(
    feedIds.map(async (feedId) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const url = resolveMediniApiUrl(`/api/medini/providers?provider=rss&feed=${encodeURIComponent(feedId)}`);
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) {
          errors.push({ feedId, error: `HTTP ${res.status}` });
          return;
        }
        const json = (await res.json()) as { payload?: { items?: RawRssParsedItem[] } };
        const items = json?.payload?.items || [];
        collected.push(...normalizePoliticalRssItems(feedId, items, parties, persons));
      } catch (err) {
        clearTimeout(timer);
        errors.push({
          feedId,
          error: err instanceof Error ? err.message : 'RSS proxy unreachable',
        });
      }
    }),
  );
  void settled;

  const existing = loadStoredPoliticalDecisions();
  const merged = persistPoliticalDecisions([...collected, ...existing]);

  return {
    decisions: merged,
    errors,
    fetchedAtUtc,
  };
}
