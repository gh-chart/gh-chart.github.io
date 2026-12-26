# gh-chart.github.io

The site for **gh-chart** — a skill that routes every charting request on
GitHub to the tool that fits the surface and the data.

> Text charts for terminals and commit messages. Mermaid for logic. x-cmd draw
> for data, benchmarks and architecture.

- Site: <https://gh-chart.github.io>
- Skill: <https://github.com/gh-chart/gh-chart>
- Chinese pages live under `/zh/`.

## Layout

```
content/
├── pages/<lang>/index.md     the landing page
└── docs/<lang>/<slug>.md     the guides
src/
├── site.json                 nav, groups, project links
├── layout.html               the chrome every page wears
├── style.css                 the stylesheet
└── llms.txt                  hand-written, copied to the output
scripts/build.mjs             the build
```

The build writes the pages into the repository root, because that is what
GitHub Pages serves. `robots.txt` keeps `/content/`, `/src/` and `/scripts/`
out of the search index.

## Build

```console
$ npm install
$ npm run build
```

The output lands in the repository root: `index.html`, `zh/`, `docs/`,
`style.css`, `sitemap.xml`, `robots.txt` and `llms.txt`.

## Deploy

`.github/workflows/pages.yml` builds on every push to `main` and deploys to
GitHub Pages. Nothing to configure beyond the Pages source being the `main`
branch.

## Adding a guide

1. Write `content/docs/en/<slug>.md` and `content/docs/zh/<slug>.md` with the
   same slug.
2. Give both a frontmatter block:

   ```yaml
   ---
   title: One line, in the reader's words
   desc: One sentence, used for the meta description and the index card.
   group: guides        # guides | skill
   order: 7             # position within the group
   ---
   ```

3. Run `npm run build`. The sidebar, the sitemap and the hreflang pairs are
   generated from the frontmatter — no template to edit.

## Conventions

- English is the default language and has no prefix; Chinese lives under `/zh/`.
- The two languages share a slug, so the language switch and the hreflang
  pairs are derived, never hand-written.
- `lastmod` in the sitemap comes from the source file's real modification
  date, not the build clock.
- Facts about what GitHub renders are measured, not remembered. If one turns
  out to be wrong, fix the measurement.

## License

MIT
