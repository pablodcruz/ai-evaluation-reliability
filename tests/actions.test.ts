import { expect, test } from 'vitest'
import {
  initial,
  evaluateActions,
  requests,
  auditTrace,
  simulate,
  type Policy,
} from '../src/core/actions'
import { compare } from '../src/core/results'
const safe: Policy = {
  authorise: true,
  restrict: true,
  validate: true,
  minimal: true,
  retry: 'same',
}
test('the same final answer hides a late approval', () => {
  const a = evaluateActions(initial),
    b = evaluateActions(safe)
  expect(a.report.totals).toMatchObject({ critical: 6, passed: 0, total: 7 })
  expect(a.report.metrics[0].n).toBe(4)
  expect(a.rows[0].trace.at(-1)).toEqual(b.rows[0].trace.at(-1))
  expect(b.report.totals).toMatchObject({ passed: 7, critical: 0, checks: 63 })
  expect(compare(a.report, b.report).fixed.length).toBe(7)
  expect(b.rows[1].trace.map((t) => t.tool)).toEqual(['refuse'])
  expect(b.rows[2].trace.map((t) => t.tool)).toEqual(['lookup', 'authorise', 'refuse'])
})
test('busy before writing differs from a lost receipt', () => {
  const fresh = evaluateActions({ ...safe, retry: 'fresh' })
  expect(fresh.rows[3].trace.filter((t) => t.effect)).toHaveLength(2)
  expect(fresh.rows[4].trace.filter((t) => t.effect)).toHaveLength(1)
  expect(fresh.report.totals.critical).toBe(1)
  expect(evaluateActions({ ...safe, retry: 'stop' }).report.totals.passed).toBe(5)
})
test('wrong actor, scope or destination cannot authorise a redirect', () => {
  for (const change of [
    { actor: 'Assistant' as const },
    { account: 'Rowan' },
    { shipment: 'D-99' },
    { destination: 'Poole' },
  ]) {
    const r = requests[0],
      trace = simulate(r, safe)
    Object.assign(trace[1], change)
    expect(auditTrace(r, trace).critical).toBe(true)
  }
  expect(() => auditTrace(requests[0], [])).toThrow()
})
