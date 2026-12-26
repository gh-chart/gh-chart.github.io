---
title: The three-tier routing rule
desc: How gh-chart decides between a text chart, a Mermaid block and x-cmd draw — the two questions it asks, in order.
group: guides
order: 1
---

Two questions, in this order. The first one decides the tool. The second one decides the shape.

## Question 1 — where does this land?

The target surface decides what can render at all. Ask it first; a beautiful chart on the wrong surface is a code block.

| Target surface | Renders Mermaid? | Renders images? | Tier |
|---|---|---|---|
| README, docs folder, wiki | yes | yes | 2 (Mermaid) or 3 (draw) |
| Issue body, PR description, PR comment | yes | yes | 2 or 3 |
| Discussion, release notes | yes | yes | 2 or 3 |
| Commit message | **no** | no | 1 (text) |
| `gh` CLI output, terminal, plain-text email | **no** | no | 1 (text), or 3 if a URL is allowed |
| `$GITHUB_STEP_SUMMARY` | **no** | yes, from an absolute URL | 1 (text) or 3 (draw → PNG) |
| CI log lines | **no** | no | 1 (text) |

The details and the caveats are in [which chart works where](/docs/surfaces/).

## Question 2 — what is the data?

Once the surface is known, the shape of the data picks between Mermaid and draw.

| The data is | Use | Because |
|---|---|---|
| A process, a state machine, a sequence, a schema, a class hierarchy | **Mermaid** | It is logic, not numbers. Mermaid has 37 types for it and they render natively in the browser. |
| A handful of numbers, one comparison | **Mermaid** `xychart` or a **table** | A table is often the better chart. Do not draw what a table says better. |
| Ten points or more, several series, a trend | **x-cmd draw** | Draw has fifteen chart types with real axes, legends and labels. Mermaid's chart types are thin. |
| A benchmark: speed versus size, coverage by package | **x-cmd draw** | A scatter with two measures and a third as bubble size. |
| Downloads, stars, issue counts over time | **x-cmd draw** | A line or area chart, refreshed on a schedule. |
| A system layout with clusters, icons, and connections crossing | **x-cmd draw** | `/draw/arch2` handles grouping and routing; Mermaid flowcharts fight you. |
| Data that cannot be published | **x-cmd draw, rendered locally** | The hosted URL is public. Render the SVG yourself and commit it. |

## The handoffs

The skill does not try to be everything. It hands off, and it says so.

**To `mermaid-cookbook`** when the diagram type is the hard part — which Mermaid type expresses this, and how to write it so it parses. The cookbook has a gallery of diagrams that are known to render, and a list of the gotchas that make GitHub show an error card instead of a picture.

- Gallery: <https://x-cmd.com/mermaid/gallery>
- Repository: <https://github.com/mermaid-cookbook/mermaid-cookbook>

**To `x-cmd draw`** when the answer is a data chart, a dense architecture diagram, or anything that has to survive outside the browser. Draw is the renderer that takes data and styling in a URL and returns SVG — no account, no API key, no upload.

- Explorer: <https://www.x-cmd.com/draw/explore>
- Repository: <https://github.com/x-cmd/draw>

## Two habits that save the most time

**Render it before you hand it over.** A Mermaid block with a typo shows an error card, not a picture, and the error message points at the line the parser choked on — not the line you broke. Fetch the URL, check for `<svg`, check the label count against the value count.

**Do not let the chart outlive its data.** A hosted draw URL freezes the data at render time. If the number changes next week, the URL has to be regenerated. If the number should always be current, generate the SVG in CI and commit it.

## What this skill will not do

- Draw a chart when a table says it better.
- Claim a chart renders where it does not — the routing matrix is the authority, not a guess.
- Put private data in a hosted chart URL. That URL is public.
- Use a new Mermaid keyword. GitHub runs Mermaid 12.3.0; `zenuml`, `json`, `yaml` and `c4-beta` are not in it.
