/**
 * The rules this client exists to keep.
 *
 * Each of these is here because the opposite has been shipped before, in a tool like this
 * one, and was not visible until somebody read the output rather than the code.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Kwl, KwlRefusal, OPERATIONS, BASE_URL } from '../src/index.js';
import { withholdings, explainEmpty } from '../src/withholdings.js';

const ROOT = new URL('..', import.meta.url).pathname;
const shipped = () => {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(join(ROOT, d))) {
      const rel = `${d}/${e}`;
      if (statSync(join(ROOT, rel)).isDirectory()) walk(rel);
      else if (/\.(js|mjs|ts)$/.test(e)) out.push(rel);
    }
  };
  walk('src');
  walk('bin');
  return out;
};
const spec = JSON.parse(readFileSync(join(ROOT, 'openapi.json'), 'utf8'));

// ───────────────────────────────────────────────────────────── rule 1: it holds no data

test('rule 1: no shipped file can touch the filesystem', () => {
  const files = shipped();
  assert.ok(files.length >= 3, 'expected to find the shipped sources');
  for (const f of files) {
    const src = readFileSync(join(ROOT, f), 'utf8');
    assert.doesNotMatch(src, /from\s+['"]node:fs/, `${f} imports node:fs — the client is a transport and caches nothing`);
    assert.doesNotMatch(src, /require\(['"]fs/, `${f} requires fs`);
    assert.doesNotMatch(src, /writeFile|mkdir|createWriteStream|localStorage/, `${f} looks like it persists something`);
  }
});

test('rule 1: no edition data is bundled', () => {
  // openapi.json is a contract, not intelligence. Nothing else ships as data.
  const data = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).files
    .filter((f) => f.endsWith('.json'));
  assert.deepEqual(data, ['openapi.json'], 'the only shipped JSON may be the contract');
});

// ──────────────────────────────────────────────── rule 2: a refusal is never worked around

const stub = (status, body) => {
  const calls = [];
  const f = async (url) => {
    calls.push(url);
    return new Response(JSON.stringify(body ?? { error: 'cross_not_in_plan' }), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  };
  return { f, calls };
};

test('rule 2: a 403 throws once and makes no further request', async () => {
  const { f, calls } = stub(403, { error: 'cross_not_in_plan', error_description: 'KWL Europe is a paid edition' });
  const kwl = new Kwl({ key: 'k', fetch: f });

  await assert.rejects(() => kwl.europePicture(), (e) => {
    assert.ok(e instanceof KwlRefusal);
    assert.equal(e.status, 403);
    assert.equal(e.operation, 'europePicture');
    assert.match(e.message, /not entitled/);
    return true;
  });

  // THE LOAD-BEARING ASSERTION. The natural convenience — "refused the synthesis, so
  // fetch the markets and compose it" — hands over the paid edition. One call, ever.
  assert.equal(calls.length, 1, 'a refused call must not fan out into the calls that would answer');
});

test('rule 2: a 429 is not retried', async () => {
  const { f, calls } = stub(429, { error: 'rate_limited', resets_in_seconds: 1800 });
  const kwl = new Kwl({ key: 'k', fetch: f });
  await assert.rejects(() => kwl.listMarkets());
  assert.equal(calls.length, 1, 'retrying turns a stated limit into a silent delay');
});

test('rule 2: every refusal status the contract declares gets a readable message', () => {
  const declared = new Set(Object.values(spec.paths).flatMap((i) => Object.keys(i.get.responses)));
  for (const s of [...declared].filter((s) => s !== '200')) {
    const m = KwlRefusal.message({ status: Number(s), body: null, operation: 'op' });
    assert.match(m, /—/, `status ${s} has no explanation`);
  }
});

// ────────────────────────────── rule 3: a withholding never renders as an empty result

test('rule 3: a null count with a note is detected as a refusal, not a zero', () => {
  // The shape that has misled a reader before: an empty list beside a null count.
  const payload = {
    count: null,
    movers: [],
    note: 'Branded search movement is not published for this edition; repeated measurement did not reproduce it.',
  };
  const w = withholdings(payload);
  assert.ok(w.length >= 1, 'the note declaring a withholding was not found');
  assert.match(w[0].detail, /not published/);

  const e = explainEmpty(payload, 'movers');
  assert.equal(e.empty, 'declined', 'an empty list beside a withholding must never read as "no match"');
});

test('rule 3: a withheld subject list is surfaced per subject', () => {
  const payload = {
    n_withheld: 2,
    withheld: [
      { market: 'NL', sector: 'Retail & Grocery', statement_key: 'divergence.brand_attention_share' },
      { market: 'ES', sector: 'Retail & Grocery', statement_key: 'divergence.brand_attention_share' },
    ],
  };
  const w = withholdings(payload);
  assert.equal(w.filter((x) => x.kind === 'withheld').length, 2);
  assert.match(w[0].detail, /NL/);
});

test('rule 3: a genuine nil result is NOT called a refusal', () => {
  // The detector is useless if it cries refusal at everything.
  const payload = { count: 0, movers: [], query: { market: 'fr' } };
  assert.deepEqual(withholdings(payload), []);
  assert.equal(explainEmpty(payload, 'movers').empty, 'no match');
});

test('rule 3: an unexplained empty list is flagged rather than passed off as zero', () => {
  const payload = { movers: [] };
  assert.equal(explainEmpty(payload, 'movers').empty, 'unexplained');
});

// ──────────────────────────────────────────── rule 4: nothing declares a hostname of its own

test('rule 4: the API hostname appears only in the generated file and the contract', () => {
  const host = new URL(spec.servers[0].url).host;
  for (const f of shipped()) {
    const src = readFileSync(join(ROOT, f), 'utf8');
    if (f === 'src/generated.js') continue;
    assert.ok(!src.includes(host), `${f} hardcodes ${host} — resolve it from the contract instead`);
  }
});

test('rule 4: the base URL is the one the contract declares', () => {
  assert.equal(BASE_URL, spec.servers[0].url);
  assert.equal(new Kwl({ key: 'k' }).baseUrl, spec.servers[0].url.replace(/\/+$/, ''));
});

// ──────────────────────────────────────────── the surface is generated, not hand-extended

test('the client exposes exactly the contract, no more and no less', () => {
  const inContract = Object.entries(spec.paths).map(([, i]) => i.get.operationId).sort();
  assert.deepEqual(OPERATIONS.map((o) => o.name).sort(), inContract);

  const kwl = new Kwl({ key: 'k' });
  for (const name of inContract) assert.equal(typeof kwl[name], 'function', `${name} is missing`);
});

test('URLs are built from the contract: path params substituted, query appended', () => {
  const kwl = new Kwl({ key: 'k' });
  assert.equal(kwl.url('marketRead', { market: 'ie' }), `${BASE_URL}/v1/markets/ie`);
  assert.equal(kwl.url('objects', { market: 'ie', type: 'divergence' }), `${BASE_URL}/v1/objects?market=ie&type=divergence`);
  assert.equal(kwl.url('leagueTable', { metric: 'cci' }), `${BASE_URL}/v1/league/cci`);
  assert.throws(() => kwl.url('marketRead', {}), /market is required/);
  assert.throws(() => kwl.url('marketRead', { market: 'ie', nope: 1 }), /unknown option/);
  assert.throws(() => kwl.url('notAnOperation'), /no such operation/);
});

test('the key travels in a header, never in the URL', async () => {
  let seenUrl, seenHeaders;
  const f = async (url, init) => {
    seenUrl = url;
    seenHeaders = init.headers;
    return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
  };
  await new Kwl({ key: 'secret-key', fetch: f }).listMarkets();
  assert.equal(seenHeaders['x-api-key'], 'secret-key');
  assert.ok(!seenUrl.includes('secret-key'), 'a credential in a URL ends up in logs and pasted chat windows');
});
