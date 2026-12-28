import { useState } from 'preact/hooks'
import { ChevronDown } from 'lucide-preact'
import terms from '../../content/glossary.json'

export function Glossary() {
  const [query, setQuery] = useState('')
  const match = query.trim().toLowerCase()
  const items = Object.entries(terms).filter(([term, definition]) =>
    (term + ' ' + definition).toLowerCase().includes(match),
  )
  return (
    <details class="glossary">
      <summary>
        Evaluation glossary <ChevronDown />
      </summary>
      <div class="stack">
        <label class="field">
          Find a term
          <input
            type="search"
            value={query}
            placeholder="Try recall or p95"
            maxLength={80}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
        <small role="status">
          {items.length
            ? items.length + (items.length === 1 ? ' term' : ' terms')
            : 'No matching terms. Try a shorter phrase.'}
        </small>
        <dl>
          {items.map(([term, definition]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  )
}
