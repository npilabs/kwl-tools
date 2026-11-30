/**
 * A client for the KWL Skill.
 *
 * It is a transport and nothing else. It holds no data, caches nothing to disk, and reads
 * nothing but what the service returns — so it can never become a second, ungoverned copy
 * of the intelligence, outside the publication rules that make it publishable. There is no
 * `node:fs` import in this file and the test suite asserts there never is.
 *
 * TWO KINDS OF "NO", AND THEY ARE NOT THE SAME THING:
 *
 *   evidence withheld   200   the rule ran and its evidence cannot be published. An
 *                             intelligence outcome. It arrives as a normal answer carrying
 *                             its own grounds, and `withholdings()` surfaces them.
 *   access denied       403   this key may not retrieve something others can. An
 *                             authorization outcome. It arrives as KwlRefusal.
 *
 * Conflating them is the mistake this client exists to avoid.
 */
import { BASE_URL, OPERATIONS, SPEC_VERSION, SPEC_TITLE } from './generated.js';

export { BASE_URL, OPERATIONS, SPEC_VERSION, SPEC_TITLE };

/**
 * A refusal the service returned deliberately.
 *
 * It is never retried and never worked around. In particular a 403 on a cross-market
 * operation is NOT a cue to fetch each market and compose the answer locally: that
 * reconstructs the paid edition out of the calls a free key is allowed, which the product
 * forbids by name. The refusal is the answer.
 */
export class KwlRefusal extends Error {
  constructor({ status, body, operation, url }) {
    super(KwlRefusal.message({ status, body, operation }));
    this.name = 'KwlRefusal';
    this.status = status;
    this.body = body;
    this.operation = operation;
    this.url = url;
  }

  static message({ status, body, operation }) {
    const said =
      (body && typeof body === 'object' && (body.error_description || body.message || body.error || body.reason)) ||
      null;
    const why = {
      400: 'the request was malformed',
      401: 'no usable credential was presented',
      403: 'this key is not entitled to that',
      404: 'not served — a route that does not exist, or an edition not held',
      429: 'the allowance for this key is spent',
    }[status];
    return `${operation}: ${status}${why ? ` — ${why}` : ''}${said ? `. ${said}` : ''}`;
  }
}

const QUERY = 'query';

export class Kwl {
  #key;
  #fetch;

  constructor({ key, baseUrl, fetch: f } = {}) {
    this.#key = key ?? globalThis.process?.env?.KWL_API_KEY ?? null;
    // The default comes from the contract, never from a literal typed here. When the
    // endpoint moves, `npm run sync` is the whole change.
    this.baseUrl = (baseUrl ?? BASE_URL).replace(/\/+$/, '');
    this.#fetch = f ?? globalThis.fetch;
    if (typeof this.#fetch !== 'function') throw new Error('no fetch available; pass one in');

    for (const op of OPERATIONS) {
      if (op.name in this) throw new Error(`operation ${op.name} collides with a client member`);
      this[op.name] = (opts = {}) => this.call(op.name, opts);
    }
  }

  get hasKey() {
    return Boolean(this.#key);
  }

  /** The URL an operation would be fetched from, without fetching it. */
  url(name, opts = {}) {
    const op = OPERATIONS.find((o) => o.name === name);
    if (!op) throw new Error(`no such operation: ${name}. Known: ${OPERATIONS.map((o) => o.name).join(', ')}`);

    let path = op.path;
    for (const p of op.params.filter((x) => x.in === 'path')) {
      const v = opts[p.name];
      if (v === undefined || v === null || v === '') throw new Error(`${name}: ${p.name} is required`);
      path = path.replace(`{${p.name}}`, encodeURIComponent(String(v)));
    }

    const u = new URL(this.baseUrl + path);
    for (const p of op.params.filter((x) => x.in === QUERY)) {
      const v = opts[p.name];
      if (v !== undefined && v !== null && v !== '') u.searchParams.set(p.name, String(v));
    }

    const unknown = Object.keys(opts).filter((k) => !op.params.some((p) => p.name === k));
    if (unknown.length) throw new Error(`${name}: unknown option(s) ${unknown.join(', ')}`);

    return u.toString();
  }

  async call(name, opts = {}) {
    const url = this.url(name, opts);
    const headers = { accept: 'application/json' };
    // The header route, not the query parameter. A credential in a URL ends up in logs,
    // referrers and pasted chat windows.
    if (this.#key) headers['x-api-key'] = this.#key;

    const res = await this.#fetch(url, { headers });
    const text = await res.text();
    let body;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }

    // One attempt. No retry on 429 either: the service states when the allowance resets
    // and a client that retries for you turns a stated limit into a silent delay.
    if (!res.ok) throw new KwlRefusal({ status: res.status, body, operation: name, url });

    return body;
  }

  /** The unauthenticated liveness endpoint. Needs no key, which is why the CLI can open with it. */
  async health() {
    const res = await this.#fetch(`${this.baseUrl}/health`, { headers: { accept: 'application/json' } });
    if (!res.ok) throw new KwlRefusal({ status: res.status, body: null, operation: 'health', url: `${this.baseUrl}/health` });
    return res.json();
  }
}

export { withholdings } from './withholdings.js';
export default Kwl;
