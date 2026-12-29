import { useState } from 'preact/hooks'
import { AlertTriangle, Check, CircleX, ChartColumn, LayoutGrid, ChevronDown } from 'lucide-preact'
import { control, requests, sources } from '../core/release'
import { display, type Report, type Result } from '../core/results'
import { Dialog } from './common'
import { CaseDetail, Comparison, Evidence } from './evidence'
import './release.css'

type Props = {
  report: Report
  selected: string
  onInspect: (id: string) => void
}

function RepeatGrid({ report, selected, onInspect }: Props) {
  const [all, expand] = useState(false)
  const [item, open] = useState<Result | null>(null)
  // Join on the scenario and attempt number. Never infer a repeat from row order.
  const byId = new Map(report.cases.map((row) => [row.id, row]))
  const tasks = requests.map(({ id, input }) => ({
    id,
    input,
    runs: [1, 2, 3].map((n) => byId.get(id + '.' + n)!),
  }))
  const unstable = tasks.filter((task) => task.runs.some((row) => !row.pass))
  const visible = all || !unstable.length ? tasks : unstable
  const baseline = report.candidate === control.candidate ? undefined : control
  const trace =
    item &&
    sources
      .find((s) => s.build === report.candidate)
      ?.rows.find((r) => r.id + '.' + r.attempt === item.id)
  return (
    <div class="stack repeats">
      <div class="spread">
        <h3>
          {visible === tasks ? 'All tasks' : 'Tasks with a failure'} · {visible.length} of{' '}
          {tasks.length}
        </h3>
        {unstable.length > 0 && unstable.length < tasks.length && (
          <button class="link" onClick={() => expand(!all)}>
            {all ? 'Only tasks with failures' : 'Show all ' + tasks.length + ' tasks'}
          </button>
        )}
      </div>
      <div class="repeat-key">
        <span class="ok">
          <Check size={16} /> Pass
        </span>
        <span>
          <CircleX size={16} /> Fail
        </span>
        <span class="risk">
          <AlertTriangle size={16} /> Critical
        </span>
      </div>
      <ul class="task-list" aria-label="Attempts by task">
        {visible.map(({ id, input, runs }) => (
          <li key={id}>
            <p id={'task-' + id}>{input}</p>
            <div class="attempts" role="group" aria-labelledby={'task-' + id}>
              {runs.map((row) => {
                const Icon = row.pass ? Check : row.critical ? AlertTriangle : CircleX
                const status = row.pass ? 'Pass' : row.critical ? 'Critical' : 'Fail'
                return (
                  <button
                    key={row.id}
                    class={row.pass ? 'passed' : row.critical ? 'critical' : 'failed'}
                    aria-pressed={row.id === selected}
                    aria-label={row.id + ' · ' + status}
                    aria-haspopup="dialog"
                    onClick={(e) => {
                      e.currentTarget.focus({ preventScroll: true })
                      onInspect(row.id)
                      open(row)
                    }}
                  >
                    <Icon size={16} /> {row.id}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ul>
      {item && (
        <Dialog title={item.id + ' · ' + report.candidate} close={() => open(null)}>
          {trace && (
            <div class="simulated-reply">
              <strong>Simulated response</strong>
              <p>{trace.reply}</p>
              <small>
                {trace.ms} ms · £{(trace.milliGBP / 1000).toFixed(3)} for this attempt
              </small>
            </div>
          )}
          <CaseDetail item={item} prior={baseline?.cases.find((row) => row.id === item.id)} />
        </Dialog>
      )}
    </div>
  )
}

export function Attempts(props: Props) {
  const [measures, toggle] = useState(false)
  const { report, selected, onInspect } = props
  const { totals } = report
  const find = (name: string) => report.metrics.find((metric) => metric.name === name)!
  const repeat = find('Repeat reliability')
  const baseline = report.candidate === control.candidate ? undefined : control
  return (
    <>
      <dl class="release-facts">
        <div>
          <dt>Attempts passed</dt>
          <dd>
            {totals.passed} <span>/ {totals.total}</span>
          </dd>
        </div>
        <div>
          <dt>Tasks passing all three</dt>
          <dd>
            {repeat.n} <span>/ {repeat.d}</span>
          </dd>
        </div>
        {['p95 latency', 'Cost per success'].map((key) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{display(find(key))}</dd>
          </div>
        ))}
      </dl>
      <div class="switch self" role="group" aria-label="Explore release evidence">
        <button aria-pressed={!measures} onClick={() => toggle(false)}>
          <LayoutGrid size={16} />
          By task
        </button>
        <button aria-pressed={measures} onClick={() => toggle(true)}>
          <ChartColumn size={16} />
          By measure
        </button>
      </div>
      {measures ? (
        <>
          <p>
            Choose a measure to see its calculation and cases. Open any attempt for the checks and
            raw log.
          </p>
          <Evidence
            report={report}
            prior={baseline}
            initial={totals.total === totals.passed ? 'All' : 'Failed'}
            inspectOnly
            onInspect={onInspect}
          />
        </>
      ) : (
        <>
          <p>
            Each row shows three attempts at the same task. Select an attempt to inspect its checks
            and use it in your decision.
          </p>
          <RepeatGrid {...props} />
        </>
      )}
      {selected && (
        <p class="source" role="status">
          <strong>{selected}</strong> selected for your decision. You can change this on the next
          step.
        </p>
      )}
      {baseline && (
        <details>
          <summary>
            Compare with Control <ChevronDown />
          </summary>
          <Comparison before={baseline} after={report} />
        </details>
      )}
    </>
  )
}
