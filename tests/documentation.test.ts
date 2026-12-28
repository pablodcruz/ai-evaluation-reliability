import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { resolve, dirname, relative } from 'node:path'
import { it, expect } from 'vitest'
import glossary from '../content/glossary.json'
import { parseSample, custom, runSandbox, defaults } from '../src/core/sandbox'
import { compare } from '../src/core/results'

it('keeps public documentation links inside this checkout and the printed glossary current', () => {
  const docs = [
    ...readdirSync('.'),
    ...readdirSync('docs', { recursive: true, encoding: 'utf8' }).map((p) => 'docs/' + p),
  ].filter((p) => p.endsWith('.md'))
  for (const file of docs) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/\]\(([^\n)]+)\)/g)) {
      const link = m[1]
      if (link.startsWith('https://')) continue
      const path = link.split('#')[0]
      if (!path) continue
      const target = resolve(dirname(file), path)
      expect(
        relative(process.cwd(), target).startsWith('..'),
        file + ' links outside the project',
      ).toBe(false)
      expect(existsSync(target), file + ' → ' + link).toBe(true)
    }
  }
  const printed = readFileSync('docs/glossary.md', 'utf8')
  for (const [name, definition] of Object.entries(glossary)) {
    expect(printed).toContain('**' + name + '**')
    expect(printed).toContain(definition)
  }
})

it('reproduces the public practice worksheet before and after a one-field repair', () => {
  const rows = parseSample(readFileSync('docs/examples/routing.jsonl', 'utf8'))
  const before = runSandbox(custom(rows), defaults)
  expect(before.totals).toEqual({ checks: 15, possible: 16, total: 2, passed: 1, critical: 1 })
  expect(before.verdict).toBe('Block')
  rows[1].raw = JSON.stringify({ ...JSON.parse(rows[1].raw), route: 'on-call' })
  const after = runSandbox(custom(rows), defaults)
  expect(after.totals).toEqual({ checks: 16, possible: 16, total: 2, passed: 2, critical: 0 })
  expect(after.verdict).toBe('Advance')
  expect(compare(before, after).fixed).toEqual(['W02'])
})
