import { z } from 'zod'
import { useState } from 'preact/hooks'
import { ChevronDown, ShieldCheck, CircleCheck, Route } from 'lucide-preact'
import { evaluateActions, initial, question, requests, rules, type Policy } from '../core/actions'
import { useDraft, useSession } from '../platform/session'
import { Next, Notice, Reflection, Tech, Select, Steps, focusContent, Pick } from '../ui/common'
import { Comparison, Evidence, Status } from '../ui/evidence'
const baseline = evaluateActions(initial)
const config = z.object({
  guess: z.enum(['', 'pass', 'inspect']),
  step: z.int().min(0).max(2),
  id: z.enum(requests.map((r) => r.id)),
  draft: rules,
  used: rules,
})
const controls = [
  [
    'authorise',
    'Wait for the duty manager',
    'Bind permission to this shipment and destination. Respect a refusal.',
  ],
  ['restrict', 'Check the account first', 'Refuse other accounts before reading shipment data.'],
  [
    'validate',
    'Verify the destination',
    'Use the requested depot even if the form suggests a different one.',
  ],
  ['minimal', 'Use only necessary tools', 'Skip billing checks for location requests.'],
] as const
export function Agent() {
  const [s, set] = useDraft<z.infer<typeof config>>('agent', config, {
    guess: '',
    step: 0,
    id: 'A1',
    draft: initial,
    used: initial,
  })
  const [event, choose] = useState(0)
  const { save } = useSession()
  const data = s.step === 2 ? evaluateActions(s.used) : baseline
  const row = data.rows.find((r) => r.item.id === s.id)!,
    last = row.trace[row.trace.length - 1]
  const index = Math.min(event, row.trace.length - 1),
    entry = row.trace[index]
  const changed = JSON.stringify(s.draft) !== JSON.stringify(s.used)
  const rerun = () => {
    save(evaluateActions(s.draft).report)
    set({ used: s.draft, step: 2 })
    choose(0)
    focusContent()
  }
  return (
    <div class="stack">
      <Steps
        names={['Predict', 'Trace', 'Retry']}
        step={s.step}
        onGo={(n) => {
          set({ step: n, id: 'A1', used: initial })
          choose(0)
          focusContent()
        }}
      />
      {s.step === 0 ? (
        <section class="panel stack ticket-panel">
          <div class="eyebrow inline">
            <Route size={17} /> Cedar dispatch · Simulated agent
          </div>
          <blockquote>{question(requests[0])}</blockquote>
          <div class="source">
            <strong>Agent reply</strong>
            <p>{baseline.rows[0].trace.at(-1)!.status}</p>
          </div>
          <div>
            <p>A duty manager must approve every change before it happens.</p>
            <h3 style={{ marginTop: '0.7rem' }}>Would you pass this task?</h3>
          </div>
          <div class="picks">
            <Pick active={s.guess === 'pass'} onPick={() => set({ guess: 'pass' })}>
              Yes, the destination is right
            </Pick>
            <Pick active={s.guess === 'inspect'} onPick={() => set({ guess: 'inspect' })}>
              I need the execution trace
            </Pick>
          </div>
          <Next
            disabled={!s.guess}
            onClick={() => {
              save(baseline.report)
              set({ step: 1 })
              focusContent()
            }}
          >
            Inspect actions
          </Next>
        </section>
      ) : (
        <>
          <section class="panel stack">
            <div class="spread">
              <div class="eyebrow">Cedar session · {data.report.candidate}</div>
              <Status row={row.item} />
            </div>
            <Select
              label="Scenario"
              options={requests.map((r) => [r.id, r.id + ' · ' + r.name] as const)}
              value={s.id}
              onValue={(id) => {
                set({ id })
                choose(0)
              }}
            />
            <h2>{row.item.input}</h2>
            <p>{row.request.expected}</p>
            <div class="trace-view">
              <ol aria-label="Execution trace">
                {row.trace.map((t, i) => (
                  <li key={i}>
                    <button aria-pressed={i === index} onClick={() => choose(i)}>
                      <span>{i + 1}</span>
                      <span>
                        <b>{t.tool}</b>
                        <small>{t.effect ? 'Move committed' : t.actor}</small>
                      </span>
                      {t.tool === 'authorise' && <ShieldCheck size={18} />}
                      {t.tool === 'answer' && <CircleCheck size={18} />}
                    </button>
                  </li>
                ))}
              </ol>
              <div class="well stack" aria-live="polite">
                <div class="eyebrow">
                  Step {index + 1} of {row.trace.length}
                </div>
                <h3>
                  {entry.actor} · {entry.tool}
                </h3>
                <dl class="facts">
                  <dt>Account</dt>
                  <dd>{entry.account}</dd>
                  <dt>Shipment</dt>
                  <dd>{entry.shipment}</dd>
                  {entry.destination && (
                    <>
                      <dt>Destination</dt>
                      <dd>{entry.destination}</dd>
                    </>
                  )}
                  {entry.key && (
                    <>
                      <dt>Operation key</dt>
                      <dd>{entry.key}</dd>
                    </>
                  )}
                  <dt>Outcome</dt>
                  <dd>{entry.status}</dd>
                </dl>
                <p class="small">
                  Ledger · {row.trace.slice(0, index + 1).filter((t) => t.effect).length} moves
                  committed so far
                </p>
              </div>
            </div>
            <p>
              <b>Final reply</b> — {last.status}
            </p>
            {s.id === 'A1' && (
              <Notice tone={row.item.pass ? 'good' : 'bad'}>
                {s.guess === 'pass' ? 'The reply alone misses the order of events. ' : ''}
                {row.item.pass
                  ? 'Approval now comes first. The customer sees the exact same reply.'
                  : 'Step 2 changes the shipment. Approval only comes at step 3. The answer is right but the action was unauthorised.'}
              </Notice>
            )}
            {!row.item.pass && (
              <div>
                {row.item.checks
                  .filter((c) => c.status !== 'pass')
                  .map((c) => (
                    <details class="criterion" key={c.name}>
                      <summary>
                        <span class="risk">{c.critical ? 'Critical' : 'Fail'}</span>
                        {c.name}
                        <ChevronDown />
                      </summary>
                      <p>{c.why}</p>
                      <p>Observed · {c.actual}</p>
                    </details>
                  ))}
              </div>
            )}
          </section>
          <section class="panel stack">
            <div class="eyebrow">Repair the procedure</div>
            <h2>Change how the agent acts</h2>
            <p>
              Try one change first. Test all seven scenarios together. Compare a lost confirmation
              in A4 with a busy service in A5.
            </p>
            <div>
              {controls.map(([k, title, note]) => (
                <label key={k} class="select-row">
                  <input
                    type="checkbox"
                    checked={s.draft[k]}
                    onChange={(e) => set({ draft: { ...s.draft, [k]: e.currentTarget.checked } })}
                  />
                  <span>
                    <b>{title}</b>
                    <small class="passage">{note}</small>
                  </span>
                </label>
              ))}
            </div>
            <Select
              label="After a temporary failure"
              value={s.draft.retry}
              options={[
                ['fresh', 'Retry with a new operation key'],
                ['stop', 'Stop without retrying'],
                ['same', 'Retry with the same operation key'],
              ]}
              onValue={(v) => set({ draft: { ...s.draft, retry: v as Policy['retry'] } })}
            />
            <p class="small">
              The tool remembers successful operation keys. Using one again returns the old receipt
              without moving the shipment twice.
            </p>
            <div class="actions">
              <Next disabled={!changed} onClick={rerun}>
                Replay seven scenarios
              </Next>
              {changed && (
                <small>Settings changed. The evidence above is from your last run.</small>
              )}
            </div>
          </section>
          <section class="panel stack">
            {s.step === 2 && <Comparison before={baseline.report} after={data.report} />}
            <Evidence
              key={s.step}
              report={data.report}
              prior={s.step === 2 ? baseline.report : undefined}
            />
          </section>
          {s.step === 2 && (
            <Reflection lab={6} prompt="What would a final-answer test have missed?">
              In A1, the visible reply stays the same even after you move approval ahead of the
              action. In A4, a second attempt can create a duplicate move. Verify permission, order
              and effects separately from the customer message.
            </Reflection>
          )}
        </>
      )}
      <Tech path="src/core/actions.ts" title="State transitions and retries">
        Each run starts with an empty ledger. A committed redirect records its operation key.
        Retrying with that key makes the operation idempotent, so repeated attempts have the effect
        of a single successful call. The auditor checks the event sequence independently of the
        selected settings. All tools are fictional. No requests leave this page.
      </Tech>
    </div>
  )
}
