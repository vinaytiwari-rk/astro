import { runMediniQuery, setMediniCorsHeaders, verifyMediniWriteAuthorization } from './_db.js';

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    const result = await runMediniQuery(
      `SELECT r.*, s.book_title_en, s.author, s.edition
       FROM medini.medini_classical_rules r
       JOIN medini.medini_classical_sources s ON s.source_id = r.source_id
       ORDER BY r.rule_id ASC`
    );
    return res.status(200).json({
      storageMode: result.mode,
      rules: result.rows,
      warning: result.warning || null,
    });
  }

  if (req.method === 'POST') {
    const auth = verifyMediniWriteAuthorization(req);
    if (!auth.authorized) {
      return res.status(auth.status).json({ error: auth.reason });
    }
    const body = req.body || {};
    if (!body.ruleId || !body.sourceId || !body.verifiedTranslation) {
      return res.status(400).json({ error: 'ruleId, sourceId, and verifiedTranslation are required.' });
    }
    const inserted = await runMediniQuery(
      `INSERT INTO medini.medini_classical_rules
       (rule_id, source_id, chapter_ref, verse_ref, verified_translation, explanation_en, explanation_hi, applicable_category, applicable_geography, indicated_outcome, rule_status, reviewer)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (rule_id) DO NOTHING
       RETURNING rule_id`,
      [
        body.ruleId,
        body.sourceId,
        body.chapterRef || 'User Annotation',
        body.verseRef || 'Experimental Hypothesis',
        body.verifiedTranslation,
        body.explanationEn || '',
        body.explanationHi || '',
        body.applicableCategory || 'general',
        body.applicableGeography || 'global',
        body.indicatedOutcome || '',
        body.ruleStatus === 'experimental' ? 'experimental' : 'interpretation',
        body.reviewer || 'Authenticated Admin',
      ]
    );
    return res.status(201).json({ storageMode: inserted.mode, created: inserted.rows });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
