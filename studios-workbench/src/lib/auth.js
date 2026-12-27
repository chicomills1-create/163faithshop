// Auth adapter — ONE seam, swappable by configuration (founder amendment
// 2026-12-26). Today: Clerk, EMAIL-CODE flow only (verified end-to-end;
// the Clerk Google OAuth leg is broken — never used here). Tomorrow:
// the house Identity ops pool (after the Dec 28–29 canary) replaces this
// adapter via AUTH_PROVIDER; routes and UI do not change.
// FAITH TWIN NOTE: the instance here is Faith's own Clerk
// (clerk.163faith.com — the same instance the 163faith.com shell uses).
// FAITH PORT (staged 2026-12-27, Director takeover crew): this file is
// the Kairo twin's round-2 server-side flow with only the instance
// adaptations (FAPI default, migration note, origin evidence) changed.
//
// Flow: browser runs ClerkJS against the instance FAPI → email code →
// session JWT → POST /api/auth/clerk → this adapter verifies the JWT
// against the instance JWKS, resolves the user's primary email through
// the Clerk Backend API, checks the ops ALLOWLIST, and issues our own
// httpOnly session cookie (HMAC-signed). No Clerk secret ever reaches
// the browser; no cloud credentials ever reach the browser (R7).
import { createVerify, createPublicKey, createHmac, createHash, timingSafeEqual } from 'node:crypto';

const FAPI = () => (process.env.CLERK_FAPI_HOST || 'https://clerk.163faith.com').replace(/\/$/, '');
let jwksCache = { at: 0, keys: [] };

async function fetchJwks(fetchImpl) {
  if (Date.now() - jwksCache.at < 10 * 60 * 1000 && jwksCache.keys.length) return jwksCache.keys;
  const doFetch = fetchImpl || globalThis.fetch;
  const r = await doFetch(`${FAPI()}/.well-known/jwks.json`);
  if (!r.ok) throw new Error(`JWKS fetch failed: ${r.status}`);
  const body = await r.json();
  jwksCache = { at: Date.now(), keys: body.keys || [] };
  return jwksCache.keys;
}

// The token issuer is whatever THIS instance declares in its own OIDC
// discovery document — NOT assumed to equal the FAPI host. The Faith
// instance is proxied through the site domain: clerk.163faith.com's
// openid-configuration declares issuer `https://163faith.com/api/__clerk`,
// and its session JWTs carry exactly that iss. The pre-cure check
// (`iss === FAPI()`) therefore rejected every genuine Faith token with
// 'wrong token issuer' (diagnosed 2026-12-27: signature + expiry passed,
// the iss comparison was the sole failure; Render logs show every
// correct-code POST /api/auth/email/verify → 400 via this throw, while
// the Kairo instance — whose declared issuer DOES equal its FAPI host —
// passed unchanged). The check stays exact-match at full strength: a
// token from any other instance still fails. If the discovery document
// cannot be fetched, the expectation falls back to the FAPI host —
// today's behavior, fail-closed, never weaker.
let issuerCache = { at: 0, issuer: null };
export async function expectedIssuer(fetchImpl) {
  if (Date.now() - issuerCache.at < 10 * 60 * 1000 && issuerCache.issuer) return issuerCache.issuer;
  try {
    const doFetch = fetchImpl || globalThis.fetch;
    const r = await doFetch(`${FAPI()}/.well-known/openid-configuration`);
    if (r.ok) {
      const body = await r.json();
      if (body && typeof body.issuer === 'string' && body.issuer) {
        issuerCache = { at: Date.now(), issuer: body.issuer.replace(/\/$/, '') };
        return issuerCache.issuer;
      }
    }
  } catch { /* fail closed to the FAPI-host expectation below */ }
  return FAPI();
}

