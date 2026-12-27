import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Gate sign-in tests — ROUND 2 (server-side flow), 2026-12-27.
// Round 1's browser-ClerkJS gate could never work on this surface:
// the production Clerk instance is domain-locked and FAPI rejects the
// workbench's onrender.com Origin with 400 origin_invalid, so
// Clerk.client never populates in a real browser (proven live). The
// round-2 gate loads NO ClerkJS: it posts to this server's
// /api/auth/email/start + /verify, and the server runs the FAPI flow.
// These tests run the real gate.js against a stubbed DOM/fetch and
// pin that behavior. Negative control: against the round-1 gate.js,
// the flow tests fail (it never calls our API and it injects the
// Clerk script) — verified by the crew when this suite was written.

const GATE_SRC = readFileSync(new URL(process.env.GATE_SRC_PATH || '../public/gate.js', import.meta.url), 'utf8');

function boot(api) {
  const els = {};
  const mk = (id) => (els[id] ||= { style: {}, value: '', textContent: '', onsubmit: null });
  const createdScripts = [];
  const fetches = [];
  const documentStub = {
    getElementById: (id) => mk(id),
    createElement: (tag) => { if (tag === 'script') createdScripts.push(tag); return { dataset: {}, style: {} }; },
    head: { appendChild: () => {} },
  };
  const fetchStub = async (url, opts = {}) => {
    fetches.push({ url, opts });
    if (url === '/api/config') return { ok: true, json: async () => ({ provider: 'clerk-email-code' }) };
    if (url === '/api/me') return { ok: false, json: async () => ({}) };
    if (url === '/api/auth/email/start' || url === '/api/auth/email/verify') {
      const r = api[url](JSON.parse(opts.body || '{}'));
      return { ok: r.ok, status: r.ok ? 200 : 400, json: async () => r.body };
    }
    throw new Error(`unexpected fetch ${url}`);
  };
  for (const id of ['gate', 'gate-form', 'gate-msg', 'gate-email', 'gate-code', 'gate-code-row']) mk(id);
  let reloaded = false;
  const sandbox = {
    window: {},
    document: documentStub,
    fetch: fetchStub,
    location: { reload: () => { reloaded = true; } },
    setTimeout,
    clearTimeout,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(GATE_SRC, sandbox);
  return { els, createdScripts, fetches, wasReloaded: () => reloaded };
}

const flush = async (ms = 10) => { await new Promise((r) => setTimeout(r, ms)); };
const submit = (els) => els['gate-form'].onsubmit({ preventDefault() {} });

const happyApi = {
  '/api/auth/email/start': () => ({ ok: true, body: { ok: true } }),
  '/api/auth/email/verify': () => ({ ok: true, body: { ok: true, email: 'ops@example.com' } }),
};

test('gate: email submit calls the server start endpoint and reveals the code row', async () => {
  const { els, fetches } = boot(happyApi);
  await flush();
  els['gate-email'].value = 'ops@example.com';
  await submit(els);
  const start = fetches.find((f) => f.url === '/api/auth/email/start');
  assert.ok(start, 'start endpoint was called');
  assert.equal(JSON.parse(start.opts.body).email, 'ops@example.com');
  assert.equal(els['gate-code-row'].style.display, 'block');
  assert.match(els['gate-msg'].textContent, /^Code sent to ops@example\.com/);
});

test('gate: code submit verifies through the server and reloads into the app', async () => {
  const { els, fetches, wasReloaded } = boot(happyApi);
  await flush();
  els['gate-email'].value = 'ops@example.com';
  await submit(els);
  els['gate-code'].value = '123456';
  await submit(els);
  const verify = fetches.find((f) => f.url === '/api/auth/email/verify');
  assert.ok(verify, 'verify endpoint was called');
  assert.equal(JSON.parse(verify.opts.body).code, '123456');
  assert.equal(wasReloaded(), true);
});

test('gate: server rejection at start (allowlist) surfaces verbatim and keeps the code row hidden', async () => {
  const api = { ...happyApi, '/api/auth/email/start': () => ({ ok: false, body: { error: 'not on the ops allowlist' } }) };
  const { els } = boot(api);
  await flush();
  els['gate-email'].value = 'stranger@example.com';
  await submit(els);
  assert.equal(els['gate-msg'].textContent, 'not on the ops allowlist');
  assert.notEqual(els['gate-code-row'].style.display, 'block');
});

test('gate: incorrect code surfaces the server message and stays on the code step', async () => {
  const api = { ...happyApi, '/api/auth/email/verify': () => ({ ok: false, body: { error: 'Incorrect code — check the newest email and try again.', code: 'form_code_incorrect' } }) };
  const { els, wasReloaded } = boot(api);
  await flush();
  els['gate-email'].value = 'ops@example.com';
  await submit(els);
  els['gate-code'].value = '000000';
  await submit(els);
  assert.match(els['gate-msg'].textContent, /Incorrect code/);
  assert.equal(els['gate-code-row'].style.display, 'block');
  assert.equal(wasReloaded(), false);
});

test('gate: expired flow resets to the email step', async () => {
  const api = { ...happyApi, '/api/auth/email/verify': () => ({ ok: false, body: { error: 'That code has expired — request a new one.', code: 'FLOW_EXPIRED' } }) };
  const { els } = boot(api);
  await flush();
  els['gate-email'].value = 'ops@example.com';
  await submit(els);
  els['gate-code'].value = '123456';
  await submit(els);
  assert.match(els['gate-msg'].textContent, /expired/);
  assert.equal(els['gate-code-row'].style.display, 'none');
  assert.equal(els['gate-code'].value, '');
});

test('gate: no ClerkJS — the gate creates no script element and fetches no Clerk URL', async () => {
  const { els, createdScripts, fetches } = boot(happyApi);
  await flush();
  els['gate-email'].value = 'ops@example.com';
  await submit(els);
  els['gate-code'].value = '123456';
  await submit(els);
  assert.equal(createdScripts.length, 0);
  assert.ok(fetches.every((f) => !/clerk/i.test(f.url)), `no clerk fetch, saw: ${fetches.map((f) => f.url).join(', ')}`);
});
