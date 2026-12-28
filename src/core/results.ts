// A check describes what was evaluated, even when a prerequisite blocked it.
import { z } from 'zod'
export const text = z.string().trim().min(1).max(8000)
const raw = z.string().max(16000)
const checkSchema = z.strictObject({
  name: text,
  expected: text,
  actual: raw,
  status: z.enum(['pass', 'fail', 'blocked']),
  why: text,
  critical: z.boolean(),
})
export type Check = z.infer<typeof checkSchema>
export function check(
  name: string,
  expected: string,
  actual: string,
  passes: boolean,
  why: string,
  critical = false,
  blocked = false,
): Check {
  if (typeof passes !== 'boolean') throw Error('A check did not return a boolean')
  return {
    name,
    expected,
    actual,
    status: blocked ? 'blocked' : passes ? 'pass' : 'fail',
    why,
    critical,
  }
}
export function unique(ids: string[]) {
  if (!ids.length || new Set(ids).size !== ids.length)
    throw Error('A non-empty set of unique identifiers is required.')
}
const resultSchema = z.strictObject({
  id: text,
  input: text,
  output: raw,
  reference: text,
  checks: z.array(checkSchema).min(1).max(64),
  pass: z.boolean(),
  critical: z.boolean(),
})
export type Result = z.infer<typeof resultSchema>
export function result(
  id: string,
  input: string,
  output: string,
  reference: string,
  checks: Check[],
): Result {
  unique(checks.map((c) => c.name))
  return {
    id,
    input,
    output,
    reference,
    checks,
    pass: checks.every((c) => c.status === 'pass'),
    critical: checks.some((c) => c.critical && c.status !== 'pass'),
  }
}
export const metricSchema = z.strictObject({
  name: text,
  n: z.number().nonnegative(),
  d: z.number().nonnegative(),
  unit: z.enum(['%', 'ratio', 'count', 'ms', '£', 'score']),
  description: text,
  ids: z.array(text).max(250),
})
export type Metric = z.infer<typeof metricSchema>
export function metric(
  name: string,
  n: number,
  d: number,
  description: string,
  ids: string[],
  unit: Metric['unit'] = '%',
): Metric {
  return { name, n, d, description, ids, unit }
}
export const origins = [
  'Teaching fixture',
  'Local model recording',
  'Local calculation',
  'Human review',
  'Simulated judge',
  'Simulated trace',
  'Simulated telemetry',
  'Imported data',
  'Supplied responses',
] as const
export const specSchema = z.strictObject({
  lab: z.number().int().min(1).max(9),
  dataset: text,
  candidate: text,
  origin: z.enum(origins),
  model: text.nullable().default(null),
  method: text,
  settings: z
    .record(z.string(), z.union([z.boolean(), z.number(), z.string().max(8000)]))
    .default({}),
  cases: z.array(resultSchema).min(1).max(250),
  metrics: z.array(metricSchema).max(48).default([]),
  verdict: text,
  reason: text,
})
type Spec = z.input<typeof specSchema>
export function assess(input: Spec) {
  const spec = specSchema.parse(input)
  const cases = spec.cases,
    ids = cases.map((c) => c.id)
  unique(ids)
  for (const c of cases) {
    const recomputed = result(c.id, c.input, c.output, c.reference, c.checks)
    if (c.pass !== recomputed.pass || c.critical !== recomputed.critical)
      throw Error('Inconsistent case result')
  }
  unique(['Whole cases', 'Checks passed', 'Critical failures', ...spec.metrics.map((m) => m.name)])
  for (const m of spec.metrics) {
    if (m.ids.length) unique(m.ids)
    if (m.unit === 'ratio' && m.n > m.d) throw Error('Invalid ratio')
    if (m.d > 0 && !Number.isFinite(m.n / m.d)) throw Error('Invalid quotient')
    if (!m.ids.length && m.n > 0) throw Error('Metric has no evidence')
    if (m.ids.some((id) => !ids.includes(id)) || (m.unit === '%' && m.n > m.d))
      throw Error('Invalid metric')
  }
  const checks = cases.flatMap((c) => c.checks)
  const totals = {
    total: cases.length,
    passed: cases.filter((c) => c.pass).length,
    checks: checks.filter((c) => c.status === 'pass').length,
    possible: checks.length,
    critical: cases.filter((c) => c.critical).length,
  }
  if (totals.critical && spec.verdict !== 'Block') throw Error('Critical failure requires a block')
  return { ...spec, totals, version: '1.0' as const }
}
export type Report = ReturnType<typeof assess>
export function compare(before: Report, after: Report) {
  if (
    before.lab !== after.lab ||
    before.dataset !== after.dataset ||
    before.method !== after.method ||
    before.version !== after.version ||
    after.cases.length !== before.cases.length
  )
    throw Error('Incompatible dataset, split or evaluator')
  const fixed: string[] = [],
    lost: string[] = [],
    stable: string[] = [],
    stuck: string[] = [],
    newFailures: string[] = []
  for (const a of before.cases) {
    const b = after.cases.find((x) => x.id === a.id)
    if (
      !b ||
      a.input !== b.input ||
      a.reference !== b.reference ||
      a.checks.length !== b.checks.length
    )
      throw Error('Different case evidence')
    for (const previous of a.checks) {
      const next = b.checks.find((x) => x.name === previous.name)
      if (!next || next.expected !== previous.expected || next.critical !== previous.critical)
        throw Error('Different assessment rules')
      if (previous.status === 'pass' && next.status !== 'pass')
        newFailures.push(a.id + ' · ' + previous.name)
    }
    ;(a.pass ? (b.pass ? stable : lost) : b.pass ? fixed : stuck).push(a.id)
  }
  return { fixed, lost, stable, stuck, newFailures }
}
export const percent = (n: number, d: number) =>
  d ? Number(((100 * n) / d).toFixed(1)) + '%' : 'Undefined'
export function display(m: Metric) {
  if (!m.d) return 'Undefined'
  const v = m.n / m.d
  if (m.unit === '%') return percent(m.n, m.d)
  if (m.unit === '£') return '£' + v.toFixed(3)
  return String(Number(v.toFixed(2))) + (m.unit === 'ms' ? ' ms' : '')
}
