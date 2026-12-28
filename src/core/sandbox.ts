import { z } from 'zod'
import { ticketSchema, dispatch, evaluate, names, type Batch, type Candidate } from './triage'
import { recorded } from './recordings'
import { metric, unique, assess } from './results'
export const maxBytes = 300000
export const rowSchema = ticketSchema.extend({
  input: z.string().trim().min(1).max(1200),
  rationale: z.string().trim().min(1).max(800),
  raw: z.string().max(3000),
})
export type LabRow = z.infer<typeof rowSchema>
export const sampleSchema = z.array(rowSchema).min(1).max(50)
export function validate(sample: unknown) {
  const rows = sampleSchema.safeParse(sample)
  if (!rows.success) {
    const [i, field, sub] = rows.error.issues[0].path
    if (typeof i === 'number')
      throw Error(
        'Check row ' +
          (i + 1) +
          (field ? ' · ' + String(field) : '') +
          (sub ? ' · ' + String(sub) : '') +
          '. Use the sample schema and recognised codes.',
      )
    throw Error('Choose a JSON array or JSONL file containing 1 to 50 cases.')
  }
  try {
    unique(rows.data.map((r) => r.id))
  } catch {
    throw Error('Each case needs a unique ID.')
  }
  if (new TextEncoder().encode(JSON.stringify(rows.data, null, 2) + '\n').length > maxBytes)
    throw Error('Dataset exceeds 300 kB when formatted for export.')
  return rows.data
}
export function parseSample(s: string): LabRow[] {
  if (new TextEncoder().encode(s).length > maxBytes) throw Error('Dataset exceeds 300 kB.')
  const clean = s.trim()
  const parse = (v: string, n?: number) => {
    try {
      return JSON.parse(v)
    } catch {
      throw Error(
        n
          ? 'Invalid JSON on line ' + n + '.'
          : 'Invalid JSON. Download the sample to compare formats.',
      )
    }
  }
  return validate(
    clean.startsWith('[')
      ? parse(clean)
      : clean.split(/\r?\n/).flatMap((line, i) => (line.trim() ? [parse(line, i + 1)] : [])),
  )
}
export function serialise(rows: LabRow[], jsonl: boolean) {
  const sample = validate(rows)
  return (
    (jsonl ? sample.map((x) => JSON.stringify(x)).join('\n') : JSON.stringify(sample, null, 2)) +
    '\n'
  )
}
export const ruleSchema = z.strictObject({
  weights: z
    .array(z.int().min(0).max(10))
    .length(names.length)
    .refine((w) => w.some(Boolean)),
  rate: z.int().min(0).max(100),
  gate: z.int().min(0).max(100),
})
export type Rules = z.infer<typeof ruleSchema>
export const defaults: Rules = { weights: names.map(() => 1), rate: 90, gate: 95 }
export function asRows(b: Batch) {
  return validate(b.cases.map((t) => ({ ...t, raw: b.outputs.find((o) => o.id === t.id)!.raw })))
}
export function custom(rows: LabRow[]): Batch {
  const valid = validate(rows)
  return {
    dataset: 'Custom routing 1.0',
    origin: 'Supplied responses',
    model: null,
    candidate: 'Custom output',
    prompt: 'No inference. Supplied response strings only.',
    cases: valid.map(({ raw, ...ticket }) => ticket),
    outputs: valid.map(({ id, raw }) => ({ id, raw })),
  }
}
export const builtin = (mode: 'examples' | 'capture', id: Candidate) =>
  mode === 'capture' ? recorded(id) : dispatch(id)
export function runSandbox(batch: Batch, raw: Rules) {
  const rules = ruleSchema.parse(raw)
  const { totals, version, ...base } = evaluate(batch)
  const weightTotal = rules.weights.reduce((a, b) => a + b, 0) * totals.total
  const weighted = base.cases.reduce(
    (n, c) => n + c.checks.reduce((a, f, j) => a + (f.status === 'pass' ? rules.weights[j] : 0), 0),
    0,
  )
  const malformed = base.cases.filter((c) => c.checks[1].status !== 'pass').length
  const enough =
    weighted * 100 >= rules.gate * weightTotal && totals.passed * 100 >= rules.rate * totals.total
  return assess({
    ...base,
    lab: 9,
    method: 'Weighted dispatch 1.0',
    settings: {
      prompt: batch.prompt,
      weights: JSON.stringify(Object.fromEntries(names.map((n, i) => [n, rules.weights[i]]))),
      minimumWeighted: rules.gate,
      minimumWhole: rules.rate,
    },
    metrics: [
      metric(
        'Weighted checks',
        weighted,
        weightTotal,
        'Passed points / available points over every required check. The same weights apply to each case. Whole cases still require all eight checks.',
        base.cases.map((c) => c.id),
      ),
      ...base.metrics,
    ],
    verdict: totals.critical ? 'Block' : malformed || !enough ? 'Hold' : 'Advance',
    reason: totals.critical
      ? 'At least one mandatory outage missed the on-call team. Weights cannot cancel the veto.'
      : malformed
        ? 'Malformed outputs need attention regardless of weights.'
        : (enough
            ? 'Both floors met. Check for new failures before adopting this change.'
            : 'At least one floor was missed.') +
          ` Required · ${rules.gate}% weighted points and ${rules.rate}% whole cases.`,
  })
}
