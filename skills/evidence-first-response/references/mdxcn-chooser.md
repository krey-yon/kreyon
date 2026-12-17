# mdxcn component chooser

Source: <https://www.mdxcn.dev/docs> and <https://www.mdxcn.dev/api/v1/components> (47 components, pulled 2026-12-15). Pick one component per answer need; copy its official frame from `figures.md` (plain Markdown), use a plugin block from `extra-visuals.md` for the 6 no-fence chart families, or use the live block for `mdx-timer` / `mdx-countdown`.

## Host flags

| Flag | Meaning |
| --- | --- |
| Fenced ASCII: yes | Official fenced ASCII exists in `figures.md`; safe in OpenCode replies. |
| Fenced ASCII: no | No official fenced ASCII; the 6 chart families use a plugin visual block (`mdx-flow`, `mdx-plot`, `mdx-activity`, `mdx-heatmap`, `mdx-calendar`, `mdx-frame`). Timer/countdown use live blocks. |
| Live block | Companion `mdxcn-live` TUI plugin renders `mdx-timer` / `mdx-countdown` fenced blocks as ticking text. |

## Answer & report

| Component (slug) | Pick when | Do not use for | OpenCode form | Docs |
| --- | --- | --- | --- | --- |
| `GraphStat` (`graph-stat`) | For two to four large numbers, with no sparkline. | One number with a trend is KPI. A live clock is Timer. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-stat) |
| `GraphKpi` (`graph-kpi`) | When one number is the headline and the rest is context. | Several numbers with no trend is Stat. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-kpi) |
| `GraphTable` (`graph-table`) | When the numbers belong in a spreadsheet. | Grouped sections are Sheet. Label/value rows are Spec. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-table) |
| `GraphSheet` (`graph-sheet`) | When a table needs section titles, like an API, an RFC, or a spec with groups. | A flat table is Table. Label/value rows are Spec. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-sheet) |
| `GraphSpec` (`graph-spec`) | For aligned label and value rows, like a spec sheet. | Large headline numbers are Stat. A table with headers is Table. Grouped sections are Sheet. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-spec) |
| `GraphMatrix` (`graph-matrix`) | When both axes are labels and the cells are exact numbers. | Intensities are Heatmap. Yes/no features are Compare. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-matrix) |
| `GraphSlope` (`graph-slope`) | For a before and after number on each row. | Two bar groups is Bars. A ranked list is Rank. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-slope) |
| `GraphDiff` (`graph-diff`) | For showing what was added, removed, or kept. | A list of numeric before and after is Slope. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-diff) |
| `GraphCheck` (`graph-check`) | For a punch list. Done is [x], the rest stay [ ]. | Dated steps are Timeline. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-check) |
| `GraphScore` (`graph-score`) | For a review, an eval, or a vendor pick scored out of five. | Actual versus a target is Bullet. A ranked list of numbers is Rank. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-score) |
| `GraphRank` (`graph-rank`) | For traffic, coverage, or anything you'd sort highest first. | Two histograms side by side is Bars. A table of numbers is Table. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-rank) |
| `GraphFunnel` (`graph-funnel`) | For steps that get narrower as people drop off. | A ranked list is Rank. A process diagram is Flow. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-funnel) |
| `GraphWaterfall` (`graph-waterfall`) | For a running total as floating bars. | Parts of a whole is Stack. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-waterfall) |
| `GraphStack` (`graph-stack`) | For parts of a whole on one track. | There is no pie chart. Use Waffle if you want a share of cells. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-stack) |
| `GraphSpark` (`graph-spark`) | For a handful of numbers when you don't need an axis. | If you need a y-scale, use Plot. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-spark) |
| `GraphPlot` (`graph-plot`) | When the series needs a y-scale. | A handful of points with no axis is Spark. | `mdx-plot` plugin block | [docs](https://mdxcn.dev/docs/graph-plot) |
| `GraphMeter` (`graph-meter`) | For one value between 0 and 1, shown as a fill. | Actual versus a target is Bullet. Parts of a whole is Stack. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-meter) |
| `GraphWaffle` (`graph-waffle`) | For a share shown as a grid of about a hundred cells. | Labeled parts of a whole is Stack. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-waffle) |
| `GraphCells` (`graph-cells`) | For a small grid of filled and empty cells. | A share of a hundred cells is Waffle. A year of days is Activity. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-cells) |
| `GraphBars` (`graph-bars`) | For a before and after, or any two small histograms. | A ranked list is Rank. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-bars) |
| `GraphCompare` (`graph-compare`) | For putting two options side by side. | Exact numbers on both axes are Matrix. Numeric ranks are Rank. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-compare) |
| `GraphBullet` (`graph-bullet`) | When a number has a goal sitting on the same track. | A single fill from 0 to 1 is Meter. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-bullet) |
| `GraphHeatmap` (`graph-heatmap`) | For a labeled grid of intensities. | Exact numbers on both axes are Matrix. A contribution calendar is Activity. | `mdx-heatmap` plugin block | [docs](https://mdxcn.dev/docs/graph-heatmap) |

## Time, plan & flow

| Component (slug) | Pick when | Do not use for | OpenCode form | Docs |
| --- | --- | --- | --- | --- |
| `GraphTimeline` (`graph-timeline`) | For steps in order, with one marked as current. | A punch list is Check. A schedule with start and end is Gantt. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-timeline) |
| `GraphGantt` (`graph-gantt`) | For work that overlaps on a shared calendar. | A dated log is Timeline. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-gantt) |
| `GraphBoard` (`graph-board`) | For a roadmap or a sprint: now, next, later, or todo, doing, done. | One list of done boxes is Check. Dated events are Timeline. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-board) |
| `GraphTree` (`graph-tree`) | For nested files or an org chart. | A timeline or a table. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-tree) |
| `GraphFlow` (`graph-flow`) | For a pipeline, a request path, or walking through a change. | A dated list is Timeline. A schedule with start and end is Gantt. | `mdx-flow` plugin block | [docs](https://mdxcn.dev/docs/graph-flow) |
| `GraphTimer` (`graph-timer`) | For uptime, last deploy, or a clock in the corner. | Time left until a date is Countdown. A static number is Stat. | Live block (`mdx-timer`) | [docs](https://mdxcn.dev/docs/graph-timer) |
| `GraphCountdown` (`graph-countdown`) | For a freeze, a launch, or a window that closes. | Elapsed time since a start is Timer. | Live block (`mdx-countdown`) | [docs](https://mdxcn.dev/docs/graph-countdown) |
| `GraphCalendar` (`graph-calendar`) | For one month with a few days marked. | A year of activity is Activity. | `mdx-calendar` plugin block | [docs](https://mdxcn.dev/docs/graph-calendar) |
| `GraphActivity` (`graph-activity`) | For daily counts over months, like a contribution grid. | One month of marks is Calendar. Up or down days is Uptime. | `mdx-activity` plugin block | [docs](https://mdxcn.dev/docs/graph-activity) |
| `GraphUptime` (`graph-uptime`) | For a status per day, or the blast radius of an outage. | A heatmap or an activity grid. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-uptime) |

## Prose & code

| Component (slug) | Pick when | Do not use for | OpenCode form | Docs |
| --- | --- | --- | --- | --- |
| `Callout` (`callout`) | For an aside the reader should not skip, like a caveat, a tip, or a breaking change. | A quote is Quote. A list of steps is Steps. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/callout) |
| `Quote` (`quote`) | For one sentence someone else said, with a name under it. | Your own caveat is Callout. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/quote) |
| `Steps` (`steps`) | For a procedure (install, migrate, release) with one step marked now. | Dated events are Timeline. A punch list with done boxes is Check. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/steps) |
| `Terminal` (`terminal`) | For a command and what it printed. | Source code is a fenced code block. A file tree is Tree. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/terminal) |
| `Changelog` (`changelog`) | For one release: what was added, changed, fixed, removed. | Bundle or headcount deltas with numbers are Diff. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/changelog) |
| `Annotate` (`annotate`) | For a code sample where three lines need explaining. | A shell session is Terminal. Code with nothing to explain is a plain fence. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/annotate) |
| `Decision` (`decision`) | For an ADR or a tradeoff: what you picked, what you didn't, and why. | Features across plans are Compare. Ratings are Score. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/decision) |
| `Chat` (`chat`) | For an agent session, a support thread, or an interview excerpt. | One line someone said is Quote. Commands and output are Terminal. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/chat) |
| `Env` (`env`) | For the variables a project needs, which are required, and what they do. | Label/value rows that are not variables are Spec. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/env) |
| `Endpoint` (`endpoint`) | For one API route: method, path, params, a response. | Many routes in one place are Sheet. A shell session is Terminal. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/endpoint) |
| `Keys` (`keys`) | For keyboard shortcuts, a cheat sheet, or a key combo in a tutorial. | Label/value rows are Spec. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/keys) |
| `Faq` (`faq`) | For questions people keep asking, with the answer under each. | A procedure is Steps. One caveat is Callout. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/faq) |
| `GraphInvoice` (`graph-invoice`) | For from, bill-to, line items, and totals. | A generic table is Table. | Fenced ASCII: yes | [docs](https://mdxcn.dev/docs/graph-invoice) |
| `Graph` (`graph-frame`) | When you're putting together a custom figure. | If the chart already exists, install that one instead. | `mdx-frame` plugin block | [docs](https://mdxcn.dev/docs/graph-frame) |

## Rules of thumb

- A handful of numbers, no axis → `GraphSpark`; a series with a y-scale → `GraphPlot` (no fence, use a Markdown value table in OpenCode).
- One fill from 0 to 1 → `GraphMeter`; actual vs target → `GraphBullet`; parts of a whole → `GraphStack` or `GraphWaffle` (never pie).
- Actual status per day → `GraphUptime`; daily counts over months → `GraphActivity` (no fence); one month with marks → `GraphCalendar` (no fence).
- Exact numbers on both axes → `GraphMatrix`; yes/no features → `GraphCompare`; shaded intensities → `GraphHeatmap` (no fence).
- Ratings out of 5 → `GraphScore`; short ranked list → `GraphRank` (not Bars); two histograms → `GraphBars`.
- Process / request path → `GraphFlow` has no fenced ASCII; in OpenCode use `GraphTimeline` for ordered steps or a `Step | What | Value | Evidence` table.
- One accent target per figure. At most 2 body visuals per reply. Rotate chart families across replies and map color roles per `chart-variety.md`; prose between figures is at most 1 short caption sentence.
- Never paste `<GraphX>` JSX, `::graph-*`, or `{{ … | graph_* }}` into an OpenCode reply. Those are for MDX/Comark/Knap hosts only. Do not draw SVG, Mermaid, Recharts, canvas, or homemade chart ASCII.
