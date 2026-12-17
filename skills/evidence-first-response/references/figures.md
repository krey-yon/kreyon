# Official mdxcn fenced ASCII figures

Source: <https://www.mdxcn.dev/llms.txt> `## MDX` (pulled 2026-12-15). These are the official plain-Markdown forms. Copy the nearest fence, keep the outer code fence, swap labels, and rebalance the dash runs so the right `|` of every row lines up. Do not paste JSX (`<GraphFlow>`), Comark (`::graph-*`), or SVG into OpenCode replies.

Available (39): `callout`, `quote`, `steps`, `terminal`, `changelog`, `annotate`, `decision`, `chat`, `env`, `endpoint`, `keys`, `faq`, `graph-timeline`, `graph-tree`, `graph-gantt`, `graph-board`, `graph-stat`, `graph-spec`, `graph-check`, `graph-diff`, `graph-kpi`, `graph-table`, `graph-sheet`, `graph-compare`, `graph-matrix`, `graph-invoice`, `graph-rank`, `graph-funnel`, `graph-slope`, `graph-bullet`, `graph-score`, `graph-waterfall`, `graph-stack`, `graph-spark`, `graph-meter`, `graph-waffle`, `graph-cells`, `graph-bars`, `graph-uptime`.

No fenced ASCII (8): `graph-flow`, `graph-plot`, `graph-activity`, `graph-heatmap`, `graph-calendar`, `graph-timer`, `graph-countdown`, `graph-frame`. Use a Markdown table, `GraphTimeline`/`GraphGantt`, or the live `mdx-timer` / `mdx-countdown` block instead.

Rules: one accent concept per figure (`**bold**` = row to read, `*italic*` = next/rejected); numeric columns right-aligned; partial or unused rows removed, never faded; at most 2 figures per reply; never repeat the same data in a table and a frame unless the frame adds shape.

---

## Callout (`callout`)

Docs: <https://mdxcn.dev/docs/callout>

```
+----------------------- [ WARNING ] -----------------------+
|                                                           |
| !  The CLI copies files into `registry/default`. Edit the |
|    source — there is nothing to update later.             |
|                                                           |
+-----------------------------------------------------------+
```

## Quote (`quote`)

Docs: <https://mdxcn.dev/docs/quote>

```
+----------------------------------------------------------+
|                                                          |
| “  A thousand barely audible voices all singing in tune. |
|                                                          |
| —  Paul Graham  Taste for Makers                         |
|                                                          |
+----------------------------------------------------------+
```

## Steps (`steps`)

Docs: <https://mdxcn.dev/docs/steps>

```
+------------------ [ INSTALL ] -------------------+
|                                                  |
| 1  Copy the source                               |
|    Run the shadcn CLI.                           |
| │                                                |
| 2  Register it                                   |
|    Add it to the components map.                 |
| │                                                |
| 3  Write                                         |
|    Use it between paragraphs.                    |
|                                                  |
+--------------------------------------------------+
```

## Terminal (`terminal`)

Docs: <https://mdxcn.dev/docs/terminal>

```
+------------------- [ SHELL ] --------------------+
|                                                  |
| $ pnpm dlx shadcn@latest add @mdxcn/all          |
| ✓ 51 files written                               |
|                                                  |
+--------------------------------------------------+
```

## Changelog (`changelog`)

Docs: <https://mdxcn.dev/docs/changelog>

```
+----------------------- [ 1.3.0 ] ------------------------+
|                                                          |
| 1.3.0  Oct 02                                            |
|                                                          |
| +  added    Board, Score, Chat, Env, Endpoint, Keys, FAQ |
| ~  changed  Every graph reads Markdown children          |
| *  fixed    Overridden tags in mdx-components            |
|                                                          |
+----------------------------------------------------------+
```

## Annotate (`annotate`)

Docs: <https://mdxcn.dev/docs/annotate>

```
+------------------ [ RETRY.PY ] ------------------+
|                                                  |
| [1]  def fetch(url, times=3):                    |
|          for attempt in range(times):            |
|              try:                                |
|                  return get(url)                 |
| [2]          except TimeoutError:                |
|                  sleep(2 ** attempt)             |
|                                                  |
| [1]  Three tries.                                |
| [2]  Only timeouts retry.                        |
|                                                  |
+--------------------------------------------------+
```

## Decision (`decision`)

Docs: <https://mdxcn.dev/docs/decision>

```
+------------------ [ DATABASE ] ------------------+
|                                                  |
| accepted  Mar 12                                 |
|                                                  |
| ●  Postgres  we already run it                   |
| ×  Mongo     no joins we trust                   |
| ○  SQLite    fine until the second writer        |
|                                                  |
| Revisit if writes pass 2k a second.              |
|                                                  |
+--------------------------------------------------+
```

## Chat (`chat`)

