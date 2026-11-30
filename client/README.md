# `client/` — a JavaScript client for the KWL Skill

**Not built yet.** This file is the brief.

Two faces, one package. The **library** is what gets integrated; the **CLI** is what gets
tried, because `npx` makes a package explorable with nothing installed and no project.

## It is generated, not hand-written

The REST surface is already declared machine-readably and published as
[`openapi.json`](https://www.kwlineage.com/openapi.json), generated from the running
service. The client's methods, parameters and types must be generated from that same
declaration, with a check in CI that the committed output still matches it.

A hand-written client is a second copy of the contract, and a second copy is the one that
goes stale. Worse than a stale web page: a package ships into a lockfile and the wrong
version keeps working.

## The first run must not meet a wall

`npx` with no key has to do something real, because a sign-up form is where a first-time
visitor leaves.

The service's health endpoint and both discovery documents need no credential, and both
contracts are public. So with no key the CLI prints **the contract**: the endpoints, their
parameters, and what each tool answers and refuses. The menu, never the data.

**Do not ship a demo key.** A credential in a public package gets scraped, and the rate
limit is per account — one shared key is one allowance for the internet.

## Four things it must never do

1. **Hold no data.** The client is a transport. It bundles no edition, caches no response
   to disk, and reads nothing but what the API returns. Anything else is a second,
   ungoverned copy of the intelligence, outside the publication rules that make it
   publishable.
2. **Never reconstruct a refused answer.** A key without the cross-market entitlement is
   refused the synthesis. The most natural convenience anyone would write — fetch each
   market and compare them locally — hands over the paid edition. A 403 is surfaced as a
   403.
3. **Never render a withholding as an empty result.** On a terminal, "nothing moved" and
   "we decline to publish this" look identical. Where a figure is withheld, print the
   refusal and its stated grounds in the place the figure would have gone.
4. **Declare no hostname of its own.** Resolve the endpoint from the published contract or
   the discovery documents. A hostname written into a client is how somebody pastes a dead
   endpoint.

## Open

- The npm scope. `kwl` and `cadence` are both already taken as unscoped names.
