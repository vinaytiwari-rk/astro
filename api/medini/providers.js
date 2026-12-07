import { setMediniCorsHeaders, setMediniEdgeCacheHeaders } from './_db.js';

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
  the_hindu_international: {
    label: 'The Hindu International RSS',
    url: 'https://www.thehindu.com/news/international/feeder/default.rss',
  },
  the_hindu_states: {
    label: 'The Hindu States RSS',
    url: 'https://www.thehindu.com/news/states/feeder/default.rss',
  },
  the_hindu_cities: {
    label: 'The Hindu Cities RSS',
    url: 'https://www.thehindu.com/news/cities/feeder/default.rss',
  },
  the_hindu_agri: {
    label: 'The Hindu Agri-Business RSS',
    url: 'https://www.thehindu.com/business/agri-business/feeder/default.rss',
  },
  the_hindu_industry: {
    label: 'The Hindu Industry RSS',
    url: 'https://www.thehindu.com/business/Industry/feeder/default.rss',
  },
  the_hindu_economy: {
    label: 'The Hindu Economy RSS',
    url: 'https://www.thehindu.com/business/Economy/feeder/default.rss',
  },
  the_hindu_markets: {
    label: 'The Hindu Markets RSS',
    url: 'https://www.thehindu.com/business/markets/feeder/default.rss',
  },
  the_hindu_budget: {
    label: 'The Hindu Budget RSS',
    url: 'https://www.thehindu.com/business/budget/feeder/default.rss',
  },
  toi_top: {
    label: 'Times of India Top Stories RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms',
  },
  toi_recent: {
    label: 'Times of India Most Recent RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeedmostrecent.cms',
  },
  toi_india: {
    label: 'Times of India National RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms',
  },
  toi_business: {
    label: 'Times of India Business RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/1898055.cms',
  },
  toi_us: {
    label: 'Times of India US RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds_us/72258322.cms',
  },
  toi_env: {
    label: 'Times of India Environment & Science RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/2647163.cms',
  },
  toi_edu: {
    label: 'Times of India Education RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/54829575.cms',
  },
  toi_sports: {
    label: 'Times of India Sports RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/4719148.cms',
  },
  toi_nri: {
    label: 'Times of India NRI / Global RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/65857041.cms',
  },
  toi_mumbai: {
    label: 'Times of India Mumbai RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128839596.cms',
  },
  toi_delhi: {
    label: 'Times of India Delhi RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms',
  },
  toi_bengaluru: {
    label: 'Times of India Bengaluru RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/8021716.cms',
  },
  toi_chennai: {
    label: 'Times of India Chennai RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/6547154.cms',
  },
  toi_kolkata: {
    label: 'Times of India Kolkata RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/30359534.cms',
  },
  toi_hyderabad: {
    label: 'Times of India Hyderabad RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/2177298.cms',
  },
  toi_ahmedabad: {
    label: 'Times of India Ahmedabad RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/1898272.cms',
  },
  toi_lucknow: {
    label: 'Times of India Lucknow RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/3907412.cms',
  },
  toi_pune: {
    label: 'Times of India Pune RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/30359486.cms',
  },
  toi_jaipur: {
    label: 'Times of India Jaipur RSS',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/1898274.cms',
  },
  ndtv_latest: {
    label: 'NDTV Latest News RSS',
    url: 'https://feeds.feedburner.com/ndtvnews-latest',
  },
  ndtv_khabar: {
    label: 'NDTV Khabar (Hindi) RSS',
    url: 'https://feeds.feedburner.com/ndtvkhabar-latest',
  },
  ndtv_south: {
    label: 'NDTV South India RSS',
    url: 'https://feeds.feedburner.com/ndtvnews-south',
  },
  ndtv_profit: {
    label: 'NDTV Profit Markets & Economy RSS',
    url: 'https://feeds.feedburner.com/ndtvprofit-latest',
  },
  ndtv_cooks: {
    label: 'NDTV Lifestyle RSS',
    url: 'https://feeds.feedburner.com/ndtvcooks-latest',
  },
  nyt_world: {
    label: 'NYTimes World RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
  },
  nyt_africa: {
    label: 'NYTimes Africa RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Africa.xml',
  },
  nyt_americas: {
    label: 'NYTimes Americas RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Americas.xml',
  },
  nyt_asiapacific: {
    label: 'NYTimes Asia-Pacific RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/AsiaPacific.xml',
  },
  nyt_europe: {
    label: 'NYTimes Europe RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Europe.xml',
  },
  nyt_middleeast: {
    label: 'NYTimes Middle East RSS',
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml',
  },
  bhaskar_4587: {
    label: 'Dainik Bhaskar National RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-4587.xml',
  },
  bhaskar_1051: {
    label: 'Dainik Bhaskar India / Politics RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1051.xml',
  },
  bhaskar_1061: {
    label: 'Dainik Bhaskar Top Stories RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1061.xml',
  },
  bhaskar_1125: {
    label: 'Dainik Bhaskar International RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1125.xml',
  },
  bhaskar_2314: {
    label: 'Dainik Bhaskar Business RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-2314.xml',
  },
  bhaskar_12084: {
    label: 'Dainik Bhaskar Category 12084 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-12084.xml',
  },
  bhaskar_11649: {
    label: 'Dainik Bhaskar Category 11649 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-11649.xml',
  },
  bhaskar_1743: {
    label: 'Dainik Bhaskar State 1743 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1743.xml',
  },
  bhaskar_3682: {
    label: 'Dainik Bhaskar State 3682 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-3682.xml',
  },
  bhaskar_2318: {
    label: 'Dainik Bhaskar State 2318 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-2318.xml',
  },
  bhaskar_7140: {
    label: 'Dainik Bhaskar State 7140 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-7140.xml',
  },
  bhaskar_1742: {
    label: 'Dainik Bhaskar State 1742 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1742.xml',
  },
  bhaskar_1741: {
    label: 'Dainik Bhaskar State 1741 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1741.xml',
  },
  bhaskar_3679: {
    label: 'Dainik Bhaskar State 3679 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-3679.xml',
  },
  bhaskar_2052: {
    label: 'Dainik Bhaskar State 2052 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-2052.xml',
  },
  bhaskar_1739: {
    label: 'Dainik Bhaskar State 1739 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1739.xml',
  },
  bhaskar_1740: {
    label: 'Dainik Bhaskar State 1740 RSS',
    url: 'https://www.bhaskar.com/rss-v1--category-1740.xml',
  },
  google_news_in: {
    label: 'Google News India Top Stories RSS',
    url: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en',
  },
  wto_latest: {
    label: 'World Trade Organization (WTO) Latest News RSS',
    url: 'https://www.wto.org/library/rss/latest_news_e.xml',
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
    setMediniEdgeCacheHeaders(res, 300);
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
    setMediniEdgeCacheHeaders(res, 300);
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
