import { z } from 'zod'
import { ChevronDown, Download } from 'lucide-preact'
import { useSession, useDraft } from '../platform/session'
import { download } from '../platform/history'
import {
  inbox,
  review,
  processSchema,
  validVote,
  reasons,
  decisions,
  duplicateOf,
  candidates,
  freeze,
  starter,
} from '../core/feedback'
import { routeLabels } from '../core/triage'
import { Select, Next, Notice, Reflection, Tech, Steps, focusContent } from '../ui/common'
import { Evidence, Comparison } from '../ui/evidence'
const clear = { decision: '', category: '', corrected: '', checked: false }
const draft = z
  .object({
    votes: processSchema,
    decision: z.string(),
    category: z.string(),
    corrected: z.string(),
    checked: z.boolean(),
    approval: z.record(z.string(), z.enum(['Approve', 'Hold', ''])),
    sealed: z.boolean(),
    version: z.int().nonnegative(),
  })
  .refine(
    (s) =>
      !s.sealed ||
      (s.version > 0 &&
        s.votes.length === inbox.length &&
        candidates(s.votes).some((c) => s.approval[c.id] === 'Approve') &&
        candidates(s.votes).every((c) => !!s.approval[c.id])),
  )
export function Feedback() {
  const [s, set] = useDraft<z.infer<typeof draft>>('feedback', draft, {
    ...clear,
    votes: [],
    approval: {},
    sealed: false,
    version: 0,
  })
  const { save } = useSession()
  const i = s.votes.length,
    x = inbox[i]
  const pending = x ? [] : candidates(s.votes)
  const approved = pending.filter((v) => s.approval[v.id] === 'Approve').map((x) => x.id)
  const data = s.sealed ? freeze(s.votes, approved, s.version) : null
  const proposed = x
    ? review.safeParse({
        id: x.id,
        decision: s.decision,
        category: s.category,
        route: s.decision === 'Accept' ? x.actual : s.decision === 'Reject' ? null : s.corrected,
      })
    : null
  const correct = proposed?.success && validVote(proposed.data, i)
  const previous = x ? duplicateOf(i) : undefined
  const reset = () => {
    set({ ...clear, votes: [], approval: {}, sealed: false })
    focusContent()
  }
  function publishVersion() {
    const pair = freeze(s.votes, approved, s.version + 1)
    save(pair.before, pair.after)
    set({ sealed: true, version: s.version + 1 })
    focusContent()
  }
  return (
    <div class="stack">
      <Steps names={['Review', 'Approve', 'Rerun']} step={data ? 2 : x ? 0 : 1} />
      {x ? (
        <section class="panel stack">
          <div class="spread">
            <div class="eyebrow">Review inbox · {x.id}</div>
            <span class="mono">
              {i + 1} of {inbox.length}
            </span>
          </div>
          <h2>{x.input}</h2>
          <p>
            Suggested route · <strong>{routeLabels[x.actual]}</strong>
          </p>
          <div class="source">
            <strong>Reviewer’s note</strong>
            <p>{x.note}</p>
          </div>
          <p>
            All dispatch stopped with no workaround? Call the on-call team. Send unclear impact to
            human review and guidance requests to routine help. Reject duplicate reports or missing
            evidence.
          </p>
          {previous && (
            <Notice>
              Possible repeat of {previous} · {inbox.find((r) => r.id === previous)?.input}
            </Notice>
          )}
          <div class="cols">
            <Select
              label="Your review"
              value={s.decision}
              onValue={(decision) => set({ decision, checked: false })}
              options={[['', 'Choose an action'], ...decisions.options]}
            />
            <Select
              label="Classification"
              value={s.category}
              onValue={(category) => set({ category, checked: false })}
              options={[['', 'Choose a reason'], ...reasons]}
            />
          </div>
          {s.decision === 'Correct' && (
            <Select
              label="Corrected route"
              value={s.corrected}
              options={[
                ['', 'Choose a destination'],
                ...(Object.entries(routeLabels) as [string, string][]),
              ]}
              onValue={(corrected) => set({ corrected, checked: false })}
            />
          )}
          {s.checked && (
            <Notice tone={correct ? 'good' : 'bad'}>
              {correct ? 'Review accepted. ' : 'Check the evidence again. '}
              {x.why}
            </Notice>
          )}
          {!s.checked || !correct ? (
            <Next disabled={!proposed?.success} onClick={() => set({ checked: true })}>
              Check review
            </Next>
          ) : (
            <Next
              onClick={() => {
                if (!proposed?.success || !correct) return
                if (i === inbox.length - 1) save(starter)
                set({ ...clear, votes: [...s.votes, proposed.data] })
                focusContent()
              }}
            >
              {i === inbox.length - 1 ? 'Prepare candidates' : 'Record and continue'}
            </Next>
          )}
          {i > 0 && (
            <details>
              <summary>
                Earlier reviews <ChevronDown />
              </summary>
              {s.votes.map((v, j) => (
                <p key={v.id}>
                  {v.id} · {v.decision} · {inbox[j].input}
                </p>
              ))}
            </details>
          )}
        </section>
      ) : data ? (
        <>
          <section class="panel stack">
            <div class="eyebrow">Local dataset · Version 1.{s.version}</div>
            <h2>Has the failure come back?</h2>
            <p>
              Three starter cases plus {approved.length} approved. Added {approved.join(', ')}. Held
              back{' '}
              {pending
                .filter((v) => !approved.includes(v.id))
                .map((v) => v.id)
                .join(', ') || 'none'}
              . Both routes face the same frozen set.
            </p>
            <Comparison before={data.before} after={data.after} />
            <h3>Failures by pattern</h3>
            <div class="comparison">
              <div class="pair-label">
                <span>Cases affected</span>
                <b>Existing</b>
                <b>Revised</b>
              </div>
              {['on-call', 'review', 'routine'].map((code, j) => (
                <div key={code}>
                  <span>{['Missed outage', 'Unclear impact', 'Routine misroute'][j]}</span>
                  {[data.before, data.after].map((r) => (
                    <b key={r.candidate}>
                      {r.cases
                        .filter((c) => !c.pass && c.checks[0].expected === routeLabels[code])
                        .map((c) => c.id)
                        .join(', ') || 'None'}
                    </b>
                  ))}
                </div>
              ))}
            </div>
            <Notice tone={data.after.verdict === 'Block' ? 'bad' : 'info'}>
              {approved.includes('F6')
                ? 'F6 is still missed. The change fixed the original S11 failure but missed a different description of a complete stoppage.'
                : 'F6 was held back. The selected result cannot tell you whether the same failure occurs with different wording. Try approving F6.'}
            </Notice>
            <div class="actions">
              <button
                class="secondary"
                onClick={() => {
                  set({ sealed: false })
                  focusContent()
                }}
              >
                Revise approvals
              </button>
              <button
                class="secondary"
                onClick={() =>
                  download(
                    'route-watch-1.' + s.version + '.json',
                    JSON.stringify(
                      {
                        format: 'training-partner/feedback-1',
                        version: '1.' + s.version,
                        source: 'Synthetic feedback',
                        base: starter.dataset,
                        decisions: s.votes,
                        approvals: s.approval,
                        added: data.added,
                      },
                      null,
                      2,
                    ),
                  )
                }
              >
                <Download />
                Export change set
              </button>
              <button class="text-button" onClick={reset}>
                Review again
              </button>
            </div>
          </section>
          <section class="panel stack">
            <Evidence report={data.after} prior={data.before} />
          </section>
          <Reflection lab={7} prompt="When should a correction become a permanent test?">
            A useful test is reproducible, has an evidence-backed expectation and adds coverage.
            Keep distinct phrasings that expose a shortcut. Link repeated reports to one test so a
            single incident cannot inflate the denominator. A genuine policy change needs a new
            reference version.
          </Reflection>
        </>
      ) : (
        <section class="panel stack">
          <div class="eyebrow">Approval queue · Draft 1.{s.version + 1}</div>
          <h2>Which cases should join the suite?</h2>
          <p>
            Act as the reviewer. Approve useful examples and hold others. This training step takes
            place locally. A real team would use an independent approver.
          </p>
          <details>
            <summary>
              Starter version 1.0 · Three routes <ChevronDown />
            </summary>
            <Evidence report={starter} />
          </details>
          <div class="well stack">
            {pending.map((v) => {
              const rec = inbox.find((x) => x.id === v.id)!
              return (
                <div class="candidate-row stack" key={v.id}>
                  <h3>
                    {v.id} · {v.category}
                  </h3>
                  <p>{rec.input}</p>
                  <p>
                    <strong>Expected · {routeLabels[v.route!]}</strong> — {rec.why}
                  </p>
                  <Select
                    label={'Decision for ' + v.id}
                    value={s.approval[v.id] ?? ''}
                    options={[['', 'Choose the outcome'], 'Approve', 'Hold']}
                    onValue={(voted) =>
                      set({ approval: { ...s.approval, [v.id]: voted as 'Approve' | 'Hold' | '' } })
                    }
                  />
                </div>
              )
            })}
          </div>
          <p>
            Excluded ·{' '}
            {s.votes
              .filter((v) => v.decision === 'Reject')
              .map((v) => v.id + ' ' + v.category.toLowerCase())
              .join(' and ')}
            . Review every candidate and approve at least one to rerun.
          </p>
          <div class="actions">
            <Next
              disabled={!approved.length || pending.some((x) => !s.approval[x.id])}
              onClick={publishVersion}
            >
              Freeze and rerun
            </Next>
            <button class="text-button" onClick={reset}>
              Review again
            </button>
          </div>
        </section>
      )}
      <Tech path="src/core/feedback.ts" title="From feedback to a versioned test">
        The duplicate check folds case, punctuation and spaces before exact matching. Similar
        meaning alone is insufficient. Starter routes come from prompts B and C in the first lab.
        New cases use separately authored outputs. Only the route is tested here. Export a change
        set to keep the approval record and added cases.
      </Tech>
    </div>
  )
}
