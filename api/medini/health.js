import { getMediniDatabaseConfig, runMediniQuery, setMediniCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const cfg = getMediniDatabaseConfig();
  if (!cfg.hasDatabaseUrl) {
    return res.status(200).json({
      ok: true,
      storageMode: 'fallback_offline',
      postgresConfigured: false,
      adminWritesEnabled: cfg.hasAdminToken,
      schema: 'medini',
      checkedAtUtc: new Date().toISOString(),
    });
  }

  const probe = await runMediniQuery(
    `SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'medini'`
  );

  return res.status(200).json({
    ok: true,
    storageMode: probe.mode,
    postgresConfigured: true,
    mediniSchemaReady: probe.rows.length > 0,
    adminWritesEnabled: cfg.hasAdminToken,
    warning: probe.warning || null,
    checkedAtUtc: new Date().toISOString(),
  });
}
