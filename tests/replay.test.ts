import { test, expect } from 'vitest'
import { makeRun, packRun, readRun } from '../src/platform/history'
import { assess, check, result, metric, type Report } from '../src/core/results'
import { against, dispatch, evaluate } from '../src/core/triage'
import { recorded } from '../src/core/recordings'
import { ground } from '../src/core/grounding'
import { defaults, retrieve } from '../src/core/retrieval'
import { applyRubric, starter } from '../src/core/rubric'
import { evaluateJudges } from '../src/core/judge'
import { evaluateActions, initial } from '../src/core/actions'
import { freeze, starter as feedback, expectedReview, inbox } from '../src/core/feedback'
import { builds, release, reviewPlan, monitors, escalations, rollbacks } from '../src/core/release'
import { asRows, custom, runSandbox, defaults as weights } from '../src/core/sandbox'
const grades = Array(4).fill({ a: '2', b: '2' })
const votes = inbox.map((_, i) => expectedReview(i))
const feedbackPair = freeze(votes, ['F1', 'F4', 'F6'], 2)
const reports = [
  against(dispatch('A'), dispatch('B'), 13).b,
  evaluate(dispatch('C', 'transfer')),
  against(recorded('B'), recorded('C')).b,
  ground([true, false, true, true, false, true]),
  retrieve(1, { ...defaults(1), whole: true, k: 4 }).report,
  applyRubric(['R2', 'R3'], starter, 3).report,
  evaluateJudges('recording', 'initial', grades).report,
  evaluateJudges('simulation', 'calibrated', grades).report,
  evaluateActions(initial).report,
  feedback,
  feedbackPair.before,
  feedbackPair.after,
  ...builds.map(release),
  reviewPlan({
    build: 'Swift',
    decision: 'Release',
    citations: ['Accuracy', 'Whole cases'],
    caseId: 'P01.1',
    monitor: monitors[1],
    escalate: escalations[1],
    rollback: rollbacks[1],
    reason: 'This is a private practice decision.',
  }).report,
  runSandbox(dispatch('C'), weights),
  runSandbox(recorded('A'), weights),
  runSandbox(custom(asRows(dispatch('A')).slice(0, 2)), weights),
]
test.each(reports.map((r) => [r.lab, r.candidate, r] as const))(
  'replays lab %s · %s from an exported report',
  (_, __, r) => {
    const run = makeRun(r)
    expect(readRun(packRun(run))).toEqual({ ...run, imported: true })
  },
)
test('rejects altered results even if summary totals still agree', () => {
  const base = release('Scoped')
  const wrong = [
    (r: Report) => {
      r.cases[0].output = 'changed'
    },
    (r: Report) => {
      r.verdict = 'Guaranteed'
    },
    (r: Report) => {
      r.metrics[0].n = 0
    },
    (r: Report) => {
      r.cases[0].checks[1].why = 'false'
    },
    (r: Report) => {
      r.settings.baseline = 'fake'
    },
    (r: Report) => {
      r.cases[0].input = 'substituted'
    },
  ]
  for (const mutate of wrong) {
    const r = structuredClone(base)
    mutate(r)
    expect(() => readRun(packRun(makeRun(r)))).toThrow()
  }
})
test('a structurally valid external summary cannot claim fabricated checks passed', () => {
  const fake = release('Swift')
  const { version, totals, ...spec } = fake
  const altered = assess({
    ...spec,
    verdict: 'Release',
    cases: spec.cases.map((c) =>
      result(c.id, c.input, c.output, c.reference, [
        check('Fake test', 'Yes', 'Yes', true, 'False evidence'),
      ]),
    ),
  })
  expect(altered.totals.passed).toBe(36)
  expect(() => readRun(packRun(makeRun(altered)))).toThrow()
})
test('metric references, zero denominators, repeated names and totals are validated', () => {
  const { version, totals, ...spec } = evaluate(dispatch('A'))
  for (const m of [
    metric('Checks passed', 1, 1, 'Repeated name', ['S01']),
    metric('Unknown', 1, 1, 'Unknown case', ['XXX']),
    metric('Repeated', 2, 2, 'Repeated case', ['S01', 'S01']),
    metric('Impossible', 1, 0, 'Impossible ratio', ['S01']),
    metric('Empty', 1, 2, 'No evidence', []),
  ]) {
    expect(() => assess({ ...spec, metrics: [m] })).toThrow()
  }
  expect(() => assess({ ...spec, cases: [] })).toThrow()
  expect(() =>
    check('Broken', 'Pass', 'Fail', undefined as unknown as boolean, 'No result'),
  ).toThrow()
})
