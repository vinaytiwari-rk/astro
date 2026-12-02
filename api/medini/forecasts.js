import { runMediniQuery, setMediniCorsHeaders, verifyMediniWriteAuthorization } from './_db.js';

const VALID_OUTCOMES = new Set(['match', 'partial_match', 'miss', 'false_positive', 'inconclusive']);

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    const countryId =
      typeof req.query?.countryId === 'string' && req.query.countryId !== 'all'
        ? req.query.countryId.toUpperCase()
        : null;

    const params = [];
    let where = '';
    if (countryId) {
      params.push(countryId);
      where = `WHERE f.country_id = $1`;
    }

    const forecastSql = `
      SELECT
        f.forecast_id, f.parent_forecast_id, f.forecast_version, f.report_type,
        f.title, COALESCE(f.country_id, 'GLOBAL') AS country_id, f.region_id,
        f.period_start, f.period_end, f.original_text, f.expected_criteria,
        f.uncertainties, f.limitations, f.engine_version, f.published_at_utc, f.is_immutable
      FROM medini.medini_forecasts f
      ${where}
      ORDER BY f.published_at_utc DESC
      LIMIT 100
    `;

    const verSql = `
      SELECT v.verification_id, v.forecast_id, v.matched_event_id, v.outcome, v.reviewer, v.review_notes, v.verified_at_utc
      FROM medini.medini_verifications v
      ORDER BY v.verified_at_utc DESC
      LIMIT 200
    `;

    const [fRes, vRes] = await Promise.all([runMediniQuery(forecastSql, params), runMediniQuery(verSql, [])]);

    res.status(200).json({
      mode: fRes.mode,
      forecasts: fRes.rows,
      verifications: vRes.rows,
      warning: fRes.warning || vRes.warning || null,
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
    const action = body.action === 'verify' ? 'verify' : 'publish';

    if (action === 'verify') {
      const { verificationId, forecastId, matchedEventId, outcome, reviewer, reviewNotes } = body;
      if (!forecastId || !VALID_OUTCOMES.has(outcome) || !reviewer || !reviewNotes) {
        res.status(400).json({ error: 'Invalid verification payload.' });
        return;
      }

      const verSql = `
        INSERT INTO medini.medini_verifications (
          verification_id, forecast_id, matched_event_id, outcome, reviewer, review_notes
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (verification_id) DO NOTHING
        RETURNING verification_id
      `;
      const id = verificationId || `ver-${Date.now().toString(36)}`;
      const resVer = await runMediniQuery(verSql, [
        id,
        forecastId,
        matchedEventId || null,
        outcome,
        String(reviewer),
        String(reviewNotes),
      ]);

      res.status(200).json({
        mode: resVer.mode,
        verificationId: resVer.rows[0]?.verification_id || id,
        warning: resVer.warning || null,
      });
      return;
    }

    // Publish immutable snapshot: strict append-only (ON CONFLICT DO NOTHING, never updates existing forecasts!)
    const {
      forecastId,
      parentForecastId,
      forecastVersion,
      reportType,
      title,
      countryId,
      regionId,
      periodStart,
      periodEnd,
      originalText,
      expectedCriteria,
      uncertainties,
      limitations,
      engineVersion,
    } = body;

    if (!forecastId || !reportType || !title || !periodStart || !periodEnd || !originalText) {
      res.status(400).json({ error: 'Missing required fields for immutable forecast publication.' });
      return;
    }

    const pgCountry = !countryId || String(countryId).toUpperCase() === 'GLOBAL' ? null : String(countryId).toUpperCase();
    const insertSql = `
      INSERT INTO medini.medini_forecasts (
        forecast_id, parent_forecast_id, forecast_version, report_type, title,
        country_id, region_id, period_start, period_end,
        original_text, expected_criteria, uncertainties, limitations,
        engine_version, is_immutable
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8::date, $9::date,
        $10, $11::jsonb, $12, $13,
        $14, TRUE
      )
      ON CONFLICT (forecast_id) DO NOTHING
      RETURNING forecast_id, forecast_version, published_at_utc
    `;

    const insRes = await runMediniQuery(insertSql, [
      forecastId,
      parentForecastId || null,
      Number(forecastVersion) || 1,
      reportType,
      title,
      pgCountry,
      regionId || null,
      periodStart,
      periodEnd,
      originalText,
      JSON.stringify(expectedCriteria || []),
      uncertainties || '',
      limitations || '',
      engineVersion || 'av-medini-calc-1.0.0',
    ]);

    if (insRes.mode === 'postgres' && insRes.rows[0]?.forecast_id) {
      await runMediniQuery(
        `INSERT INTO medini.medini_audit_logs (actor, action_type, entity_table, entity_id, diff_payload)
         VALUES ($1, $2, $3, $4, $5::jsonb)`,
        ['admin', 'publish_immutable_forecast', 'medini_forecasts', forecastId, JSON.stringify({ forecastVersion })],
      );
    }

    res.status(200).json({
      mode: insRes.mode,
      published: insRes.rows[0] || { forecast_id: forecastId, is_immutable: true },
      warning: insRes.warning || null,
    });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
