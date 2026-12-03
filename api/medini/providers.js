import { setMediniCorsHeaders } from './_db.js';

const ALLOWLISTED_RSS_FEEDS = {
  usgs_atom: {
    label: 'USGS M4.5+ Real-Time Earthquakes Atom',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.atom',
  },
  pib_india: {
    label: 'Press Information Bureau (PIB India) RSS',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
  },
  bbc_world: {
    label: 'BBC World News RSS',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  },
  ndma_sachet: {
    label: 'NDMA Sachet India CAP Disaster & Weather Alerts RSS',
    url: 'https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml',
  },
  ndtv_world: {
    label: 'NDTV World News RSS',
    url: 'https://feeds.feedburner.com/ndtvnews-world-news',
  },
  frontpage_ink: {
    label: 'Frontpage.ink Global News RSS',
    url: 'https://frontpage.ink/rss.xml',
  },
  the_hindu_national: {
    label: 'The Hindu National & Political News RSS',
    url: 'https://www.thehindu.com/news/national/feeder/default.rss',
  },
  indian_express_politics: {
    label: 'The Indian Express Politics RSS',
    url: 'https://indianexpress.com/section/political-pulse/feed/',
  },
  ndtv_india: {
    label: 'NDTV India News RSS',
    url: 'https://feeds.feedburner.com/ndtvnews-india-news',
  },
};

