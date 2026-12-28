import { createContext, type ComponentChildren } from 'preact'
import { useContext, useState, useRef } from 'preact/hooks'
import type { z } from 'zod'
import { type Report } from '../core/results'
import { empty, makeRun, restore, storageKey, type Journal, type Run } from './history'

interface Session extends Journal {
  issue: string
  reset: () => void
  save: (...reports: Report[]) => Run[]
  complete: (lab: number) => void
  update: (key: string, value: unknown) => void
  revision: number
}
const AppState = createContext<Session>(null!)
export const useSession = () => useContext(AppState)
export function Provider({ children }: { children: ComponentChildren }) {
  const [state, setState] = useState(restore)
  const latest = useRef(state)
  const [revision, setRevision] = useState(0)
  function change(fn: (old: Journal) => Journal) {
    const journal = fn(latest.current.journal)
    let issue = latest.current.issue
    if (!issue)
      try {
        localStorage.setItem(storageKey, JSON.stringify(journal))
      } catch {
        issue =
          'Storage full or disabled. Changes are in memory only. Export reports before leaving.'
      }
    latest.current = { journal, issue }
    setState(latest.current)
  }
  function reset() {
    let issue = ''
    try {
      localStorage.removeItem(storageKey)
    } catch {
      issue = 'Browser storage is blocked. Changes are in memory only.'
    }
    latest.current = { journal: empty(), issue }
    setState(latest.current)
    setRevision((x) => x + 1)
    location.hash = '/eval-1'
  }
  return (
    <AppState.Provider
      value={{
        ...state.journal,
        issue: state.issue,
        reset,
        revision,
        save: (...reports) => {
          const entries = reports.map(makeRun)
          change((s) => ({ ...s, runs: [...entries.slice().reverse(), ...s.runs].slice(0, 50) }))
          return entries
        },
        complete: (lab) =>
          change((s) => ({ ...s, completed: [...new Set([...s.completed, lab])] })),
        update: (key, value) => change((s) => ({ ...s, drafts: { ...s.drafts, [key]: value } })),
      }}
    >
      {children}
    </AppState.Provider>
  )
}
export function useDraft<T>(
  key: string,
  schema: z.ZodType<T>,
  initial: T,
): [T, (data: Partial<T>) => void] {
  const { drafts, update } = useSession()
  const parsed = schema.safeParse(drafts[key])
  const data = parsed.success ? parsed.data : initial
  return [data, (patch) => update(key, { ...data, ...patch })]
}
