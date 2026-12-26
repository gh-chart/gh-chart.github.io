---
title: 三层路由规则
desc: gh-chart 怎么在文本图、Mermaid、x-cmd draw 之间做选择 —— 两个问题，先问哪个。
group: guides
order: 1
---

两个问题，有先后。第一个决定用哪个工具，第二个决定画成什么形状。

## 第一个问题 —— 落在哪里？

目标位置决定了什么能渲染。先问这个：位置选错了，图再漂亮也只是一段源码。

| 目标位置 | 渲染 Mermaid？ | 渲染图片？ | 层 |
|---|---|---|---|
| README、docs 目录、Wiki | 能 | 能 | 2（Mermaid）或 3（draw） |
| Issue 正文、PR 描述、PR 评论 | 能 | 能 | 2 或 3 |
| Discussion、Release Notes | 能 | 能 | 2 或 3 |
| Commit Message | **不能** | 不能 | 1（文本图） |
| `gh` CLI 输出、终端、纯文本邮件 | **不能** | 不能 | 1（文本图）；允许贴 URL 时也可以走 3 |
| `$GITHUB_STEP_SUMMARY` | **不能** | 能，但只认绝对 URL | 1（文本图）或 3（draw → PNG） |
| CI 日志行 | **不能** | 不能 | 1（文本图） |

逐个位置的能力与坑，见 [GitHub 各位置能画什么](/zh/docs/surfaces/)。

## 第二个问题 —— 数据长什么样？

位置定了之后，数据的形状决定用 Mermaid 还是 draw。

| 数据是 | 用 | 因为 |
|---|---|---|
| 流程、状态机、时序、库表、类继承 | **Mermaid** | 这是逻辑不是数字。Mermaid 有 37 种图型，浏览器原生渲染。 |
| 几个数字做一次对比 | **Mermaid** `xychart`，或者干脆一张**表格** | 表格常常比图更清楚。别画一张表能讲清的事。 |
| 十个点以上、多条序列、趋势 | **x-cmd draw** | draw 有十五种带真实坐标轴、图例和标注的图型；Mermaid 的图表类型太薄。 |
| Benchmark：速度对体积、覆盖率对包 | **x-cmd draw** | 散点图，两个度量，第三个维度用气泡大小。 |
| 下载量、Star、Issue 数随时间变化 | **x-cmd draw** | 折线或面积图，定期重取数。 |
| 带分组、图标、连线交叉的系统布局 | **x-cmd draw** | `/draw/arch2` 能处理分组与走线；Mermaid 流程图跟它较劲。 |
| 不能公开的数据 | **x-cmd draw，本地渲染** | 托管 URL 是公开 URL。自己在本地渲染 SVG。 |

## 移交

这个技能不打算什么都会做。它会移交，并且说清楚移交给了谁。

**移交 `mermaid-cookbook`**：当难点是「该用哪种图型」或「这段 Mermaid 怎么写才不报错」。那里有 72 个确认能渲染的样例，也有一份「什么写法会变成错误卡片」的清单。

- 案例库：<https://x-cmd.com/mermaid/gallery>
- 仓库：<https://github.com/mermaid-cookbook/mermaid-cookbook>

**移交 `x-cmd draw`**：当答案是数据图、稠密架构图，或者任何需要离开浏览器还活着的图。draw 把数据和样式写进 URL，返回 SVG —— 不要账号、不要 API key、不要上传。

- 编辑器：<https://www.x-cmd.com/draw/explore>
- 仓库：<https://github.com/x-cmd/draw>

## 两个最省时间的习惯

**交付之前真的渲染一次。** 一段有笔误的 Mermaid 显示的是错误卡片，不是图；而报错里的行号是解析器卡住的地方，不是你写坏的那行。能联网就把 URL 取回来，确认返回 200、里面确实有 `<svg>`、标签数和数值数对得上。

**别让图活得比数据长。** 托管的 draw URL 把数据冻结在渲染那一刻。数字下周变了，URL 就得重新生成。如果数字本来就该是最新的，就在 CI 里生成 SVG 并提交进仓库。

## 这个技能不会做的事

- 该用表格的时候硬画一张图。
- 声称某个位置能渲染而它其实不能 —— 支持矩阵是依据，不是猜测。
- 把私密数据写进托管的图表 URL。那个 URL 是公开的。
- 用新的 Mermaid 关键字。GitHub 跑的是 Mermaid 12.3.0，`zenuml`、`json`、`yaml`、`c4-beta` 都不在里面。
