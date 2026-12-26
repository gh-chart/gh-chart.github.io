---
title: 安装 gh-chart 技能
desc: 把 gh-chart 这个路由技能装进 Agent 的三种办法 —— 一句提示词、一个本地目录、或者一份项目内副本。
group: skill
order: 1
---

这个技能就是一个目录。没有依赖、没有运行时、没有配置。

```
skills/gh-chart/
├── SKILL.md
├── references/
│   ├── routing-matrix.md
│   └── x-cmd-draw-recipes.md
└── examples/
    ├── actions-summary.yml
    └── pr-comment.yml
```

里面所有相对路径都以 `skills/gh-chart/` 为根，所以这个目录放进 `~/.claude/skills/`、项目的 `.claude/skills/` 或 `.skills/` 都能直接用。

## 办法一 —— 一句提示词

任何能取 URL、能读 Markdown 的 Agent 都行。不用装，也不用同步。

```text
Read and follow https://raw.githubusercontent.com/gh-chart/gh-chart/main/skills/gh-chart/SKILL.md
```

Claude Code、Codex、Cursor、Copilot 都吃这种指令。想在 Claude Code 里长期生效，把这句话写进 `CLAUDE.md`。

## 办法二 —— 放进本地 skills 目录

```console
$ git clone --depth 1 https://github.com/gh-chart/gh-chart.git
$ cp -r gh-chart/skills/gh-chart ~/.claude/skills/gh-chart
```

于是有了 `~/.claude/skills/gh-chart/SKILL.md`，Claude Code 自己会发现它。想按项目安装，就拷到仓库里的 `.claude/skills/`。

别的 Agent 用同样的目录结构、换个位置：`.skills/gh-chart/`、`.cursor/rules/`、`.github/copilot-instructions/`。内容不用改，位置不同而已。

## 办法三 —— 整个仓库都留着

想用 `git pull` 保持更新：

```console
$ git clone https://github.com/gh-chart/gh-chart.git ~/.config/gh-chart
```

然后让 Agent 读 `~/.config/gh-chart/skills/gh-chart/SKILL.md`。这个仓库本来就是为了以后放不止一个技能而设计的，所以技能目录故意多一层。

## 装上之后它做什么

Agent 被要求在画图之前做两件事：

1. **确认目标位置。** README、Issue、PR、Commit Message、CI 摘要、终端。位置决定什么能渲染。
2. **确认数据形状。** 逻辑、几个数字、一条序列、一个 Benchmark、一张架构图。

两个答案一出来，层就定了：文本图、Mermaid 代码块，还是一个 x-cmd draw URL。技能里带着支持矩阵、draw 实例和 CI 例子，Agent 不用记这些细节，更不用猜。

## 它会移交给谁

- **`mermaid-cookbook`** —— 当难点是图型或 Mermaid 语法。案例库：<https://x-cmd.com/mermaid/gallery>
- **`x-cmd draw`** —— 当答案是数据图、稠密架构图，或者任何要离开浏览器还活着的图。编辑器：<https://www.x-cmd.com/draw/explore>

## 怎么让它保持诚实

这个技能只有在「不编造 GitHub 的渲染行为」时才有价值。`references/routing-matrix.md` 里的支持矩阵是依据，它写的是实测结果，不是记忆。如果发现某个位置的行为和矩阵不一样，要改的是那个矩阵文件 —— 而且改的是一次实测，不是一个印象。

## 链接

- 技能仓库：<https://github.com/gh-chart/gh-chart>
- 站点：<https://gh-chart.github.io>
- Mermaid 案例库：<https://github.com/mermaid-cookbook/mermaid-cookbook>
- x-cmd draw：<https://github.com/x-cmd/draw>
