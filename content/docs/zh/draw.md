---
title: 用 x-cmd draw 画数据图与架构图
desc: x-cmd draw 的 URL 语法 —— 图表类型、结构图、编码规则，以及什么时候该本地渲染。
group: guides
order: 5
---

x-cmd draw 是一个渲染器：整张图 —— 数据和样式 —— 写进 URL，返回 SVG。不要账号、不要 API key、不要上传。**URL 就是那张图。**

就这一条性质，让它赢过截图：数字始终可读，diff 显示的是数据的变化，Agent 读得懂那个链接并且能改，全程不需要识别图像。

## 最短的一张图

```text
https://www.x-cmd.com/draw?type=pie&labels=TS,Py,Go&values=4821,2312,980
```

换 `type` 就是换图。数据图的结构都是同一个样。

## 图表类型

| 任务 | 类型 | 例子 |
|---|---|---|
| 占比 | `pie` | `type=pie&labels=TS,Py,Go&values=4821,2312,980` |
| 分类对比 | `bar` | `type=bar&labels=Mon,Tue&values=120,180` |
| 多系列 | `bar` | `type=bar&labels=Mon,Tue&series=a:12,18&series=b:9,10` |
| 排行、标签长 | `hbar` | `type=hbar&labels=TS,Py,Go&values=4821,2312,980` |
| 时间趋势 | `line` / `area` | `type=line&labels=Jan,Feb&series=a:120,180&series=b:80,90` |
| 多维评估 | `radar` | `type=radar&t=evil&labels=速度,稳定,生态&series=a:8,9,7` |
| 一个值对上限 | `gauge` | `type=gauge&title=Pass rate&value=87&max=100` |
| 两个度量的关系 | `scatter` | `type=scatter&x=1,2,3&y=4,5,6` |
| 柱加线 | `combo` | `type=combo&labels=Mon,Tue&series=dl:120,180&line=growth:5,8` |
| 流向 | `sankey` | `type=sankey&labels=Ads,Web,Buy&links=Ads>Buy:30;Web>Buy:20` |
| 两个系列背靠背 | `butterfly` | `type=butterfly&labels=A,B&left=Opened:7,8&right=Closed:5,6` |
| 优先级矩阵 | `quadrant` | `type=quadrant&quadrants=快赢,战略,填坑,放弃` |
| 四向模型 | `compass` | `type=compass&center=成长&up=自己&right=他人&down=组织&left=环境` |
| 日历、排期 | `calendar` | `type=calendar&layout=month&start=2026-11-02&ev=2026-11-03;meeting;需求评审;14:00` |
| 表格、清单 | `table` | `type=table&cols=Service,Errors&rows=api:12;worker:9` |
| 二维码 | `qr` | `type=qr&d=https://x-cmd.com` |

## 结构图

结构图有自己的 endpoint，用 `n=`（节点）、`e=`（连线）、`b=`（分组框）。

| 图 | endpoint |
|---|---|
| 系统架构 | `/draw/arch2`、`/draw/archmap` |
| 云图标 | `/draw/cloud` |
| UML、数据流、生命周期、ER、类图 | `/draw/uc`、`/draw/dataflow`、`/draw/lifecycle`、`/draw/erd`、`/draw/class` |
| 时序图 | `/draw/seq` |
| 甘特图 | `/draw/gantt`、`/draw/gantt2` |
| 脑图 | `/draw/mindmap` |
| Mermaid，渲染成图片 | `/draw/mermaid` |
| 代码统计 | `/draw/tokei` |
| 其他 | `/draw/echarts` |

一张最小的架构图：

```text
https://www.x-cmd.com/draw/arch2?n=web;fe;Web+app;Your+browser;r0c0&n=api;be;API;Cloudflare+Worker;r0c1&e=web;api;GET+/draw?type=pie
```

节点格式是 `id;类型;标签;说明;位置`，连线格式是 `from;to;标签`。类型只能是 `ext` `fe` `be` `db` `cloud` `sec` `bus` `svc` 之一 —— 写错类型会得到 400，而不是一个长得不对的图标。标签里不能出现 `;` 和 `:`；换行用 `%0A`。

## 本地渲染

托管服务好用，但它是公开的。数据不能公开时，自己渲染：

```console
$ npm i -g @x-cmd/draw
$ draw --type pie --labels A,B --values 3,2 --out pie.svg
$ npx @x-cmd/draw --type bar --labels Mon,Tue --values 120,180 --out bar.svg
$ npx @x-cmd/draw echarts '<option json>' --out chart.svg
```

npm 版 CLI 的参数和 URL 完全一致。`--out x.png` 出 PNG。Deno 用户从 JSR 引库 —— `deno add jsr:@x-cmd/draw` —— JSR 版没有 CLI。

自托管就是部署一个 Cloudflare Worker；draw 仓库里的 `scripts/setup.sh` 可以做这件事。

## 编码规则

两类字符，行为不一样。

**URL 层的字符 —— 要编码。** 空格、`+`、`&`、`#`、`%`、`<`、`>`。用环境自带的编码函数，别手写百分号，也别编码两次。

**draw 的结构字符 —— 编码救不了。** URL 是解码**之后**才被切分的，`%2C` 会先变成 `,`，然后被当成分隔符。数据里出现 `,` `;` `:` `=` `/` `@` `>` 时：

- **列表参数**（`labels`、`series`、`x`、`y`、`mark`）—— 重复参数，别用逗号连接：`labels=Q1, 2024&labels=Q2`。
- **结构图**（`n=`、`e=`、`b=`）—— 标签里别放 `;` 和 `:`；换行用 `%0A`。
- **复杂数据** —— 改用 `?d=` 加 JSON。整份 JSON 只编码一次。

`?d=` 有两个意思：`type=qr` 时是纯文本（不是 JSON，最多 1000 字符）；其他支持 JSON 的图型则是 URL 编码后的 JSON 文档。

## 怎么交付

| 交付到哪里 | 写什么 |
|---|---|
| README | `[![alt](渲染 URL)](explore URL)` —— 图链到编辑器，读者可以悬停看数、改参数 |
| 编辑器链接 | 参数不变，把 `/draw` 换成 `/draw/explore` |
| Markdown、网页 | `![alt](渲染 URL)` |
| 邮件、Slack、PPT、Word | 加 `format=png&scale=2` |
| 长期有效或私密 | 在 CI 里渲染 SVG 并提交 |
| 永不变的链接 | POST 一个短链 —— `/draw/c/<hash>`，内容寻址、不可变（实测时这个接口不可用，用之前先探一次） |

裸域 `https://x-cmd.com/draw` 会跳到 `https://www.x-cmd.com/draw`；嵌图片时用带 `www` 的那个，省掉一跳。

`v=N` 固定渲染器版本参数，但它不承诺部署演进之后输出还一模一样。

## 两个容易踩的坑

**托管 URL 是公开的。** 不要把密码、令牌、个人数据、内部架构、未经批准的内部统计写进去。本地渲染。

**数据不会自己更新。** draw URL 把数据冻结在渲染那一刻。数字变了，URL 就得重新生成 —— 没有任何东西会原地重画。

## 技能里的参考

`gh-chart` 技能在 `references/x-cmd-draw-recipes.md` 里带了八个实例：benchmark 散点、下载趋势、架构图、覆盖率表、Release Notes 条形图、CI 摘要 PNG、私密数据的本地渲染，以及短链。

- 编辑器：<https://www.x-cmd.com/draw/explore>
- 仓库：<https://github.com/x-cmd/draw>
- 完整技能：<https://github.com/x-cmd/draw/tree/main/skills/x-cmd-draw>
