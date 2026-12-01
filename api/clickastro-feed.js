export default async function handler(req, res) {
  const period = req.query?.period === 'weekly' ? 'weekly' : 'daily';
  const targetUrl =
    period === 'weekly'
      ? 'https://feeds.feedburner.com/clickastro/weekly-horoscope'
      : 'https://feeds.feedburner.com/clickastro/daily-horoscope';

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'AV-Astro-Vibe-FeedProxy/1.0 (+https://astrovibeav.vercel.app)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      return res.status(502).json({
        error: `Upstream feed error: ${upstream.status}`,
        period,
      });
    }

    const xml = await upstream.text();
    if (!xml || !xml.includes('<item')) {
      return res.status(502).json({
        error: 'Upstream feed did not return valid RSS items',
        period,
      });
    }

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).send(xml);
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Feed fetch failed',
      period,
    });
  }
}
