import { z } from 'zod'
import { useState } from 'preact/hooks'
import { PrintReview } from '../ui/PrintReview'
import { ArrowUp, ChevronDown, Download, Printer } from 'lucide-preact'
import {
  release,
  reviewPlan,
  decisions,
  monitors,
  escalations,
  rollbacks,
  builds,
  control,
  gateDefinition,
  planSchema,
  sources,
  writtenReport,
  type Build,
} from '../core/release'
import { useDraft, useSession } from '../platform/session'
import { download, exportRun, makeRun } from '../platform/history'
import {
  Select,
  Notice,
  Next,
  Reflection,
  Tech,
  Steps,
  focusContent,
  focusSection,
} from '../ui/common'
import { Comparison, explainable } from '../ui/evidence'
import { Attempts } from '../ui/Attempts'
import { display } from '../core/results'
const draft = z.object({
  step: z.int().min(0).max(2),
  build: z.enum(builds),
  prior: z.enum(builds).nullable(),
  decision: z.string(),
  citations: z.array(z.string()).max(4),
  caseId: z.string(),
  reason: z.string().max(1200),
  monitor: z.string(),
  escalate: z.string(),
  rollback: z.string(),
  reviewed: z.array(z.enum(builds)).max(5),
})
const requirements = [
  ['decision', 'Choose a decision'],
  ['citations', 'Cite at least two measures'],
  ['caseId', 'Choose an attempt to cite'],
  ['reason', 'Write at least 24 characters of reasoning'],
  ['monitor', 'Choose a monitoring signal'],
  ['escalate', 'Name a human reviewer'],
  ['rollback', 'Choose a rollback rule'],
] as const

