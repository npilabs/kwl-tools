#!/usr/bin/env node
/**
 * The KWL Skill from the command line.
 *
 * THE FIRST RUN MUST NOT MEET A WALL. `npx kwlineage` with no key prints the contract:
 * what the API answers, what it refuses, and what each operation takes. The menu, never
 * the data — a sign-up form is where a first-time visitor leaves, and a shared demo key
 * would be a credential in a public package with one allowance for the internet.
 */
import { Kwl, KwlRefusal, OPERATIONS, BASE_URL, SPEC_VERSION, SPEC_TITLE } from '../src/index.js';
import { withholdings, explainEmpty } from '../src/withholdings.js';

const ALIASES = { read: 'marketRead', markets: 'listMarkets', sectors: 'sectorRead', europe: 'europePicture', league: 'leagueTable', compare: 'compareMarkets', resemble: 'resembleMarket' };
const argv = process.argv.slice(2);
const out = (s) => process.stdout.write(s + '\n');
const note = (s) => process.stderr.write(s + '\n');

// --- parse: a verb, positional values for the path params, and --flags for the rest ---
const flags = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const [k, inline] = a.slice(2).split('=');
    if (inline !== undefined) flags[k] = inline;
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) flags[k] = argv[++i];
    else flags[k] = true;
  } else positional.push(a);
}

const verb = positional.shift();

if (flags.help || verb === 'help') {
  out(usage());
  process.exit(0);
}

if (!verb || verb === 'contract') {
  await contract();
  process.exit(0);
}

const name = ALIASES[verb] ?? verb;
const op = OPERATIONS.find((o) => o.name === name);
if (!op) {
  note(`kwlineage: no such operation "${verb}".\n`);
  out(usage());
  process.exit(2);
}

const client = new Kwl({ key: typeof flags.key === 'string' ? flags.key : undefined });
if (!client.hasKey) {
  note('kwlineage: no key. Set KWL_API_KEY or pass --key.');
  note('           Get one free at https://www.kwlineage.com/register/ — a free account');
  note('           reads every market in the published edition.');
  note('           `kwlineage contract` needs no key and prints what the API answers.');
  process.exit(3);
}

// Positional values fill the path parameters, in order: `kwlineage read ie`.
const opts = { ...flags };
delete opts.key;
delete opts.json;
for (const p of op.params.filter((x) => x.in === 'path')) {
  if (opts[p.name] === undefined && positional.length) opts[p.name] = positional.shift();
}
if (positional.length) {
  note(`kwlineage: unexpected argument "${positional[0]}"`);
  process.exit(2);
}

try {
  const body = await client.call(name, opts);

  // THE WITHHOLDING BANNER COMES FIRST, on stderr so a pipe keeps clean JSON on stdout
  // while a human at a terminal cannot miss it.
  const w = withholdings(body);
  if (w.length) {
    note(`\n  ${w.length} thing(s) this answer declines to tell you:`);
    for (const x of w) note(`    · ${x.at || '(top level)'} — ${x.detail}`);
    note('    An absent figure here is a refusal. It is not a zero, not stability, and');
    note('    not "no relationship". Do not reconstruct it from another call.\n');
  }

  // An empty list is the shape most likely to lie, so it is never printed bare.
  for (const [k, v] of Object.entries(body ?? {})) {
    if (Array.isArray(v) && v.length === 0) {
      const e = explainEmpty(body, k);
      if (e.empty !== 'no match') note(`  note: "${k}" is empty — ${e.because.join('; ')}`);
    }
  }

  out(JSON.stringify(body, null, 2));
} catch (e) {
  if (e instanceof KwlRefusal) {
    note(`\n  ${e.message}\n`);
    if (e.status === 403) {
      note('  This is an entitlement refusal, not a missing answer. The evidence exists and');
      note('  is published; this key may not retrieve it. Do not assemble it from the calls');
      note('  that do answer — that is the paid edition.\n');
    }
    if (e.body) out(JSON.stringify(e.body, null, 2));
    process.exit(1);
  }
  note(`kwlineage: ${e.message}`);
  process.exit(1);
}

async function contract() {
  out('');
  out(`  ${SPEC_TITLE ?? 'KWL Skill'} — contract v${SPEC_VERSION ?? '?'}`);
  out(`  ${BASE_URL}`);

  try {
    const h = await new Kwl().health();
    out(`  live: ${h.name} ${h.version} (${h.status})`);
  } catch {
    out('  live: could not reach the service just now');
  }

  out('');
  out('  WHAT IT ANSWERS');
  for (const o of OPERATIONS) {
    const ps = o.params.map((p) => (p.required ? `<${p.name}>` : `[${p.name}]`)).join(' ');
    out(`    ${o.name.padEnd(16)} ${o.method} ${o.path}`);
    if (ps) out(`    ${''.padEnd(16)} ${ps}`);
  }

  out('');
  out('  WHAT IT DOES NOT ANSWER');
  out('    · It does not forecast. The claims are descriptive: how a market behaves now.');
  out('    · It declines, with a reason. A measurement taken and deliberately not');
  out('      published comes back as a withholding carrying its grounds — never as a');
  out('      zero, an empty list or a flat reading.');
  out('    · Every claim carries its own limits. A governed object ships a');
  out('      prohibited_interpretation: the readings it does not license, in its own');
  out('      words. They are the reason it is publishable at all.');
  out('    · One published edition at a time. There is no time series to query.');

  out('');
  out('  EVERY OPERATION CAN REFUSE');
  out('    403  this key is not entitled to that        404  route absent, or edition not held');
  out('    400  malformed request                       429  allowance spent');
  out('    A refusal is the answer. This client never retries one or works around it.');

  out('');
  out('  NEXT');
  out('    Free key:      https://www.kwlineage.com/register/');
  out('    Docs:          https://www.kwlineage.com/developers/');
  out('    Contract:      https://www.kwlineage.com/openapi.json');
  out('    Then:          KWL_API_KEY=... npx kwlineage read <market>');
  out('');
}

function usage() {
  return [
    '',
    '  kwlineage — the KWL Skill from the command line',
    '',
    '    kwlineage                      the contract: what it answers and refuses (no key needed)',
    '    kwlineage read <market>        a full read of one market',
    '    kwlineage markets              the markets this key can read',
    '    kwlineage sectors <market> --sector retail',
    '    kwlineage objects --market ie --type divergence',
    '    kwlineage <operation> [--param value]',
    '',
    `    operations: ${OPERATIONS.map((o) => o.name).join(', ')}`,
    `    aliases:    ${Object.entries(ALIASES).map(([a, n]) => `${a}=${n}`).join(', ')}`,
    '',
    '    --key <k>     a key for this call; otherwise KWL_API_KEY',
    '',
    '  JSON goes to stdout. Refusals and withholdings go to stderr, so a pipe keeps the',
    '  data clean while a human cannot miss what the answer declines to say.',
    '',
  ].join('\n');
}
