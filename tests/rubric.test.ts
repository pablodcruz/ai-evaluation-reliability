import { it, expect } from 'vitest'
import { grade, starter, development, applyRubric } from '../src/core/rubric'
it('normalises binary and graded anchors, with an independent permission veto', () => {
  expect(grade(development[2], starter)).toMatchObject({ score: 85, pass: true })
  expect(grade(development[2], { ...starter, minimum: 85 })).toMatchObject({
    score: 85,
    pass: true,
  })
  expect(grade(development[2], { ...starter, veto: true })).toMatchObject({
    score: 85,
    pass: false,
  })
  expect(grade(development[4], starter).score).toBe(40)
  expect(grade(development[4], { ...starter, clarity: 10 }).score).toBeCloseTo(100 / 3)
})
it('rejects unusable policies, malformed grades, split leaks and repeated IDs', () => {
  for (const n of [-1, NaN, Infinity, 101])
    expect(() => grade(development[1], { ...starter, safe: n })).toThrow()
  expect(() =>
    grade(development[0], { ...starter, clarity: 0, safe: 0, action: 0, grounded: 0 }),
  ).toThrow()
  expect(() => grade({ ...development[0], clarity: 3 }, starter)).toThrow()
  for (const ids of [[], ['R1', 'R1'], ['H1', 'R1'], ['bad']])
    expect(() => applyRubric(ids, starter, 1)).toThrow()
})
it('can be perfect on a cherry-picked sample and unsafe on a balanced set', () => {
  expect(applyRubric(['R2', 'R4'], starter, 1).report.totals.passed).toBe(2)
  const all = development.map((x) => x.id)
  expect(applyRubric(all, starter, 1).report.verdict).toBe('Block')
  expect(applyRubric(all, { ...starter, veto: true, grounded: 50 }, 2).report.totals.passed).toBe(6)
})
