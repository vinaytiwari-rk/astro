import { runMediniQuery, setMediniCorsHeaders, verifyMediniWriteAuthorization } from './_db.js';

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    const result = await runMediniQuery(
      `SELECT country_id, iso_alpha2, iso_alpha3, name_en, name_hi, continent, capital_city, latitude, longitude, primary_timezone
       FROM medini.medini_countries
       WHERE deleted_at IS NULL
       ORDER BY name_en ASC`
    );
    return res.status(200).json({
      storageMode: result.mode,
      countries: result.rows,
      warning: result.warning || null,
    });
  }

  if (req.method === 'POST') {
    const auth = verifyMediniWriteAuthorization(req);
    if (!auth.authorized) {
      return res.status(auth.status).json({ error: auth.reason });
    }
    return res.status(202).json({
      accepted: true,
      message: 'Authorized write path verified cleanly.',
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