function stripXmlCdataAndTags(raw) {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(block, tagName) {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = re.exec(block);
  return m ? stripXmlCdataAndTags(m[1]) : '';
}

function parseRssOrAtomXml(xmlText, feedId) {
  const items = [];
  const itemMatches = xmlText.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  for (const block of itemMatches.slice(0, 25)) {
    const title = extractXmlTag(block, 'title');
    if (!title) continue;
    let link = extractXmlTag(block, 'link');
    if (!link) {
      const linkAttr = /<link[^>]+href=["']([^"']+)["']/i.exec(block);
      if (linkAttr) link = linkAttr[1];
    }
    const rawDate =
      extractXmlTag(block, 'pubDate') ||
      extractXmlTag(block, 'updated') ||
      extractXmlTag(block, 'published') ||
      extractXmlTag(block, 'dc:date');
    const parsedMs = rawDate ? Date.parse(rawDate) : NaN;
    const publishedUtc = Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : new Date().toISOString();
    const summary =
      extractXmlTag(block, 'description') ||
      extractXmlTag(block, 'summary') ||
      extractXmlTag(block, 'content');
    const geoPoint = /<georss:point[^>]*>([^<]+)<\/georss:point>/i.exec(block);
    let lat = null;
    let lon = null;
    if (geoPoint) {
      const parts = geoPoint[1].trim().split(/\s+/);
      if (parts.length >= 2) {
        lat = Number(parts[0]);
        lon = Number(parts[1]);
      }
    } else {
      const latTag = Number(extractXmlTag(block, 'geo:lat'));
      const lonTag = Number(extractXmlTag(block, 'geo:long'));
      if (Number.isFinite(latTag) && Number.isFinite(lonTag) && (latTag !== 0 || lonTag !== 0)) {
        lat = latTag;
        lon = lonTag;
      }
    }
    items.push({
      feedId,
      title,
      link,
      publishedUtc,
      summary: summary.slice(0, 260),
      latitude: Number.isFinite(lat) ? lat : null,
      longitude: Number.isFinite(lon) ? lon : null,
    });
  }
  return items;
}

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const provider = typeof req.query?.provider === 'string' ? req.query.provider.toLowerCase() : '';

  if (!provider) {
    res.status(200).json({
      checkedAtUtc: new Date().toISOString(),
      providers: {
        usgs_earthquake: { availability: 'active_public_api', auth: 'none', minIntervalSec: 180 },
        gdacs_disasters: { availability: 'active_public_api', auth: 'none', minIntervalSec: 300 },
        gdelt_doc_v2: { availability: 'active_public_api', auth: 'none', minIntervalSec: 900 },
        nws_noaa_alerts: { availability: 'active_public_api', auth: 'none', minIntervalSec: 30 },
        nasa_eonet: { availability: 'active_public_api', auth: 'none', minIntervalSec: 300 },
        world_bank_open_data: { availability: 'active_public_api', auth: 'none', minIntervalSec: 3600 },
        nasa_jpl_horizons: { availability: 'active_public_api', auth: 'none', minIntervalSec: 3600 },
        noaa_climate: {
          availability: process.env.NOAA_CDO_TOKEN ? 'active_public_api' : 'key_required',
          auth: 'token',
        },
        imd_manual_archive: { availability: 'manual_import_only', auth: 'official_portal_download' },
        icao_adrep: { availability: 'manual_import_only', auth: 'official_portal_download' },
        rbi_official_archive: { availability: 'manual_import_only', auth: 'official_portal_download' },
        mospi_india: { availability: 'manual_import_only', auth: 'official_portal_download' },
        who_official_record: { availability: 'manual_import_only', auth: 'official_portal_download' },
      },
    });
    return;
  }

  // Strictly allowlisted upstream URLs — never forward arbitrary user URLs
  let targetUrl = '';
  if (provider === 'usgs') {
    const start = String(req.query?.starttime || '2024-01-01');
    const end = String(req.query?.endtime || new Date().toISOString().slice(0, 10));
    const minmag = Number(req.query?.minmagnitude || 5.5);
    const limit = Math.min(Math.max(Number(req.query?.limit || 30), 1), 150);
    const qs = new URLSearchParams({
      format: 'geojson',
      starttime: start,
      endtime: end,
      minmagnitude: String(minmag),
      limit: String(limit),
      orderby: 'time',
    });
    targetUrl = `https://earthquake.usgs.gov/fdsnws/event/1/query?${qs.toString()}`;
  } else if (provider === 'gdacs') {
    const eventlist = String(req.query?.eventlist || 'EQ;FL;TC;VO;WF;TS').replace(/[^A-Z;]/gi, '');
    const alertlevel = String(req.query?.alertlevel || 'Orange;Red;Green').replace(/[^a-zA-Z;]/g, '');
    const qs = new URLSearchParams({
      eventlist: eventlist || 'EQ;FL;TC;VO',
      alertlevel: alertlevel || 'Orange;Red',
    });
    targetUrl = `https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?${qs.toString()}`;
  } else if (provider === 'gdelt') {
    const rawQuery = String(req.query?.query || '(earthquake OR flood OR cyclone OR conflict OR summit OR crash) sourcelang:eng')
      .replace(/[^a-zA-Z0-9\s():"_.-]/g, ' ')
      .trim()
      .slice(0, 200);
    const maxrecords = Math.min(Math.max(Number(req.query?.maxrecords || 25), 5), 50);
    const timespan = String(req.query?.timespan || '24h').replace(/[^0-9a-z]/gi, '');
    const qs = new URLSearchParams({
      query: rawQuery || 'earthquake OR flood',
      mode: 'ArtList',
      format: 'json',
      maxrecords: String(maxrecords),
      timespan: timespan || '24h',
      sort: 'DateDesc',
    });
    targetUrl = `https://api.gdeltproject.org/api/v2/doc/doc?${qs.toString()}`;
  } else if (provider === 'nws') {
    const limit = Math.min(Math.max(Number(req.query?.limit || 25), 1), 50);
    targetUrl = `https://api.weather.gov/alerts/active?status=actual&message_type=alert&limit=${limit}`;
  } else if (provider === 'eonet') {
    const limit = Math.min(Math.max(Number(req.query?.limit || 25), 1), 80);
    targetUrl = `https://eonet.gsfc.nasa.gov/api/v3/events?status=all&limit=${limit}`;
  } else if (provider === 'worldbank') {
    const country = String(req.query?.country || 'IN').replace(/[^a-zA-Z0-9;]/g, '').toUpperCase();
    const indicator = String(req.query?.indicator || 'FP.CPI.TOTL.ZG').replace(/[^a-zA-Z0-9._]/g, '');
    targetUrl = `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?format=json&per_page=15`;
  } else if (provider === 'rss') {
    const feedId = String(req.query?.feed || 'ndma_sachet').toLowerCase();
    const cfg = ALLOWLISTED_RSS_FEEDS[feedId];
    if (!cfg) {
      res.status(400).json({ error: `Unsupported RSS feed: ${feedId}` });
      return;
    }
    targetUrl = cfg.url;
  } else {
    res.status(400).json({ error: `Unsupported or non-REST provider: ${provider}` });
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const upstream = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        Accept: provider === 'rss' ? 'application/rss+xml, application/atom+xml, application/xml, text/xml' : 'application/json',
        'User-Agent': 'AV-Astro-Vibe-Medini/1.0',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      res.status(502).json({
        availability: 'unavailable',
        provider,
        error: `Upstream returned HTTP ${upstream.status}`,
      });
      return;
    }
    const payload =
      provider === 'rss'
        ? { feedId: String(req.query?.feed || 'ndma_sachet').toLowerCase(), items: parseRssOrAtomXml(await upstream.text(), String(req.query?.feed || 'ndma_sachet').toLowerCase()) }
        : await upstream.json();
    res.status(200).json({
      availability: 'active_public_api',
      provider,
      fetchedAtUtc: new Date().toISOString(),
      sourceUrl: targetUrl,
      payload,
    });
  } catch (err) {
    res.status(502).json({
      availability: 'unavailable',
      provider,
      error: err instanceof Error ? err.message : 'Upstream provider unreachable.',
    });
  }
}
