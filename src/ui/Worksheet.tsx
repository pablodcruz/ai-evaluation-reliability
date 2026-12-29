import { labs, type Workshop } from '../content'
import './print.css'

const prompts = [
  'Which case would change your decision? Explain the consequence.',
  'Record a measure and its denominator. What can the score hide?',
  'What would you recommend? Which test could change your mind?',
]

export function Worksheet({ plan }: { plan: Workshop }) {
  return (
    <div class="print-review worksheet">
      <section>
        <div class="print-signature">
          <b>Training Partner</b>
          <span>AI Evaluation &amp; Reliability Lab</span>
          <b>{plan.time} min · Group worksheet</b>
        </div>
        <h2 class="sheet-title">{plan.name}</h2>
        <p>{plan.purpose}</p>
        <h2>Work in threes</h2>
        <p>
          The service owner identifies the risk. The reviewer checks the evidence. The engineer
          proposes a new test. Rotate roles between exercises. Use fictional details only.
        </p>
        <h2>Session plan</h2>
        <dl class="sheet-agenda">
          {plan.steps.map((step, i) => (
            <div key={step.lab}>
              <dt>{step.minutes} min</dt>
              <dd>
                <strong>
                  {i + 1}. {labs[step.lab - 1].name}
                </strong>
                <p>{step.task}</p>
              </dd>
            </div>
          ))}
          <div>
            <dt>{plan.debrief} min</dt>
            <dd>
              <strong>Debrief</strong>
              <p>{plan.question}</p>
            </dd>
          </div>
        </dl>
        <h2>Make the case</h2>
        {prompts.map((prompt) => (
          <div class="sheet-response" key={prompt}>
            <strong>{prompt}</strong>
            <div />
            <div />
          </div>
        ))}
        <p class="print-note">
          Exchange sheets with another group. Ask them to challenge one assumption in your
          reasoning.
        </p>
      </section>
    </div>
  )
}
