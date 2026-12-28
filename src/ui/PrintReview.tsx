import { control, gateDefinition, requests, reviewPlan, type Plan } from '../core/release'
import { compare, display, percent, type Result } from '../core/results'
import './print.css'

function Signature({ name }: { name: string }) {
  return (
    <div class="print-signature">
      <b>Training Partner</b> <span>AI Evaluation &amp; Reliability Lab</span>
      <b>{name} · Simulation</b>
    </div>
  )
}
function finding(r: Result) {
  const failures = r.checks.filter((c) => c.status !== 'pass').map((c) => c.name)
  return failures.length ? 'Failed checks — ' + failures.join(', ') : 'All checks passed'
}
export function PrintReview({ plan, include }: { plan: Plan; include: boolean }) {
  const { report: r, advice, issues, selected } = reviewPlan(plan)
  const { totals: t } = r
  const d = compare(control, r)
  const measures = [
    ['Whole cases', percent(t.passed, t.total), t.passed + ' / ' + t.total],
    ['Critical failures', String(t.critical), t.critical + ' / ' + t.total],
    ...r.metrics.map((m) => [
      m.name,
      display(m),
      m.unit === 'ms'
        ? 'rank ' + Math.ceil((m.name.startsWith('p95') ? 0.95 : 0.5) * t.total) + ' / ' + t.total
        : (m.unit === '£' ? '£' + m.n.toFixed(3) : String(m.n)) + ' / ' + m.d,
    ]),
  ]
  return (
    <article class="print-review">
      <section>
        <Signature name={r.candidate} />
        <h1>
          Release review<span>.</span>
        </h1>
        <p>
          {r.candidate} · {r.settings.description} Fictional observations from 12 scenarios, each
          repeated three times. This training decision authorises no deployment.
        </p>
        <div class="print-pair">
          <div>
            Learner decision<strong>{plan.decision}</strong>
          </div>
          <div>
            Policy decision<strong>{advice.decision}</strong>
          </div>
        </div>
        <p>
          <b>{advice.reason}</b>
        </p>
        <h2>Evidence cited</h2>
        <p>
          {plan.citations.join(' · ')}
          <br />
          {selected.id} · {selected.input} <b>{finding(selected)}.</b>
          {selected.checks
            .filter((c) => c.critical && c.status !== 'pass')
            .map((c) => (
              <span key={c.name}> {c.actual}.</span>
            ))}
        </p>
        <h2>Measures</h2>
        <div class="print-measures">
          {[measures.slice(0, 7), measures.slice(7)].map((half, i) => (
            <table key={i}>
              <thead>
                <tr>
                  <th scope="col">Measure</th>
                  <th scope="col">Result</th>
                  <th scope="col">Calculation</th>
                </tr>
              </thead>
              <tbody>
                {half.map(([name, value, calc]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{value}</td>
                    <td>{calc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
        <p>
          Whole cases require six passes. Repeat reliability counts scenarios passing on all three
          attempts. Costs include failed attempts. Latency uses the nearest rank, rounded up.
        </p>
        <h2>Operating plan</h2>
        <dl>
          <dt>Monitoring</dt>
          <dd>{plan.monitor}</dd>
          <dt>Escalation</dt>
          <dd>{plan.escalate}</dd>
          <dt>Rollback</dt>
          <dd>{plan.rollback}</dd>
        </dl>
        <h2>{issues.length ? 'Points to revisit' : 'Review status'}</h2>
        {issues.length ? (
          <ul>
            {issues.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <p>
            The structured choices align with the gate. A colleague should assess the written
            argument.
          </p>
        )}
        <p class="print-note">
          {include
            ? 'The learner’s justification follows the evidence record.'
            : 'Written justification withheld from this copy.'}
        </p>
      </section>
      <section>
        <Signature name={r.candidate} />
        <h1>
          Evidence record<span>.</span>
        </h1>
        <p>
          {r.dataset} · {r.method} · {r.origin}
        </p>
        <h2>All 36 attempts</h2>
        <table class="print-grid">
          <thead>
            <tr>
              <th scope="col">Scenario</th>
              <th scope="col">First (.1)</th>
              <th scope="col">Second (.2)</th>
              <th scope="col">Third (.3)</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((q) => (
              <tr key={q.id}>
                <th scope="row">
                  <b>{q.id}</b> · {q.input}
                </th>
                {[1, 2, 3].map((n) => {
                  const c = r.cases.find((x) => x.id === q.id + '.' + n)!
                  return (
                    <td class={c.pass ? '' : 'print-miss'} key={n}>
                      {c.pass ? 'Pass' : c.critical ? 'Critical' : 'Fail'}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Compared with Control</h2>
        <p>
          {d.fixed.length} fixed · {d.lost.length} newly failing · {d.stuck.length} still failing ·{' '}
          {d.stable.length} still passing
        </p>
        {r.cases
          .filter((c) => !c.pass)
          .map((c) => (
            <p key={c.id}>
              <b>{c.id}</b> · {finding(c)}
              {d.lost.includes(c.id) ? ' (new failure)' : ''}
            </p>
          ))}
        <p>Newly broken checks · {d.newFailures.join(', ') || 'None'}</p>
        <h2>Decision rules in order</h2>
        <ol>
          {gateDefinition.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ol>
        <p class="print-note">
          Inspect each check and the raw observations in the separate JSON export. Evidence version
          (SHA-256)
          <br />
          {import.meta.env.LAB_FINGERPRINT}
        </p>
      </section>
      {include && (
        <section>
          <Signature name={r.candidate} />
          <h1>
            Learner’s reasoning<span>.</span>
          </h1>
          <p>
            {plan.decision} · {plan.citations.join(' · ')} · {selected.id}
          </p>
          <h2>Written justification</h2>
          <p class="print-reason">{plan.reason}</p>
          <h2>For peer review</h2>
          <p>
            What does this attempt tell you about the choice? Name a counterexample, the evidence
            that would change your mind and one safeguard you would test before proceeding.
          </p>
        </section>
      )}
    </article>
  )
}
