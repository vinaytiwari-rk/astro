import { SIGNS } from '../constants';
import { expandSookshmaDasha, findActiveDashaPath } from '../dasha';
import { computeDeepGochar } from '../predictions/gocharDeep';
import { formatDateDmy } from '../time';
import type { ChartData, DashaPeriod, NineGrahaId } from '../types';
import { getHousesAspectedByPlanet, getHousesRuledByPlanet } from './planetaryRelationshipEngine';
import { resolveIsoTargetMs } from './combinedEventPredictionEngine';

export type LifeEventCategory =
  | 'marriage'
  | 'job_switch'
  | 'promotion'
  | 'childbirth'
  | 'property_vehicle'
  | 'accident'
  | 'illness'
  | 'foreign_travel'
  | 'family_event';

export interface LoggedLifeEvent {
  id: string;
  category: LifeEventCategory;
  title: string;
  dateIso: string; // YYYY-MM-DD
  notes?: string;
}

export interface LifeEventCategoryMeta {
  id: LifeEventCategory;
  labelEn: string;
  labelHi: string;
  targetHouses: number[];
  karakas: NineGrahaId[];
}

export const LIFE_EVENT_CATEGORIES: LifeEventCategoryMeta[] = [
  { id: 'marriage', labelEn: 'Marriage / Engagement', labelHi: 'विवाह / सगाई', targetHouses: [7, 2, 11], karakas: ['Venus', 'Jupiter'] },
  { id: 'job_switch', labelEn: 'Job Start or Change', labelHi: 'नौकरी लगना / बदलना', targetHouses: [10, 6, 3], karakas: ['Saturn', 'Mercury', 'Sun'] },
  { id: 'promotion', labelEn: 'Promotion / Status Rise', labelHi: 'पदोन्नति / सम्मान', targetHouses: [10, 11, 9], karakas: ['Sun', 'Jupiter'] },
  { id: 'childbirth', labelEn: 'Childbirth / Progeny', labelHi: 'संतान प्राप्ति', targetHouses: [5, 9, 2], karakas: ['Jupiter', 'Moon'] },
  { id: 'property_vehicle', labelEn: 'House / Vehicle Purchase', labelHi: 'मकान / वाहन खरीद', targetHouses: [4, 11, 2], karakas: ['Mars', 'Venus'] },
  { id: 'accident', labelEn: 'Accident / Sudden Crisis', labelHi: 'दुर्घटना / आकस्मिक संकट', targetHouses: [8, 6, 1, 12], karakas: ['Mars', 'Rahu', 'Saturn'] },
  { id: 'illness', labelEn: 'Health Event / Recovery', labelHi: 'बीमारी / उपचार', targetHouses: [6, 8, 12, 1], karakas: ['Saturn', 'Mars', 'Sun'] },
  { id: 'foreign_travel', labelEn: 'Foreign Travel / Relocation', labelHi: 'विदेश यात्रा / प्रवास', targetHouses: [12, 9, 3], karakas: ['Rahu', 'Moon', 'Saturn'] },
  { id: 'family_event', labelEn: 'Major Family Milestone', labelHi: 'पारिवारिक घटना', targetHouses: [2, 4, 9], karakas: ['Moon', 'Jupiter', 'Venus'] },
];

export interface AnalyzedLifeEvent {
  event: LoggedLifeEvent;
  categoryMeta: LifeEventCategoryMeta;
  dateFormatted: string;
  dashaPath: {
    mahadasha: DashaPeriod | null;
    antardasha: DashaPeriod | null;
    pratyantardasha: DashaPeriod | null;
    sookshma: DashaPeriod | null;
  };
  jupiterHouseFromLagna: number;
  jupiterHouseFromMoon: number;
  saturnHouseFromLagna: number;
  saturnHouseFromMoon: number;
  rahuHouseFromLagna: number;
  doubleTransitOnTargetHouse: boolean;
  activatedSignalsEn: string[];
  activatedSignalsHi: string[];
  alignmentScore: number; // 0..100
}

export interface ResearchCorrelationSummary {
  analyzedEvents: AnalyzedLifeEvent[];
  averageAlignment: number;
  topDashaLords: Array<{ lord: NineGrahaId; count: number }>;
  topTargetHousesHit: Array<{ house: number; signName: string; count: number }>;
  doubleTransitHitRatePct: number;
}

