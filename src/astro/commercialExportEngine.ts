import { computeBhriguChakraReport } from './bhriguChakraEngine';
import { computeAyurvedicPrakriti } from './ayurvedicPrakritiEngine';
import { computeWesternHellenisticPro } from './westernHellenisticPro';
import { formatDateDmy, formatOffsetString } from './time';
import type { BirthInput, ChartData } from './types';

/**
 * Exports a BirthInput profile into Jagannatha Hora (.jhd) format.
 * JHora format: Month, Day, Year, Time (HH.MMSS), TZ (-hrs east), Lon (-deg east), Lat (+deg north)...
 */
export function exportToJhd(input: BirthInput): string {
  const [yStr, mStr, dStr] = input.date.split('-');
  const [hhStr, mmStr, ssStr = '00'] = input.time.split(':');
  const month = parseInt(mStr, 10) || 1;
  const day = parseInt(dStr, 10) || 1;
  const year = parseInt(yStr, 10) || 1990;
  const hh = parseInt(hhStr, 10) || 12;
  const mm = String(parseInt(mmStr, 10) || 0).padStart(2, '0');
  const ss = String(parseInt(ssStr, 10) || 0).padStart(2, '0');
  const jhTime = `${hh}.${mm}${ss}`;

  const offsetMin = input.utcOffsetMinutes ?? 330;
  // JHora uses negative hours for East of Greenwich (e.g. India +5:30 -> -5.30)
  const sign = offsetMin >= 0 ? '-' : '';
  const absM = Math.abs(offsetMin);
  const tzH = Math.floor(absM / 60);
  const tzM = String(absM % 60).padStart(2, '0');
  const jhTz = `${sign}${tzH}.${tzM}`;

  const fmtCoord = (val: number, invertEast: boolean) => {
    const v = invertEast ? -val : val;
    const s = v < 0 ? '-' : '';
    const abs = Math.abs(v);
    const d = Math.floor(abs);
    const m = Math.round((abs - d) * 60);
    return `${s}${d}.${String(m).padStart(2, '0')}`;
  };

  const lines = [
    String(month),
    String(day),
    String(year),
    jhTime,
    jhTz,
    fmtCoord(input.longitude, true),
    fmtCoord(input.latitude, false),
    '0.00',
    '0.00',
    '0.00',
    '0',
    '108',
    input.city || 'Unknown',
    'India',
    `# ${input.name}`,
  ];
  return lines.join('\r\n');
}

/**
 * Parses a Jagannatha Hora (.jhd) file into a BirthInput.
 */
export function parseFromJhd(rawText: string, fallbackName = 'JHora Import'): BirthInput | null {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim());
  if (lines.length < 7) return null;

  const month = parseInt(lines[0], 10);
  const day = parseInt(lines[1], 10);
  const year = parseInt(lines[2], 10);
  if (!month || !day || !year || month < 1 || month > 12 || day < 1 || day > 31) return null;

  // Time: HH.MMSS or HH.MM
  const [tH, tDec = '0000'] = lines[3].split('.');
  const hh = String(Math.max(0, Math.min(23, parseInt(tH, 10) || 0))).padStart(2, '0');
  const paddedDec = tDec.padEnd(4, '0');
  const mm = paddedDec.slice(0, 2);
  const ss = paddedDec.slice(2, 4);

  // TZ: negative = East in JHora
  const tzRaw = parseFloat(lines[4]);
  const tzNeg = lines[4].startsWith('-');
  const [tzHStr, tzMStr = '00'] = lines[4].replace(/^[+-]/, '').split('.');
  const tzMins = (parseInt(tzHStr, 10) || 0) * 60 + (parseInt(tzMStr.padEnd(2, '0').slice(0, 2), 10) || 0);
  const utcOffsetMinutes = Number.isNaN(tzRaw) ? 330 : (tzNeg ? tzMins : -tzMins);

  // Lon (negative = East in JHora) & Lat
  const parseCoord = (s: string, invert: boolean) => {
    const neg = s.startsWith('-');
    const [dS, mS = '00'] = s.replace(/^[+-]/, '').split('.');
    const d = parseInt(dS, 10) || 0;
    const m = parseInt(mS.padEnd(2, '0').slice(0, 2), 10) || 0;
    const val = d + m / 60;
    const signed = neg ? -val : val;
    return Math.round((invert ? -signed : signed) * 10000) / 10000;
  };

  const longitude = parseCoord(lines[5], true);
  const latitude = parseCoord(lines[6], false);
  const city = lines[12] && !lines[12].startsWith('#') ? lines[12] : 'Imported Location';
  const nameLine = lines.find((l) => l.startsWith('#'));
  const name = nameLine ? nameLine.replace(/^#\s*/, '').trim() || fallbackName : fallbackName;

  return {
    id: `jhd-${Date.now()}`,
    name,
    gender: 'other',
    date: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    time: `${hh}:${mm}:${ss}`,
    city,
    latitude,
    longitude,
    timezone: `UTC${formatOffsetString(utcOffsetMinutes)}`,
    utcOffsetMinutes,
  };
}

/**
 * Generates an RFC-5545 (.ics) calendar export of upcoming 24-month Vimshottari Antardasha
 * transitions for Google/Apple Calendar import.
 */
