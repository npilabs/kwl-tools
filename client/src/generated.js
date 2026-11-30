// GENERATED FILE — do not edit.
// Written by scripts/sync.mjs from https://www.kwlineage.com/openapi.json
// Run `npm run sync` to update it; `npm run check` fails if it has drifted.
// src/generated.js

/** Where the Skill answers. Read from the contract's `servers`, never written here. */
export const BASE_URL = "https://skill.knowwhatsloved.com";

/** The contract's own version, so a client can say what it was generated against. */
export const SPEC_VERSION = "0.2.0";
export const SPEC_TITLE = "KWL Skill";

/** Every documented operation, in the contract's order. */
export const OPERATIONS = [
  {
    "name": "listMarkets",
    "method": "GET",
    "path": "/v1/markets",
    "summary": "Markets covered",
    "params": [
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "marketRead",
    "method": "GET",
    "path": "/v1/markets/{market}",
    "summary": "Market read",
    "params": [
      {
        "name": "market",
        "in": "path",
        "required": true,
        "description": "ISO code, slug, or the market's name in English or in its own language (Deutschland, Espana, Pays-Bas all resolve; accents and hyphens are optional)"
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "sectorRead",
    "method": "GET",
    "path": "/v1/sectors/{market}",
    "summary": "Sector read",
    "params": [
      {
        "name": "market",
        "in": "path",
        "required": true,
        "description": "ISO code, slug, or the market's name in English or in its own language (Deutschland, Espana, Pays-Bas all resolve; accents and hyphens are optional)"
      },
      {
        "name": "sector",
        "in": "query",
        "required": false,
        "description": "Optional substring of one sector name, e.g. retail, finance, travel. Omit for all three."
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "400",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "compareMarkets",
    "method": "GET",
    "path": "/v1/compare",
    "summary": "Compare two markets",
    "params": [
      {
        "name": "a",
        "in": "query",
        "required": true,
        "description": "First market: ISO code, slug, or its name in English or in its own language (Deutschland, Espana, Pays-Bas all resolve) Fills the `market_a` input of `compare`."
      },
      {
        "name": "b",
        "in": "query",
        "required": true,
        "description": "Second market, in any of the same forms. Both must be markets this key holds, and the comparison itself needs the cross-market layer Fills the `market_b` input of `compare`."
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "resembleMarket",
    "method": "GET",
    "path": "/v1/resemble/{market}",
    "summary": "Market similarity",
    "params": [
      {
        "name": "market",
        "in": "path",
        "required": true,
        "description": "ISO code, slug, or the market's name in English or in its own language (Deutschland, Espana, Pays-Bas all resolve)"
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "europePicture",
    "method": "GET",
    "path": "/v1/europe",
    "summary": "European control room",
    "params": [
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "leagueTable",
    "method": "GET",
    "path": "/v1/league/{metric}",
    "summary": "Cross-market league table",
    "params": [
      {
        "name": "metric",
        "in": "path",
        "required": true,
        "description": "One of newsTone, confidence, bigTicket, behavingBetter. Aliases are accepted after case and separator normalisation. tradeDown and premium are WITHDRAWN and domesticShare is NOT SERVED — asking for any of them returns why."
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "whitespace",
    "method": "GET",
    "path": "/v1/whitespace",
    "summary": "Attention without matched advertising",
    "params": [
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "objects",
    "method": "GET",
    "path": "/v1/objects",
    "summary": "Governed intelligence objects",
    "params": [
      {
        "name": "id",
        "in": "query",
        "required": false,
        "description": "stable object id"
      },
      {
        "name": "market",
        "in": "query",
        "required": false,
        "description": "market name or ISO, or EUROPE. A name in the market's own language resolves (Deutschland, Espana, Pays-Bas) May also be given as a path segment (`/v1/objects/{market}`). When both are present the query parameter wins."
      },
      {
        "name": "sector",
        "in": "query",
        "required": false,
        "description": ""
      },
      {
        "name": "period",
        "in": "query",
        "required": false,
        "description": ""
      },
      {
        "name": "type",
        "in": "query",
        "required": false,
        "description": ""
      },
      {
        "name": "scope",
        "in": "query",
        "required": false,
        "description": ""
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  },
  {
    "name": "movers",
    "method": "GET",
    "path": "/v1/movers",
    "summary": "Brand movers across markets",
    "params": [
      {
        "name": "category",
        "in": "query",
        "required": false,
        "description": "Filter to one category, e.g. grocery, fintech, automotive, travel, electronics, fashion, luxury, energy, tech, home, marketplace."
      },
      {
        "name": "market",
        "in": "query",
        "required": false,
        "description": "Filter to one market: ISO code, slug, or its name in English or in its own language (Deutschland, Espana, Pays-Bas all resolve). May also be given as a path segment (`/v1/movers/{market}`). When both are present the query parameter wins."
      },
      {
        "name": "tag",
        "in": "query",
        "required": false,
        "description": "Filter by the observed state: attention_up_ads_active | attention_down_ads_active | attention_up_ads_none."
      },
      {
        "name": "direction",
        "in": "query",
        "required": false,
        "description": "rising/up (demand up) or falling/down (demand down)."
      },
      {
        "name": "limit",
        "in": "query",
        "required": false,
        "description": "Max rows (default 40, max 300)."
      },
      {
        "name": "quarter",
        "in": "query",
        "required": false,
        "description": "Edition quarter, e.g. \"Q3 2026\". Omit for the current edition. A quarter KWL does not hold is REFUSED and the held quarters are named, never answered from another quarter. Relative phrasing is read literally: \"last quarter\" is the one before this edition and is refused; \"this quarter\" is the current one."
      }
    ],
    "statuses": [
      "200",
      "401",
      "403",
      "404",
      "429"
    ]
  }
];
