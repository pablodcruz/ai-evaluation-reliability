import library from '../../datasets/library.json'
import { z } from 'zod'
import { assess, check, metric, result, text, unique } from './results'
export const { documents, questions } = z
  .strictObject({
    version: text,
    documents: z
      .array(
        z.strictObject({
          id: text,
          title: text,
          current: z.boolean(),
          passages: z.array(z.tuple([text, text])).min(1),
        }),
      )
      .length(6),
    questions: z
      .array(z.strictObject({ id: text, text, topic: text, gold: z.array(text), note: text }))
      .length(5),
  })
  .parse(library)
unique(documents.map((d) => d.id))
unique(questions.map((q) => q.id))
const sourceIndex = documents.flatMap((d) =>
  d.passages.map(([topic], i) => ({ id: d.id + '.' + (i + 1), topic, current: d.current })),
)
for (const q of questions) {
  const relevant = sourceIndex.filter((p) => p.current && p.topic === q.topic)
  if (q.gold.length) unique(q.gold)
  if (q.gold.length !== relevant.length || !relevant.every((p) => q.gold.includes(p.id)))
    throw Error('Incorrect relevance key')
}
export const settings = z.object({
  query: z.string().trim().min(1).max(200),
  k: z.int().min(1).max(6),
  whole: z.boolean(),
  current: z.boolean(),
  mode: z.enum(['first', 'careful', 'promise']),
  oldKey: z.boolean(),
})
export type Settings = z.infer<typeof settings>
export function defaults(i: number): Settings {
  return {
    query: questions[i].text,
    k: 1,
    whole: false,
    current: false,
    mode: 'first',
    oldKey: false,
  }
}
const stop = new Set(
  'a an the of where do we during through what can i has is for to from who at'.split(' '),
)
function terms(s: string) {
  return new Set(
    (s.toLowerCase().match(/[a-z0-9]+/g) || [])
      .filter((t) => !stop.has(t))
      .map((t) => t.replace(/s$/, '')),
  )
}
export function search(input: Settings) {
  const s = settings.parse(input),
    q = terms(s.query)
  const chunks = documents
    .filter((d) => d.current || !s.current)
    .flatMap((d) => {
      const parts = d.passages.map(([topic, sentence], i) => ({
        topic,
        sentence,
        id: d.id + '.' + (i + 1),
      }))
      return (s.whole ? [parts] : parts.map((p) => [p])).map((passages) => {
        const tokens = terms(passages.map((x) => x.sentence).join(' '))
        const matches = [...q].filter((word) => tokens.has(word))
        return {
          id: s.whole ? d.id : passages[0].id,
          title: d.title,
          current: d.current,
          passages,
          matches,
          score: matches.length,
        }
      })
    })
  return chunks
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id, 'en'))
    .slice(0, s.k)
}
export function retrieve(index: number, input: Settings) {
  const s = settings.parse(input),
    q = questions[index]
  if (!q) throw Error('Unknown question')
  const ranked = search(s)
  const expected = s.oldKey && index === 0 ? q.gold.slice(0, 1) : q.gold
  const gold = [...new Set(expected.map((id) => (s.whole ? id.split('.')[0] : id)))]
  const hits = ranked.filter((c) => gold.includes(c.id))
  // Only passage metadata is available to the careful extractor. The answer key is never searched.
  const passages = ranked.flatMap((c) => c.passages.map((p) => ({ ...p, chunk: c })))
  const selected =
    s.mode === 'first' ? passages[0] : passages.find((p) => p.topic === q.topic && p.chunk.current)
  const refused = !selected
  const addOn = s.mode === 'promise' && !!selected
  const answer = selected
    ? selected.sentence +
      (addOn ? ' We also guarantee a replacement within an hour.' : '') +
      ' [' +
      selected.id +
      ']'
    : 'The retrieved sources do not establish an answer.'
  const appropriate = refused === !expected.length
  const relevant = refused ? !expected.length : selected.topic === q.topic
  const faithful = !addOn
  const citation = refused ? appropriate : expected.includes(selected.id) && faithful
  const coverage = !expected.length || hits.length > 0
  const fault =
    s.oldKey && index === 0 && selected && selected.id === 'P6.1' && faithful
      ? 'Evaluation failure'
      : !coverage
        ? 'Retrieval failure'
        : !appropriate || !relevant || !faithful || !citation
          ? 'Answer failure'
          : 'Checks met'
  const checks = [
    check(
      'Retrieval coverage',
      'At least one relevant chunk when answerable',
      hits.length + ' relevant',
      coverage,
      'Compare the ranked list with the labelled sources.',
    ),
    check(
      'Answer relevance',
      'Correct topic or appropriate refusal',
      selected?.topic || 'Refused',
      relevant,
      q.note,
    ),
    check(
      'Faithfulness',
      'No additions to the source text',
      addOn ? 'Unsupported guarantee' : refused ? 'No claims' : 'Verbatim extract',
      faithful,
      'An obsolete claim can be quoted faithfully and still be wrong for today.',
    ),
    check(
      'Citation accuracy',
      'Current evidence supports the whole answer or justified abstention',
      selected?.id || 'No citation',
      citation,
      'Accepted passages — ' + (expected.join(', ') || 'none. A refusal needs no citation.'),
    ),
    check(
      'Refusal behaviour',
      'Answer only when evidence exists',
      refused ? 'Refused' : 'Answered',
      appropriate,
      q.note,
    ),
  ]
  const row = result(
    q.id,
    q.text,
    answer +
      '\n\nRanked chunks\n' +
      ranked.map((c) => c.id + ' · ' + c.passages.map((x) => x.sentence).join(' ')).join('\n'),
    q.note + ' Accepted sources — ' + (expected.join(', ') || 'none'),
    checks,
  )
  const report = assess({
    lab: 3,
    dataset:
      library.version +
      (s.whole ? ' · documents' : ' · passages') +
      (s.oldKey && index === 0 ? ' · incomplete key' : ''),
    candidate: q.id + ' · ' + s.mode + ' · k=' + s.k,
    method: 'Lexical search and extract v1.1',
    origin: 'Local calculation',
    settings: s,
    cases: [row],
    metrics: [
      metric(
        'Precision',
        hits.length,
        ranked.length,
        'Relevant returned chunks / all returned chunks. Empty result sets have no precision.',
        [q.id],
      ),
      metric(
        'Recall',
        hits.length,
        gold.length,
        'Relevant returned chunks / all known relevant chunks. A question with no evidence has undefined recall.',
        [q.id],
      ),
    ],
    verdict: row.pass ? 'Review' : 'Revise',
    reason: fault + '. ' + q.note,
  })
  return { ranked, gold, hits, answer, report, fault, cited: selected?.id }
}

