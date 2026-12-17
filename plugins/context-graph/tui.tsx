import { For, Index, Show, createMemo, createSignal, onCleanup } from "solid-js"
import { Plugin } from "@opencode/plugin/tui"
import {
  buildBar,
  buildDiagnostics,
  buildGrowth,
  clipText,
  computeSummary,
  formatBytes,
  formatChars,
  formatDelta,
  formatHitRate,
  formatPercent,
  formatPercentValue,
  formatTokens,
  miniBarCells,
  oneLine,
  prepareBuckets,
  stepBarCells,
  type ModelRef,
  type Pressure,
  type UsageData,
} from "./model.ts"

const COMMAND_ID = "context.graph.open"
const TOP_ITEMS = 50
const SPARK_WIDE = 24
const SPARK_COMPACT = 18

type Pane = "categories" | "items"

interface Palette {
  base: any
  muted: any
  faint: any
  accent: any
  border: any
  success: any
  warning: any
  error: any
  selected: any
  series: (index: number) => any
}

function buildPalette(theme: any): Palette {
  const text = theme?.text ?? {}
  const feedback = text.feedback ?? {}
  const hue = theme?.hue ?? {}
  const fallback = hue.gray ?? {}
  const neutral = hue.neutral ?? fallback
  const interactive = hue.interactive ?? fallback
  const base = text.base
  const muted = text.muted ?? base
  const faint = text.faint ?? muted

  // Named theme scales put their vivid tone at 400 (100-300 are muted blends).
  // Prefer a stable hue order, then fill gaps from the theme's categorical scales.
  const hueOrder = ["blue", "yellow", "purple", "cyan", "green", "red", "orange"]
  const fromHues = hueOrder
    .map((name) => hue[name]?.[400] ?? hue[name]?.[300])
    .filter((color) => color !== undefined)
  const fromCategorical = Array.isArray(theme?.categorical)
    ? theme.categorical.map((scale: any) => scale?.[400] ?? scale?.[300]).filter((color: any) => color !== undefined)
    : []
  const accent = interactive?.[400] ?? interactive?.[200] ?? text.action?.primary?.base ?? base
  const candidates = fromHues.length >= 4 ? fromHues : fromCategorical.length > 0 ? fromCategorical : [accent]
  const seriesColors = candidates.filter((color: any, index: number) => candidates.indexOf(color) === index)
  const series = (index: number) => seriesColors[Math.max(0, Math.trunc(index)) % seriesColors.length] ?? accent

  return {
    base,
    muted,
    faint,
    accent,
    border: theme?.border?.base ?? neutral?.[500] ?? muted ?? base,
    success: feedback.success?.base ?? hue.green?.[400] ?? series(4),
    warning: feedback.warning?.base ?? hue.yellow?.[400] ?? series(1),
    error: feedback.error?.base ?? hue.red?.[400] ?? series(5),
    selected: theme?.background?.raised?.high ?? neutral?.[600] ?? fallback?.[600] ?? series(0),
    series,
  }
}

function pressureColor(c: Palette, pressure: Pressure): any {
  if (pressure === "critical") return c.error
  if (pressure === "warn") return c.warning
  return c.success
}

function errorText(error: unknown): string {
  if (error instanceof Error) return oneLine(error.message) || "Unknown error"
  return oneLine(String(error)) || "Unknown error"
}

function StatLine(props: { label: string; value: string; width: number; c: Palette }) {
  const label = () => {
    const raw = props.label
    const limit = Math.max(4, props.width - 4)
    return raw.length > limit ? clipText(raw, limit) : raw
  }
  const value = () => {
    const room = Math.max(1, props.width - label().length - 1)
    return props.value.length > room ? clipText(props.value, room) : props.value
  }
  return (
    <box flexDirection="row" width={props.width} height={1} justifyContent="space-between">
      <text fg={props.c.muted} wrapMode="none">{label()}</text>
      <text fg={props.c.base} wrapMode="none">{value()}</text>
    </box>
  )
}

