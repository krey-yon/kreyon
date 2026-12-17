/**
 * Pure data shaping for the /context dialog. The TUI component only renders
 * these values; all sorting, scaling, formatting and fallbacks live here so
 * they can be tested without an OpenCode runtime.
 */

export type Pressure = "ok" | "warn" | "critical"

export interface ModelRef {
  id?: string
  providerID?: string
  variant?: string
}

export interface CategoryMeta {
  id: string
  label: string
  short: string
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  cm_catalog: { id: "cm_catalog", label: "Tools & codemode", short: "Tools" },
  shell: { id: "shell", label: "Shell output", short: "Shell" },
  codemode: { id: "codemode", label: "CodeMode & web", short: "CodeMode" },
  skills: { id: "skills", label: "Skills", short: "Skills" },
  agents_local: { id: "agents_local", label: "Project instructions", short: "Project" },
  agents_global: { id: "agents_global", label: "Global instructions", short: "Global" },
  agents: { id: "agents", label: "Agents & tasks", short: "Agents" },
  files: { id: "files", label: "File reads", short: "Files" },
  reasoning: { id: "reasoning", label: "Reasoning", short: "Thinking" },
  media: { id: "media", label: "Images & media", short: "Media" },
  mcp: { id: "mcp", label: "MCP instructions", short: "MCP" },
  baseline: { id: "baseline", label: "System prompt", short: "System" },
  chat: { id: "chat", label: "Conversation", short: "Chat" },
  compaction: { id: "compaction", label: "Compaction", short: "Compact" },
  notices: { id: "notices", label: "Notices", short: "Notices" },
}

export interface UsageRef {
  kind?: string
  source?: string
  messageID?: string
  partID?: string
  index?: number
  name?: string
  toolName?: string
}

export interface UsageBucketItem {
  id?: string
  label?: string
  tokens?: number
  chars?: number
  ref?: UsageRef
  inTok?: number
  outTok?: number
}

export interface UsageBucket {
  id?: string
  tokens?: number
  count?: number
  items?: UsageBucketItem[]
  inTok?: number
  outTok?: number
}

export interface UsageCacheTokens {
  input?: number
  cacheRead?: number
  cacheWrite?: number
}

export interface UsageCache {
  last?: UsageCacheTokens
  session?: UsageCacheTokens
  misses?: number
}

export interface UsageMedia {
  count?: number
  bytes?: number
  dims?: Array<{ width?: number; height?: number; mime?: string }>
}

export interface UsagePromptPart {
  label?: string
  source?: string
  chars?: number
  tokens?: number
}

export interface UsagePrompt {
  source?: string
  system?: UsagePromptPart[]
  tools?: UsagePromptPart[]
}

export interface UsageWindow {
  measured?: number
  limit?: number
  compactionTrigger?: number
  reserve?: number
  lastOutput?: number
  lastReasoning?: number
  model?: ModelRef
}

export interface UsageStep {
  seq?: number
  messageID?: string
  prompt?: number
  input?: number
  output?: number
  reasoning?: number
  cacheRead?: number
  cacheWrite?: number
  delta?: number
  primary?: string
  label?: string
}

export interface UsageData {
  sessionID?: string
  throughSeq?: number
  compacted?: boolean
  compactionCount?: number
  estimatedTotal?: number
  window?: UsageWindow
  cache?: UsageCache
  media?: UsageMedia
  prompt?: UsagePrompt
  buckets?: UsageBucket[]
  steps?: UsageStep[]
}

export interface Summary {
  measured: number
  estimatedTotal: number
  gaugeTokens: number
  limit: number
  percent: number
  pressure: Pressure
  free: number
  compactionTrigger: number | null
  compactionPercent: number | null
  modelName: string
  fullModel: string
  variant?: string
  source: "live" | "estimated"
  measuredIsFallback: boolean
}

export interface BucketItemView {
  id: string
  label: string
  tokens: number
  chars: number
  ref?: UsageRef
}

