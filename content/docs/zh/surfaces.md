---
title: GitHub 各位置能画什么
desc: 支持矩阵 —— 每个 GitHub 位置渲染什么、悄悄丢掉什么，以及该换成什么。
group: guides
order: 2
---

GitHub 是十几个渲染环境共用一个 logo。这张表是它们各自真正在做的事。

## 矩阵

| 位置 | Mermaid 代码块 | `<img>` / Markdown 图片 | Unicode 文本 | 备注 |
|---|---|---|---|---|
| README.md、`docs/` | 能 | 能 | 能 | 最好的位置。默认分支上相对路径可用。 |
| Wiki 页面 | 能 | 能 | 能 | 与 README 同一个渲染器。 |
| Issue 正文 / 评论 | 能 | 能 | 能 | **相对路径不行** —— 要用绝对 URL。 |
| PR 描述 | 能 | 能 | 能 | 与 Issue 相同。 |
| PR review 评论 | 能 | 能 | 能 | 只在网页端渲染；`gh` CLI 里显示的是源码。 |
| Discussion 帖子 / 评论 | 能 | 能 | 能 | 与 Issue 同一个渲染器。 |
| Release Notes | 能 | 能 | 能 | 就是 Markdown，按 Markdown 渲染。 |
| **Commit Message** | **不能** | 不能 | **能** | 围栏代码块原样显示，就是源码。 |
| **Actions 任务摘要** | **不能** | 能，只认绝对 URL | **能** | 相对路径解析不了；用绝对 URL，最好用 PNG。 |
| **Actions 日志行** | **不能** | 不能 | **能** | 纯文本等宽字体，80 列是安全宽度。 |
| **`gh` CLI 输出** | **不能** | 不能 | **能** | 你读到的就是文本。 |
| 纯文本邮件、不展开链接的 Slack | **不能** | 不能 | **能** | 适用终端的规则。 |
| Gist | **不可靠** | 能 | 能 | Gist 没有 Mermaid 渲染器。用图片或文本。 |

## 由这张表推出的三条规则

**Commit Message 里的 `mermaid` 围栏就是代码块。** 它不是图，也永远不会是。想在 Commit Message 里放图，就放文本图 —— 几行框线字符，宽度控制在 80 列内。

**Issue 和 PR 评论里的图片要用绝对 URL。** `![chart](./chart.svg)` 这种相对路径在 README 里是相对默认分支解析的，在 Issue 评论里什么也不相对。指向 `raw.githubusercontent.com`，或者指向一个托管的图表 URL。

**任务摘要是一份没有 Mermaid 渲染器的 Markdown。** 它接受 HTML、表格、链接和绝对 URL 的图片，不接受 `mermaid` 代码块。摘要里要图，就生成 PNG 贴上去，或者直接打印文本图 —— 摘要里的等宽文本渲染得没问题。

## 图片用什么格式

| 格式 | 什么时候用 |
|---|---|
| draw URL 的 SVG | README、docs、Issue、PR —— 最清晰，而且数据还能从 URL 里读出来。 |
| PNG（`format=png&scale=2`） | 任务摘要、邮件、Slack、PPT、Word —— SVG 不保证能显示的地方。 |
| 提交进仓库的 SVG | 长期有效的图，或者数据不能公开的图。相对路径只在 README 里有效。 |

## 为什么托管的 draw URL 可以直接提交进仓库

draw URL 不是「图的截图」—— 它**就是**图，而且是文本形式的图。数据和样式都在 query string 里，于是：

- diff 显示的是数据的变化，不是像素的变化；
- Agent 能从链接里把数字读出来并改掉，不用图像识别；
- 评审的人可以点进编辑器，改一个数字，复制新 URL。

这就是「一张图」和「一张图的截图」的区别，也是即使 PNG 能正常显示，也该优先用 URL 的原因。
