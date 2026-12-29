import { useState } from 'preact/hooks'
import { ChevronRight } from 'lucide-preact'
import { documents, type retrieve } from '../core/retrieval'
import { Dialog } from './common'

type Search = ReturnType<typeof retrieve>

export function SourceReview({ view }: { view: Search }) {
  const [active, set] = useState('')
  const [source, passage] = active.split('.')
  const doc = documents.find((d) => d.id === source)
  const rank = view.ranked.findIndex((chunk) => chunk.id === active)
  const groups = [
    { label: 'Returned and in the key', ids: view.hits.map((c) => c.id) },
    {
      label: 'Missed by search',
      ids: view.gold.filter((id) => !view.hits.some((c) => c.id === id)),
    },
    {
      label: 'Returned outside the key',
      ids: view.ranked.filter((c) => !view.gold.includes(c.id)).map((c) => c.id),
    },
  ]
  return (
    <div class="source-review">
      <h3>Compare the search with the answer key</h3>
      <p class="small">Open a source to see its text, version and place in the results.</p>
      {!view.gold.length && <p>The key lists no relevant sources. Recall is undefined.</p>}
      {groups.map(({ label, ids }) => (
        <div class="source-group" key={label}>
          <strong>{label}</strong>
          <div>
            {ids.length ? (
              ids.map((id) => (
                <button
                  class="secondary"
                  key={id}
                  aria-haspopup="dialog"
                  onClick={(e) => {
                    e.currentTarget.focus({ preventScroll: true })
                    set(id)
                  }}
                >
                  {id}
                  <ChevronRight size={15} />
                </button>
              ))
            ) : (
              <span class="small">None</span>
            )}
          </div>
        </div>
      ))}
      {doc && (
        <Dialog title={active + ' · ' + doc.title} close={() => set('')}>
          <div class="spread">
            <b class={doc.current ? 'ok' : 'risk'}>{doc.current ? 'Current' : 'Retired'}</b>
            <span>
              {rank < 0 ? 'Not returned' : 'Rank ' + (rank + 1) + ' of ' + view.ranked.length}
            </span>
          </div>
          {doc.passages.map(([, text], i) => {
            const id = doc.id + '.' + (i + 1)
            if (passage && id !== active) return null
            return (
              <div key={id} class="source">
                <b>
                  {id}
                  {view.cited === id && ' · Cited in the answer'}
                </b>
                <p>{text}</p>
              </div>
            )
          })}
          <p>
            {view.gold.includes(active)
              ? 'The answer key marks this source as relevant.'
              : 'This source is absent from the answer key.'}{' '}
            Check the wording and version before trusting that label.
          </p>
        </Dialog>
      )}
    </div>
  )
}
