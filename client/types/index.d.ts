// GENERATED FILE — do not edit.
// Written by scripts/sync.mjs from https://www.kwlineage.com/openapi.json
// Run `npm run sync` to update it; `npm run check` fails if it has drifted.
// types/index.d.ts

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
  /** Markets covered — GET /v1/markets */
  listMarkets(opts?: { quarter?: string }): Promise<unknown>;
  /** Market read — GET /v1/markets/{market} */
  marketRead(opts: { market: string; quarter?: string }): Promise<unknown>;
  /** Sector read — GET /v1/sectors/{market} */
  sectorRead(opts: { market: string; sector?: string; quarter?: string }): Promise<unknown>;
  /** Compare two markets — GET /v1/compare */
  compareMarkets(opts: { a: string; b: string; quarter?: string }): Promise<unknown>;
  /** Market similarity — GET /v1/resemble/{market} */
  resembleMarket(opts: { market: string; quarter?: string }): Promise<unknown>;
  /** European control room — GET /v1/europe */
  europePicture(opts?: { quarter?: string }): Promise<unknown>;
  /** Cross-market league table — GET /v1/league/{metric} */
  leagueTable(opts: { metric: string; quarter?: string }): Promise<unknown>;
  /** Attention without matched advertising — GET /v1/whitespace */
  whitespace(opts?: { quarter?: string }): Promise<unknown>;
  /** Governed intelligence objects — GET /v1/objects */
  objects(opts?: { id?: string; market?: string; sector?: string; period?: string; type?: string; scope?: string; quarter?: string }): Promise<unknown>;
  /** Brand movers across markets — GET /v1/movers */
  movers(opts?: { category?: string; market?: string; tag?: string; direction?: string; limit?: string; quarter?: string }): Promise<unknown>;
}

export default Kwl;
