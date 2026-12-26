---
title: Mermaid 在 GitHub 上会掉什么
desc: GitHub 跑的 Mermaid 版本、5 万字符上限、会报错的关键字，以及 GitHub 不让你改的配置。
group: guides
order: 4
---

在 GitHub 上画逻辑图，Mermaid 是默认的正确选择：浏览器渲染、源码进 diff、主题跟着 GitHub 的配色模式走。但 GitHub 用的是自己锁死的一份 Mermaid，知道它的边界能省下大量排查时间。

以下都是 2026 年 12 月对着 GitHub 实测出来的，不是照着文档抄的。

## GitHub 跑的是哪个版本

**12.3.0。** Mermaid 会在自己的错误卡片上把这个版本号印出来。

```text
Syntax error in text
mermaid version 12.3.0
No diagram type detected matching given configuration for text: notadiagram
```

自己验一下：把下面这段贴进任意仓库的评论里，读图上印的版本号。

````markdown
```mermaid
info
```
````

npm 的 `latest` 是 13.0.0。GitHub 落后三个月。**你本机渲染正常的图，在 GitHub 上可能挂** —— 只要你用了 13 才有的关键字。

## 会失败的关键字

这几个是 Mermaid 13 才加的，GitHub 的 12.3.0 里没有。用一个就得到错误卡片：

```text
zenuml
json
yaml
c4-beta
```

## 大小上限

**5 万字符。** 超过之后 GitHub 根本不渲染，直接显示一句 "Maximum text size in diagram exceeded"。这个上限不可配置，init 指令也提不上去。

## 配置被锁死

GitHub 这样初始化 Mermaid：

```text
startOnLoad: false
securityLevel: antiscript
secure: [secure, securityLevel, startOnLoad, maxTextSize]
theme: dark | default
```

`secure` 是 Mermaid 自己定义的「用户不可覆盖」清单。init 指令可以改**主题**：

````markdown
```mermaid
%%{init: {"theme":"forest"}}%%
flowchart LR
  A --> B
```
````

但它**改不了** `securityLevel`、`startOnLoad` 和 `maxTextSize`。GitHub 会静默忽略。

## 布局是 GitHub 定的，不是你定的

Mermaid 12 把 **ELK** 设成了流程图、状态图、类图、ER 图、需求图的默认布局引擎。在 GitHub 上你钉不住它。为 v11 写的图，GitHub 一升级就会重新排版；你本机的 12.4.1 或 13.0.0 排出来的位置也可能和线上不一样。

如果确切的位置重要（图的要点就是阅读顺序），自己渲染 SVG 提交进仓库。或者用 [x-cmd draw](/zh/docs/draw/)，那边的布局是确定的。

## SVG 还会被再洗一遍

GitHub 拿到 Mermaid 产出的 SVG 后，会用 DOMPurify 按一份固定的白名单元素再洗一次。`svg`、`g`、`path`、`rect`、`text`、`tspan`、`foreignObject`、`a` 都在名单里。脚本、事件处理器和白名单之外的东西都没了。

实际后果：**`click` 处理器活不下来。** GitHub 的渲染框会拦截 `a` 和 `svg` 上的点击，然后跳 `href` / `xlink:href` —— 交互到此为止。链接可以，行为不行。

## 不会从外面拉任何东西

渲染框不拉字体、不拉图标包、不拉图片。需要特定字体、logo 或外部图片的图，拿不到。

## 报错信息指错了行

解析错误里的行号是解析器卡住的位置，不是你写坏的位置。Mermaid 的结构化错误里有准确的 `hash.loc.first_line`，但 GitHub 只给你看消息。顺着报错符号往回读。

## 在这些约束下仍然成立的规则

| 规则 | 为什么 |
|---|---|
| 源码控制在 5 万字符以内 | 超过就没有图 |
| 只用 Mermaid 12 的那 37 种图型 | 新的会报 "No diagram type detected" |
| 用 `-beta` 拼写 —— `sankey-beta`、`xychart-beta`、`radar-beta`、`block-beta`、`packet-beta` | 检测器就匹配这些拼写 |
| 不要依赖特定布局 | 节点位置由 ELK 决定 |
| 不要依赖交互 | 链接可以，行为不行 |
| 不要依赖自定义字体或图标包 | 渲染框不往外拉资源 |

## 37 种图型，按用途分

**数据与比较** —— `pie`、`xychart`、`radar-beta`、`quadrantChart`、`treemap`、`venn-beta`、`ishikawa`

**关系与依赖** —— `erDiagram`、`classDiagram`、`requirementDiagram`、`sankey-beta`、`gitGraph`、`info`、`treeView-beta`、`railroad-beta`、`railroad-ebnf-beta`、`railroad-abnf-beta`、`railroad-peg-beta`

**流程与结构** —— `graph`（流程图）、`flowchart-elk`、`sequenceDiagram`、`stateDiagram`、`C4Context`、`architecture-beta`、`block-beta`、`packet-beta`、`usecase`、`swimlane`、`agentflow`、`eventmodeling`、`kanban`

**时间与节奏** —— `gantt`、`timeline`、`journey`

**思考与表达** —— `mindmap`、`wardley`、`cynefin`

## 怎么写一段能过解析器的 Mermaid

难的通常不是图型，是能活下来的语法。`mermaid-cookbook` 就是为这件事存在的 —— 一批确认能渲染的样例，加上那些会变成错误卡片的坑。

- 案例库：<https://x-cmd.com/mermaid/gallery>
- 仓库：<https://github.com/mermaid-cookbook/mermaid-cookbook>

## 什么时候 Mermaid 不够用

- **一条序列十个点以上。** Mermaid 的图表类型太薄，用 [x-cmd draw](/zh/docs/draw/)。
- **稠密架构图。** `/draw/arch2` 能处理分组、图标和交叉连线。
- **同一张图在终端或邮件里也得能用。** Mermaid 只能在浏览器里跑。
- **确切布局重要。** GitHub 上钉不住 ELK；自己渲染 SVG 提交。
- **数据敏感。** 托管的 draw URL 是公开 URL；改成本地渲染。
