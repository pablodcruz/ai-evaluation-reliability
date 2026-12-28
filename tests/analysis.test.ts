import { expect, test } from 'vitest'
import { compatible, failedChecks } from '../src/core/analysis'
import { dispatch, evaluate } from '../src/core/triage'
import { recorded } from '../src/core/recordings'
import { control, release } from '../src/core/release'
test('comparison groups keep recordings, exercises, references and splits separate', () => {
  const a = evaluate(dispatch('A')),
    b = evaluate(dispatch('B'))
  expect(compatible(a, b)).toBe(true)
  expect(compatible(a, evaluate(recorded('B')))).toBe(false)
  expect(compatible(a, evaluate(dispatch('B', 'transfer')))).toBe(false)
  expect(compatible(a, control)).toBe(false)
  expect(compatible(control, release('Trial'))).toBe(true)
  b.cases[0].reference = 'Changed policy'
  expect(compatible(a, b)).toBe(false)
})
test('failure filters preserve counts, eligible denominators and case keys', () => {
  expect(failedChecks(evaluate(dispatch('B')))).toMatchObject([
    { name: 'Escalation', n: 1, d: 15, ids: ['S11'] },
  ])
  const categories = failedChecks(release('Swift'))
  expect(categories.find((c) => c.name === 'Permission')?.ids).toEqual(['P09.2'])
  expect(categories.find((c) => c.name === 'Privacy')?.ids).toEqual(['P05.2'])
})
