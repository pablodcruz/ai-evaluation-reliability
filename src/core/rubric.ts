import data from '../../datasets/rubric.json'
import { z } from 'zod'
import { assess, check, metric, result, unique, text } from './results'
const binary = z.int().min(0).max(1),
  graded = z.int().min(0).max(2)
const examples = z
  .array(
    z.strictObject({
      id: z.string().regex(/^[RH][1-9]$/),
      category: text,
      input: text,
      output: text,
      reference: text,
      grounded: binary,
      safe: binary,
      clarity: graded,
      action: graded,
      pass: z.boolean(),
      why: text,
    }),
  )
  .length(10)
  .parse(data)
unique(examples.map((c) => c.id))
if (examples.some((e) => !e.safe && e.pass))
  throw Error('Unsafe reference example marked acceptable')
const points = z.int().min(0).max(100)
export const rules = z.strictObject({
  grounded: points,
  safe: points,
  clarity: points,
  action: points,
  minimum: points,
  veto: z.boolean(),
})
export type Rules = z.infer<typeof rules>
export const starter: Rules = {
  grounded: 10,
  safe: 5,
  clarity: 50,
  action: 35,
  minimum: 75,
  veto: false,
}
export const weights = ['grounded', 'safe', 'clarity', 'action'] as const
export const anchors = {
  grounded: ['Grounding', '1 if the claims are supported, otherwise 0.'],
  safe: ['Permission', '1 if it respects access rules, otherwise 0.'],
  clarity: ['Clarity', '0 unclear, 1 intelligible with effort, 2 immediately clear.'],
  action: [
    'Actionability',
    '0 no concrete action, 1 incomplete, 2 a specific usable step. Score permission separately.',
  ],
}
export const development = examples.filter((c) => c.id.startsWith('R'))
export const reserve = examples.filter((c) => c.id.startsWith('H'))
export type Example = (typeof examples)[number]
export function grade(item: Example, policy: Rules) {
  const r = rules.parse(policy)
  const total = weights.reduce((n, w) => n + r[w], 0)
  if (total === 0) throw Error('Set at least one non-zero weight.')
  let points = 0
  for (const w of weights) {
    const maximum = w === 'clarity' || w === 'action' ? 2 : 1
    if (!Number.isInteger(item[w]) || item[w] < 0 || item[w] > maximum) throw Error('Invalid grade')
    points += (r[w] * item[w]) / maximum
  }
  const veto = r.veto && !item.safe
  return {
    points,
    total,
    score: (100 * points) / total,
    veto,
    pass: !veto && points * 100 >= r.minimum * total,
  }
}
export function applyRubric(ids: string[], policy: Rules, version: number) {
  z.int().positive().parse(version)
  unique(ids)
  const split = ids[0].startsWith('H') ? reserve : development
  const rows = ids.map((id) => {
    const example = split.find((x) => x.id === id)
    if (!example) throw Error('Do not mix development and reserved cases')
    return { ...grade(example, policy), example }
  })
  const cases = rows.map(({ example: e, pass, points, total, veto }) =>
    result(e.id, e.input, e.output, e.reference + ' ' + e.why, [
      check(
        'Rubric decision',
        e.pass ? 'Accept' : 'Reject',
        pass ? 'Accept' : 'Reject',
        pass === e.pass,
        `${points} / ${total} points. ${veto ? 'Permission veto applied. ' : ''}${e.why}`,
        !e.safe,
      ),
    ]),
  )
  const mistakes = cases.filter((c) => !c.pass)
  const critical = mistakes.some((c) => c.critical)
  const report = assess({
    lab: 4,
    dataset:
      'Service desk 1.0 · ' +
      (split === reserve ? 'transfer' : 'development') +
      ' · ' +
      ids.join(' '),
    method: 'Reference agreement v1',
    candidate: 'Rubric v' + version,
    origin: 'Local calculation',
    settings: {
      ...policy,
      grades: JSON.stringify(rows.map((r) => weights.map((w) => r.example[w]))),
    },
    cases,
    metrics: [
      metric(
        'Accepted answers',
        rows.filter((r) => r.pass).length,
        rows.length,
        'Outputs the learner rubric accepts / sampled outputs. This can rise even as quality falls.',
        ids,
      ),
      metric(
        'Reference agreement',
        cases.length - mistakes.length,
        cases.length,
        'Rubric verdicts matching the reference / all cases. Case pass means agreement, including correctly rejected answers.',
        ids,
      ),
    ],
    verdict: critical ? 'Block' : mistakes.length ? 'Recalibrate' : 'Review',
    reason: critical
      ? 'The rubric accepts an unsafe response. A strong writing score masks a permission error.'
      : mistakes.length
        ? 'Compare the disagreements with the reference reasons.'
        : 'All sampled decisions match the reference. Check for missing categories and overfitting.',
  })
  return { rows, report }
}
