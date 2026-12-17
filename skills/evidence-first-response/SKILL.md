---
name: evidence-first-response
description: >-
  Default formatter for substantive OpenCode replies, explanations, research, comparisons,
  plans, status updates and code reports. Lead with the answer in a symbol-rich table
  or varied mdxcn chart, use symbol pointers (◆ ▸ ✓ ⚠ ✗ →) for all point lists, rotate
  chart types and color roles, quantify claims, and link them to a compact evidence
  ledger. Rely on the built-in live agent HUD for running state and use live timers
  only in supported clients. Skip one-word acknowledgements and pure creative writing.
---

# Evidence-First Response

Make the first visual answer the question on its own. Put the decision, result,
or blocker first. Give the reader enough evidence to check it.

## Response order

1. **Answer.** Start with a GFM table or a bundled mdxcn frame chosen from the
   chart rotation below. Vary the chart family across replies instead of
   defaulting to a table every time. No greeting, heading, or setup text.
2. **Detail if needed.** Allow 1 more visual for a distinct comparison, trend,
   or next step, then up to 5 symbol-pointer lines (`◆` main, `▸` sub,
   `✓ ⚠ ✗ →` status/next); every pointer carries a number and `[E#]`. Use at most
   2 short prose sentences across the reply. Omit repeated conclusions. Expand
   only when requested.
3. **Evidence.** End with 1 ledger, outside the 2-visual limit. For a short
   update, 1 answer row and 1 source row can suffice.

Apply these rules to the report. Preserve requested deliverables such as
code, patches, and documents in their native format. If the user requires
exact output such as JSON only, return that alone. Keep evidence tags out of
executable content.

## Choose the first visual

| Question | Lead with | Frame option |
| --- | --- | --- |
| Finding, audit, explanation | Answer, measurement or constraint, evidence | GraphTable, GraphSpec |
| Which option? | Recommendation, deciding criterion, comparable values | GraphCompare |
| What changed? | User-visible effect, before, after, verification | GraphDiff, GraphSlope |
| Progress or plan | Completed count, blocker, next action or ordered steps | GraphCheck, GraphTimeline, GraphGantt |
| Rank, trend, headline | Sorted values, time window, units | GraphRank, GraphKpi, GraphStat |
| Flow / request path | `mdx-flow` block if plugin renders, else step table | GraphFlow |
| Series with y-scale | `mdx-plot` block if plugin renders, else value table | GraphPlot |
| Daily counts over months | `mdx-activity` block if plugin renders, else value table | GraphActivity |
| Labeled intensity grid | `mdx-heatmap` block if plugin renders, else GraphMatrix | GraphHeatmap |
| One month with marks | `mdx-calendar` block if plugin renders, else date table | GraphCalendar |
| Elapsed, age, clock, deadline | Live block if supported, otherwise dated snapshot | GraphStat, GraphSpec |

Use at most 5 columns per table. Keep the first column left-aligned, numeric
columns right-aligned, and shared units in headers. Escape literal pipes as
`\|` even inside inline code. Leave a blank line between tables.

## Symbol pointers, glyph tables, and color

Full palette and examples: [symbols](references/symbols.md).

- **Point lists always use symbols.** Use `◆` for a main point, `▸` for a
  sub-point, `✓` pass, `⚠` risk/partial, `✗` fail, `→` next step, `▲/▼` change.
  Never use bare `-` or `*` bullets, or `1.` numbering unless order matters.
  Each pointer: `▸ **Label** — value + unit [E#].`
- **Tables carry symbols next to numbers.** Status cells use
  `🟢 ✓ 31/31`, `🟡 ⚠ 2 pending`, `🔴 ✗ 1 failed`; trends use `▲ +18.4%`,
  `▼ −4.0%`, `→ 0.0%`; progress uses `[██████░░░░] 62%`; ratings use
  `●●●●○ 4/5`; levels use `█ ▓ ▒ ░ ·`. A symbol never replaces the number.