Docs: <https://mdxcn.dev/docs/chat>

```
+------------------ [ SESSION ] -------------------+
|                                                  |
| >  you    which graph shows a rollback?          |
|                                                  |
|    agent  Timeline. Bold the rollback row.       |
|                                                  |
| >  you    and on GitHub?                         |
|                                                  |
|    agent  Paste the fenced ASCII.                |
|                                                  |
+--------------------------------------------------+
```

## Env (`env`)

Docs: <https://mdxcn.dev/docs/env>

```
+-------------------- [ .ENV ] --------------------+
|                                                  |
| *  DATABASE_URL  postgres://localhost:5432/app   |
|    Postgres connection string.                   |
|                                                  |
|    ANALYTICS_ID  —                               |
|    Leave empty to turn analytics off             |
|                                                  |
| * required                                       |
|                                                  |
+--------------------------------------------------+
```

## Endpoint (`endpoint`)

Docs: <https://mdxcn.dev/docs/endpoint>

```
+------------------ [ ENDPOINT ] ------------------+
|                                                  |
| GET  /api/v1/components/:slug                    |
| One component from the catalog.                  |
|                                                  |
| *  slug  string  Registry slug                   |
|                                                  |
+--------------------------------------------------+
```

## Keys (`keys`)

Docs: <https://mdxcn.dev/docs/keys>

```
+----------------- [ SHORTCUTS ] ------------------+
|                                                  |
| [⌘][K]            search the docs                |
| [Ctrl][Shift][P]  command palette                |
| [g] then [d]      go to docs                     |
|                                                  |
+--------------------------------------------------+
```

## Faq (`faq`)

Docs: <https://mdxcn.dev/docs/faq>

```
+-------------------- [ FAQ ] ---------------------+
|                                                  |
| ?  Is this an npm package?                       |
|    No. The CLI copies the source.                |
|                                                  |
| ?  Does it need MDX?                             |
|    No. Comark reads blocks from plain .md.       |
|                                                  |
+--------------------------------------------------+
```

## GraphTimeline (`graph-timeline`)

Docs: <https://mdxcn.dev/docs/graph-timeline>

```
+------------------ [ SHIPPED ] -------------------+
|                                                  |
| ●  Mar 12  CLI copies the files                  |
| │                                                |
| ●  Mar 18  Docs, live previews                   |
| │                                                |
| ○  Apr 02  Registry listed                       |
|                                                  |
+--------------------------------------------------+
```

## GraphTree (`graph-tree`)

Docs: <https://mdxcn.dev/docs/graph-tree>

```
+------------------ [ REGISTRY ] ------------------+
|                                                  |
| registry/default                                 |
| ├─ graph-frame                                   |
| │  ├─ graph-frame.tsx  ui                        |
| │  └─ graph-motion.ts  lib                       |
| └─ graph-tree                                    |
|    └─ graph-tree.tsx   ui                        |
|                                                  |
+--------------------------------------------------+
```

## GraphGantt (`graph-gantt`)

Docs: <https://mdxcn.dev/docs/graph-gantt>

```
+------------------- [ LAUNCH ] -------------------+
|                                                  |
|                      ▾                           |
| design  ████████----------------                 |
| build   -----███████░░░░░░------                 |
| docs    -------------██░░░░░░░--                 |
| ship    --------------------░░░░                 |
|         q1     q2      q3     q4                 |
|                                                  |
+--------------------------------------------------+
```

## GraphBoard (`graph-board`)

Docs: <https://mdxcn.dev/docs/graph-board>

```
+------------------- [ ROADMAP ] --------------------+
|                                                    |
| Now  2               | Next  2      | Later  1     |
| -------------------- | ------------ | ------------ |
| ● Children for every | - Board      | - Figma kit  |
|   graph              | - Score      |              |
| - Comark parity      |              |              |
|                                                    |
+----------------------------------------------------+
```

## GraphStat (`graph-stat`)

Docs: <https://mdxcn.dev/docs/graph-stat>

```
+----------------- [ THIS WEEK ] ------------------+
|                                                  |
| 12,400   4,100    860                            |
| docs     copies   shipped                        |
|                                                  |
+--------------------------------------------------+
```

## GraphSpec (`graph-spec`)

Docs: <https://mdxcn.dev/docs/graph-spec>

```
+-------------------- [ TYPE ] --------------------+
|                                                  |
| Family    Geist Mono                             |
| Size      14 / 21                                |
| Tracking  +0.02em                                |
| Figures   tabular                                |
| Accent    --graph-accent                         |
| Duo       --graph-accent-2                       |
| Tri       --graph-accent-3                       |
|                                                  |
+--------------------------------------------------+
```

## GraphCheck (`graph-check`)

Docs: <https://mdxcn.dev/docs/graph-check>

