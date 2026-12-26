---
title: 在 GitHub Actions 里生成图表
desc: 可以直接粘贴的 YAML —— 任务摘要里的图、PR 评论里的图，以及摘要画不了图时的文本图。
group: guides
order: 6
---

三种写法，都能直接复制粘贴。按读者会看哪里来选。

## 任务摘要能做什么、不能做什么

`$GITHUB_STEP_SUMMARY` 是一份 Markdown 文件。它接受 HTML、表格、链接、围栏代码块，以及**来自绝对 URL** 的图片。

它**不接受** `mermaid` 代码块 —— 摘要里没有 Mermaid 渲染器。相对路径像 `![chart](./chart.svg)` 也解析不了，因为摘要不是从你的仓库里提供的。

所以任务摘要里放图，只有三条路：

| 做法 | 怎么做 | 代价 |
|---|---|---|
| **文本图** | 追加一段围栏代码块，里面是字符 | 只有等宽字体，但永远能用，也不用上传。 |
| **托管图片** | 追加 `![alt](https://www.x-cmd.com/draw?type=…)` | URL 公开，数据冻结在渲染那一刻。 |
| **提交进仓库的 SVG** | 渲染 SVG，提交或上传，再链 raw URL | 工作量最大、控制力最强，也是私密数据唯一的路。 |

## 实例 A —— 摘要里的文本图

永远能用，什么都不需要，数字跟着图走。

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

## 实例 B —— 真正的图，走托管

把数据渲染成 draw URL，让摘要显示那张图。没有上传，URL 里带着数据。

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
            console.log("https://www.x-cmd.com/draw?type=table&cols=crate&rows=" + encodeURIComponent(rows));
          ' "$stats")
          {
            echo "### Code size by crate"
            echo
            echo "![Code size by crate]($url)"
          } >> "$GITHUB_STEP_SUMMARY"
```

## 实例 C —— 图作为仓库里的产物

私密数据，或者你希望 SVG 进版本历史。CLI 写文件，摘要链 raw URL。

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

## PR 评论里的图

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

## 让 CI 里的图保持诚实的四条规则

- **图里的数字就是你测出来的数字。** Benchmark 没跑成，就没有图。
- **一张图只回答一个问题。** 把秒和兆字节放在同一根坐标轴上，等于什么都没说。
- **重新生成，不要复用。** 提交进仓库的 SVG 是带日期的快照，每次运行都重新提交，它才是真的。
- **不要把密钥写进托管 URL。** 那个 URL 是公开的。用本地渲染 + 提交文件。

## 接着看

这些例子在技能里是可以直接复制的文件：

- <https://github.com/gh-chart/gh-chart/tree/main/skills/gh-chart/examples>
