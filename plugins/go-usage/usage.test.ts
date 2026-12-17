import { describe, expect, test } from "bun:test"
import { gauge, localTokens, poll, readLimits, resetTime, trend } from "./usage.ts"

const meter = { percent: 42, limited: false, resetsAt: Date.UTC(2027, 1, 1) }
const go = { rolling: meter, weekly: meter, monthly: meter }

describe("OpenCode usage", () => {
  test("reads native responses and transport envelopes", () => {
    for (const response of [{ go }, { data: { go } }, { data: { data: { go } } }]) {
      expect(readLimits(response)).toEqual(go)
    }
    expect(readLimits({ data: null })).toBeNull()
    expect(readLimits({ go: { ...go, weekly: undefined } })).toBeNull()
    expect(readLimits({ go: { ...go, monthly: { ...meter, percent: NaN } } })).toBeNull()
  })

  test("counts only local Go activity, including reasoning and cache exactly once", () => {
    const row = (providerID: string) => ({
      model: { providerID },
      tokens: { input: 15, output: 6, reasoning: 3, cache: { read: 40, write: 2 } },
    })
    const models = [row("opencode-go"), row("opencode"), row("opencode-go")]
    expect(localTokens({ data: { models } })).toBe(132)
    expect(localTokens({ models: [] })).toBe(0)
    expect(localTokens(null)).toBeNull()
    expect(localTokens({ models: [{ model: row("opencode-go").model }] })).toBeNull()
  })

  test("keeps the scale aligned across sidebar widths and distinguishes full usage", () => {
    for (const width of [12, 16, 20]) {
      for (const percent of [0, 0.1, 1, 42, 99.9, 100]) {
        const bar = gauge({ ...meter, percent }, width)
        expect(bar.fill.length + bar.rest.length).toBe(width)
        expect(bar.value.length).toBe(4)
        expect(bar.fill === "━".repeat(width)).toBe(percent === 100)
        expect(bar.fill === "").toBe(percent === 0)
      }
    }
    expect(gauge({ ...meter, percent: 80 }).alert).toBe("warning")
    expect(gauge({ ...meter, limited: true }).alert).toBe("error")
  })

  test("shows local clock and remaining time within the card width", () => {
    const at = new Date(2026, 11, 23, 6, 4).getTime()
    for (const [minutes, text] of [[-1, "due"], [1, "1m"], [60, "1h00m"], [31 * 1440 + 60, "31d01h"]] as const) {
      const detail = resetTime(at, at - minutes * 60_000)
      expect(detail).toEqual({ stamp: "Dec 23 06:04", remaining: text })
      const narrow = resetTime(at, at - minutes * 60_000, true)
      expect(6 + narrow.stamp.length + 1 + narrow.remaining.length).toBeLessThanOrEqual(24)
    }
  })

  test("plots real readings from left to right and rolls off the oldest", () => {
    let history = trend("", { ...meter, percent: 0 })
    history = trend(history, undefined)
    for (const percent of [1, 50, 100]) history = trend(history, { ...meter, percent })
    expect(history).toBe("· ▁▄█")
    expect(trend("▁" + "▄".repeat(19), { ...meter, percent: 100 })).toBe("▄".repeat(19) + "█")
  })

  test("ignores results delivered after disposal", async () => {
    const seen: unknown[] = []
    const stop = poll(async () => go, value => seen.push(value), 1000)
    stop()
    await Promise.resolve()
    expect(seen).toEqual([])
  })
})
