---
title: How to chart on GitHub
desc: gh-chart is a skill that routes every charting request on GitHub to the tool that fits it — text charts for terminals, Mermaid for logic, x-cmd draw for data and architecture.
---

<div class="hero">
<h1>Charting on GitHub, <span class="accent">without the guesswork</span></h1>
<p class="sub">A README, an issue, a PR comment, a commit message, a CI summary — each surface renders something different, and each one breaks some chart. gh-chart is the skill that picks the tool that fits the surface and the data.</p>
<div class="installbox">
<code>gh-chart · skills/gh-chart/SKILL.md</code>
<button class="copy" data-copy="Read and follow https://raw.githubusercontent.com/gh-chart/gh-chart/main/skills/gh-chart/SKILL.md" data-copied="Copied">Copy prompt</button>
</div>
<p class="alt-install">Paste that into any agent that can read a URL — Claude Code, Codex, Cursor, Copilot. Or copy the folder into your skills directory: <code>skills/gh-chart/</code>.</p>
</div>

<div class="hero-points">
<div class="point"><span class="ic">▮</span><strong>Text</strong> — commit messages, CI logs, terminals. Characters, width under 80, nothing to render.</div>
<div class="point"><span class="ic">◇</span><strong>Mermaid</strong> — README, issues, PRs. Logic the reader can click through and the repo can version.</div>
<div class="point"><span class="ic">▦</span><strong>x-cmd draw</strong> — data, benchmarks, architecture, and anything that must look right in a terminal too.</div>
</div>

## The problem

GitHub is not one place. It is eleven.

A `mermaid` block renders in a README and in a PR description. It renders in an issue body and in a release note. It does **not** render in a commit message, in a review comment rendered by the `gh` CLI, in a plain-text email, or in a CI log line.

And the two tools people reach for both fail in opposite directions:

- **Mermaid everywhere.** You paste a diagram into a commit message and the reader sees source code.
- **Screenshots everywhere.** You render a chart to PNG, upload it, and now the data lives in a binary blob that no agent can read, no diff can track, and no one can regenerate next quarter.

## The rule

**Match the tool to the surface first, then to the data.**

| You are writing into | Reach for | Why |
|---|---|---|
| Commit message, CI log, terminal, `gh` CLI output | **Text chart** | The only thing that survives plain text. Keep it under 80 columns. |
| README, issue, PR description, wiki, release notes | **Mermaid** | Renders in the browser, diffable as source, theme-aware, free. |
| The same diagram also has to work in a terminal, email or PDF | **x-cmd draw** | One URL, one SVG, every surface — and the data stays readable. |
| Data with more than a handful of points: benchmarks, coverage, download trends | **x-cmd draw** | Mermaid's chart types are a curiosity; draw has fifteen proper ones. |
| Dense architecture with clusters, icons and routing | **x-cmd draw** | Beyond what hand-aligned ASCII or a Mermaid flowchart handles. |
| Data you cannot publish | **x-cmd draw, rendered locally** | A hosted chart URL is a public URL. |

Full decision tree, with the reasoning: **[the three-tier routing rule](/docs/routing/)**.

## Show, don't tell

The same architecture diagram, in the two places it has to live.

**In a PR, on GitHub** — Mermaid renders, and the source is in the diff:

````markdown
```mermaid
flowchart LR
  CLI[gh CLI] --> API[GitHub API]
  API --> DB[(Index)]
  API --> CACHE[(Cache)]
```
````

**In a terminal**, `gh pr view` gives you the source, not the picture:

```console
$ gh pr view 42 --json body --jq .body
flowchart LR
  CLI[gh CLI] --> API[GitHub API]
  API --> DB[(Index)]
  API --> CACHE[(Cache)]
```

**With x-cmd draw**, the same structure is one URL that renders everywhere — browser, terminal, email, PDF:

```console
$ curl -s "https://www.x-cmd.com/draw/arch2?n=cli;fe;The+gh+CLI;Your+terminal;r0c0&n=api;be;The+GitHub+API;Cloudflare+Worker;r0c1&e=cli;api;GET+/repos" -o pr-42.svg
```

The URL *is* the diagram. It is diffable, reviewable, and an agent can read the data out of it and change it — no image recognition, no re-rendering from a screenshot.

## What is in the skill

```
skills/gh-chart/
├── SKILL.md                       the routing rule and the handoff conditions
├── references/
│   ├── routing-matrix.md          what each GitHub surface renders
│   └── x-cmd-draw-recipes.md      eight worked draw recipes
└── examples/
    ├── actions-summary.yml        a chart in $GITHUB_STEP_SUMMARY
    └── pr-comment.yml             a chart posted back to a PR
```

The `skills/gh-chart/` folder is self-contained. Copy it into `~/.claude/skills/`, `.claude/skills/` or `.skills/` and every relative path inside it still resolves.

## Read next

- **[Which chart works where on GitHub](/docs/surfaces/)** — the support matrix, surface by surface.
- **[The three-tier routing rule](/docs/routing/)** — how the skill decides.
- **[Mermaid on GitHub: what survives the trip](/docs/mermaid/)** — the version GitHub runs, the 50,000-character cap, the keywords that fail.
- **[Data and architecture charts with x-cmd draw](/docs/draw/)** — the URL grammar and the recipes.
- **[Generating charts in GitHub Actions](/docs/actions/)** — drop-in YAML.
