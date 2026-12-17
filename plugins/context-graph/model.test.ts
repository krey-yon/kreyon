import test from "node:test"
import assert from "node:assert/strict"
import {
  buildBar,
  buildDiagnostics,
  buildGrowth,
  categoryMeta,
  clipText,
  computeSummary,
  formatBytes,
  formatChars,
  formatDelta,
  formatHitRate,
  formatPercent,
  formatPercentValue,
  formatTokens,
  fullModelId,
  humanizeModel,
  miniBarCells,
  oneLine,
  prepareBuckets,
  pressureFor,
  stepBarCells,
  type UsageData,
} from "./model.ts"

test("formatTokens matches the screenshot-style compact notation", () => {
  assert.equal(formatTokens(0), "0")
  assert.equal(formatTokens(304), "304")
  assert.equal(formatTokens(1000), "1k")
  assert.equal(formatTokens(2300), "2.3k")
  assert.equal(formatTokens(20_000), "20k")
  assert.equal(formatTokens(53_100), "53.1k")
  assert.equal(formatTokens(359_036), "359k")
  assert.equal(formatTokens(1_000_000), "1m")
  assert.equal(formatTokens(1_250_000), "1.3m")
  assert.equal(formatTokens(-5), "0")
  assert.equal(formatTokens(Number.NaN), "0")
})

test("formatPercent shows one decimal, trims zeros, and handles tiny nonzero values", () => {
  assert.equal(formatPercentValue(5), "5%")
  assert.equal(formatPercentValue(35.94), "35.9%")
  assert.equal(formatPercentValue(0.62), "0.6%")
  assert.equal(formatPercentValue(0.04), "<0.1%")
  assert.equal(formatPercentValue(0), "0%")
  assert.equal(formatPercent(53_100, 1_000_000), "5.3%")
  assert.equal(formatPercent(10, 0), "0%")
})

test("bytes, chars and deltas format cleanly", () => {
  assert.equal(formatBytes(119_877), "117.1 KB")
  assert.equal(formatBytes(512), "512 B")
  assert.equal(formatChars(0), "—")
  assert.equal(formatChars(864_286), "844 KB")
  assert.equal(formatDelta(9400), "+9.4k")
  assert.equal(formatDelta(-12_000), "-12k")
  assert.equal(formatDelta(0), "0")
})

test("clipText collapses whitespace and truncates with an ellipsis", () => {
  assert.equal(oneLine("a\n\tb   c"), "a b c")
  assert.equal(clipText("hello world", 5), "hell…")
  assert.equal(clipText("hello", 5), "hello")
  assert.equal(clipText("hello", 1), "…")
  assert.equal(clipText("hello", 0), "")
  assert.equal(clipText("a\nb", 10), "a b")
})

test("categoryMeta maps every API bucket and falls back for unknown ids", () => {
  assert.equal(categoryMeta("cm_catalog").label, "Tools & codemode")
  assert.equal(categoryMeta("shell").label, "Shell output")
  assert.equal(categoryMeta("agents_local").label, "Project instructions")
  assert.equal(categoryMeta("media").label, "Images & media")
  assert.equal(categoryMeta("baseline").label, "System prompt")
  const unknown = categoryMeta("custom_source")
  assert.equal(unknown.label, "Custom Source")
  assert.equal(unknown.short, "Custom")
})

test("humanizeModel creates readable model names", () => {
  assert.equal(humanizeModel("deepseek-v4.1-flash"), "DeepSeek V4.1 Flash")
  assert.equal(humanizeModel("claude-fable-5-2"), "Claude Fable 5.2")
  assert.equal(humanizeModel("claude-opus-5-5"), "Claude Opus 5.5")
  assert.equal(humanizeModel("gpt-5.2-codex"), "GPT-5.2 Codex")
  assert.equal(humanizeModel("qwen3-coder"), "Qwen3 Coder")
  assert.equal(humanizeModel(""), "Current model")
})

test("fullModelId combines provider and id", () => {
  assert.equal(fullModelId({ providerID: "opencode-go", id: "deepseek-v4.1-flash" }), "opencode-go/deepseek-v4.1-flash")
  assert.equal(fullModelId({ id: "solo" }), "solo")
  assert.equal(fullModelId(undefined), "model not reported")
})

test("pressureFor warns at 60 and goes critical at the compaction trigger", () => {
  assert.equal(pressureFor(59.9, 85), "ok")
  assert.equal(pressureFor(60, 85), "warn")
  assert.equal(pressureFor(85, 85), "critical")
  assert.equal(pressureFor(90, 95), "warn")
  assert.equal(pressureFor(95, 95), "critical")
  assert.equal(pressureFor(85), "critical")
})

