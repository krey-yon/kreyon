# Kreyon

Personal OpenCode plugins and skills.

## Contents

| Path | Type | Description |
| --- | --- | --- |
| [`plugins/context-graph/`](plugins/context-graph) | OpenCode TUI plugin | Adds `/context` (alias `/ctx`), a live context-window dashboard dialog |
| [`plugins/go-usage/`](plugins/go-usage) | OpenCode TUI plugin | Shows Go plan usage, reset times and local Go token totals |
| [`skills/evidence-first-response/`](skills/evidence-first-response) | OpenCode skill | Formats substantive OpenCode replies: answer-first visual, symbol pointers, chart rotation, and a compact evidence ledger |
| [`skills/github-pr-artifacts/`](skills/github-pr-artifacts) | OpenCode skill | Draft, publish and verify commit-linked reports in the GitHub PR Artifacts tab |

## Install

Copy or symlink the folders into your OpenCode config (`~/.config/opencode`), then reload OpenCode.

### Context Graph plugin

```sh
ln -s "$PWD/plugins/context-graph" ~/.config/opencode/plugins/context-graph
```

OpenCode auto-discovers local plugins in `~/.config/opencode/plugins/`. Run `/context` or `/ctx` inside a session to open the dialog.

```text
/context
```

The dialog refreshes every second while open, using `experimental.session.contextUsage` with `topItems=50`. It shows:

- Context usage bar, model name and id, token totals, and compaction threshold
- Estimated usage by category with token counts and percentages of the window
- Top contributors for the selected category
- Context growth sparkline and recent steps
- Window, cache, and session diagnostics

Keys: `↑`/`↓` or `k`/`j` select, `tab`/`→`/`l` open the selected category's items, `←`/`h` return to categories, `r` refresh, `pgup`/`pgdn` or `ctrl+u`/`ctrl+d` scroll, `home`/`end` jump, `esc` close.

Run the unit tests:

```sh
cd plugins/context-graph
bun test
```

See [`plugins/context-graph/README.md`](plugins/context-graph/README.md) for full details.

### Go usage sidebar

The [OpenCode Go](https://opencode.ai/docs/console/go/) meters show the percentage used for each allowance. Hover a row for its local reset time and countdown. Click a row or **◆ GO** to pin or release all three countdowns. Hover the total for the exact token count.

```text
╭──────────────────────────────╮
│ ◆ GO     Σ 1.23B tok · local │
│ ◷ 5h ██████████████ 100% !   │
│ ◇ wk ████████░░░░░░  56% ↻   │
│ ◈ mo ████░░░░░░░░░░  28% ↻   │
│ ∿ 5h ▁▁▂▂▂▃▃▃▄▄▄▅▅▆▆▆▇▇██ ◀  │
╰──────────────────────────────╯
```

The separate card sits below MCP and any visible Todo list. The bottom graph tracks five-hour allowance usage, with the newest reading on the right. It holds 20 samples at roughly one-minute intervals while mounted. Dashes show unfilled history, dots indicate zero usage and spaces mark missed readings.

The example shows a blocked five-hour window (`!`). Bars turn amber at 75% and red at 95% or when limited. The plugin calls OpenCode's native `experimental.usage.limits` every minute and `experimental.session.stats` every five minutes. It uses the active Console connection and needs no separate API key. Missing plan data shows as unavailable.

**Σ local** sums input, output, reasoning, cache reads and cache writes across all local sessions for the `opencode-go` provider, including free model activity. This count spans retained history across projects and can differ from billed usage. Other devices are excluded.

Run these commands from the repository root, then reload the TUI.

```sh
mkdir -p ~/.config/opencode/plugins
ln -s "$PWD/plugins/go-usage" ~/.config/opencode/plugins/go-usage
```

If upgrading from the embedded version, remove the `GoUsage` import, its JSX element and the adjacent extra divider from `mdxcn-live/tui.tsx` to avoid duplicate meters.

Run `bun test plugins/go-usage` to check the usage model.

### evidence-first-response skill

```sh
ln -s "$PWD/skills/evidence-first-response" ~/.config/opencode/skills/evidence-first-response
```

This is the "opencode response" skill: it instructs the assistant to lead with the answer in a compact table or chart, use symbol pointers (`◆ ▸ ✓ ⚠ ✗ →`), rotate chart families and color roles, quantify claims, and close with an evidence ledger. Its references live under `skills/evidence-first-response/references/`.

### github-pr-artifacts skill

Enable **Pull Request Artifacts** in [GitHub Feature preview](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/adding-artifacts-to-a-pull-request). With GitHub CLI authenticated, run these commands from the repository root and reload OpenCode.

```sh
mkdir -p ~/.config/opencode/skills
ln -s "$PWD/skills/github-pr-artifacts" ~/.config/opencode/skills/github-pr-artifacts
gh extension install github/gh-pr-artifact
```

Try “Use github-pr-artifacts to draft a test report for the current PR locally” or “Publish a before-and-after screenshot comparison to PR #42 and verify its commit.”

## Layout

```text
.
├── plugins/
│   ├── go-usage/
│   └── context-graph/
│       ├── README.md
│       ├── package.json
│       ├── tui.tsx
│       ├── model.ts
│       ├── model.test.ts
│       └── ...
└── skills/
    ├── evidence-first-response/
    │   ├── SKILL.md
    │   └── references/
    └── github-pr-artifacts/
        └── SKILL.md
```