function StatColumn(props: { title: string; lines: Array<{ label: string; value: string }>; width: number; c: Palette }) {
  return (
    <box flexDirection="column" width={props.width} flexShrink={0}>
      <text fg={props.c.muted} wrapMode="none"><b>{props.title}</b></text>
      <For each={props.lines}>
        {(line) => <StatLine label={line.label} value={line.value} width={props.width} c={props.c} />}
      </For>
    </box>
  )
}

function ContextGraphDialog(props: {
  context: any
  sessionID: string
  fallbackModel?: ModelRef
}) {
  const context = props.context
  let scroll: any
  let disposed = false
  let inFlight = false

  const readWidth = () => Number(context.renderer?.width) || 120
  const readHeight = () => Number(context.renderer?.height) || 40
  const [dims, setDims] = createSignal({ width: readWidth(), height: readHeight() })
  const onResize = (width?: number, height?: number) => {
    setDims({
      width: typeof width === "number" && Number.isFinite(width) && width > 0 ? width : readWidth(),
      height: typeof height === "number" && Number.isFinite(height) && height > 0 ? height : readHeight(),
    })
  }
  context.renderer?.on?.("resize", onResize)
  onCleanup(() => {
    disposed = true
    context.renderer?.off?.("resize", onResize)
  })

  const layout = createMemo(() => {
    const { width: terminalWidth, height: terminalHeight } = dims()
    const dialogW = Math.max(24, Math.min(116, terminalWidth - 2))
    const compact = dialogW < 92
    const padX = compact ? 2 : 3
    const innerW = Math.max(20, dialogW - padX * 2)
    const statsCols = innerW >= 96 ? 3 : innerW >= 54 ? 2 : 1
    const statColW = Math.max(16, Math.floor((innerW - 3 * (statsCols - 1)) / statsCols))
    return {
      dialogW,
      compact,
      padX,
      innerW,
      bodyMaxH: Math.max(8, terminalHeight - 6),
      miniCells: compact ? 6 : 14,
      sparkWidth: compact ? SPARK_COMPACT : SPARK_WIDE,
      recentSteps: compact ? 3 : 4,
      shownItems: compact ? 4 : 6,
      stepBarCells: compact ? 10 : 14,
      statsCols,
      statColW,
      pageStep: Math.max(4, terminalHeight - 8),
    }
  })

  const colors = createMemo(() => buildPalette(context.theme))
  const [usage, setUsage] = createSignal<UsageData | null>(null)
  const [error, setError] = createSignal<string | null>(null)
  const [selectedId, setSelectedId] = createSignal<string | null>(null)
  const [itemIndex, setItemIndex] = createSignal(0)
  const [focus, setFocus] = createSignal<Pane>("categories")

  const buckets = createMemo(() => prepareBuckets(usage()))
  const summary = createMemo(() => computeSummary(usage(), props.fallbackModel))
  const bar = createMemo(() => buildBar(buckets(), Math.max(summary().limit, summary().gaugeTokens), layout().innerW))
  const growth = createMemo(() => buildGrowth(usage(), layout().sparkWidth))
  const diagnostics = createMemo(() => buildDiagnostics(usage()))
  const bucketColors = createMemo(() => {
    const map = new Map<string, any>()
    buckets().forEach((bucket, index) => {
      map.set(bucket.id, colors().series(index))
    })
    return map
  })
  const bucketColor = (id: string, fallbackIndex = 0) => bucketColors().get(id) ?? colors().series(fallbackIndex)

  const selectedBucket = createMemo(() => {
    const list = buckets()
    if (list.length === 0) return undefined
    const id = selectedId()
    return (id ? list.find((bucket) => bucket.id === id) : undefined) ?? list[0]
  })

  const visibleItems = createMemo(() => {
    const bucket = selectedBucket()
    if (!bucket) return []
    return bucket.items.slice(0, layout().shownItems).map((item, index) => ({ item, index }))
  })

  const effectiveItemIndex = createMemo(() => {
    const count = visibleItems().length
    if (count === 0) return 0
    return Math.max(0, Math.min(itemIndex(), count - 1))
  })

  const sessionTitle = createMemo(() => {
    const info = context.data?.session?.get?.(props.sessionID)
    return oneLine(info?.title) || oneLine(props.sessionID) || "Current session"
  })

  const reveal = (id: string) => {
    queueMicrotask(() => {
      if (disposed) return
      try {
        scroll?.scrollChildIntoView?.(id, { align: "nearest", inset: 1 })
      } catch {
        // The host's scrollbox may not expose this helper on older builds.
      }
    })
  }

  const load = async (): Promise<void> => {
    if (disposed || inFlight) return
    inFlight = true
    try {
      const sessionClient = context.client?.experimental?.session
      if (!sessionClient || typeof sessionClient.contextUsage !== "function") {
        throw new Error("context usage API is unavailable in this OpenCode build")
      }
      const response = await sessionClient.contextUsage({ sessionID: props.sessionID, topItems: TOP_ITEMS })
      const next = (response?.data ?? response) as UsageData
      if (!next || !Array.isArray(next.buckets)) throw new Error("context usage returned an unexpected response")
      if (disposed) return
      const previous = usage()
      if (previous !== null && JSON.stringify(previous) === JSON.stringify(next)) {
        setError(null)
        return
      }
      const nextBuckets = prepareBuckets(next)
      const current = selectedId()
      if (!current || !nextBuckets.some((bucket) => bucket.id === current)) {
        setSelectedId(nextBuckets[0]?.id ?? null)
        setItemIndex(0)
      }
      setUsage(next)
      setError(null)
    } catch (caught) {
      if (!disposed) setError(errorText(caught))
    } finally {
      inFlight = false
    }
  }

  void load()
  const timer = setInterval(() => {
    void load()
  }, 1000)
  onCleanup(() => {
    disposed = true
    clearInterval(timer)
  })

  const selectCategory = (id: string) => {
    setSelectedId(id)
    setItemIndex(0)
    setFocus("categories")
    reveal(`context-graph-cat-${id}`)
  }

  const selectItem = (bucketId: string, index: number) => {
    if (selectedBucket()?.id !== bucketId) {
      setSelectedId(bucketId)
      setItemIndex(0)
    }
    setItemIndex(index)
    setFocus("items")
    reveal(`context-graph-item-${bucketId}-${index}`)
  }

  const moveCategory = (delta: number) => {
    const list = buckets()
    if (list.length === 0) return
    const currentIndex = Math.max(0, list.findIndex((bucket) => bucket.id === selectedBucket()?.id))
    const next = list[Math.max(0, Math.min(list.length - 1, currentIndex + delta))]
    if (!next) return
    if (next.id !== selectedBucket()?.id) {
      setSelectedId(next.id)
      setItemIndex(0)
    }
    reveal(`context-graph-cat-${next.id}`)
  }

  const moveItem = (delta: number) => {
    const bucket = selectedBucket()
    const count = visibleItems().length
    if (!bucket || count === 0) return
    const next = Math.max(0, Math.min(count - 1, effectiveItemIndex() + delta))
    setItemIndex(next)
    setFocus("items")
    reveal(`context-graph-item-${bucket.id}-${next}`)
  }

  const showPane = (pane: Pane) => {
    const bucket = selectedBucket()
    if (!bucket) return
    if (pane === "items" && visibleItems().length === 0) return
    setFocus(pane)
    if (pane === "items") reveal(`context-graph-item-${bucket.id}-${effectiveItemIndex()}`)
    else reveal(`context-graph-cat-${bucket.id}`)
  }

  const scrollPage = (direction: -1 | 1) => {
    try {
      scroll?.scrollBy?.(direction * layout().pageStep)
    } catch {
      // Ignore scroll failures when the dialog is already closing.
    }
  }

  context.keymap.layer(() => ({
    mode: "global",
    priority: 25,
    commands: [
      {
        id: "context.graph.up",
        bind: "up,k",
        run: () => {
          if (focus() === "items") moveItem(-1)
          else moveCategory(-1)
        },
      },
      {
        id: "context.graph.down",
        bind: "down,j",
        run: () => {
          if (focus() === "items") moveItem(1)
          else moveCategory(1)
        },
      },
      { id: "context.graph.tab", bind: "tab", run: () => showPane(focus() === "items" ? "categories" : "items") },
      { id: "context.graph.left", bind: "left,h", run: () => showPane("categories") },
      { id: "context.graph.right", bind: "right,l", run: () => showPane("items") },
      { id: "context.graph.refresh", bind: "r", run: () => { void load() } },
      { id: "context.graph.pageup", bind: "pageup,ctrl+u", run: () => scrollPage(-1) },
      { id: "context.graph.pagedown", bind: "pagedown,ctrl+d", run: () => scrollPage(1) },
      { id: "context.graph.home", bind: "home", run: () => { try { scroll?.scrollTo?.(0) } catch {} } },
      { id: "context.graph.end", bind: "end", run: () => { try { if (scroll) scroll.scrollTo(scroll.scrollHeight) } catch {} } },
    ],
  }))

  const statColumns = createMemo(() => {
    const d = diagnostics()
    const s = summary()
    const cols = layout().statsCols
    const windowLines = [
      { label: "measured", value: s.measured > 0 ? formatTokens(s.measured) : "—" },
      { label: "estimated", value: formatTokens(s.estimatedTotal) },
      { label: "free", value: formatTokens(s.free) },
    ]
    const compactionLine = {
      label: "compacts",
      value: s.compactionTrigger !== null ? `${formatTokens(s.compactionTrigger)} (${formatPercentValue(s.compactionPercent ?? 0)})` : "—",
    }
    const cacheLines = [
      { label: "hit (last)", value: formatHitRate(d.cacheHitLast) },
      { label: "read / fresh", value: `${formatTokens(d.lastRead)} / ${formatTokens(d.lastInput)}` },
      { label: "session", value: `${formatTokens(d.sessionRead)} read · ${d.misses} miss` },
    ]
    const sessionLines = [
      { label: "steps / seq", value: `${d.stepCount} / ${d.throughSeq}` },
      { label: "media", value: `${d.mediaCount} · ${formatBytes(d.mediaBytes)}` },
      { label: "state", value: `${d.compactions} compact · ${d.promptSource}` },
    ]
    if (cols >= 3) {
      return [
        { title: "Window", lines: windowLines },
        { title: "Cache", lines: cacheLines },
        { title: "Session", lines: sessionLines },
      ]
    }
    if (cols === 2) {
      return [
        { title: "Window", lines: [...windowLines, compactionLine] },
        {
          title: "Cache & session",
          lines: [
            ...cacheLines,
            { label: "media / steps", value: `${d.mediaCount} · ${formatBytes(d.mediaBytes)} / ${d.stepCount}` },
            { label: "state", value: `${d.compactions} compact · ${d.promptSource}` },
          ],
        },
      ]
    }
    return [
      {
        title: "Window · cache · session",
        lines: [...windowLines, compactionLine, ...cacheLines, ...sessionLines],
      },
    ]
  })

  const footerRight = () => {
    if (layout().innerW >= 88) return "pgup/pgdn scroll · esc close"
    if (layout().innerW >= 62) return "pgup/pgdn · esc close"
    return "esc close"
  }
  const footerParts = () => {
    const right = footerRight()
    const available = layout().innerW - right.length - 1
    const itemsActive = focus() === "items"
    let active = itemsActive ? "↑↓ items" : "↑↓ categories"
    let rest = itemsActive ? "tab categories · r refresh" : "tab items · r refresh"
    if (active.length + 5 + rest.length > available) {
      active = "↑↓ move"
      rest = "tab pane · r refresh"
    }
    if (active.length + 5 > available) active = clipText(active, Math.max(4, available))
    const restRoom = available - active.length - (rest ? 5 : 0)
    if (rest && rest.length > restRoom) rest = restRoom > 1 ? clipText(rest, restRoom) : ""
    return { active, rest, right }
  }

  const rowLabelWidth = () => Math.max(8, layout().innerW - 21 - layout().miniCells)
  const itemLabelWidth = () => Math.max(8, layout().innerW - 2 - 33)
  const stepLabelWidth = () => Math.max(6, layout().innerW - 29 - layout().stepBarCells)

  const progressBar = (
    <box height={1} marginTop={1}>
      <text wrapMode="none">
        <For each={bar().segments}>
          {(segment) => (
            <span style={{ fg: bucketColor(segment.id) }}>{"█".repeat(segment.cells)}</span>
          )}
        </For>
        <span style={{ fg: colors().faint }}>{"░".repeat(bar().free.cells)}</span>
      </text>
    </box>
  )

  return (
    <box flexDirection="column" width="100%">
      <box
        flexDirection="row"
        justifyContent="space-between"
        paddingLeft={layout().padX}
        paddingRight={layout().padX}
        marginBottom={1}
        flexShrink={0}
      >
        <box flexDirection="row" gap={1} flexShrink={1}>
          <text fg={colors().base} flexShrink={0}><b>/context</b></text>
          <text fg={colors().muted} wrapMode="none" truncate>
            {clipText(sessionTitle(), Math.max(6, layout().innerW - 14))}
          </text>
        </box>
        <text fg={colors().muted} flexShrink={0}>esc</text>
      </box>

      <scrollbox
        ref={(element: any) => {
          scroll = element
        }}
        maxHeight={layout().bodyMaxH}
        flexShrink={1}
        contentOptions={{ minHeight: 0 }}
        scrollbarOptions={{ visible: false }}
      >
        <box flexDirection="column" paddingLeft={layout().padX} paddingRight={layout().padX}>
          <Show
            when={usage()}
            fallback={
              <box flexDirection="column" paddingTop={1}>
                <text fg={colors().base}><b>Context usage</b></text>
                <box height={1} />
                <Show
                  when={error()}
                  fallback={<text fg={colors().muted}>Loading context map…</text>}
                >
                  {(message) => (
                    <box flexDirection="column">
                      <text fg={colors().warning} wrapMode="none">
                        {clipText(`Could not load context usage: ${message()}`, layout().innerW)}
                      </text>
                      <text fg={colors().faint}>Press r to retry, or esc to close.</text>
                    </box>
                  )}
                </Show>
              </box>
            }
          >
            {/* Hero: gauge, stacked map, model identity */}
            <box flexDirection="column">
              <box flexDirection="row" justifyContent="space-between" height={1}>
                <text fg={colors().base}><b>Context usage</b></text>
                <box flexDirection="row" gap={1} flexShrink={0}>
                  <text fg={error() ? colors().warning : colors().success}>{error() ? "⚠ stale" : "● live"}</text>
                  <text fg={pressureColor(colors(), summary().pressure)}>
                    <b>{formatPercentValue(summary().percent)}</b>
                  </text>
                </box>
              </box>

              {progressBar}

              <box flexDirection="row" justifyContent="space-between" marginTop={1} height={1}>
                <box flexDirection="row" gap={1} flexShrink={1}>
                  <text fg={colors().base} wrapMode="none">
                    <b>{clipText(summary().modelName, Math.max(8, layout().innerW - 26 - (summary().variant ? summary().variant!.length + 3 : 0)))}</b>
                  </text>
                  <Show when={summary().variant}>
                    {(variant) => (
                      <text fg={colors().accent} wrapMode="none" flexShrink={0}>{`[${clipText(variant(), 10)}]`}</text>
                    )}
                  </Show>
                </box>
                <text fg={colors().base} wrapMode="none" flexShrink={0}>
                  {`${formatTokens(summary().gaugeTokens)} / ${formatTokens(summary().limit)} tokens`}
                </text>
              </box>

              <box flexDirection="row" justifyContent="space-between" height={1}>
                <text fg={colors().faint} wrapMode="none">
                  {clipText(summary().fullModel + (summary().measuredIsFallback ? " · estimated fallback" : ""), Math.max(8, layout().innerW - 27))}
                </text>
                <Show
                  when={summary().compactionTrigger !== null}
                  fallback={<text fg={colors().faint} wrapMode="none" flexShrink={0}>{`${summary().source} prompt`}</text>}
                >
                  <text fg={colors().faint} wrapMode="none" flexShrink={0}>
                    {`compacts at ${formatTokens(summary().compactionTrigger!)} (${formatPercentValue(summary().compactionPercent ?? 0)})`}
                  </text>
                </Show>
              </box>
            </box>

            {/* Category composition */}
            <box flexDirection="column" marginTop={1}>
              <box flexDirection="row" justifyContent="space-between" marginBottom={1} height={1}>
                <text fg={colors().base} wrapMode="none">
                  <span style={{ fg: colors().accent }}>▸ </span>
                  <b>Estimated usage by category</b>
                </text>
                <text fg={colors().faint} wrapMode="none" flexShrink={0}>
                  {`${formatTokens(summary().estimatedTotal)} est. · % of window`}
                </text>
              </box>

              <Show
                when={buckets().length > 0}
                fallback={<text fg={colors().muted}>No context used yet. Start a conversation to see the context map.</text>}
              >
                <box flexDirection="column">
                  <For each={buckets()}>
                    {(bucket) => {
                      const selected = () => selectedBucket()?.id === bucket.id
                      const color = () => bucketColor(bucket.id)
                      const cells = () => miniBarCells(bucket.tokens, buckets()[0]?.tokens ?? 0, layout().miniCells)
                      return (
                        <box
                          id={`context-graph-cat-${bucket.id}`}
                          flexDirection="row"
                          height={1}
                          backgroundColor={selected() ? colors().selected : undefined}
                          onMouseDown={() => selectCategory(bucket.id)}
                        >
                          <box width={1} flexShrink={0}>
                            <text fg={selected() ? colors().accent : colors().faint}>{selected() ? "▌" : " "}</text>
                          </box>
                          <box width={1} flexShrink={0} />
                          <box width={1} flexShrink={0}><text fg={color()}>■</text></box>
                          <box width={1} flexShrink={0} />
                          <box width={rowLabelWidth()} flexShrink={0}>
                            <text fg={colors().base} wrapMode="none">
                              <b>{clipText(bucket.meta.label, rowLabelWidth())}</b>
                            </text>
                          </box>
                          <box width={layout().miniCells} flexShrink={0}>
                            <text wrapMode="none">
                              <span style={{ fg: color() }}>{"█".repeat(cells())}</span>
                              <span style={{ fg: colors().faint }}>{"░".repeat(Math.max(0, layout().miniCells - cells()))}</span>
                            </text>
                          </box>
                          <box width={2} flexShrink={0} />
                          <box width={7} flexShrink={0}>
                            <text fg={selected() ? colors().base : colors().muted} wrapMode="none">
                              {formatTokens(bucket.tokens).padStart(7, " ")}
                            </text>
                          </box>
                          <box width={2} flexShrink={0} />
                          <box width={6} flexShrink={0}>
                            <text fg={selected() ? colors().base : colors().muted} wrapMode="none">
                              {formatPercent(bucket.tokens, summary().limit).padStart(6, " ")}
                            </text>
                          </box>
                        </box>
                      )
                    }}
                  </For>
                </box>
              </Show>

              {/* Selected category: top contributors */}
              <Show when={selectedBucket()}>
                {(bucketAccessor) => {
                  const bucket = () => bucketAccessor()
                  const countLabel = () => `${bucket().count} ${bucket().count === 1 ? "item" : "items"}`
                  const rightText = () => `${formatTokens(bucket().tokens)} · ${formatPercent(bucket().tokens, summary().limit)} of window`
                  const labelMax = () =>
                    Math.max(8, layout().innerW - 2 - 2 - 2 - clipText(countLabel(), 24).length - rightText().length)
                  const remaining = () => Math.max(0, bucket().count - visibleItems().length)
                  return (
                    <box
                      flexDirection="column"
                      marginTop={1}
                      border={["left"]}
                      borderColor={focus() === "items" ? colors().accent : colors().border}
                      paddingLeft={1}
                    >
                      <box flexDirection="row" justifyContent="space-between" height={1}>
                        <text fg={colors().base} wrapMode="none">
                          <span style={{ fg: colors().accent }}>▸ </span>
                          <b>{clipText(bucket().meta.label, labelMax())}</b>
                          <span style={{ fg: colors().muted }}>{` · ${clipText(countLabel(), 24)}`}</span>
                        </text>
                        <text fg={colors().muted} wrapMode="none" flexShrink={0}>{rightText()}</text>
                      </box>

                      <Show
                        when={visibleItems().length > 0}
                        fallback={<text fg={colors().muted}>No item breakdown is available for this category.</text>}
                      >
                        <For each={visibleItems()}>
                          {(entry) => {
                            const active = () => focus() === "items" && effectiveItemIndex() === entry.index
                            const color = () => bucketColor(bucket().id)
                            return (
                              <box
                                id={`context-graph-item-${bucket().id}-${entry.index}`}
                                flexDirection="row"
                                height={1}
                                backgroundColor={active() ? colors().selected : undefined}
                                onMouseDown={() => selectItem(bucket().id, entry.index)}
                              >
                                <box width={1} flexShrink={0}>
                                  <text fg={active() ? colors().accent : colors().faint}>{active() ? "▌" : " "}</text>
                                </box>
                                <box width={1} flexShrink={0} />
                                <box width={1} flexShrink={0}>
                                  <text fg={active() ? color() : colors().faint}>{active() ? "●" : "•"}</text>
                                </box>
                                <box width={1} flexShrink={0} />
                                <box width={itemLabelWidth()} flexShrink={0}>
                                  <text fg={active() ? colors().base : colors().muted} wrapMode="none">
                                    {clipText(entry.item.label, itemLabelWidth())}
                                  </text>
                                </box>
                                <box width={2} flexShrink={0} />
                                <box width={8} flexShrink={0}>
                                  <text fg={active() ? colors().base : colors().muted} wrapMode="none">
                                    {formatTokens(entry.item.tokens).padStart(8, " ")}
                                  </text>
                                </box>
                                <box width={2} flexShrink={0} />
                                <box width={6} flexShrink={0}>
                                  <text fg={active() ? colors().base : colors().muted} wrapMode="none">
                                    {formatPercent(entry.item.tokens, bucket().tokens).padStart(6, " ")}
                                  </text>
                                </box>
                                <box width={2} flexShrink={0} />
                                <box width={9} flexShrink={0}>
                                  <text fg={active() ? colors().base : colors().faint} wrapMode="none">
                                    {formatChars(entry.item.chars).padStart(9, " ")}
                                  </text>
                                </box>
                              </box>
                            )
                          }}
                        </For>
                        <Show when={remaining() > 0}>
                          <box flexDirection="row" height={1}>
                            <box width={4} flexShrink={0} />
                            <text fg={colors().faint} wrapMode="none">
                              {clipText(`… +${remaining()} more · showing top ${visibleItems().length} of ${bucket().count}`, Math.max(8, layout().innerW - 5))}
                            </text>
                          </box>
                        </Show>
                      </Show>
                    </box>
                  )
                }}
              </Show>
            </box>

            {/* Context growth across steps */}
            <Show when={growth().steps.length > 0}>
              <box flexDirection="column" marginTop={1}>
                <box flexDirection="row" justifyContent="space-between" marginBottom={1} height={1}>
                  <text fg={colors().base} wrapMode="none">
                    <span style={{ fg: colors().accent }}>▸ </span>
                    <b>Context growth</b>
                  </text>
                  <text fg={colors().faint} wrapMode="none" flexShrink={0}>
                    {`${growth().steps.length} steps · ${growth().lastDelta !== null ? `${formatDelta(growth().lastDelta!)} last` : "no delta"}`}
                  </text>
                </box>

                <Show when={growth().spark}>
                  {(sparkAccessor) => {
                    const spark = () => sparkAccessor()
                    return (
                      <box flexDirection="row" height={1} marginBottom={1}>
                        <box width={17} flexShrink={0}>
                          <text fg={colors().muted} wrapMode="none">Prompt per step</text>
                        </box>
                        <box flexShrink={0}>
                          <text wrapMode="none">
                            <Index each={spark().chars.split("")}>
                              {(char, index) => (
                                <span
                                  style={{
                                    fg: index === spark().chars.length - 1
                                      ? pressureColor(colors(), summary().pressure)
                                      : colors().accent,
                                  }}
                                >
                                  {char()}
                                </span>
                              )}
                            </Index>
                          </text>
                        </box>
                        <box width={2} flexShrink={0} />
                        <box flexShrink={0}>
                          <text fg={colors().faint} wrapMode="none">
                            {`${formatTokens(spark().min)} → ${formatTokens(spark().max)}`}
                          </text>
                        </box>
                      </box>
                    )
                  }}
                </Show>

                <For each={growth().recent.slice(0, layout().recentSteps)}>
                  {(step) => {
                    const color = () => bucketColor(step.primary) ?? colors().muted
                    const cells = () => stepBarCells(step.delta, growth().maxAbsDelta, layout().stepBarCells)
                    return (
                      <box flexDirection="row" height={1}>
                        <box width={5} flexShrink={0}>
                          <text fg={colors().faint} wrapMode="none">{`#${step.seq}`.padStart(5, " ")}</text>
                        </box>
                        <box width={7} flexShrink={0}>
                          <text fg={step.delta < 0 ? colors().success : step.delta > 0 ? colors().base : colors().muted} wrapMode="none">
                            {formatDelta(step.delta).padStart(7, " ")}
                          </text>
                        </box>
                        <box width={2} flexShrink={0} />
                        <box width={layout().stepBarCells} flexShrink={0}>
                          <text wrapMode="none">
                            <span style={{ fg: color() }}>{"█".repeat(cells())}</span>
                            <span style={{ fg: colors().faint }}>{"░".repeat(Math.max(0, layout().stepBarCells - cells()))}</span>
                          </text>
                        </box>
                        <box width={2} flexShrink={0} />
                        <box width={9} flexShrink={0}>
                          <text fg={color()} wrapMode="none">
                            <b>{clipText(step.meta.short, 9)}</b>
                          </text>
                        </box>
                        <box width={2} flexShrink={0} />
                        <box width={stepLabelWidth()} flexShrink={0}>
                          <text fg={colors().muted} wrapMode="none">{clipText(step.label, stepLabelWidth())}</text>
                        </box>
                      </box>
                    )
                  }}
                </For>
              </box>
            </Show>

            {/* Window, cache and session diagnostics */}
            <box flexDirection="column" marginTop={1}>
              <box marginBottom={1} height={1}>
                <text fg={colors().base} wrapMode="none">
                  <span style={{ fg: colors().accent }}>▸ </span>
                  <b>Window & cache</b>
                </text>
              </box>
              <box flexDirection="row" gap={3}>
                <For each={statColumns()}>
                  {(column) => (
                    <StatColumn title={column.title} lines={column.lines} width={layout().statColW} c={colors()} />
                  )}
                </For>
              </box>
            </box>
          </Show>
        </box>
      </scrollbox>

      <box
        flexDirection="row"
        justifyContent="space-between"
        paddingLeft={layout().padX}
        paddingRight={layout().padX}
        marginTop={1}
        flexShrink={0}
        height={1}
      >
        <box flexDirection="row" flexShrink={1}>
          <text wrapMode="none" fg={colors().accent} flexShrink={0}>
            <b>{footerParts().active}</b>
          </text>
          <Show when={footerParts().rest}>
            <text wrapMode="none" fg={colors().muted}>{`  ·  ${footerParts().rest}`}</text>
          </Show>
        </box>
        <text fg={colors().muted} wrapMode="none" flexShrink={0}>{footerParts().right}</text>
      </box>
    </box>
  )
}

function openContextGraph(context: any) {
  const route = context.ui?.router?.current?.()
  if (!route || route.type !== "session") {
    context.ui?.toast?.show?.({ message: "Open a session first to inspect its context", variant: "warning" })
    return
  }
  const fallbackModel = context.ui?.model?.current?.() as ModelRef | undefined
  context.ui.dialog.show(() => (
    <ContextGraphDialog context={context} sessionID={route.sessionID} fallbackModel={fallbackModel} />
  ))
  context.ui.dialog.set({ size: "xlarge", centered: true })
}

export default Plugin.define({
  id: "context.graph",
  setup(context) {
    context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: COMMAND_ID,
          title: "Show context graph",
          description: "Visualize context usage, category breakdown, and growth for this session",
          group: "Session",
          palette: true,
          suggested: true,
          slash: { name: "context", aliases: ["ctx"] },
          run: () => openContextGraph(context),
        },
      ],
    }))
  },
})
