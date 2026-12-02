import { runMediniQuery, setMediniCorsHeaders, verifyMediniWriteAuthorization } from './_db.js';

function computeFingerprint(category, countryId, eventStartUtc, title) {
  const day = new Date(Date.parse(eventStartUtc)).toISOString().slice(0, 10);
  const c = (countryId || 'GLOBAL').trim().toUpperCase();
  const slug = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  return `${category}::${c}::${day}::${slug}`;
}

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    const category = typeof req.query?.category === 'string' && req.query.category !== 'all' ? req.query.category : null;
    const countryId =
      typeof req.query?.countryId === 'string' && req.query.countryId !== 'all'
        ? req.query.countryId.toUpperCase()
        : null;
    const limit = Math.min(Math.max(Number(req.query?.limit) || 100, 1), 250);

    const conditions = ['e.deleted_at IS NULL'];
    const params = [];
    if (category) {
      params.push(category);
      conditions.push(`e.category = $${params.length}`);
    }
    if (countryId) {
      if (countryId === 'GLOBAL') {
        conditions.push('e.country_id IS NULL');
      } else {
        params.push(countryId);
        conditions.push(`e.country_id = $${params.length}`);
      }
    }
    params.push(limit);

    const sql = `
      SELECT
        e.event_id, e.event_name, e.category, COALESCE(e.country_id, 'GLOBAL') AS country_id,
        e.region_id, e.latitude, e.longitude, e.event_start_utc, e.event_end_utc,
        e.local_time_iso, e.iana_timezone, e.published_at_utc, e.description,
        e.severity_label, e.severity_numeric, e.dedupe_fingerprint,
        e.verification_status, e.data_quality_status
      FROM medini.medini_events e
      WHERE ${conditions.join(' AND ')}
      ORDER BY e.event_start_utc DESC
      LIMIT $${params.length}
    `;

    const result = await runMediniQuery(sql, params);
    res.status(200).json({
      mode: result.mode,
      count: result.rows.length,
      events: result.rows,
      warning: result.warning || null,
    });
    return;
  }

  if (req.method === 'POST') {
    const auth = verifyMediniWriteAuthorization(req);
    if (!auth.authorized) {
      res.status(auth.status).json({ error: auth.reason });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const {
      eventId,
      title,
      summary,
      category,
      countryId,
      regionId,
      latitude,
      longitude,
      eventStartUtc,
      eventEndUtc,
      localTimeIso,
      timezoneId,
      severity,
      numericValue,
      verificationStatus,
      source,
    } = body;

    if (!title || !category || !eventStartUtc || Number.isNaN(Date.parse(eventStartUtc))) {
      res.status(400).json({ error: 'Invalid payload: title, category, and valid eventStartUtc are required.' });
      return;
    }
    if (!source || !source.providerName || !source.publishedAtUtc || Number.isNaN(Date.parse(source.publishedAtUtc))) {
      res.status(400).json({
        error: 'Invalid payload: source.providerName and distinct source.publishedAtUtc are required.',
      });
      return;
    }

    const fingerprint = computeFingerprint(category, countryId, eventStartUtc, title);
    const id = eventId || `evt-${Date.now().toString(36)}`;
    const pgCountry = !countryId || String(countryId).toUpperCase() === 'GLOBAL' ? null : String(countryId).toUpperCase();

    const upsertSql = `
      INSERT INTO medini.medini_events (
        event_id, event_name, category, country_id, region_id, latitude, longitude,
        event_start_utc, event_end_utc, local_time_iso, iana_timezone, published_at_utc,
        description, severity_label, severity_numeric, dedupe_fingerprint,
        verification_status, data_quality_status
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12,
        $13, $14, $15, $16,
        $17, 'medium'
      )
      ON CONFLICT (dedupe_fingerprint) DO UPDATE SET
        published_at_utc = LEAST(medini.medini_events.published_at_utc, EXCLUDED.published_at_utc),
        verification_status = CASE
          WHEN EXCLUDED.verification_status = 'verified' THEN 'verified'
          ELSE medini.medini_events.verification_status
        END
      RETURNING event_id, dedupe_fingerprint
    `;

    const upsertRes = await runMediniQuery(upsertSql, [
      id,
      String(title),
      String(category),
      pgCountry,
      regionId || null,
      typeof latitude === 'number' ? latitude : null,
      typeof longitude === 'number' ? longitude : null,
      new Date(Date.parse(eventStartUtc)).toISOString(),
      eventEndUtc ? new Date(Date.parse(eventEndUtc)).toISOString() : null,
      localTimeIso || new Date(Date.parse(eventStartUtc)).toISOString(),
      timezoneId || 'UTC',
      new Date(Date.parse(source.publishedAtUtc)).toISOString(),
      String(summary || title),
      severity || 'moderate',
      typeof numericValue === 'number' ? numericValue : null,
      fingerprint,
      verificationStatus || 'unverified',
    ]);

    if (upsertRes.mode === 'postgres' && upsertRes.rows[0]?.event_id) {
      await runMediniQuery(
        `INSERT INTO medini.medini_event_sources (event_id, provider_name, external_record_id, source_url, published_at_utc)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          upsertRes.rows[0].event_id,
          String(source.providerName),
          source.externalRecordId || null,
          source.sourceUrl || null,
          new Date(Date.parse(source.publishedAtUtc)).toISOString(),
        ],
      );
    }

    res.status(200).json({
      mode: upsertRes.mode,
      dedupeFingerprint: fingerprint,
      persistedRow: upsertRes.rows[0] || null,
      warning: upsertRes.warning || null,
    });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
