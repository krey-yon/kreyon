import { For, Show, createMemo, createSignal, onCleanup } from "solid-js"
import { formatTokens, gauge, historySize, localTokens, poll, readLimits, resetText, trend, windows, type Limits } from "./usage.ts"

export function GoUsage(props: { context: any }) {
  const api = props.context.client?.experimental
  const [limits, setLimits] = createSignal<Limits | null | undefined>(undefined)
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
  return (
    <box flexDirection="column">
      <box flexDirection="row" justifyContent="space-between">
        <text fg={colors().accent} onMouseDown={toggle}>{pinned() ? "◆ GO ↻" : "◆ GO"}</text>
        <text fg={colors().info} onMouseOver={() => setHover("total")} onMouseOut={() => setHover("")}>
          {hover() === "total" ? "Σ " + (total()?.toLocaleString("en-US") ?? "—") : "Σ " + formatTokens(total()) + " tok · local"}
        </text>
      </box>
      <Show when={limits()} fallback={
        <text fg={colors().muted}>{limits() === undefined ? "◌ …" : "○ Go limits unavailable"}</text>
      }>
        {(data) => (
          <For each={windows}>
            {({ key, label, icon }) => {
              const bar = createMemo(() => gauge(data()[key]))
              const detail = () => pinned() || hover() === key
              return (
                <text
                  onMouseOver={() => setHover(key)}
                  onMouseOut={() => setHover("")}
                  onMouseDown={toggle}
                >
                  <span fg={colors().info}>{icon + " " + label + " "}</span>
                  <span fg={colors()[bar().tone]}>{detail() ? resetText(data()[key].resetsAt, now()) : bar().fill}</span>
                  <span fg={colors().faint}>{detail() ? "" : bar().rest}</span>
                  <span fg={colors().base}>{detail() ? "" : " " + bar().value}</span>
                  <span fg={colors()[bar().tone]}>{detail() ? "" : " " + bar().marker}</span>
                </text>
              )
            }}
          </For>
        )}
      </Show>
      <Show when={limits()}>
        <text>
          <span fg={colors().accent}>{"∿ 5h "}</span>
          <span fg={colors().faint}>{"┄".repeat(historySize - history().length)}</span>
          <span fg={colors().info}>{history()}</span>
          <span fg={colors().accent}>{" ◀"}</span>
        </text>
      </Show>
    </box>
  )
}
