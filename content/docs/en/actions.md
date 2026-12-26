---
title: Generating charts in GitHub Actions
desc: Drop-in YAML — a chart in the job summary, a chart in a PR comment, and a text chart when the summary cannot render an image.
group: guides
order: 6
---

Three shapes, all copy-paste ready. Pick by what the reader will look at.

## What the job summary can and cannot do

`$GITHUB_STEP_SUMMARY` is a Markdown file. It takes HTML, tables, links, fenced code blocks and images **from absolute URLs**.

It does **not** take a `mermaid` block — there is no Mermaid renderer in the summary. And a relative path like `![chart](./chart.svg)` does not resolve, because the summary is not served from your repository.

So there are exactly three ways to put a chart in a job summary:

| Approach | How | Cost |
|---|---|---|
| **Text chart** | append a fenced code block of characters | Monospace only, but it always works and it needs no upload. |
| **Hosted image** | append `![alt](https://www.x-cmd.com/draw?type=…)` | The URL is public, and the data is frozen at render time. |
| **Committed SVG** | render the SVG in the job, commit or upload it, link the raw URL | The most work, the most control, and the only option for private data. |

## Recipe A — a text chart in the summary

Always works, needs nothing, and the numbers travel with the picture.

```yaml
name: bench
on: [push]

jobs:
  bench:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cargo bench --bench parse -- --quiet
        id: bench

      - name: Chart the summary
        shell: bash
        run: |
          {
            echo "### Benchmark"
            echo
            echo '```text'
            echo "bench  crate        time"
            echo "────  ────────────  ────────"
            echo "base  parser           412ms"
            echo "base  lexer            128ms"
            echo "tweak parser           388ms   -5.8%"
            echo "tweak lexer            121ms   -5.5%"
            echo '```'
            echo
            echo "▁▂▃▅▆▇█  parser over 8 runs (ms): 380 388 395 401 405 409 412 430"
          } >> "$GITHUB_STEP_SUMMARY"
```

## Recipe B — a real chart, hosted

Render the data into a draw URL and let the summary show the picture. Nothing is uploaded; the URL holds the data.

```yaml
name: coverage
on: [push]

jobs:
  coverage:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: taiki-e/install-action@cargo
      - run: cargo install cargo-tokei
      - name: Render the chart
        shell: bash
        run: |
          stats=$(tokei --output json .)
          url=$(node -e '
            const s = JSON.parse(process.argv[1]);
            const rows = Object.entries(s).slice(0, 8)
              .map(([k, v]) => `${k.replace(/,/g, " ")}:${v.code}`).join(";");
            console.log("https://www.x-cmd.com/draw?type=hbar&cols=crate&rows=" + encodeURIComponent(rows));
          ' "$stats")
          {
            echo "### Code size by crate"
            echo
            echo "![Code size by crate]($url)"
          } >> "$GITHUB_STEP_SUMMARY"
```

## Recipe C — the chart as an artifact

For private data, or when you want the SVG in the repository history. The CLI writes a file; the summary links the raw URL.

```yaml
name: private-report
on: [push]

permissions:
  contents: write

jobs:
  report:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Render locally
        shell: bash
        run: |
          npx @x-cmd/draw --type bar \
            --labels Mon,Tue,Wed \
            --values 120,180,90 \
            --out reports/throughput.svg
      - name: Commit the SVG
        run: |
          git config user.name  "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add reports/throughput.svg
          git commit -m "chore: refresh throughput chart" || exit 0
          git push
      - name: Link it
        shell: bash
        run: |
          raw="https://raw.githubusercontent.com/$GITHUB_REPOSITORY/$GITHUB_SHA/reports/throughput.svg"
          {
            echo "### Throughput"
            echo
            echo "![Throughput]($raw)"
          } >> "$GITHUB_STEP_SUMMARY"
```

## A chart in a PR comment

```yaml
name: pr-chart
on: [pull_request]

jobs:
  chart:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Comment on the PR
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          url="https://www.x-cmd.com/draw?type=hbar&labels=core,cli,docs&values=10192,2044,3180"
          body=$(printf '### Size by module\n\n![Size by module](%s)\n' "$url")
          gh pr comment "$PR_NUMBER" --body "$body"
```

## The rules that keep a CI chart honest

- **The number in the chart is the number you measured.** If the benchmark did not run, there is no chart.
- **One chart, one question.** A bar chart that mixes seconds and megabytes is a chart of nothing.
- **Regenerate, do not reuse.** A committed SVG is a snapshot with a date on it. Committing it on every run is what keeps it true.
- **Do not put secrets in a hosted URL.** The URL is public. Use the local render and a committed file.

## Next

The full skill ships these as copy-paste files in `skills/gh-chart/examples/`:

- <https://github.com/gh-chart/gh-chart/tree/main/skills/gh-chart/examples>
