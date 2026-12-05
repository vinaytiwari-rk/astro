import { computeAshtakavarga } from '../../astro/ashtakavarga';
import { SEVEN_PLANETS, SIGNS } from '../../astro/constants';
import type { AyanamsaId, NodeMode, SevenPlanetId } from '../../astro/types';
import { computeMediniSnapshot, type MediniMomentCalculation } from '../astronomy/mediniCalculationEngine';
import { evaluatePartyMomentum, evaluatePersonDecisionWindow } from '../politics/politicalAstroEngine';
import type { PoliticalPartyEntry, PoliticalPersonEntry } from '../politics/politicalCatalog';

export interface MediniAshtakavargaSummary {
  savBySign: Array<{ signName: string; bindus: number }>;
  lagnaBindus: number;
  tenthBindus: number;
  seventhBindus: number;
  strongestSign: string;
  weakestSign: string;
}

export interface MediniTajakaSummary {
  munthaSign: string;
  munthaHouse: number;
  munthaLord: SevenPlanetId;
  munthaLordHouse: number;
  rajyaSahamSign: string;
  arthaSahamSign: string;
}

export function computeMediniAshtakavargaAndTajaka(
  chart: MediniMomentCalculation,
  baseYear: number,
  targetYear: number,
): {
  ashtakavarga: MediniAshtakavargaSummary;
  tajaka: MediniTajakaSummary;
} {
  const signByContributor = { Asc: chart.ascendantSignIndex } as Record<SevenPlanetId | 'Asc', number>;
  for (const p of SEVEN_PLANETS) {
    const body = chart.planets.find((b) => b.id === p);
    signByContributor[p] = body ? body.signIndex : 0;
  }

  const av = computeAshtakavarga(signByContributor);
  const savBySign = av.sarva.map((bindus, idx) => ({
    signName: SIGNS[idx].name,
    bindus,
  }));

  const sorted = [...savBySign].sort((a, b) => b.bindus - a.bindus);
  const lagnaBindus = av.sarva[chart.ascendantSignIndex] ?? 28;
  const tenthBindus = av.sarva[(chart.ascendantSignIndex + 9) % 12] ?? 28;
  const seventhBindus = av.sarva[(chart.ascendantSignIndex + 6) % 12] ?? 28;

  // Tajaka Muntha progression: 1 sign per completed year from base Lagna
  const ageYears = Math.max(0, targetYear - baseYear);
  const munthaSignIdx = (chart.ascendantSignIndex + ageYears) % 12;
  const munthaHouse = ((munthaSignIdx - chart.ascendantSignIndex) % 12 + 12) % 12 + 1;
  const munthaLord = SIGNS[munthaSignIdx].lord as SevenPlanetId;
  const munthaLordBody = chart.planets.find((p) => p.id === munthaLord);

  // Classical Rajya Saham (9L - Saturn + Asc) and Artha Saham (2L - Jupiter + Asc)
  const norm = (x: number) => ((x % 360) + 360) % 360;
  const ascLon = chart.ascendantSidereal;
  const satLon = chart.planets.find((p) => p.id === 'Saturn')?.siderealLongitude ?? 0;
  const jupLon = chart.planets.find((p) => p.id === 'Jupiter')?.siderealLongitude ?? 0;
  const ninthLord = SIGNS[(chart.ascendantSignIndex + 8) % 12].lord;
  const secondLord = SIGNS[(chart.ascendantSignIndex + 1) % 12].lord;
  const ninthLordLon = chart.planets.find((p) => p.id === ninthLord)?.siderealLongitude ?? 0;
  const secondLordLon = chart.planets.find((p) => p.id === secondLord)?.siderealLongitude ?? 0;

  const rajyaSahamLon = norm(ninthLordLon - satLon + ascLon);
  const arthaSahamLon = norm(secondLordLon - jupLon + ascLon);

  return {
    ashtakavarga: {
      savBySign,
      lagnaBindus,
      tenthBindus,
      seventhBindus,
      strongestSign: `${sorted[0].signName} (${sorted[0].bindus})`,
      weakestSign: `${sorted[sorted.length - 1].signName} (${sorted[sorted.length - 1].bindus})`,
    },
    tajaka: {
      munthaSign: SIGNS[munthaSignIdx].name,
      munthaHouse,
      munthaLord,
      munthaLordHouse: munthaLordBody?.houseNumber ?? 1,
      rajyaSahamSign: SIGNS[Math.floor(rajyaSahamLon / 30) % 12].name,
      arthaSahamSign: SIGNS[Math.floor(arthaSahamLon / 30) % 12].name,
    },
  };
}

