import type { BirthInput } from '../astro/types';

function parseJhdDmsToDecimal(raw: string): number {
  const num = parseFloat(raw.trim());
  if (!Number.isFinite(num)) return 0;
  const sign = num < 0 ? -1 : 1;
  const abs = Math.abs(num);
  const deg = Math.floor(abs);
  const minFrac = (abs - deg) * 100;
  const mins = Math.floor(minFrac + 1e-6);
  const secs = (minFrac - mins) * 100;
  return sign * (deg + mins / 60 + secs / 3600);
}

function parseJhdTime(raw: string): string {
  const cleaned = raw.trim();
  if (cleaned.includes(':')) {
    const [h = '12', m = '00', s = '00'] = cleaned.split(':');
    return `${h.padStart(2, '0')}:${m.padStart(2, '0')}:${s.slice(0, 2).padStart(2, '0')}`;
  }
  const val = parseFloat(cleaned);
  if (!Number.isFinite(val)) return '12:00:00';
  const hh = Math.floor(val);
  const rem = (val - hh) * 100;
  const mm = Math.floor(rem + 1e-6);
  const ss = Math.round((rem - mm) * 100);
  return `${String(Math.max(0, Math.min(23, hh))).padStart(2, '0')}:${String(Math.max(0, Math.min(59, mm))).padStart(2, '0')}:${String(Math.max(0, Math.min(59, ss))).padStart(2, '0')}`;
}

/**
 * Parses a Jagannatha Hora (.jhd) birth data file into a BirthInput.
 * JHora convention: East longitudes and East timezones are negative.
 */
export function parseJhdChart(text: string, fallbackName: string = 'JHora Native'): BirthInput | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 7) return null;

  const month = parseInt(lines[0], 10);
  const day = parseInt(lines[1], 10);
  const year = parseInt(lines[2], 10);
  if (!Number.isFinite(month) || !Number.isFinite(day) || !Number.isFinite(year)) return null;

  const time = parseJhdTime(lines[3]);
  // JHora timezone: -5.30 means UTC+5:30 (+330 min)
  const tzHoursJhd = parseJhdDmsToDecimal(lines[4]);
  const utcOffsetMinutes = Math.round(-tzHoursJhd * 60);

  // JHora longitude: -77.12 means 77°12' E (+77.20)
  const lonJhd = parseJhdDmsToDecimal(lines[5]);
  const longitude = Math.round(-lonJhd * 10000) / 10000;
  const latitude = Math.round(parseJhdDmsToDecimal(lines[6]) * 10000) / 10000;

  const city = lines[12] || lines[8] || 'Imported City';
  const country = lines[13] || lines[9] || 'India';
  const name = fallbackName.replace(/\.jhd$/i, '').trim() || 'JHora Native';

  return {
    id: `jhd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    gender: 'male',
    date: `${String(year).padStart(4, '0')}-${String(Math.max(1, Math.min(12, month))).padStart(2, '0')}-${String(Math.max(1, Math.min(31, day))).padStart(2, '0')}`,
    time,
    city,
    country,
    latitude,
    longitude,
    timezone: 'UTC',
    utcOffsetMinutes,
    notes: 'Imported from JHora (.jhd)',
  };
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/**
 * Parses a CSV file of birth charts into BirthInput[].
 * Columns: name,date(YYYY-MM-DD),time(HH:MM:SS),city,country,latitude,longitude,timezone,gender
 */
export function parseCsvBirthProfiles(csvText: string): { profiles: BirthInput[]; skipped: number } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return { profiles: [], skipped: 0 };

  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader = firstCols.includes('date') || firstCols.includes('name');
  const startIdx = hasHeader ? 1 : 0;

  const profiles: BirthInput[] = [];
  let skipped = 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const name = cols[0] || '';
    const date = cols[1] || '';
    const timeRaw = cols[2] || '12:00:00';
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      skipped += 1;
      continue;
    }
    const time = timeRaw.length === 5 ? `${timeRaw}:00` : timeRaw;
    const city = cols[3] || 'New Delhi';
    const country = cols[4] || 'India';
    const lat = parseFloat(cols[5] || '28.6139');
    const lng = parseFloat(cols[6] || '77.2090');
    const timezone = cols[7] || 'Asia/Kolkata';
    const genderRaw = (cols[8] || 'male').toLowerCase();
    const gender: BirthInput['gender'] =
      genderRaw === 'female' ? 'female' : genderRaw === 'other' ? 'other' : 'male';

    profiles.push({
      id: `csv-${Date.now()}-${i}`,
      name,
      gender,
      date,
      time,
      city,
      country,
      latitude: Number.isFinite(lat) ? lat : 28.6139,
      longitude: Number.isFinite(lng) ? lng : 77.209,
      timezone,
      notes: 'Imported via CSV',
    });
  }

  return { profiles, skipped };
}

export function exportProfilesToCsv(profiles: BirthInput[]): string {
  const header = 'name,date,time,city,country,latitude,longitude,timezone,gender';
  const esc = (s: string | number | undefined) => {
    const v = String(s ?? '');
    return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
  };
  const rows = profiles.map((p) =>
    [p.name, p.date, p.time, p.city, p.country, p.latitude, p.longitude, p.timezone, p.gender || 'male']
      .map(esc)
      .join(','),
  );
  return [header, ...rows].join('\r\n');
}
