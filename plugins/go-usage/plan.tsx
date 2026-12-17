import { For, Show, createMemo, createSignal, onCleanup } from "solid-js"
import { formatTokens, gauge, localTokens, poll, readLimits, resetTime, trend, windows, type Limits } from "./usage.ts"

export function GoUsage(props: { context: any }) {
  const api = props.context.client?.experimental
  const [limits, setLimits] = createSignal<Limits | null | undefined>(undefined)
  const [width, setWidth] = createSignal(28)
  const [history, setHistory] = createSignal("")
  const [total, setTotal] = createSignal<number | null>(null)
  const [now, setNow] = createSignal(Date.now())
  const [pinned, pin] = createSignal(false)
  const [hover, setHover] = createSignal("")

  onCleanup(poll(async () => readLimits(await api.usage.limits({})), value => {
    setLimits(value)
    setHistory(previous => trend(previous, value?.rolling))
  }, 60_000))
  onCleanup(poll(async () => localTokens(await api.session.stats({ tools: "none" })), setTotal, 300_000))
  const clock = setInterval(() => setNow(Date.now()), 15_000)
  onCleanup(() => clearInterval(clock))

  const colors = createMemo(() => {
    const t = props.context.theme.text
    return {
      accent: t.action?.primary?.base ?? t.base,
      info: t.feedback?.info?.base ?? t.base,
      success: t.feedback?.success?.base ?? t.base,
      warning: t.feedback?.warning?.base ?? t.base,
      error: t.feedback?.error?.base ?? t.base,
      muted: t.muted, faint: t.faint, base: t.base,
    }
  })
  const toggle = () => pin(value => !value)
  const amount = () => {
    const count = total()
    if (count === null) return "—"
    if (hover() === "total") return count.toLocaleString("en-US")
    return formatTokens(count)
  }
  const selected = () => windows.find(w => w.key === hover())

  return (
    <box flexDirection="column" onSizeChange={function (this: { width: number }) {
      if (this.width > 0) setWidth(this.width)
    }}>
      <box flexDirection="row" justifyContent="space-between">
        <text fg={colors().accent} onMouseDown={toggle}>
          <b>{hover() === "total" ? "▌ LOCAL" : pinned() ? "↻ RESETS" : "▌ GO PLAN"}</b>
        </text>
        <text wrapMode="none" onMouseOver={() => setHover("total")} onMouseOut={() => setHover("")}>
          <span fg={colors().base}><b>{amount()}</b></span>
          <span fg={colors().muted}>{hover() === "total" ? "" : width() < 26 ? " tok" : " tokens"}</span>
        </text>
      </box>
      <Show when={limits()} fallback={
        <text fg={colors().muted}>{limits() === undefined ? "Loading usage…" : "Go limits unavailable"}</text>
      }>
        {(data) => {
          const focus = () => selected()?.key ?? "rolling"
          const reset = createMemo(() => resetTime(data()[focus()].resetsAt, now()))
          const graph = () => history().slice(-Math.max(1, width() - 14))
          const hasGraph = () => graph().replaceAll(" ", "").length >= 2
          return (
            <>
              <box flexDirection="column" marginTop={1}>
                <For each={windows}>
                  {({ key, label, tone }) => {
                    const bar = createMemo(() => gauge(data()[key], Math.max(1, width() - 12)))
                    const color = () => colors()[bar().alert ?? tone]
                    const time = createMemo(() => resetTime(data()[key].resetsAt, now(), width() < 25))
                    const track = () => pinned() ? time().stamp : bar().fill
                    return (
                      <text
                        wrapMode="none"
                        onMouseOver={() => setHover(key)}
                        onMouseOut={() => setHover("")}
                        onMouseDown={toggle}
                      >
                        <span fg={hover() === key || data()[key].limited ? color() : colors().base}>{label.padEnd(6)}</span>
                        <span fg={color()}>{track()}</span>
                        <span fg={colors().faint}>{pinned() ? "" : bar().rest}</span>
                        <span fg={color()}>{pinned()
                          ? time().remaining.padStart(width() - 6 - time().stamp.length)
                          : "  " + bar().value}</span>
                      </text>
                    )
                  }}
                </For>
              </box>
              <box flexDirection="row" justifyContent="space-between" marginTop={1}>
                <Show when={pinned()} fallback={
                  <>
                    <text fg={colors().muted}>{selected() ? reset().stamp : hasGraph() ? "5h" : "5h reset"}</text>
                    <Show when={!selected() && hasGraph()}>
                      <text fg={colors().info}>{graph()}</text>
                    </Show>
                    <text fg={colors().base}>{"↻ " + reset().remaining}</text>
                  </>
                }>
                  <text fg={colors().muted} onMouseDown={toggle}>{"‹ Usage"}</text>
                  <Show when={hasGraph()}>
                    <text fg={colors().info}>{"5h " + graph()}</text>
                  </Show>
                </Show>
              </box>
            </>
          )
        }}
      </Show>
    </box>
  )
}