export function exportDashasToIcs(chart: ChartData, monthsAhead = 36): string {
  const nowMs = Date.now();
  const endHorizon = nowMs + monthsAhead * 30.4375 * 86_400_000;
  const events: string[] = [];

  const toIcsDate = (ms: number) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');

  for (const md of chart.vimshottari) {
    for (const ad of md.children ?? []) {
      if (ad.startMs >= nowMs && ad.startMs <= endHorizon) {
        const dt = toIcsDate(ad.startMs);
        events.push(
          [
            'BEGIN:VEVENT',
            `UID:av-dasha-${md.lord}-${ad.lord}-${dt}@astrovibe.app`,
            `DTSTART;VALUE=DATE:${dt}`,
            `SUMMARY:${chart.input.name}: ${md.lord}-${ad.lord} Antardasha Begins`,
            `DESCRIPTION:Vimshottari ${md.lord} Mahadasha / ${ad.lord} Antardasha starts on ${formatDateDmy(ad.startMs)}.`,
            'END:VEVENT',
          ].join('\r\n'),
        );
      }
    }
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AV Astro Vibe//Jyotish Hora//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export interface BrandedPdfOptions {
  clinicName: string;
  astrologerName: string;
  contactInfo: string;
  includeBhrigu: boolean;
  includePrakriti: boolean;
  includeWesternHellenistic: boolean;
  includePinda: boolean;
}

/**
 * Generates a clean, self-contained commercial HTML report ready for Print/Save-as-PDF.
 */
export function buildBrandedCommercialReportHtml(chart: ChartData, opts: BrandedPdfOptions): string {
  const bhrigu = opts.includeBhrigu ? computeBhriguChakraReport(chart) : null;
  const prakriti = opts.includePrakriti ? computeAyurvedicPrakriti(chart) : null;
  const wh = opts.includeWesternHellenistic ? computeWesternHellenisticPro(chart) : null;

  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(opts.clinicName)} - ${esc(chart.input.name)}</title>
<style>
  body { font-family: Georgia, serif; color: #1e293b; margin: 28px; line-height: 1.5; }
  .header { border-bottom: 3px solid #9a3412; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; }
  .clinic { font-size: 22px; font-weight: bold; color: #7c2d12; }
  .meta { font-size: 12px; color: #475569; text-align: right; }
  .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin-bottom: 14px; }
  h2 { font-size: 15px; color: #7c2d12; margin: 0 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { border: 1px solid #e2e8f0; padding: 5px 7px; text-align: left; }
  th { background: #f8fafc; }
  @media print { body { margin: 12mm; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="clinic">${esc(opts.clinicName || 'AV Astro Vibe Consultation')}</div>
      <div>Astrologer: ${esc(opts.astrologerName || 'Jyotish Acharya')}</div>
    </div>
    <div class="meta">
      <div>${esc(opts.contactInfo || '')}</div>
      <div>Generated: ${formatDateDmy(new Date())}</div>
    </div>
  </div>

  <div class="box">
    <h2>Native Birth Details</h2>
    <strong>${esc(chart.input.name)}</strong> · DOB: ${formatDateDmy(chart.input.date)} · Time: ${esc(chart.input.time)} · Place: ${esc(chart.input.city)}<br/>
    Lagna: <strong>${chart.ascendant.signName}</strong> (${chart.ascendant.dms}) · Moon: <strong>${chart.planets.find((p) => p.id === 'Moon')?.signName ?? ''}</strong> · Nakshatra: <strong>${chart.panchang.nakshatra.name}</strong>
  </div>

  <div class="box">
    <h2>Planetary Positions (D-1 Sidereal)</h2>
    <table>
      <thead><tr><th>Graha</th><th>Sign</th><th>Degree</th><th>House</th><th>Nakshatra</th><th>Dignity</th></tr></thead>
      <tbody>
        ${chart.planets.map((p) => `<tr><td>${p.id}${p.isRetrograde ? ' (R)' : ''}</td><td>${p.signName}</td><td>${p.dms}</td><td>H${p.houseNumber}</td><td>${p.nakshatraName} P${p.pada}</td><td>${p.dignity}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>

  ${bhrigu ? `<div class="box"><h2>Bhrigu Chakra & Saral Paddhati (Age ${bhrigu.currentAge})</h2><p>${esc(bhrigu.currentBcp.verdictEn)}</p></div>` : ''}
  ${prakriti ? `<div class="box"><h2>Ayurvedic Prakriti (Tridosha)</h2><p>Dominant: <strong>${prakriti.dominantPrakriti}</strong> (Vata ${prakriti.vataPct}% · Pitta ${prakriti.pittaPct}% · Kapha ${prakriti.kaphaPct}%). ${esc(prakriti.dashaTriggerNoteEn)}</p></div>` : ''}
  ${wh ? `<div class="box"><h2>Western & Hellenistic Timing</h2><p>${esc(wh.profection.summaryEn)} Solar Arc: ${wh.solarArcDeg.toFixed(1)}°.</p></div>` : ''}
  ${opts.includePinda ? `<div class="box"><h2>Ashtakavarga Shodhya Pinda</h2><table><thead><tr><th>Planet</th><th>Rashi Pinda</th><th>Graha Pinda</th><th>Shodhya Pinda</th></tr></thead><tbody>${Object.values(chart.ashtakavarga.shodhyaPinda ?? {}).map((r) => `<tr><td>${r.planet}</td><td>${r.rasiPinda}</td><td>${r.grahaPinda}</td><td><strong>${r.shodhyaPinda}</strong></td></tr>`).join('')}</tbody></table></div>` : ''}
</body>
</html>`;
}