export interface BucketView {
  id: string
  meta: CategoryMeta
  tokens: number
  count: number
  items: BucketItemView[]
  inTok: number
  outTok: number
}

export interface BarSegment {
  id: string
  label: string
  meta: CategoryMeta
  tokens: number
  cells: number
}

export interface Bar {
  cells: number
  segments: BarSegment[]
  free: { cells: number; tokens: number }
}

export interface StepView {
  seq: number
  prompt: number
  delta: number
  primary: string
  meta: CategoryMeta
  label: string
}

export interface Growth {
  steps: StepView[]
  recent: StepView[]
  maxAbsDelta: number
  spark: {
    chars: string
    levels: number[]
    min: number
    max: number
    count: number
  } | null
  lastDelta: number | null
}

export interface Diagnostics {
  cacheHitLast: number | null
  cacheHitSession: number | null
  lastInput: number
  lastRead: number
  lastWrite: number
  sessionInput: number
  sessionRead: number
  sessionWrite: number
  misses: number
  mediaCount: number
  mediaBytes: number
  compactions: number
  compacted: boolean
  throughSeq: number
  stepCount: number
  promptSource: "live" | "estimated"
}

const SPARK_CHARS = ["▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"]

function finite(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0
}

function nonNeg(value: unknown): number {
  const n = finite(value)
  return n > 0 ? Math.floor(n) : 0
}

function trimFixed(value: number, digits: number): string {
  return value.toFixed(digits).replace(/\.0+$/, "")
}

export function formatTokens(tokens: number): string {
  const n = nonNeg(tokens)
  if (n >= 1_000_000) return `${trimFixed(n / 1_000_000, 1)}m`
  if (n >= 1000) {
    const scaled = n / 1000
    if (Math.round(scaled * 10) >= 9999.5) return `${trimFixed(n / 1_000_000, 1)}m`
    return `${trimFixed(scaled, 1)}k`
  }
  return String(n)
}

export function formatPercentValue(raw: number): string {
  const value = finite(raw)
  if (value > 0 && value < 0.05) return "<0.1%"
  if (value < 0) return "0%"
  return `${trimFixed(value, 1)}%`
}

export function formatPercent(tokens: number, limit: number): string {
  const safeLimit = nonNeg(limit)
  if (safeLimit <= 0) return "0%"
  return formatPercentValue((nonNeg(tokens) / safeLimit) * 100)
}

