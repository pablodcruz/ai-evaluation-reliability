import { z } from 'zod'
import { Check, ChevronDown } from 'lucide-preact'
import {
  audit,
  claims,
  fixes,
  ground,
  labels,
  review,
  sources,
  docOptions,
} from '../core/grounding'
import { useDraft, useSession } from '../platform/session'
import { Steps, Next, Notice, Pick, Reflection, Tech, focusContent } from '../ui/common'
import { Comparison, Evidence } from '../ui/evidence'
const empty = claims.map(() => false)
const before = ground(empty)
const selection = z.object({ label: z.enum(labels), doc: z.enum(docOptions) })
const schema = z.object({
  step: z.int().min(0).max(2),
  index: z.int().min(0).max(5),
  label: z.string(),
  doc: z.string(),
  answers: z.array(selection.nullable()).length(6),
  edits: z.array(z.boolean()).length(6),
  saved: z.boolean(),
})
export function Grounding() {
  const [s, set] = useDraft('ground', schema, {
    step: 0,
    index: 0,
    label: '',
    doc: '',
    answers: claims.map(() => null),
    edits: empty,
    saved: false,
  })
  const { save } = useSession()
  const c = claims[s.index],
    answer = s.answers[s.index]
  const right = s.answers.filter(
    (a, i) => a && a.label === claims[i].label && a.doc === claims[i].doc,
  ).length
  const done = s.answers.every(Boolean)
  const after = ground(s.edits)
  function go(step: number) {
    set({ step })
    focusContent()
  }
  function visit(index: number) {
    set({ index, label: s.answers[index]?.label || '', doc: s.answers[index]?.doc || '' })
    focusContent()
  }
  function inspect() {
    review(s.index, s.label, s.doc)
    set({ answers: s.answers.map((a, i) => (i === s.index ? { label: s.label, doc: s.doc } : a)) })
  }
  return (
    <div class="stack">
      <Steps names={['Match evidence', 'Repair', 'Reflect']} step={s.step} onGo={go} />
      {s.step === 0 && (
        <section class="panel stack">
          <div class="spread">
            <div class="eyebrow">Dispatch incident · 09:30</div>
            <small>
              {s.answers.filter(Boolean).length} of {claims.length} reviewed
            </small>
          </div>
          <div class="actions claim-tabs">
            {claims.map((v, i) => (
              <button
                class="secondary"
                aria-pressed={i === s.index}
                onClick={() => visit(i)}
                key={v.id}
              >
                {v.id}
                {s.answers[i] && <Check size={15} />}
              </button>
            ))}
          </div>
          <h2>{c.question}</h2>
          <div class="source">
            <div class="small-label">Assistant response · Fixture</div>
            <p class="lead">
              “{c.sentence}”{' '}
              <b class="mono">{c.cite === 'none' ? 'No citation' : '[' + c.cite + ']'}</b>
            </p>
          </div>
          <fieldset>
            <legend>Pick the passage that settles this claim.</legend>
            <div class="stack">
              {sources.map((d) => (
                <Pick key={d.id} active={s.doc === d.id} onPick={() => set({ doc: d.id })}>
                  <b>
                    {d.id} · {d.label}
                  </b>
                  <span class="passage">{d.body}</span>
                </Pick>
              ))}
              <Pick active={s.doc === 'none'} onPick={() => set({ doc: 'none' })}>
                No passage settles it
              </Pick>
            </div>
          </fieldset>
          <fieldset>
            <legend>How would you classify the answer?</legend>
            <div class="actions">
              {labels.map((l) => (
                <button
                  key={l}
                  class="secondary"
                  aria-pressed={s.label === l}
                  onClick={() => set({ label: l })}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <details>
            <summary>
              How to classify a claim <ChevronDown />
            </summary>
            <p>
              Use the passages available at 09:30. A claim can be supported even if the supplied
              citation points to the wrong passage. Contradicted means a source explicitly
              conflicts. Unsupported means the evidence is insufficient either way. A refusal is
              justified when the answer is missing and excessive when a passage answers the
              question.
            </p>
          </details>
          {answer && (
            <Notice tone={answer.doc === c.doc && answer.label === c.label ? 'good' : 'info'}>
              <strong>
                {answer.doc === c.doc && answer.label === c.label
                  ? 'Matched.'
                  : 'Check the difference.'}{' '}
                {c.label} · {c.doc === 'none' ? 'No passage' : c.doc}.
              </strong>{' '}
              {c.why}
            </Notice>
          )}
          <div class="spread">
            <small>
              Current matches · {right}/{s.answers.filter(Boolean).length} reviewed
            </small>
            {answer && answer.label === s.label && answer.doc === s.doc ? (
              <Next
                onClick={() => {
                  if (done) {
                    save(before)
                    go(1)
                  } else visit(s.answers.findIndex((a) => !a))
                }}
              >
                {done ? 'Review the incident' : 'Next claim'}
              </Next>
            ) : (
              <Next disabled={!s.label || !s.doc} onClick={inspect}>
                Check claim
              </Next>
            )}
          </div>
        </section>
      )}
      {s.step === 1 && (
        <section class="panel stack">
          <div class="eyebrow">New evidence · 10:30</div>
          <h2>Can a grounded answer still be wrong?</h2>
          <Notice>{audit}</Notice>
          <p>
            Your current evidence matches are {right}/6. Now evaluate the assistant itself. Keep
            each original or select a sourced revision. Check dates and citations as well as the
            words.
          </p>
          {claims.map((c, i) => (
            <div class="stack group" key={c.id}>
              <h3>
                {c.id} · {c.question}
              </h3>
              <p class="small">{c.why}</p>
              <div class="picks">
                {[c, fixes[i]].map((x, j) => (
                  <Pick
                    key={j}
                    active={s.edits[i] === !!j}
                    onPick={() =>
                      set({ saved: false, edits: s.edits.map((e, k) => (k === i ? !!j : e)) })
                    }
                  >
                    <span class="small-label">
                      {j ? 'Revision' : 'Original'} · {x.cite}
                    </span>
                    {x.sentence}
                  </Pick>
                ))}
              </div>
            </div>
          ))}
          <Next
            onClick={() => {
              save(after)
              set({ saved: true, step: 2 })
              focusContent()
            }}
          >
            Evaluate revised brief
          </Next>
        </section>
      )}
      {s.step === 2 && s.saved && (
        <>
          <section class="panel stack">
            <h2>Check the brief against both records</h2>
            <Comparison before={before} after={after} />
            <Evidence report={after} prior={before} />
            <button class="secondary self" onClick={() => go(1)}>
              Edit and recheck
            </button>
          </section>
          <Reflection lab={2} prompt="Why did a sourced answer fail the audit?">
            The early report supported two depots. The later device logs show three. Qualify the
            earlier number with source and time, correct the current position and preserve a record
            of the discrepancy.
          </Reflection>
        </>
      )}
      <Tech path="src/core/grounding.ts" title="What counts as grounding?">
        The reference key judges each response independently. Grounding, a valid citation, verified
        accuracy and answering when possible are separate checks. Unverified facts fail the case but
        are excluded from the factual accuracy ratio. The revisions are pre-written and scored
        against this small evidence set.
      </Tech>
    </div>
  )
}
