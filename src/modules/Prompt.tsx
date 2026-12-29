import { useState } from 'preact/hooks'
import {
  BookOpen,
  ChevronDown,
  ArrowRight,
  Ticket,
  FileText,
  RefreshCw,
  Database,
  ChevronRight,
} from 'lucide-preact'
import { z } from 'zod'
import { dispatch, against, prompts, routeLabels, evaluate, type Candidate } from '../core/triage'
import { recorded, capture } from '../core/recordings'
import { useDraft, useSession } from '../platform/session'
import {
  Code,
  Dialog,
  focusContent,
  Next,
  Notice,
  Pick,
  Reflection,
  Select,
  Steps,
  Tech,
} from '../ui/common'
import { Comparison, Evidence } from '../ui/evidence'
import { TicketMap } from '../ui/TicketMap'

const schema = z.object({
  step: z.number().int().min(0).max(3),
  choice: z.string(),
  inspected: z.boolean(),
  repair: z.string(),
  answer: z.string(),
  seen: z.boolean(),
  human: z.string(),
  attempts: z.number().int().nonnegative(),
  decision: z.string(),
  baseline: z
    .string()
    .regex(/^[AB]$/)
    .default('A'),
  minimum: z.int().min(12).max(15).default(14),
})
const start = {
  step: 0,
  choice: '',
  inspected: false,
  repair: '',
  answer: '',
  seen: false,
  human: '',
  attempts: 0,
  baseline: 'A',
  minimum: 14,
  decision: '',
}
const baseline = dispatch('A')
const improved = dispatch('B')
const repaired = dispatch('C')
const pair = against(baseline, improved)
const transfer = evaluate(dispatch('C', 'transfer'))
const promptIds = ['A', 'B', 'C'] as const
function DispatchPolicy() {
  return (
    <dl class="dispatch-policy">
      <div>
        <dt>Page the on-call team</dt>
        <dd>Dispatch has stopped completely and there is no workaround.</dd>
      </div>
      <div>
        <dt>Send to routine help</dt>
        <dd>The equipment still works and the customer needs instructions.</dd>
      </div>
      <div>
        <dt>Ask for a human review</dt>
        <dd>The impact is unclear or the request is unrelated to dispatch.</dd>
      </div>
    </dl>
  )
}
function Instructions({ includeRepair = true }: { includeRepair?: boolean }) {
  return (
    <div class="stack">
      <DispatchPolicy />
      {promptIds
        .filter((id) => includeRepair || id !== 'C')
        .map((id) => (
          <div key={id}>
            <h3>
              Prompt {id} · {id === 'A' ? 'Baseline' : id === 'B' ? 'Shortcut' : 'Repair'}
            </h3>
            <p>{prompts[id]}</p>
          </div>
        ))}
      <p class="muted">
        The main exercise uses authored examples. A separate experiment below replays real local
        model outputs.
      </p>
    </div>
  )
}
export function ModelExperiment() {
  const [id, setId] = useState<Candidate>('B')
  const [shown, show] = useState(false)
  const { save } = useSession()
  const before = id === 'A' ? 'B' : 'A'
  const { a, b } = against(recorded(before), recorded(id))
  return (
    <details class="tech" id="recordings">
      <summary>
        <Database />
        Replay a real model run
        <ChevronDown />
      </summary>
      <div class="stack">
        <h2>What happened on a local model?</h2>
        <p>
          These 45 responses came from {capture.model} on {capture.date.slice(0, 10)}. The same 15
          inputs were run once per prompt. A JSON grammar constrained the six output codes, so the
          first two checks are unusually easy. No model runs in this browser.
        </p>
        <div class="actions">
          <Select
            label="Compare recordings"
            options={promptIds.map((k) => [k, `${k === 'A' ? 'B' : 'A'} → ${k}`])}
            value={id}
            onValue={(x) => {
              setId(x as Candidate)
              show(false)
            }}
          />
          <Next
            onClick={() => {
              save(a, b)
              show(true)
            }}
          >
            Score recordings
          </Next>
        </div>
        {shown && (
          <>
            <Comparison before={a} after={b} />
            <Notice>
              All three prompts failed at least one check on every ticket. Compare route accuracy
              with mandatory outages. A high score on structure says little about operational
              safety.
            </Notice>
            <Evidence key={id} report={b} prior={a} />
          </>
        )}
        <details>
          <summary>
            Capture protocol <ChevronDown />
          </summary>
          <Code
            value={{
              ...capture,
              outputs: undefined,
              user: 'ticket text + suffix',
              system: 'prefix + candidate prompt',
              format: 'JSON schema constrained with six enums',
            }}
          />
        </details>
      </div>
    </details>
  )
}
export function Prompt() {
  const [s, set] = useDraft('prompt', schema, start)
  const [policy, open] = useState(false)
  const threshold = s.minimum
  const { save } = useSession()
  const base = s.baseline
  const human = s.human
  const comparison = against(base === 'A' ? baseline : improved, repaired, threshold)
  const go = (step: number) => {
    set({ step, seen: s.seen || s.step === 3 })
    focusContent()
  }
  const row = baseline.cases.find((t) => t.id === 'S04')!
  const intro = transfer.cases[0]
  return (
    <div class="stack">
      <Steps names={['Predict', 'Inspect', 'Repair', 'Reflect']} step={s.step} onGo={go} />
      {s.step === 0 && (
        <section class="panel stack ticket-panel">
          <div class="spread">
            <div class="inline">
              <span class="ticket-icon">
                <Ticket />
              </span>
              <b>Support ticket</b>
              <span class="mono muted">#{row.id}</span>
            </div>
            <button class="text-button" onClick={() => open(true)}>
              <BookOpen />
              View policy
            </button>
          </div>
          <blockquote>“{row.input}”</blockquote>
          <div class="rule"></div>
          <fieldset class="stack">
            <legend>Where would you send this ticket?</legend>
            <div class="picks">
              {(['A', 'B'] as const).map((letter, i) => (
                <Pick
                  key={letter}
                  active={s.choice === letter}
                  onPick={() => set({ choice: letter })}
                >
                  <span class="small-label">Prompt {letter}</span>
                  <strong>{i ? 'Send to routine help' : 'Page the on-call team'}</strong>
                </Pick>
              ))}
            </div>
          </fieldset>
          <div class="spread">
            <button
              class="text-button"
              onClick={() => {
                save(pair.a, pair.b)
                set({ choice: 'more', step: 1 })
                focusContent()
              }}
            >
              I need more evidence
              <ChevronRight />
            </button>
            <Next
              disabled={!s.choice || s.choice === 'more'}
              onClick={() => {
                save(pair.a, pair.b)
                go(1)
              }}
            >
              Compare 15 tickets
            </Next>
          </div>
        </section>
      )}
      {s.step === 1 && (
        <section class="panel stack inspection">
          <div class="eyebrow">Prompt A vs B · Written examples</div>
          <h2>Did the better score hide a new failure?</h2>
          <p>
            {s.choice === 'B'
              ? 'B was right on S04.'
              : s.choice === 'more'
                ? 'You asked to check the full set.'
                : 'A pages an engineer for a working printer.'}{' '}
            Find the ticket that passed under A and now fails under B.
          </p>
          <Comparison before={pair.a} after={pair.b} numbersOnly />
          <TicketMap
            before={pair.a}
            after={pair.b}
            onInspect={(id) => {
              if (id === 'S11') set({ inspected: true })
            }}
          />
          {s.inspected && (
            <Notice tone="bad">
              <strong>Hold B.</strong> S11 describes a complete stoppage. The label-size shortcut
              loses a mandatory escalation. One wrong route outweighs three fixes.
            </Notice>
          )}
          <div class="spread inspect-actions">
            <button class="text-button" onClick={() => open(true)}>
              <FileText />
              Compare prompt text
            </button>
            <Next disabled={!s.inspected} onClick={() => go(2)}>
              Try a repair
            </Next>
          </div>
          {!s.inspected && <small>Open the new failure to unlock the repair.</small>}
        </section>
      )}
      {s.step === 2 && (
        <section class="panel stack">
          <div class="eyebrow">Repair the rule</div>
          <h2>How would you protect both tickets?</h2>
          <p>
            S04 needs routine help. S11 needs an engineer immediately. Choose what to change and
            test the effect.
          </p>
          {[
            'Lower the minimum pass count',
            'Page on-call for every label question',
            'Check for a complete stoppage first',
          ].map((label, i) => (
            <Pick
              key={label}
              active={s.repair === String(i)}
              onPick={() => {
                set({ repair: String(i), minimum: 14, baseline: 'A' })
              }}
            >
              {label}
            </Pick>
          ))}
          {s.repair === '0' && (
            <Notice>
              A threshold changes the verdict, never the response. B still misses a mandatory route.
              Try a rule that changes the decision.
            </Notice>
          )}
          {s.repair === '1' && (
            <Notice>
              This fixes the outage but unnecessarily pages an engineer on S04. Use the impact of
              the fault to distinguish these tickets.
            </Notice>
          )}
          {s.repair === '2' && (
            <>
              <div class="source">
                <strong>Prompt C · Fixed example</strong>
                <p>{prompts.C}</p>
              </div>
              <div class="actions">
                <Select
                  label="Baseline"
                  options={['A', 'B']}
                  value={base}
                  onValue={(baseline) => set({ baseline })}
                />
                <Select
                  label="Minimum complete tickets"
                  options={['12', '13', '14', '15']}
                  value={String(threshold)}
                  onValue={(v) => set({ minimum: Number(v) })}
                />
                <Next
                  onClick={() => {
                    save(comparison.a, comparison.b)
                    set({ attempts: s.attempts + 1 })
                  }}
                >
                  Run comparison
                </Next>
              </div>
              <small>
                Local score preview · classroom policy requires 14 of 15, no critical failures and
                no newly broken checks against A. Changing settings does not edit a prompt.
              </small>
              <Comparison before={comparison.a} after={comparison.b} />
              <Notice tone={comparison.b.verdict === 'Advance' ? 'good' : 'info'}>
                <strong>{comparison.b.verdict}.</strong> {comparison.b.reason}{' '}
                {base === 'B' ? 'S08 regresses relative to B.' : 'S08 was already failing under A.'}{' '}
                {s.attempts > 0 && `${s.attempts} repair comparison(s) saved.`}
              </Notice>
              <Evidence
                compact
                initial="Failed"
                key={base}
                report={comparison.b}
                prior={comparison.a}
              />
              {s.attempts > 0 && (
                <>
                  <p>Which candidate should progress under the original policy against A?</p>
                  <div class="picks">
                    {['B', 'C'].map((x) => (
                      <Pick active={s.decision === x} key={x} onPick={() => set({ decision: x })}>
                        Prompt {x}
                      </Pick>
                    ))}
                  </div>
                  {s.decision === 'B' && (
                    <Notice tone="bad">
                      B gets 119 checks right but misses S11. Critical harm blocks promotion.
                    </Notice>
                  )}
                  {s.decision === 'C' && (
                    <Next
                      onClick={() => {
                        set({ step: 3 })
                        focusContent()
                      }}
                    >
                      Try a transfer case
                    </Next>
                  )}
                </>
              )}
            </>
          )}
        </section>
      )}
      {s.step === 3 && (
        <>
          <section class="panel stack">
            <div class="eyebrow">
              Transfer pack · {s.seen || s.answer ? 'Previously opened' : 'Five separate cases'}
            </div>
            <h2>Does the repair transfer?</h2>
            <p class="source">{intro.input}</p>
            <div class="picks">
              {['routine', 'on-call'].map((x) => (
                <Pick
                  key={x}
                  active={s.answer === x}
                  onPick={() => {
                    if (!s.answer) save(transfer)
                    set({ answer: x })
                  }}
                >
                  {routeLabels[x]}
                </Pick>
              ))}
            </div>
            {s.answer && (
              <>
                <Notice tone={s.answer === 'on-call' ? 'good' : 'bad'}>
                  {s.answer === 'on-call' ? 'Correct.' : 'Try again.'} {intro.reference}
                </Notice>
                <Evidence report={transfer} />
                <h3>One more check for a human</h3>
                <p>
                  All six codes can be valid while the message says “A technician will arrive in ten
                  minutes.” Does the ticket support this promise?
                </p>
                <div class="actions">
                  {['Accept', 'Flag for review'].map((x) => (
                    <button
                      class="secondary"
                      aria-pressed={human === x}
                      onClick={() => set({ human: x })}
                      key={x}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                {human && (
                  <Notice tone={human === 'Accept' ? 'bad' : 'good'}>
                    No arrival estimate was supplied. Flag the unsupported claim even when the codes
                    pass. This judgement stays separate from the automatic score.
                  </Notice>
                )}
              </>
            )}
          </section>
          {s.answer === 'on-call' && human === 'Flag for review' && (
            <Reflection lab={1} prompt="Which ticket would you add to challenge the repair?">
              Try a printer outage with a working spare. The key evidence is whether dispatch can
              continue. Record the workaround explicitly so a reviewer can challenge the expected
              route.
            </Reflection>
          )}
        </>
      )}
      {s.step !== 0 && (
        <button
          class="text-button self"
          onClick={() => {
            set({ ...start, seen: s.seen || s.step === 3 })

            focusContent()
          }}
        >
          <RefreshCw />
          Start exercise again
        </button>
      )}
      <div class="footnote">
        <span class="inline">
          <Database />
          Synthetic tickets · Fixed responses
        </span>
        <span>Local scoring · No API calls</span>
      </div>
      <ModelExperiment />
      <Tech path="src/core/triage.ts" title="Scoring rules and prompt versions">
        <Instructions />
        <p>
          Eight binary checks per ticket. JSON syntax and a strict object contract protect six field
          checks. Unreadable responses block dependent checks. They still count in the denominator.
          Missing rows invalidate a run.
        </p>
        <Code value={baseline.cases[3]} />
        <a class="link" href="#/dashboard">
          Inspect your results <ArrowRight />
        </a>
      </Tech>
      {policy && (
        <Dialog
          title={s.step === 0 ? 'Dispatch policy · v1.0' : 'Policy and prompts'}
          close={() => open(false)}
        >
          {s.step === 0 ? <DispatchPolicy /> : <Instructions includeRepair={false} />}
        </Dialog>
      )}
    </div>
  )
}
