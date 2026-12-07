import crypto from 'node:crypto';
import { setMediniCorsHeaders } from '../medini/_db.js';

export default async function handler(req, res) {
  setMediniCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ authorized: false, error: 'Method not allowed' });

  const expectedUser = (process.env.VASTU_ADMIN_USER || 'astroashu').trim().toLowerCase();
  const expectedPass = process.env.VASTU_ADMIN_PASSWORD || '';
  if (!expectedPass) {
    return res.status(503).json({
      authorized: false,
      error: 'Vastu admin authentication is not configured on the server (set VASTU_ADMIN_PASSWORD).',
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const userId = String(body.userId || '').trim().toLowerCase();
  const password = String(body.password || '');

  const userMatch = userId === expectedUser;
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(expectedPass, 'utf8');
  const passMatch = a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);

  if (!userMatch || !passMatch) {
    return res.status(401).json({ authorized: false, error: 'Invalid Admin User ID or Password.' });
  }

  return res.status(200).json({ authorized: true, userId: expectedUser });
}
