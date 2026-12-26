---
title: Data and architecture charts with x-cmd draw
desc: The URL grammar of x-cmd draw — chart types, structure diagrams, encoding rules, and when to render locally instead.
group: guides
order: 5
---

x-cmd draw is a renderer that takes the whole chart — data and styling — in a URL, and returns SVG. No account, no API key, no upload. The URL *is* the chart.

That single property is why it beats a screenshot: the numbers stay readable, a diff shows a change in the data, and an agent can read the link and edit it without ever recognising an image.

## The shortest possible chart

```text
https://www.x-cmd.com/draw?type=pie&labels=TS,Py,Go&values=4821,2312,980
```

Swap `type` and you swap the chart. Every data chart takes the same shape.

## The chart types

| Task | Type | Example |
|---|---|---|
| Share of a whole | `pie` | `type=pie&labels=TS,Py,Go&values=4821,2312,980` |
| Category comparison | `bar` | `type=bar&labels=Mon,Tue&values=120,180` |
| Several series | `bar` | `type=bar&labels=Mon,Tue&series=a:12,18&series=b:9,10` |
| Ranking, long labels | `hbar` | `type=hbar&labels=TS,Py,Go&values=4821,2312,980` |
| Trend over time | `line` / `area` | `type=line&labels=Jan,Feb&series=a:120,180&series=b:80,90` |
| Multi-axis profile | `radar` | `type=radar&t=evil&labels=Speed,Stability,Ecosystem&series=a:8,9,7` |
| Score against a maximum | `gauge` | `type=gauge&title=Pass rate&value=87&max=100` |
| Relationship between two measures | `scatter` | `type=scatter&x=1,2,3&y=4,5,6` |
| Bars and a line together | `combo` | `type=combo&labels=Mon,Tue&series=dl:120,180&line=growth:5,8` |
| Flow between things | `sankey` | `type=sankey&labels=Ads,Web,Buy&links=Ads>Buy:30;Web>Buy:20` |
| Two series back to back | `butterfly` | `type=butterfly&labels=A,B&left=Opened:7,8&right=Closed:5,6` |
| Priority matrix | `quadrant` | `type=quadrant&quadrants=Quick win,Strategic,Fill in,Drop` |
| Four-way model | `compass` | `type=compass&center=Team&up=Self&right=Others&down=Org&left=Env` |
| Calendar, schedule | `calendar` | `type=calendar&layout=month&start=2026-11-02&ev=2026-11-03;meeting;review;14:00` |
| Table, checklist | `table` | `type=table&cols=Service,Errors&rows=api:12;worker:9` |
| QR code | `qr` | `type=qr&d=https://x-cmd.com` |

## The structure diagrams

These have their own endpoints, and they take `n=` (nodes), `e=` (edges) and `b=` (boxes).

| Diagram | Endpoint |
|---|---|
| System architecture | `/draw/arch2`, `/draw/archmap` |
| Cloud icons | `/draw/cloud` |
| UML, data flow, lifecycle, ER, class | `/draw/uc`, `/draw/dataflow`, `/draw/lifecycle`, `/draw/erd`, `/draw/class` |
| Sequence | `/draw/seq` |
| Gantt | `/draw/gantt`, `/draw/gantt2` |
| Mind map | `/draw/mindmap` |
| Mermaid, rendered as a picture | `/draw/mermaid` |
| Code statistics | `/draw/tokei` |
| Anything else | `/draw/echarts` |

A minimal architecture diagram:

```text
https://www.x-cmd.com/draw/arch2?n=web;fe;Web+app;Your+browser;r0c0&n=api;be;API;Cloudflare+Worker;r0c1&e=web;api;GET+/draw?type=pie
```

The node format is `id;type;label;detail;position`; the edge format is `from;to;label`. The type is one of `ext` `fe` `be` `db` `cloud` `sec` `bus` `svc` — an unknown type is a 400, not a wrong-looking icon. Labels must not contain `;` or `:` — use `%0A` for a line break.

## Rendering locally

The hosted service is convenient and public. When the data cannot be published, render it yourself:

```console
$ npm i -g @x-cmd/draw
$ draw --type pie --labels A,B --values 3,2 --out pie.svg
$ npx @x-cmd/draw --type bar --labels Mon,Tue --values 120,180 --out bar.svg
$ npx @x-cmd/draw echarts '<option json>' --out chart.svg
```

The npm CLI accepts the same parameters as the URL. `--out x.png` writes a PNG instead. Deno users import the library from JSR — `deno add jsr:@x-cmd/draw` — there is no Deno CLI.

Self-hosting is a Cloudflare Worker away; `scripts/setup.sh` in the draw repository deploys it.

## The encoding rules

Two classes of character, and they behave differently.

**URL-level characters — encode them.** Space, `+`, `&`, `#`, `%`, `<`, `>`. Use the encoding function your environment provides; do not hand-write percent signs, and do not encode twice.

**Draw's structural characters — encoding does not help.** The URL is split *after* it is decoded, so `%2C` becomes `,` and is then read as a separator. When your data contains `,` `;` `:` `=` `/` `@` `>`:

- **List parameters** (`labels`, `series`, `x`, `y`, `mark`) — repeat the parameter instead of joining with commas: `labels=Q1, 2024&labels=Q2`.
- **Structure diagrams** (`n=`, `e=`, `b=`) — keep `;` and `:` out of the labels; use `%0A` for a line break.
- **Anything complicated** — switch to `?d=` with a JSON payload. The JSON is encoded once, as a whole.

`?d=` means two different things: for `type=qr` it is plain text (not JSON, 1000 characters max); for every other JSON-capable type it is a URL-encoded JSON document.

## Delivery

| Where | What to write |
|---|---|
| README | `[![alt](render URL)](explore URL)` — the image links to the explorer, where the reader can hover for numbers and change them |
| Explorer link | same parameters, `/draw` becomes `/draw/explore` |
| Markdown, web page | `![alt](render URL)` |
| Email, Slack, PowerPoint, Word | add `format=png&scale=2` |
| Long-lived or private | render the SVG in CI and commit it |
| A link that never changes | POST a short link — `/draw/c/<hash>`, content-addressed and immutable (the POST endpoint was down when this was measured; check before relying on it) |

The bare `https://x-cmd.com/draw` redirects to `https://www.x-cmd.com/draw`; use the `www` form in image embeds so nothing has to follow a redirect.

`v=N` pins the renderer version parameter. It does not promise the output stays byte-identical across a deployment.

## Two things that go wrong

**The hosted URL is public.** Do not put passwords, tokens, personal data, internal architecture, or unapproved internal statistics into it. Render locally instead.

**The data does not update itself.** A draw URL freezes the data at render time. If the number changes, the URL has to be regenerated — nothing re-renders in place.

## The skill's reference

The `gh-chart` skill carries eight worked recipes in `references/x-cmd-draw-recipes.md` — benchmark scatter, download trend, architecture diagram, coverage table, a release-notes bar chart, a CI summary PNG, a local render for private data, and a short link.

- Explorer: <https://www.x-cmd.com/draw/explore>
- Repository: <https://github.com/x-cmd/draw>
- The full skill: <https://github.com/x-cmd/draw/tree/main/skills/x-cmd-draw>
