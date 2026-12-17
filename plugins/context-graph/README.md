# Context Graph for OpenCode

A TUI-only OpenCode plugin that adds `/context` (alias `/ctx`) to the prompt and command palette. It opens a centered dialog — the same presentation `/btw` uses — with a live visualization of the current session's context window.

## Usage

```text
/context
```

The dialog refreshes every second while open. Data comes from `experimental.session.contextUsage` with `topItems=50`.

### Keys

| Key | Action |
| --- | --- |
| `↑` / `↓` or `k` / `j` | Move selection in the active pane (categories by default, items after `tab`) |
| `tab` / `→` / `l` | Switch to the selected category's top items |
| `←` / `h` | Switch back to the category list |
| `r` | Refresh immediately |
| `pgup` / `pgdn` or `ctrl+u` / `ctrl+d` | Scroll the dialog body |
| `home` / `end` | Jump to top / bottom |
| `esc` | Close |

Clicking a category or item row selects it. Mouse wheel scrolling works through the dialog's scrollbox.

## What it shows

- **Context usage** — measured prompt tokens against the model window, pressure color (safe / warning / critical at the compaction threshold), stacked map scaled to the window, model name, provider/model id, variant, token totals and compaction point.
- **Estimated usage by category** — every non-empty usage bucket sorted by tokens, each with a colored swatch, mini bar, token count and percent of window.
- **Selected category items** — top contributors with tokens, share of the category and character size; `tab` focuses the list so items can be selected.
- **Context growth** — prompt-size sparkline across recent steps plus the newest steps with signed deltas, delta bars colored by primary category, and category tag.
- **Window & cache** — measured vs estimated vs free tokens, cache hit rate, last read/fresh tokens, session cache reads and misses, step/sequence counts, media, compaction count and prompt source. Wide dialogs get three columns; narrower dialogs merge Cache and Session into two columns.

## Files

- `tui.tsx` — Solid/OpenTUI dialog and `/context` command registration.
- `model.ts` — pure data shaping, formatting, bar apportionment, sparkline and diagnostics helpers.
- `model.test.ts` — unit tests.
- `package.json` — local package exporting `./tui`.

## Tests

```sh
bun test
```
