import { it, expect } from 'vitest'
import { makeRun, packRun, readRun } from '../src/platform/history'
import { evaluate, dispatch } from '../src/core/triage'
it('round-trips a report while distinguishing imported judgement', () => {
  const run = makeRun(evaluate(dispatch('B')))
  expect(readRun(packRun(run))).toEqual({ ...run, imported: true })
  const data = JSON.parse(packRun(run))
  data.run.report.totals.passed = 15
  expect(() => readRun(JSON.stringify(data))).toThrow()
  expect(() => readRun('{}')).toThrow()
})
it('repeats independently of execution metadata', () => {
  expect(evaluate(dispatch('A'))).toEqual(evaluate(dispatch('A')))
})
