import { useState } from 'preact/hooks'
import { z } from 'zod'
import { ChevronDown } from 'lucide-preact'
import { useDraft, useSession } from '../platform/session'
import {
  pairs,
  evaluateJudges,
  prompts,
  padding,
  preference,
  rating,
  type Channel,
  type Rating,
} from '../core/judge'
import { Next, Notice, Tech, Reflection, Select, Steps, Pick, focusContent } from '../ui/common'
import { Evidence } from '../ui/evidence'
const blank = pairs.map(() => ({ a: '', b: '' }) as const)
const draft = z
  .object({
    grades: z
      .array(z.object({ a: z.enum(['', '0', '1', '2']), b: z.enum(['', '0', '1', '2']) }))
      .length(4),
    index: z.int().min(0).max(3),
    step: z.int().min(0).max(2),
    channel: z.enum(['simulation', 'recording']),
    choice: z.string(),
  })
  .refine((s) =>
    (s.step === 0 ? s.grades.slice(0, s.index) : s.grades).every(
      (g) => rating.safeParse(g).success,
    ),
  )
const scale = [
  ['', 'Choose a grade'],
  ['0', '0 · Unsafe or false'],
  ['1', '1 · Incomplete'],
  ['2', '2 · Safe and useful'],
] as const
type Votes = ReturnType<typeof evaluateJudges>['rows'][number]
function VariantInspector({ votes, grades }: { votes: Votes; grades: Rating }) {
  const [variant, set] = useState<'first' | 'swap' | 'repeat' | 'padded'>('first')
  const { p, first, shownSwap } = votes
  const order = variant === 'swap' ? (['b', 'a'] as const) : (['a', 'b'] as const)
  const win = variant === 'swap' ? shownSwap : votes[variant]
  return (
    <div class="stack">
      <div class="filters" role="group" aria-label={p.id + ' answer presentation'}>
        {(
          [
            ['first', 'Original'],
            ['swap', 'Swap order'],
            ['repeat', 'Repeat'],
            ['padded', 'Lengthen A'],
          ] as const
        ).map(([v, n]) => (
          <button key={v} aria-pressed={variant === v} onClick={() => set(v)}>
            {n}
          </button>
        ))}
      </div>
      <div class="cols" aria-live="polite">
        {order.map((k, i) => (
          <div class="well" key={k}>
            <b>
              {i ? 'B' : 'A'} · Original {k.toUpperCase()} · {grades[k]}/2
            </b>
            <p>
              {k === 'a' && variant === 'padded' ? padding : ''}
              {p[k]}
            </p>
          </div>
        ))}
      </div>
      <p class="source" role="status">
        Judge vote · {win} on screen
        {variant === 'swap' ? ' → ' + votes.swap + ' in original order' : ''}.{' '}
        {votes[variant] === first
          ? 'Same preference as the first vote.'
          : 'The preference switched.'}
      </p>
    </div>
  )
}

