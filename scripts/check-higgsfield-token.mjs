#!/usr/bin/env node
/**
 * Checks whether OPEN_HIGGSFIELD_READ_WRITE_TOKEN authenticates against the Higgsfield API.
 *
 * Read-only and free: GET /requests/<id>/status answers 404 (or 400) for a credential the
 * API accepts and 401 for one it rejects, and it never starts a generation. The credential
 * itself is never printed — only its shape, so a pasted description or placeholder shows up.
 *
 * Run inside the app container (that is where the secrets are delivered):
 *   docker compose -f "$BASE44_CONFIG_ROOT/docker-compose.base44.yml" exec -T web \
 *     node scripts/check-higgsfield-token.mjs
 *
 * Exit code 0 = credential accepted, 1 = rejected or missing.
 */
const DEFAULT_BASE = "https://api.higgsfield.ai";
const base = ((process.env.HF_API_BASE_URL ?? "").trim().replace(/\/+$/, "") || DEFAULT_BASE).replace(
  /\/+$/,
  "",
);
const token = (process.env.OPEN_HIGGSFIELD_READ_WRITE_TOKEN ?? "").trim();

if (!token) {
  console.log("OPEN_HIGGSFIELD_READ_WRITE_TOKEN: missing");
  process.exit(1);
}

const shape = {
  length: token.length,
  words: token.split(/\s+/).filter(Boolean).length,
  has_colon: token.includes(":"),
  plain_identifier: /^[A-Za-z0-9_-]+$/.test(token),
};
console.log(`base: ${base}`);
console.log(`token shape: ${JSON.stringify(shape)}`);
if (shape.words > 1 || !shape.has_colon) {
  console.log("warning: a real credential is one KEY_ID:KEY_SECRET string with no spaces.");
}

const url = `${base}/requests/00000000-0000-0000-0000-000000000000/status`;
const attempts = [["Authorization: Key <token>", { Authorization: `Key ${token}` }]];
if (shape.has_colon) {
  const cut = token.indexOf(":");
  attempts.push([
    "hf-api-key + hf-secret",
    { "hf-api-key": token.slice(0, cut), "hf-secret": token.slice(cut + 1) },
  ]);
}

let accepted = false;
for (const [label, headers] of attempts) {
  try {
    const res = await fetch(url, { headers });
    const body = (await res.text()).replace(/\s+/g, " ").slice(0, 160);
    if (res.status === 401) {
      console.log(`${label} -> 401 rejected: ${body}`);
    } else {
      accepted = true;
      console.log(`${label} -> ${res.status} accepted (credential authenticates): ${body}`);
    }
  } catch (error) {
    console.log(`${label} -> network error: ${error.message}`);
  }
}

console.log(accepted ? "RESULT: credential works" : "RESULT: credential rejected (401 persists)");
process.exit(accepted ? 0 : 1);