export function formatBytes(bytes: number): string {
  const n = nonNeg(bytes)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${trimFixed(n / 1024, 1)} KB`
  if (n < 1024 * 1024 * 1024) return `${trimFixed(n / (1024 * 1024), 1)} MB`
  return `${trimFixed(n / (1024 * 1024 * 1024), 1)} GB`
}

export function formatChars(chars: number): string {
  const n = nonNeg(chars)
  return n > 0 ? formatBytes(n) : "—"
}

export function formatDelta(delta: number): string {
  const n = Math.trunc(finite(delta))
  if (n === 0) return "0"
  return `${n > 0 ? "+" : "-"}${formatTokens(Math.abs(n))}`
}

export function oneLine(text: unknown): string {
  return String(text ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function clipText(text: unknown, width: number): string {
  const max = Math.max(0, Math.floor(finite(width)))
  const value = Array.from(oneLine(text))
  if (max === 0) return ""
  if (value.length <= max) return value.join("")
  if (max === 1) return "…"
  return `${value.slice(0, max - 1).join("")}…`
}

export function categoryMeta(id: string): CategoryMeta {
  const key = oneLine(id)
  const known = CATEGORY_META[key]
  if (known) return known
  const label = key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim()
  const safe = label || "Other"
  return {
    id: key || "unknown",
    label: safe,
    short: clipText(safe.split(" ")[0] ?? safe, 9),
  }
}

const BRANDS: Record<string, string> = {
  claude: "Claude",
  deepseek: "DeepSeek",
  gpt: "GPT",
  gemini: "Gemini",
  qwen: "Qwen",
  glm: "GLM",
  kimi: "Kimi",
  grok: "Grok",
  llama: "Llama",
  mistral: "Mistral",
  cursor: "Cursor",
  fable: "Fable",
  opus: "Opus",
  sonnet: "Sonnet",
  haiku: "Haiku",
}

function cap(word: string): string {
  if (!word) return word
  return word[0].toUpperCase() + word.slice(1)
}

export function humanizeModel(id: unknown): string {
  const raw = oneLine(id)
  if (!raw) return "Current model"
  const parts = raw.split(/[-_/:\s]+/).filter(Boolean)
  const out: string[] = []
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index]
    const lower = part.toLowerCase()
    let token: string
    if (/^\d+$/.test(part)) {
      const numbers = [part]
      while (index + 1 < parts.length && /^\d+$/.test(parts[index + 1])) {
        numbers.push(parts[++index])
      }
      token = numbers.join(".")
    } else if (/^v\d+(?:\.\d+)*$/i.test(part)) {
      token = `V${part.slice(1)}`
    } else if (/^[a-z]+\d+(?:\.\d+)*$/i.test(part)) {
      const match = /^([a-z]+)(\d.*)$/i.exec(part)!
      token = `${BRANDS[match[1].toLowerCase()] ?? cap(match[1])}${match[2]}`
    } else if (BRANDS[lower]) {
      token = BRANDS[lower]
    } else if (/^\d/.test(part)) {
      token = part
    } else {
      token = cap(part)
    }
    if (out.length > 0 && out[out.length - 1] === "GPT" && /^\d/.test(token)) {
      out[out.length - 1] = `GPT-${token}`
    } else {
      out.push(token)
    }
  }
  return out.join(" ") || "Current model"
}

export function fullModelId(ref: ModelRef | undefined): string {
  const id = oneLine(ref?.id)
  const provider = oneLine(ref?.providerID)
  if (provider && id) return `${provider}/${id}`
  if (id) return id
  return "model not reported"
}

function cacheHitRate(tokens: UsageCacheTokens | undefined): number | null {
  const read = nonNeg(tokens?.cacheRead)
  const input = nonNeg(tokens?.input)
  const write = nonNeg(tokens?.cacheWrite)
  const total = input + read + write
  if (total <= 0) return null
  return (read / total) * 100
}

export function pressureFor(percent: number, compactionPercent?: number | null): Pressure {
  const value = finite(percent)
  const criticalAt = typeof compactionPercent === "number" && Number.isFinite(compactionPercent) && compactionPercent > 0
    ? compactionPercent
    : 85
  if (value >= criticalAt) return "critical"
  if (value >= 60) return "warn"
  return "ok"
}

export function bucketTokenSum(buckets: UsageBucket[] | undefined): number {
  if (!Array.isArray(buckets)) return 0
  return buckets.reduce((sum, bucket) => sum + nonNeg(bucket?.tokens), 0)
}

export function computeSummary(data: UsageData | null | undefined, fallbackModel?: ModelRef): Summary {
  const window = data?.window ?? {}
  const measured = nonNeg(window.measured)
  const sum = bucketTokenSum(data?.buckets)
  const reportedEstimate = nonNeg(data?.estimatedTotal)
  const estimatedTotal = reportedEstimate > 0 ? reportedEstimate : sum
  const gaugeTokens = measured > 0 ? measured : estimatedTotal
  const rawLimit = nonNeg(window.limit)
  const limit = rawLimit > 0 ? rawLimit : Math.max(gaugeTokens, estimatedTotal, 1)
  const percent = limit > 0 ? (gaugeTokens / limit) * 100 : 0
  const trigger = nonNeg(window.compactionTrigger)
  const compactionTrigger = trigger > 0 ? trigger : null
  const compactionPercent = compactionTrigger !== null ? (compactionTrigger / limit) * 100 : null
  const ref = window.model ?? fallbackModel
  const variant = oneLine(ref?.variant) || undefined
  return {
    measured,
    estimatedTotal,
    gaugeTokens,
    limit,
    percent,
    pressure: pressureFor(percent, compactionPercent),
    free: Math.max(0, limit - gaugeTokens),
    compactionTrigger,
    compactionPercent,
    modelName: humanizeModel(ref?.id),
    fullModel: fullModelId(ref),
    variant,
    source: data?.prompt?.source === "estimated" ? "estimated" : "live",
    measuredIsFallback: measured <= 0,
  }
}

export function prepareBuckets(data: UsageData | null | undefined): BucketView[] {
  const raw = Array.isArray(data?.buckets) ? data!.buckets! : []
  const prepared = raw.map((bucket, index) => {
    const id = oneLine(bucket?.id) || "unknown"
    const tokens = nonNeg(bucket?.tokens)
    const items = (Array.isArray(bucket?.items) ? bucket!.items! : [])
      .map((item, itemIndex): BucketItemView => ({
        id: oneLine(item?.id) || `${id}:${itemIndex}`,
        label: oneLine(item?.label) || "(unnamed item)",
        tokens: nonNeg(item?.tokens),
        chars: nonNeg(item?.chars),
        ref: item?.ref,
      }))
      .filter((item) => item.tokens > 0)
      .map((item, itemIndex) => ({ item, itemIndex }))
      .sort((a, b) => b.item.tokens - a.item.tokens || a.itemIndex - b.itemIndex)
      .map(({ item }) => item)
    const reportedCount = nonNeg(bucket?.count)
    return {
      order: index,
      view: {
        id,
        meta: categoryMeta(id),
        tokens,
        count: Math.max(reportedCount, items.length),
        items,
        inTok: nonNeg(bucket?.inTok),
        outTok: nonNeg(bucket?.outTok),
      } satisfies BucketView,
    }
  })
  return prepared
    .filter(({ view }) => view.tokens > 0)
    .sort((a, b) => b.view.tokens - a.view.tokens || a.order - b.order)
    .map(({ view }) => view)
}

/**
 * Apportion `cells` across category weights plus free space using the largest
 * remainder method. Free space is the final slot so ties favour categories.
 */
export function buildBar(
  buckets: Array<Pick<BucketView, "id" | "meta" | "tokens">>,
  limit: number,
  cells: number,
): Bar {
  const totalCells = Math.max(0, Math.floor(finite(cells)))
  const safeLimit = Math.max(0, Math.floor(finite(limit)))
  const weights = buckets.map((bucket) => ({ bucket, weight: nonNeg(bucket.tokens) })).filter(({ weight }) => weight > 0)
  const used = weights.reduce((sum, entry) => sum + entry.weight, 0)
  const freeTokens = Math.max(0, safeLimit - used)
  if (totalCells === 0) {
    return { cells: 0, segments: [], free: { cells: 0, tokens: freeTokens } }
  }
  const totalWeight = used + freeTokens
  if (totalWeight <= 0) {
    return {
      cells: totalCells,
      segments: [],
      free: { cells: totalCells, tokens: 0 },
    }
  }
  const slots = [...weights.map((entry) => ({ id: entry.bucket.id, weight: entry.weight, free: false, bucket: entry.bucket }))]
  if (freeTokens > 0 || slots.length === 0) {
    slots.push({ id: "__free__", weight: freeTokens, free: true, bucket: undefined })
  }
  const quotas = slots.map((slot) => (slot.weight / totalWeight) * totalCells)
  const counts = quotas.map((quota) => Math.floor(quota + 1e-9))
  let remaining = totalCells - counts.reduce((sum, count) => sum + count, 0)
  const order = quotas
    .map((quota, index) => ({ index, fraction: quota - Math.floor(quota + 1e-9) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
  let cursor = 0
  while (remaining > 0) {
    counts[order[cursor % order.length].index] += 1
    remaining -= 1
    cursor += 1
  }
  const segments: BarSegment[] = []
  let freeCells = 0
  slots.forEach((slot, index) => {
    const count = counts[index]
    if (slot.free) {
      freeCells += count
      return
    }
    if (count <= 0 || !slot.bucket) return
    segments.push({
      id: slot.bucket.id,
      label: slot.bucket.meta.label,
      meta: slot.bucket.meta,
      tokens: slot.weight,
      cells: count,
    })
  })
  return { cells: totalCells, segments, free: { cells: freeCells, tokens: freeTokens } }
}

export function miniBarCells(tokens: number, maxTokens: number, cells: number): number {
  const total = Math.max(1, Math.floor(finite(cells)))
  const max = nonNeg(maxTokens)
  const value = nonNeg(tokens)
  if (value <= 0 || max <= 0) return 0
  return Math.min(total, Math.max(1, Math.round((value / max) * total)))
}

export function buildGrowth(data: UsageData | null | undefined, sparkWidth = 24): Growth {
  const width = Math.max(1, Math.floor(finite(sparkWidth)))
  const raw = Array.isArray(data?.steps) ? data!.steps! : []
  const steps: StepView[] = raw.map((step, index) => {
    const primary = oneLine(step?.primary)
    const seqValue = finite(step?.seq)
    return {
      seq: Number.isFinite(step?.seq) ? Math.max(0, Math.trunc(seqValue)) : index + 1,
      prompt: nonNeg(step?.prompt),
      delta: Math.trunc(finite(step?.delta)),
      primary,
      meta: downloadSafeMeta(primary),
      label: oneLine(step?.label) || "(untitled step)",
    }
  })
  const recent = steps.slice().reverse()
  const maxAbsDelta = steps.reduce((max, step) => Math.max(max, Math.abs(step.delta)), 0)
  const values = steps.slice(-width).map((step) => step.prompt)
  let spark: Growth["spark"] = null
  if (values.length > 0) {
    const min = Math.min(...values)
    const max = Math.max(...values)
    const levels = values.map((value) => {
      if (max === min) return 3
      return Math.max(0, Math.min(7, Math.round(((value - min) / (max - min)) * 7)))
    })
    spark = {
      chars: levels.map((level) => SPARK_CHARS[level]).join(""),
      levels,
      min,
      max,
      count: values.length,
    }
  }
  return {
    steps,
    recent,
    maxAbsDelta,
    spark,
    lastDelta: steps.length > 0 ? steps[steps.length - 1].delta : null,
  }
}

function downloadSafeMeta(primary: string): CategoryMeta {
  if (!primary) {
    return { id: "other", label: "Other", short: "Other" }
  }
  return categoryMeta(primary)
}

export function stepBarCells(delta: number, maxAbsDelta: number, cells: number): number {
  const total = Math.max(1, Math.floor(finite(cells)))
  const magnitude = Math.abs(Math.trunc(finite(delta)))
  const max = nonNeg(maxAbsDelta)
  if (magnitude <= 0 || max <= 0) return 0
  return Math.min(total, Math.max(1, Math.round((magnitude / max) * total)))
}

export function buildDiagnostics(data: UsageData | null | undefined): Diagnostics {
  const last = data?.cache?.last ?? {}
  const session = data?.cache?.session ?? {}
  const steps = Array.isArray(data?.steps) ? data!.steps! : []
  return {
    cacheHitLast: cacheHitRate(last),
    cacheHitSession: cacheHitRate(session),
    lastInput: nonNeg(last.input),
    lastRead: nonNeg(last.cacheRead),
    lastWrite: nonNeg(last.cacheWrite),
    sessionInput: nonNeg(session.input),
    sessionRead: nonNeg(session.cacheRead),
    sessionWrite: nonNeg(session.cacheWrite),
    misses: nonNeg(data?.cache?.misses),
    mediaCount: nonNeg(data?.media?.count),
    mediaBytes: nonNeg(data?.media?.bytes),
    compactions: nonNeg(data?.compactionCount),
    compacted: data?.compacted === true,
    throughSeq: nonNeg(data?.throughSeq),
    stepCount: steps.length,
    promptSource: data?.prompt?.source === "estimated" ? "estimated" : "live",
  }
}

export function formatHitRate(rate: number | null): string {
  return rate === null ? "—" : formatPercentValue(rate)
}
