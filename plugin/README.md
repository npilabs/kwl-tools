# `plugin/` — a Claude plugin bundle

**Not built yet.** This file is the brief.

A connector gives Claude the KWL tools. A plugin bundle adds the skill that teaches Claude
*when and how* to use them — which questions route to which tool, and which answers it must
decline rather than assemble.

## Its whole design is that it defers

The connector serves its own instructions and a description per tool at handshake, and both
move with every deploy. A file in a repository does not. **Where they differ, the connector
wins**, and the skill says so in as many words.

So the bundle carries a routing table and the rules that only a file can carry — above all
what to do when the connector is *absent*, which is the one case a connector cannot govern,
because it is not there to be asked.

## What it must not contain

- **No figures.** Not a percentage, not a count, not a quarter label.
- **No statement of what KWL measures.** That is `coverage`, returned on every market read,
  and it is current where a file is not.
- **No hostname.** The endpoint is declared in one place and that place is not here.
- **No copy of the connector's instructions.** A second copy is the one that goes stale.

Its last section should be a list of what it deliberately omits, each with its reason, so
that adding one back is recognisably how the file starts going wrong.

## Open

- Publishing requires this repository to be public before the listing goes live. It is.
- The listing name, which is a brand decision rather than an engineering one.
