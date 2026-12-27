// REGRESSION — sign-out control + server-side logout invalidation
// (founder defect, 2026-12-27). Two halves:
//   (1) The workbench page loads the persistent sign-out control,
//       which POSTs /api/auth/logout.
//   (2) Logout INVALIDATES the session server-side: the exact same
//       wb_session credential that authenticated before logout is
//       refused (401) after it — on /api/me and on /api/state alike.
//       Cookie-clearing alone would leave the stateless token valid;
//       the revocation denylist in src/lib/auth.js is what this suite
//       guards.
// Negative controls: the page checker is run against the pre-fix page
// shape (no signout.js) and must flag it; this file also fails
// outright against the pre-fix auth.js (no revokeSession export).
// Ported from the Kairo twin's cure (commit d40b848b) — Faith has a
// single workbench page and no EARS routes, so the protected-route
// leg runs on /api/state instead of the calibration route.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.WORKBENCH_SESSION_SECRET = 'logout-regression-secret';
const auth = await import('../src/lib/auth.js');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html'];

// --- (1) the persistent control -------------------------------------------
export function signOutProblems(html, signoutJs) {
  const problems = [];
  if (!html.includes('src="/signout.js"')) problems.push('page does not load /signout.js');
  if (!signoutJs) problems.push('public/signout.js is missing');
  else {
    if (!signoutJs.includes("fetch('/api/me')")) problems.push('signout.js does not gate the control on /api/me');
    if (!signoutJs.includes("'Sign out'") && !signoutJs.includes('"Sign out"')) problems.push('signout.js carries no "Sign out" control label');
    if (!signoutJs.includes("/api/auth/logout")) problems.push('signout.js does not call /api/auth/logout');
    if (!signoutJs.includes("method: 'POST'")) problems.push('signout.js does not POST the logout');
    if (!signoutJs.includes('position:fixed')) problems.push('signout control is not persistently positioned (fixed)');
  }
  return problems;
}

test('the workbench page carries the persistent sign-out control', () => {
  const js = readFileSync(join(ROOT, 'public', 'signout.js'), 'utf8');
  for (const page of PAGES) {
    const html = readFileSync(join(ROOT, 'public', page), 'utf8');
    assert.deepEqual(signOutProblems(html, js), [], `${page} must load a working sign-out control`);
  }
});

test('NEGATIVE CONTROL: the page checker flags the pre-fix page (no sign-out control)', () => {
  const js = readFileSync(join(ROOT, 'public', 'signout.js'), 'utf8');
  for (const page of PAGES) {
    const fixed = readFileSync(join(ROOT, 'public', page), 'utf8');
    const prefix = fixed.replace('<script src="/signout.js"></script>', '');
    assert.notEqual(prefix, fixed, 'fixture construction must actually remove the control script');
    const problems = signOutProblems(prefix, js);
    assert.ok(problems.some((p) => p.includes('does not load /signout.js')), `${page}: pre-fix shape must be flagged, got ${problems}`);
  }
  assert.ok(signOutProblems('<html></html>', '').length >= 2, 'missing signout.js entirely must be flagged');
});

// --- (2) server-side invalidation ------------------------------------------
const reqWith = (cookie) => ({ headers: { cookie } });

test('unit: revokeSession kills the exact credential, spares others', () => {
  const c1 = auth.issueSessionCookie({ id: 'u1', email: 'ops@example.com' }).split(';')[0];
  const c2 = auth.issueSessionCookie({ id: 'u2', email: 'other@example.com' }).split(';')[0];
  assert.equal(auth.readSession(reqWith(c1))?.email, 'ops@example.com');
  assert.equal(auth.revokeSession(reqWith(c1)), true);
  assert.equal(auth.readSession(reqWith(c1)), null, 'the revoked credential must be refused');
  assert.equal(auth.readSession(reqWith(c2))?.email, 'other@example.com', 'other sessions stay valid');
  assert.match(auth.clearSessionCookie(), /Max-Age=0/);
});

const PORT = 44327;
const BASE = `http://127.0.0.1:${PORT}`;
let child = null;

async function waitReady() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`${BASE}/api/config`); if (r.status === 200) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('workbench server did not come up');
}

before(async () => {
  child = spawn(process.execPath, [join(ROOT, 'src', 'server.js')], {
    env: {
      ...process.env,
      PORT: String(PORT),
      WORKBENCH_HOST: '127.0.0.1',
      WORKBENCH_SESSION_SECRET: 'logout-regression-secret',
      CLERK_SECRET_KEY: 'sk_test_dummy_posture_only',
    },
    stdio: 'ignore',
  });
  await waitReady();
});

after(() => { if (child) child.kill('SIGKILL'); });

test('API flow: same credential is 200 before logout and 401 after, on protected routes', async () => {
  const cookie = auth.issueSessionCookie({ id: 'u-live', email: 'info@apexgrideng.com' }).split(';')[0];
  const get = (path, ck) => fetch(`${BASE}${path}`, ck ? { headers: { cookie: ck } } : {});

  assert.equal((await get('/api/state')).status, 401, 'no credential → 401');
  const meBefore = await get('/api/me', cookie);
  assert.equal(meBefore.status, 200, 'credential authenticates before logout');
  const stateBefore = await get('/api/state', cookie);
  assert.equal(stateBefore.status, 200, 'protected route answers before logout');

  const out = await fetch(`${BASE}/api/auth/logout`, { method: 'POST', headers: { cookie } });
  assert.equal(out.status, 200);
  assert.equal((await out.json()).revoked, true, 'logout must report a server-side revocation');

  assert.equal((await get('/api/me', cookie)).status, 401, 'SAME credential after logout → 401 (/api/me)');
  assert.equal((await get('/api/state', cookie)).status, 401, 'SAME credential after logout → 401 (/api/state)');
});
