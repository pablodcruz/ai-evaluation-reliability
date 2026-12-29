import { useState } from 'preact/hooks'
import { AlertTriangle, ArrowUpRight, Check, CircleX, LayoutGrid, List } from 'lucide-preact'
import { compare, type Report, type Result } from '../core/results'
import { Dialog } from './common'
import { CaseDetail, Evidence } from './evidence'
import './tickets.css'

const outcomes = {
  stable: { icon: Check, label: 'Still passing' },
  fixed: { icon: ArrowUpRight, label: 'Fixed' },
  lost: { icon: AlertTriangle, label: 'New failure' },
  stuck: { icon: CircleX, label: 'Still failing' },
} as const

export function TicketMap({
  before,
  after,
  onInspect,
}: {
  before: Report
  after: Report
  onInspect: (id: string) => void
}) {
  const [list, showList] = useState(false)
  const [ticket, open] = useState<Result | null>(null)
  const changes = compare(before, after)
  const groups = (Object.keys(outcomes) as (keyof typeof outcomes)[])
    .map((key) => ({ key, ...outcomes[key], ids: changes[key] }))
    .filter((group) => group.ids.length > 0)
  return (
    <div class="ticket-map">
      <div class="spread">
        <h3>Inspect a ticket</h3>
        <div class="switch" role="group" aria-label="Display tickets">
          <button aria-pressed={!list} onClick={() => showList(false)} aria-label="Map view">
            <LayoutGrid size={16} />
            Map
          </button>
          <button aria-pressed={list} onClick={() => showList(true)} aria-label="List view">
            <List size={16} />
            List
          </button>
        </div>
      </div>
      {list ? (
        <Evidence
          compact
          report={after}
          prior={before}
          initial="New failures"
          onInspect={onInspect}
        />
      ) : (
        <>
          <div class="ticket-grid" role="group" aria-label="Ticket outcomes">
            {after.cases.map((item) => {
              const { icon: Icon, key, label } = groups.find((g) => g.ids.includes(item.id))!
              return (
                <button
                  key={item.id}
                  class={key}
                  aria-haspopup="dialog"
                  aria-label={item.id + ' · ' + label + (item.critical ? ' · Critical' : '')}
                  title={label + ' · ' + item.input}
                  onClick={() => {
                    open(item)
                    onInspect(item.id)
                  }}
                >
                  <Icon size={17} />
                  {item.id}
                </button>
              )
            })}
          </div>
          <div class="ticket-key">
            {groups.map(({ key, icon: Icon, label, ids }) => (
              <span key={key} class={key}>
                <Icon size={16} />
                {ids.length} {label.toLowerCase()}
                {key === 'lost' && ids.length !== 1 && 's'}
              </span>
            ))}
          </div>
        </>
      )}
      {ticket && (
        <Dialog title={ticket.id + ' · Prompt ' + after.candidate} close={() => open(null)}>
          <CaseDetail item={ticket} prior={before.cases.find((c) => c.id === ticket.id)} />
        </Dialog>
      )}
    </div>
  )
}