export function analyzeLifeEventTiming(
  chart: ChartData,
  event: LoggedLifeEvent
): AnalyzedLifeEvent {
  const categoryMeta =
    LIFE_EVENT_CATEGORIES.find((c) => c.id === event.category) ?? LIFE_EVENT_CATEGORIES[0];
  const targetMs = resolveIsoTargetMs(event.dateIso, chart.offsetMinutesUsed);
  const path = findActiveDashaPath(chart.vimshottari, targetMs);
  const mahadasha = path[0] ?? chart.vimshottari[0] ?? null;
  const antardasha = path[1] ?? null;
  const pratyantardasha = path[2] ?? null;
  let sookshma: DashaPeriod | null = null;
  if (pratyantardasha) {
    const sub = expandSookshmaDasha(pratyantardasha);
    sookshma = sub.find((s) => targetMs >= s.startMs && targetMs < s.endMs) ?? sub[0] ?? null;
  }

  const gochar = computeDeepGochar(chart, event.dateIso);
  const jup = gochar.items.find((i) => i.planet === 'Jupiter');
  const sat = gochar.items.find((i) => i.planet === 'Saturn');
  const rah = gochar.items.find((i) => i.planet === 'Rahu');

  const lagnaSignIdx = chart.ascendant.signIndex;
  const activatedSignalsEn: string[] = [];
  const activatedSignalsHi: string[] = [];
  let score = 30;

  const evalDashaMatch = (p: DashaPeriod | null, tier: string, pts: number) => {
    if (!p) return;
    const lord = p.lord as NineGrahaId;
    const body = chart.planets.find((b) => b.id === lord);
    const ruled = getHousesRuledByPlanet(lagnaSignIdx, lord);
    const aspected = body ? getHousesAspectedByPlanet(body.rasiHouseNumber, lord) : [];
    const hitHouses = new Set<number>([
      ...(body ? [body.rasiHouseNumber] : []),
      ...ruled,
      ...aspected,
    ]);
    const matchingHouses = categoryMeta.targetHouses.filter((h) => hitHouses.has(h));
    if (matchingHouses.length > 0 || categoryMeta.karakas.includes(lord)) {
      score += pts;
      activatedSignalsEn.push(
        `${tier} Lord ${lord} activates House(s) ${matchingHouses.length > 0 ? matchingHouses.join(', ') : 'Karaka'}`
      );
      activatedSignalsHi.push(
        `${tier} स्वामी ${lord} ने भाव ${matchingHouses.length > 0 ? matchingHouses.join(', ') : 'कारक'} को सक्रिय किया`
      );
    }
  };

  evalDashaMatch(mahadasha, 'Mahadasha', 20);
  evalDashaMatch(antardasha, 'Antardasha', 20);
  evalDashaMatch(pratyantardasha, 'Pratyantardasha', 10);

  const doubleTransitOnTargetHouse = gochar.doubleTransitHouses.some((dt) =>
    categoryMeta.targetHouses.includes(dt.house)
  );
  if (doubleTransitOnTargetHouse) {
    score += 20;
    activatedSignalsEn.push(
      `Jupiter & Saturn Double Transit converged directly over Houses ${categoryMeta.targetHouses.join('/')}`
    );
    activatedSignalsHi.push(
      `गुरु एवं शनि का द्वि-गोचर सीधे भाव ${categoryMeta.targetHouses.join('/')} पर सक्रिय था`
    );
  } else {
    if (jup && categoryMeta.targetHouses.includes(jup.houseFromLagna)) {
      score += 10;
      activatedSignalsEn.push(`Transit Jupiter occupied House ${jup.houseFromLagna}`);
      activatedSignalsHi.push(`गोचर गुरु भाव ${jup.houseFromLagna} में संचरण कर रहे थे`);
    }
    if (sat && categoryMeta.targetHouses.includes(sat.houseFromLagna)) {
      score += 10;
      activatedSignalsEn.push(`Transit Saturn occupied House ${sat.houseFromLagna}`);
      activatedSignalsHi.push(`गोचर शनि भाव ${sat.houseFromLagna} में संचरण कर रहे थे`);
    }
  }

  return {
    event,
    categoryMeta,
    dateFormatted: formatDateDmy(event.dateIso),
    dashaPath: { mahadasha, antardasha, pratyantardasha, sookshma },
    jupiterHouseFromLagna: jup?.houseFromLagna ?? 1,
    jupiterHouseFromMoon: jup?.houseFromMoon ?? 1,
    saturnHouseFromLagna: sat?.houseFromLagna ?? 1,
    saturnHouseFromMoon: sat?.houseFromMoon ?? 1,
    rahuHouseFromLagna: rah?.houseFromLagna ?? 1,
    doubleTransitOnTargetHouse,
    activatedSignalsEn:
      activatedSignalsEn.length > 0
        ? activatedSignalsEn
        : ['General Dasha transition & fast-moving inner Graha trigger active'],
    activatedSignalsHi:
      activatedSignalsHi.length > 0
        ? activatedSignalsHi
        : ['दशा संधि व तीव्र गति ग्रह गोचर द्वारा संयोग निर्मित हुआ'],
    alignmentScore: Math.min(100, Math.max(25, score)),
  };
}

export function summarizeLifeEventsResearch(
  chart: ChartData,
  events: LoggedLifeEvent[]
): ResearchCorrelationSummary {
  const analyzedEvents = events.map((ev) => analyzeLifeEventTiming(chart, ev));
  if (analyzedEvents.length === 0) {
    return {
      analyzedEvents: [],
      averageAlignment: 0,
      topDashaLords: [],
      topTargetHousesHit: [],
      doubleTransitHitRatePct: 0,
    };
  }

  const dashaCounts = new Map<NineGrahaId, number>();
  const houseCounts = new Map<number, number>();
  let dtHits = 0;
  let scoreSum = 0;

  for (const item of analyzedEvents) {
    scoreSum += item.alignmentScore;
    if (item.doubleTransitOnTargetHouse) dtHits++;
    const md = item.dashaPath.mahadasha?.lord as NineGrahaId | undefined;
    const ad = item.dashaPath.antardasha?.lord as NineGrahaId | undefined;
    if (md) dashaCounts.set(md, (dashaCounts.get(md) ?? 0) + 1);
    if (ad) dashaCounts.set(ad, (dashaCounts.get(ad) ?? 0) + 1);
    for (const h of item.categoryMeta.targetHouses) {
      houseCounts.set(h, (houseCounts.get(h) ?? 0) + 1);
    }
  }

  const topDashaLords = Array.from(dashaCounts.entries())
    .map(([lord, count]) => ({ lord, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topTargetHousesHit = Array.from(houseCounts.entries())
    .map(([house, count]) => ({
      house,
      signName: SIGNS[(chart.ascendant.signIndex + house - 1) % 12].name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    analyzedEvents,
    averageAlignment: Math.round(scoreSum / analyzedEvents.length),
    topDashaLords,
    topTargetHousesHit,
    doubleTransitHitRatePct: Math.round((dtHits / analyzedEvents.length) * 100),
  };
}