export interface ElectionSideScore {
  label: string;
  partyStance: string;
  leaderStance: string;
  score: number;
  summaryEn: string;
  summaryHi: string;
}

export interface HeadToHeadElectionReport {
  electionDateIso: string;
  electionLagna: string;
  sideA: ElectionSideScore;
  sideB: ElectionSideScore;
  edgeSummaryEn: string;
  edgeSummaryHi: string;
}

export function evaluateHeadToHeadElection(params: {
  partyA: PoliticalPartyEntry;
  leaderA?: PoliticalPersonEntry;
  partyB: PoliticalPartyEntry;
  leaderB?: PoliticalPersonEntry;
  electionDateIso: string;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
}): HeadToHeadElectionReport {
  const [y, m, d] = params.electionDateIso.split('-').map(Number);
  const targetMs = Date.UTC(y || 2026, (m || 1) - 1, d || 1, 6, 30, 0);
  const snap = computeMediniSnapshot({
    utcMs: targetMs,
    latitude: params.partyA.latitude,
    longitude: params.partyA.longitude,
    timezone: params.partyA.timezone,
    utcOffsetMinutes: params.partyA.offsetMinutes,
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
  });

  const settingsStub = { ayanamsa: params.ayanamsa, nodeMode: params.nodeMode } as const;
  const scoreSide = (party: PoliticalPartyEntry, leader?: PoliticalPersonEntry): ElectionSideScore => {
    const pOut = evaluatePartyMomentum(party, settingsStub as never, targetMs);
    const lOut = leader ? evaluatePersonDecisionWindow(leader, settingsStub as never, targetMs) : null;
    const stanceVal = (st: string) => (st === 'Positive' ? 2 : st === 'Mixed' ? 1 : 0);
    const score = stanceVal(pOut.stance) + (lOut ? stanceVal(lOut.stance) : 1);
    return {
      label: `${party.shortCode}${leader ? ` + ${leader.nameEn}` : ''}`,
      partyStance: pOut.stance,
      leaderStance: lOut ? lOut.stance : 'N/A',
      score,
      summaryEn: `${party.shortCode}: ${pOut.stance}${lOut ? ` · ${leader?.nameEn}: ${lOut.stance}` : ''}`,
      summaryHi: `${party.shortCode}: ${pOut.stance}${lOut ? ` · ${leader?.nameHi}: ${lOut.stance}` : ''}`,
    };
  };

  const sideA = scoreSide(params.partyA, params.leaderA);
  const sideB = scoreSide(params.partyB, params.leaderB);

  const edgeSummaryEn =
    sideA.score > sideB.score
      ? `${sideA.label} holds an astrological edge (${sideA.score} vs ${sideB.score}) on ${params.electionDateIso}.`
      : sideB.score > sideA.score
        ? `${sideB.label} holds an astrological edge (${sideB.score} vs ${sideA.score}) on ${params.electionDateIso}.`
        : `Evenly balanced contest (${sideA.score} vs ${sideB.score}) — coalition & local turnout decisive.`;

  const edgeSummaryHi =
    sideA.score > sideB.score
      ? `${params.electionDateIso} को ${sideA.label} का ज्योतिषीय पलड़ा भारी (${sideA.score} बनाम ${sideB.score})।`
      : sideB.score > sideA.score
        ? `${params.electionDateIso} को ${sideB.label} का ज्योतिषीय पलड़ा भारी (${sideB.score} बनाम ${sideA.score})।`
        : `बराबर की टक्कर (${sideA.score} बनाम ${sideB.score}) — गठबंधन व स्थानीय मतदान निर्णायक।`;

  return {
    electionDateIso: params.electionDateIso,
    electionLagna: snap.ascendantSignName,
    sideA,
    sideB,
    edgeSummaryEn,
    edgeSummaryHi,
  };
}
