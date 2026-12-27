# 16:3 FAITH STUDIOS — Workbench

The Faith twin of the KAIRO STUDIOS Workbench: **the same system, the
same contract, the same law** — Create → Queue → transport to the GPU
box → Listen & Decide → keeper — skinned and seeded for **16:3 Faith
Records**. Founder order 2026-12-26 ~21:06 MST: "We should do something
similar to faith also. They have to match each other." Standing house
doctrine: the two labels run the same system and mimic each other;
Faith wears gold on black.

Built from `WORKBENCH-DESIGN.md` as amended by
`WORKBENCH-CHAT-VERDICT.md` and `WORKBENCH-RESEQUENCE-VERDICT.md` —
the same verdicts that govern the Kairo twin. Every difference from
the Kairo build is recorded in `../DESIGN-DELTA.md` (in the packet
folder `faith-studios-workbench/`).

16:3 Faith Records — Founder & Owner Jeremy "Chico" Mills.
"Commit thy works unto the LORD, and thy thoughts shall be established."
— Proverbs 16:3

## Deployment (PLANNED — not yet live; the chair lands it)

| | |
|---|---|
| **Site** | https://studios.163faith.com (custom domain — DNS at landing) |
| **Service URL** | https://faith-studios-workbench.onrender.com (once created) |
| **Render service** | `faith-studios-workbench` — **to be created by the chair** |
| **Plan / cost** | Render **Starter web service — $7/month** (founder heads-up required before creation — see `../LANDING-BRIEF.md`) |
| **Repo / branch / root** | `chicomills1-create/163faithshop` · branch `studios-workbench` · rootDir `studios-workbench` |
| **Runtime** | Node ≥18, zero dependencies. Build: `npm install` · Start: `node src/server.js` |
| **Status 2026-12-26** | **GATE-READY, NOT DEPLOYED** — built + locally verified by the Faith seat; landing is the chair's |

⚠️ **rootDir drift law (learned on the Kairo twin, 2026-12-26):** after
any API service creation, read the service back and verify `rootDir`
before triggering a deploy; Render's update verb is PATCH, not PUT;
never delete-and-recreate a service to change its repo — PATCH it in
place. Full history in the Kairo twin's README.

## Access gate (interim, real)

- The whole site sits behind **Faith's own Clerk instance's EMAIL-CODE
  flow** (`clerk.163faith.com` — the same instance the 163faith.com
  shell uses). The Clerk Google OAuth leg is broken on the house
  instances and is **never offered** here.
- Server-side enforcement: every `/api/*` and `/media/*` route requires
  our httpOnly session cookie, issued only after the server verifies
  the Clerk session JWT against the instance JWKS **and** resolves the
  user's primary email via the Clerk Backend API **and** finds it on
  the ops allowlist (`WORKBENCH_ALLOWLIST`, default
  `chicomills1@gmail.com,info@apexgrideng.com`).
- The auth lives behind ONE adapter (`src/lib/auth.js`,
  `AUTH_PROVIDER` seam). **Migration:** after the Dec 28–29 canary,
  the gate swaps to the house Identity ops pool by configuration —
  routes and UI do not change.
- There is no stage at which this site is anonymously reachable for
  data. The static shell carries no data; `noindex` is set but never
  cited as a control.

## Storage

Masters/takes belong in the **private `kairo-masters` bucket** under
`studio/faith-records/…` (design §10 — one bucket, per-workspace
prefixes). The Library serves audio only through the authenticated
byte-range endpoint (`/media/:takeId`, verdict §5) — never public
bucket URLs. On this first build the catalog is the seeded store
(`data/store.json`); tonight's bake-off takes land in the packet's
`pilot/results/` and enter through `npm run ingest` (the canonical
contract) — a take whose asset isn't on the host answers honestly
(asset-not-on-host) until the GCS media sync lands.

## RUNBOOK

**Local dev**
```bash
npm run seed     # rebuild data/store.json from the packet's real Faith state
npm start        # http://127.0.0.1:4310 (loopback dev gate; no Clerk locally)
npm test         # contract, keeper law, transport R1–R7, batch
npm run ingest   # pull any new Faith takes from pilot/results/ into the store
```

