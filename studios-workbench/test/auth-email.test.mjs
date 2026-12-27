import { test } from 'node:test';
import assert from 'node:assert/strict';

// Server-side FAPI email-code flow tests (lib/auth.js), against a
// stub fetch that reproduces the REAL FAPI behavior observed in the
// 2026-12-27 prototype runs against the production instance:
//   - GET /v1/client primes the client.
//   - POST /v1/client/sign_ins sets the `__client` cookie on its
//     response; without that cookie the attempt dies 401 signed_out.
//   - attempt_first_factor with a wrong code → 422
//     form_code_incorrect ("is incorrect"); with the right code →
//     status complete + created_session_id.
//   - POST /v1/client/sessions/:id/tokens → { jwt }.
import {
  startEmailCode, attemptEmailCode, fetchSessionToken,
  putEmailFlow, getEmailFlow, deleteEmailFlow, rateLimitHit, ClerkFlowError,
} from '../src/lib/auth.js';

function stubFapi() {
  const calls = [];
  const fetchImpl = async (url, opts = {}) => {
    const u = new URL(url);
    calls.push({ path: u.pathname, method: opts.method || 'GET', headers: opts.headers || {}, body: opts.body || '' });
    const respond = (status, obj, setCookies = []) => {
      const headers = new Headers({ 'content-type': 'application/json' });
      for (const c of setCookies) headers.append('set-cookie', c);
      return new Response(JSON.stringify(obj), { status, headers });
    };
    if (u.pathname === '/v1/client') {
      return respond(200, { response: { object: 'client', id: 'client_1', sessions: [] }, client: null }, ['__cf_bm=x; Path=/']);
    }
    if (u.pathname === '/v1/client/sign_ins' && opts.method === 'POST') {
      const params = new URLSearchParams(opts.body);
      assert.equal(params.get('strategy'), 'email_code');
      return respond(200, {
        response: {
          object: 'sign_in_attempt', id: 'sia_1', status: 'needs_first_factor',
          first_factor_verification: { object: 'verification_otp', status: 'unverified', strategy: 'email_code', attempts: 0, expire_at: Date.now() + 600_000 },
        },
        client: { object: 'client', id: 'client_1' },
      }, ['__client=clientjwt; Path=/; HttpOnly', '__client_uat=1; Path=/']);
    }
    if (/^\/v1\/client\/sign_ins\/sia_1\/attempt_first_factor$/.test(u.pathname)) {
      // The FAPI requires the client cookie set by the create call.
      if (!/__client=/.test(opts.headers.cookie || '')) {
        return respond(401, { errors: [{ message: 'Signed out', long_message: 'You are signed out', code: 'signed_out' }] });
      }
      const params = new URLSearchParams(opts.body);
      if (params.get('code') === '123456') {
        return respond(200, { response: { object: 'sign_in_attempt', id: 'sia_1', status: 'complete', created_session_id: 'sess_1' }, client: { object: 'client', id: 'client_1' } });
      }
      return respond(422, { errors: [{ message: 'is incorrect', long_message: 'Incorrect code', code: 'form_code_incorrect', meta: { param_name: 'code' } }] });
    }
    if (u.pathname === '/v1/client/sessions/sess_1/tokens') {
      if (!/__client=/.test(opts.headers.cookie || '')) {
        return respond(401, { errors: [{ message: 'Signed out', code: 'signed_out' }] });
      }
      return respond(200, { object: 'token', jwt: 'aaa.bbb.ccc' });
    }
    throw new Error(`stub: unexpected ${opts.method || 'GET'} ${u.pathname}`);
  };
  return { fetchImpl, calls };
}

test('auth-email: start primes the client, creates the sign-in, and the jar captures __client', async () => {
  const { fetchImpl, calls } = stubFapi();
  const started = await startEmailCode('ops@example.com', fetchImpl);
  assert.equal(started.signInId, 'sia_1');
  assert.ok(started.expireAt > Date.now());
  assert.equal(calls[0].path, '/v1/client'); // priming GET first
  assert.equal(calls[1].path, '/v1/client/sign_ins');
  assert.match(started.jar.header(), /__client=clientjwt/);
});

test('auth-email: wrong code throws ClerkFlowError form_code_incorrect; right code completes and yields a session token', async () => {
  const { fetchImpl } = stubFapi();
  const flow = await startEmailCode('ops@example.com', fetchImpl);
  await assert.rejects(
    () => attemptEmailCode(flow, '000000', fetchImpl),
    (e) => e instanceof ClerkFlowError && e.clerkCode === 'form_code_incorrect' && e.status === 422,
  );
  const out = await attemptEmailCode(flow, '123456', fetchImpl);
  assert.equal(out.sessionId, 'sess_1');
  const jwt = await fetchSessionToken(flow, out.sessionId, fetchImpl);
  assert.equal(jwt, 'aaa.bbb.ccc');
});

test('auth-email: without the priming create, the jar carries no __client and the attempt is refused (the proto failure mode)', async () => {
  const { fetchImpl } = stubFapi();
  const { FapiJar } = await import('../src/lib/auth.js');
  const bareFlow = { signInId: 'sia_1', jar: new FapiJar() };
  await assert.rejects(
    () => attemptEmailCode(bareFlow, '123456', fetchImpl),
    (e) => e instanceof ClerkFlowError && e.clerkCode === 'signed_out',
  );
});

test('auth-email: flow store honors expiry and delete', () => {
  putEmailFlow('f1', { email: 'a@b.c', expiresAtMs: Date.now() + 1000 });
  assert.equal(getEmailFlow('f1')?.email, 'a@b.c');
  putEmailFlow('f2', { email: 'x@y.z', expiresAtMs: Date.now() - 1 });
  assert.equal(getEmailFlow('f2'), null); // expired on read
  deleteEmailFlow('f1');
  assert.equal(getEmailFlow('f1'), null);
  assert.equal(getEmailFlow('never-existed'), null);
});