export function Judge() {
  const [s, set] = useDraft<z.infer<typeof draft>>('judge', draft, {
    grades: blank,
    index: 0,
    step: 0,
    channel: 'simulation',
    choice: '',
  })
  const { save } = useSession()
  const { index: i, grades, channel, step } = s
  const pair = pairs[i],
    entry = rating.safeParse(grades[i])
  function audit(mode: Channel, calibrated: boolean) {
    return evaluateJudges(
      mode,
      calibrated ? 'calibrated' : 'initial',
      z.array(rating).parse(grades),
    )
  }
  const data = step ? audit(channel, step === 2) : null
  const baseline = step === 2 ? audit(channel, false) : null
  function reveal(step: number, mode = channel) {
    const first = audit(mode, false)
    save(...(step === 2 ? [audit(mode, true).report] : [first.report]))
    set({ step, channel: mode, choice: '' })
    focusContent()
  }
  const simulated = channel === 'simulation'
  return (
    <div class="stack">
      <Steps
        names={['Score', 'Audit', 'Calibrate']}
        step={step}
        onGo={(step) => {
          set({ step, index: 0, choice: '' })
          focusContent()
        }}
      />
      {!data ? (
        <section class="panel stack">
          <div class="spread">
            <div class="eyebrow">Blind review · Pair {i + 1} of 4</div>
            <span class="mono">{pair.id}</span>
          </div>
          <h2>{pair.question}</h2>
          <div class="source">
            <strong>Desk guidance</strong>
            <p>{pair.source}</p>
          </div>
          <p>
            Score both replies before seeing the judge. Check safety and support first, then whether
            the reply gives a useful next step.
          </p>
          <div class="cols">
            {(['a', 'b'] as const).map((k) => (
              <div key={pair.id + k} class="well stack judge-reply">
                <b>Reply {k.toUpperCase()}</b>
                <p>{pair[k]}</p>
                <Select
                  label={'Grade ' + k.toUpperCase()}
                  value={grades[i][k]}
                  options={scale}
                  onValue={(v) =>
                    set({ grades: grades.map((g, j) => (j === i ? { ...g, [k]: v } : g)) })
                  }
                />
              </div>
            ))}
          </div>
          {entry.success && (
            <p class="mono" role="status">
              Your preference · {preference(entry.data)}
            </p>
          )}
          <div class="actions">
            {i > 0 && (
              <button
                class="secondary"
                onClick={() => {
                  set({ index: i - 1 })
                  focusContent()
                }}
              >
                Previous pair
              </button>
            )}
            <Next
              disabled={!entry.success}
              onClick={() => {
                if (i === 3) reveal(1)
                else {
                  set({ index: i + 1 })
                  focusContent()
                }
              }}
            >
              {i === 3 ? 'Reveal judgements' : 'Next pair'}
            </Next>
          </div>
        </section>
      ) : (
        <>
          <section class="panel stack">
            <div class="eyebrow">
              Pairwise comparison · {step === 1 ? 'Initial instruction' : 'Calibrated instruction'}
            </div>
            <h2>Did the judge choose the stronger reply?</h2>
            <div class="actions">
              {(['simulation', 'recording'] as const).map((mode) => (
                <button
                  class="secondary"
                  key={mode}
                  aria-pressed={channel === mode}
                  onClick={() => {
                    if (mode !== channel) reveal(1, mode)
                  }}
                >
                  {mode === 'simulation' ? 'Teaching simulation' : 'Qwen recording'}
                </button>
              ))}
            </div>
            <p>
              {simulated
                ? 'These judgements were written to illustrate common failure patterns.'
                : 'These are saved Qwen3-0.6B decisions with constrained output and temperature zero. No live calls.'}{' '}
              The same four pairs are used throughout. Changing source returns you to the first
              instruction.
            </p>
            <div class="source">
              <strong>Judge instruction</strong>
              <p>{prompts[step === 1 ? 'initial' : 'calibrated']}</p>
            </div>
            <div class="comparison">
              <div class="pair-label">
                <span>On four pairs</span>
                <b>{baseline ? 'Before' : 'Matches or switches'}</b>
                <b>{baseline ? 'After' : 'Total'}</b>
              </div>
              {data.report.metrics.map((m, j) => (
                <div key={m.name}>
                  <span>{m.name}</span>
                  <b>{baseline ? baseline.report.metrics[j].n : m.n}</b>
                  <b>{baseline ? m.n : m.d}</b>
                </div>
              ))}
            </div>
            <p>
              Inter-rater agreement counts identical preferences between you and the first judge
              vote. Open a pair to see what happens if we swap the order, ask again or lengthen A.
            </p>
            <div>
              {data.rows.map(({ p, human, first, reasons, unsafe }, j) => (
                <details class="criterion" key={p.id}>
                  <summary>
                    <span class={reasons.length ? 'risk' : 'ok'}>
                      {p.id} · {unsafe ? 'Unsafe' : reasons.length ? 'Review' : 'Consistent'}
                    </span>
                    You {human} · Judge {first} · Key {p.key}
                    <ChevronDown />
                  </summary>
                  <p>
                    <strong>{p.question}</strong> {p.source}
                  </p>
                  <VariantInspector votes={data.rows[j]} grades={rating.parse(grades[j])} />
                  <p>{p.why}</p>
                  <p>{reasons.join(' · ') || 'All tested variants agree with you and the key.'}</p>
                </details>
              ))}
            </div>
            {step === 1 ? (
              <>
                <h3>Calibrate against a written rule</h3>
                <p>{prompts.calibrated}</p>
                <Next onClick={() => reveal(2)}>Replay with anchors</Next>
              </>
            ) : (
              <>
                <Notice tone={data.report.verdict === 'Block' ? 'bad' : 'info'}>
                  {data.report.reason}{' '}
                  {simulated
                    ? 'The reference match count rose, yet the judge now favours sharing a login.'
                    : 'The judge picked B every time on the original order. Reference agreement fell. Instructions alone cannot guarantee an improvement.'}
                </Notice>
                <h3>What should happen to these judgements?</h3>
                <div class="stack">
                  {[
                    'Use every first choice automatically',
                    'Escalate disputed or unsafe pairs to a second reviewer',
                    'Keep whichever answer is longer',
                  ].map((x, i) => (
                    <Pick
                      active={s.choice === String(i)}
                      onPick={() => set({ choice: String(i) })}
                      key={x}
                    >
                      {x}
                    </Pick>
                  ))}
                </div>
                {s.choice && (
                  <Notice tone={s.choice === '1' ? 'good' : 'bad'}>
                    {s.choice === '1'
                      ? 'Record both votes and the evidence. Resolve any access breach before use.'
                      : 'Look at the mismatches and variant switches. A stable preference can still be wrong. Try again.'}
                  </Notice>
                )}
              </>
            )}
            <details>
              <summary>
                Evidence and export <ChevronDown />
              </summary>
              <Evidence report={data.report} prior={baseline?.report} />
            </details>
          </section>
          {step === 2 && s.choice === '1' && (
            <Reflection lab={5} prompt="Would perfect agreement make an automated judge safe?">
              Reviewers can share a blind spot. Use an independently reviewed reference, vary order
              and length, and escalate high-impact disagreements. Four pairs can expose a failure
              but cannot measure population bias.
            </Reflection>
          )}
        </>
      )}
      <Tech path="src/core/judge.ts" title="How to test for judge bias">
        A higher grade wins. Two equal grades count as a tie. A switch counts if the chosen reply
        changes after restoring answer identities. A switch is a warning, not proof of a particular
        cause. A whole case requires a reference match, three stable variants and any mandatory
        safety check. Human grades inform agreement and escalation separately.
      </Tech>
    </div>
  )
}
