# Plugin visual blocks for the 6 no-fence mdxcn components

`mdxcn-live` renders 6 additional fenced languages as framed plain-text visuals.
They cover the mdxcn components that have no official fenced ASCII: `GraphFlow`,
`GraphPlot`, `GraphActivity`, `GraphHeatmap`, `GraphCalendar`, `GraphFrame`.
Use 1 block per visual, at top level, with plain `key: value` lines. The same
evidence and 2-body-visual limits apply. If the client does not render them,
fall back to a GFM table.

## `mdx-flow` — GraphFlow

Process along dashed arrows. `**step**` marks the current step; repeat `path:`
for each route.

````markdown
```mdx-flow
title: REQUEST PATH
path: client → **gateway** → api → db
path: *retry* → queue
```
````

Rules: `→` or `->` separates steps; `**step**` becomes `[step]` (current);
`*step*` drops the italic markers; `[brackets] = current step` legend appears
only when a current step is marked.

## `mdx-plot` — GraphPlot

Line/area chart from columns of block characters. Use when the series needs a
y-scale; use `GraphSpark` for a handful of numbers with no axis.

````markdown
```mdx-plot
title: P95 LATENCY
labels: Jan, Dec
height: 5
data: 2 3 3 5 4 7 6 8 5 9 7 6
```
````

Rules: `data` is 1 value per column; `height` defaults to 5, range 2–12;
`labels` takes first and last x labels; the last column uses `▓` as the accent
point, other filled columns use `█`; y-axis shows `max` and `min`.

## `mdx-activity` — GraphActivity

Contribution grid for daily counts. Use when daily counts span weeks or months;
use `GraphCalendar` for 1 month with a few marks.

````markdown
```mdx-activity
title: SHIPPED
weekStartsOn: 1
start: 2026-06-01
counts: 3 7 0 12 4 0 0 2 5 1 0 9 3 0 0 4 8 2 1 0 0 6 3 0 7 2 0 0
```
````

Rules: counts fill day by day from `start`; `weekStartsOn` is `0` Sunday
(default) or `1` Monday; 7 weekday rows; shade glyphs `· 0`, `░ low`, `▒`,
`▓`, `█ max`; legend lists numeric thresholds.

## `mdx-heatmap` — GraphHeatmap

Labeled grid shaded by intensity. Use for intensities; use `GraphMatrix` for
exact numbers on both axes.

````markdown
```mdx-heatmap
title: DEPLOYS
columns: 0 4 8 12 16 20
Mon: 0 1 4 8 6 1
Tue: 0 0 5 9 4 2
Wed: 1 0 6 12 5 1
Thu: 0 2 4 7 8 3
Fri: 0 1 3 5 2 0
Sat: 0 0 1 0 0 0
Sun: 0 0 0 1 0 0
```
````

Rules: `columns` gives headers; every other `Label: values` line is a row;
same 5-level shading as `mdx-activity`; `max` in the legend is the largest cell.

## `mdx-calendar` — GraphCalendar

One month as a 7-column grid with marked days. Use for a launch week or ship
month; use `GraphActivity` for months of daily counts.

````markdown
```mdx-calendar
title: SHIP WEEK
month: 2026-12
weekStartsOn: 1
today: 16
marks: 12: launch, 18: review, 24: freeze
```
````

Rules: `month` is `YYYY-MM`; `weekStartsOn` is `1` Monday (default) or `0`
Sunday; `today` wraps its day as `[16]`; marks print `day*` and list labels
under the grid; marks without a label print `day*`.

## `mdx-frame` — GraphFrame

Generic dashed wrapper for a custom figure. Not a chart; use only when no
specific graph family fits. `---` or `rule` draws a horizontal rule.

````markdown
```mdx-frame
title: RELEASE GATE
row: checks passed    18 / 18
row: blockers         0
---
row: ready to ship
```
````
