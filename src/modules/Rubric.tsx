import { z } from 'zod'
import { ChevronDown, Lock, LockOpen } from 'lucide-preact'
import { development, reserve, rules, weights, starter, applyRubric, anchors } from '../core/rubric'
import { useDraft, useSession } from '../platform/session'
import { Tech, Notice, Next, Reflection, focusContent } from '../ui/common'
import { Evidence } from '../ui/evidence'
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
    requestAnimationFrame(() => {
      const el = document.getElementById('rubric-results')
      el?.focus()
      el?.scrollIntoView({ block: 'start' })
    })
  }
  const view = held ?? evaluation
  return (
    <div class="stack">
      {!held && (
        <>
          <section class="panel stack">
            <div class="spread">
              <div class="eyebrow">Build a golden dataset</div>
              <span class="mono">{selected.length}/6 selected</span>
            </div>
            <h2>Which replies represent the desk?</h2>
            <p>
              A golden dataset pairs a case with an agreed expectation. Select the development
              sample for your rubric. Try only the two clearly acceptable cases first.
            </p>
            <div class="actions">
              <button
                class="secondary"
                onClick={() => set({ selected: ['R2', 'R4'], saved: false })}
              >
                Easy sample
              </button>
              <button class="secondary" onClick={() => set({ selected: ids, saved: false })}>
                All categories
              </button>
            </div>
            <div>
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
          <section class="panel stack">
            <div class="eyebrow">
              Rubric v{s.saved ? s.version : s.version + 1} · {s.saved ? 'Scored' : 'Draft'}
            </div>
            <h2>What makes a good reply?</h2>
            <p>
              Use the supplied anchor grades to test your weights. Each grade is divided by its
              maximum before weighting.
            </p>
            {weights.map((key) => (
              <label key={key} class="weight">
                <span>
                  <b>{anchors[key][0]}</b>
                  <small class="passage">{anchors[key][1]}</small>
                </span>
                <input
                  aria-label={anchors[key][0] + ' weight'}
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
        </>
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
                Adjust the weights or veto, then rerun with all categories before freezing the
                rubric for four reserved cases.
              </p>
              <div class="actions">
                <button class="secondary" onClick={focusContent}>
                  Edit sample and weights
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
              <button class="secondary self" onClick={() => set({ frozen: null, saved: false })}>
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
