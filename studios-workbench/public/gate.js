// Gate: Clerk EMAIL-CODE only (the Clerk Google OAuth leg is broken and
// is never offered here). Loads ClerkJS from the instance FAPI, runs the
// email-code first factor, exchanges the session JWT for our httpOnly
// ops cookie via /api/auth/clerk (server verifies JWKS + allowlist).
(async () => {
  const cfg = await (await fetch('/api/config')).json();
  const me = await fetch('/api/me');
  if (me.ok) { document.getElementById('gate').style.display = 'none'; return; }
  if (cfg.provider !== 'clerk-email-code') { document.getElementById('gate').style.display = 'none'; return; }
  const script = document.createElement('script');
  script.src = `${cfg.clerk_fapi_host}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`;
  script.dataset.clerkPublishableKey = cfg.clerk_publishable_key;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
  await new Promise((r) => { script.onload = r; });
  const Clerk = window.Clerk;
  await Clerk.load();
  if (Clerk.user) { await exchange(); return; }
  const form = document.getElementById('gate-form');
  const msg = document.getElementById('gate-msg');
  let signInAttempt = null;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('gate-email').value.trim();
    const code = document.getElementById('gate-code').value.trim();
    try {
      if (!signInAttempt) {
        signInAttempt = await Clerk.client.signIn.create({ identifier: email, strategy: 'email_code' });
        document.getElementById('gate-code-row').style.display = 'block';
        msg.textContent = `Code sent to ${email}. Enter it above — ops allowlist only.`;
        return;
      }
      const res = await signInAttempt.attemptFirstFactor({ strategy: 'email_code', code });
      if (res.status === 'complete') { await Clerk.setActive({ session: res.createdSessionId }); await exchange(); }
      else msg.textContent = `Sign-in not complete (status: ${res.status}).`;
    } catch (err) { msg.textContent = err.errors?.[0]?.message || err.message; }
  };
  async function exchange() {
    const token = await Clerk.session.getToken();
    const r = await fetch('/api/auth/clerk', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token }) });
    if (r.ok) location.reload();
    else { const j = await r.json().catch(() => ({})); msg.textContent = j.error || 'Gate rejected the session.'; }
  }
})();
