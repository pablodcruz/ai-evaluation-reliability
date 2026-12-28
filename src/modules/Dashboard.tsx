import { useState } from 'preact/hooks'
import { ArrowRight, Upload, Download } from 'lucide-preact'
import { useSession } from '../platform/session'
import { readRun, exportRun, type Run } from '../platform/history'
import { compare, percent } from '../core/results'
import { Comparison, Evidence } from '../ui/evidence'
import { Notice, Select } from '../ui/common'

const time = (stamp: string) =>
  new Date(stamp).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
const label = (run: Run) => run.report.candidate + ' · ' + time(run.time)
export function Dashboard() {
  const { runs } = useSession()
  const [imported, setImported] = useState<Run | null>(null),
    [message, notify] = useState('')
  const [id, select] = useState(''),
    [against, setBase] = useState('')
  const current = imported || runs.find((x) => x.id === id) || runs[0]
  const previous = runs.filter((r) => {
    if (current === r || current.imported) return false
    try {
      compare(r.report, current.report)
      return true
    } catch {
      return false
    }
  })
  const base = previous.find((r) => r.id === against)
  function open(run: Run) {
    select(run.id)
    setImported(null)
    setBase('')
    notify('')
  }
  async function load(file: File) {
    try {
      if (file.size > 2000000) throw Error()
      setImported(readRun(await file.text()))
      notify('')
      setBase('')
    } catch {
      notify(
        'Cannot open that report. Choose a valid lab JSON export under 2 MB with matching totals.',
      )
    }
  }
  return (
    <div class="stack">
      <div class="spread">
        <div>
          <div class="eyebrow">Run history</div>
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
              const file = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (file) void load(file)
            }}
          />
        </label>
      </div>
      <p class="muted">
        The last 50 saved runs stay in this browser. Open an exported report to inspect a copy
        without changing your history.
      </p>
      {message && <Notice tone="bad">{message}</Notice>}
      {!current ? (
        <section class="panel stack">
          <h2>Start with a pair of prompts</h2>
          <p>
            Compare 15 tickets to see each new failure, the checks behind it and the original
            decision.
          </p>
          <a class="primary self" href="#/eval-1">
            Start the first lab
            <ArrowRight />
          </a>
        </section>
      ) : (
        <>
          {runs.length > 0 && (
            <div class="runs" aria-label="Select a run">
              {runs.map((run, i) => (
                <button onClick={() => open(run)} aria-pressed={current === run} key={run.id}>
                  <span class="mono">
                    #{runs.length - i} · EVAL-{run.report.lab}
                  </span>
                  <strong>{run.report.candidate}</strong>
                  <span>{time(run.time)}</span>
                  <b>{percent(run.report.totals.passed, run.report.totals.total)} cases</b>
                </button>
              ))}
            </div>
          )}
          {imported && (
            <Notice>
              External report · read-only. Totals reconciled from its checks. The observations and
              judgements are unverified.{' '}
              <button class="link" onClick={() => setImported(null)}>
                Close report
              </button>
            </Notice>
          )}
          {previous.length > 0 && (
            <Select
              label="Compare with a compatible saved run"
              options={[['', 'No comparison'], ...previous.map((r) => [r.id, label(r)] as const)]}
              value={against}
              onValue={setBase}
            />
          )}
          {base && (
            <section class="panel stack">
              <h2>Change since {base.report.candidate}</h2>
              <Comparison before={base.report} after={current.report} />
              <small>This comparison does not change the original verdict.</small>
            </section>
          )}
          <section class="panel stack">
            <Evidence
              key={current.id + against}
              report={current.report}
              prior={base?.report}
              run={current}
            />
          </section>
          <button class="text-button self" onClick={() => exportRun(current)}>
            <Download />
            Save a copy of this report
          </button>
        </>
      )}
    </div>
  )
}
