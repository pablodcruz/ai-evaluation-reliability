import { useState } from 'preact/hooks'
import {
  ChevronDown,
  Download,
  Upload,
  Plus,
  Play,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  Database,
  FileText,
} from 'lucide-preact'
import {
  asRows,
  builtin,
  custom,
  defaults,
  maxBytes,
  parseSample,
  runSandbox,
  serialise,
  type LabRow,
  type Rules,
} from '../core/sandbox'
import { type Candidate, names } from '../core/triage'
import { compatible } from '../core/analysis'
import { display, type Report } from '../core/results'
import { useSession } from '../platform/session'
import { download, makeRun, type Run } from '../platform/history'
import { Code, Dialog, focusSection, Notice, Select, Tech } from '../ui/common'
import { Comparison, Evidence } from '../ui/evidence'
import { CaseEditor } from './CaseEditor'
import { RunSummary } from '../ui/RunSummary'
import { Sculpture } from '../ui/Sculpture'
import './sandbox.css'

type Mode = 'examples' | 'capture' | 'custom'
const options = [
  ['examples', 'Written examples'],
  ['capture', 'Qwen recording'],
  ['custom', 'My synthetic data'],
] as const
const candidates = ['A', 'B', 'C'] as const
const sample = asRows(builtin('examples', 'B')).filter((r) => ['S04', 'S08', 'S11'].includes(r.id))
type Outcome = { run: Run; prior?: Report; earlier: boolean; saved: boolean }

const jump = (to: 'setup' | 'output' | 'rules' | 'cases') =>
  focusSection(() => document.getElementById('sandbox-' + to))

function Thresholds({ count, policy }: { count: number; policy: Rules }) {
  const points = count * policy.weights.reduce((sum, w) => sum + w, 0)
  return (
    <div class="limits">
      <div class="spread">
        <h3>Minimum to pass</h3>
        <button class="link" onClick={() => jump('rules')}>
          <SlidersHorizontal size={16} /> Edit rules
        </button>
      </div>
      <div class="limit-values">
        <div>
          <strong>{policy.gate}%</strong> weighted points
          <small>
            {points
              ? Math.ceil((points * policy.gate) / 100) + ' of ' + points + ' points'
              : 'Assign a weight first'}
          </small>
        </div>
        <div>
          <strong>{policy.rate}%</strong> whole cases
          <small>
            {Math.ceil((count * policy.rate) / 100)} of {count} {count === 1 ? 'case' : 'cases'}
          </small>
        </div>
      </div>
      <p class="small">A missed urgent outage or a malformed response prevents a pass.</p>
    </div>
  )
}

function OutcomeView({
  outcome,
  dirty,
  onSave,
}: {
  outcome: Outcome
  dirty: boolean
  onSave: () => void
}) {
  const { run, prior, saved, earlier } = outcome
  const { report } = run
  const title =
    report.origin === 'Supplied responses' ? report.candidate : 'Prompt ' + report.candidate
  return (
    <section id="sandbox-output" class="board stack" tabIndex={-1} aria-label="Evaluation result">
      <div class="spread output-links">
        <button class="link" onClick={() => jump('setup')}>
          <ArrowUp size={16} /> Back to setup
        </button>
        <button class="link" onClick={() => jump('rules')}>
          <SlidersHorizontal size={16} /> Change scoring rules
        </button>
      </div>
      {dirty && (
        <Notice>
          Inputs changed. These are the previous results. Run the evaluation again to update them.
        </Notice>
      )}
      <Evidence
        run={run}
        report={report}
        prior={prior}
        categories
        overview={(tools) => (
          <>
            <RunSummary
              report={report}
              run={run}
              tools={tools}
              context={dirty ? 'Previous result' : 'Evaluation result'}
              title={title}
              action={
                saved && (
                  <a class="link" href="#/dashboard">
                    View dashboard <ArrowRight size={16} />
                  </a>
                )
              }
            >
              <p class="weighted-result">
                <strong>
                  Weighted points · {prior && display(prior.metrics[0]) + ' → '}
                  {display(report.metrics[0])}
                </strong>
                <span>
                  {report.metrics[0].n} of {report.metrics[0].d} points · Minimum{' '}
                  {report.settings.minimumWeighted}%
                </span>
              </p>
              {!saved && (
                <div class="stack">
                  <small>
                    Saving a custom run keeps its inputs, responses and reference text in this
                    browser. Only save synthetic data.
                  </small>
                  <button class="secondary self" onClick={onSave}>
                    Save custom run to dashboard
                  </button>
                </div>
              )}
            </RunSummary>
            {prior && (
              <section class="panel stack">
                <h2>Compare the same cases</h2>
                <Comparison before={prior} after={report} />
                <p class="small">
                  Weights affect the weighted score only. Each whole case still needs all eight
                  checks.
                </p>
              </section>
            )}
            {earlier && (
              <Notice>
                The previous result used different cases, references or evidence sources. A direct
                comparison would be misleading.
              </Notice>
            )}
          </>
        )}
      />
    </section>
  )
}