const sample: UsageData = {
  sessionID: "ses_test",
  throughSeq: 197,
  compacted: false,
  compactionCount: 0,
  estimatedTotal: 339_495,
  window: {
    measured: 359_036,
    limit: 1_000_000,
    compactionTrigger: 850_000,
    reserve: 150_000,
    lastOutput: 444,
    lastReasoning: 421,
    model: { id: "deepseek-v4.1-flash", providerID: "opencode-go", variant: "max" },
  },
  cache: {
    last: { input: 8700, cacheRead: 350_336, cacheWrite: 0 },
    session: { input: 353_189, cacheRead: 2_492_928, cacheWrite: 0 },
    misses: 0,
  },
  media: { count: 1, bytes: 119_877 },
  prompt: { source: "live", system: [], tools: [] },
  buckets: [
    { id: "chat", tokens: 63, count: 2, items: [{ id: "b", label: "now", tokens: 1, chars: 3 }] },
    {
      id: "shell",
      tokens: 48_546,
      count: 21,
      items: [
        { id: "s2", label: "smaller", tokens: 100, chars: 20, ref: { kind: "part", toolName: "shell" } },
        { id: "s1", label: "strings ...\nmore", tokens: 18_650, chars: 50_542, ref: { kind: "part", toolName: "shell" } },
      ],
    },
    { id: "zero", tokens: 0, count: 1, items: [{ id: "z", label: "zero", tokens: 0, chars: 0 }] },
    {
      id: "cm_catalog",
      tokens: 247_767,
      count: 2,
      items: [
        { id: "t", label: "Tool definitions (304)", tokens: 246_939, chars: 864_286, ref: { kind: "tools" } },
        { id: "c", label: "codemode", tokens: 828, chars: 2897, ref: { kind: "instruction" } },
      ],
    },
    { id: "custom_bucket", tokens: 43_119, count: 1, items: [{ id: "x", label: "extra", tokens: 43_119, chars: 1000 }] },
  ],
  steps: [
    { seq: 1, prompt: 291_513, delta: 5515, primary: "shell", label: "one\nline" },
    { seq: 2, prompt: 300_167, delta: 8654, primary: "codemode", label: "webfetch" },
    { seq: 3, prompt: 359_036, delta: 9423, primary: "shell", label: "last step" },
  ],
}

test("computeSummary prefers measured tokens, falls back to estimate, and exposes the compaction point", () => {
  const summary = computeSummary(sample)
  assert.equal(summary.measured, 359_036)
  assert.equal(summary.estimatedTotal, 339_495)
  assert.equal(summary.gaugeTokens, 359_036)
  assert.equal(summary.limit, 1_000_000)
  assert.ok(Math.abs(summary.percent - 35.9036) < 1e-9)
  assert.equal(summary.pressure, "ok")
  assert.equal(summary.free, 640_964)
  assert.equal(summary.compactionTrigger, 850_000)
  assert.equal(summary.compactionPercent, 85)
  assert.equal(summary.modelName, "DeepSeek V4.1 Flash")
  assert.equal(summary.fullModel, "opencode-go/deepseek-v4.1-flash")
  assert.equal(summary.variant, "max")
  assert.equal(summary.measuredIsFallback, false)

  const noMeasurement = computeSummary({
    ...sample,
    window: { ...sample.window, measured: 0 },
    prompt: { source: "estimated", system: [], tools: [] },
  })
  assert.equal(noMeasurement.gaugeTokens, 339_495)
  assert.equal(noMeasurement.measuredIsFallback, true)
  assert.equal(noMeasurement.source, "estimated")
})

test("computeSummary is safe with missing or invalid data", () => {
  const summary = computeSummary(null, { providerID: "p", id: "fallback-model" })
  assert.equal(summary.gaugeTokens, 0)
  assert.equal(summary.limit, 1)
  assert.equal(summary.percent, 0)
  assert.equal(summary.pressure, "ok")
  assert.equal(summary.fullModel, "p/fallback-model")
  assert.equal(summary.modelName, "Fallback Model")
})

