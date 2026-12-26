/**
 * Build the gh-chart.github.io pages from Markdown sources.
 *
 *   content/pages/<lang>/index.md      ->  index.html / zh/index.html
 *   content/docs/<lang>/<slug>.md      ->  docs/<slug>/index.html
 *                                          zh/docs/<slug>/index.html
 *   src/layout.html + src/style.css    ->  the chrome every page wears
 *   src/site.json                      ->  site constants (nav, groups, repo)
 *
 * Output lands in the served root (GitHub Pages serves this repo root), so the
 * Markdown sources and the build script sit next to the pages they produce.
 * robots.txt keeps /content/, /src/ and /scripts/ out of the index.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.GH_CHART_SITE || 'https://gh-chart.github.io';
const OUT = process.env.GH_CHART_OUT || ROOT;

const site = JSON.parse(readFileSync(join(ROOT, 'src/site.json'), 'utf8'));
const layout = readFileSync(join(ROOT, 'src/layout.html'), 'utf8');
const css = readFileSync(join(ROOT, 'src/style.css'), 'utf8');

const LANGS = {
  en: { htmlLang: 'en', ogLocale: 'en_US', alt: 'zh', dir: '', label: 'English' },
  zh: { htmlLang: 'zh-Hans', ogLocale: 'zh_CN', alt: 'en', dir: '/zh', label: '中文' },
};

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#app`,
  name: site.name,
  url: `${SITE}/`,
};

// ---------------------------------------------------------------- markdown

const highlighter = await createHighlighter({
  themes: ['github-dark'],
  langs: ['bash', 'yaml', 'json', 'text', 'ini', 'toml'],
});

const LANG_ALIAS = { sh: 'bash', shell: 'bash', console: 'bash', zsh: 'bash', yml: 'yaml', dockerfile: 'ini' };

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: false,
  highlight(code, lang) {
    const l = LANG_ALIAS[lang] || lang;
    const known = highlighter.getLoadedLanguages().includes(l);
    return highlighter.codeToHtml(code, {
      lang: known ? l : 'text',
      theme: 'github-dark',
    });
  },
});

// tables scroll on their own instead of stretching the page
md.renderer.rules.table_open = () => '<div class="tablewrap"><table>';
md.renderer.rules.table_close = () => '</table></div>';

// heading anchors: ## Title -> <h2 id="title" tabindex="-1">
md.core.ruler.push('heading_anchor', (state) => {
  const seen = new Map();
  state.tokens.forEach((tok, i) => {
    if (tok.type !== 'heading_open') return;
    const inline = state.tokens[i + 1];
    const text = inline.content || '';
    let id = text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
    const n = seen.get(id) || 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    tok.attrSet('id', id);
    tok.attrSet('tabindex', '-1');
  });
});

// ---------------------------------------------------------------- sources

function outlineOf(html) {
  return [...html.matchAll(/<h([23])[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    id: m[2],
    text: m[3].replace(/<[^>]+>/g, ''),
    level: Number(m[1]),
  }));
}

function loadDocs(lang) {
  const dir = join(ROOT, 'content/docs', lang);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const file = join(dir, f);
      const { data, content } = matter(readFileSync(file, 'utf8'));
      const html = md.render(content);
      return {
        lang,
        slug: f.replace(/\.md$/, ''),
        file,
        mtime: statSync(file).mtime,
        title: data.title || site.name,
        desc: data.desc || '',
        group: data.group || 'guides',
        order: Number(data.order ?? 100),
        html,
        outline: outlineOf(html),
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

const docs = { en: loadDocs('en'), zh: loadDocs('zh') };
const bySlug = {
  en: new Map(docs.en.map((d) => [d.slug, d])),
  zh: new Map(docs.zh.map((d) => [d.slug, d])),
};

// ---------------------------------------------------------------- chrome

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function urlFor(lang, slug) {
  return `${SITE}${LANGS[lang].dir}/docs/${slug}/`;
}

function homeUrl(lang) {
  return `${SITE}${LANGS[lang].dir}/`;
}

const ICONS = {
  home: '<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2.5 7 8 2.5 13.5 7v6.5a1 1 0 0 1-1 1h-3V10h-4v4.5h-3a1 1 0 0 1-1-1z" stroke-linejoin="round"/></svg>',
};

const CHEV = '<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * The left sidebar is the site nav tree only. Its shape never changes between
 * pages, so clicking a menu entry never moves the menu. The page outline lives
 * in the right column.
 */
