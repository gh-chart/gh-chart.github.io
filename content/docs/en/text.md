---
title: Text charts for terminals, commits and CI logs
desc: Drawing with characters — the rules that keep a text chart readable in a terminal, a commit message and a CI log.
group: guides
order: 3
---

Plain text is not a degraded surface. It is the only surface that renders everywhere: a terminal, a commit message, a log file, a plain-text email, a diff.

The cost is that characters are the only tool. So the rules are about characters.

## The rules

1. **Stay under 80 columns.** Terminals wrap at 80; GitHub's commit-message view does not scroll sideways on mobile. 80 is the width everybody can read.
2. **One cell per glyph.** A bar made of `█` is one column per cell. Never use characters that are wider than one cell.
3. **Block glyphs in code blocks, emoji in tables.** Block glyphs (`█ ▉ ▊ ▋ ▌ ▍ ▎ ▏ ░ ▒ ▓`) are one cell wide and safe everywhere. Emoji are two cells wide in most terminals — use them only where a table cell has room, and never to encode a number by eye.
4. **The numbers travel with the picture.** A bar has no scale. Put the exact value and the share next to it, or the reader has to count blocks.
5. **Colour is never the only encoding.** Every glyph set carries a legend; a state carries a symbol as well as a shade.
6. **Discrete data is not connected.** A scatter is dots, not a line through them.
7. **A share too small to see is still a share.** A non-zero value gets a cell — half a cell if it has to be.

## The shapes

| The data | The shape |
|---|---|
| A few amounts, ranked | horizontal bars |
| One whole made of parts | a stacked bar |
| A series over time | a sparkline per row, or one line chart |
| How two measures relate | dots |
| A two-dimensional spread | a heatmap grid |
| A count | a pictogram |
| Who supports what | a matrix of marks |
| A plan over time | a gantt of blocks |
| A value against a target | a bullet bar |
| Change with a sign | a diverging bar |
| A series of stages | a funnel |
| Who connects to whom | box-drawing characters, no numbers at all |

## Worked example — a benchmark in a CI log

```text
bench  crate            time      Δ vs base
────  ────────────────  ────────  ──────────
base  parser               412ms
base  lexer                128ms
tweak parser               388ms   -5.8%
tweak lexer                121ms   -5.5%

▁▂▃▅▆▇█  parser over 8 runs (ms): 380 388 395 401 405 409 412 430
```

Two things are doing the work here. The table carries the exact numbers — the reader can compare 412 and 388 without counting pixels. The sparkline carries the shape — a regression at the end is visible before the numbers are read.

The whole block is 76 columns wide.

## Worked example — a structure in a commit message

```text
add cache layer

  cli ──► api ──► cache
              └──► db
```

Box-drawing characters, no numbers, three lines. This is what a "diagram" in a commit message should look like: it survives `git log --oneline`, `git show`, a terminal, and a phone notification.

## When to stop and use something else

- **More than about ten points in a series.** A sparkline stops carrying information; use a real chart.
- **Precise values matter.** A text bar rounds; a table does not.
- **The reader will want to compare across runs.** A chart you can zoom into beats characters.
- **The content is inherently visual.** A heatmap of 200 × 50 cells in a terminal is a wall of noise.

At that point, move up a tier: [x-cmd draw](/docs/draw/) renders a URL that works in a terminal viewer, a browser and an email, and the data in that URL can still be read by an agent.

## A tool that does this properly

`textchart` renders fourteen of these shapes from one JSON document, and the same document also renders as SVG through draw — so the terminal version and the browser version never drift apart.

```console
$ cargo install textchart
$ textchart bar --item dev=10192 --item test=12841
```

- Repository: <https://github.com/textchart/textchart>
