# Kreyon

Personal OpenCode plugins and skills.

## Contents

| Path | Type | Description |
| --- | --- | --- |
| [`plugins/context-graph/`](plugins/context-graph) | OpenCode TUI plugin | Adds `/context` (alias `/ctx`), a live context-window dashboard dialog |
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