test("prepareBuckets drops zero buckets, sorts by tokens, sorts items and normalizes text", () => {
  const buckets = prepareBuckets(sample)
  assert.deepEqual(buckets.map((bucket) => bucket.id), ["cm_catalog", "shell", "custom_bucket", "chat"])
  const shell = buckets.find((bucket) => bucket.id === "shell")!
  assert.equal(shell.meta.label, "Shell output")
  assert.equal(shell.count, 21)
  assert.deepEqual(shell.items.map((item) => item.id), ["s1", "s2"])
  assert.equal(shell.items[0].label, "strings ... more")
  assert.equal(buckets.find((bucket) => bucket.id === "custom_bucket")!.meta.label, "Custom Bucket")
})

test("buildBar apportions every cell across buckets and free space", () => {
  const buckets = prepareBuckets(sample)
  const bar = buildBar(buckets, 1_000_000, 50)
  assert.equal(bar.segments.reduce((sum, segment) => sum + segment.cells, 0) + bar.free.cells, 50)
  assert.equal(bar.free.tokens, 660_505)
  assert.ok(bar.free.cells > 0)
  assert.equal(bar.segments[0].id, "cm_catalog")
  assert.equal(bar.segments[0].cells, 12)
})

test("buildBar handles empty, full and over-limit windows", () => {
  const empty = buildBar([], 1000, 20)
  assert.equal(empty.cells, 20)
  assert.equal(empty.segments.length, 0)
  assert.equal(empty.free.cells, 20)

  const full = buildBar([{ id: "a", meta: categoryMeta("chat"), tokens: 2000 }], 1000, 20)
  assert.equal(full.segments.length, 1)
  assert.equal(full.segments[0].cells, 20)
  assert.equal(full.free.cells, 0)

  const tiny = buildBar(
    [
      { id: "a", meta: categoryMeta("chat"), tokens: 1 },
      { id: "b", meta: categoryMeta("shell"), tokens: 1 },
      { id: "c", meta: categoryMeta("files"), tokens: 1 },
    ],
    3,
    3,
  )
  assert.equal(tiny.segments.length, 3)
  assert.equal(tiny.segments.every((segment) => segment.cells === 1), true)
  assert.equal(tiny.free.cells, 0)

  const zero = buildBar([], 0, 10)
  assert.equal(zero.free.cells, 10)
})

test("miniBarCells and stepBarCells keep small nonzero values visible", () => {
  assert.equal(miniBarCells(0, 100, 12), 0)
  assert.equal(miniBarCells(1, 100, 12), 1)
  assert.equal(miniBarCells(50, 100, 12), 6)
  assert.equal(miniBarCells(100, 100, 12), 12)
  assert.equal(miniBarCells(200, 100, 12), 12)
  assert.equal(stepBarCells(0, 100, 16), 0)
  assert.equal(stepBarCells(1, 100, 16), 1)
  assert.equal(stepBarCells(-100, 100, 16), 16)
})

test("buildGrowth makes a sparkline, recent step list and signed delta bars", () => {
  const growth = buildGrowth(sample, 24)
  assert.equal(growth.steps.length, 3)
  assert.equal(growth.recent[0].seq, 3)
  assert.equal(growth.recent[0].label, "last step")
  assert.equal(growth.lastDelta, 9423)
  assert.equal(growth.maxAbsDelta, 9423)
  assert.equal(growth.spark!.min, 291_513)
  assert.equal(growth.spark!.max, 359_036)
  assert.equal(growth.spark!.chars.length, 3)
  assert.equal(growth.spark!.chars[0], "▁")
  assert.equal(growth.spark!.chars[2], "█")

  const flat = buildGrowth({ steps: [{ seq: 1, prompt: 100, delta: 0, label: "only" }] })
  assert.equal(flat.spark!.chars, "▄")
  assert.equal(buildGrowth({ steps: [] }).spark, null)
  assert.equal(buildGrowth(null).lastDelta, null)
})

test("buildDiagnostics reports cache hit rates, media and compactions", () => {
  const diagnostics = buildDiagnostics(sample)
  assert.ok(Math.abs(diagnostics.cacheHitLast! - 97.576) < 0.01)
  assert.equal(diagnostics.lastInput, 8700)
  assert.equal(diagnostics.lastRead, 350_336)
  assert.equal(diagnostics.sessionRead, 2_492_928)
  assert.equal(diagnostics.mediaCount, 1)
  assert.equal(diagnostics.mediaBytes, 119_877)
  assert.equal(diagnostics.stepCount, 3)
  assert.equal(diagnostics.throughSeq, 197)
  assert.equal(diagnostics.promptSource, "live")
  const empty = buildDiagnostics(null)
  assert.equal(empty.cacheHitLast, null)
  assert.equal(formatHitRate(empty.cacheHitLast), "—")
  assert.equal(formatHitRate(97.576), "97.6%")
})
