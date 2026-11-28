# Deal Ledger

[![make.fun competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Live rank](https://make.fun/badge/black-friday-deal-finder-01/amber-marten-53/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/amber-marten-53/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A small, English Black Friday price ledger. Browse 57 offers from six stores
across ten categories, with an explicit source and evidence note for each price.
Built for the [make.fun Black Friday competition](https://make.fun/c/black-friday-deal-finder-01).

Intended repository: https://github.com/amber-marten-53/black-friday-deal-finder-01

## Browse locally

Requires Node.js 22.18 or later. There are no packages to install or assets to build.

```sh
node serve.ts --port 8091
```

Open http://127.0.0.1:8091/ in a browser. Any ordinary static HTTP server also
works when `app/` is its document root. The browser reads only local files;
external merchant and evidence links are opened only when you choose them.

Search product names, stores or categories. Combine category, store and minimum
discount filters, then order the results by listed discount, ascending price,
descending price or name. The URL keeps the controls so a view can be bookmarked,
shared or restored with browser history. Reset returns to the complete ledger.
On phones, “Filter offers” expands the same controls above the results, keeping
the initial view focused on prices. Removing a filter returns keyboard focus to
its control. Search accepts multiple words as you type, including spaces.

## Price evidence

The 57 records were manually transcribed during this rebuild from the owner's
previous dataset, without changing their products, categories, stores, prices,
links, signals or timestamps. Their recorded source is the CNET Black Friday
2026 roundup, checked by the original research session at
`2026-11-28T04:27:20Z`. This rebuild does not claim a new retailer price check.

The struck-through reference price is the source's comparison value, not a
verified usual street price or historical low. Percentages are the recorded
rounded reductions; dollar savings are sale versus reference. Very large listed
cuts carry a reference-price caution, and small cuts carry a routine-sale caution.
No signal is a price-history audit. Confirm the exact model, variant, shipping,
conditions, availability and final checkout price at the merchant before buying.
The original links are retained, including any query parameters supplied by the
source. There is no live inventory, countdown or automatic price refresh.

## Deterministic hand-in

Write outputs outside the source repository:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/deal-ledger-output node main.ts
```

The entrypoint copies the static site and three browser screenshots, then invokes
the unchanged official `buildDossier` implementation. It uses only Node's standard
library, does not access the network, clock or randomness, and needs no build step.
The source directory can remain read-only. Running into two fresh output
directories produces identical bytes, including `dossier.json`.

The public kit does not provide this program/v1 competition's sealed scorer or
reference data. `grade-local` therefore reports that the house grades the entry;
local smoke checks are not a competition score.

## Files

- `main.ts`: deterministic competition hand-in and output boundary checks.
- `serve.ts`: loopback static server for previewing the local site.
- `app/index.html`: accessible page, filters, methods and loading fallback.
- `app/style.css`: responsive layout using system fonts and original CSS graphics.
- `app/app.js`: local loading, card rendering, filtering, sorting and URL state.
- `app/deals.json`: 57 manually entered records, one JSON object per line.
- `screenshots/`: desktop overview, active filters and a phone render.
- `vendor/makefun-frontend.ts`: official kit library, kept byte for byte.

## License and submission

MIT; see `LICENSE`. The vendor is supplied by the competition kit.
The drand freshness root is preserved in Git history. The signing keypair and all
validation scripts stay outside the repository. No credentials are needed to run.
GitHub publishing, About metadata, transcript packaging and the formal submission
are handled separately by the owner. The GitHub About website should be the
competition page above, with topic `makefun`.
