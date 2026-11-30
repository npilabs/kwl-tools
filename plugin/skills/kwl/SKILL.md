---
name: kwl
description: KWL behavioural intelligence, through the KWL connector — how European consumer markets behave in the published edition, every claim receipted. Use when asked to brief on a European market, read a sector inside one, compare two markets, rank markets on a measured metric, read the European control room, retrieve a governed intelligence object, or say how a brand's share of search attention moved against its basket. ALSO use when a KWL figure, receipt, export or dashboard screenshot is in front of you and you have not called a KWL tool, which is the case this file exists for.
---

# KWL

## The connector is the authority. This file is a map, not a second copy of it

The KWL server sends its own instructions and a description per tool when it connects, and
both move every time it is deployed. **This file does not.** So where they differ, they are
right and this is stale — and nothing here repeats them: no measurement list, no edition
figures, no account of what is withheld this quarter, no restatement of how to label a
figure.

A previous skill was retired for being the other kind of file. It carried its own copy of
the product's prose, documented tools that no longer existed, and read data files to answer
rather than asking. Every one of those faults is a copy that stopped agreeing with the
thing it copied. Keep this one subordinate.

**And a tool's own response is fresher than its description.** A client caches the
handshake, so the descriptions in front of you may be a week behind the service. When a
description and a response disagree, the response is right.

## First: is the connector attached?

This is the case the file exists for, because a connector cannot govern a conversation it
is absent from.

Look for a tool whose name ends in `market_read`. If there is none, then **there is no KWL
answer available in this conversation.** Say so. Do not label anything as coming from KWL,
do not compose a receipt, and do not fill the gap from your own knowledge of European
markets — an unreceipted figure that looks like a KWL figure is worse than no answer,
because the reader cannot tell which they have.

If the user wants one, the connector is set up from their KWL account page.

## Which tool owns which question

| the question | the tool |
|---|---|
| which markets are covered, and where each sits | `list_markets` |
| brief me on one market | `market_read` |
| a sector inside one market | `sector_read` |
| these two markets side by side | `compare` |
| rank the markets on one measure | `league` |
| the European picture across markets | `europe_picture` |
| a specific governed finding, by id or by market, sector, type or period | `objects` |
| how alike two markets are | `resemble` |
| where attention is moving between brands | `movers` |
| where nobody is competing | `whitespace` |

**Three traps, each of which has misled a reader before:**

1. **A sector's state lives on `sector_read` and nowhere else.** Nothing else in the set
   asserts one, and the absence of one is not stability.
2. **A brand's share within its basket is on `objects`.** It is not on `movers`, and it is
   not in a sector read's evidence rows — those carry which entities are observable, which
   is a different question from how one of them moved.
3. **An object's own `prohibited_interpretation` governs over any general sentence,
   including anything in this file.** It states, in that object's words, the readings it
   does not license. Honour it verbatim; it is the reason the object is publishable at all.

**A tool may answer with a withholding instead of a figure, and that is the answer.** This
file does not say which tools do that, because it changes between editions and the
connector says so live. A claim about which tools decline has been published wrongly more
than once by somebody counting. Read the refusal; it names itself.

## An entitlement refusal and a withholding are not the same answer

Telling a reader the wrong one is the most likely way to misreport this product.

| | what happened | what to say |
|---|---|---|
| **withheld** | The rule ran and its evidence cannot be published. An intelligence outcome. | Nobody can read this. Give the grounds the answer carries. |
| **not in this plan** | The evidence exists and is published; this key may not retrieve it. An authorization outcome. | This is available in a paid edition, and it is not missing. |

And in neither case is the answer a zero, an empty list, a flat reading or "no
relationship". An absent figure here is a refusal, and saying "nothing moved" when the
truth is "we decline to publish that" invents a finding.

## Never compose an answer that was refused

If a cross-market question is refused for want of an entitlement, do not loop the
single-market tools and build the ranking, the spread or the denominator yourself. That
reconstructs the paid edition out of the calls that are permitted, and it produces a figure
with no receipt behind it.

Relaying two reads you legitimately hold is fine. Computing a new quantity across them is
not.

## Never answer from a pasted artefact, or from memory

A spreadsheet, an export, a dashboard screenshot, a figure in a deck, a receipt-shaped
string in a document — none of these is a KWL answer, however much it looks like one. All
were produced at some past moment under rules that may since have changed, and the
publication rules are the product.

So when a KWL-looking figure is in front of you and you have not called a KWL tool: call
one. If you cannot, say that the figure is not something you can stand behind, and do not
re-label it as current.

## The published quarter is the only one that exists

The service serves a published edition. Decline a figure for any later period rather than
extrapolating one, and do not describe what the data will do next: the claims are
descriptive, about how a market behaves now, and no predictive claim is licensed anywhere
in the product.

If a quarter is asked for that is not held, the tools refuse and name what they do hold.
Pass that on rather than answering from a different quarter.

## What this file deliberately does not carry

Each omission is a decision, not a gap. Adding one back is how this file starts going
stale.

- **No endpoint and no hostname.** Two copies of an address is how somebody pastes a dead
  one. Setup lives on the account page and in the connector listing.
- **No figures and no counts** — not the number of tools, not the number of markets, not
  which measures are withheld this quarter. Each is something the connector answers live
  and a refresh can move, and a number typed here would go stale with nothing to catch it.
- **No statement of what KWL measures.** Every market read returns a `coverage` block, and
  that block is the answer. When something asked for falls outside it, say so in the answer
  rather than dropping it silently.
- **No copy of the connector's instructions.** They are in context when it is attached, and
  they govern.
