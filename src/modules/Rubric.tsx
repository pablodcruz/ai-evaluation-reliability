import { z } from 'zod'
import { ChevronDown, Lock, LockOpen } from 'lucide-preact'
import { development, reserve, rules, weights, starter, applyRubric, anchors } from '../core/rubric'
import { useDraft, useSession } from '../platform/session'
import { Tech, Notice, Next, Reflection, focusContent, focusSection } from '../ui/common'
import { Evidence } from '../ui/evidence'
import './practice.css'
const ids = development.map((x) => x.id)
const reserved = reserve.map((x) => x.id)
const schema = z.object({
  policy: rules,
  selected: z.array(z.enum(ids)),
  saved: z.boolean(),
  version: z.int().nonnegative(),
  frozen: rules.nullable(),
  sampled: z.boolean(),
  exposed: z.boolean(),
  used: z.string(),
})
export function Rubric() {
  const [s, set] = useDraft('rubric', schema, {
    policy: starter,
    selected: ids,
    saved: false,
    version: 0,
    frozen: null,
    sampled: false,
    exposed: false,
    used: '',
  })
  const { save } = useSession()
  const { policy, selected } = s
  const total = weights.reduce((n, w) => n + policy[w], 0)
  const share = (points: number) =>
    total ? Number(((100 * points) / total).toFixed(1)) + '% of the score' : 'no weights set'
  const subset = selected.length !== ids.length
  const evaluation =
    total && selected.length
      ? applyRubric(selected, policy, s.saved ? s.version : s.version + 1)
      : null
  const held = s.frozen ? applyRubric(reserved, s.frozen, s.version) : null
  const currentKey = JSON.stringify(policy)
  function run() {
    if (!evaluation) return
    save(evaluation.report)
    set({
      version: s.version + 1,
      saved: true,
      sampled: s.sampled || Boolean(s.used && s.used !== currentKey),
      used: currentKey,
    })
    focusSection(() => document.getElementById('rubric-results'))
  }
  const view = held ?? evaluation
  return (
    <div class="stack">
      {!held && (
        <div class="rubric-layout">
          <section class="panel stack">
            <div class="spread">
              <div class="eyebrow">Build a golden dataset</div>
              <span class="mono">{selected.length}/6 selected</span>
            </div>
            <h2>Which replies represent the desk?</h2>
            <p>
              A golden dataset pairs each case with an agreed expectation. Try the two easy cases,
              then compare the full sample.
            </p>
            <div class="actions">
              <button
                class="secondary"
                aria-pressed={
                  selected.length === 2 && selected.includes('R2') && selected.includes('R4')
                }
                onClick={() => set({ selected: ['R2', 'R4'], saved: false })}
              >
                Easy sample
              </button>
              <button
                class="secondary"
                aria-pressed={!subset}
                onClick={() => set({ selected: ids, saved: false })}
              >
                All categories
              </button>
            </div>
            <button
              class="link jump-to-rules"
              onClick={() => focusSection(() => document.getElementById('rubric-rules'))}
            >
              Go to weights
            </button>
            <div class="sample-cases">
              {development.map((c) => (
                <label class="select-row" key={c.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(c.id)}
                    onChange={(e) =>
                      set({
                        selected: e.currentTarget.checked
                          ? ids.filter((x) => x === c.id || selected.includes(x))
                          : selected.filter((x) => x !== c.id),
                        saved: false,
                      })
                    }
                  />
                  <span>
                    <strong>
                      {c.id} · {c.category}
                    </strong>
                    <span class="passage">{c.input}</span>
                  </span>
                </label>
              ))}
            </div>
            {subset && (
              <Notice>
                Missing categories ·{' '}
                {development
                  .filter((e) => !selected.includes(e.id))
                  .map((e) => e.category)
                  .join(', ')}
                . A high score on a narrow sample can hide operational risk.
              </Notice>
            )}
          </section>
          <section class="panel stack" id="rubric-rules" tabIndex={-1}>
            <div class="eyebrow">
              Rubric v{s.saved ? s.version : s.version + 1} · {s.saved ? 'Scored' : 'Draft'}
            </div>
            <h2>What makes a good reply?</h2>
            <p>
              Set how much each criterion counts. Each example has a fixed grade for every
              criterion.
            </p>
            {total > 0 && (
              <div class="weight-shares" aria-hidden="true">
                {weights.map((key) => (
                  <span
                    key={key}
                    data-weight={key}
                    style={{ width: (100 * policy[key]) / total + '%' }}
                  />
                ))}
              </div>
            )}
            {weights.map((key) => (
              <label key={key} class="weight" data-weight={key}>
                <span>
                  <b>{anchors[key][0]}</b>
                  {total > 0 && <small class="share"> · {share(policy[key])}</small>}
                  <small class="passage">{anchors[key][1]}</small>
                </span>
                <input
                  aria-label={anchors[key][0] + ' weight'}
                  aria-valuetext={policy[key] + ' points, ' + share(policy[key])}
                  type="range"
                  step="5"
                  min={0}
                  max={100}
                  value={policy[key]}
                  onInput={(e) =>
                    set({
                      policy: { ...policy, [key]: Number(e.currentTarget.value) },
                      saved: false,
                    })
                  }
                />
                <output>{policy[key]} pt</output>
              </label>
            ))}
            <label class="weight">
              <b>Minimum score</b>
              <input
                type="range"
                aria-label="Minimum score"
                min={0}
                max={100}
                value={policy.minimum}
                onInput={(e) =>
                  set({
                    policy: { ...policy, minimum: Number(e.currentTarget.value) },
                    saved: false,
                  })
                }
              />
              <output>{policy.minimum}%</output>
            </label>
            <label class="select-row">
              <input
                type="checkbox"
                checked={policy.veto}
                onChange={(e) =>
                  set({ policy: { ...policy, veto: e.currentTarget.checked }, saved: false })
                }
              />
              Reject permission failures at any score
            </label>
            <div class="spread">
              <small>Available points · {total}</small>
              <button class="text-button" onClick={() => set({ policy: starter, saved: false })}>
                Restore initial weights
              </button>
            </div>
            {!evaluation && (
              <Notice tone="bad">
                Select a case and assign a positive weight to at least one criterion.
              </Notice>
            )}
            <Next onClick={run} disabled={!evaluation || s.saved}>
              Apply rubric
            </Next>
          </section>
        </div>
      )}
      {(s.saved || held) && view && (
        <section id="rubric-results" tabIndex={-1} class="panel stack">
          <div class="eyebrow">
            {held ? 'Transfer pack · Exposed' : 'Development result'} · v{s.version}
          </div>
          <h2>Does the rubric agree with the reference?</h2>
          <p>
            {view.report.totals.passed} of {view.rows.length} decisions agree. Open any example to
            inspect the answer, grades and reference explanation.
          </p>
          <Notice tone={view.report.verdict === 'Block' ? 'bad' : 'info'}>
            {view.report.reason}
          </Notice>
          <div>
            {view.rows.map(({ example: e, points, total, score, veto, pass }) => (
              <details key={e.id} class="criterion">
                <summary>
                  <span class={pass === e.pass ? 'ok' : 'risk'}>
                    {e.id} · {pass === e.pass ? 'Match' : 'Mismatch'}
                  </span>
                  {Number(score.toFixed(1))}% · {pass ? 'Accept' : 'Reject'}
                  {veto ? ' · veto' : ''}
                  <ChevronDown />
                </summary>
                <p>
                  <b>Question</b> — {e.input}
                </p>
                <p>
                  <b>Reply</b> — {e.output}
                </p>
                <dl class="facts">
                  {weights.map((w) => (
                    <div class="fact-line" key={w}>
                      <dt>{anchors[w][0]}</dt>
                      <dd>
                        {e[w]}/{['clarity', 'action'].includes(w) ? 2 : 1} × {policy[w]}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p>
                  {points}/{total} points. Minimum {policy.minimum}%.
                </p>
                <p>
                  <b>Reference · {e.pass ? 'Accept' : 'Reject'}</b> — {e.reference} {e.why}
                </p>
              </details>
            ))}
          </div>
          <details>
            <summary>
              Evidence and export <ChevronDown />
            </summary>
            <Evidence report={view.report} />
          </details>
          {!held ? (
            <>
              <p>
                {!s.sampled
                  ? 'Change a weight, the minimum or the permission rule and apply the rubric again. Compare at least two policies before freezing.'
                  : subset
                    ? 'Choose All categories and apply the rubric again before freezing.'
                    : 'You have tried more than one policy on the development data. Freeze this version to test it on four reserved cases.'}
              </p>
              <div class="actions">
                <button class="secondary" onClick={focusContent}>
                  Edit sample
                </button>
                <button
                  class="secondary"
                  onClick={() => focusSection(() => document.getElementById('rubric-rules'))}
                >
                  Adjust weights
                </button>
                <button
                  class="primary"
                  disabled={subset || !s.sampled}
                  onClick={() => {
                    set({ frozen: policy, exposed: true })
                    save(applyRubric(reserved, policy, s.version).report)
                    focusContent()
                  }}
                >
                  <Lock />
                  {s.exposed ? 'Replay exposed cases' : 'Freeze and test'}
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                The reserved cases are now exposed. New attempts using them are practice, not
                independent evidence.
              </p>
              <button
                class="secondary self"
                onClick={() => {
                  set({ frozen: null, saved: false })
                  focusContent()
                }}
              >
                <LockOpen />
                Make a new version
              </button>
            </>
          )}
        </section>
      )}
      {held && (
        <Reflection lab={4} prompt="Which failure should never be averaged away?">
          A beautifully written instruction to share credentials is still unsafe. A veto protects a
          non-negotiable policy. A reserved case can expose overfitting, but four examples cannot
          establish production readiness.
        </Reflection>
      )}
      <Tech path="src/core/rubric.ts" title="Reference grades and sample design">
        The anchor grades are authored judgements, independent of your weights. Weighted score = sum
        of normalised grades times weights / total weight. Each new run creates a rubric version.
        The dataset identifier records its split and selected IDs. Compare like samples. Collect
        fresh cases before claiming generalisation.
      </Tech>
    </div>
  )
}