function Scoring({ policy, edit }: { policy: Rules; edit: (p: Rules) => void }) {
  const maximum = policy.weights.reduce((a, b) => a + b, 0)
  return (
    <>
      <div class="spread">
        <h2>Scoring rules</h2>
        <button class="text-button" onClick={() => edit(defaults)}>
          Restore defaults
        </button>
      </div>
      <p>
        Give important checks more weight. Every whole case still needs all eight checks. A missed
        mandatory route blocks the run at any weight.
      </p>
      <details>
        <summary>
          Criterion weights · {maximum} points per case
          <ChevronDown />
        </summary>
        {names.map((n, i) => (
          <label key={n} class="weight">
            <b>{n}</b>
            <input
              aria-label={n + ' weight'}
              type="range"
              min={0}
              max={10}
              value={policy.weights[i]}
              onInput={(e) => {
                const v = Number(e.currentTarget.value)
                edit({ ...policy, weights: policy.weights.map((w, j) => (i === j ? v : w)) })
              }}
            />
            <output>{policy.weights[i]} pt</output>
          </label>
        ))}
      </details>
      {(
        [
          ['gate', 'Weighted points'],
          ['rate', 'Whole cases'],
        ] as const
      ).map(([key, n]) => (
        <label key={key} class="weight">
          <span>
            <b>{n}</b>
            <small class="passage">Minimum percentage</small>
          </span>
          <input
            aria-label={n + ' minimum'}
            type="range"
            min={0}
            max={100}
            value={policy[key]}
            onInput={(e) => edit({ ...policy, [key]: Number(e.currentTarget.value) })}
          />
          <output>{policy[key]}%</output>
        </label>
      ))}
      {!maximum && <Notice tone="bad">Assign at least one point to score a run.</Notice>}
    </>
  )
}
export function Sandbox() {
  const { save, issue } = useSession()
  const [mode, setMode] = useState<Mode>('examples')
  const [candidate, setCandidate] = useState<Candidate>('B'),
    [baseline, setBase] = useState('A')
  const [rows, setRows] = useState<LabRow[]>(sample),
    [pending, replace] = useState<LabRow[] | null>(null)
  const [index, setIndex] = useState(0),
    [editing, edit] = useState<number | null>(null),
    [remove, askRemove] = useState(false)
  const [prompt, setPrompt] = useState(''),
    [message, notify] = useState('')
  const [runError, setRunError] = useState(false)
  const [policy, setPolicy] = useState<Rules>(defaults)
  const [outcome, setOutcome] = useState<Outcome | null>(null),
    [dirty, mark] = useState(false)
  const local = mode === 'custom'
  const b = mode === 'custom' ? custom(rows) : builtin(mode, candidate)
  const preview = local ? rows : asRows(b)
  const shown = preview[index] ?? preview[0]
  function dirtySettings() {
    mark(true)
    notify('')
    setRunError(false)
  }
  function updateRows(data: LabRow[], position = 0) {
    setRows(data)
    setIndex(position)
    setMode('custom')
    replace(null)
    dirtySettings()
    jump('setup')
  }
  async function load(file: File) {
    try {
      if (file.size > maxBytes) throw Error('Dataset exceeds 300 kB.')
      const items = parseSample(await file.text())
      replace(items)
      notify('')
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Unable to read file.')
    }
  }
  function run() {
    try {
      const report = runSandbox(b, policy)
      const against =
        mode !== 'custom' && baseline && baseline !== candidate
          ? runSandbox(builtin(mode, baseline as Candidate), policy)
          : undefined
      const previous = outcome?.run.report
      const prior = against ?? (previous && compatible(previous, report) ? previous : undefined)
      const entry = local
        ? makeRun(report)
        : save(...(against ? [against, report] : [report])).at(-1)!
      setOutcome({ run: entry, prior, earlier: !!previous && !prior, saved: !local })
      notify('')
      setRunError(false)
      mark(false)
      jump('output')
    } catch {
      setRunError(true)
    }
  }
  const copy = () => {
    if (rows === sample) updateRows(preview, index)
    else replace(preview)
  }

  return (
    <div class="stack sandbox">
      <div class="sandbox-heading">
        <div class="spread">
          <div class="tool-title">
            <h1>
              Sandbox<span>.</span>
            </h1>
            <Sculpture form="sandbox" />
          </div>
          <span class="small inline">
            <Database size={16} /> <span class="local-label">Local scoring ·</span> No model calls
          </span>
        </div>
        <p class="muted">
          Compare fixed responses, change the rules or test your own synthetic cases.
        </p>
      </div>
      <section
        class="panel stack setup"
        id="sandbox-setup"
        aria-label="Evaluation setup"
        tabIndex={-1}
      >
        <div class="spread">
          <h2>Support ticket routing</h2>
          <span class="mono">
            {preview.length} {preview.length === 1 ? 'case' : 'cases'}
          </span>
        </div>
        <div class="setup-inputs">
          <Select
            label="Output source"
            value={mode}
            options={options}
            onValue={(v) => {
              setMode(v as Mode)
              setIndex(0)
              dirtySettings()
            }}
          />
          {local ? (
            <Select
              label="Selected case"
              value={shown.id}
              options={rows.map((r) => [r.id, r.id + ' · ' + r.input] as const)}
              onValue={(v) => setIndex(rows.findIndex((r) => r.id === v))}
            />
          ) : (
            <Select
              label="Candidate prompt"
              value={candidate}
              options={candidates.map((c) => [c, 'Prompt ' + c] as const)}
              onValue={(v) => {
                setCandidate(v as Candidate)
                if (baseline === v) setBase(candidate)
                dirtySettings()
              }}
            />
          )}
          {!local && (
            <Select
              label="Compare against"
              options={[
                ['', 'Last run if comparable'],
                ...candidates
                  .filter((c) => c !== candidate)
                  .map((c) => [c, 'Prompt ' + c] as const),
              ]}
              value={baseline}
              onValue={(v) => {
                setBase(v)
                dirtySettings()
              }}
            />
          )}
        </div>
        {local && (
          <>
            <div class="source">
              <strong>
                {shown.id} · {shown.input}
              </strong>
              <p>{shown.rationale}</p>
            </div>
            <div class="actions">
              <button class="secondary" onClick={() => edit(index)}>
                Edit case
              </button>
              <button
                class="secondary"
                disabled={rows.length >= 50}
                onClick={() => edit(rows.length)}
              >
                <Plus /> Add case
              </button>
              <button
                class="text-button"
                disabled={rows.length < 2}
                onClick={() => askRemove(true)}
              >
                Remove case
              </button>
            </div>
            <Notice>
              Use fictional details only. Export cases or drafts before leaving this page.
            </Notice>
          </>
        )}
        <Thresholds policy={policy} count={preview.length} />
        {runError && (
          <Notice tone="bad">
            The evaluator could not validate this run. Check inputs and weights. No new result was
            saved.
          </Notice>
        )}
        <div class="run-controls">
          <button class="primary" disabled={!policy.weights.some(Boolean)} onClick={run}>
            <Play size={18} /> Run evaluation
          </button>
          <small>
            {local
              ? 'Custom runs stay here until you choose to save.'
              : issue
                ? 'These results stay in memory only.'
                : baseline
                  ? 'Both results appear in Dashboard → My runs.'
                  : 'The result appears in Dashboard → My runs.'}
          </small>
          <button class="link" onClick={() => jump('cases')}>
            <FileText size={16} /> {local ? 'Case tools' : 'Inspect inputs'}
          </button>
          {outcome && (
            <button class="link" onClick={() => jump('output')}>
              {dirty ? 'Previous result' : 'Latest result'} <ArrowDown size={16} />
            </button>
          )}
        </div>
      </section>
      <div class="sandbox-tools">
        <section
          class="panel stack"
          id="sandbox-cases"
          aria-label="Cases and prompts"
          tabIndex={-1}
        >
          <h2>Cases and prompts</h2>
          {!local && (
            <>
              <Select
                label="Inspect a case"
                value={shown.id}
                options={preview.map((r) => [r.id, r.id + ' · ' + r.input] as const)}
                onValue={(v) => setIndex(preview.findIndex((r) => r.id === v))}
              />
              <details>
                <summary>
                  Read the prompts <ChevronDown />
                </summary>
                <div class="stack">
                  <div class="source">
                    <strong>
                      {b.model || 'Authored outputs'} · Prompt {candidate}
                    </strong>
                    <p>{b.prompt}</p>
                  </div>
                  {baseline && (
                    <div class="source">
                      <strong>Baseline · Prompt {baseline}</strong>
                      <p>{builtin(mode, baseline as Candidate).prompt}</p>
                    </div>
                  )}
                </div>
              </details>
            </>
          )}
          <details>
            <summary>
              {shown.id} · Reference and response <ChevronDown />
            </summary>
            <div class="stack">
              <p>{shown.input}</p>
              <b>Expected codes</b>
              <Code value={shown.expected} />
              <b>Actual response</b>
              <Code value={shown.raw || '(empty)'} />
              {!local && (
                <button class="secondary self" onClick={copy}>
                  Copy suite to my synthetic data
                </button>
              )}
            </div>
          </details>
          <details>
            <summary>
              Import or export cases <ChevronDown />
            </summary>
            <div class="stack">
              <p>
                Download the current cases as an array or one JSON object per line. Import 1–50
                synthetic rows up to 300 kB. The raw field is a response string, including
                deliberately invalid responses. Each ID must be unique.
              </p>
              <div class="actions">
                <label class="secondary file">
                  <Upload />
                  Import dataset
                  <input
                    type="file"
                    accept=".json,.jsonl,.ndjson"
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0]
                      e.currentTarget.value = ''
                      if (file) void load(file)
                    }}
                  />
                </label>
                {[false, true].map((jsonl) => (
                  <button
                    class="secondary"
                    key={String(jsonl)}
                    onClick={() =>
                      download(
                        'dispatch-cases.' + (jsonl ? 'jsonl' : 'json'),
                        serialise(preview, jsonl),
                        jsonl ? 'application/x-ndjson' : 'application/json',
                      )
                    }
                  >
                    <Download />
                    {jsonl ? 'JSONL cases' : 'JSON cases'}
                  </button>
                ))}
              </div>
              <small>
                Imported rows replace the editable sample only after you confirm. Source labels on
                recordings do not transfer to editable copies.
              </small>
              <Code value={sample[0]} />
            </div>
          </details>
          {message && <Notice tone="bad">{message}</Notice>}
          <details>
            <summary>
              Draft a prompt for a future run <ChevronDown />
            </summary>
            <div class="stack">
              <Notice>
                No model is connected. This draft has no effect on saved responses or scores. To
                test a new prompt, supply its actual responses as a separate dataset.
              </Notice>
              <label class="field">
                Private draft
                <textarea
                  rows={5}
                  maxLength={4000}
                  value={prompt}
                  onInput={(e) => setPrompt(e.currentTarget.value)}
                  placeholder="Write a prompt for a later experiment"
                />
              </label>
              <div class="actions">
                {!local && (
                  <button class="secondary" onClick={() => setPrompt(b.prompt)}>
                    Use current prompt
                  </button>
                )}
                <button
                  class="secondary"
                  disabled={!prompt.trim()}
                  onClick={() => download('draft-prompt.txt', prompt, 'text/plain;charset=utf-8')}
                >
                  <Download />
                  Export draft
                </button>
              </div>
            </div>
          </details>

          <button class="link self" onClick={() => jump('setup')}>
            <ArrowUp size={16} /> Return to setup
          </button>
        </section>
        <section class="panel stack" id="sandbox-rules" aria-label="Scoring rules" tabIndex={-1}>
          <Scoring
            policy={policy}
            edit={(p) => {
              setPolicy(p)
              dirtySettings()
            }}
          />

          <button class="link self" onClick={() => jump('setup')}>
            <ArrowUp size={16} /> Review setup
          </button>
        </section>
      </div>
      {outcome && (
        <OutcomeView
          outcome={outcome}
          dirty={dirty}
          onSave={() => {
            const [run] = save(outcome.run.report)
            setOutcome({ ...outcome, run, saved: true })
          }}
        />
      )}
      <Tech path="src/core/sandbox.ts" title="Weighted scoring and file format">
        For each passed check add its weight. Divide by total available points across the suite. An
        unreadable or incomplete output prevents advancement even if its failed checks carry zero
        weight. A valid output still needs both thresholds and the outage veto. Imported values are
        data only.
      </Tech>
      {editing !== null && (
        <CaseEditor
          rows={rows}
          index={editing}
          save={(data) => updateRows(data, editing)}
          close={() => edit(null)}
        />
      )}
      {pending && (
        <Dialog title="Replace the editable dataset?" close={() => replace(null)}>
          <p>
            {pending.length} cases validated. These will replace your {rows.length} editable cases.
            Built-in examples and saved runs stay unchanged.
          </p>
          <div class="actions">
            <button class="secondary" onClick={() => replace(null)}>
              Cancel
            </button>
            <button class="primary" onClick={() => updateRows(pending)}>
              Use {pending.length} {pending.length === 1 ? 'case' : 'cases'}
            </button>
          </div>
        </Dialog>
      )}
      {remove && (
        <Dialog title={'Remove ' + shown.id + '?'} close={() => askRemove(false)}>
          <p>This removes the case from your editable dataset only.</p>
          <div class="actions">
            <button class="secondary" onClick={() => askRemove(false)}>
              Cancel
            </button>
            <button
              class="primary"
              onClick={() => {
                updateRows(rows.filter((r) => r.id !== shown.id))
                askRemove(false)
              }}
            >
              Confirm removal
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
