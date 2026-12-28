import { it, expect } from 'vitest'
import { recorded } from '../src/core/recordings'
import { evaluate } from '../src/core/triage'
it.each([
  ['A', 71, 1, 8],
  ['B', 76, 3, 10],
  ['C', 68, 2, 10],
] as const)('replays local capture %s', (id, checks, critical, routes) => {
  const report = evaluate(recorded(id))
  expect(report.totals).toEqual({ checks, critical, passed: 0, total: 15, possible: 120 })
  expect(report.metrics[1].n).toBe(routes)
  expect(report.verdict).toBe('Block')
})