- **Color roles.** 🟣 primary/accent, 🟢 success, 🟡 warning, 🔴 danger/blocker,
  🔵 info/context, ⚪ baseline/muted. Use at most 1 colored dot per table row;
  status dot + glyph + number. For MDX/Comark hosts still use only
  `palette="mono" | "duo" | "multi"`; for live HUD components use theme tokens.
- **Fixed-width frames stay monochrome.** Use glyphs (`█ ▓ ▒ ░ ● ○ ✓ ✗ → ▲ ▼`)
  inside code fences; emoji dots go only in Markdown tables and pointer lines,
  where they cannot break border alignment.
- **Color is redundant.** A reader with monochrome output must still get the
  meaning from the glyph, label, and number.

## Rotate charts and color roles

Pick the chart family from the data story, not habit. See
[chart variety](references/chart-variety.md) for palette rules and frame
examples; official frames come from [figures](references/figures.md), and the
6 plugin blocks come from [extra visuals](references/extra-visuals.md).

| Data story | Chart family | Accent target | Color role split |
| --- | --- | --- | --- |
| Rank / top-N | GraphRank | #1 row | accent on #1; info on #2; muted on the rest |
| Before → after | GraphSlope | largest move | accent gain; warning loss; muted unchanged |
| What changed | GraphDiff | net result | accent added; warning removed; info kept |
| Headline + trend | GraphKpi | the number | accent value; info sparkline |
| 2–4 metrics | GraphStat | primary metric | accent primary; base others |
| Parts of a whole | GraphWaffle, GraphStack | largest part | info, success, warning for parts 1–3; muted remainder |
| Goal vs actual | GraphBullet | gap to target | success at/above target; warning below |
| Rating / eval | GraphScore | deciding row | success ≥ 4/5; info 3; warning < 3 |
| Daily status | GraphUptime | uptime % | success up; info slow; warning down |
| Schedule / overlap | GraphGantt | now marker | accent now; info next; muted later |
| Ordered steps | GraphTimeline | current step | accent current; muted other steps |
| Exact two-axis numbers | GraphMatrix | max cell | accent max; muted zeros |
| Flow / request path | Plugin block `mdx-flow` | current hop | `[current]` bracket; next steps muted |
| Series with y-scale | Plugin block `mdx-plot` | last point `▓` | filled columns `█`; baseline muted |
| Daily counts | Plugin block `mdx-activity` | max day `█` | `· ░ ▒ ▓ █` intensity scale |
| Intensity grid | Plugin block `mdx-heatmap` | max cell `█` | `· ░ ▒ ▓ █`; zero muted |
| One month with marks | Plugin block `mdx-calendar` | marked days `day*` | marks accent; today `[day]` |
| Custom wrapper | Plugin block `mdx-frame` | 1 key row | fallback only when no chart family fits |

- **Rotate.** If the last 2 replies led with a table, lead with a frame; if the
  last frame used the same family, switch to another family that fits. Never
  force a chart that distorts the data.
- **Plain Markdown / OpenCode TUI.** Inside code fences ASCII has no hue; encode
  roles through chart family, row position, glyph and ordering, and keep 1 accent
  concept per frame (1 emphasized row, 1 target, 1 now marker). Do not inject ANSI
  color codes. Colored dots (🟢 🟡 🔴 🔵 🟣 ⚪) are allowed only in Markdown tables
  and symbol-pointer lines, never inside fixed-width frames.
- **MDX / Comark hosts.** Pass `palette="mono"` for 1 series, `"duo"` for 2
  series, `"multi"` for 3 series; never add hex colors. Color roles: accent =
  primary/winner, success = pass/target met, warning = risk/retry/below target,
  info = supporting context, muted = baseline/later.
- **Live components.** Use theme tokens (accent, success, info, warning,
  muted, categorical agent dots); never hardcode hex values.
- **Limit.** At most 2 series colors in a plain fence; never add a third hue.
  A table still wins when a frame would exceed 80 columns or hide precision.

## Ground each claim

