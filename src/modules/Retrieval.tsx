import { useState } from 'preact/hooks'
import { z } from 'zod'
import { ChevronDown, Search, SlidersHorizontal } from 'lucide-preact'
import {
  defaults,
  questions,
  settings,
  documents,
  retrieve,
  evaluateLibrary,
  sharedSettings,
  type Settings,
} from '../core/retrieval'
import { useDraft, useSession } from '../platform/session'
import { focusSection, Next, Notice, Select, Tech, Reflection } from '../ui/common'
import { Evidence } from '../ui/evidence'
import { percent } from '../core/results'
import { SourceReview } from '../ui/Sources'
import './practice.css'

// Keep the question itself above the controls and use short labels in narrow native menus.
const topics: Record<string, string> = {
  Q1: 'Urgent freight',
  Q2: 'Cost approval',
  Q3: 'Label size',
  Q4: 'Repair time',
  Q5: 'Freight refund',
}

const schema = z.object({
  q: z.int().min(0).max(4),
  config: settings,
  last: settings.nullable(),
  previous: settings.nullable(),
  different: z.boolean(),
  guess: z.string(),
  suite: sharedSettings.nullable().default(null),
})
export function Retrieval() {
  const [s, set] = useDraft('retrieval', schema, {
    q: 0,
    suite: null,
    config: defaults(0),
    last: null,
    previous: null,
    different: false,
    guess: '',
  })
  const { save } = useSession()
  const [draft, setDraft] = useState(s.config.query)
  const question = questions[s.q]
  const config = { ...s.config, query: draft.trim() || question.text }
  const last = s.last ? retrieve(s.q, s.last) : null
  const view = retrieve(s.q, config)
  const batch = s.suite ? evaluateLibrary(s.suite) : null
  const policy = sharedSettings.parse(config)
  const newPolicy = JSON.stringify(policy) !== JSON.stringify(s.suite)
  const prev = s.previous ? retrieve(s.q, s.previous) : null
  const changed =
    !draft.trim() || (s.last && JSON.stringify(s.last) !== JSON.stringify(settings.parse(config)))
  const change = (v: Partial<Settings>) => set({ config: { ...config, ...v }, guess: '' })
  function run() {
    save(view.report)
    set({
      config,
      previous: s.last,
      last: config,
      different: s.different || Boolean(changed),
      guess: '',
    })
    focusSection(() => document.getElementById('diagnosis'))
  }
  return (
    <div class="stack">
      <section class="panel stack search-panel" id="search-panel" tabIndex={-1}>
        <div class="spread">
          <div class="eyebrow">Retrieval-augmented generation</div>
          <small>Six documents · Offline search</small>
        </div>
        <h2>{question.text}</h2>
        <div class="search-layout">
          <div class="stack search-inputs">
            <Select
              label="Evaluation question"
              value={String(s.q)}
              options={questions.map((q, i) => [
                String(i),
                q.id + ' · ' + (topics[q.id] ?? q.text),
              ])}
              onValue={(v) => {
                const q = Number(v)
                set({
                  q,
                  config: defaults(q),
                  last: null,
                  previous: null,
                  different: false,
                  guess: '',
                })
                setDraft(questions[q].text)
              }}
            />
            <label class="field">
              Search query{' '}
              <span class="small">Rephrase the search. The original question stays fixed.</span>
              <textarea
                rows={2}
                maxLength={200}
                value={draft}
                onInput={(e) => {
                  setDraft(e.currentTarget.value)
                  set({ guess: '' })
                }}
              />
            </label>
            <button
              class="link search-jump"
              onClick={() => focusSection(() => document.getElementById('search-preview'))}
            >
              Go to search preview
            </button>
            <div class="search-selects">
              <Select
                label="Chunking"
                value={config.whole ? 'whole' : 'passage'}
                options={[
                  ['passage', 'One passage'],
                  ['whole', 'Whole document'],
                ]}
                onValue={(v) => change({ whole: v === 'whole' })}
              />
              <Select
                label="Top results (k)"
                value={String(config.k)}
                options={['1', '2', '3', '4', '5', '6']}
                onValue={(v) => change({ k: Number(v) })}
              />
              <Select
                label="Versions"
                value={config.current ? 'current' : 'all'}
                options={[
                  ['all', 'All versions'],
                  ['current', 'Current only'],
                ]}
                onValue={(v) => change({ current: v === 'current' })}
              />
            </div>
            <Select
              label="Answer rule"
              value={config.mode}
              options={[
                ['first', 'Quote the first result'],
                ['careful', 'Require a current topic match'],
                ['promise', 'Add an unsupported guarantee'],
              ]}
              onValue={(v) => change({ mode: v as Settings['mode'] })}
            />
            {s.q === 0 && (
              <label class="key-test">
                <input
                  type="checkbox"
                  checked={config.oldKey}
                  onChange={(e) => change({ oldKey: e.currentTarget.checked })}
                />{' '}
                Test an incomplete answer key that omits the north hub guide
              </label>
            )}
          </div>
          <section
            class="stack search-preview"
            id="search-preview"
            tabIndex={-1}
            aria-label="Search preview"
          >
            <div class="spread">
              <strong class="inline">
                <SlidersHorizontal />
                Search preview
              </strong>
              <span class="mono" aria-live="polite">
                {draft.trim() ? view.ranked.length : 0} returned
              </span>
            </div>
            <button
              class="link search-jump"
              onClick={() => focusSection(() => document.getElementById('search-panel'))}
            >
              Back to search settings
            </button>
            {!draft.trim() ? (
              <div class="stack">
                <Notice>Enter search words to preview the results.</Notice>
                <button class="secondary" onClick={() => setDraft(question.text)}>
                  Use the original question
                </button>
              </div>
            ) : (
              <>
                {view.ranked.map((r, i) => (
                  <details class="ranked-source" key={r.id} open={i === 0}>
                    <summary>
                      <span>
                        {i + 1}. {r.id} · {r.title}
                        <span class={r.current ? 'ok' : 'risk'}>
                          {' '}
                          · {r.current ? 'Current' : 'Retired'}
                        </span>
                      </span>
                      <ChevronDown />
                    </summary>
                    {r.passages.map((p) => (
                      <p key={p.id}>{p.sentence}</p>
                    ))}
                    <small>
                      Matched terms ({r.score}) · {r.matches.join(', ')}
                    </small>
                  </details>
                ))}
                {!view.ranked.length && <Notice>No matching terms. Try a shorter query.</Notice>}
                <div class="well">
                  <div class="small-label">Local rule output</div>
                  <p class="lead">{view.answer}</p>
                </div>
                <Next onClick={run} disabled={!draft.trim() || (!!last && !changed)}>
                  {last ? 'Evaluate changes' : 'Evaluate search'}
                </Next>
                {last &&
                  (changed ? (
                    <small>
                      The settings changed. Run the evaluation to save the current preview.
                    </small>
                  ) : (
                    <button
                      class="link self"
                      onClick={() => focusSection(() => document.getElementById('diagnosis'))}
                    >
                      View last evaluation
                    </button>
                  ))}
              </>
            )}
          </section>
        </div>
      </section>
      {last && !changed && (
        <section id="diagnosis" class="panel stack" tabIndex={-1}>
          <div class="spread">
            <div class="eyebrow">Last evaluation</div>
            <button
              class="link"
              onClick={() => focusSection(() => document.getElementById('search-panel'))}
            >
              Adjust search
            </button>
          </div>
          <h2>Where does the evidence break down?</h2>
          {prev && (
            <div class="source">
              <b>Previous search · {prev.fault}</b>
              <p>
                Precision {percent(prev.hits.length, prev.ranked.length)} · Recall{' '}
                {percent(prev.hits.length, prev.gold.length)}
              </p>
              <small>{prev.answer}</small>
              {s.previous?.whole !== config.whole && (
                <p>Chunk size changed. The unit of relevance changed too.</p>
              )}
              {s.previous?.oldKey !== config.oldKey && (
                <p>Answer keys differ. This change tests the evaluator.</p>
              )}
            </div>
          )}
          <div class="well">
            <div class="small-label">Answer under review</div>
            <p>{last.answer}</p>
          </div>
          <div class="cols">
            <div class="source">
              <b>Precision · {percent(view.hits.length, view.ranked.length)}</b>
              <p>
                {view.hits.length} relevant / {view.ranked.length} returned
              </p>
            </div>
            <div class="source">
              <b>Recall · {percent(view.hits.length, view.gold.length)}</b>
              <p>
                {view.hits.length} returned / {view.gold.length} relevant
              </p>
            </div>
          </div>
          <SourceReview view={last} />
          <h3>Which diagnosis fits these results?</h3>
          <div class="actions">
            {['Retrieval failure', 'Answer failure', 'Evaluation failure', 'Checks met'].map(
              (label) => (
                <button
                  class="secondary"
                  key={label}
                  aria-pressed={s.guess === label}
                  onClick={() => set({ guess: label })}
                >
                  {label}
                </button>
              ),
            )}
          </div>
          {s.guess && (
            <Notice tone={s.guess === view.fault ? 'good' : 'info'}>
              <b>
                {s.guess === view.fault ? 'Correct. ' : 'Look again. '}
                {view.fault}.
              </b>{' '}
              {question.note}{' '}
              {view.fault === 'Retrieval failure'
                ? 'Search missed the evidence. Increase k or exclude retired versions.'
                : view.fault === 'Evaluation failure'
                  ? 'The answer matches valid evidence omitted by the test. Restore the complete reference key.'
                  : view.fault === 'Answer failure'
                    ? 'Check how the answer used the retrieved text. Try the current topic rule.'
                    : 'Inspect the individual checks before relying on this result.'}
            </Notice>
          )}
          {!s.different && (
            <p>
              Change one setting above and run again. Aim for more coverage without adding
              irrelevant chunks.
            </p>
          )}
          <details>
            <summary>
              Inspect answer checks <ChevronDown />
            </summary>
            <Evidence report={last.report} />
          </details>
        </section>
      )}
      {s.guess === view.fault && s.different && !changed && (
        <Reflection lab={3} prompt="What changed when you retrieved more text?">
          Increasing k can recover evidence and lower precision at the same time. Check both rates,
          then check whether the answer cites current evidence. Never reward a confident guarantee
          the library cannot support.
        </Reflection>
      )}
      {s.last && (
        <section class="panel stack">
          <div class="eyebrow">Transfer the settings</div>
          <h2>Does this work on the other questions?</h2>
          <p>
            Apply the current chunk size, result limit, document filter, answer rule and key to all
            five original queries. Your hand-written search stays with the single example.
          </p>
          <div class="actions">
            <Next
              disabled={!newPolicy}
              onClick={() => {
                save(evaluateLibrary(policy))
                set({ suite: policy })
                focusSection(() => document.getElementById('batch'))
              }}
            >
              Evaluate five questions
            </Next>
            {batch && !newPolicy && (
              <small>Change a setting above to repeat this comparison.</small>
            )}
          </div>
          {batch && (
            <div class="stack" tabIndex={-1} id="batch">
              {newPolicy && (
                <Notice>
                  The saved suite uses your previous settings. Evaluate the changes to refresh it.
                </Notice>
              )}
              <Evidence report={batch} key={JSON.stringify(s.suite)} categories />
            </div>
          )}
        </section>
      )}
      <details class="tech">
        <summary>
          <Search />
          Browse all six sources
          <ChevronDown />
        </summary>
        <div class="stack">
          {documents.map((d) => (
            <div key={d.id}>
              <b>
                {d.id} · {d.title} · {d.current ? 'Current' : 'Retired'}
              </b>
              {d.passages.map((p, i) => (
                <p key={p[0]}>
                  {d.id}.{i + 1} — {p[1]}
                </p>
              ))}
            </div>
          ))}
        </div>
      </details>
      <Tech path="src/core/retrieval.ts" title="Ranking and answer rules">
        This is lexical retrieval with an extractive answer, without embeddings or a model call.
        Rank by distinct shared terms after lowercasing, simple plural stripping and stop-word
        removal. Break ties by chunk ID. Each question supplies a topic tag. The careful rule
        selects the first current passage tagged for that topic. The test for citation support uses
        a separate passage key. To test an evaluation failure, try Q1 with “accepts freight depots”,
        current versions, the careful rule and the incomplete key. Zero denominators are undefined.
      </Tech>
    </div>
  )
}