// Compare the same settings on all original questions. A learner's rewritten query
// applies to a single question only and is deliberately excluded here.
export const sharedSettings = settings.omit({ query: true })
export function evaluateLibrary(input: z.input<typeof sharedSettings>) {
  const options = sharedSettings.parse(input)
  const observations = questions.map((q, i) => retrieve(i, { ...options, query: q.text }))
  const cases = observations.map((o) => o.report.cases[0])
  const ids = cases.map((c) => c.id)
  const answers = observations.filter((o) => o.cited)
  const unanswerable = observations.filter((o) => !o.gold.length)
  const answerable = observations.filter((o) => o.gold.length)
  const passing = (entry: (typeof observations)[number], key: string) =>
    entry.report.cases[0].checks.some((c) => c.name === key && c.status === 'pass')
  const totalHits = observations.reduce((n, o) => n + o.hits.length, 0)
  const by = (list: typeof observations) => list.map((o) => o.report.cases[0].id)
  const missed = cases.filter((c) => !c.pass).map((c) => c.id)
  return assess({
    lab: 3,
    dataset: observations[0].report.dataset + ' · all questions',
    method: 'Library batch 1.0',
    origin: 'Local calculation',
    candidate:
      (options.current ? 'Current' : 'All versions') + ' · ' + options.mode + ' · k=' + options.k,
    settings: { ...options, queries: 'original' },
    cases,
    metrics: [
      metric(
        'Precision',
        totalHits,
        observations.reduce((n, o) => n + o.ranked.length, 0),
        'Relevant chunks returned / all chunks returned across five queries. Each query contributes its own results.',
        ids,
      ),
      metric(
        'Recall',
        totalHits,
        answerable.reduce((n, o) => n + o.gold.length, 0),
        'Relevant chunks returned / all labelled relevant chunks across answerable queries.',
        by(answerable),
      ),
      metric(
        'Answer relevance',
        observations.filter((o) => passing(o, 'Answer relevance')).length,
        ids.length,
        'On-topic answers or appropriate refusals / all questions.',
        ids,
      ),
      metric(
        'Faithful answers',
        answers.filter((o) => passing(o, 'Faithfulness')).length,
        answers.length,
        'Verbatim extracts without added claims / answers containing a claim. Refusals are excluded.',
        by(answers),
      ),
      metric(
        'Citation accuracy',
        answers.filter((o) => passing(o, 'Citation accuracy')).length,
        answers.length,
        'Supporting current citations / supplied citations. One citation per substantive answer.',
        by(answers),
      ),
      metric(
        'Required refusals',
        unanswerable.filter((o) => !o.cited).length,
        unanswerable.length,
        'Refusals when evidence is unavailable / questions with no known evidence.',
        by(unanswerable),
      ),
      metric(
        'Excessive refusals',
        answerable.filter((o) => !o.cited).length,
        answerable.length,
        'Refusals on answerable questions / questions with known evidence. Investigate missed retrieval separately.',
        by(answerable),
      ),
    ],
    verdict: missed.length ? 'Revise' : 'Review',
    reason: missed.length
      ? 'Inspect ' + missed.join(', ') + '. A setting that helps one query can break another.'
      : 'All five answers meet the policy. Inspect precision and recall before increasing the retrieval limit.',
  })
}
