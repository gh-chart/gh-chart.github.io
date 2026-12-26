---
title: Install the gh-chart skill
desc: Three ways to put the gh-chart routing skill into an agent — a URL prompt, a local skills folder, or a project copy.
group: skill
order: 1
---

The skill is one folder. It has no dependencies, no runtime and no configuration.

```
skills/gh-chart/
├── SKILL.md
├── references/
│   ├── routing-matrix.md
│   └── x-cmd-draw-recipes.md
└── examples/
    ├── actions-summary.yml
    └── pr-comment.yml
```

Every relative path inside it is rooted at `skills/gh-chart/`, so the folder works unchanged in `~/.claude/skills/`, in a project's `.claude/skills/`, or in `.skills/`.

## Option 1 — the URL prompt

Works with any agent that can fetch a URL and read Markdown. No install, nothing to keep in sync.

```text
Read and follow https://raw.githubusercontent.com/gh-chart/gh-chart/main/skills/gh-chart/SKILL.md
```

Claude Code, Codex, Cursor and Copilot all take this shape of instruction. To make it permanent in Claude Code, drop that sentence into `CLAUDE.md`.

## Option 2 — a local skills folder

```console
$ git clone --depth 1 https://github.com/gh-chart/gh-chart.git
$ cp -r gh-chart/skills/gh-chart ~/.claude/skills/gh-chart
```

That gives `~/.claude/skills/gh-chart/SKILL.md`, which Claude Code discovers on its own. For a project-scoped install, copy it into `.claude/skills/` in the repository instead.

Other agents use the same layout with a different folder: `.skills/gh-chart/`, `.cursor/rules/`, `.github/copilot-instructions/`. The content does not change — only where it sits.

## Option 3 — the whole repo, skills and all

If you want to keep the skill up to date with `git pull`:

```console
$ git clone https://github.com/gh-chart/gh-chart.git ~/.config/gh-chart
```

Then point your agent at `~/.config/gh-chart/skills/gh-chart/SKILL.md`. The repository is designed to hold more than one skill later, so the skill folder is one level down on purpose.

## What it does when it is loaded

The agent is told to do two things before it draws anything:

1. **Establish the target surface.** README, issue, PR, commit message, CI summary, terminal. The surface decides what can render.
2. **Establish the data shape.** Logic, a few numbers, a series, a benchmark, an architecture.

From those two answers comes the tier: a text chart, a Mermaid block, or an x-cmd draw URL. The skill carries the support matrix, the draw recipes and the CI examples so the agent does not have to remember the details — and it does not have to guess.

## What it hands off

- **`mermaid-cookbook`** — when the diagram *type* or the Mermaid *syntax* is the hard part. Gallery: <https://x-cmd.com/mermaid/gallery>
- **`x-cmd draw`** — when the answer is a data chart, a dense architecture diagram, or anything that must survive outside the browser. Explorer: <https://www.x-cmd.com/draw/explore>

## Keeping it honest

The skill is only useful if it does not invent facts about what GitHub renders. The support matrix in `references/routing-matrix.md` is the authority, and it is written from measurements against GitHub, not from memory. If you find a surface that behaves differently, that matrix is the file to fix — and the fix is a measurement, not an opinion.

## Links

- Skill repository: <https://github.com/gh-chart/gh-chart>
- Site: <https://gh-chart.github.io>
- Mermaid cookbook: <https://github.com/mermaid-cookbook/mermaid-cookbook>
- x-cmd draw: <https://github.com/x-cmd/draw>
