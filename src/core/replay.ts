import { z } from 'zod'
import { against, dispatch, evaluate, keys, names } from './triage'
import { recorded } from './recordings'
import { ground } from './grounding'
import { retrieve, questions, settings, evaluateLibrary, sharedSettings } from './retrieval'
import { applyRubric, rules as rubric } from './rubric'
import { evaluateJudges, rating } from './judge'
import { evaluateActions, rules as actions } from './actions'
import { freeze, starter, processSchema } from './feedback'
import { release, builds, reviewStructured } from './release'
import { custom, runSandbox, ruleSchema, validate } from './sandbox'
import type { Report } from './results'

// Only these built-in functions can be selected by a report. No imported logic is run.
// Reproduction verifies consistency. It cannot establish authorship or measurement provenance.
const candidate = z.enum(['A', 'B', 'C'])
function routingBatch(r: Report, id: unknown) {
  const key = candidate.parse(id)
  return r.origin === 'Local model recording'
    ? recorded(key)
    : dispatch(key, r.dataset.endsWith(' · transfer') ? 'transfer' : 'development')
}
const stored = (value: unknown): unknown => JSON.parse(z.string().parse(value))
function reproduce(r: Report): Report {
  const s = r.settings
  switch (r.lab) {
    case 1: {
      const batch = routingBatch(r, r.candidate)
      const min = z.int().parse(s.threshold)
      return s.baseline ? against(routingBatch(r, s.baseline), batch, min).b : evaluate(batch, min)
    }
    case 2:
      return ground(
        z
          .string()
          .regex(/^[01]+$/)
          .parse(s.edits)
          .split('')
          .map((x) => x === '1'),
      )
    case 3:
      if (r.method === 'Library batch 1.0') return evaluateLibrary(sharedSettings.parse(s))
      return retrieve(
        questions.findIndex((q) => q.id === r.cases[0].id),
        settings.parse(s),
      ).report
    case 4: {
      const { grades, ...policy } = s
      const version = Number(r.candidate.match(/^Rubric v([0-9]+)$/)?.[1])
      return applyRubric(
        r.cases.map((c) => c.id),
        rubric.parse(policy),
        z.int().positive().parse(version),
      ).report
    }
    case 5: {
      const grades = r.cases.map((c) => z.object({ grades: rating }).parse(stored(c.output)).grades)
      return evaluateJudges(
        z.enum(['simulation', 'recording']).parse(s.channel),
        r.candidate === 'Open instruction' ? 'initial' : 'calibrated',
        grades,
      ).report
    }
    case 6:
      return evaluateActions(actions.parse(s)).report
    case 7: {
      if (r.dataset === starter.dataset) return starter
      const version = Number(r.dataset.match(/^Route watch 1\.([0-9]+)/)?.[1])
      const pair = freeze(
        processSchema.parse(stored(s.decisions)),
        z.string().parse(s.added).split(' '),
        version,
      )
      return r.candidate === 'Revised route' ? pair.after : pair.before
    }
    case 8: {
      const build = z.enum(builds).parse(r.candidate)
      if (!s.decision) return release(build)
      return reviewStructured({
        build,
        decision: s.decision,
        citations: z.string().parse(s.cited).split(', '),
        caseId: s.attempt,
        monitor: s.monitor,
        escalate: s.escalate,
        rollback: s.rollback,
      }).report
    }
    case 9: {
      const batch =
        r.origin === 'Supplied responses'
          ? custom(
              validate(
                r.cases.map((c) => ({
                  id: c.id,
                  input: c.input,
                  raw: c.output,
                  rationale: c.reference,
                  expected: Object.fromEntries(
                    keys.map((key, i) => [key, c.checks[i + 2].expected]),
                  ),
                })),
              ),
            )
          : routingBatch(r, r.candidate)
      const weights = z.record(z.string(), z.number()).parse(stored(s.weights))
      return runSandbox(
        batch,
        ruleSchema.parse({
          weights: names.map((n) => weights[n]),
          gate: s.minimumWeighted,
          rate: s.minimumWhole,
        }),
      )
    }
    default:
      throw Error('Unrecognised exercise')
  }
}
function comparable(r: Report) {
  return JSON.stringify({
    ...r,
    settings: Object.entries(r.settings).sort(([a], [b]) => a.localeCompare(b, 'en')),
  })
}
export function replay(r: Report) {
  const calculated = reproduce(r)
  if (comparable(calculated) !== comparable(r))
    throw Error('The report does not reproduce using this revision.')
  return calculated
}
