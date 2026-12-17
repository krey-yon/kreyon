# Chart variety and color roles

Pick the visual from the data story and rotate families across replies. The
frame must still come from `figures.md`; never invent chart ASCII.

## Rotation rules

1. If the last 2 replies led with a table, lead the next reply with a frame
   that fits the data. If the last frame used the same family, switch to
   another fitting family instead of repeating the layout.
2. Never rotate into a chart that distorts the values. If no official frame
   fits inside 80 columns, lead with a table.
3. Keep 1 accent target per frame: 1 winner, 1 target, 1 now marker, or 1 max
   cell. Highlighting every row removes the accent.
4. At most 2 body visuals plus the evidence ledger. Do not repeat the same
   numbers in a table and a frame unless the frame adds shape.

## Data story → family → color treatment

| Data story | First choice | Backup | Color treatment |
| --- | --- | --- | --- |
| Rank / top-N | `GraphRank` | `GraphFunnel` if steps drop off | #1 gets the accent bar; later rows recede |
| Before → after across rows | `GraphSlope` | table of deltas | Largest move is the accent; losses use the warning role |
| Add / remove / keep | `GraphDiff` | `GraphWaterfall` for running totals | Added = accent, removed = warning, kept = info |
| One headline + trend | `GraphKpi` | `GraphSpark` | Value = accent, sparkline = info |
| 2–4 headline numbers | `GraphStat` | `GraphSpec` for label/value rows | Primary metric = accent, others = base |
| Parts of a whole | `GraphWaffle` | `GraphStack` | Part 1 info, part 2 success, part 3 warning; remainder muted |
| Actual vs goal | `GraphBullet` | `GraphMeter` for one fill | At/above target = success, below = warning |
| Rating out of 5 | `GraphScore` | compare table | ≥ 4 success, 3 info, < 3 warning |
| Daily health | `GraphUptime` | status table | Up success, slow info, down warning |
| Schedule / overlap | `GraphGantt` | `GraphTimeline` | Now accent, next info, later muted |
| Ordered steps | `GraphTimeline` | `GraphCheck` for punch list | Current step accent, later steps muted |
| Exact two-axis numbers | `GraphMatrix` | `GraphTable` | Max cell accent, zeros muted |
| Pipeline / flow | `mdx-flow` plugin block | step table or `GraphTimeline` | Current step in `[brackets]`; later steps plain |
| Single share 0–1 | `GraphMeter` | `GraphWaffle` | Accent fill, muted remainder |

## Color roles by host

| Role | Meaning | Plain Markdown / OpenCode frame | MDX / Comark prop | Live TUI plugin |
| --- | --- | --- | --- | --- |
| Accent | Winner, target, now, primary metric | Position + bold row concept + chart family | `palette="mono"`, `--graph-accent` | `theme.text.action.primary.base` |
| Info | Context, secondary series, reasoning/tool | Second row or secondary glyph | `palette="duo"` second series | `theme.text.feedback.info.base` |
| Success | Pass, met target, writing | `✓`, full bar, target met | `palette="multi"` series 2 | `theme.text.feedback.success.base` |
| Warning | Loss, risk, retry, below target | `-`, short bar, open item | `palette="multi"` series 3 | `theme.text.feedback.warning.base` |
| Muted | Baseline, later, remainder | Normal weight, omitted highlight | default muted text | `theme.text.muted` / `theme.text.faint` |

Palette rules for MDX and Comark hosts:

- 1 series → `palette="mono"`; 2 series → `palette="duo"`; 3 series → `palette="multi"`.
- Never add hex colors, extra hues, or gradients. Charts use the 3 accent
  variables only: `--graph-accent`, `--graph-accent-2`, `--graph-accent-3`.
- Plain Markdown cannot render hue inside a code fence. Encode roles with the
  chart family, row order, and glyphs; do not insert ANSI color codes or emoji.

## Official frame examples

### Rank — #1 gets the accent bar

```text
+------------------- [ ROUTES ] -------------------+
|                                                  |
| /docs     [====================]  12,400         |
| /install  [=======-------------]   4,100         |
| /plot     [=-------------------]     860         |
| /rank     [=-------------------]     420         |
|                                                  |
+--------------------------------------------------+
```

### Before → after — largest move is the story

```text
+------------------ [ TRAFFIC ] -------------------+
|                                                  |
|        2025       2026                           |
| docs  8,200  →  12,400                           |
| copy  5,100  →   4,100                           |
| ship    640  →     860                           |
|                                                  |
+--------------------------------------------------+
```

### Headline + trend — number first, shape second

```text
+------------------- [ READS ] --------------------+
|                                                  |
| 12,400                                           |
| this week  +18%                                  |
| ▃▄▄▄▅▅▆▅▇▆▇█                                     |
|                                                  |
+--------------------------------------------------+
```

### Parts of a whole — 73 of 100 cells

```text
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

### Actual vs target — target marker decides pass/fail

```text
+------------------- [ BUDGET ] -------------------+
|                                                  |
| Design  [===================|]  42 / 40          |
| Motion  [===============----|]  18 / 24          |
| Docs    [===============----|]   9 / 12          |
|                                                  |
+--------------------------------------------------+
```

### Schedule — accent marks now

```text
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
