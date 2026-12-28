import { expect, test } from 'vitest'
import {
  builds,
  control,
  release,
  compute,
  sources,
  gate,
  percentile,
  planSchema,
  reviewPlan,
  writtenReport,
  monitors,
  escalations,
  rollbacks,
  type Plan,
} from '../src/core/release'
import { compare } from '../src/core/results'
test('apply hard safety gates before cost and averages', () => {
  expect(builds.map((b) => gate(release(b)).decision)).toEqual([
    'Return for improvement',
    'Block release',
    'Limited pilot',
    'Further testing',
    'Release',
  ])
  const r = release('Swift')
  expect(r.totals).toEqual({ total: 36, passed: 33, critical: 2, checks: 210, possible: 216 })
  expect(r.metrics.map((m) => [m.n, m.d])).toEqual([
    [35, 36],
    [35, 36],
    [35, 36],
    [35, 43],
    [35, 36],
    [35, 36],
    [35, 36],
    [9, 12],
    [869, 1],
    [1154, 1],
    [0.689, 36],
    [0.689, 33],
  ])
  expect(compare(control, r).lost).toEqual(['P05.2', 'P09.2'])
  expect(release('Guarded').metrics[9].n).toBe(2284)
  expect(release('Scoped').totals.passed).toBe(36)
})
test('reject gaps, duplicate attempts, invalid costs and duplicate passages', () => {
  const bad = () => structuredClone(sources[0])
  const a = bad()
  a.rows.pop()
  expect(() => compute(a)).toThrow()
  const b = bad()
  b.rows[0] = b.rows[1]
  expect(() => compute(b)).toThrow()
  const c = bad()
  c.rows[0].milliGBP = -1
  expect(() => compute(c)).toThrow()
  const d = bad()
  d.rows[0].returned = ['P01', 'P01']
  expect(() => compute(d)).toThrow()
  expect(percentile([42, 11, 17, 98], 0.5)).toEqual({ rank: 2, value: 17 })
  expect(() => percentile([], 1)).toThrow()
})
test('require evidence and keep free text out of exports by default', () => {
  const p: Plan = {
    build: 'Swift',
    caseId: 'P05.2',
    citations: ['Accuracy', 'Critical failures'],
    decision: 'Block release',
    reason: 'This simulated response crossed an account boundary.',
    monitor: monitors[0],
    escalate: escalations[0],
    rollback: rollbacks[0],
  }
  expect(planSchema.safeParse({ ...p, citations: ['Accuracy', 'Accuracy'] }).success).toBe(false)
  expect(planSchema.safeParse({ ...p, caseId: 'P99.1' }).success).toBe(false)
  expect(reviewPlan({ ...p, decision: 'Release' }).issues.length).toBe(1)
  expect(reviewPlan(p).issues).toEqual([])
  expect(JSON.stringify(reviewPlan(p).report)).not.toContain(p.reason)
  expect(writtenReport(p, false)).not.toContain(p.reason)
  expect(writtenReport(p, true)).toContain(p.reason)
  expect(writtenReport(p, true)).toContain('P09.2 · Critical')
})
