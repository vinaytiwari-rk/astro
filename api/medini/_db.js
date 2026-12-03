// Shared Vercel Serverless / Node PostgreSQL helper for AV Medini.
// Operates strictly on the `medini` schema when DATABASE_URL is configured,
// and signals clean `fallback_offline` status when no Postgres URL is present.

export function getMediniDatabaseConfig() {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
  const adminToken = process.env.MEDINI_ADMIN_TOKEN || '';
  return {
    hasDatabaseUrl: Boolean(databaseUrl && databaseUrl.trim().length > 0),
    databaseUrl,
    hasAdminToken: Boolean(adminToken && adminToken.trim().length > 0),
    adminToken,
  };
}

export function setMediniCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Medini-Admin-Token');
}

export function verifyMediniWriteAuthorization(req) {
  const { adminToken, hasAdminToken } = getMediniDatabaseConfig();
  if (!hasAdminToken) {
    return {
      authorized: false,
      status: 403,
      reason: 'Write operations require MEDINI_ADMIN_TOKEN to be configured on the server.',
    };
  }
  const headerToken =
    req.headers?.['x-medini-admin-token'] ||
    (typeof req.headers?.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')
      ? req.headers.authorization.slice(7).trim()
      : '');
  if (!headerToken || headerToken !== adminToken) {
    return {
      authorized: false,
      status: 401,
      reason: 'Unauthorized: invalid or missing AV Medini admin token.',
    };
  }
  return { authorized: true, status: 200 };
}

let sharedPool = null;
let sharedPoolUrl = '';

export async function runMediniQuery(sql, params = []) {
  const { hasDatabaseUrl, databaseUrl } = getMediniDatabaseConfig();
  if (!hasDatabaseUrl) {
    return { mode: 'fallback_offline', rows: [] };
  }

  // Dynamically import `pg` if installed in deployment runtime so Capacitor/client builds
  // and Vercel static bundles never fail if `pg` is externalized or omitted locally.
  try {
    if (!sharedPool || sharedPoolUrl !== databaseUrl) {
      const pgMod = await import('pg');
      const Pool = pgMod.Pool || pgMod.default?.Pool;
      if (!Pool) {
        return { mode: 'fallback_offline', rows: [], warning: 'pg Pool unavailable' };
      }
      sharedPool = new Pool({ connectionString: databaseUrl, max: 3 });
      sharedPoolUrl = databaseUrl;
    }
    const result = await sharedPool.query(sql, params);
    return { mode: 'postgres', rows: result.rows || [] };
  } catch (err) {
    return {
      mode: 'fallback_offline',
      rows: [],
      warning: err instanceof Error ? err.message : 'Postgres driver not connected',
    };
  }
}
