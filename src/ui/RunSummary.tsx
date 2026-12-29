import type { ComponentChildren } from 'preact'
import { ArrowRight, CircleAlert, CircleCheck, CirclePause, Download } from 'lucide-preact'
import { exportRun, makeRun, type Run } from '../platform/history'
import type { Report } from '../core/results'
import type { EvidenceTools } from './evidence'
import './reports.css'

interface SummaryProps {
  context: string
  title: string
  report: Report
  tools: EvidenceTools
  run?: Run
  stamp?: string
  action?: ComponentChildren
  children?: ComponentChildren
}

export function RunSummary({
  context,
  title,
  report: view,
  tools,
  run,
  stamp,
  action,
  children,
}: SummaryProps) {
  const { headlines, inspect, showCases } = tools
  const target = view.cases.filter((c) => (view.totals.critical ? c.critical : !c.pass))
  const blocked = view.verdict === 'Block'
  const advancing = view.verdict === 'Advance' || view.verdict === 'Release'
  const Icon = blocked ? CircleAlert : advancing ? CircleCheck : CirclePause
  return (
    <section class="panel stack run-summary" aria-label="Run summary">
      <div class="spread summary-title">
        <div>
          <div class="eyebrow">{context}</div>
          <h2>{title}</h2>
        </div>
        <button class="secondary" onClick={() => exportRun(run ?? makeRun(view))}>
          <Download size={17} /> Export JSON
        </button>
      </div>
      <div class={'decision ' + (blocked ? 'blocked' : advancing ? 'advance' : 'review')}>
        <div role="status">
          <h3>
            <Icon size={21} /> {view.verdict}
          </h3>
          <p>{view.reason}</p>
        </div>
        <button
          class="primary"
          onClick={(e) => {
            if (target.length === 1) {
              e.currentTarget.focus({ preventScroll: true })
              inspect(target[0].id)
            } else showCases(view.totals.critical ? 'Critical' : target.length ? 'Failed' : 'All')
          }}
        >
          {target.length === 1
            ? 'Inspect failure'
            : !target.length
              ? 'See all cases'
              : view.totals.critical
                ? 'Inspect critical cases'
                : 'Inspect failures'}
          <ArrowRight size={18} />
        </button>
      </div>
      {headlines}
      <p class="small metric-hint">Choose a score to see its calculation and cases.</p>

      {children}
      <div class="spread run-basis">
        <p class="small">
          <strong>{view.origin}</strong> · {view.dataset} · {view.method}
          {view.model && ' · ' + view.model}
          {stamp && ' · ' + stamp}
        </p>
        {action}
      </div>
      {view.settings.review !== undefined && (
        <div class="source">
          <strong>Review · {String(view.settings.review)}</strong>
          {view.settings.decision && <p>Learner decision · {view.settings.decision}</p>}
        </div>
      )}
    </section>
  )
}
