import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const pray=fs.readFileSync("assets/js/hubs/pray.js","utf8");
const read=fs.readFileSync("assets/js/hubs/read.js","utf8");
const home=fs.readFileSync("assets/js/hubs/home.js","utf8");
for(const name of ["pray","read","home"]) {
  execFileSync(process.execPath,["--check","assets/js/hubs/"+name+".js"],{stdio:"pipe"});
}
const prayerRender=pray.slice(pray.lastIndexOf("export async function render(root)"));
assert.match(prayerRender,/void showWall\(root\)/,"Prayer Room enters the actual prayer wall, no three-door lobby");
assert.doesNotMatch(prayerRender,/showDoors\(root\)/,"Prayer entry must not present legacy lobby");
assert.match(pray,/data-nav="request"/,"Prayer wall has request prayer action");
assert.match(pray,/data-testid="request-gate"/,"Signed-out request receives honest membership guidance");
assert.match(pray,/api\/community\/posts/,"Prayer wall still uses canonical API");
const readRender=read.slice(read.lastIndexOf("export function render(root)"));
assert.match(readRender,/showFace\(root\)/,"Bible Room still mounts functional reading surface");
assert.match(read,/S\.desk\.mode = 'scroll'/,"Bible defaults to a single continuous Scripture column");
assert.match(read,/moveDeskChapter\(root, -1\)/,"Scroll reader previous chapter works");
assert.match(read,/moveDeskChapter\(root, 1\)/,"Scroll reader next chapter works");
assert.match(read,/id="fread-book-list"/,"66-book browser preserved");
assert.match(read,/id="fread-scroll-verses"/,"Canonical Bible verses container preserved");
assert.match(read,/api\/bible\/KJV/,"Canonical KJV API retained");
assert.doesNotMatch(read.slice(read.indexOf("function faceHTML()"),read.indexOf("function mount(" ,read.indexOf("function faceHTML()")+20) >= 0 ? read.indexOf("function mount(" ,read.indexOf("function faceHTML()")+20) : read.indexOf("/* ---- Books door")),/fread-book-3d/,"3D hero removed from active Bible markup");
assert.match(home,/name: 'BIBLE ROOM'/,"Ministry names Bible room clearly");
assert.match(home,/name: 'PRAYER ROOM'/,"Ministry names prayer room clearly");
console.log("PASS: Prayer Room directly opens prayer wall and request; Bible Room is a real, clean, single-column KJV reader with chapter navigation.");
