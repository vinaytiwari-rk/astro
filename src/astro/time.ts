/**
 * Time, timezone, coordinate, and angle formatting utilities.
 */

export function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function angularDiffDeg(a: number, b: number): number {
  let d = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  if (d > 180) d = 360 - d;
  return d;
}

export function formatDms(deg: number, includeSeconds = true): string {
  const norm = normalizeDeg(deg);
  let d = Math.floor(norm);
  const remMin = (norm - d) * 60;
  let m = Math.floor(remMin);
  let s = Math.round((remMin - m) * 60);
  if (s >= 60) {
    s -= 60;
    m += 1;
  }
  if (m >= 60) {
    m -= 60;
    d += 1;
  }
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return includeSeconds ? `${dd}°${mm}'${ss}"` : `${dd}°${mm}'`;
}

export function formatSignedDms(deg: number): string {
  const sign = deg < 0 ? '-' : '';
  const abs = Math.abs(deg);
  let d = Math.floor(abs);
  const remMin = (abs - d) * 60;
  let m = Math.floor(remMin);
  let s = Math.round((remMin - m) * 60);
  if (s >= 60) {
    s -= 60;
    m += 1;
  }
  if (m >= 60) {
    m -= 60;
    d += 1;
  }
  return `${sign}${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

export function formatOffsetString(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(Math.round(offsetMinutes));
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

export function parseOffsetString(str: string): number | null {
  const match = str.trim().match(/^([+-])?(\d{1,2})(?::?(\d{2}))?$/);
  if (!match) return null;
  const sign = match[1] === '-' ? -1 : 1;
  const hrs = parseInt(match[2], 10);
  const mins = match[3] ? parseInt(match[3], 10) : 0;
  if (hrs > 14 || mins >= 60 || (hrs === 14 && mins !== 0)) return null;
  return sign * (hrs * 60 + mins);
}

function makeUtcMs(year: number, month: number, day: number, hour: number, minute: number, second: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  d.setUTCHours(hour, minute, second, 0);
  return d.getTime();
}

function getZonePartsMs(utcMs: number, timeZone: string): number | null {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const parts = fmt.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') {
        map[p.type] = parseInt(p.value, 10);
      }
    }
    if (map.hour === 24) map.hour = 0;
    return makeUtcMs(map.year, map.month, map.day, map.hour, map.minute, map.second);
  } catch {
    return null;
  }
}

/**
 * Converts local wall-clock date/time + IANA timezone (or manual UTC offset) to UTC epoch ms
 * and returns the effective timezone offset in minutes (e.g., +330 for IST).
 */
export function resolveUtcFromBirth(
  dateStr: string,
  timeStr: string,
  timezone: string,
  manualOffsetMinutes?: number
): { utcMs: number; offsetMinutes: number } {
  const safeDateStr = dateStr && typeof dateStr === 'string' ? dateStr : '2000-01-01';
  const safeTimeStr = timeStr && typeof timeStr === 'string' ? timeStr : '12:00:00';
  const safeTimezone = timezone && typeof timezone === 'string' ? timezone : 'Asia/Kolkata';

  const [yStr, mStr, dStr] = safeDateStr.split('-');
  const [hhStr = '12', mmStr = '00', ssStr = '00'] = safeTimeStr.split(':');
  const year = parseInt(yStr, 10) || 2000;
  const month = parseInt(mStr, 10) || 1;
  const day = parseInt(dStr, 10) || 1;
  const hour = parseInt(hhStr, 10) || 0;
  const minute = parseInt(mmStr, 10) || 0;
  const second = parseInt(ssStr, 10) || 0;

  const targetWallMs = makeUtcMs(year, month, day, hour, minute, second);

  if (safeTimezone === 'MANUAL' || !safeTimezone) {
    const offsetMin = manualOffsetMinutes ?? 0;
    return { utcMs: targetWallMs - offsetMin * 60_000, offsetMinutes: offsetMin };
  }

  // Two-pass fixed-point conversion handles DST and historical sub-minute LMT offsets cleanly
  let guessUtcMs = targetWallMs - (manualOffsetMinutes ?? 0) * 60_000;
  for (let i = 0; i < 3; i++) {
    const wallAtGuess = getZonePartsMs(guessUtcMs, safeTimezone);
    if (wallAtGuess === null) {
      throw new RangeError(`Invalid IANA time zone: ${timezone}`);
    }
    const offsetMs = wallAtGuess - guessUtcMs;
    const nextUtcMs = targetWallMs - offsetMs;
    if (Math.abs(nextUtcMs - guessUtcMs) < 1) {
      guessUtcMs = nextUtcMs;
      break;
    }
    guessUtcMs = nextUtcMs;
  }

  const finalWall = getZonePartsMs(guessUtcMs, timezone);
  if (finalWall === null) {
    throw new RangeError(`Invalid IANA time zone: ${timezone}`);
  }

  // A wall-clock time inside a DST spring-forward gap does not exist. Never
  // silently normalize it to a different local time or fall back to UTC.
  if (finalWall !== targetWallMs) {
    throw new RangeError(`Local time ${dateStr} ${timeStr} does not exist in time zone ${timezone}`);
  }

  const offsetMinutes = Math.round(((finalWall - guessUtcMs) / 60_000) * 100) / 100;
  return {
    utcMs: guessUtcMs,
    offsetMinutes,
  };
}

/**
 * Formats a Date in the runtime's local calendar timezone as YYYY-MM-DD
 * without shifting across midnight to UTC.
 */
export function formatLocalIsoDate(date: Date = new Date()): string {
  if (Number.isNaN(date.getTime())) return '';
  const yyyy = String(date.getFullYear()).padStart(4, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in the specified IANA timeZone
 * (e.g. 'Asia/Kolkata'), or the runtime local calendar timezone when omitted
 * or invalid.
 */
export function getLocalTodayIso(timeZone?: string, now: Date = new Date()): string {
  if (timeZone && timeZone.trim()) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZone.trim(),
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(now);
      const map: Record<string, string> = {};
      for (const p of parts) {
        if (p.type !== 'literal') map[p.type] = p.value;
      }
      if (map.year && map.month && map.day) {
        return `${map.year.padStart(4, '0')}-${map.month.padStart(2, '0')}-${map.day.padStart(2, '0')}`;
      }
    } catch {
      // Fall back to runtime local date if IANA timeZone is unsupported
    }
  }
  return formatLocalIsoDate(now);
}

/**
 * Converts a UTC epoch timestamp (ms) into YYYY-MM-DD using an explicit
 * timezone offset in minutes (e.g. +330 for IST) when available, or runtime local time.
 */
export function formatEpochMsToLocalIso(epochMs: number, offsetMinutes?: number): string {
  if (!Number.isFinite(epochMs)) return '';
  if (typeof offsetMinutes === 'number' && Number.isFinite(offsetMinutes)) {
    const shifted = new Date(epochMs + offsetMinutes * 60_000);
    const yyyy = String(shifted.getUTCFullYear()).padStart(4, '0');
    const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(shifted.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return formatLocalIsoDate(new Date(epochMs));
}

/**
 * Adds whole calendar days to a civil YYYY-MM-DD date cleanly in UTC civil arithmetic
 * (immune to local DST 23h/25h days).
 */
export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(isoDate.trim());
  if (!m) return isoDate;
  const d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10) + deltaDays));
  const yyyy = String(d.getUTCFullYear()).padStart(4, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getIanaOffsetMinutes(dateStr: string, timeStr: string, timezone: string): number {
  return resolveUtcFromBirth(dateStr, timeStr, timezone).offsetMinutes;
}

export function formatLocalTimeFromUtc(utcMs: number | null, offsetMinutes: number, withSeconds = true): string {
  if (utcMs === null || Number.isNaN(utcMs)) return '--:--';
  const local = new Date(utcMs + offsetMinutes * 60_000);
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  const ss = String(local.getUTCSeconds()).padStart(2, '0');
  return withSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

export function formatLocalDateTimeFromUtc(utcMs: number, offsetMinutes: number): string {
  const local = new Date(utcMs + offsetMinutes * 60_000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d} ${formatLocalTimeFromUtc(utcMs, offsetMinutes, false)}`;
}

