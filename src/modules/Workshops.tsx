import { NotebookText, ArrowRight, Download, ChevronDown } from 'lucide-preact'
import { workshops, labs, agenda, labLink, type Workshop } from '../content'
import { download } from '../platform/history'
import { useSession } from '../platform/session'
import { repo } from '../ui/common'
export function Workshops({ plan = workshops[0] }: { plan?: Workshop }) {
  const { completed } = useSession()
  return (
    <div class="stack">
      <div>
        <div class="eyebrow">Training Partner · Facilitator resources</div>
        <h1>
          Workshop guide<span>.</span>
        </h1>
      </div>
      <p>
        Select a timed session. Each route links three exercises and uses the same local progress as
        the full learning path.
      </p>
      <nav class="plan-tabs" aria-label="Session choices">
        {workshops.map((w) => (
          <a
            key={w.id}
            href={'#/workshops?workshop=' + w.id}
            aria-current={plan === w ? 'page' : undefined}
          >
            {w.name}
          </a>
        ))}
      </nav>
      <section class="panel stack">
        <div class="spread">
          <div class="eyebrow inline">
            <NotebookText size={17} />
            {plan.audience}
          </div>
          <b>{plan.time} min</b>
        </div>
        <h2>{plan.name}</h2>
        <p>{plan.purpose}</p>
        <div class="source">
          <b>Groups of three</b>
          <p>
            The service owner names the risk, the reviewer checks the evidence and the engineer
            proposes a test. Rotate roles after each exercise. No coding is required.
          </p>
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
                {completed.includes(s.lab) && <small class="ok"> · Previously completed</small>}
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
        <div class="actions">
          <a class="primary" href={labLink(plan.steps[0].lab, plan)}>
            Start session <ArrowRight />
          </a>
          <button
            class="secondary"
            onClick={() =>
              download('workshop-' + plan.id + '.txt', agenda(plan), 'text/plain;charset=utf-8')
            }
          >
            <Download />
            Download plan
          </button>
        </div>
      </section>
      <p class="small">
        Times include discussion and are suggested allocations. Share a session link by copying the
        address of its first exercise. Learners on a shared computer can reset their progress in
        Settings after exporting their work.
      </p>
      <a
        href={repo + 'docs/learning-design.md'}
        class="link self"
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the teaching notes <ArrowRight size={16} />
      </a>
    </div>
  )
}
