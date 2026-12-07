import { setMediniCorsHeaders, setMediniEdgeCacheHeaders } from './_db.js';

const HORIZONS_COMMAND_IDS = {
  Sun: '10',
  Moon: '301',
  Mercury: '199',
  Venus: '299',
  Mars: '499',
  Jupiter: '599',
  Saturn: '699',
};

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  setMediniEdgeCacheHeaders(res, 3600);

  const body = String(req.query?.body || 'Sun');
  const utc = String(req.query?.utc || new Date().toISOString());
  const command = HORIZONS_COMMAND_IDS[body];
  if (!command) {
    return res.status(400).json({ ok: false, message: `Unsupported Horizons body: ${body}` });
  }

  const startMs = Date.parse(utc);
  if (Number.isNaN(startMs)) {
    return res.status(400).json({ ok: false, message: 'Invalid UTC ISO timestamp' });
  }

  const formatHorizonsTime = (ms) => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);
  const stopMs = startMs + 60_000;

  const url =
    `https://ssd.jpl.nasa.gov/api/horizons.api?format=json` +
    `&COMMAND='${command}'&OBJ_DATA='NO'&MAKE_EPHEM='YES'&EPHEM_TYPE='OBSERVER'` +
    `&CENTER='500@399'&START_TIME='${encodeURIComponent(formatHorizonsTime(startMs))}'` +
    `&STOP_TIME='${encodeURIComponent(formatHorizonsTime(stopMs))}'&STEP_SIZE='1m'&QUANTITIES='31'`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!upstream.ok) {
      return res.status(502).json({ ok: false, message: `JPL Horizons HTTP ${upstream.status}` });
    }
    const data = await upstream.json();
    const text = String(data?.result || '');
    const soeIdx = text.indexOf('$$SOE');
    const eoeIdx = text.indexOf('$$EOE');
    if (soeIdx === -1 || eoeIdx === -1) {
      return res.status(502).json({ ok: false, message: 'No $$SOE ephemeris block returned by Horizons' });
    }
    const block = text.slice(soeIdx + 5, eoeIdx).trim();
    const firstLine = block.split(/\r?\n/)[0] || '';
    const nums = firstLine.match(/-?\d+\.\d+/g);
    const eclipticLonDeg = nums && nums.length >= 1 ? Number(nums[0]) : null;
    if (eclipticLonDeg === null || !Number.isFinite(eclipticLonDeg)) {
      return res.status(502).json({ ok: false, message: 'Could not parse ecliptic longitude from Horizons' });
    }

    return res.status(200).json({
      ok: true,
      provider: 'NASA/JPL Horizons',
      body,
      utc,
      eclipticLonDeg,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      message: err instanceof Error ? err.message : 'Horizons request failed',
    });
  }
}