function sidebarHtml(lang, currentSlug, currentPath) {
  const dir = LANGS[lang].dir;
  const homeHref = dir ? '/zh/' : '/';

  const n = [];
  const homeCur = currentPath === homeHref;
  n.push(`    <a class="item lvl1${homeCur ? ' current' : ''}" href="${homeHref}">${ICONS.home}${lang === 'zh' ? '首页' : 'Home'}</a>`);
  for (const g of site.groups) {
    const items = docs[lang].filter((x) => x.group === g.id);
    n.push(`    <button class="item group" data-group="${g.id}" aria-expanded="true">${CHEV}<span>${esc(g[lang])}</span></button>`);
    for (const d of items) {
      const cur = d.slug === currentSlug;
      n.push(`    <a class="item lvl2${cur ? ' current' : ''}" href="${dir}/docs/${d.slug}/">${esc(d.title)}</a>`);
    }
  }
  n.push(`    <div class="sep"></div>`);
  n.push(`    <p class="grouplabel">${esc(lang === 'zh' ? '项目' : 'Project')}</p>`);
  for (const l of site.project[lang]) {
    n.push(`    <a class="item lvl1 ext" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)}</a>`);
  }
  return n.join('\n'); // the layout already wraps this in <nav class="side-nav">
}

/** The right column: the outline of the current page. */
function outlineHtml(outline) {
  const out = [];
  for (const h of outline || []) {
    out.push(`      <a class="item anchor${h.level === 3 ? ' sub' : ''}" href="#${h.id}">${esc(h.text)}</a>`);
  }
  return out.join('\n');
}

function navHtml(lang, currentHref) {
  return site.nav[lang]
    .map((l) => {
      const cur = l.href === currentHref ? ' aria-current="page"' : '';
      return `    <a href="${l.href}"${cur}>${esc(l.label)}</a>`;
    })
    .join('\n');
}

function fill(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

function page({ lang, slug, title, desc, body, jsonld, ogType, canonical, altCanonical, xDefault, currentHref, currentPath, navw, sidebarOutline }) {
  const L = LANGS[lang];
  const altUrl = altCanonical || urlFor(L.alt, slug);
  const sw = site.switch[lang];
  const vars = {
    htmlLang: L.htmlLang,
    title: esc(title),
    desc: esc(desc),
    canonical: canonical || urlFor(lang, slug),
    altCanonical: altUrl,
    altHtmlLang: LANGS[L.alt].htmlLang,
    xDefaultCanonical: xDefault || urlFor('en', slug),
    ogType,
    ogLocale: L.ogLocale,
    ogLocaleAlt: LANGS[L.alt].ogLocale,
    jsonld,
    body,
    sidebar: sidebarHtml(lang, slug, currentPath),
    outline: outlineHtml(sidebarOutline),
    outlineTitle: lang === 'zh' ? '本页' : 'On this page',
    product: site.product[lang],
    nav: navHtml(lang, currentHref),
    site: SITE,
    repo: site.repo,
    homeHref: L.dir ? '/zh/' : '/',
    docsHref: L.dir ? '/zh/docs/routing/' : '/docs/routing/',
    docsLabel: lang === 'zh' ? '指南' : 'Guides',
    switchHref: altUrl,
    switchLabel: sw.label,
    switchHreflang: sw.hreflang,
    switchAria: sw.aria,
    toggleAria: lang === 'zh' ? '展开或收起侧栏' : 'Toggle sidebar',
    skipLabel: lang === 'zh' ? '跳到正文' : 'Skip to content',
    navLabel: lang === 'zh' ? '主导航' : 'Main',
    sidebarLabel: lang === 'zh' ? '侧栏目录' : 'Sidebar',
    resizeLabel: lang === 'zh' ? '拖动调整侧栏宽度（左右方向键也可）' : 'Resize the sidebar (arrow keys work too)',
    adSlot: site.ad.slot,
    navw: String(navw || 272),
  };
  return fill(layout, vars);
}

function jsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
}

// ---------------------------------------------------------------- docs pages

function docPage(lang, d) {
  const L = LANGS[lang];
  const url = urlFor(lang, d.slug);
  const body = `<article class="prose">
  <p class="crumbs"><a href="${L.dir ? '/zh/' : '/'}">gh-chart</a> › <a href="${L.dir ? '/zh/docs/routing/' : '/docs/routing/'}">${lang === 'zh' ? '指南' : 'Guides'}</a> › ${esc(d.title)}</p>
  <h1>${esc(d.title)}</h1>
${d.html}
</article>`;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ORG,
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: d.title,
        description: d.desc,
        dateModified: d.mtime.toISOString().slice(0, 10),
        inLanguage: lang,
        url,
        author: { '@id': `${SITE}/#app` },
        publisher: { '@id': `${SITE}/#app` },
        isPartOf: { '@id': `${SITE}${L.dir}/docs/routing/#docs` },
        mainEntityOfPage: { '@id': `${url}#article` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'gh-chart', item: homeUrl(lang) },
          { '@type': 'ListItem', position: 2, name: lang === 'zh' ? '指南' : 'Guides', item: `${SITE}${L.dir}/docs/routing/` },
          { '@type': 'ListItem', position: 3, name: d.title, item: url },
        ],
      },
    ],
  };

  return page({
    lang,
    slug: d.slug,
    title: d.title,
    desc: d.desc,
    body,
    jsonld: jsonLd(ld),
    ogType: 'article',
    currentHref: L.dir ? '/zh/docs/routing/' : '/docs/routing/',
    currentPath: L.dir ? '/zh/docs/routing/' : '/docs/routing/',
    sidebarOutline: d.outline,
  });
}

