import { expect, test } from 'vitest'
import {
  asRows,
  parseSample,
  serialise,
  runSandbox,
  defaults,
  builtin,
  custom,
} from '../src/core/sandbox'
import { compatible } from '../src/core/analysis'
const b = builtin('examples', 'B')
const sample = asRows(b)
test('JSON arrays and JSONL preserve strings, including embedded newlines', () => {
  const edited = [{ ...sample[0], input: 'One line\nMore detail', raw: '}{' }, sample[2]]
  for (const lines of [true, false]) {
    const result = parseSample(serialise(edited, lines))
    expect(result).toEqual(edited)
    expect(runSandbox(custom(result), { ...defaults, gate: 0, rate: 0 }).verdict).toBe('Hold')
  }
})
test('unexpected fields, bad references, duplicates and excessive data are rejected', () => {
  const row = sample[0]
  for (const data of [
    [],
    [row, row],
    [{ ...row, command: 'x' }],
    [{ ...row, expected: {} }],
    [{ ...row, id: '?' }],
    [{ ...row, raw: null }],
    [{ ...row, input: 'a'.repeat(1201) }],
  ]) {
    expect(() => parseSample(JSON.stringify(data))).toThrow()
  }
  for (const raw of ['foo', 'null', '[', serialise([row], true) + 'null', ' '.repeat(300001)])
    expect(() => parseSample(raw)).toThrow()
})
test('weights change only the weighted metric and cannot remove an urgent veto', () => {
  const original = runSandbox(b, defaults)
  const other = runSandbox(b, { weights: [0, 0, 0, 0, 0, 10, 0, 0], rate: 0, gate: 0 })
  expect(original.metrics[0]).toMatchObject({ n: 119, d: 120 })
  expect(other.metrics[0]).toMatchObject({ n: 140, d: 150 })
  expect(other.verdict).toBe('Block')
  expect(other.cases).toEqual(original.cases)
  expect(compatible(other, original)).toBe(true)
  const all = Array(8).fill(0)
  expect(() => runSandbox(b, { ...defaults, weights: all })).toThrow()
  expect(runSandbox(builtin('examples', 'C'), defaults).verdict).toBe('Advance')
  expect(runSandbox(builtin('examples', 'C'), { ...defaults, rate: 94 }).verdict).toBe('Hold')
  expect(runSandbox(builtin('capture', 'C'), defaults).totals.checks).toBe(68)
  expect(compatible(other, runSandbox(custom(sample), defaults))).toBe(false)
})
