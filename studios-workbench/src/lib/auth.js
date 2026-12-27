// Auth adapter — ONE seam, swappable by configuration (founder amendment
// 2026-12-26). Today: Clerk, EMAIL-CODE flow only (verified end-to-end;
// the Clerk Google OAuth leg is broken — never used here). Tomorrow:
// the house Identity ops pool (after the Dec 28–29 canary) replaces this
// adapter via AUTH_PROVIDER; routes and UI do not change.
// FAITH TWIN NOTE: the instance here is Faith's own Clerk
// (clerk.163faith.com — the same instance the 163faith.com shell uses).
//
// Flow: browser runs ClerkJS against the instance FAPI → email code →
// session JWT → POST /api/auth/clerk → this adapter verifies the JWT
// against the instance JWKS, resolves the user's primary email through
// the Clerk Backend API, checks the ops ALLOWLIST, and issues our own
// httpOnly session cookie (HMAC-signed). No Clerk secret ever reaches
// the browser; no cloud credentials ever reach the browser (R7).
import { createVerify, createPublicKey, createHmac, timingSafeEqual } from 'node:crypto';

const FAPI = () => (process.env.CLERK_FAPI_HOST || 'https://clerk.163faith.com').replace(/\/$/, '');
let jwksCache = { at: 0, keys: [] };

async function fetchJwks() {
  if (Date.now() - jwksCache.at < 10 * 60 * 1000 && jwksCache.keys.length) return jwksCache.keys;
  const r = await fetch(`${FAPI()}/.well-known/jwks.json`);
  if (!r.ok) throw new Error(`JWKS fetch failed: ${r.status}`);
  const body = await r.json();
  jwksCache = { at: Date.now(), keys: body.keys || [] };
  return jwksCache.keys;
}

export async function verifyClerkJwt(token) {
  const [h, p, sig] = String(token).split('.');
  if (!h || !p || !sig) throw new Error('malformed session token');
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  const keys = await fetchJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('unknown signing key');
  const key = createPublicKey({ key: jwk, format: 'jwk' });
  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${h}.${p}`);
  if (!verifier.verify(key, Buffer.from(sig, 'base64url'))) throw new Error('bad token signature');
  if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error('token expired');
  if (payload.iss && payload.iss !== FAPI()) throw new Error('wrong token issuer');
  return payload; // { sub: user_id, sid: session_id, ... }
}

export async function clerkUserEmail(userId) {
  const secret = process.env.CLERK_SECRET_KEY;
  if (!secret) throw new Error('CLERK_SECRET_KEY not configured');
  const r = await fetch(`https://api.clerk.com/v1/users/${userId}`, { headers: { authorization: `Bearer ${secret}` } });
  if (!r.ok) throw new Error(`Clerk user lookup failed: ${r.status}`);
  const u = await r.json();
  const primary = (u.email_addresses || []).find((e) => e.id === u.primary_email_address_id) || (u.email_addresses || [])[0];
  return primary?.email_address || null;
}

export function allowlist() {
  const raw = process.env.WORKBENCH_ALLOWLIST || 'chicomills1@gmail.com,info@apexgrideng.com';
  return raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

const sessionSecret = () => process.env.WORKBENCH_SESSION_SECRET || 'dev-only-secret-change-me';
export function issueSessionCookie(user) {
  const payload = { sub: user.id, email: user.email, exp: Date.now() + 12 * 3600 * 1000 };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const mac = createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  return `wb_session=${body}.${mac}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${12 * 3600}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
export function readSession(req) {
  const cookie = req.headers.cookie || '';
  const m = /(?:^|;\s*)wb_session=([^;]+)/.exec(cookie);
  if (!m) return null;
  const [body, mac] = m[1].split('.');
  if (!body || !mac) return null;
  const expect = createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.exp < Date.now()) return null;
  return payload;
}

export const authConfig = () => ({
  provider: process.env.CLERK_SECRET_KEY ? 'clerk-email-code' : 'dev-gate',
  clerk_publishable_key: process.env.CLERK_PUBLISHABLE_KEY || '',
  clerk_fapi_host: FAPI(),
  migration_note: 'Interim gate: Clerk email-code (163faith instance). Migrates to the house Identity ops pool after the Dec 28–29 canary — adapter swap by configuration (AUTH_PROVIDER), not surgery.',
});
