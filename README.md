# KWL — public tools

Client code and integrations for the **KWL Skill**, the API behind KWL's behavioural
intelligence for European consumer markets.

> *Knowledge With Lineage. Data your AI can cite.*

Everything in this repository is **derived**. The API's own contract is the authority:

| | |
|---|---|
| [`openapi.json`](https://www.kwlineage.com/openapi.json) | the REST surface |
| [`mcp-tools.json`](https://www.kwlineage.com/mcp-tools.json) | the MCP tools |
| [Connecting](https://www.kwlineage.com/skill/connect/) | how to connect, and where the endpoint is declared |

Both contracts are generated from the running service. Where anything in this repository
disagrees with them, **they are right.**

## What is in here

| | |
|---|---|
| [`client/`](client/) | [`kwlineage`](https://www.npmjs.com/package/kwlineage) — a JavaScript client and CLI for the REST surface. **Built**, generated from the contract. |
| [`plugin/`](plugin/) | a Claude plugin bundle — teaches Claude how to use the KWL connector. **Built**, and installable with `/plugin install kwl --marketplace npilabs/kwl-tools`. |

## What the API answers

A read of how a European consumer market currently behaves, with each claim receipted to a
public source — Eurostat, the ECB and other official and public series. Ask it to brief you
on a market, read a sector inside one, or retrieve a governed intelligence object.

Which markets, which sectors and which period are in the published edition is answered by
the API itself: every market read returns a `coverage` block saying what KWL measures and
what it does not. **This file deliberately states no counts**, because a count written down
here is a count that goes stale.

## What it does not answer

Most API documentation leaves this part out. It belongs near the top.

- **It does not forecast.** KWL makes descriptive claims about how a market behaves now.
  No predictive or "predicts demand" claim is licensed anywhere in the product.
- **It declines, with a reason.** A measurement that was taken and deliberately not
  published is returned as a withholding carrying its grounds — never as a zero, an empty
  list or a flat reading. An absent figure is a refusal, not a nil result.
- **Every claim carries its own limits.** A governed intelligence object ships a
  `prohibited_interpretation`: the readings it does not license, in its own words. Honour
  them verbatim. They are the reason the object is publishable at all.
- **One published edition at a time.** There is no time series to query.

## Getting a key

[Register](https://www.kwlineage.com/register/) — free, and a free account reads every
market in the published edition. Your key is on your account page.

The cross-market synthesis is a paid edition. A free key asking for it is refused with a
403 that says so, rather than being served a partial answer.

[Developer documentation](https://www.kwlineage.com/developers/)

## Licence

The **code** in this repository is MIT — see [`LICENSE`](LICENSE). That covers this client
code and nothing else. The reports, the data and what the Skill returns are licensed
separately: see [§8 of the terms](https://www.kwlineage.com/terms/).
