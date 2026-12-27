// Gate: Clerk EMAIL-CODE only — SERVER-SIDE flow (round 2, 2026-12-27).
//
// Round 1 loaded ClerkJS in the browser and waited for Clerk.client.
// That can never work here, and the reason is not sequencing: this
// Clerk instance is production and domain-locked — FAPI answers any
// request from an Origin outside the instance domain (163faith.com)
// with 400 `origin_invalid` (control check on this instance:
// /v1/client with Origin faith-studios-workbench.onrender.com → 400
// origin_invalid; Origin https://www.163faith.com → 200; the full
// real-browser proof on the identically-locked Kairo instance is in
// the Kairo workbench BUILD-RECORD, round-2 addendum).
// The workbench is served from onrender.com, outside that domain, so
// no browser-side ClerkJS flow can initialize against this instance.
// FAITH PORT (staged 2026-12-27): code identical to the Kairo twin's
// round-2 gate; only this comment's instance facts differ.
//
// The browser now talks only to this server. The server runs the FAPI
// email-code flow itself (server requests carry no Origin; FAPI
// answers), Clerk emails the code, the server verifies it and issues
// the same httpOnly ops session the app already consumes. This file
// loads no ClerkJS and no third-party script at all.
(async () => {
  const cfg = await (await fetch('/api/config')).json();
  const me = await fetch('/api/me');
  if (me.ok) { document.getElementById('gate').style.display = 'none'; return; }
  if (cfg.provider !== 'clerk-email-code') { document.getElementById('gate').style.display = 'none'; return; }
  const form = document.getElementById('gate-form');
  const msg = document.getElementById('gate-msg');
  const NET_FAIL_MSG = 'Could not reach the sign-in service. Check your connection, then try again.';
  let codeSent = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('gate-email').value.trim();
    const code = document.getElementById('gate-code').value.trim();
    try {
      if (!codeSent) {
        const r = await fetch('/api/auth/email/start', {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { msg.textContent = j.error || 'Could not send the code. Try again.'; return; }
        codeSent = true;
        document.getElementById('gate-code-row').style.display = 'block';
        msg.textContent = `Code sent to ${email}. Enter it above — ops allowlist only.`;
        return;
      }
      const r = await fetch('/api/auth/email/verify', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { location.reload(); return; }
      if (j.code === 'FLOW_EXPIRED') {
        codeSent = false;
        document.getElementById('gate-code-row').style.display = 'none';
        document.getElementById('gate-code').value = '';
      }
      msg.textContent = j.error || 'Sign-in failed. Try again.';
    } catch (err) {
      msg.textContent = NET_FAIL_MSG;
    }
  };
})();