```
+------------------- [ LAUNCH ] -------------------+
|                                                  |
| [x]  freeze tokens                               |
| [x]  ship registry json                          |
| [ ]  write the postmortem  still open            |
|                                                  |
+--------------------------------------------------+
```

## GraphDiff (`graph-diff`)

Docs: <https://mdxcn.dev/docs/graph-diff>

```
+------------------- [ BUNDLE ] -------------------+
|                                                  |
|   vendor       84 kb                             |
| + app          31 kb                             |
| - sourcemaps   12 kb                             |
| --------------------                             |
|   shipped     103 kb                             |
|                                                  |
+--------------------------------------------------+
```

## GraphKpi (`graph-kpi`)

Docs: <https://mdxcn.dev/docs/graph-kpi>

```
+------------------- [ READS ] --------------------+
|                                                  |
| 12,400                                           |
| this week  +18%                                  |
| ▃▄▄▄▅▅▆▅▇▆▇█                                     |
|                                                  |
+--------------------------------------------------+
```

## GraphTable (`graph-table`)

Docs: <https://mdxcn.dev/docs/graph-table>

```
+----------- [ WHAT THE RESEARCH COST ] ------------+
|                                                   |
| Agent               |  Tokens | Tool calls | Time |
| --------------------+---------+------------+----- |
| Inks and paper      | 115,207 |        120 |  16m |
| Overprint and drift | 135,218 |        164 |  16m |
| Naming the patterns | 186,716 |        112 |  18m |
| --------------------+---------+------------+----- |
| Total               | 437,141 |        396 | ~50m |
|                                                   |
+---------------------------------------------------+
```

## GraphSheet (`graph-sheet`)

Docs: <https://mdxcn.dev/docs/graph-sheet>

```
+-------------------- [ RFC ] ---------------------+
|                                                  |
| Item             | Owner | Status                |
| -----------------+-------+-------                |
| Scope                                            |
| CLI copies files | priya | done                  |
| Docs previews    | jon   | now                   |
| -----------------+-------+-------                |
| Out of scope                                     |
| npm package      | —     | later                 |
| Figma kit        | —     | later                 |
|                                                  |
+--------------------------------------------------+
```

## GraphCompare (`graph-compare`)

Docs: <https://mdxcn.dev/docs/graph-compare>

```
+------------------- [ PLANS ] --------------------+
|                                                  |
|                | Solo | Studio                   |
| ---------------+------+-------                   |
| Registry       |    ✓ |      ✓                   |
| Accent picker  |    ✓ |      ✓                   |
| Private source |    – |      ✓                   |
| Price          |   $0 |    $24                   |
|                                                  |
+--------------------------------------------------+
```

## GraphMatrix (`graph-matrix`)

Docs: <https://mdxcn.dev/docs/graph-matrix>

```
+------------------- [ DETECT ] -------------------+
|                                                  |
|     | Pos | Neg                                  |
| ----+-----+----                                  |
| Pos |  41 |   3                                  |
| Neg |   2 |  54                                  |
|                                                  |
+--------------------------------------------------+
```

## GraphInvoice (`graph-invoice`)

Docs: <https://mdxcn.dev/docs/graph-invoice>

```
+---------------- [ INVOICE 0041 ] ----------------+
|                                                  |
| FROM                    BILL TO                  |
| mdxcn                   Acme Studio              |
| kshv.me                 14 Market Street         |
| GSTIN 29AXXXXX1234Z5    San Francisco, CA        |
|                                                  |
| No.   Issued        Due                          |
| 0041  Mar 12, 2026  Apr 11, 2026                 |
|                                                  |
| Description   | Qty |  Rate | Amount             |
| --------------+-----+-------+-------             |
| Design system |   1 | 4,200 |  4,200             |
| Motion pass   |   1 | 1,800 |  1,800             |
| Docs rewrite  |  8h |   180 |  1,440             |
| --------------+-----+-------+-------             |
|                    Subtotal    7,440             |
|                    Tax             0             |
|                    Amount due  7,440             |
|                                                  |
| Net 30. Wire to the account on file.             |
|                                                  |
+--------------------------------------------------+
```

## GraphRank (`graph-rank`)

Docs: <https://mdxcn.dev/docs/graph-rank>

```
+------------------- [ ROUTES ] -------------------+
|                                                  |
| /docs     [====================]  12,400         |
| /install  [=======-------------]   4,100         |
| /plot     [=-------------------]     860         |
| /rank     [=-------------------]     420         |
|                                                  |
+--------------------------------------------------+
```

## GraphFunnel (`graph-funnel`)

Docs: <https://mdxcn.dev/docs/graph-funnel>

```
+------------------ [ INSTALL ] -------------------+
|                                                  |
| docs  ████████████████████  12,400               |
| copy  ███████-------------   4,100   33%         |
| ship  █-------------------     860    7%         |
|                                                  |
+--------------------------------------------------+
```

