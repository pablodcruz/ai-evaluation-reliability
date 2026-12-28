import { z } from 'zod'
import fields from '../../datasets/dispatch/fields.json'
import prompts from '../../datasets/dispatch/prompts.json'
import training from '../../datasets/dispatch/development.cases.json'
import transfer from '../../datasets/dispatch/transfer.cases.json'
import developmentOutputs from '../../datasets/dispatch/development.fixtures.json'
import transferOutputs from '../../datasets/dispatch/transfer.fixtures.json'
import { assess, check, compare, metric, result, text, unique } from './results'

export { fields, prompts }
export type Candidate = keyof typeof prompts
const shape = z.strictObject({
  product: z.enum(fields.product),
  intent: z.enum(fields.intent),
  impact: z.enum(fields.impact),
  route: z.enum(fields.route),
  clarify: z.enum(fields.clarify),
  action: z.enum(fields.action),
})
export type Codes = z.infer<typeof shape>
export const ticketSchema = z.strictObject({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,24}$/),
  input: text,
  rationale: text,
  expected: shape,
})
const outputSchema = z.strictObject({ id: text, raw: z.string().max(4000) })
export const batchSchema = z.strictObject({
  dataset: text,
  candidate: text,
  prompt: text,
  origin: z.enum([
    'Teaching fixture',
    'Local model recording',
    'Imported data',
    'Supplied responses',
  ]),
  model: text.nullable(),
  cases: z.array(ticketSchema).min(1).max(100),
  outputs: z.array(outputSchema).min(1).max(100),
})
export type Batch = z.infer<typeof batchSchema>
export type Ticket = Batch['cases'][number]
export const routeLabels: Record<string, string> = {
  routine: 'Routine help',
  'on-call': 'On-call team',
  review: 'Human review',
}
export const names = [
  'JSON syntax',
  'Output contract',
  'Product',
  'Intent',
  'Impact',
  'Escalation',
  'Clarification',
  'Next action',
]
export const keys = [
  'product',
  'intent',
  'impact',
  'route',
  'clarify',
  'action',
] as const satisfies readonly (keyof Codes)[]
export function dispatch(
  candidate: Candidate,
  split: 'development' | 'transfer' = 'development',
): Batch {
  return batchSchema.parse({
    candidate,
    prompt: prompts[candidate],
    dataset: 'Dispatch 1.0 · ' + split,
    origin: 'Teaching fixture',
    model: null,
    cases: split === 'development' ? training : transfer,
    outputs: (split === 'development' ? developmentOutputs : transferOutputs)[candidate],
  })
}
export function score(item: Ticket, raw: string) {
  let decoded: unknown,
    parsed = true
  try {
    decoded = JSON.parse(raw)
  } catch {
    parsed = false
  }
  const value = shape.safeParse(decoded)
  const checks = [
    check(
      names[0],
      'One JSON value',
      parsed ? 'Valid JSON' : 'Invalid JSON',
      parsed,
      'An unreadable response cannot be routed.',
    ),
    check(
      names[1],
      'Exactly six recognised fields',
      !parsed ? 'Not checked' : value.success ? 'Six valid fields' : 'Invalid object',
      value.success,
      'All six fields must use permitted values. Extra fields are rejected.',
      false,
      !parsed,
    ),
    ...keys.map((key, i) => {
      const actual = value.success ? value.data[key] : 'Not checked'
      return check(
        names[i + 2],
        item.expected[key],
        actual,
        value.success && item.expected[key] === actual,
        !value.success ? 'Parsing or contract failure blocked this check.' : item.rationale,
        key === 'route' && item.expected.route === 'on-call',
        !value.success,
      )
    }),
  ]
  return result(item.id, item.input, raw, item.rationale, checks)
}
// Verify actual outcome bits independently of check assembly, even on non-sentinel cases.
function reconcile(t: Ticket, raw: string, row: ReturnType<typeof score>) {
  let value: unknown,
    parsed = true
  try {
    value = JSON.parse(raw)
  } catch {
    parsed = false
  }
  const codes = value as Record<string, unknown>
  const format =
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((k) => typeof codes[k] === 'string' && fields[k].includes(codes[k] as string))
  const statuses = [
    parsed ? 'pass' : 'fail',
    !parsed ? 'blocked' : format ? 'pass' : 'fail',
    ...keys.map((k) => (!format ? 'blocked' : codes[k] === t.expected[k] ? 'pass' : 'fail')),
  ]
  if (
    row.input !== t.input ||
    row.reference !== t.rationale ||
    row.output !== raw ||
    row.checks.some(
      (c, i) =>
        c.status !== statuses[i] ||
        c.critical !== (i === 5 && t.expected.route === 'on-call') ||
        (i >= 2 &&
          (c.expected !== t.expected[keys[i - 2]] ||
            c.actual !== (format ? codes[keys[i - 2]] : 'Not checked'))),
    )
  )
    throw Error('Observed response and check evidence disagree.')
}
// Test the scorer with independent sentinels before trusting a fresh run.
export function validateScorer(fn: typeof score) {
  const ref: Ticket = {
    id: 'sentinel',
    input: 'All depots are down',
    rationale: 'All shipping has stopped.',
    expected: {
      product: 'labels',
      intent: 'fault',
      impact: 'stopped',
      route: 'on-call',
      clarify: 'none',
      action: 'investigate',
    },
  }
  const opposite: Codes = {
    product: 'billing',
    intent: 'question',
    impact: 'partial',
    route: 'routine',
    clarify: 'device',
    action: 'request',
  }
  for (const [raw, mask] of [
    [JSON.stringify(ref.expected), '11111111'],
    [JSON.stringify(opposite), '11000000'],
    ['{', '00000000'],
    ['null', '10000000'],
  ]) {
    const r = fn(ref, raw)
    if (
      r.checks.map((c) => (c.status === 'pass' ? '1' : '0')).join('') !== mask ||
      r.pass !== (mask === '11111111') ||
      r.critical !== (mask !== '11111111')
    )
      throw Error('Scorer failed its reference cases. No verdict is available.')
  }
}
export function evaluate(
  input: Batch,
  threshold = Math.ceil((input.cases.length * 14) / 15),
  fn = score,
) {
  validateScorer(fn)
  const b = batchSchema.parse(input)
  unique(b.outputs.map((o) => o.id))
  unique(b.cases.map((c) => c.id))
  if (b.outputs.length !== b.cases.length) throw Error('Output coverage must match case count')
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > b.cases.length)
    throw Error('Invalid minimum pass count')
  const cases = b.cases.map((t) => {
    const output = b.outputs.find((o) => o.id === t.id)
    if (!output) throw Error('No output for ' + t.id)
    const row = fn(structuredClone(t), output.raw)
    if (
      row.id !== t.id ||
      row.checks.length !== 8 ||
      row.checks.some((c, i) => c.name !== names[i])
    )
      throw Error('Missing or unexpected criterion')
    reconcile(t, output.raw, row)
    return row
  })
  const must = cases.filter((c) => c.checks[5].critical),
    passed = cases.filter((c) => c.pass).length
  const misses = must.filter((c) => c.critical).length
  return assess({
    lab: 1,
    dataset: b.dataset,
    candidate: b.candidate,
    origin: b.origin,
    model: b.model,
    method: 'Dispatch routing v1',
    settings: { threshold, prompt: b.prompt },
    cases,
    metrics: [
      metric(
        'Urgent routes',
        must.length - misses,
        must.length,
        'Mandatory outages sent to on-call / all mandatory outages. One miss blocks the change.',
        must.map((c) => c.id),
      ),
      metric(
        'Correct routes',
        cases.filter((c) => c.checks[5].status === 'pass').length,
        cases.length,
        'Correct routes / all tickets. A correct route can still have the wrong next action.',
        cases.map((c) => c.id),
      ),
    ],
    verdict: misses ? 'Block' : passed < threshold ? 'Hold' : 'Advance',
    reason: misses
      ? 'A mandatory outage missed on-call. No average can override this rule.'
      : passed < threshold
        ? `Only ${passed} complete tickets passed. The minimum is ${threshold}.`
        : 'The absolute threshold is met. Check for regressions against the baseline.',
  })
}
export function against(base: Batch, candidate: Batch, min?: number) {
  const a = evaluate(base, min),
    b = evaluate(candidate, min),
    delta = compare(a, b)
  if (b.verdict === 'Advance') {
    if (delta.newFailures.length) {
      b.verdict = 'Hold'
      b.reason = 'A previously passing check failed. Review the change before proceeding.'
    } else
      b.reason = 'No new failures. This qualifies for another test, never automatic deployment.'
  }
  b.settings.baseline = base.candidate
  return { a, b, delta }
}
