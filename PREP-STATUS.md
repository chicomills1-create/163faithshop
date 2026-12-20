# PREP STATUS — iOS push-prep (Capacitor shell + CI workflow), fire-ready for the browser landing

**Built:** 2026-12-19 (Apple lane, launch push). **Location:** `app-build-2026-11-29/push-prep-ios/`.
Nothing pushed to GitHub; nothing entered in any console. This folder mirrors the Android
`push-prep/` discipline: files land verbatim, in a clear door slot, via the web-UI/PR route
(the stored GitHub PAT reads only — it 403s on writes and cannot list Actions secrets;
verified again 2026-12-19).

## What is here

| File (repo path when landed) | Notes |
|---|---|
| `.github/workflows/ios-build.yml` | macOS workflow. `workflow_dispatch` with `upload` choice — **first run `false` (build-only)**, verify the artifact gates, **second run `true`** uploads to ASC/TestFlight (BUILD-PLAN's two-run discipline). Generates the platform in-runner (`cap add ios`), so no Xcode project is hand-carried in the repo. |
| `apps/ios/package.json` | Capacitor 7 (`@capacitor/core`, `@capacitor/ios`, CLI + assets tooling). |
| `apps/ios/capacitor.config.json` | appId `com.163faith.app` · appName `16:3 Faith` · `server.url = https://163faith.com` (the wrapper carries the live PWA, per the route of record) · **`appendUserAgent: "163FaithApp/1.0"`** (see the companion item below) · background #050505. Phone-only is an ASC record setting (iPad excluded), already the record's posture. |
| `apps/ios/www/index.html` | Local fallback page only (brand mark on #050505, no links of any kind). The shell loads the server URL; this renders only if the device is offline at first paint. |
| `apps/ios/assets/icon.png` | Copy of the banked `hidden_files/app-assets/apple-icon-1024.png` (1024×1024, no alpha) — the workflow feeds it to `@capacitor/assets generate --ios`. |
| `apps/ios/ExportOptions.plist` | method app-store-connect · teamID `MSY8WDBVSP` · automatic signing. |

## Secrets the workflow reads (names only — set in the browser lane, see below)

`ASC_KEY_ID` · `ASC_ISSUER_ID` · `ASC_KEY_P8_BASE64` · `ASC_TEAM_ID` (value `MSY8WDBVSP`).
BUILD-PLAN's four names, unchanged. **No ASC API key exists yet for the Faith team** — no `.p8`
exists anywhere in `~/workspace/user/credentials/` or this goal (searched 2026-12-19), and no
record shows one ever created. This is a **creation** step, not a recovery: ASC → Users and
Access → Integrations → App Store Connect API → generate an Admin key under
hello@163faith.com; the `.p8` downloads **exactly once** → base64 straight into the
`ASC_KEY_P8_BASE64` secret + the credentials store, never into the repo or chat.

## Companion item — the app-scope guard inside WKWebView (site lane, one line)

The anti-steering guard in the served `index.html` (`HELD_HUBS = ['shop','give','people']`)
activates on standalone/fullscreen display-mode or an `android-app://` referrer. **A Capacitor
WKWebView does not necessarily present either signal** — left unverified, Shop/Give could be
reachable inside the iOS shell, which would break the launch posture (and the anti-steering
line) in the one shell where it matters most. Cure, two halves, both tiny:
1. This packet already appends `163FaithApp/1.0` to the shell's user agent (config above).
2. Site lane: add a UA-token condition to the guard's activation check (activate when the UA
   contains `163FaithApp`) — a one-line change to the same script block, landed through the
   site's own door, and verified in the TestFlight device pass (held hubs unreachable in-shell
   is an explicit pass item, STORE-PUSH-PACKET §7.4 step 4).

## Landing checklist (browser lane, in order)

1. ASC sitting (hello@163faith.com): re-verify enrollment ACTIVE + app record `6846653605`
   + agreements state; create the ASC API key (above); note the Key ID + Issuer ID.
2. GitHub web UI, same sitting: repo **Settings → Secrets and variables → Actions** —
   verify-or-set the four ASC secrets (and, while there, the three Android secrets, whose
   state is likewise unverified — the API cannot list them with the stored PAT: 403).
3. Land this folder's files on a branch → PR → merge in a clear door slot (one landing at a
   time on this repo — coordinate with the site landing chain).
4. Dispatch **iOS — Build IPA** with `upload=false` → gates: artifact `faith-ipa` exists;
   workflow's own verify step asserts bundle `com.163faith.app`, version 1.0, build 1.
   Download and record the IPA size + sha256 in PACKAGE-RECORD.md as an amendment.
5. Dispatch again with `upload=true` → build appears on record `6846653605` (TestFlight
   processing) → device pass → listing per STORE-PUSH-PACKET §7.3 → submit.

**Never pay Apple again** (enrollment paid 2026-12-01, Order W1470172128). **Never generate
another Android keystore** (not this lane, same repo discipline).
