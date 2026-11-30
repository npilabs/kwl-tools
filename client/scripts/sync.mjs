#!/usr/bin/env node
/**
 * Regenerate this client from the KWL Skill's published contract.
 *
 *   node scripts/sync.mjs            write openapi.json, src/generated.js, types/index.d.ts
 *   node scripts/sync.mjs --check    regenerate in memory and fail if the tree differs
 *
 * WHY THIS EXISTS. A hand-written client is a second copy of the contract, and the second
 * copy is the one that goes stale. Worse than a stale web page: a package ships into a
 * lockfile, so the wrong version keeps working. So the method surface, the parameters and
 * the base URL are all read out of the contract the service generates for itself, and CI
 * runs --check so a drift is loud rather than silent.
 *
 * The base URL comes from the spec's `servers` too. Nothing here declares a hostname, so
 * when the endpoint moves, `npm run sync` is the whole change.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CONTRACT_URL = 'https://www.kwlineage.com/openapi.json';

const check = process.argv.includes('--check');

const spec = await fetch(CONTRACT_URL).then((r) => {
  if (!r.ok) throw new Error(`${CONTRACT_URL} answered ${r.status}`);
  return r.json();
});

const base = spec.servers?.[0]?.url;
if (!base) throw new Error('the contract declares no server; refusing to guess a hostname');

// One operation per documented path+verb, in the contract's own order.
const ops = [];
for (const [path, item] of Object.entries(spec.paths ?? {})) {
  for (const [verb, op] of Object.entries(item)) {
    if (verb !== 'get') continue; // the surface is read-only; a write would need review
    const id = op.operationId;
    if (!id) throw new Error(`${verb.toUpperCase()} ${path} has no operationId to name a method after`);
    ops.push({
      name: id,
      method: verb.toUpperCase(),
      path,
      summary: (op.summary || '').trim(),
      params: (op.parameters ?? []).map((p) => ({
        name: p.name,
        in: p.in,
        required: Boolean(p.required),
        description: (p.description || '').trim(),
      })),
      statuses: Object.keys(op.responses ?? {}).sort(),
    });
  }
}
if (!ops.length) throw new Error('the contract declared no operations; refusing to write an empty client');

const banner = (file) => `// GENERATED FILE — do not edit.
// Written by scripts/sync.mjs from ${CONTRACT_URL}
// Run \`npm run sync\` to update it; \`npm run check\` fails if it has drifted.
// ${file}
`;

const js = `${banner('src/generated.js')}
/** Where the Skill answers. Read from the contract's \`servers\`, never written here. */
export const BASE_URL = ${JSON.stringify(base)};

/** The contract's own version, so a client can say what it was generated against. */
export const SPEC_VERSION = ${JSON.stringify(spec.info?.version ?? null)};
export const SPEC_TITLE = ${JSON.stringify(spec.info?.title ?? null)};

/** Every documented operation, in the contract's order. */
export const OPERATIONS = ${JSON.stringify(ops, null, 2)};
`;

const sig = (o) => {
  const req = o.params.filter((p) => p.required).map((p) => `${p.name}: string`);
  const opt = o.params.filter((p) => !p.required).map((p) => `${p.name}?: string`);
  const arg = req.length || opt.length ? `opts${req.length ? '' : '?'}: { ${[...req, ...opt].join('; ')} }` : '';
  return `  /** ${o.summary || o.name} — ${o.method} ${o.path} */\n  ${o.name}(${arg}): Promise<unknown>;`;
};

const dts = `${banner('types/index.d.ts')}
export declare const BASE_URL: string;
export declare const SPEC_VERSION: string | null;
export declare const SPEC_TITLE: string | null;

export interface Operation {
  name: string;
  method: string;
  path: string;
  summary: string;
  params: { name: string; in: string; required: boolean; description: string }[];
  statuses: string[];
}
export declare const OPERATIONS: Operation[];

export interface ClientOptions {
  /** Your key, from your account page. Omit to use the KWL_API_KEY environment variable. */
  key?: string;
  /** Override the base URL. Defaults to the one the contract declares. */
  baseUrl?: string;
  fetch?: typeof fetch;
}

/**
 * A refusal the service returned deliberately: an entitlement it declines (403), a quarter
 * it does not hold (404), a malformed request (400) or a rate limit (429).
 *
 * A refusal is never retried, worked around, or reconstructed from the calls that do
 * answer. It is the answer.
 */
export declare class KwlRefusal extends Error {
  status: number;
  body: unknown;
  operation: string;
  url: string;
}

export declare class Kwl {
  constructor(opts?: ClientOptions);
  readonly baseUrl: string;
${ops.map(sig).join('\n')}
}

export default Kwl;
`;

const want = {
  'openapi.json': JSON.stringify(spec, null, 2) + '\n',
  'src/generated.js': js,
  'types/index.d.ts': dts,
};

let drifted = 0;
for (const [rel, body] of Object.entries(want)) {
  const abs = join(ROOT, rel);
  const have = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
  if (check) {
    if (have !== body) {
      drifted++;
      console.error(`DRIFTED  ${rel}${have === null ? '  (missing)' : ''}`);
    } else {
      console.log(`ok       ${rel}`);
    }
  } else {
    writeFileSync(abs, body);
    console.log(`${have === body ? 'unchanged' : 'written  '}  ${rel}`);
  }
}

if (check && drifted) {
  console.error(`\n${drifted} file(s) no longer match ${CONTRACT_URL}. Run \`npm run sync\` and commit the result.`);
  process.exit(1);
}
console.log(`\n${ops.length} operations · base ${base} · spec ${spec.info?.version}`);