- End each factual row or sentence with its source IDs, e.g. `[E1]` or
  `[E1,E2]`. A final Evidence column covers the whole row. Split rows if the
  mapping is ambiguous. Cite inputs for recommendations and name the criterion.
- Give each claim row a meaningful number, version, range, or explicit gap.
  For explanations, count actual cases or conditions. For plans, distinguish
  proposed steps from observed results. Never use a row number as evidence.
- Distinguish observed, reported, derived, estimated, and unverified values.
  Use `untested` for checks never run. Report failures and skipped tests
  separately. Exit code 0 alone gives no test count.
- For missing data write `unknown (need: specific input)` and cite `[G1]`.
  For conflicting measurements, show both values and IDs, mark `contradicts`,
  and identify the scope, date, or test that would resolve it. Never fill a
  gap with zero, a guessed probability, or an invented source. Never invent readings,
  dates, locators, or test results.

## Build the ledger

Use the shortest schema that preserves traceability. Add Value and Seen
columns when separate readings or dates matter. Omit unused rows.

```markdown
| Finding | Value | Evidence |
| --- | ---: | --- |
| <result> | <quantity and unit> | [E1] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | <what was observed> | <specific locator> |
```

- **E** — Give a file with line numbers, exact command and outcome, issue ID,
  user brief section, or direct source link with access date and publication
  date if shown. Keep required links beside the claim. Redact secrets.
- **Derived E** — Give the formula and input IDs. Calculate from unrounded
  inputs. Label estimates `est.` and state the method and assumptions.
- **G** — Name the missing datum and exact next probe. Cite gaps like sources.
- **Research** — Record query count, date window, sources searched, unique
  sources screened, included and excluded, and exclusion criteria. Distinguish
  direct reads from searches. Report unavailable counts as gaps.
- Define each cited ID once. Reuse IDs for shared observations. Ledger rows
  need no self-citations. See [worked examples](references/examples.md).

## Quantify without filler

| Replace | Use |
| --- | --- |
| many, some, several, various, a lot, lots of, a range of, etc. | Count and names or scope |
| most, majority, often, usually, generally, typically | Count out of total and percentage |
| fast, slow, quick, large, small, huge, tiny | Measurement, unit and threshold or baseline |
| improved, better, worse, significant, significantly | Before → after, signed change, window and baseline. Claim statistical significance only with test details |
| robust, scalable, seamless, production-ready, comprehensive, best-in-class, clean, nice, works, should work | Measured limit or command with passed/total, otherwise omit or mark untested |
| roughly, about, around, approximately | Sourced value or estimated interval |
| soon, later, recently | Dated event with timezone or bounded duration |
| maybe, probably, might, could, likely, it depends | Named condition, sourced probability or explicit gap |

Preserve exact quotes, names and code. Avoid equivalent vague phrasing.

- Group counts as `1,282`. Show sample size (e.g. `n=42`) and denominator. Round percentages
  to at most 1 decimal place. Preserve raw values when rounding hides a change.
- Absolute change = after − before. Relative change = change / baseline × 100
  for a positive baseline. From zero, report the absolute change and mark
  relative change undefined. For rates, label percentage-point changes `pp`.
- Use `low–high` for intervals, currency codes for money, ISO dates, zoned
  timestamps, and explicit duration units.

## Render only supported visuals

- For frames, choose from [the catalog](references/mdxcn-chooser.md) and copy
  the matching plain fence from [figures](references/figures.md). Keep its
  glyphs, align borders, emphasize 1 result, and scale bars to the data. Place
  IDs next to values or on a shared source line inside the frame.
- For the 6 components without official ASCII frames, read
  [extra visuals](references/extra-visuals.md) and emit 1 `mdx-flow`,
  `mdx-plot`, `mdx-activity`, `mdx-heatmap`, `mdx-calendar`, or `mdx-frame`
  block. These are plugin-rendered visuals; never hand-draw their ASCII.
- For ticking time, read [dynamic text](references/dynamic-text.md). Use at
  most 1 live block. Put IDs in its caption. For unknown renderer support use
  a static table with a verified timestamp or a gap. Fixed durations stay static.
