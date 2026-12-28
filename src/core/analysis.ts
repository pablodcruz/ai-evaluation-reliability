import { compare, metric, type Report } from './results'
export function compatible(a: Report, b: Report) {
  if (a.origin !== b.origin || a.model !== b.model) return false
  if (a.lab === 5 && a.settings.humanPreferences !== b.settings.humanPreferences) return false
  try {
    compare(a, b)
    return true
  } catch {
    return false
  }
}
export function failedChecks(report: Report) {
  const groups = new Map<string, { ids: string[]; total: number }>()
  for (const c of report.cases)
    for (const f of c.checks) {
      const group = groups.get(f.name) ?? { ids: [], total: 0 }
      group.total++
      if (f.status !== 'pass') group.ids.push(c.id)
      groups.set(f.name, group)
    }
  return Array.from(groups.entries())
    .filter(([, v]) => v.ids.length)
    .sort(([, a], [, b]) => b.ids.length - a.ids.length)
    .map(([key, v]) =>
      metric(
        key,
        v.ids.length,
        v.total,
        'Failed or blocked checks / cases tested for this criterion. A case can appear under several criteria.',
        v.ids,
      ),
    )
}
