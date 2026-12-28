import { expect, it } from 'vitest'
import { defaults, retrieve, search } from '../src/core/retrieval'
it('demonstrates a conflicting source, re-ranking and recall trade-off', () => {
  const settings = defaults(0)
  const first = retrieve(0, settings)
  expect(first.ranked[0].id).toBe('P1.1')
  expect(first.fault).toBe('Retrieval failure')
  const final = retrieve(0, { ...settings, mode: 'careful', current: true, k: 6 })
  expect(final.gold).toEqual(['P2.1', 'P6.1'])
  expect(final.hits).toHaveLength(2)
  expect(final.fault).toBe('Checks met')
  expect(final.report.metrics[0].d).toBeGreaterThan(2)
  expect(retrieve(0, { ...settings, mode: 'promise', current: true, k: 6 }).fault).toBe(
    'Answer failure',
  )
})
it('exposes a flawed key, handles no evidence, and regroups documents', () => {
  const s = {
    ...defaults(0),
    mode: 'careful' as const,
    current: true,
    query: 'accepts freight depots',
    k: 6,
  }
  expect(retrieve(0, { ...s, oldKey: true }).fault).toBe('Evaluation failure')
  expect(retrieve(0, s).report.totals.passed).toBe(1)
  expect(search({ ...s, whole: true })[0].passages.length).toBe(2)
  const absent = retrieve(3, { ...s, query: 'xyz' })
  expect(absent.report.metrics.map((m) => m.d)).toEqual([0, 0])
  expect(absent.report.totals.passed).toBe(1)
  expect(retrieve(2, { ...s, query: 'xyz' }).report.totals.passed).toBe(0)
  expect(() => search({ ...s, query: ' ' })).toThrow()
})
