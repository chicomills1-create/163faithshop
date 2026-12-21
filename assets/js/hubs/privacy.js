/* ================= PRIVACY POLICY — #/privacy (CURE BUILD, 2026-12-20)
   POLICY-DRAFT — this text publishes at the door (DOOR-MANIFEST);
   it is written to describe the house's REAL practices and the
   deletion flow EXACTLY as built, because walk point A08-11 grades
   the policy's deletion description against walked behavior. Any
   later change to the flow re-opens this text in the same commit
   (SCOPE Item 7). Facts the front-end cannot know (backup rotation
   window) are stated without invented numbers and flagged in the
   manifest for the API lane to confirm before publication.
   The page is public — readable signed-out, per the verdict — and
   the physical privacy/index.html stub makes
   https://163faith.com/privacy resolve here. */
const CSS = `
.pv{max-width:760px;margin:0 auto;padding:26px 18px 60px;color:#efe9dc;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
.pv h1{font-family:Georgia,'Times New Roman',serif;font-size:30px;margin:0 0 4px;color:#efe9dc}
.pv h1 b{color:#d4af37}
.pv .pv-updated{color:#a89f8d;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:0 0 20px}
.pv h2{font-size:12px;letter-spacing:2px;color:#d4af37;text-transform:uppercase;margin:26px 0 8px}
.pv p,.pv li{font-size:13.5px;line-height:1.7;color:#ddd5c0}
.pv p{margin:0 0 10px}
.pv ul{margin:0 0 10px;padding-left:18px}
.pv li{margin:0 0 5px}
.pv a{color:#d4af37}
.pv .pv-lede{font-size:14.5px;color:#efe9dc}
`;

export function render(view, ctx) {
  view.innerHTML = `<style>${CSS}</style><div class="pv">
    <h1>Privacy <b>policy.</b></h1>
    <p class="pv-updated">16:3 Faith LLC · Last updated December 20, 2026</p>
    <p class="pv-lede">16:3 Faith is a house, not a data business. We hold what belonging requires — your account, your words on the family wall, the prayers you ask the family to carry — and nothing is sold, rented, or handed to advertisers. This page says plainly what we hold, why, how long, and how you take it back.</p>

    <h2>Who we are</h2>
    <p>16:3 Faith LLC operates 163faith.com, the 16:3 Faith apps, and The Sanctuary community. Questions and privacy requests reach a person at <a href="mailto:hello@163faith.com">hello@163faith.com</a>.</p>

    <h2>What we hold, and why</h2>
    <ul>
      <li><b>Account information.</b> Your name, email address, and profile picture, held through our authentication provider (below) so you can sign in. Membership is free; we do not hold payment information for membership.</li>
      <li><b>Community content.</b> The posts, testimonies, comments, and prayer requests you share in The Sanctuary, with the dates you shared them. This is the family's wall — it is visible to the community as you posted it.</li>
      <li><b>Moderation records.</b> When a member reports content or another member, we keep the report — its category, its target, and its timestamps — and the moderation team's recorded actions on it, so the house standard can be enforced and audited. A reporter's identity is never disclosed to the member reported.</li>
      <li><b>Blocking records.</b> Whom you have blocked, so the house can keep your boundaries across every surface.</li>
      <li><b>Deletion and export records.</b> The state of a deletion request (requested date, scheduled purge date, cancellation) and of any data-export request, so the lifecycle you were promised is the one that runs.</li>
      <li><b>Diagnostics.</b> Technical error reports from the site and apps, used only to find and fix what breaks. They are not an advertising or tracking system; this house runs no ad trackers and no third-party analytics profiles of its members.</li>
    </ul>

    <h2>Who processes it for us</h2>
    <p>Sign-in is handled by <b>Clerk</b>, our authentication provider, which holds your sign-in identity and credentials on our behalf. The site and community run on the house's own hosted services. Processors hold data only to provide their service to us; none of them may use your information for their own purposes, and we do not sell personal information to anyone, for any purpose.</p>

    <h2>What lives only on your device</h2>
    <p>Some things never leave your browser: your saved Bible chapters and highlights in Read, and on-device lists such as your music Library, live <b>on your device only</b>. They are not account data, they are not transmitted to us, and account deletion does not reach them — clearing your browser data removes them.</p>

    <h2>How long we keep it</h2>
    <p>Account and community data are kept while your account is active. Moderation records are kept as the house's safety record. When an account is deleted (below), its data is permanently removed at the end of the grace period; copies inside rotating backups are overwritten as the backups cycle.</p>

    <h2>Deleting your account</h2>
    <p>Any member can delete their account, free, at any time, in <a href="#/settings">Settings</a> — the same page the web address <b>163faith.com/settings</b> opens, signed in or signed out (signed-out visitors get the explanation and a sign-in that returns them to the deletion section). Deletion is never a phone call and never a retention pitch.</p>
    <ul>
      <li><b>Two steps, terms first.</b> The full terms stand in front of the confirm, including the exact purge date when the house's status carries it, or the 30-day rule the date is computed from.</li>
      <li><b>30-day grace.</b> Confirming schedules deletion 30 days out. During grace your account stays open for cancelling and for your information; ordinary community posting is paused. Signing in never cancels the request by itself. Confirming again never restarts the 30 days.</li>
      <li><b>Cancel any time.</b> One button in Settings cancels the request and restores the account in full.</li>
      <li><b>At purge, it is gone.</b> Your sign-in identity (including at Clerk), your profile, your uploads, and your community posts, testimonies, comments, and prayer requests are permanently removed. Where a conversation thread needs a marker to make sense, only a neutral "deleted" marker remains — never your words, never your name. The house also emails you when a deletion is scheduled, canceled, and completed.</li>
      <li><b>What deletion does not reach.</b> Data that lives only on your device (above) is removed by clearing your browser, not by account deletion.</li>
    </ul>

    <h2>A copy of your data</h2>
    <p>Members can request a copy of the data the house holds on their account from Settings ("Request a copy of my data"). The copy is prepared for the requesting account only, delivered by a private, expiring link, and is never a condition of deletion — you may delete without ever requesting one.</p>

    <h2>Children</h2>
    <p>Membership accounts are for adults (18+). Content that abuses or exploits a child is removed and escalated immediately under the house rules.</p>

    <h2>Changes to this policy</h2>
    <p>When this policy changes in substance, the new text stands here with its date before it governs new activity, and the community rules' current version stands in the Community lobby, at the membership gate, and in Settings.</p>

    <h2>Contact</h2>
    <p>Privacy questions, requests, and the community safety desk: <a href="mailto:hello@163faith.com">hello@163faith.com</a> · 16:3 Faith LLC.</p>
  </div>`;
}
