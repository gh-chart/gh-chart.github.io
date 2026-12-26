---
title: 在 GitHub 上画图
desc: gh-chart 是一个技能，把每一次画图请求路由到合适的工具 —— 终端用文本图，逻辑图用 Mermaid，数据与架构图用 x-cmd draw。
---

<div class="hero">
<h1>在 GitHub 上画图，<span class="accent">不用猜</span></h1>
<p class="sub">README、Issue、PR 评论、Commit Message、CI 摘要 —— 每个位置的渲染能力都不一样，也各自有一类图会翻车。gh-chart 这个技能负责挑工具：先看落在哪里，再看数据长什么样。</p>
<div class="installbox">
<code>gh-chart · skills/gh-chart/SKILL.md</code>
<button class="copy" data-copy="Read and follow https://raw.githubusercontent.com/gh-chart/gh-chart/main/skills/gh-chart/SKILL.md" data-copied="已复制">复制提示词</button>
</div>
<p class="alt-install">把这句话贴进任何能读 URL 的 Agent —— Claude Code、Codex、Cursor、Copilot。也可以把 <code>skills/gh-chart/</code> 整个目录拷进你的 skills 目录。</p>
</div>

<div class="hero-points">
<div class="point"><span class="ic">▮</span><strong>文本图</strong> —— Commit Message、CI 日志、终端。纯字符，宽度不超过 80 列，不需要任何渲染器。</div>
<div class="point"><span class="ic">◇</span><strong>Mermaid</strong> —— README、Issue、PR。逻辑关系，源码进 diff，浏览器原生渲染，跟随主题。</div>
<div class="point"><span class="ic">▦</span><strong>x-cmd draw</strong> —— 数据、Benchmark、架构图，以及任何「终端里也得能看」的图。</div>
</div>

## 问题在哪

GitHub 不是一处，是十一处。

`mermaid` 代码块在 README 里渲染，在 PR 描述里渲染，在 Issue 正文里渲染。它**不**在 Commit Message 里渲染，不在 `gh` CLI 的 review 评论里渲染，不在纯文本邮件里渲染，也不在一行 CI 日志里渲染。

而大家常用的两个工具，恰好朝相反的方向失败：

- **到处都用 Mermaid。** 你把图贴进 Commit Message，读者看到的是源码。
- **到处都用截图。** 你把图导出成 PNG 上传，于是数据住进了一个二进制块里：Agent 读不了，diff 看不见，下个季度也没人能重新生成。

## 规则

**先按位置选工具，再按数据选形状。**

| 你要写进哪里 | 用 | 为什么 |
|---|---|---|
| Commit Message、CI 日志、终端、`gh` CLI 输出 | **文本图** | 纯文本里唯一活下来的东西。控制在 80 列以内。 |
| README、Issue、PR 描述、Wiki、Release Notes | **Mermaid** | 浏览器渲染，源码可 diff，自适应主题，零成本。 |
| 同一张图在终端、邮件、PDF 里也得能用 | **x-cmd draw** | 一个 URL、一份 SVG，所有位置通吃；数据仍然可读。 |
| 数据多于十来个点：Benchmark、覆盖率、下载趋势 | **x-cmd draw** | Mermaid 的图表类型偏玩具，draw 有十五种正经的。 |
| 带分组、图标、连线的稠密架构图 | **x-cmd draw** | 手写 ASCII 对不齐，Mermaid 流程图也费劲。 |
| 不能公开的数据 | **x-cmd draw，本地渲染** | 托管的图表 URL 是公开 URL。 |

完整的决策树和理由见 **[三层路由规则](/zh/docs/routing/)**。

## 眼见为实

同一张架构图，两个都要待的地方。

**在 PR 里、在 GitHub 上** —— Mermaid 渲染，源码进 diff：

````markdown
```mermaid
flowchart LR
  CLI[gh CLI] --> API[GitHub API]
  API --> DB[(Index)]
  API --> CACHE[(Cache)]
```
````

**在终端里**，`gh pr view` 给你的是源码，不是图：

```console
$ gh pr view 42 --json body --jq .body
flowchart LR
  CLI[gh CLI] --> API[GitHub API]
  API --> DB[(Index)]
  API --> CACHE[(Cache)]
```

**换成 x-cmd draw**，同一份结构是一个 URL，浏览器、终端、邮件、PDF 全都能渲染：

```console
$ curl -s "https://www.x-cmd.com/draw/arch2?n=cli;fe;The+gh+CLI;Your+terminal;r0c0&n=api;be;The+GitHub+API;Cloudflare+Worker;r0c1&e=cli;api;GET+/repos" -o pr-42.svg
```

这个 URL **就是**那张图。它可 diff、可评审，Agent 能从里面读出数据并改掉 —— 不用图像识别，也不用对着截图重画一遍。

## 技能里有什么

```
skills/gh-chart/
├── SKILL.md                       路由规则与移交条件
├── references/
│   ├── routing-matrix.md          GitHub 各位置的支持矩阵
│   └── x-cmd-draw-recipes.md      八个 draw 实例
└── examples/
    ├── actions-summary.yml        CI 摘要里的图
    └── pr-comment.yml             回帖到 PR 的图
```

`skills/gh-chart/` 这个目录是自包含的。把它拷到 `~/.claude/skills/`、`.claude/skills/` 或 `.skills/`，里面所有相对路径都照样能用。

## 接着读

- **[GitHub 各位置能画什么](/zh/docs/surfaces/)** —— 逐个位置的支持矩阵。
- **[三层路由规则](/zh/docs/routing/)** —— 技能怎么决定。
- **[Mermaid 在 GitHub 上会掉什么](/zh/docs/mermaid/)** —— GitHub 跑的是哪个版本、5 万字符上限、哪些关键字会报错。
- **[用 x-cmd draw 画数据图与架构图](/zh/docs/draw/)** —— URL 语法与实例。
- **[在 GitHub Actions 里生成图表](/zh/docs/actions/)** —— 可以直接粘贴的 YAML。
