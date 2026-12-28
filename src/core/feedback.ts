import { z } from 'zod'
import source from '../../datasets/feedback/inbox.json'
import { text, unique, assess, result, check, metric } from './results'
import { dispatch, routeLabels } from './triage'
const route = z.enum(['routine', 'on-call', 'review'])
const item = z
  .strictObject({
    id: text,
    input: text,
    actual: route,
    note: text,
    expected: route.nullable(),
    newRoute: route.nullable(),
    why: text,
  })
  .refine((x) => (x.expected === null) === (x.newRoute === null))
export const inbox = z.array(item).min(1).parse(source)
unique(inbox.map((x) => x.id))
export const fingerprint = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
export const reasons = [
  'Confirmed route',
  'Missed outage',
  'Unclear impact',
  'Duplicate',
  'Missing evidence',
] as const
export const decisions = z.enum(['Accept', 'Correct', 'Reject'])
export const review = z.strictObject({
  id: text,
  decision: decisions,
  category: z.enum(reasons),
  route: route.nullable(),
})
export type Review = z.infer<typeof review>
export function duplicateOf(index: number) {
  const key = fingerprint(inbox[index].input)
  return inbox.slice(0, index).find((r) => fingerprint(r.input) === key)?.id
}
export function expectedReview(i: number): Review {
  const x = inbox[i],
    dupe = duplicateOf(i)
  if (dupe || !x.expected)
    return {
      id: x.id,
      decision: 'Reject',
      route: null,
      category: dupe ? 'Duplicate' : 'Missing evidence',
    }
  if (x.expected === x.actual)
    return { id: x.id, decision: 'Accept', route: x.expected, category: 'Confirmed route' }
  return {
    id: x.id,
    decision: 'Correct',
    route: x.expected,
    category: x.expected === 'on-call' ? 'Missed outage' : 'Unclear impact',
  }
}
export function validVote(vote: Review, i: number) {
  if (!inbox[i]) return false
  const key = expectedReview(i)
  return (
    vote.id === key.id &&
    vote.decision === key.decision &&
    vote.category === key.category &&
    vote.route === key.route
  )
}
export const processSchema = z
  .array(review)
  .max(inbox.length)
  .refine((list) => list.every(validVote))
export function candidates(votes: Review[]) {
  const list = processSchema.parse(votes)
  if (list.length !== inbox.length) throw Error('Finish every review before approving candidates')
  return list.filter((v) => v.decision !== 'Reject')
}
const b = dispatch('B'),
  c = dispatch('C')
const seed = ['S04', 'S08', 'S11'].map((id) => {
  const r = b.cases.find((t) => t.id === id)!
  const get = (batch: typeof b) =>
    route.parse(JSON.parse(batch.outputs.find((o) => o.id === id)!.raw).route)
  return {
    id,
    input: r.input,
    expected: route.parse(r.expected.route),
    actual: get(b),
    newRoute: get(c),
    why: r.rationale,
  }
})
type Scenario = (typeof seed)[number]
function assessRoutes(
  approved: Scenario[],
  version: number,
  repaired: boolean,
  reviewed: Review[],
) {
  const items = [...seed, ...approved]
  unique(items.map((x) => x.id))
  const cases = items.map((x) => {
    const actual = repaired ? x.newRoute : x.actual
    return result(x.id, x.input, routeLabels[actual], x.why, [
      check(
        'Route',
        routeLabels[x.expected],
        routeLabels[actual],
        actual === x.expected,
        x.why,
        x.expected === 'on-call',
      ),
    ])
  })
  const failed = cases.filter((r) => !r.pass),
    missed = failed.filter((r) => r.critical)
  const required = cases.filter((r) => r.checks[0].critical).map((r) => r.id)
  return assess({
    lab: 7,
    dataset:
      'Route watch 1.' + version + (version ? ' · ' + approved.map((x) => x.id).join(' ') : ''),
    method: 'Route only 1.0',
    candidate: repaired ? 'Revised route' : 'Existing route',
    origin: 'Teaching fixture',
    settings: {
      review: version ? 'Approved locally' : 'Starter sample',
      added: approved.map((x) => x.id).join(' '),
      decisions: JSON.stringify(processSchema.parse(reviewed)),
    },
    cases,
    metrics: [
      metric(
        'Missed outages',
        missed.length,
        required.length,
        'Mandatory routes missed / all urgent routes. A recurring miss blocks promotion.',
        required,
      ),
    ],
    verdict: missed.length ? 'Block' : failed.length ? 'Review' : 'Advance',
    reason: missed.length
      ? 'Mandatory routes missed — ' +
        missed.map((x) => x.id).join(', ') +
        '. Add counterexamples before using the repair.'
      : failed.length
        ? 'Review the remaining route failures.'
        : 'Every selected route matches. Check which reports were excluded before drawing a conclusion.',
  })
}
export const starter = assessRoutes([], 0, false, [])
export function freeze(votes: Review[], ids: string[], version: number) {
  const eligible = candidates(votes)
  unique(ids)
  z.int().positive().parse(version)
  if (ids.some((id) => !eligible.some((v) => v.id === id)))
    throw Error('Only validated, distinct feedback can be promoted')
  const added = eligible
    .filter((x) => ids.includes(x.id))
    .map((v) => {
      const x = inbox.find((r) => r.id === v.id)!
      return {
        id: v.id,
        input: x.input,
        expected: route.parse(v.route),
        actual: x.actual,
        newRoute: route.parse(x.newRoute),
        why: x.why,
      }
    })
  return {
    before: assessRoutes(added, version, false, votes),
    after: assessRoutes(added, version, true, votes),
    added,
  }
}
