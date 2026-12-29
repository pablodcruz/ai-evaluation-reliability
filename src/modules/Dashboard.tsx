import { useState } from 'preact/hooks'
import {
  ArrowRight,
  Upload,
  ChevronDown,
  ChartBar,
  History,
  CircleAlert,
  CircleCheck,
  CirclePause,
  Download,
  ArrowUp,
  ArrowUpDown,
} from 'lucide-preact'
import { useSession } from '../platform/session'
import { exportRun, readRun, makeRun, type Run } from '../platform/history'
import { compare, display, percent, type Report, type Metric } from '../core/results'
import { compatible } from '../core/analysis'
import { workedExamples } from '../core/examples'
import { Changes } from '../ui/Changes'
import { Comparison, Evidence, explainable } from '../ui/evidence'
import { Notice, Select } from '../ui/common'
import { modules } from './index'
import './dashboard.css'

const time = (stamp: string) =>
  new Date(stamp).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium' })
const name = (r: Report) => (r.lab === 1 ? 'Prompt ' + r.candidate : r.candidate)
const label = (n: number) => (n === 9 ? 'Sandbox' : (modules[n - 1]?.name ?? 'Other'))
function value(m: Metric) {
  return m.unit === 'ratio' ? m.n + ' / ' + m.d : m.unit === '%' ? percent(m.n, m.d) : display(m)
}
type Row = { run: Run; caption: string }
function Trend({ rows, current, open }: { rows: Row[]; current: Run; open: (r: Run) => void }) {
  const [measure, setMeasure] = useState('Whole cases')
  const options = explainable(current.report).filter((m) =>
    rows.every(({ run }) =>
      explainable(run.report).some((e) => e.name === m.name && e.unit === m.unit),
    ),
  )
  const metric = options.find((m) => m.name === measure) ?? options[0]
  const items = rows.map(({ run, caption }) => ({
    run,
    caption,
    m: explainable(run.report).find((e) => e.name === metric.name)!,
  }))
  const max =
    metric.unit === '%' || metric.unit === 'ratio'
      ? 1
      : Math.max(0, ...items.map((t) => (t.m.d ? t.m.n / t.m.d : 0)))
  return (
    <div class="stack trend-block">
      <div class="spread">
        <h2 class="inline">
          <ChartBar />
          Comparable runs
        </h2>
        <Select
          label="Measure"
          value={metric.name}
          options={options.map((m) => m.name)}
          onValue={setMeasure}
        />
      </div>
      <p class="small">
        {metric.description} Bars start at zero and end at{' '}
        {metric.unit === '%' || metric.unit === 'ratio' ? '100%' : 'the highest value shown'}.
        Select a bar to change the run under review.
      </p>
      <div class="trend" role="group" aria-label="Comparable runs in order">
        {items.map(({ run, m, caption }) => (
          <button
            key={run.id}
            class="trend-line"
            aria-pressed={run === current}
            onClick={() => open(run)}
          >
            <span class="trend-label">
              <strong>{name(run.report)}</strong>
              {caption.startsWith('#') && <small>{caption}</small>}
            </span>
            <span class="track" aria-hidden="true">
              <span style={{ width: (max && m.d ? (100 * m.n) / m.d / max : 0) + '%' }} />
            </span>
            <span class="trend-score">
              <strong>{value(m)}</strong>
              {m.unit === '%' && (
                <small>
                  {m.n} / {m.d}
                </small>
              )}
            </span>
            <span class={run.report.totals.critical ? 'risk trend-flag' : 'trend-flag muted'}>
              {run.report.totals.critical > 0 && <CircleAlert size={14} />}
              {run.report.totals.critical} critical
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
export function Dashboard() {
  const { runs } = useSession()
  const [samples] = useState(() => workedExamples().map(makeRun))
  const [example, setExample] = useState(!runs.length)
  const [imported, setImported] = useState<Run | null>(null),
    [message, notify] = useState('')
  const [id, select] = useState(''),
    [againstId, setBase] = useState<string | null>(null),
    [filter, setFilter] = useState('')
  const source = example ? samples : runs
  const labs = [...new Set(source.map((r) => r.report.lab))].sort((a, b) => a - b)
  const visible = source.filter((r) => !filter || r.report.lab === Number(filter))
  const current =
    imported || visible.find((x) => x.id === id) || (example && !filter ? samples[1] : visible[0])
  function caption(r: Run) {
    if (r.imported) return 'External report'
    return example ? r.report.origin : '#' + (runs.length - runs.indexOf(r)) + ' · ' + time(r.time)
  }
  const peers =
    current && !current.imported
      ? visible.filter(
          (r) => r.fingerprint === current.fingerprint && compatible(r.report, current.report),
        )
      : []
  const rows = (example ? peers : [...peers].reverse()).map((run) => ({
    run,
    caption: caption(run),
  }))
  const previous = rows.filter((t) => t.run !== current)
  const position = rows.findIndex((t) => t.run === current)
  const preferred = rows.slice(0, position).reverse()
  const auto =
    preferred.find((t) => t.run.report.candidate === current?.report.settings.baseline) ??
    preferred[0]
  const base = againstId === null ? auto?.run : previous.find((t) => t.run.id === againstId)?.run
  function open(run?: Run) {
    select(run?.id ?? '')
    setImported(null)
    setBase(null)
    notify('')
  }
  function switchTo(next: boolean) {
    setExample(next)
    setFilter('')
    open()
  }
  async function load(file: File) {
    try {
      if (file.size > 2000000) throw Error()
      const run = readRun(await file.text())
      notify('')
      setBase(null)
      setImported(run)
    } catch {
      notify(
        'Cannot open that report. Choose a valid lab JSON export under 2 MB that reproduces with this version of the lab.',
      )
    }
  }
  const view = current?.report
  const target = view?.cases.filter((c) => (view.totals.critical ? c.critical : !c.pass)) ?? []
  const delta = base && view ? compare(base.report, view) : null
  const blocked = view?.verdict === 'Block'
  const advancing = view?.verdict === 'Advance'
  const Icon = blocked ? CircleAlert : advancing ? CircleCheck : CirclePause
  return (
    <div class="stack board">
      <div class="spread board-title">
        <div>
          <h1>
            Dashboard<span>.</span>
          </h1>
        </div>
        <label class="secondary file">
          <Upload />
          Open report
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (f) void load(f)
            }}
          />
        </label>
      </div>
      {message && <Notice tone="bad">{message}</Notice>}
      {imported ? (
        <Notice>
          External report · read-only. Scores and verdict reproduced locally. The source of the
          observations and reviewer inputs remains unverified.{' '}
          <button class="link" onClick={() => setImported(null)}>
            Close report
          </button>
        </Notice>
      ) : (
        <>
          <div class="spread board-source">
            <div class="filters" role="group" aria-label="Run source">
              <button aria-pressed={!example} onClick={() => switchTo(false)}>
                My runs ({runs.length})
              </button>
              <button aria-pressed={example} onClick={() => switchTo(true)}>
                Worked examples
              </button>
            </div>
            <p class="small">
              {example
                ? samples.length + ' examples. Your own runs stay separate.'
                : 'Up to 50 runs in this browser when storage is available.'}
            </p>
          </div>
          {visible.length > 0 && (
            <div class="dashboard-select">
              {labs.length > 1 && (
                <Select
                  label="Exercise"
                  value={filter}
                  options={[
                    ['', 'All exercises'],
                    ...labs.map((n) => [String(n), label(n)] as const),
                  ]}
                  onValue={(v) => {
                    setFilter(v)
                    open()
                  }}
                />
              )}
              <Select
                label={example ? 'Worked example' : 'Saved run'}
                value={current?.id ?? ''}
                options={visible.map((r) => [r.id, name(r.report) + ' · ' + caption(r)] as const)}
                onValue={(chosen) => open(visible.find((r) => r.id === chosen))}
              />
            </div>
          )}
        </>
      )}
      {!current || !view ? (
        <section class="panel stack">
          <h2>Start with a pair of prompts</h2>
          <p>Run an exercise or choose Worked examples to explore the evidence.</p>
          <a class="primary self" href="#/eval-1">
            Start the first lab
            <ArrowRight />
          </a>
        </section>
      ) : (
        <Evidence
          report={view}
          prior={base?.report}
          run={current}
          categories
          overview={({ headlines, inspect, showCases, viewSummary }) => (
            <>
              <section class="panel stack run-summary" aria-label="Run summary">
                <div class="spread summary-title">
                  <div>
                    <div class="eyebrow">{label(view.lab)}</div>
                    <h2>{name(view)}</h2>
                  </div>
                  <button class="secondary" onClick={() => exportRun(current)}>
                    <Download size={17} /> Export JSON
                  </button>
                </div>
                <div class={'decision ' + (blocked ? 'blocked' : advancing ? 'advance' : 'review')}>
                  <div role="status">
                    <h3>
                      <Icon size={21} /> {view.verdict}
                    </h3>
                    <p>{view.reason}</p>
                  </div>
                  <button
                    class="primary"
                    onClick={(e) => {
                      if (target.length === 1) {
                        e.currentTarget.focus({ preventScroll: true })
                        inspect(target[0].id)
                      } else
                        showCases(
                          view.totals.critical ? 'Critical' : target.length ? 'Failed' : 'All',
                        )
                    }}
                  >
                    {target.length === 1
                      ? 'Inspect failure'
                      : !target.length
                        ? 'See all cases'
                        : view.totals.critical
                          ? 'Inspect critical cases'
                          : 'Inspect failures'}
                    <ArrowRight size={18} />
                  </button>
                </div>
                {headlines}
                <p class="small metric-hint">Choose a score to see its calculation and cases.</p>
                <div class="spread run-basis">
                  <p class="small">
                    <strong>{view.origin}</strong> · {view.dataset} · {view.method}
                    {view.model && ' · ' + view.model}
                    {!example && !imported && ' · ' + caption(current)}
                    {imported && ' · ' + time(current.time)}
                  </p>
                  {!imported && (
                    <a class="link" href={view.lab === 9 ? '#/sandbox' : '#/eval-' + view.lab}>
                      {example && !runs.length && view.lab === 1
                        ? 'Start with a pair of prompts'
                        : 'Open exercise'}{' '}
                      <ArrowRight size={16} />
                    </a>
                  )}
                </div>
                {view.settings.review !== undefined && (
                  <div class="source">
                    <strong>Review · {String(view.settings.review)}</strong>
                    {view.settings.decision && <p>Learner decision · {view.settings.decision}</p>}
                  </div>
                )}
              </section>
              {!imported && (
                <section class="panel stack comparisons" aria-label="Compare runs">
                  {rows.length > 1 ? (
                    <div class="compare-grid">
                      <div class="stack">
                        <Trend rows={rows} current={current} open={open} />
                        <button class="link self" onClick={viewSummary}>
                          <ArrowUp size={16} /> View selected run
                        </button>
                      </div>
                      <div class="stack compare-block">
                        <h2 class="inline">
                          <ArrowUpDown />
                          {base ? 'Change since ' + name(base.report) : 'Compare two runs'}
                        </h2>
                        <Select
                          label="Comparison baseline"
                          options={[
                            ['', 'No comparison'],
                            ...previous.map(
                              (t) => [t.run.id, name(t.run.report) + ' · ' + t.caption] as const,
                            ),
                          ]}
                          value={base?.id ?? ''}
                          onValue={setBase}
                        />
                        {base && delta && (
                          <>
                            <div class="case-changes">
                              <button
                                class="secondary"
                                disabled={!delta.fixed.length}
                                onClick={() => showCases('Fixed')}
                              >
                                {delta.fixed.length} fixed
                                {delta.fixed.length > 0 && <ArrowRight size={16} />}
                              </button>
                              <button
                                class="secondary"
                                disabled={!delta.lost.length}
                                onClick={() => showCases('New failures')}
                              >
                                {delta.lost.length} new{' '}
                                {delta.lost.length === 1 ? 'failure' : 'failures'}
                                {delta.lost.length > 0 && <ArrowRight size={16} />}
                              </button>
                            </div>
                            <Changes before={base.report} after={view} />
                            <details>
                              <summary>
                                Full comparison <ChevronDown />
                              </summary>
                              <Comparison before={base.report} after={view} />
                            </details>
                          </>
                        )}
                        <small>
                          Same cases, reference, evaluator and output source. Changing the baseline
                          here leaves the original verdict intact.
                        </small>
                      </div>
                    </div>
                  ) : (
                    <p class="muted">
                      This is the only run with this evidence and scoring method. Repeat the
                      exercise with a change to compare results.
                    </p>
                  )}
                  {example ? (
                    <small>
                      Judge and feedback exercises need your decisions. Find them under My runs
                      after you take part.
                    </small>
                  ) : (
                    <details>
                      <summary>
                        <History />
                        Browse saved runs · {visible.length}
                        <ChevronDown />
                      </summary>
                      <div class="runs" aria-label="Select a run">
                        {visible.map((run) => (
                          <button
                            onClick={() => open(run)}
                            aria-pressed={current === run}
                            key={run.id}
                          >
                            <span class="mono">{label(run.report.lab)}</span>
                            <strong>{name(run.report)}</strong>
                            <span>{caption(run)}</span>
                            <b>
                              {percent(run.report.totals.passed, run.report.totals.total)} cases
                            </b>
                          </button>
                        ))}
                      </div>
                    </details>
                  )}
                </section>
              )}
            </>
          )}
        />
      )}
    </div>
  )
}