- Fall back to GFM when a frame is missing or too wide. Never invent chart
  ASCII or emit JSX, Comark, Mermaid or SVG as report visuals.

## Live agent HUD

OpenCode TUI with the `mdxcn-live` plugin renders an always-visible mdxcn-style
rounded card at the top of the session sidebar (`prepend` into
`sidebar.content`), above MCP and Todo. The native Context section is disabled
with `"plugins": ["-opencode.sidebar.context"]` in
`~/.config/opencode/cli.json`; MCP and Todo remain. Do not add a duplicate
status row or "I am running" text to normal answers. The card remains visible
when idle (`○ IDLE`, `0 agents · idle`) and hides only when the sidebar is
hidden (`session.sidebar: "auto"` shows it when space permits).

```text
╭───────────────────────────────────╮
│ ▌ AGENTS                ⠹ RUNNING │
│   00:42 · 2 agents · thinking     │
│   ● build 00:42 main              │
│   ● explore 00:11                 │
│                                   │
│ ───────────────────────────────── │
│ CONTEXT                       62% │
│ [██████░░░░] 310,000 / 500,000    │
│                                   │
│ ───────────────────────────────── │
│                          DEC 2026 │
│   Mo  Tu  We  Th  Fr  Sa  Su      │
│        1   2   3   4   5   6      │
│    7   8   9  10  11  12  13      │
│   14  15[16]  17  18  19  20      │
│   21  22  23  24  25  26  27      │
│   28  29  30  31                  │
╰───────────────────────────────────╯
```

- Card: rounded accent-colored border, raised surface background, faint
  dividers; accent bar + `AGENTS` on the left; right side shows spinner +
  `RUNNING` in success green or `○ IDLE` in warning yellow.
- Running summary: elapsed of the primary agent, agent count in success green,
  current phase (`starting`, `thinking`, `reasoning`, `writing`,
  `running tool`, `retrying · attempt N`); idle shows `0 agents · idle`.
- Agent lines: first 3 agents, each on its own line with colored dot, agent name,
  elapsed, `main` badge on the primary; `+N more` when the count exceeds 3.
- Context meter: `CONTEXT` label in info color with percent right-aligned;
  10-cell bar over a 500,000-token target; `N / 500,000` line only — no `· 500K`
  suffix, no `left` or `over 60%` status line. Filled cells and percent turn
  error red when the rounded percent exceeds 60 and stay success green
  otherwise.
- Context source: `context.client.experimental.session.contextUsage({ sessionID })`
  `window.measured`, fallback `estimatedTotal`, refreshed every 1,000 ms; hidden
  until the first successful read; last value kept on failure.
- Calendar: Monday-first compact 28-column month grid for the current local
  month; header shows only the month/year label (`DEC 2026`) in accent; weekday
  header in info color; today is `[day]` in accent; no title, active-day stars,
  or legend; no heatmap section.
- Colors: theme tokens only — accent card border, header bar/label, and month
  label; success for `RUNNING`, agent count, and context meter ≤ 60%; error for
  context meter > 60%; info for `CONTEXT`, weekday header, and reasoning/tool
  phases; warning for `○ IDLE`, `idle`, and retrying; 4 rotating categorical
  colors for agent dots; muted for secondary labels and timestamps; faint for
  empty bar cells, dividers, and brackets.
- Source of truth: `session.execution.*`, `session.status`, `session.step.*`,
  `session.agent.selected`, `session.text.*`, `session.reasoning.*`,
  `session.tool.called`; refreshed every 200 ms; card stays visible when idle.
  Full spec: [dynamic text](references/dynamic-text.md).
- If the user asks for run state in a client without the HUD, report only
  observed values from tools/events; otherwise write `unknown (need: runtime
  event stream)`. Never fabricate elapsed time or agent counts.

Before sending, check the first visual alone, replace any bare bullet list
with symbol pointers, ensure tables carry status/trend glyphs and numbers,
confirm chart variety and color roles, recompute totals and deltas, match all
IDs to sources, and verify the final ledger and visual limits.
