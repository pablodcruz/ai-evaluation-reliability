import { replay } from '../core/replay'
import { z } from 'zod'
import { assess, specSchema, type Report } from '../core/results'

export type Run = {
  id: string
  time: string
  report: Report
  fingerprint?: string
  imported?: boolean
}
export type Journal = { completed: number[]; runs: Run[]; drafts: Record<string, unknown> }
export const storageKey = 'training-partner:reliability:v1'
export const empty = (): Journal => ({ completed: [], runs: [], drafts: {} })
const storedReport = specSchema.extend({
  version: z.literal('1.0'),
  totals: z.strictObject({
    checks: z.number(),
    possible: z.number(),
    total: z.number(),
    passed: z.number(),
    critical: z.number(),
  }),
})
const runSchema = z
  .strictObject({
    id: z.string().min(1).max(80),
    time: z.iso.datetime(),
    fingerprint: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
    report: storedReport,
    imported: z.boolean().optional(),
  })
  .transform((run) => {
    const { totals, version, ...spec } = run.report
    const result = assess(spec)
    if (
      version !== result.version ||
      Object.entries(totals).some(
        ([key, count]) => result.totals[key as keyof typeof totals] !== count,
      )
    )
      throw Error('Inconsistent saved totals')
    return { ...run, report: result }
  })
const journalSchema = z.strictObject({
  runs: z.array(runSchema).max(50),
  completed: z.array(z.number().int().min(1).max(8)).max(8),
  drafts: z.record(z.string(), z.unknown()),
})
export function restore(): { journal: Journal; issue: string } {
  try {
    const json = localStorage.getItem(storageKey)
    if (json) return { journal: journalSchema.parse(JSON.parse(json)), issue: '' }
  } catch {
    return {
      journal: empty(),
      issue:
        'Saved data is unavailable. This session is in memory. Reset local progress to try storage again.',
    }
  }
  return { journal: empty(), issue: '' }
}
export function makeRun(report: Report): Run {
  return {
    id:
      globalThis.crypto?.randomUUID?.() ??
      Date.now().toString(36) + Math.random().toString(36).slice(2),
    time: new Date().toISOString(),
    fingerprint: import.meta.env.LAB_FINGERPRINT,
    report,
  }
}
export const packRun = (run: Run) =>
  JSON.stringify({ format: 'training-partner/report-1', run }, null, 2)
export function readRun(json: string): Run {
  if (new TextEncoder().encode(json).length > 2_000_000) throw Error('File exceeds limit')
  const { run } = z
    .strictObject({ format: z.literal('training-partner/report-1'), run: runSchema })
    .parse(JSON.parse(json))
  return { ...run, report: replay(run.report), imported: true }
}
export function download(name: string, content: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export const exportRun = (run: Run) =>
  download(`eval-${run.report.lab}-${run.time.slice(0, 10)}.json`, packRun(run))