/**
 * Integer Julian Day Number for a Gregorian civil date at local midnight.
 * JDN 2,455,198 corresponds to 2010-01-01.
 */
export function julianDayNumberFromGregorianDate(year: number, month: number, day: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return Math.floor(date.getTime() / 86_400_000 + 2_440_588);
}

export function julianDayFromJ2000Days(daysSinceJ2000: number): number {
  return 2451545.0 + daysSinceJ2000;
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

/**
 * Formats any YYYY-MM-DD (or YYYY-MM-DD HH:MM), epoch timestamp (ms), Date instance,
 * or MM/DD/YYYY string into canonical DD-MM-YYYY display format.
 */
export function formatDateDmy(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return '';

  if (typeof value === 'number') {
    if (Number.isNaN(value) || value <= 0) return '';
    const d = new Date(value);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    const dd = String(value.getDate()).padStart(2, '0');
    const mm = String(value.getMonth() + 1).padStart(2, '0');
    const yyyy = value.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  const trimmed = String(value).trim();
  if (!trimmed) return '';

  // ISO: YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(.*)$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d, rest] = isoMatch;
    return `${d.padStart(2, '0')}-${m.padStart(2, '0')}-${y}${rest}`;
  }

  // Already DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(.*)$/.exec(trimmed);
  if (dmyMatch) {
    const [, d, m, y, rest] = dmyMatch;
    // Check if first number might be month and second day (e.g. MM/DD/YYYY where M <= 12 and D > 12)
    const n1 = parseInt(d, 10);
    const n2 = parseInt(m, 10);
    if (n1 <= 12 && n2 > 12) {
      // Month was first! Swap to DD-MM-YYYY
      return `${String(n2).padStart(2, '0')}-${String(n1).padStart(2, '0')}-${y}${rest}`;
    }
    return `${d.padStart(2, '0')}-${m.padStart(2, '0')}-${y}${rest}`;
  }

  // Fallback: parse via Date if it's an ISO timestamp with T
  const parsedMs = Date.parse(trimmed);
  if (!Number.isNaN(parsedMs)) {
    const d = new Date(parsedMs);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  return trimmed;
}

/**
 * Formats HH:MM:SS or HH:MM into HH:MM:SS AM/PM (12-hour format).
 */
export function formatTime12h(timeStr: string | null | undefined): string {
  if (!timeStr) return '';
  const trimmed = timeStr.trim();
  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;
  let h = parseInt(parts[0], 10);
  const m = String(parseInt(parts[1], 10) || 0).padStart(2, '0');
  const s = String(parseInt(parts[2] ?? '0', 10) || 0).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  const hh = String(h).padStart(2, '0');
  return `${hh}:${m}:${s} ${ampm}`;
}

/**
 * Formats Date and Time into canonical DD-MM-YYYY, HH:MM:SS AM/PM.
 */
export function formatDateTimeDmyAmPm(
  dateVal: string | number | Date | null | undefined,
  timeVal?: string | null
): string {
  const dmy = formatDateDmy(dateVal);
  if (!timeVal) return dmy;
  const t12 = formatTime12h(timeVal);
  return t12 ? `${dmy}, ${t12}` : dmy;
}

/**
 * Parses DD-MM-YYYY (or DD/MM/YYYY or YYYY-MM-DD) to canonical YYYY-MM-DD if valid.
 */
export function parseDateInputToIso(raw: string): string | null {
  const trimmed = raw.trim();
  let y = 0;
  let m = 0;
  let d = 0;

  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (dmy) {
    d = parseInt(dmy[1], 10);
    m = parseInt(dmy[2], 10);
    y = parseInt(dmy[3], 10);
  } else {
    const iso = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
    if (!iso) return null;
    y = parseInt(iso[1], 10);
    m = parseInt(iso[2], 10);
    d = parseInt(iso[3], 10);
  }

  if (y < 100 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (
    probe.getUTCFullYear() !== y ||
    probe.getUTCMonth() !== m - 1 ||
    probe.getUTCDate() !== d
  ) {
    return null;
  }
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
