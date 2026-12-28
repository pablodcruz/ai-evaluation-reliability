import { expect, test } from 'vitest'
import { candidates, duplicateOf, freeze, starter, type Review } from '../src/core/feedback'
import { compare } from '../src/core/results'
const votes: Review[] = [
  { id: 'F1', category: 'Missed outage', decision: 'Correct', route: 'on-call' },
  { id: 'F2', category: 'Confirmed route', decision: 'Accept', route: 'routine' },
  { id: 'F3', category: 'Duplicate', decision: 'Reject', route: null },
  { id: 'F4', category: 'Unclear impact', decision: 'Correct', route: 'review' },
  { id: 'F5', category: 'Missing evidence', decision: 'Reject', route: null },
  { id: 'F6', category: 'Missed outage', decision: 'Correct', route: 'on-call' },
]
test('duplicates, unverified corrections and incomplete reviews cannot enter the suite', () => {
  expect(duplicateOf(2)).toBe('F1')
  expect(duplicateOf(5)).toBeUndefined()
  expect(candidates(votes).map((x) => x.id)).toEqual(['F1', 'F2', 'F4', 'F6'])
  expect(() => candidates(votes.slice(0, 5))).toThrow()
  for (const ids of [[], ['F1', 'F1'], ['F3'], ['F5']])
    expect(() => freeze(votes, ids, 1)).toThrow()
  expect(() => freeze([{ ...votes[0], route: 'routine' }, ...votes.slice(1)], ['F1'], 1)).toThrow()
})
test('explicit approval reveals a recurring failure and preserves the original set', () => {
  const a = freeze(votes, ['F2'], 1),
    b = freeze(votes, ['F1', 'F2', 'F4', 'F6'], 2)
  expect(a.after.verdict).toBe('Advance')
  expect(starter.totals).toMatchObject({ total: 3, passed: 2 })
  expect(b.before.totals).toMatchObject({ total: 7, critical: 3, passed: 3 })
  expect(b.after.totals).toMatchObject({ total: 7, critical: 1, passed: 5 })
  expect(b.after.verdict).toBe('Block')
  expect(compare(b.before, b.after).fixed).toEqual(['S11', 'F1'])
  expect(() => compare(a.before, b.after)).toThrow()
})
