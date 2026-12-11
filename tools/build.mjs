// Builds the password-locked site.
//
//   PASSWORD=... node tools/build.mjs           src/  ->  index.html + source.enc.json
//   PASSWORD=... node tools/build.mjs restore   source.enc.json  ->  src/   (to edit again)
//
// src/ holds the readable files and is never committed (see .gitignore).
// Everything committed is either the sign-in screen or locked with the event password.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const ITERATIONS = 300000;
const SRC = ["shell.html", "gate.js", "site.html", "site.js", "stay-map.js", "rsvp.js"];

const pw = (process.env.PASSWORD || "").trim().toLowerCase(); // not case sensitive, same as the page
if (!pw) { console.error("Set PASSWORD to the event password."); process.exit(1); }

const b64 = (u8) => Buffer.from(u8).toString("base64");
const unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));

async function keyFor(salt, usage) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, [usage]);
}
async function lock(obj) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(salt, "encrypt"),
    new TextEncoder().encode(JSON.stringify(obj)));
  return { iter: ITERATIONS, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function unlock(box) {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) },
    await keyFor(unb64(box.salt), "decrypt"), unb64(box.ct));
  return JSON.parse(new TextDecoder().decode(plain));
}

if (process.argv[2] === "restore") {
  const files = await unlock(JSON.parse(readFileSync("source.enc.json", "utf8")));
  mkdirSync("src", { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync("src/" + name, text);
  console.log("Restored src/:", Object.keys(files).join(", "));
} else {
  const src = Object.fromEntries(SRC.map((n) => [n, readFileSync("src/" + n, "utf8")]));
  const payload = await lock({ html: src["site.html"], scripts: [src["site.js"], src["stay-map.js"], src["rsvp.js"]] });
  const page = src["shell.html"]
    .replace("{{PAYLOAD}}", () => JSON.stringify(payload))
    .replace("{{GATE_JS}}", () => src["gate.js"]);
  writeFileSync("index.html", page);
  writeFileSync("source.enc.json", JSON.stringify(await lock(src)) + "\n");
  console.log("Built index.html (" + page.length + " bytes) and source.enc.json");
}
