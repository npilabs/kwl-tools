# `plugin/` — the KWL Claude plugin

A Claude plugin bundle that teaches Claude *how* to use the KWL connector.

| | |
|---|---|
| **the connector** | gives Claude the KWL tools |
| **this bundle** | which question each tool owns, how to read a refusal, and what to do when the connector is not attached |

The last of those is the one only a file can carry: a connector cannot govern a
conversation it is absent from, and the most likely way to misreport this product is to
answer a KWL-shaped question without having asked KWL.

## Its whole design is that it defers

The server sends its own instructions and a description per tool at connect, and both move
with every deploy. This file does not. **Where they differ, the connector wins** — and the
skill says so in its first paragraph.

So it carries a routing table, three traps that have misled a reader before, and the rules
a live response cannot state for itself. It carries no figures, no counts, no hostname, no
statement of what KWL measures, and no copy of the connector's instructions. Its last
section lists those omissions with a reason for each, so that adding one back is
recognisably how the file starts going wrong.

## Installing it

```
/plugin install kwl --marketplace npilabs/kwl-tools
```

One step on Claude Code 2.1.275 or later. Pair it with the KWL connector, which is what
gives Claude the tools this skill routes to.

## Checking it

```bash
claude plugin validate plugin/
```

## Next

An `evals/` suite, so the routing is tested rather than asserted — `claude plugin eval`
runs cases against a plugin and scores them. That is the obvious next improvement and is
not built yet.
