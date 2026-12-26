---
title: Which chart works where on GitHub
desc: The support matrix — what every GitHub surface renders, what it silently drops, and what to use instead.
group: guides
order: 2
---

GitHub is a dozen rendering environments wearing one logo. This is what each one actually does.

## The matrix

| Surface | Mermaid block | `<img>` / markdown image | Unicode text | Notes |
|---|---|---|---|---|
| README.md, `docs/` | yes | yes | yes | The best surface. Relative paths work on the default branch. |
| Wiki page | yes | yes | yes | Same renderer as the README. |
| Issue body / comment | yes | yes | yes | Relative paths do **not** work — use an absolute URL. |
| Pull request description | yes | yes | yes | Same as an issue. |
| PR review comment | yes | yes | yes | Rendered in the web UI only; the `gh` CLI shows the source. |
| Discussion post / comment | yes | yes | yes | Same renderer as an issue. |
| Release notes | yes | yes | yes | Written as Markdown, rendered as Markdown. |
| **Commit message** | **no** | no | **yes** | A fenced block is shown verbatim, as source. |
| **Actions job summary** | **no** | yes, absolute URL only | **yes** | Relative paths do not resolve; use an absolute URL and prefer PNG. |
| **Actions log line** | **no** | no | **yes** | Plain text, monospace, 80 columns is the safe width. |
| **`gh` CLI output** | **no** | no | **yes** | You are reading text. |
| Plain-text email, Slack without unfurl | **no** | no | **yes** | Terminal rules apply. |
| Gist | **unreliable** | yes | yes | Gists do not carry the Mermaid renderer. Use an image or text. |

## The three rules that follow from it

**A fenced `mermaid` block in a commit message is a code block.** It is not a picture, and it will never be one. If a commit message needs a diagram, the diagram is a text chart — a few lines of box drawing, under 80 columns.

**Images in issues and PR comments need absolute URLs.** A relative path like `![chart](./chart.svg)` resolves against the repository's default branch in a README, and against nothing in an issue comment. Point at `raw.githubusercontent.com` or at a hosted chart URL instead.

**The job summary is Markdown with the Mermaid renderer missing.** It takes HTML, tables, links and images from absolute URLs. It does not take a `mermaid` block. If the summary needs a chart, generate a PNG and link it, or print a text chart inline — the summary renders monospace text fine.

## Images: which format

| Format | When |
|---|---|
| SVG from a draw URL | READMEs, docs, issues, PRs — the crispest, and the data is still readable from the URL. |
| PNG (`format=png&scale=2`) | The job summary, email, Slack, PowerPoint, Word — anywhere SVG is not guaranteed. |
| Committed SVG in the repository | Long-lived charts, or charts of data you cannot publish. Relative paths work in the README only. |

## Why hosted draw URLs are safe to commit

A draw URL is not a picture of a chart — it *is* the chart, in text. The data and the styling are in the query string, so:

- a diff shows the change in the data, not a change in pixels;
- an agent can read the numbers out of the link and edit them, with no image recognition;
- a reviewer can click through to the explorer and change one number and copy the new URL.

That is the difference between a chart and a screenshot of a chart, and it is the reason to prefer a URL over an uploaded PNG even where PNG would render fine.