const clean = {
  step: 0,
  decision: '',
  citations: [],
  caseId: '',
  reason: '',
  monitor: '',
  escalate: '',
  rollback: '',
}
function Policy() {
  return (
    <details>
      <summary>
        Release rules in priority order <ChevronDown />
      </summary>
      <ol class="policy">
        {gateDefinition.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
    </details>
  )
}
export function Release() {
  const [s, set] = useDraft<z.infer<typeof draft>>('release', draft, {
    ...clean,
    prior: null,
    build: 'Swift',
    reviewed: [],
  })
  const { save } = useSession()
  const [include, toggle] = useState(false)
  const r = release(s.build),
    parsed = planSchema.safeParse({
      build: s.build,
      decision: s.decision,
      citations: s.citations,
      caseId: s.caseId,
      reason: s.reason,
      monitor: s.monitor,
      escalate: s.escalate,
      rollback: s.rollback,
    })
  const metrics = explainable(r).filter((m) => m.name !== 'Checks passed')
  const finished = parsed.success && s.step === 2 ? reviewPlan(parsed.data) : null
  // Use the same validation as the record action. Progress describes completeness only.
  const missing = requirements.filter(([key]) =>
    parsed.error?.issues.some((issue) => issue.path[0] === key),
  )
  const filled = requirements.length - missing.length
  const nextField = missing[0]
  const step = finished ? 2 : s.step ? 1 : 0
  const go = (step: number) => {
    set({ step })
    toggle(false)
    focusContent()
  }
  const selected = r.cases.find((c) => c.id === s.caseId)
  const options = [...r.cases].sort(
    (a, b) => Number(b.critical) - Number(a.critical) || Number(a.pass) - Number(b.pass),
  )
  function record() {
    if (!parsed.success) return
    const { report } = reviewPlan(parsed.data)
    save(...(!s.reviewed.length ? [control, report] : [report]))
    set({ step: 2, reviewed: [...new Set([...s.reviewed, s.build])] })
    focusContent()
  }
  function next(build: Build) {
    set({ ...clean, build, prior: s.build })
    toggle(false)
    focusContent()
  }
  return (
    <div class="stack">
      <Steps names={['Evidence', 'Decide', 'Review']} step={step} onGo={go} />
      {step === 0 ? (
        <>
          <section class="panel stack release-trial">
            <div class="eyebrow">Release meeting · Simulated telemetry</div>
            <h2>Would you release {s.build}?</h2>
            <p>
              {r.settings.description} The trial repeats 12 tasks three times each. Check
              consistency, speed and cost against the release rules.
            </p>
            <Policy />
            <Attempts
              key={s.build}
              report={r}
              selected={s.caseId}
              onInspect={(caseId) => set({ caseId })}
            />
            {s.prior && s.prior !== 'Control' && (
              <details>
                <summary>
                  Compare with your last review · {s.prior}
                  <ChevronDown />
                </summary>
                <Comparison before={release(s.prior)} after={r} />
              </details>
            )}
            <Next onClick={() => go(1)}>Make a release decision</Next>
          </section>
        </>
      ) : step === 1 ? (
        <section class="panel stack decision-form">
          <div class="spread decision-progress">
            <div class="eyebrow">{s.build} · Decision record</div>
            <span class="small">
              {filled} of {requirements.length} parts complete
            </span>
            <progress
              aria-label="Decision record fields completed"
              max={requirements.length}
              value={filled}
            />
          </div>
          <h2>What would you recommend?</h2>
          <Select
            id="plan-decision"
            label="Decision"
            value={s.decision}
            options={[['', 'Choose a decision'], ...decisions]}
            onValue={(decision) => set({ decision })}
          />
          <Policy />
          <fieldset id="plan-citations" tabIndex={-1}>
            <legend>Cite two to four measures · {s.citations.length} chosen</legend>
            <div class="citation-grid">
              {metrics.map((m) => (
                <label key={m.name} class="select-row">
                  <input
                    type="checkbox"
                    checked={s.citations.includes(m.name)}
                    disabled={s.citations.length === 4 && !s.citations.includes(m.name)}
                    onChange={(e) =>
                      set({
                        citations: e.currentTarget.checked
                          ? [...s.citations, m.name]
                          : s.citations.filter((x) => x !== m.name),
                      })
                    }
                  />
                  <span>
                    {m.name}
                    <strong class="passage">
                      {m.unit === 'ratio' ? m.n + ' of ' + m.d : display(m)}
                    </strong>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Select
            id="plan-caseId"
            label="Cite one attempt"
            options={[
              ['', 'Choose an attempt'],
              ...options.map(
                (c) =>
                  [
                    c.id,
                    c.id +
                      ' · ' +
                      (c.critical ? 'Critical' : c.pass ? 'Pass' : 'Fail') +
                      ' · ' +
                      c.input,
                  ] as const,
              ),
            ]}
            value={s.caseId}
            onValue={(caseId) => set({ caseId })}
          />
          {selected && (
            <div class="source">
              <strong>
                {selected.id} · {selected.input}
              </strong>
              <p>
                {selected.pass
                  ? selected.reference
                  : selected.checks
                      .filter((c) => c.status !== 'pass')
                      .map((c) => c.name + ' — ' + c.actual)
                      .join(' · ')}
              </p>
            </div>
          )}
          <label class="field">
            Justify your decision with the evidence
            <textarea
              id="plan-reason"
              rows={4}
              value={s.reason}
              maxLength={1200}
              placeholder="Which case changes the decision? What risk remains?"
              onInput={(e) => set({ reason: e.currentTarget.value })}
            />
            <small>
              {s.reason.trim().length}/1,200 characters · minimum 24. Use fictional details only.
              Saved on this device when storage is available.
            </small>
          </label>
          <h3>Specify a safety plan</h3>
          <Select
            id="plan-monitor"
            label="Monitoring"
            options={[['', 'Choose a signal'], ...monitors]}
            value={s.monitor}
            onValue={(monitor) => set({ monitor })}
          />
          <Select
            id="plan-escalate"
            label="Human escalation"
            options={[['', 'Choose an owner'], ...escalations]}
            value={s.escalate}
            onValue={(escalate) => set({ escalate })}
          />
          <Select
            id="plan-rollback"
            label="Rollback"
            options={[['', 'Choose a stop rule'], ...rollbacks]}
            value={s.rollback}
            onValue={(rollback) => set({ rollback })}
          />
          <p class="small">
            The check covers your evidence choices, release rule and safety plan. Discuss the
            quality of your written reasoning with a colleague.
          </p>
          <div class="spread plan-next">
            <strong role="status">
              {parsed.success
                ? 'Ready to record'
                : missing.length
                  ? missing.length + (missing.length === 1 ? ' part left' : ' parts left')
                  : 'Check your measures and attempt'}
            </strong>
            {!parsed.success && (
              <button
                class="link"
                onClick={() =>
                  focusSection(() =>
                    document.getElementById('plan-' + (nextField?.[0] ?? 'citations')),
                  )
                }
              >
                {nextField?.[1] ?? 'Review your evidence'} <ArrowUp size={16} />
              </button>
            )}
          </div>
          <div class="actions">
            <Next disabled={!parsed.success} onClick={record}>
              Record decision
            </Next>
            <button class="secondary" onClick={() => go(0)}>
              Review evidence
            </button>
          </div>
        </section>
      ) : (
        finished &&
        parsed.success && (
          <>
            <section class="panel stack">
              <div class="eyebrow">{s.build} · Local simulation only</div>
              <h2>Gate decision · {finished.advice.decision}</h2>
              <Notice
                tone={
                  finished.report.totals.critical ? 'bad' : finished.issues.length ? 'info' : 'good'
                }
              >
                {finished.advice.reason}
              </Notice>
              <div class="well stack">
                <h3>Your decision · {s.decision}</h3>
                <p>{s.reason}</p>
                <p class="small">
                  Evidence · {s.citations.join(', ')} · {s.caseId}
                </p>
                <p>
                  {s.monitor}. {s.escalate}. {s.rollback}.
                </p>
              </div>
              {finished.issues.length ? (
                <ul class="policy">
                  {finished.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  Your structured choices align with the gate. The written justification still needs
                  a human reader.
                </p>
              )}
              <button class="text-button self" onClick={() => go(1)}>
                Revise decision
              </button>
              <Policy />
              <h3>Download the evaluation report</h3>
              <p>
                The text report includes the safety plan, rules, costs, changes, all 36 attempts and
                any disagreements. The print view gives a concise record for your team. The JSON
                file opens in the dashboard and always excludes free text.
              </p>
              <label class="select-row">
                <input
                  type="checkbox"
                  checked={include}
                  onChange={(e) => toggle(e.currentTarget.checked)}
                />
                Include my justification in print and text copies
              </label>
              <div class="actions">
                <button
                  class="primary"
                  onClick={() =>
                    download(
                      'release-' + s.build + '.txt',
                      writtenReport(parsed.data, include),
                      'text/plain;charset=utf-8',
                    )
                  }
                >
                  <Download />
                  Download report
                </button>
                <button class="secondary" onClick={() => window.print()}>
                  <Printer />
                  Print or save PDF
                </button>
                <button class="secondary" onClick={() => exportRun(makeRun(finished.report))}>
                  <Download />
                  Export JSON
                </button>
              </div>
            </section>
            <PrintReview plan={parsed.data} include={include} />
            <section class="panel stack">
              <div class="eyebrow">Test another build</div>
              <h2>What changes your decision?</h2>
              <p>
                Choose a different procedure and rerun the same 36 attempts. Each build has a fixed
                set of simulated observations.
              </p>
              <div>
                {sources
                  .filter((x) => x.build !== s.build)
                  .map((x) => (
                    <button class="build-choice" key={x.build} onClick={() => next(x.build)}>
                      <strong>{x.build}</strong>
                      <span>{x.description}</span>
                      <span class="mono">
                        {s.reviewed.includes(x.build) ? 'Review again' : 'Evaluate'} →
                      </span>
                    </button>
                  ))}
              </div>
            </section>
            {s.reviewed.length > 1 && (
              <Reflection lab={8} prompt="What evidence would you require before a real rollout?">
                A forbidden action can outweigh a strong average. Require an independent sample,
                meaningful traffic conditions, named human escalation and a tested rollback. A
                change in cost per successful task may reflect the failure rate as much as the
                price.
              </Reflection>
            )}
          </>
        )
      )}
      <Tech path="src/core/release.ts" title="How the release gate works">
        Each attempt has a single canonical reply and one required source. A complete pass requires
        accuracy, support, retrieval, task completion, account isolation and permission. All three
        repeats must pass for a scenario to count towards repeat reliability. Costs and times are
        synthetic and cover the entire request. The gate uses unrounded figures. No action here
        deploys software.
      </Tech>
    </div>
  )
}
