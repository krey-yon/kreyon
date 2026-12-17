# Live time and agent HUD in OpenCode

Use 1 live block only when the value changes with time and the active client
renders `mdxcn-live`. A plugin file on disk alone does not establish support.
Use a static answer for an export, an unknown client, or a previous raw fence.

## Agent running HUD

The same plugin prepends an always-visible mdxcn-style rounded card to
`sidebar.content`, above MCP and Todo. It stays visible when idle (`○ IDLE`,
`0 agents · idle`) and needs no fence or report row; do not duplicate it in
reply text. The sidebar must be visible (`session.sidebar: "auto"` shows it when
terminal width permits). The native Context section is disabled with
`"plugins": ["-opencode.sidebar.context"]` in `~/.config/opencode/cli.json`;
MCP and Todo remain active.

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

| Element | Value | Source |
| --- | --- | --- |
| Card | Rounded accent border, raised surface background; faint dividers above the meter and calendar | `theme.text.action.primary.base`, `theme.background.raised.base`, faint divider |
| Header | Accent bar + accent `AGENTS` left; spinner + `RUNNING` in success green, or `○ IDLE` in warning yellow when no run is active | `now()` tick, run store |
| Spinner | 10 glyphs, advances every 100 ms while running | `now()` tick |
| Elapsed | Primary agent run time `mm:ss` or `h:mm:ss` | Primary's `time.busy` stamp or `session.execution.started` |
| Running count | Sessions in the active family with an active run; idle shows `0 agents · idle` | `session.family(sessionID)` + run store |
| Phase | `starting`, `thinking`, `reasoning`, `writing`, `running tool`, `retrying · attempt N` | `session.execution.*`, `session.status`, `session.step.*`, `session.reasoning.*`, `session.text.*`, `session.tool.called` |
| Agent lines | 1 line per agent, up to 3: colored dot, agent name, elapsed, `main` badge; `+N more` above 3 | `session.agent.selected`, `session.step.started`, `session.get().agent` |
| Context meter | `CONTEXT` label in info color + right-aligned percent; 10 cells (`█` filled, `░` empty), 500,000-token target; `N / 500,000` line only — no `· 500K` suffix and no status line | `context.client.experimental.session.contextUsage({ sessionID })` → `window.measured`, fallback `estimatedTotal` |
| Meter state | Rounded percent > 60 → error red on filled cells and percent; ≤ 60 → success green on filled cells and percent; cap bar at 10 filled cells while keeping the real percent; hide until first read and keep last value on failure | `context-gauge.ts` |
| Calendar | Monday-first month grid, 28-column compact layout; header shows only month/year (`DEC 2026`) in accent; weekday header in info color; today `[day]` in accent; no title, active-day stars, or legend | `calendar.ts` `buildCalendar`; local clock |
| Native Context | Disabled through TUI plugin control; MCP and Todo sections stay rendered | `~/.config/opencode/cli.json` → `"plugins": ["-opencode.sidebar.context"]` |
| Visibility | Card stays visible when idle; hidden only with the sidebar | `tui.tsx` `sidebar.content` slot; `session.sidebar: "auto"` |
| Refresh | 200 ms UI tick; reconciles against `session.status()` and `session.time.busy`; context usage polled every 1,000 ms | `status-model.ts`, `tui.tsx` |

Colors come from the active TUI theme, never hardcoded hex: accent for the card
border, header bar/label, and month label; success for `RUNNING`, agent count,
and context meter at ≤60%; error for the context meter above 60%; info for
`CONTEXT`, weekday header, and reasoning/tool phases; warning for `○ IDLE`,
`idle`, and retrying; 4 rotating categorical colors for agent dots; muted for
secondary labels and timestamps; faint for empty bar cells, dividers, and
brackets.

If the HUD is not visible in the active client (sidebar hidden or client
without the plugin), report only observed runtime values or write
`unknown (need: runtime event stream)`. Never invent elapsed time, agent counts,
or phases.

| User wants | Fence | Required fields | Time source |
| --- | --- | --- | --- |
| Time since a start | `mdx-timer` | `kind: elapsed`, `at` | Actual start |
| Relative event age | `mdx-timer` | `kind: ago`, `at` | Event time |
| Local clock | `mdx-timer` | `kind: clock` | Client clock, omit `at` |
| Time left | `mdx-countdown` | `to` | Deadline |

## Prepare the block

- Cite the user brief, event log, or clock reading in the final ledger. Use
  ISO 8601 with `Z` or a numeric offset for every `at` and `to`. Verify the date
  and timezone. Never substitute the current time for an unknown start.
- Use a static zoned reading for a requested timezone different from the
  client's. The local clock has no timezone selector.
- Put the fence at top level. Use one unquoted `key: value` pair per line.
  The first colon separates the key from the value. No nesting or bullets.
- Use a short uppercase title. Put the source ID at the end of a caption of
  at most 32 characters. The renderer strips square brackets from titles.
- For a countdown, use a neutral `done` label such as `deadline reached`.
  A deadline passing gives no evidence that a release or job completed.

## Syntax examples

These are sample inputs only. Choose 1 fence and supply measured or
user-provided times and the corresponding ledger entry.

```mdx-timer
title: BUILD
kind: elapsed
at: 2026-12-15T17:24:33Z
caption: since build started [E1]
```

```mdx-timer
title: LAST DEPLOY
kind: ago
at: 2026-12-15T17:00:00Z
caption: production deployment [E1]
```

```mdx-timer
title: LOCAL
kind: clock
caption: client clock [E1]
```

```mdx-countdown
title: FREEZE
to: 2027-01-01T00:00:00+05:30
done: deadline reached
caption: until code freeze [E1]
```

## Static fallback

Use a GFM table or bundled GraphStat or GraphSpec frame. Give the fixed event
time and observation time with zones. Derive elapsed time as observation −
start, or remaining time as deadline − observation. If the deadline passed,
state when it passed. If the event time or zone is missing, cite a gap.
Never paste live configuration into a client that cannot render it.

Example with a supplied build start and a sample observation time below.

| Build elapsed | As of (UTC) | Evidence |
| --- | --- | --- |
| 1 min 27 s | 2026-12-15 17:26:00 | [E1,E2,E3] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | 2026-12-15 17:24:33 UTC | User brief, build start |
| E2 | 2026-12-15 17:26:00 UTC | `date -u +%Y-%m-%dT%H:%M:%SZ` |
| E3 | 87 s | E2 − E1 = 17:26:00 − 17:24:33 UTC |

## Plugin layout

- `~/.config/opencode/plugins/mdxcn-live/tui.tsx` — registers both live fenced
  renderers, 6 static visual blocks, and the always-visible `sidebar.content`
  card; `context-gauge.ts` holds the 500k meter and alert math; `calendar.ts`
  builds the compact month calendar.
- `~/.config/opencode/cli.json` — `"plugins": ["-opencode.sidebar.context"]`
  removes the native Context section while keeping MCP and Todo.
- `status-model.ts` — event-driven run store, phase/color roles, reconcile,
  snapshot selector; `status-model.test.ts` covers state transitions.
- `format.ts` + `mount.ts` — timer/countdown formatting and 1 s mount lifecycle.
- `format.test.ts` + `mount.test.ts` — formatting and mount/destroy tests.
- `package.json` — exports `./tui` → `./tui.tsx`; no npm dependencies.
- Full check: `node --test format.test.ts mount.test.ts status-model.test.ts`.