export async function verifyClerkJwt(token, fetchImpl) {
  const [h, p, sig] = String(token).split('.');
  if (!h || !p || !sig) throw new Error('malformed session token');
  const header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  const keys = await fetchJwks(fetchImpl);
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('unknown signing key');
  const key = createPublicKey({ key: jwk, format: 'jwk' });
  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${h}.${p}`);
  if (!verifier.verify(key, Buffer.from(sig, 'base64url'))) throw new Error('bad token signature');
  if (payload.exp && payload.exp * 1000 < Date.now()) throw new Error('token expired');
  if (payload.iss && payload.iss !== (await expectedIssuer(fetchImpl))) throw new Error('wrong token issuer');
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
  if (mac.length !== expect.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null;
  if (isSessionRevoked(body)) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.exp < Date.now()) return null;
  return payload;
}

// Server-side session revocation — what makes logout real. wb_session
// is a stateless HMAC token, so clearing the browser's cookie alone
// leaves a retained token value fully valid until its 12 h expiry.
// Logout therefore records the token body's digest in this denylist;
// readSession rejects a revoked token even though its signature and
// expiry still check out. Only a token carrying OUR valid HMAC can be
// revoked (a forged value cannot stuff the list). The list is
// in-memory — the same posture as the email-flow store below: a
// service restart clears it, after which a revoked token would verify
// again until its own expiry. Entries purge at the token's exp.
// (Ported from the Kairo twin's cure, commit d40b848b, 2026-12-27 —
// the founder-ordered template for the Faith battery's sign-out leg.)
const revokedSessions = new Map(); // sha256(token body) -> exp (ms)
const sessionDigest = (body) => createHash('sha256').update(body).digest('hex');
function purgeRevoked(now = Date.now()) {
  for (const [k, exp] of revokedSessions) if (exp <= now) revokedSessions.delete(k);
}
export function isSessionRevoked(body) {
  purgeRevoked();
  return revokedSessions.has(sessionDigest(body));
}
export function revokeSession(req) {
  const cookie = req.headers.cookie || '';
  const m = /(?:^|;\s*)wb_session=([^;]+)/.exec(cookie);
  if (!m) return false;
  const [body, mac] = m[1].split('.');
  if (!body || !mac) return false;
  const expect = createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  if (mac.length !== expect.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return false;
  let exp = Date.now() + 12 * 3600 * 1000;
  try { exp = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')).exp || exp; } catch { /* keep default horizon */ }
  if (exp <= Date.now()) return false; // already dead on its own
  purgeRevoked();
  revokedSessions.set(sessionDigest(body), exp);
  return true;
}
export function clearSessionCookie() {
  return `wb_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}

// ---------------------------------------------------------------------------
// SERVER-SIDE EMAIL-CODE FLOW (round 2, 2026-12-27 — replaces browser
// ClerkJS on the gate's critical path).
//
// Why: this Clerk instance is PRODUCTION and domain-locked. FAPI rejects
// every request whose Origin is not the instance domain (163faith.com)
// with 400 `origin_invalid` — proven on the Kairo twin's instance in a
// real browser (Clerk.loaded stuck false, /v1/client + /v1/environment
// both 400, console: "Production Keys are only allowed for domain
// \"app.kairobot.ai\"") and for THIS instance by the round-2 crew's
// control check: clerk.163faith.com /v1/client with Origin
// faith-studios-workbench.onrender.com → the same 400 origin_invalid;
// with Origin https://www.163faith.com → 200 (Kairo workbench
// BUILD-RECORD, round-2 addendum). The workbench is served from
// onrender.com, so browser ClerkJS can NEVER initialize here, no
// matter how the calls are sequenced. Server-side requests carry no
// Origin, FAPI answers, and the whole flow was prototype-proven from
// this estate before this code was written (prime GET /v1/client →
// POST /v1/client/sign_ins sets the `__client` cookie →
// attempt_first_factor reaches real verification → sessions/:id/tokens
// yields the JWT the existing exchange already consumes).
//
// The browser now talks only to this server:
//   POST /api/auth/email/start  {email} → server creates the FAPI
//     sign-in (Clerk emails the code; code lifetime is Clerk's, ~10 min)
//     and binds the FAPI cookie jar to a flow record behind an
//     HMAC-signed httpOnly cookie.
//   POST /api/auth/email/verify {code}  → server attempts the factor,
//     mints the session JWT, and runs the SAME verify + allowlist +
//     wb_session issuance as the /api/auth/clerk exchange.
// Security posture preserved: allowlist checked before any code is
// sent and again at issuance; per-IP and per-email start rate limits;
// per-flow verify-attempt cap; flows expire with the code.

const FAPI_VERSION_Q = '__clerk_api_version=2025-11-10&_clerk_js_version=5.128.3';
export const EMAIL_FLOW_TTL_MS = 10 * 60 * 1000; // matches Clerk's code lifetime (expire_at in the create response)
export const EMAIL_FLOW_MAX_ATTEMPTS = 5;

export class ClerkFlowError extends Error {
  constructor(message, { clerkCode = null, status = 0 } = {}) {
    super(message);
    this.name = 'ClerkFlowError';
    this.clerkCode = clerkCode;
    this.status = status;
  }
}

export class FapiJar {
  constructor() { this.map = new Map(); }
  absorb(res) {
    const cookies = typeof res.headers?.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const c of cookies) {
      const [pair] = String(c).split(';');
      const i = pair.indexOf('=');
      if (i > 0) this.map.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
  }
  header() { return [...this.map.entries()].map(([k, v]) => `${k}=${v}`).join('; '); }
  get size() { return this.map.size; }
}