// ---------------------------------------------------------------- index

function landingPage(lang) {
  const file = join(ROOT, 'content/pages', lang, 'index.md');
  if (!existsSync(file)) return null;
  const { data, content } = matter(readFileSync(file, 'utf8'));
  const html = md.render(content);
  const outline = outlineOf(html);
  const L = LANGS[lang];
  const url = homeUrl(lang);
  const title = data.title || site.name;
  const desc = data.desc || site.tagline[lang];

  const body = `<article class="prose landing">
${html}
</article>`;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ORG,
      {
        '@type': 'WebSite',
        '@id': `${url}#website`,
        url,
        name: site.name,
        inLanguage: lang,
        description: desc,
        publisher: { '@id': `${SITE}/#app` },
      },
    ],
  };

  return page({
    lang,
    slug: '__home__',
    title,
    desc,
    body,
    jsonld: jsonLd(ld),
    ogType: 'website',
    xDefault: homeUrl('en'),
    canonical: url,
    altCanonical: homeUrl(L.alt),
    currentHref: L.dir ? '/zh/' : '/',
    currentPath: L.dir ? '/zh/' : '/',
    sidebarOutline: outline,
  });
}

// ---------------------------------------------------------------- outputs

function write(rel, content) {
  const path = join(OUT, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

for (const lang of ['en', 'zh']) {
  const L = LANGS[lang];
  for (const d of docs[lang]) {
    write(`${L.dir}/docs/${d.slug}/index.html`, docPage(lang, d));
  }
  const landing = landingPage(lang);
  if (landing) write(`${L.dir}/index.html`, landing);
}

write('style.css', css);

// ---------------------------------------------------------------- sitemap

const sitemapEntries = [];

function entry(loc, lastmod, alts) {
  sitemapEntries.push(
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n` +
      alts.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />\n`).join('') +
      `  </url>\n`,
  );
}

const newest = (lang) => {
  const times = docs[lang].map((d) => d.mtime.getTime());
  return new Date(times.length ? Math.max(...times) : Date.now()).toISOString().slice(0, 10);
};

for (const lang of ['en', 'zh']) {
  entry(
    homeUrl(lang),
    newest(lang),
    [
      { hreflang: 'en', href: homeUrl('en') },
      { hreflang: 'zh-Hans', href: homeUrl('zh') },
      { hreflang: 'x-default', href: homeUrl('en') },
    ],
  );
}

for (const slug of new Set([...bySlug.en.keys(), ...bySlug.zh.keys()])) {
  const alts = [];
  if (bySlug.en.has(slug)) alts.push({ hreflang: 'en', href: urlFor('en', slug) });
  if (bySlug.zh.has(slug)) alts.push({ hreflang: 'zh-Hans', href: urlFor('zh', slug) });
  alts.push({ hreflang: 'x-default', href: urlFor('en', slug) });
  for (const lang of ['en', 'zh']) {
    const d = bySlug[lang].get(slug);
    if (!d) continue;
    entry(urlFor(lang, slug), d.mtime.toISOString().slice(0, 10), alts);
  }
}

write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join('')}</urlset>
`,
);

write(
  'robots.txt',
  `User-agent: *
Disallow: /content/
Disallow: /src/
Disallow: /scripts/
Allow: /llms.txt

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`,
);

if (existsSync(join(ROOT, 'src/llms.txt'))) {
  copyFileSync(join(ROOT, 'src/llms.txt'), join(OUT, 'llms.txt'));
}

// drop pages whose source is gone
for (const lang of ['en', 'zh']) {
  const L = LANGS[lang];
  const dir = join(OUT, `${L.dir}/docs`);
  if (!existsSync(dir)) continue;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (!item.isDirectory()) continue;
    if (!bySlug[lang].has(item.name)) {
      rmSync(join(dir, item.name), { recursive: true, force: true });
      console.log(`removed stale ${L.dir}/docs/${item.name}`);
    }
  }
}

console.log(`built ${docs.en.length} en + ${docs.zh.length} zh pages -> ${OUT}`);