**How a song flows**
1. Create (or Batch) compiles the brief to harness-format job JSONs in
   `outbox/jobs/` + the brief in `outbox/briefs/`, and submits each job
   to the transport ledger with a pinned manifest (R3) and an
   idempotency key (R1).
2. `npm run sync` (dry-run by default; `--execute` to move files)
   pushes the outbox to `gs://kairo-masters/studio/faith-records/workbench/`
   and pulls results/ledger back. **No chair SSH is involved** — routine
   production must remain possible when SSH is completely unavailable
   (re-sequence verdict, architectural directive).
3. The box-side worker claims jobs under lease (180s, heartbeat 30s,
   monotonic claim generation, R2), renders, and returns artifacts;
   takes enter the Library only through the canonical ingestion
   contract (hash-verified, `suno-output` refused).
4. Listen & Decide: play (single-element state-machine player, byte
   ranges, immutable queue snapshot), reject with R1 reasons, or
   designate keeper — append-only KeeperDecision, bound to the final
   mix hash. **Research-mode takes cannot become production keepers**
   without an explicit, audited promotion. A designated keeper is the
   input to the Release Handoff (design Slice 5): the verified keeper
   package feeds the 163faith.com Records surface and the DistroKid
   filing pipeline — the Workbench never edits the public site
   directly; it hands packages to the existing pipelines.

**Stop controls (R5):** Queue view → cancel one job · pause a
workspace · fleet emergency stop. Cancel never erases history or
consumed compute.

**Deploy:** push this directory to the deploy branch
(`chicomills1-create/163faithshop` / `studios-workbench`, folder
`studios-workbench/`), Render auto-deploys. **Verify `rootDir` on the
service after any creation, and change service settings only via
PATCH, never delete-and-recreate** (see the drift warning above).
Post-deploy verification: `GET /api/config` → provider
`clerk-email-code`; unauthenticated `GET /api/state` → 401; sign in
with an allowlisted email code → Today at Faith Studios shows the
seeded real state (177 Faith census artists, 4 Faith pilot tracks,
87 Faith research jobs).

## Acceptance gate (Slice 1B) — status

Same gate as the Kairo twin; local legs verified 2026-12-26 (see
`../BUILD-RECORD.md`):

| Gate item | Status |
|---|---|
| Double-submit = one execution (R1) | ✅ unit-tested |
| Worker restart mid-job = controlled recovery (R2 lease/generation) | ✅ unit-tested |
| Cancel a queued job (R5) | ✅ unit-tested + UI |
| Cross-label request rejected | ✅ unit-tested |
| Over-budget job rejected | ✅ unit-tested |
| Bake-off uninterfered (R6 protected class) | ✅ unit-tested |
| Hash-verified return to Library | ✅ unit-tested (ingest contract) + local smoke |
| Submit from a real phone without SSH | ⏳ gated on first live deploy + gate sign-in |
| Close browser → production continues → reopen, correct status | ⏳ gated on box worker pairing |
| Network loss loses nothing | ⏳ gated on box worker pairing |
| Plays beside the exact submitted lyrics + brief | ◐ lyrics ride on the Faith track records and render in Listen & Decide; side-by-side review UI is Slice 2 |
| 15-track Android playback battery | ⏳ release gate (design §8) — not closable from desktop |

## What is stubbed / gated

- **GCS sync** (`scripts/sync_gcs.mjs`): real dry-run + gsutil
  execution path; the box-side claim loop against the bucket is the
  worker's next pairing step (shared with the Kairo twin).
- **Engine certification:** generation runs in **Research mode** until
  a candidate passes technical adapter certification; production
  qualification stays genre-specific (verdict amendment).
- **House Identity:** gate adapter swap after the Dec 28–29 canary.
- **Cinema seam:** designation fields only; `CINEMA_ENABLED` stays off.
- **Persistence:** the catalog store is one JSON document at Slice-1
  scale (same entity shapes as the design's PostgreSQL model); on
  Render's ephemeral disk, writes persist only for the life of the
  deploy — the DB move is the hardening slice, and the seeded state is
  re-derivable via `npm run seed` from the packet.