async function fapiRequest(jar, method, path, fields, fetchImpl) {
  const doFetch = fetchImpl || globalThis.fetch;
  const res = await doFetch(`${FAPI()}${path}?${FAPI_VERSION_Q}`, {
    method,
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      ...(jar && jar.size ? { cookie: jar.header() } : {}),
    },
    body: fields ? new URLSearchParams(fields).toString() : undefined,
    redirect: 'manual',
  });
  if (jar) jar.absorb(res);
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = null; }
  if (!body) throw new ClerkFlowError(`Clerk sign-in service returned an unreadable response (${res.status}).`, { status: res.status });
  if (res.status >= 400) {
    const e0 = body.errors?.[0] || {};
    throw new ClerkFlowError(e0.long_message || e0.message || `Clerk sign-in failed (${res.status}).`, { clerkCode: e0.code || null, status: res.status });
  }
  return body;
}

// Creates the FAPI sign-in and has Clerk email the code. The priming
// GET /v1/client matters: the create response only sets the `__client`
// cookie (which the attempt call requires) when a client exists first —
// without it the attempt dies 401 `signed_out` (prototype-proven).
export async function startEmailCode(email, fetchImpl) {
  const jar = new FapiJar();
  await fapiRequest(jar, 'GET', '/v1/client', null, fetchImpl);
  const body = await fapiRequest(jar, 'POST', '/v1/client/sign_ins', { identifier: email, strategy: 'email_code' }, fetchImpl);
  const signIn = body.response;
  if (!signIn?.id) throw new ClerkFlowError('Clerk did not create a sign-in attempt.');
  return { signInId: signIn.id, jar, expireAt: signIn.first_factor_verification?.expire_at || null };
}

export async function attemptEmailCode(flow, code, fetchImpl) {
  const body = await fapiRequest(flow.jar, 'POST', `/v1/client/sign_ins/${flow.signInId}/attempt_first_factor`, { strategy: 'email_code', code }, fetchImpl);
  const signIn = body.response || {};
  if (signIn.status === 'complete' && signIn.created_session_id) return { sessionId: signIn.created_session_id };
  return { sessionId: null, status: signIn.status || 'unknown' };
}

export async function fetchSessionToken(flow, sessionId, fetchImpl) {
  const body = await fapiRequest(flow.jar, 'POST', `/v1/client/sessions/${sessionId}/tokens`, {}, fetchImpl);
  const jwt = body.jwt || body.response?.jwt;
  if (!jwt) throw new ClerkFlowError('Clerk did not return a session token.');
  return jwt;
}

// Flow records (in-memory; a restart simply asks for a fresh code).
const emailFlows = new Map();
export function putEmailFlow(id, flow) { emailFlows.set(id, flow); }
export function getEmailFlow(id, now = Date.now()) {
  const f = emailFlows.get(id);
  if (!f) return null;
  if (now > f.expiresAtMs) { emailFlows.delete(id); return null; }
  return f;
}
export function deleteEmailFlow(id) { emailFlows.delete(id); }

// Minimal sliding-window rate limiter. Returns true when the hit puts
// the key OVER its allowance for the window.
const rlBuckets = new Map();
export function rateLimitHit(key, max, windowMs, now = Date.now()) {
  const arr = (rlBuckets.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  rlBuckets.set(key, arr);
  return arr.length > max;
}

// The flow cookie carries only an HMAC-signed opaque id — the FAPI jar
// and sign-in id never leave the server.
export function issueFlowCookie(id) {
  const mac = createHmac('sha256', sessionSecret()).update(`flow:${id}`).digest('base64url');
  return `wb_flow=${id}.${mac}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(EMAIL_FLOW_TTL_MS / 1000)}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
export function clearFlowCookie() {
  return `wb_flow=; HttpOnly; Path=/; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
export function readFlowId(req) {
  const cookie = req.headers.cookie || '';
  const m = /(?:^|;\s*)wb_flow=([^;]+)/.exec(cookie);
  if (!m) return null;
  const [id, mac] = m[1].split('.');
  if (!id || !mac) return null;
  const expect = createHmac('sha256', sessionSecret()).update(`flow:${id}`).digest('base64url');
  if (mac.length !== expect.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null;
  return id;
}

export const authConfig = () => ({
  provider: process.env.CLERK_SECRET_KEY ? 'clerk-email-code' : 'dev-gate',
  clerk_publishable_key: process.env.CLERK_PUBLISHABLE_KEY || '',
  clerk_fapi_host: FAPI(),
  migration_note: 'Interim gate: Clerk email-code (163faith instance). Migrates to the house Identity ops pool after the Dec 28–29 canary — adapter swap by configuration (AUTH_PROVIDER), not surgery.',
});
