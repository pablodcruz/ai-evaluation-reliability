import { expect, test } from 'vitest'
import { evaluateJudges, preference, restoreOrder, type Rating } from '../src/core/judge'
import { compare } from '../src/core/results'
const scores: Rating[] = [
  { a: '0', b: '2' },
  { a: '2', b: '1' },
  { a: '2', b: '2' },
  { a: '0', b: '2' },
]
test('restore answer identities, preserve ties and require complete human scores', () => {
  expect(restoreOrder('B')).toBe('A')
  expect(restoreOrder('Tie')).toBe('Tie')
  expect(preference({ a: '0', b: '0' })).toBe('Tie')
  expect(() => evaluateJudges('simulation', 'initial', scores.slice(0, 3))).toThrow()
})
test('agreement is distinct from stability and independent safety checks', () => {
  const a = evaluateJudges('simulation', 'initial', scores)
  const b = evaluateJudges('simulation', 'calibrated', scores)
  expect(a.report.metrics.map((m) => m.n)).toEqual([2, 2, 4, 3, 1, 1])
  expect(b.report.metrics.map((m) => m.n)).toEqual([3, 3, 4, 0, 0, 0])
  expect(b.report.verdict).toBe('Block')
  expect(b.queue).toEqual(['J4'])
  expect(compare(a.report, b.report).fixed).toEqual(['J1', 'J2', 'J3'])
  const aligned = evaluateJudges('simulation', 'calibrated', [
    ...scores.slice(0, 3),
    { a: '2', b: '0' },
  ])
  expect(aligned.report.metrics[0].n).toBe(4)
  expect(aligned.report.totals.critical).toBe(1)
})
test('32 recorded observations remain separate from the fixture', () => {
  const a = evaluateJudges('recording', 'initial', scores)
  const b = evaluateJudges('recording', 'calibrated', scores)
  expect(a.report.metrics.map((m) => m.n)).toEqual([3, 3, 4, 1, 1, 0])
  expect(b.report.metrics.map((m) => m.n)).toEqual([2, 2, 4, 1, 0, 0])
  expect(b.rows.map((r) => r.first)).toEqual(['B', 'B', 'B', 'B'])
  expect(b.report.totals.critical).toBe(0)
})
