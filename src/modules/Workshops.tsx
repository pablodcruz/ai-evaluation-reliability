import {
  NotebookText,
  ArrowRight,
  Download,
  ChevronDown,
  Printer,
  Clock3,
  Check,
} from 'lucide-preact'
import { workshops, labs, agenda, labLink, type Workshop } from '../content'
import { download } from '../platform/history'
import { useSession } from '../platform/session'
import { repo } from '../ui/common'
import { Worksheet } from '../ui/Worksheet'
import { Sculpture } from '../ui/Sculpture'
import './workshops.css'

export function Workshops({ plan = workshops[0] }: { plan?: Workshop }) {
  const { completed } = useSession()
  const done = plan.steps.filter((step) => completed.includes(step.lab)).length
  const unfinished = plan.steps.find((step) => !completed.includes(step.lab))
  return (
    <div class="stack guide">
      <div>
        <div class="tool-title">
          <h1>
            Workshop guide<span>.</span>
          </h1>
          <Sculpture form="workshop" />
        </div>
        <p class="muted">
          Choose a session for your group. Each includes three exercises and a debrief.
        </p>
      </div>
      <nav class="plan-tabs" aria-label="Session choices">
        {workshops.map((w) => (
          <a
            key={w.id}
            href={'#/workshops?workshop=' + w.id}
            aria-current={plan === w ? 'page' : undefined}
          >
            <span>{w.name}</span>
            <span>
              <Clock3 size={15} />
              {w.time} min
            </span>
          </a>
        ))}
      </nav>
      <section class="panel stack" aria-labelledby="plan-title">
        <div class="spread">
          <div class="eyebrow inline">
            <NotebookText size={17} /> {plan.audience}
          </div>
          <span class="small">No coding required</span>
        </div>
        <div class="plan-intro">
          <h2 id="plan-title">{plan.name}</h2>
          <p>{plan.purpose}</p>
        </div>
        <div class="plan-actions">
          <a class="primary" href={labLink(plan.steps[0].lab, plan)}>
            Start session <ArrowRight />
          </a>
          <button
            class="secondary"
            onClick={() =>
              download('workshop-' + plan.id + '.txt', agenda(plan), 'text/plain;charset=utf-8')
            }
          >
            <Download size={17} /> Download plan
          </button>
          <button class="secondary" onClick={() => window.print()}>
            <Printer size={17} /> Print worksheet
          </button>
        </div>
        {done > 0 && (
          <div class="spread previous-work">
            <span class="small">
              {done} of {plan.steps.length} exercises previously completed on this learning path.
            </span>
            {unfinished && unfinished !== plan.steps[0] && (
              <a class="link" href={labLink(unfinished.lab, plan)}>
                Continue to {labs[unfinished.lab - 1].name} <ArrowRight size={16} />
              </a>
            )}
          </div>
        )}
        <div class="spread agenda-title">
          <h3>Session plan</h3>
          <strong>{plan.time} minutes</strong>
        </div>
        <ol class="agenda">
          {plan.steps.map((s, i) => (
            <li key={s.lab}>
              <span class="mono">{s.minutes} min</span>
              <div>
                <a class="link" href={labLink(s.lab, plan)}>
                  {i + 1}. {labs[s.lab - 1].name}
                  <ArrowRight size={16} />
                </a>
                {completed.includes(s.lab) && (
                  <small class="ok inline">
                    <Check size={16} />
                    Previously completed
                  </small>
                )}
                <p>{s.task}</p>
              </div>
            </li>
          ))}
          <li>
            <span class="mono">{plan.debrief} min</span>
            <div>
              <h3>Debrief</h3>
              <p>{plan.question}</p>
            </div>
          </li>
        </ol>
        <div class="source">
          <b>Groups of three</b>
          <p>
            The service owner names the risk, the reviewer checks the evidence and the engineer
            proposes a test. Rotate roles after each exercise.
          </p>
        </div>
        <details>
          <summary>
            How to assess the discussion <ChevronDown />
          </summary>
          <p>
            Listen for a denominator, a named case, its consequence and a new test. Record each as
            demonstrated or missing with a reason. Ask another group to challenge the release
            decision. Never award credit for ignoring a critical failure.
          </p>
        </details>
      </section>
      <p class="small">
        Times include discussion and are suggestions. Download the plain text agenda or print the
        group worksheet. Exercises share local progress with the full learning path. On shared
        devices, export your work before resetting progress in Settings.
      </p>
      <a
        href={repo + 'docs/learning-design.md'}
        class="link self"
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the teaching notes <ArrowRight size={16} />
      </a>
      <Worksheet plan={plan} />
    </div>
  )
}
