// Persistent sign-out control — loaded by the workbench page.
// Once /api/me confirms a live session, a fixed "Sign out" control is
// injected at the top-right of the viewport: always visible, desktop
// and mobile widths alike. Activating it POSTs /api/auth/logout —
// which revokes the session SERVER-SIDE (see src/lib/auth.js) — and
// returns the browser to the gate. When no session exists, no control
// is shown (the gate / sign-in panel is the surface instead).
// (Ported from the Kairo twin's cure, commit d40b848b, 2026-12-27;
// only the brand palette differs — Faith gold on black.)
(function () {
  fetch('/api/me')
    .then(async (r) => {
      if (r.status !== 200) return;
      const me = await r.json().catch(() => ({}));
      if (document.getElementById('wb-signout')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'wb-signout';
      b.textContent = 'Sign out';
      b.setAttribute('aria-label', 'Sign out');
      if (me && me.email) b.title = `Signed in as ${me.email} — sign out`;
      const belowBanner = !!document.querySelector('.banner');
      b.style.cssText =
        'position:fixed;' +
        `top:${belowBanner ? '52px' : '12px'};right:12px;z-index:200;` +
        'background:#14100a;color:#d9a441;border:1px solid #3a2f16;' +
        'border-radius:8px;padding:10px 18px;font-size:14px;font-weight:600;' +
        'cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.45);' +
        'min-width:96px;min-height:44px';
      b.addEventListener('click', async () => {
        b.disabled = true;
        b.textContent = 'Signing out…';
        try { await fetch('/api/auth/logout', { method: 'POST' }); } catch { /* the gate is the destination either way */ }
        location.href = '/';
      });
      document.body.appendChild(b);
    })
    .catch(() => {});
})();
