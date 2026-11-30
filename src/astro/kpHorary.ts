import { NAKSHATRAS, SIGNS, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './constants';
import { formatDms } from './time';
import type { NineGrahaId, SevenPlanetId } from './types';

export interface KpHoraryEntry {
  horaryNumber: number; // 1 to 249
  signIndex: number;
  signName: string;
  signLord: SevenPlanetId;
  nakshatraIndex: number;
  nakshatraName: string;
  nakshatraLord: NineGrahaId;
  subLord: NineGrahaId;
  fromDeg: number;
  toDeg: number;
  fromDms: string;
  toDms: string;
  spanDms: string;
}

// Generate the authentic 249 KP Horary Subdivisions
export function generateKp249Table(): KpHoraryEntry[] {
  const table: KpHoraryEntry[] = [];
  const nakSpan = 360 / 27; // 13° 20' = 13.3333333333°
  let horaryNumber = 1;

  for (let nakIdx = 0; nakIdx < 27; nakIdx++) {
    const nakStartDeg = nakIdx * nakSpan;
    const nakLord = VIMSHOTTARI_ORDER[nakIdx % 9];
    const nakLordIdx = VIMSHOTTARI_ORDER.indexOf(nakLord);

    let subCursorDeg = nakStartDeg;

    for (let subIdx = 0; subIdx < 9; subIdx++) {
      const currentSubLord = VIMSHOTTARI_ORDER[(nakLordIdx + subIdx) % 9];
      const subYears = VIMSHOTTARI_YEARS[currentSubLord];
      const subSpanDeg = nakSpan * (subYears / 120);
      let subEndDeg = subCursorDeg + subSpanDeg;

      // Check sign boundary crossing (every 30°)
      const currentSignIdx = Math.floor(subCursorDeg / 30);
      const nextSignBoundary = (currentSignIdx + 1) * 30;

      if (subEndDeg > nextSignBoundary && currentSignIdx < 11 && Math.abs(subEndDeg - nextSignBoundary) > 1e-7) {
        // Sub spans across sign boundary: split into two entries
        // Part 1: in current sign up to boundary
        const sign1 = SIGNS[currentSignIdx];
        table.push({
          horaryNumber,
          signIndex: currentSignIdx,
          signName: sign1.name,
          signLord: sign1.lord,
          nakshatraIndex: nakIdx,
          nakshatraName: NAKSHATRAS[nakIdx].name,
          nakshatraLord: nakLord,
          subLord: currentSubLord,
          fromDeg: subCursorDeg,
          toDeg: nextSignBoundary,
          fromDms: formatDms(subCursorDeg % 30),
          toDms: formatDms(30),
          spanDms: formatDms(nextSignBoundary - subCursorDeg),
        });
        horaryNumber++;

        // Part 2: in next sign from boundary to subEndDeg
        const nextSignIdx = currentSignIdx + 1;
        const sign2 = SIGNS[nextSignIdx];
        table.push({
          horaryNumber,
          signIndex: nextSignIdx,
          signName: sign2.name,
          signLord: sign2.lord,
          nakshatraIndex: nakIdx,
          nakshatraName: NAKSHATRAS[nakIdx].name,
          nakshatraLord: nakLord,
          subLord: currentSubLord,
          fromDeg: nextSignBoundary,
          toDeg: subEndDeg,
          fromDms: formatDms(0),
          toDms: formatDms(subEndDeg % 30),
          spanDms: formatDms(subEndDeg - nextSignBoundary),
        });
        horaryNumber++;
      } else {
        const sign = SIGNS[currentSignIdx];
        table.push({
          horaryNumber,
          signIndex: currentSignIdx,
          signName: sign.name,
          signLord: sign.lord,
          nakshatraIndex: nakIdx,
          nakshatraName: NAKSHATRAS[nakIdx].name,
          nakshatraLord: nakLord,
          subLord: currentSubLord,
          fromDeg: subCursorDeg,
          toDeg: Math.min(360, subEndDeg),
          fromDms: formatDms(subCursorDeg % 30),
          toDms: formatDms(Math.min(30, (subEndDeg % 30) || 30)),
          spanDms: formatDms(subSpanDeg),
        });
        horaryNumber++;
      }

      subCursorDeg = subEndDeg;
    }
  }

  return table;
}

const CACHED_249 = generateKp249Table();

export function lookupKpHorary(num: number): KpHoraryEntry | undefined {
  if (num < 1 || num > 249) return undefined;
  return CACHED_249[num - 1];
}
