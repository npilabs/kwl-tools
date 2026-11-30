#!/usr/bin/env node
/**
 * The rules this bundle has to keep.
 *
 *   node plugin/check.mjs             structure, the skill's own omissions, the icon
 *   node plugin/check.mjs --routes    also fetch the live tool list and check the table
 *
 * WHY. The skill's last section lists what it deliberately does not carry, each with a
 * reason — and a stated rule nobody checks is a rule that erodes one well-meant edit at a
 * time. Every assertion here corresponds to one of those stated omissions, or to the
 * property that makes the file subordinate to the connector in the first place.
 *
 * `claude plugin validate` checks the manifests. It cannot check any of this.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOOLS_URL = 'https://www.kwlineage.com/mcp-tools.json';

let failed = 0;
const ok = (m) => console.log(`  ok    ${m}`);
const bad = (m) => { failed++; console.error(`  FAIL  ${m}`); };
const check = (cond, m) => (cond ? ok(m) : bad(m));

// ── structure ───────────────────────────────────────────────────────────────────────────
const manifest = JSON.parse(readFileSync(join(HERE, '.claude-plugin/plugin.json'), 'utf8'));
check(Array.isArray(manifest.skills) && manifest.skills.length > 0, 'the manifest declares at least one skill');

const skillFiles = manifest.skills.map((rel) => join(HERE, rel, 'SKILL.md'));
for (const f of skillFiles) check(existsSync(f), `the declared skill exists: ${f.replace(HERE, 'plugin')}`);

const market = JSON.parse(readFileSync(join(HERE, '..', '.claude-plugin/marketplace.json'), 'utf8'));
const listed = market.plugins?.find((p) => p.name === manifest.name);
check(Boolean(listed), `the marketplace lists "${manifest.name}"`);
check(listed && existsSync(join(HERE, '..', listed.source)), 'the marketplace source path resolves');

// The icon decides the listing image ONCE, the first time the plugin is submitted. There
// is no second chance, so it is asserted rather than hoped for.
const icon = join(HERE, '.claude-plugin/icon.png');
if (!existsSync(icon)) bad('a listing icon is present');
else {
  const b = readFileSync(icon);
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  check(png, 'the icon is a PNG (SVG and WebP are refused by the directory)');
  check(w === h, `the icon is square (${w}x${h})`);
  check(w >= 512 && w <= 2048, `the icon is 512-2048px (${w})`);
  check(b.length < 2 * 1024 * 1024, `the icon is under 2MB (${Math.round(b.length / 1024)}KB)`);
}

const src = readFileSync(skillFiles[0], 'utf8');
const raw = src.replace(/^---[\s\S]*?\n---\n/, '');
// PROSE ASSERTIONS RUN ON A WHITESPACE-NORMALISED COPY. The skill is hard-wrapped, so any
// phrase of more than a few words straddles a line break — and a guard that fails on
// correct output is one somebody loosens until it asserts nothing. The first version of
// this file failed exactly that way on "they are right".
const body = raw.replace(/\s+/g, ' ');
const fm = src.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
check(/\nname:\s*\S/.test(`\n${fm}`), 'the skill declares a name');
check(/description:\s*\S/.test(fm), 'the skill declares a description');

// ── the property that makes it subordinate ──────────────────────────────────────────────
// A file that stops saying the connector wins has become the file that was retired.
check(/where they differ, they are right/i.test(body) && /\bauthority\b/i.test(body),
  'the skill still states that the connector is the authority and this file is stale where they differ');
check(/fresher than its description/i.test(body),
  "the skill still states that a tool's response is fresher than its cached description");
check(/ends in .?market_read/i.test(body),
  'the skill still says how to detect that the connector is absent');

// ── the three traps ─────────────────────────────────────────────────────────────────────
check(/sector.{0,30}lives on .?sector_read.? and nowhere else/is.test(body), 'trap 1: sector state is on sector_read alone');
check(/basket is on .?objects/i.test(body), 'trap 2: brand share within a basket is on objects');
check(/prohibited_interpretation/.test(body), "trap 3: an object's own prohibited_interpretation governs");
check(/including anything in this file/i.test(body), '…and governs over this file too');

// ── the stated omissions, each asserted ─────────────────────────────────────────────────
const omissions = [
  [/https?:\/\//, 'no URL'],
  [/\b(?:skill\.)?knowwhatsloved\.com|kwlineage\.com/, 'no hostname'],
  [/\b\d+\s+(?:markets|tools|measurement families|signals)\b/i, 'no count of markets or tools'],
  [/\b(?:eleven|ten|nine|eight)\s+(?:markets|tools)\b/i, 'no count spelled as a word either'],
  [/\bQ[1-4]\s*20\d\d\b/, 'no quarter label'],
  [/\d+(?:\.\d+)?\s?%/, 'no percentage'],
  [/\b\d+\.\d+\b/, 'no decimal figure'],
];
for (const [re, label] of omissions) {
  const hit = raw.match(re) || body.match(re);
  check(!hit, `${label}${hit ? ` — found "${hit[0]}"` : ''}`);
}

// The private repo's paths must never travel into a published artefact.
check(!/site\/astro|skill-worker|npilabs\/KWL/.test(body), 'no path from the private repository');

// ── the routing table against what the connector actually serves ─────────────────────────
if (process.argv.includes('--routes')) {
  const served = await fetch(TOOLS_URL)
    .then((r) => { if (!r.ok) throw new Error(`${TOOLS_URL} answered ${r.status}`); return r.json(); })
    .then((d) => d.tools.map((t) => t.name));
  check(served.length > 0, 'the published tool list is non-empty');

  // Every served tool is routed somewhere in the table.
  for (const name of served) {
    check(new RegExp(`\`${name}\``).test(body), `routed: ${name}`);
  }
  // And nothing is routed that is not served — a tool named here that the connector does
  // not serve is the retired skill's fault exactly: documenting a command that is gone.
  const named = [...body.matchAll(/`([a-z_]{4,})`/g)].map((m) => m[1]);
  const invented = [...new Set(named)].filter(
    (n) => !served.includes(n) && !['prohibited_interpretation', 'coverage', 'market_read'].includes(n),
  );
  check(invented.length === 0, `nothing routed that is not served${invented.length ? ` — ${invented.join(', ')}` : ''}`);
}

console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
