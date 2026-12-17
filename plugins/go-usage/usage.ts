export const windows = [
  { key: "rolling", label: "5h", icon: "◷" },
  { key: "weekly", label: "wk", icon: "◇" },
  { key: "monthly", label: "mo", icon: "◈" },
] as const

type WindowKey = (typeof windows)[number]["key"]
export type Meter = { percent: number; limited: boolean; resetsAt: number }
export type Limits = Record<WindowKey, Meter>

function payload(response: any) {
  // OpenCode clients can return the endpoint envelope or its data directly.
  return response?.data?.data ?? response?.data ?? response
}

export function readLimits(response: unknown): Limits | null {
  const go = payload(response)?.go
  if (!go) return null
  for (const { key } of windows) {
    const m = go[key]
    if (!Number.isFinite(m?.percent) || m.percent < 0 || m.percent > 100 ||
        typeof m.limited !== "boolean" || !Number.isFinite(m.resetsAt) || m.resetsAt <= 0) {
      return null
    }
  }
  return go
}

export function localTokens(response: unknown): number | null {
  const models = payload(response)?.models
  if (!Array.isArray(models)) return null
  let sum = 0
  for (const row of models) {
    if (row?.model?.providerID !== "opencode-go") continue
    const t = row.tokens
    for (const value of [t?.input, t?.output, t?.reasoning, t?.cache?.read, t?.cache?.write]) {
      if (!Number.isSafeInteger(value) || value < 0) return null
      sum += value
    }
  }
  return sum
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 })

export function formatTokens(total: number | null) {
  return total === null ? "—" : compact.format(total)
}

export function gauge(m: Meter) {
  const percent = m.percent
  const tone = m.limited || percent >= 95 ? "error" : percent >= 75 ? "warning" : "success"
  const cells = percent === 0 ? 0 : percent === 100 ? 14 : Math.min(13, Math.max(1, Math.round(percent * 0.14)))
  const label = percent > 0 && percent < 1 ? "<1" : Math.floor(percent).toString()
  return {
    tone,
    fill: "█".repeat(cells),
    rest: "░".repeat(14 - cells),
    value: (label + "%").padStart(4),
    marker: m.limited ? "!" : "↻",
  }
}

// A gap is an absent measurement. A dot is a measured zero.
const levels = "▁▂▃▄▅▆▇█"
export const historySize = 20

export function trend(previous: string, rolling: Meter | undefined) {
  const value = rolling?.percent
  const mark = value === undefined ? " " : value === 0 ? "·" : levels[Math.ceil(value * 8 / 100) - 1]
  return (previous + mark).slice(-historySize)
}

const two = (n: number) => String(n).padStart(2, "0")

export function resetText(at: number, now: number) {
  const date = new Date(at)
  const month = date.toLocaleString("en-US", { month: "short" })
  const stamp = month + " " + two(date.getDate()) + " " + two(date.getHours()) + ":" + two(date.getMinutes())
  const minutes = Math.ceil((at - now) / 60_000)
  const remaining = minutes <= 0 ? "due" : minutes < 60 ? minutes + "m"
    : minutes < 1440 ? Math.floor(minutes / 60) + "h" + two(minutes % 60) + "m"
    : Math.floor(minutes / 1440) + "d" + two(Math.floor(minutes / 60) % 24) + "h"
  return "↻ " + stamp + " " + remaining
}

// Let the two probes succeed independently. Never overlap slow requests or
// deliver late results to an unmounted sidebar.
export function poll<T>(load: () => Promise<T>, update: (value: T | null) => void, period: number) {
  let stopped = false
  let timer: ReturnType<typeof setTimeout>
  async function tick() {
    let result: T | null = null
    try {
      result = await load()
    } catch {
      // Keep service errors and account details out of the terminal.
    }
    if (stopped) return
    update(result)
    timer = setTimeout(tick, period)
  }
  void tick()
  return () => {
    stopped = true
    clearTimeout(timer)
  }
}
