import { type ComponentChildren } from 'preact'
import { useEffect, useId, useRef } from 'preact/hooks'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Lightbulb,
  X,
  ArrowUpRight,
  CodeXml,
} from 'lucide-preact'
import { useSession } from '../platform/session'
import { labLink, labs, routeInfo } from '../content'

export type Children = { children: ComponentChildren }
export const repo = 'https://github.com/pablodcruz/ai-evaluation-reliability/blob/development/'
export function Code({ value }: { value: unknown }) {
  return (
    <pre>
      <code>{typeof value === 'string' ? value : JSON.stringify(value, null, 2)}</code>
    </pre>
  )
}
export function Tech({
  children,
  path,
  title = 'Under the bonnet',
}: Children & { path: string; title?: string }) {
  return (
    <details class="tech">
      <summary>
        <CodeXml />
        {title}
        <ChevronDown />
      </summary>
      <div class="stack">
        {children}
        <a class="link" href={repo + path} target="_blank" rel="noopener noreferrer">
          Read the source on GitHub <ArrowUpRight size={16} />
        </a>
      </div>
    </details>
  )
}
export function Notice({ children, tone = 'info' }: Children & { tone?: 'info' | 'bad' | 'good' }) {
  const Icon = tone === 'info' ? Lightbulb : tone === 'bad' ? CircleAlert : CircleCheck
  return (
    <div class={'notice ' + tone} role="status">
      <Icon />
      <div>{children}</div>
    </div>
  )
}
export function Pick({
  children,
  active,
  onPick,
  disabled = false,
}: Children & { active: boolean; onPick: () => void; disabled?: boolean }) {
  return (
    <button type="button" class="pick" disabled={disabled} aria-pressed={active} onClick={onPick}>
      <span class="radio">{active && <Check size={14} />}</span>
      <span>{children}</span>
    </button>
  )
}
export function Next({
  onClick,
  children,
  disabled = false,
}: Children & { disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" class="primary" onClick={onClick} disabled={disabled}>
      {children}
      <ArrowRight />
    </button>
  )
}
export function Steps({
  names,
  step,
  onGo,
  max = step,
}: {
  names: string[]
  step: number
  max?: number
  onGo?: (step: number) => void
}) {
  return (
    <ol class="steps" aria-label="Exercise stages">
      {names.map((name, i) => (
        <li
          key={name}
          class={i < step ? 'past' : i === step ? 'now' : ''}
          aria-current={i === step ? 'step' : undefined}
        >
          <button type="button" onClick={() => onGo?.(i)} disabled={!onGo || i > max || i === step}>
            <span>{i < step ? <Check size={14} /> : i + 1}</span>
            {name}
          </button>
        </li>
      ))}
    </ol>
  )
}
export function focusSection(target: () => HTMLElement | null) {
  requestAnimationFrame(() => {
    const el = target()
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
}
export function focusContent() {
  focusSection(() => document.getElementById('activity') || document.getElementById('main'))
}
export const focusDebrief = () => focusSection(() => document.getElementById('debrief'))

export function Reflection({ lab, prompt, children }: Children & { lab: number; prompt: string }) {
  const { complete, completed } = useSession()
  const { next, workshop } = routeInfo(location.hash)
  const actions = useRef<HTMLDivElement>(null)
  const done = completed.includes(lab)
  function finish() {
    complete(lab)
    // The completion button is replaced. Keep the next keyboard action in this section.
    requestAnimationFrame(() => actions.current?.querySelector<HTMLElement>('.primary')?.focus())
  }
  return (
    <section class="reflection panel stack">
      <div class="eyebrow">Reflection</div>
      <h2>{prompt}</h2>
      <details>
        <summary>
          Compare your reasoning <ChevronDown />
        </summary>
        <div class="prose">{children}</div>
      </details>
      {done && (
        <span class="ok inline" role="status">
          <CircleCheck />
          Reflection complete
        </span>
      )}
      <div class="actions" ref={actions}>
        {!done ? (
          <Next onClick={finish}>Mark complete</Next>
        ) : (
          <>
            {next ? (
              <a class="primary" href={labLink(next, workshop)}>
                Continue to {labs[next - 1].name} <ArrowRight />
              </a>
            ) : workshop ? (
              <Next onClick={focusDebrief}>Go to debrief</Next>
            ) : null}
            <a class={next || workshop ? 'secondary' : 'primary'} href="#/dashboard">
              Review runs <ArrowRight />
            </a>
          </>
        )}
      </div>
    </section>
  )
}
export function Dialog({
  title,
  children,
  close,
}: Children & { title: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId()
  useEffect(() => {
    const modal = ref.current!
    const trigger = document.activeElement
    modal.showModal()
    return () => {
      modal.close()
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div class="modal stack">
        <div class="spread">
          <h2 id={id}>{title}</h2>
          <button class="icon" onClick={close} aria-label="Close dialog">
            <X />
          </button>
        </div>
        <div class="dialog-content stack" role="region" aria-labelledby={id} tabIndex={0}>
          {children}
        </div>
      </div>
    </dialog>
  )
}
export function Select({
  id,
  label,
  value,
  options,
  onValue,
}: {
  id?: string
  label: string
  value: string
  options: readonly (string | readonly [string, string])[]
  onValue: (value: string) => void
}) {
  return (
    <label class="field">
      {label}
      <select id={id} value={value} onChange={(e) => onValue(e.currentTarget.value)}>
        {options.map((opt) => {
          const [id, name] = typeof opt === 'string' ? [opt, opt] : opt
          return (
            <option key={id} value={id}>
              {name}
            </option>
          )
        })}
      </select>
    </label>
  )
}