// ---------------------------------------------------------------------------
// Issuer regression suite (2026-12-27 diagnosis): the Faith instance is
// proxied — its discovery document declares issuer
// `https://163faith.com/api/__clerk`, NOT the FAPI host. The pre-cure
// check `iss === FAPI()` rejected every genuine Faith token with
// 'wrong token issuer' AFTER signature + expiry had passed (Render
// logs: every correct-code POST /api/auth/email/verify → 400). These
// tests pin the cure: the expected issuer comes from the instance's own
// openid-configuration, exact-match; any other instance's token still
// fails; a discovery outage falls back to the FAPI host (fail-closed).
import { generateKeyPairSync, createSign } from 'node:crypto';

const ISSUER_ENV = 'https://clerk.163faith.com';
const DECLARED_ISSUER = 'https://163faith.com/api/__clerk';
const OTHER_INSTANCE_ISSUER = 'https://clerk.app.kairobot.ai';

function issuerHarness({ configFails = false } = {}) {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = publicKey.export({ format: 'jwk' });
  jwk.kid = 'issuer-test-kid';
  jwk.alg = 'RS256';
  jwk.use = 'sig';
  const fetchImpl = async (url) => {
    const u = new URL(url);
    if (u.pathname === '/.well-known/jwks.json') {
      return new Response(JSON.stringify({ keys: [jwk] }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (u.pathname === '/.well-known/openid-configuration') {
      if (configFails) throw new Error('discovery unavailable');
      return new Response(JSON.stringify({ issuer: DECLARED_ISSUER }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new Error(`stub: unexpected ${u.pathname}`);
  };
  const sign = (payload) => {
    const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'issuer-test-kid' })).toString('base64url');
    const p = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signer = createSign('RSA-SHA256');
    signer.update(`${h}.${p}`);
    return `${h}.${p}.${signer.sign(privateKey).toString('base64url')}`;
  };
  const base = { sub: 'user_test', sid: 'sess_test', exp: Math.floor(Date.now() / 1000) + 600 };
  return { fetchImpl, sign, base };
}

test('auth-issuer: a token carrying the instance-DECLARED (proxied) issuer verifies', async () => {
  process.env.CLERK_FAPI_HOST = ISSUER_ENV;
  const auth = await import('../src/lib/auth.js?issuer-suite');
  const { fetchImpl, sign, base } = issuerHarness();
  const payload = await auth.verifyClerkJwt(sign({ ...base, iss: DECLARED_ISSUER }), fetchImpl);
  assert.equal(payload.sub, 'user_test');
  assert.equal(await auth.expectedIssuer(fetchImpl), DECLARED_ISSUER);
});

test('auth-issuer: a token from ANOTHER instance (cross-instance) still fails the issuer check', async () => {
  process.env.CLERK_FAPI_HOST = ISSUER_ENV;
  const auth = await import('../src/lib/auth.js?issuer-suite-2');
  const { fetchImpl, sign, base } = issuerHarness();
  await assert.rejects(
    () => auth.verifyClerkJwt(sign({ ...base, iss: OTHER_INSTANCE_ISSUER }), fetchImpl),
    /wrong token issuer/,
  );
});

test('auth-issuer: the bare FAPI host is NOT accepted when the instance declares a different issuer (strictness preserved)', async () => {
  process.env.CLERK_FAPI_HOST = ISSUER_ENV;
  const auth = await import('../src/lib/auth.js?issuer-suite-3');
  const { fetchImpl, sign, base } = issuerHarness();
  await assert.rejects(
    () => auth.verifyClerkJwt(sign({ ...base, iss: ISSUER_ENV }), fetchImpl),
    /wrong token issuer/,
  );
});

test('auth-issuer: a bad signature still fails before the issuer check', async () => {
  process.env.CLERK_FAPI_HOST = ISSUER_ENV;
  const auth = await import('../src/lib/auth.js?issuer-suite');
  const { fetchImpl, sign, base } = issuerHarness();
  const [h, p] = sign({ ...base, iss: DECLARED_ISSUER }).split('.');
  await assert.rejects(
    () => auth.verifyClerkJwt(`${h}.${p}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`, fetchImpl),
    /bad token signature/,
  );
});

test('auth-issuer: discovery outage falls back to the FAPI-host expectation (fail-closed, never weaker)', async () => {
  process.env.CLERK_FAPI_HOST = ISSUER_ENV;
  const auth = await import('../src/lib/auth.js?issuer-fallback');
  const { fetchImpl, sign, base } = issuerHarness({ configFails: true });
  const ok = await auth.verifyClerkJwt(sign({ ...base, iss: ISSUER_ENV }), fetchImpl);
  assert.equal(ok.sub, 'user_test');
  await assert.rejects(
    () => auth.verifyClerkJwt(sign({ ...base, iss: DECLARED_ISSUER }), fetchImpl),
    /wrong token issuer/,
  );
});

test('auth-email: rate limiter allows up to max, then reports over-limit', () => {
  const key = `test:${Math.random()}`;
  const now = Date.now();
  assert.equal(rateLimitHit(key, 2, 60_000, now), false);
  assert.equal(rateLimitHit(key, 2, 60_000, now), false);
  assert.equal(rateLimitHit(key, 2, 60_000, now), true);
  // Old hits fall out of the window.
  assert.equal(rateLimitHit(key, 2, 60_000, now + 61_000), false);
});
