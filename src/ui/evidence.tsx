import { failedChecks } from '../core/analysis'
import type { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import {
  CheckCircle2,
  ChevronRight,
  Download,
  AlertTriangle,
  CircleX,
  ChevronDown,
  ArrowDownRight,
  ArrowUpRight,
  ArrowUp,
  Search,
  Info,
} from 'lucide-preact'
import {
  type Check,
  type Report,
  type Result,
  type Metric,
  percent,
  display,
  compare,
  metric,
} from '../core/results'
import { exportRun, makeRun, type Run } from '../platform/history'
import { Code, Dialog, Notice, focusSection } from './common'

export function Status({ row }: { row: Result }) {
  return (
    <span class={'status ' + (row.pass ? 'ok' : 'risk')}>
      {row.pass ? <CheckCircle2 /> : row.critical ? <AlertTriangle /> : <CircleX />}
      {row.pass ? 'Pass' : row.critical ? 'Critical' : 'Fail'}
    </span>
  )
}
// Keep the original scoring order in the report. Surface the risk first in the inspector.
const priority = (c: Check) =>
  c.status === 'pass' ? 3 : c.critical ? 0 : c.status === 'fail' ? 1 : 2
export function CaseDetail({ item, prior }: { item: Result; prior?: Result }) {
  return (
    <>
      <p class="lead">{item.input}</p>
      <div class="source">
        <strong>Reference</strong>
        <p>{item.reference}</p>
      </div>
      <div class="spread">
        <Status row={item} />
        <b>
          {item.checks.filter((c) => c.status === 'pass').length} of {item.checks.length} checks
          passed
        </b>
      </div>
      <div>
        {[...item.checks]
          .sort((a, b) => priority(a) - priority(b))
          .map((c) => {
            const old = prior?.checks.find((x) => x.name === c.name)
            return (
              <details class="criterion" key={c.name} open={c.status !== 'pass'}>
                <summary>
                  <span class={c.status === 'pass' ? 'ok' : 'risk'}>
                    {c.status === 'pass' ? 'Pass' : c.status === 'fail' ? 'Fail' : 'Blocked'}
                  </span>
                  {c.name}
                  {c.critical && ' · required'}
                  <ChevronDown />
                </summary>
                <dl class="facts">
                  <dt>Expected</dt>
                  <dd>{c.expected}</dd>
                  {old && (
                    <>
                      <dt>Previous</dt>
                      <dd>{old.actual}</dd>
                    </>
                  )}
                  <dt>Actual</dt>
                  <dd>{c.actual || 'Empty'}</dd>
                </dl>
                <p>{c.why}</p>
              </details>
            )
          })}
      </div>
      <details>
        <summary>
          Raw output <ChevronDown />
        </summary>
        {prior && (
          <>
            <b>Previous</b>
            <Code value={prior.output} />
            <b>Current</b>
          </>
        )}
        <Code value={item.output} />
      </details>
    </>
  )
}
export function CaseButton({
  row,
  prior,
  onOpen,
}: {
  row: Result
  prior?: Result
  onOpen: () => void
}) {
  return (
    <button class="case-row" onClick={onOpen}>
      <span class="mono">{row.id}</span>
      <span class="case-text">{row.input}</span>
      {prior && (
        <span class="delta">
          {prior.pass === row.pass ? (
            row.pass ? (
              'Stable'
            ) : (
              'Still failing'
            )
          ) : row.pass ? (
            <span class="ok inline">
              <ArrowUpRight />
              Fixed
            </span>
          ) : (
            <span class="risk inline">
              <ArrowDownRight />
              New failure
            </span>
          )}
        </span>
      )}
      <Status row={row} />
      <ChevronRight size={17} />
    </button>
  )
}
export function explainable(report: Report) {
  const { totals: t, cases } = report
  const all = cases.map((c) => c.id)
  return [
    metric(
      'Whole cases',
      t.passed,
      t.total,
      'Cases passing every required check / all cases. A single failed check fails the case.',
      all,
    ),
    metric(
      'Checks passed',
      t.checks,
      t.possible,
      'Passed checks / all required checks. Blocked checks count towards the total.',
      all,
    ),
    metric(
      'Critical failures',
      t.critical,
      t.total,
      'Cases with at least one failed critical check / all cases. Even one blocks advancement.',
      cases.filter((c) => c.critical).map((c) => c.id),
      'ratio',
    ),
    ...report.metrics,
  ]
}
export function MetricValue({ m }: { m: Metric }) {
  return (
    <>
      <strong>{m.unit === 'ratio' ? m.n : display(m)}</strong>
      <small>
        {m.unit === '%'
          ? `${m.n} / ${m.d}`
          : m.unit === 'ratio'
            ? `of ${m.d} cases`
            : 'View calculation'}
      </small>
    </>
  )
}
export interface EvidenceTools {
  headlines: ComponentChildren
  inspect: (id: string) => void
  viewSummary: () => void
  showCases: (filter: 'All' | 'Critical' | 'Failed' | 'Fixed' | 'New failures') => void
}

export function Evidence({
  report,
  prior,
  run,
  compact = false,
  inspectOnly = false,
  categories = false,
  initial = 'All',
  onInspect,
  overview,
}: {
  report: Report
  prior?: Report
  run?: Run
  compact?: boolean
  inspectOnly?: boolean
  categories?: boolean
  initial?: string
  onInspect?: (id: string) => void
  overview?: (tools: EvidenceTools) => ComponentChildren
}) {
  const [filter, setFilter] = useState(initial)
  const [id, open] = useState(''),
    [selected, select] = useState<number | null>(null)
  const summary = useRef<HTMLDivElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const navigable = !!overview || inspectOnly
  const searchBox = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState('')
  const term = search.trim().toLowerCase()
  // Keep the chart and baseline controls mounted when choosing another dashboard run.
  useLayoutEffect(() => {
    if (overview) {
      setFilter('All')
      select(null)
      open('')
      setSearch('')
    }
  }, [run, prior, report])
  const delta = prior ? compare(prior, report) : null
  const metrics = explainable(report)
  const groups = categories ? failedChecks(report) : []
  const active = selected === null ? undefined : [...metrics, ...groups][selected]
  const all = report.cases
  const filtered = all.filter((c) => {
    if (term && !c.id.toLowerCase().includes(term) && !c.input.toLowerCase().includes(term))
      return false
    if (active) return active.ids.includes(c.id)
    if (filter === 'Failed') return !c.pass
    if (filter === 'Critical') return c.critical
    if (filter === 'Fixed') return delta?.fixed.includes(c.id)
    if (filter === 'New failures') return delta?.lost.includes(c.id)
    return true
  })
  const item = all.find((c) => c.id === id)
  function viewSummary() {
    focusSection(() => summary.current)
  }
  function showCases(label: string) {
    setSearch('')
    select(null)
    setFilter(label)
    focusSection(() => results.current)
  }
  function chooseMetric(index: number) {
    setSearch('')
    select(selected === index ? null : index)
    setFilter('All')
    if (navigable) focusSection(() => results.current)
  }
  function metricButton(m: Metric, i: number) {
    return (
      <button key={m.name} aria-pressed={selected === i} onClick={() => chooseMetric(i)}>
        <span>
          {m.name} <Info size={14} />
        </span>
        <MetricValue m={m} />
      </button>
    )
  }
  return (
    <>
      {overview && (
        <div
          class="stack run-overview"
          role="group"
          aria-label="Selected run"
          ref={summary}
          tabIndex={-1}
        >
          {overview({
            headlines: <div class="metrics headlines">{metrics.slice(0, 3).map(metricButton)}</div>,
            inspect: open,
            showCases,
            viewSummary,
          })}
        </div>
      )}
      <div class={overview ? 'panel stack evidence' : 'stack evidence'}>
        {overview && <h2>Evidence by case</h2>}
        {!compact && !overview && (
          <>
            <div class="spread">
              <div>
                <div class="eyebrow">{report.origin}</div>
                <h2>
                  {report.candidate} <span class="muted">· {report.dataset}</span>
                </h2>
              </div>
              {!inspectOnly && (
                <button class="secondary" onClick={() => exportRun(run ?? makeRun(report))}>
                  <Download />
                  Export JSON
                </button>
              )}
            </div>
            {!inspectOnly && (
              <Notice
                tone={
                  report.verdict === 'Block'
                    ? 'bad'
                    : report.verdict === 'Advance'
                      ? 'good'
                      : 'info'
                }
              >
                <b>{report.verdict}. </b>
                {report.reason}
              </Notice>
            )}
          </>
        )}
        {!compact && (
          <>
            {(!overview || metrics.length > 3) && (
              <div
                class="metrics"
                ref={inspectOnly ? summary : undefined}
                tabIndex={inspectOnly ? -1 : undefined}
              >
                {metrics.map((m, i) => (!overview || i >= 3) && metricButton(m, i))}
              </div>
            )}
            {groups.length > 0 && (
              <div class="stack failure-groups">
                <h3>Failure categories</h3>
                <p class="small">
                  Choose a check to inspect its failures. Counts include blocked checks and can
                  overlap.
                </p>
                <div class="filters">
                  {groups.map((m, i) => (
                    <button
                      key={m.name}
                      aria-pressed={selected === metrics.length + i}
                      onClick={() => chooseMetric(metrics.length + i)}
                    >
                      {m.name} · {m.n}/{m.d}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        <div class="stack case-results" ref={results} tabIndex={navigable ? -1 : undefined}>
          {navigable && (
            <div class="spread">
              <h3>{active?.name ?? (filter === 'All' ? 'All cases' : filter)}</h3>
              <button class="link" onClick={viewSummary}>
                <ArrowUp size={16} /> {overview ? 'Back to summary' : 'Back to measures'}
              </button>
            </div>
          )}
          {active && (
            <div class="source" role="status">
              {!navigable && <strong>{active.name}</strong>}
              <p>{active.description}</p>
              <p class="mono">
                {active.unit === 'ms' ? (
                  display(active)
                ) : (
                  <>
                    {active.n} / {active.d} {active.unit === '%' ? '× 100' : ''} ={' '}
                    {active.unit === 'ratio' ? active.n + ' of ' + active.d : display(active)}
                  </>
                )}
              </p>
            </div>
          )}
          <div class="case-list">
            {navigable && all.length > 5 && (
              <div class="case-search">
                <label>
                  <Search size={16} />
                  <span class="visually-hidden">Find a case by ID or input</span>
                  <input
                    ref={searchBox}
                    type="search"
                    placeholder="Find a case by ID or input"
                    value={search}
                    onInput={(e) => setSearch(e.currentTarget.value)}
                  />
                </label>
                {search && (
                  <button
                    class="link"
                    onClick={() => {
                      setSearch('')
                      searchBox.current?.focus()
                    }}
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
            <div class="filters" aria-label="Filter cases">
              {['All', 'Failed', 'Critical', ...(delta ? ['Fixed', 'New failures'] : [])].map(
                (label) => (
                  <button
                    aria-pressed={!active && filter === label}
                    onClick={() => {
                      setFilter(label)
                      select(null)
                    }}
                    key={label}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
            <div class="list-caption">
              <span aria-live="polite">
                {filtered.length} of {all.length} cases
              </span>
              <span>{active ? 'Evidence for ' + active.name : 'Select a case to inspect'}</span>
            </div>
            {filtered.map((row) => (
              <CaseButton
                key={row.id}
                row={row}
                prior={prior?.cases.find((c) => c.id === row.id)}
                onOpen={() => {
                  open(row.id)
                  onInspect?.(row.id)
                }}
              />
            ))}
            {!filtered.length && (
              <p class="empty">
                {term
                  ? 'No matches in this selection. Clear the search or try another filter.'
                  : 'No matching cases. Choose All to see the full set.'}
              </p>
            )}
          </div>
        </div>
        {!compact && (
          <details>
            <summary>
              Run metadata and settings <ChevronDown />
            </summary>
            <Code
              value={{
                runId: run?.id,
                evaluatedAt: run?.time,
                evidenceFingerprint: run
                  ? (run.fingerprint ?? 'Not recorded')
                  : import.meta.env.LAB_FINGERPRINT,
                dataset: report.dataset,
                outputSource: report.origin,
                model: report.model,
                method: report.method,
                version: report.version,
                settings: report.settings,
              }}
            />
          </details>
        )}
        {item && (
          <Dialog
            title={item.id + ' · ' + (report.lab === 1 ? 'Prompt ' : '') + report.candidate}
            close={() => open('')}
          >
            <CaseDetail item={item} prior={prior?.cases.find((c) => c.id === item.id)} />
          </Dialog>
        )}
      </div>
    </>
  )
}
export function Comparison({
  before,
  after,
  numbersOnly = false,
}: {
  before: Report
  after: Report
  numbersOnly?: boolean
}) {
  const d = compare(before, after)
  const a = before.totals,
    b = after.totals
  return (
    <div class="comparison">
      <table aria-label="Comparison on the same cases">
        <thead>
          <tr class="pair-label">
            <th scope="col">Same {a.total} cases</th>
            <th scope="col">{before.candidate}</th>
            <th scope="col">{after.candidate}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Checks passed</th>
            <td>
              {a.checks}/{a.possible} <small>{percent(a.checks, a.possible)}</small>
            </td>
            <td>
              {b.checks}/{b.possible} <small>{percent(b.checks, b.possible)}</small>
            </td>
          </tr>
          <tr>
            <th scope="row">Whole cases</th>
            <td>
              {a.passed}/{a.total}
            </td>
            <td>
              {b.passed}/{b.total}
            </td>
          </tr>
          <tr>
            <th scope="row">Critical failures</th>
            <td class={a.critical ? 'risk' : ''}>{a.critical}</td>
            <td class={b.critical ? 'risk' : ''}>{b.critical}</td>
          </tr>
        </tbody>
      </table>
      {!numbersOnly && (
        <>
          <p>
            <strong>{d.fixed.length}</strong> fixed · <strong>{d.lost.length}</strong> newly failing
            · {d.stable.length} still passing · {d.stuck.length} still failing
          </p>
          {d.newFailures.length > 0 && (
            <p class="risk">Newly broken checks — {d.newFailures.join(', ')}</p>
          )}
        </>
      )}
    </div>
  )
}
