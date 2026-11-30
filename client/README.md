# kwlineage

A client for the **KWL Skill** — behavioural intelligence for European consumer markets,
with every claim receipted to a public source.

```bash
npx kwlineage
```

That needs no key and no account. It prints what the API answers, what it refuses, and
what each operation takes.

## With a key

[Register free](https://www.kwlineage.com/register/) — a free account reads every market in
the published edition. Your key is on your account page.

```bash
export KWL_API_KEY=...

npx kwlineage read ie                              # a full read of one market
npx kwlineage objects --market ie --type divergence
npx kwlineage sectors ie --sector retail
```

```js
import { Kwl } from 'kwlineage';

const kwl = new Kwl();                  // reads KWL_API_KEY
const ie  = await kwl.marketRead({ market: 'ie' });
```

JSON goes to stdout. Refusals and withholdings go to stderr — so a pipe keeps the data
clean while a person at a terminal cannot miss what the answer declines to say.

## Two kinds of "no", and they are not the same thing

This is the distinction the client exists to hold, and the reason it is worth using rather
than calling the endpoints yourself.

| | | |
|---|---|---|
| **evidence withheld** | `200` | The rule ran and its evidence cannot be published. An *intelligence* outcome. It arrives as a normal answer carrying its own grounds. |
| **access denied** | `403` | This key may not retrieve something others can. An *authorization* outcome. It arrives as a `KwlRefusal`. |

A withholding must never reach you as a zero, an empty list or a flat reading — on a
terminal those are indistinguishable from a real nil result. So `withholdings(payload)`
walks an answer and tells you every place it declines, and the CLI prints that before the
data:

```js
import { Kwl, withholdings } from 'kwlineage';

const body = await new Kwl().movers({ market: 'ie' });
for (const w of withholdings(body)) console.log(w.at, '—', w.detail);
```

And a refusal is never retried, never worked around, and **never reconstructed from the
calls that do answer.** A free key refused the cross-market synthesis is not an invitation
to fetch each market and compose it locally; that is the paid edition. The refusal is the
answer.

## It is generated from the published contract

The method surface, every parameter and the base URL are read out of
[`openapi.json`](https://www.kwlineage.com/openapi.json), which the service generates for
itself.

```bash
npm run sync     # regenerate from the live contract
npm run check    # fail if this package has drifted from it
```

A hand-written client is a second copy of the contract, and the second copy is the one that
goes stale — worse than a stale web page, because a package ships into a lockfile and the
wrong version keeps working. Nothing here declares a hostname either, so when the endpoint
moves, `npm run sync` is the whole change.

## What it does not do

- **No forecasting.** The claims are descriptive: how a market behaves now. No predictive
  claim is licensed anywhere in the product.
- **It holds no data.** A transport and nothing else — it bundles no edition and caches
  nothing to disk. There is no `node:fs` import in it, and the test suite asserts there
  never is.
- **One published edition at a time.** There is no time series to query.
- **It honours each claim's own limits.** A governed intelligence object ships a
  `prohibited_interpretation`: the readings it does not license, in its own words. They are
  the reason the object is publishable at all.

## Licence

MIT — and that covers **this client code only**. The reports, the data and what the Skill
returns are licensed separately: see [§8 of the terms](https://www.kwlineage.com/terms/).
