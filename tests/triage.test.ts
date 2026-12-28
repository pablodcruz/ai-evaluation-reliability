import { describe, it, expect } from 'vitest'
import { dispatch, evaluate, score, validateScorer, type Batch } from '../src/core/triage'
import { compare } from '../src/core/results'

const original = dispatch('A')
function copy(): Batch {
  return structuredClone(original)
}
describe('routing policy', () => {
  it.each([
    ['A', 114, 12, 0, ['S04', 'S08', 'S12']],
    ['B', 119, 14, 1, ['S11']],
    ['C', 118, 14, 0, ['S08']],
  ] as const)(
    'reproduces the independent %s worksheet',
    (candidate, checks, passed, critical, failures) => {
      const run = evaluate(dispatch(candidate))
      expect(run.totals).toMatchObject({ checks, possible: 120, passed, critical, total: 15 })
      expect(run.cases.filter((c) => !c.pass).map((c) => c.id)).toEqual(failures)
    },
  )
  it('pairs by ID with a named baseline', () => {
    const b = dispatch('B')
    b.outputs.reverse()
    const delta = compare(evaluate(original), evaluate(b))
    expect(delta.lost).toEqual(['S11'])
    expect(delta.fixed).toEqual(['S04', 'S08', 'S12'])
    expect(delta.stable).toHaveLength(11)
    expect(delta.stuck).toEqual([])
    expect(delta.newFailures).toEqual(['S11 · Escalation'])
    expect(compare(evaluate(original), evaluate(dispatch('C'))).stuck).toEqual(['S08'])
    expect(compare(evaluate(b), evaluate(dispatch('C'))).lost).toEqual(['S08'])
  })
  it('keeps critical vetoes at any threshold and includes equality', () => {
    expect(evaluate(dispatch('B'), 1).verdict).toBe('Block')
    expect(evaluate(dispatch('C'), 14).verdict).toBe('Advance')
    expect(evaluate(dispatch('C'), 15).verdict).toBe('Hold')
    expect(() => evaluate(original, 0)).toThrow()
    expect(() => evaluate(original, 16)).toThrow()
  })
  it('fails malformed data without counting empty evidence as a pass', () => {
    for (const mutate of [
      (b: Batch) => b.cases.pop(),
      (b: Batch) => b.outputs.pop(),
      (b: Batch) => b.outputs.push(b.outputs[0]),
      (b: Batch) => b.cases.push(b.cases[0]),
      (b: Batch) => (b.outputs[0].id = 'Unknown'),
      (b: Batch) => (b.cases[0].input = ' '),
      (b: Batch) => (b.cases[0].expected.route = 'invalid' as never),
    ]) {
      const d = copy()
      mutate(d)
      expect(() => evaluate(d)).toThrow()
    }
    expect(() => evaluate({ ...original, cases: [], outputs: [] })).toThrow()
  })
  it('distinguishes a syntax failure, a bad schema and unavailable results', () => {
    const ticket = original.cases.find((x) => x.id === 'S11')!
    for (const [raw, passed] of [
      ['}', 0],
      ['null', 1],
      ['[]', 1],
      ['{"clarify":null}', 1],
      ['{}', 1],
    ] as const) {
      const out = score(ticket, raw)
      expect(out.checks.filter((x) => x.status === 'pass')).toHaveLength(passed)
      expect(out.checks).toHaveLength(8)
      expect(out.critical).toBe(true)
    }
  })
  it('catches a defective evaluator', () => {
    expect(() =>
      validateScorer(() => {
        throw new Error('test')
      }),
    ).toThrow()
    expect(() => validateScorer((item, raw) => ({ ...score(item, raw), checks: [] }))).toThrow()
    expect(() =>
      validateScorer((item, raw) => ({
        ...score(item, raw),
        pass: true,
        checks: score(item, raw).checks.map((x) => ({ ...x, status: 'pass' })),
      })),
    ).toThrow()
    expect(() => validateScorer(score)).not.toThrow()
  })
  it('refuses incompatible comparisons', () => {
    expect(() => compare(evaluate(original), evaluate(dispatch('A', 'transfer')))).toThrow()
    const b = copy()
    b.cases[0].input += ' Changed'
    expect(() => compare(evaluate(original), evaluate(b))).toThrow()
  })
  it('includes a real transfer suite', () => {
    const fresh = dispatch('C', 'transfer')
    expect(fresh.cases).toHaveLength(5)
    expect(fresh.cases.every((c) => !original.cases.some((x) => x.id === c.id))).toBe(true)
    expect(evaluate(fresh).totals.possible).toBe(40)
  })
})
it('rejects a scorer that passes its sentinels and then hides one real error', () => {
  const b = dispatch('B')
  expect(() =>
    evaluate(b, 1, (item, raw) => {
      const row = score(item, raw)
      if (item.id === 'S11') {
        row.checks[5].status = 'pass'
        row.pass = true
        row.critical = false
      }
      return row
    }),
  ).toThrow('check evidence disagree')
})
