---
title: "Mermaid on GitHub: what survives the trip"
desc: The Mermaid version GitHub runs, the 50,000-character cap, the keywords that fail, and the configuration GitHub will not let you change.
group: guides
order: 4
---

Mermaid is the right default for logic diagrams on GitHub. It renders in the browser, the source sits in the diff, and the theme follows GitHub's colour mode. But GitHub runs its own locked-down copy of Mermaid, and knowing its edges saves a lot of debugging.

These were measured against GitHub itself in December 2026, not read off a documentation page.

## The version GitHub runs

**12.3.0.** Mermaid prints it on its own error card.

```text
Syntax error in text
mermaid version 12.3.0
No diagram type detected matching given configuration for text: notadiagram
```

Check it yourself on any repository — put this in a comment and read the version off the diagram:

````markdown
```mermaid
info
```
````

npm's `latest` is 13.0.0. GitHub is three months behind it. **A diagram that renders on your machine can fail on GitHub** if you used a keyword that arrived in 13.

## The keywords that fail

These arrived in Mermaid 13 and are not in GitHub's 12.3.0. Use one and you get the error card, not a diagram:

```text
zenuml
json
yaml
c4-beta
```

## The size cap

**50,000 characters.** Past that GitHub does not render the diagram at all — it shows a placeholder reading "Maximum text size in diagram exceeded". The cap is not configurable, and you cannot raise it with an init directive.

## The configuration is locked

GitHub initialises Mermaid like this:

```text
startOnLoad: false
securityLevel: antiscript
secure: [secure, securityLevel, startOnLoad, maxTextSize]
theme: dark | default
```

`secure` is Mermaid's own list of settings a user may not override. An init directive can change the **theme**:

````markdown
```mermaid
%%{init: {"theme":"forest"}}%%
flowchart LR
  A --> B
```
````

But it **cannot** change `securityLevel`, `startOnLoad` or `maxTextSize`. GitHub ignores those, silently.

## The layout is GitHub's, not yours

Mermaid 12 made **ELK** the default layout engine for flowcharts, state, class, ER and requirement diagrams. You cannot pin it on GitHub. A diagram written for v11 re-lays out when GitHub upgrades, and your local 12.4.1 or 13.0.0 may lay the same source out differently.

If the exact arrangement matters — a diagram whose whole point is the reading order — render the SVG yourself and commit it. Or use [x-cmd draw](/docs/draw/), where the layout is deterministic.

## The SVG is sanitised again

GitHub takes the SVG Mermaid produced and runs it through DOMPurify with a fixed list of allowed elements. `svg`, `g`, `path`, `rect`, `text`, `tspan`, `foreignObject` and `a` all survive. Scripts, event handlers and anything outside the list do not.

The practical consequence: **a `click` handler does not survive.** GitHub's render frame intercepts clicks on `a` and `svg` elements and follows `href` / `xlink:href` — that is the whole of what interactivity you get. A link works; behaviour does not.

## Nothing is fetched from outside

The render frame does not pull fonts, icon packs or images. A diagram that needs a specific typeface, a logo or an external image will not get it.

## The error message points at the wrong line

The line number in a parse error is where the parser choked, not where you broke it. Mermaid's structured error carries `hash.loc.first_line`, which is the accurate one — but on GitHub you only see the message. Read the caret and work backwards.

## The rules that survive all of this

| rule | why |
|---|---|
| keep the source under 50,000 characters | past that there is no diagram |
| stick to the 37 types Mermaid 12 has | anything newer is "No diagram type detected" |
| use the `-beta` spellings — `sankey-beta`, `xychart-beta`, `radar-beta`, `block-beta`, `packet-beta` | the detectors match them |
| do not depend on a specific layout | ELK decides where the nodes go |
| do not depend on interactivity | a link works, behaviour does not |
| do not depend on a custom font or an icon pack | nothing is fetched from outside the frame |

## The 37 types, by what they are for

**Data and comparison** — `pie`, `xychart`, `radar-beta`, `quadrantChart`, `treemap`, `venn-beta`, `ishikawa`

**Relation and dependency** — `erDiagram`, `classDiagram`, `requirementDiagram`, `sankey-beta`, `gitGraph`, `info`, `treeView-beta`, `railroad-beta`, `railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta`

**Flow and structure** — `graph` (flowchart), `flowchart-elk`, `sequenceDiagram`, `stateDiagram`, `C4Context`, `architecture-beta`, `block-beta`, `packet-beta`, `usecase`, `swimlane`, `agentflow`, `eventmodeling`, `kanban`

**Time and rhythm** — `gantt`, `timeline`, `journey`

**Thinking and framing** — `mindmap`, `wardley`, `cynefin`

## Writing one that parses

The hard part is rarely the diagram type; it is the syntax that survives the trip. `mermaid-cookbook` exists for exactly that — a gallery of diagrams known to render, plus the gotchas that turn into error cards.

- Gallery: <https://x-cmd.com/mermaid/gallery>
- Repository: <https://github.com/mermaid-cookbook/mermaid-cookbook>

## When Mermaid is not enough

- **Ten points or more in a series.** Mermaid's chart types are thin. Use [x-cmd draw](/docs/draw/).
- **A dense architecture diagram.** `/draw/arch2` handles clusters, icons and crossing links.
- **The same diagram has to work in a terminal or an email.** Mermaid is browser-only.
- **The exact layout matters.** You cannot pin ELK on GitHub; render the SVG and commit it.
- **The data is sensitive.** A hosted draw URL is a public URL; render locally instead.
