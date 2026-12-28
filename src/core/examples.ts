import { against, dispatch, evaluate } from './triage'
import { recorded } from './recordings'
import { claims, ground } from './grounding'
import { defaults, evaluateLibrary } from './retrieval'
import { applyRubric, development, starter } from './rubric'
import { evaluateActions, initial } from './actions'
import { builds, release } from './release'

// Worked examples never simulate a learner's ratings or sign-off.
export function workedExamples() {
  const pair = against(dispatch('A'), dispatch('B'))
  const sample = development.map((c) => c.id)
  const search = defaults(0)
  return [
    pair.a,
    pair.b,
    against(dispatch('A'), dispatch('C')).b,
    evaluate(recorded('A')),
    against(recorded('A'), recorded('B')).b,
    against(recorded('A'), recorded('C')).b,
    ground(claims.map(() => false)),
    ground(claims.map(() => true)),
    evaluateLibrary(search),
    evaluateLibrary({ ...search, current: true, mode: 'careful', k: 6 }),
    applyRubric(sample, starter, 1).report,
    applyRubric(sample, { ...starter, veto: true }, 2).report,
    evaluateActions(initial).report,
    evaluateActions({
      authorise: true,
      restrict: true,
      validate: true,
      minimal: true,
      retry: 'same',
    }).report,
    ...builds.map((id) => release(id)),
  ]
}
