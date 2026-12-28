import { it, expect } from 'vitest'
import { ground, review } from '../src/core/grounding'
import { compare } from '../src/core/results'
it('keeps citation, grounding and later factual correctness separate', () => {
  const before = ground(Array(6).fill(false))
  expect(before.metrics.map((m) => [m.n, m.d])).toEqual([
    [3, 6],
    [2, 5],
    [2, 5],
  ])
  expect(before.cases[0].checks.map((c) => c.status)).toEqual(['pass', 'pass', 'fail', 'pass'])
  expect(before.cases[3].checks[1].status).toBe('fail')
  expect(before.cases.filter((c) => c.pass).map((c) => c.id)).toEqual(['C5'])
  const after = ground([true, true, true, true, false, true])
  expect(after.totals.passed).toBe(6)
  expect(compare(before, after).fixed).toEqual(['C1', 'C2', 'C3', 'C4', 'C6'])
})
it('checks both classification and evidence and rejects missing answers', () => {
  expect(review(2, 'Unsupported', 'none')).toEqual({ classRight: true, linkRight: true })
  expect(review(4, 'Excessive refusal', 'D3')).toEqual({ classRight: false, linkRight: true })
  expect(() => review(2, '', 'none')).toThrow()
  expect(() => ground([false])).toThrow()
})
it('scores a rewritten answer from explicit labels instead of granting a pass for an edit', async () => {
  const { fixes, assessResponse } = await import('../src/core/grounding')
  expect(assessResponse({ ...fixes[0], cite: 'D2', fact: 'Incorrect' })).toEqual({
    backed: true,
    citation: false,
    trueFact: false,
    refusalOK: true,
  })
  expect(assessResponse({ ...fixes[4], label: 'Excessive refusal' }).refusalOK).toBe(false)
})