## GraphSlope (`graph-slope`)

Docs: <https://mdxcn.dev/docs/graph-slope>

```
+------------------ [ TRAFFIC ] -------------------+
|                                                  |
|        2025       2026                           |
| docs  8,200  →  12,400                           |
| copy  5,100  →   4,100                           |
| ship    640  →     860                           |
|                                                  |
+--------------------------------------------------+
```

## GraphBullet (`graph-bullet`)

Docs: <https://mdxcn.dev/docs/graph-bullet>

```
+------------------- [ BUDGET ] -------------------+
|                                                  |
| Design  [===================|]  42 / 40          |
| Motion  [===============----|]  18 / 24          |
| Docs    [===============----|]   9 / 12          |
|                                                  |
+--------------------------------------------------+
```

## GraphScore (`graph-score`)

Docs: <https://mdxcn.dev/docs/graph-score>

```
+------------------- [ REVIEW ] -------------------+
|                                                  |
| Performance    ●●●●○  4/5                        |
| Accessibility  ●●●●●  5/5                        |
| Docs           ●●◐○○  2.5/5                      |
|                                                  |
+--------------------------------------------------+
```

## GraphWaterfall (`graph-waterfall`)

Docs: <https://mdxcn.dev/docs/graph-waterfall>

```
+------------------- [ MARGIN ] -------------------+
|                                                  |
| Revenue  ████████████████████████  48            |
| Refunds  ---------------------███  −6            |
| Hosting  -------------------██---  −4            |
| -------------------------------------            |
| Profit   ███████████████████-----  38            |
|                                                  |
+--------------------------------------------------+
```

## GraphStack (`graph-stack`)

Docs: <https://mdxcn.dev/docs/graph-stack>

```
+------------------- [ BUNDLE ] -------------------+
|                                                  |
| marketing  ████████████▓▓▓▓▓▒▒▒▒▒▒▒              |
| docs       ███████▓▓▓▓▒▒▒▒▒▒▒▒▒▒▒▒▒              |
|                                                  |
| █ js  ▓ css  ▒ images                            |
|                                                  |
+--------------------------------------------------+
```

## GraphSpark (`graph-spark`)

Docs: <https://mdxcn.dev/docs/graph-spark>

```
+------------------ [ LATENCY ] -------------------+
|                                                  |
| ▂▃▄▃▅▅▇▆▇▅█▇                                     |
| last point is the accent                         |
|                                                  |
+--------------------------------------------------+
```

## GraphMeter (`graph-meter`)

Docs: <https://mdxcn.dev/docs/graph-meter>

```
+------------------ [ SHIPPED ] -------------------+
|                                                  |
| [=========-----]  67%                            |
| characters, not a progress bar                   |
|                                                  |
+--------------------------------------------------+
```

## GraphWaffle (`graph-waffle`)

Docs: <https://mdxcn.dev/docs/graph-waffle>

```
+------------------ [ COVERAGE ] ------------------+
|                                                  |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ █ █ █ █ █ █ █                              |
| █ █ █ ░ ░ ░ ░ ░ ░ ░                              |
| ░ ░ ░ ░ ░ ░ ░ ░ ░ ░                              |
| ░ ░ ░ ░ ░ ░ ░ ░ ░ ░                              |
| 73%                                              |
| 73 of 100 tests green                            |
|                                                  |
+--------------------------------------------------+
```

## GraphCells (`graph-cells`)

Docs: <https://mdxcn.dev/docs/graph-cells>

```
+------------- [ TWO WAYS TO LEARN ] --------------+
|                                                  |
| █ · █ · ·   █ █ █ █ █                            |
| · █ · █ ·   █ █ █ █ █                            |
| █ · · · █   █ █ █ █ █                            |
| fragments   a system                             |
|                                                  |
+--------------------------------------------------+
```

## GraphBars (`graph-bars`)

Docs: <https://mdxcn.dev/docs/graph-bars>

```
+----------------- [ THROUGHPUT ] -----------------+
|                                                  |
| █ █ █ █ █             █                          |
| █ █ █ █ █         █   █                          |
|                   █   █                          |
|                   █ █ █                          |
|                 █ █ █ █ █                        |
|                 █ █ █ █ █                        |
|                 █ █ █ █ █                        |
|            -->  █ █ █ █ █                        |
| before          after                            |
|                                                  |
+--------------------------------------------------+
```

## GraphUptime (`graph-uptime`)

Docs: <https://mdxcn.dev/docs/graph-uptime>

```
+-------------------- [ API ] ---------------------+
|                                                  |
| ██████████████████▒███████████                   |
| ███████████··█████████████████                   |
| ▒█████████████████████████████                   |
| 96%  Jun 1  Aug 29                               |
| █ up  ▒ slow  · down                             |
|                                                  |
+--------------------------------------------------+
```

