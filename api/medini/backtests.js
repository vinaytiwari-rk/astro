import { runMediniQuery, setMediniCorsHeaders, verifyMediniWriteAuthorization } from './_db.js';

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    const sql = `
      SELECT
        backtest_id, name, rule_ids, train_start, train_end, test_start, test_end,
        baseline_frequency, sample_size, metrics_summary, engine_version, executed_at_utc
      FROM medini.medini_backtests
      ORDER BY executed_at_utc DESC
      LIMIT 50
    `;
    const result = await runMediniQuery(sql, []);
    res.status(200).json({
      mode: result.mode,
      backtests: result.rows,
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
      backtestId,
      name,
      ruleIds,
      trainStart,
      trainEnd,
      testStart,
      testEnd,
      baselineFrequency,
      sampleSize,
      metricsSummary,
      engineVersion,
    } = body;

    if (!backtestId || !name || !trainStart || !trainEnd || !testStart || !testEnd || !Number.isFinite(sampleSize)) {
      res.status(400).json({ error: 'Invalid backtest payload.' });
      return;
    }

    const sql = `
      INSERT INTO medini.medini_backtests (
        backtest_id, name, rule_ids, train_start, train_end, test_start, test_end,
        baseline_frequency, sample_size, metrics_summary, engine_version
      ) VALUES (
        $1, $2, $3::jsonb, $4::date, $5::date, $6::date, $7::date,
        $8, $9, $10::jsonb, $11
      )
      ON CONFLICT (backtest_id) DO NOTHING
      RETURNING backtest_id, executed_at_utc
    `;
    const resIns = await runMediniQuery(sql, [
      backtestId,
      String(name),
      JSON.stringify(ruleIds || []),
      trainStart,
      trainEnd,
      testStart,
      testEnd,
      typeof baselineFrequency === 'number' ? baselineFrequency : null,
      Number(sampleSize),
      JSON.stringify(metricsSummary || {}),
      engineVersion || 'av-medini-calc-1.0.0',
    ]);

    res.status(200).json({
      mode: resIns.mode,
      persisted: resIns.rows[0] || { backtest_id: backtestId },
      warning: resIns.warning || null,
    });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
