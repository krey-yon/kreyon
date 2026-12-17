# Symbol pointers, glyph tables, and color

Use symbols as the default pointing system in replies, and pair them with
numbers and evidence IDs. Symbols make the shape visible; numbers keep the
claim testable; IDs keep it traceable.

## Pointers

Use these instead of bare `-` or `1.` bullets for summaries, findings, and
explanations. Ordered numbers are reserved for real procedures.

| Symbol | Role | Example line |
| --- | --- | --- |
| `◆` | Main point / headline | `◆ **Skill reloads live** — 7/7 refs resolved [E3].` |
| `▸` | Sub-point / supporting detail | `▸ **Reload time** — 0 restarts needed [E3].` |
| `✓` | Done / pass | `✓ **Tests** — 31/31 pass [E4].` |
| `⚠` | Warning / risk / partial | `⚠ **Gap** — 1 old message needs /reload [G1].` |
| `✗` | Fail / blocker | `✗ **Failed checks** — 0 allowed [E4].` |
| `→` | Next step / neutral change | `→ **Next** — update skill and rerun 1 test suite [E2].` |
| `▲` / `▼` | Increase / decrease | `▲ **Coverage** — +6 components to 47/47 [E1].` |
| `●` `○` `◐` | active / empty / partial | `● **HUD** — live; ○ **legacy rooms** — 0.` |

Rules:

- Every pointer line carries a number and a closing `[E#]` (or `[G1]`).
- One line per point. Nest at most 2 levels: `◆` then `▸`.
- Put the symbol first, then the bold label, then an em dash, then the value.
- Do not use `-` or `*` Markdown bullets in chat point lists.

## Tables with glyphs

Use a symbol column or inline glyph whenever a table has status, trend,
progress, rating, level, or presence. Keep the number beside the symbol.

| Column type | Format | Example cell |
| --- | --- | --- |
| Status | colored dot + glyph + value | `🟢 ✓ 31/31` · `🟡 ⚠ 2 pending` · `🔴 ✗ 1 failed` |
| Trend | arrow + signed value | `▲ +18.4%` · `▼ −4.0%` · `→ 0.0%` |
| Progress | bracket bar + percent | `[██████░░░░] 62%` |
| Rating | filled / partial / empty dots + score | `●●●●○ 4/5` · `●●◐○○ 2.5/5` |
| Level | shade glyph + value | `█ 12` · `▓ 8` · `▒ 4` · `░ 1` · `· 0` |
| Presence | dot glyph + label | `● active` · `○ none` · `◐ partial` |
| Change | sign + absolute + relative | `+1,200 (+9.8%)` |

Rules:

- At most 1 colored dot per table row; the glyph and number carry the meaning
  even if the terminal renders the dot monochrome.
- Never let a symbol replace the number. `🟢 ✓ pass` is invalid; `🟢 ✓ 31/31 pass` is valid.
- Use at most 5 columns. Keep numeric columns right-aligned.
- Emoji dots are allowed in Markdown tables and pointers only. Inside fixed-width
  ASCII frames, use monochrome glyphs only (`█ ▓ ▒ ░ ● ○ ✓ ✗ → ▲ ▼`); emoji break
  the column alignment.

## Color roles

| Role | Dot | Meaning | MDX / Comark | Live TUI |
| --- | --- | --- | --- | --- |
| Primary | 🟣 | Winner, now, headline, primary metric | `palette="mono"`, `--graph-accent` | `theme.text.action.primary.base` |
| Success | 🟢 | Pass, met target, healthy, done | `palette="duo"` / `"multi"` series | `theme.text.feedback.success.base` |
| Warning | 🟡 | Partial, risk, retry, below target | `palette="multi"` third series | `theme.text.feedback.warning.base` |
| Danger | 🔴 | Fail, blocker, down | never use as a decorative series | `theme.text.feedback.error.base` |
| Info | 🔵 | Context, secondary series, reasoning/tool | `palette="duo"` second series | `theme.text.feedback.info.base` |
| Muted | ⚪ | Baseline, empty, later, remainder | muted text / default | `theme.text.muted` / `faint` |

Rules:

- Color is always redundant with a glyph and a number; never use color alone.
- In MDX / Comark hosts use only `palette="mono"`, `"duo"`, or `"multi"`; never add
  hex colors, extra hues, or gradients.
- In OpenCode plain Markdown, colored dots in tables/pointers provide visible color;
  fixed ASCII frames stay monochrome and use glyph vocabulary.
- At most 1 accent target per figure: 1 winner, 1 goal, 1 now marker, or 1 max cell.

## Before → after

Before: plain table, plain bullets.

```markdown
| Item | Status |
| --- | --- |
| Tests | passed |
- tests pass
- one old message needs reload
```

After: glyph table + symbol pointers.

```markdown
| Item | Status | Value | Evidence |
| --- | --- | ---: | --- |
| Tests | 🟢 ✓ pass | 31/31 | [E4] |
| Old message | 🟡 ⚠ partial | 1 needs /reload | [G1] |
| Regression | 🔴 ✗ fail | 0 allowed | [E4] |

◆ **Test suite** — 31/31 pass with 0 failures [E4].
▸ **Old message** — 1 raw block may need `/reload` [G1].
```
