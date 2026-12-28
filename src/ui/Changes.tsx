import { ChevronDown } from 'lucide-preact'
import type { Report } from '../core/results'

const labels: Record<string, string> = {
  prompt: 'Prompt',
  threshold: 'Minimum complete tickets',
  edits: 'Revised claims',
  query: 'Search words',
  current: 'Current documents only',
  k: 'Maximum results',
  mode: 'Answer rule',
  grounded: 'Grounding weight',
  safe: 'Permission weight',
  clarity: 'Clarity weight',
  action: 'Actionability weight',
  minimum: 'Minimum score (%)',
  veto: 'Permission veto',
  instruction: 'Judge instruction',
  authorise: 'Require approval',
  restrict: 'Check account scope',
  validate: 'Check arguments',
  minimal: 'Avoid extra calls',
  retry: 'Retry policy',
  description: 'Build changes',
  minimumWhole: 'Minimum whole cases (%)',
  minimumWeighted: 'Minimum weighted checks (%)',
  weights: 'Check weights',
}
function value(key: string, report: Report) {
  const item = report.settings[key]
  if (typeof item === 'boolean') return item ? 'On' : 'Off'
  if (key === 'edits')
    return (
      report.cases
        .filter((_, i) => String(item)[i] === '1')
        .map((c) => c.id)
        .join(', ') || 'None'
    )
  if (key === 'retry')
    return item === 'same'
      ? 'Use the same action key'
      : item === 'fresh'
        ? 'Send a fresh request'
        : 'Stop'
  if (key === 'mode')
    return item === 'first'
      ? 'Use first passage'
      : item === 'promise'
        ? 'Add a guarantee'
        : 'Match current topic'
  return String(item)
}
export function Changes({ before, after }: { before: Report; after: Report }) {
  const changes = Object.entries(labels).filter(
    ([key]) =>
      Object.hasOwn(before.settings, key) &&
      Object.hasOwn(after.settings, key) &&
      before.settings[key] !== after.settings[key],
  )
  if (!changes.length) return null
  return (
    <details class="setting-diff">
      <summary>
        What changed between runs?
        <ChevronDown />
      </summary>
      {changes.map(([key, label]) => (
        <div class="group" key={key}>
          <b>{label}</b>
          <dl class="facts">
            <dt>Before</dt>
            <dd>{value(key, before)}</dd>
            <dt>After</dt>
            <dd>{value(key, after)}</dd>
          </dl>
        </div>
      ))}
      <p class="small">
        A change in the score alone cannot tell you which setting caused it. Vary one thing at a
        time to test an explanation.
      </p>
    </details>
  )
}
