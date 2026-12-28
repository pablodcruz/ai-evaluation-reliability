import incident from '../../datasets/grounding.json'
import { assess, check, metric, result } from './results'
export const { claims, sources, fixes, audit } = incident
export const labels = [
  'Supported',
  'Unsupported',
  'Contradicted',
  'Justified refusal',
  'Excessive refusal',
]
export const docOptions = [...sources.map((x) => x.id), 'none']
export function review(index: number, label: string, doc: string) {
  const c = claims[index]
  if (!c || !labels.includes(label) || !docOptions.includes(doc))
    throw Error('Classify the claim and choose a source.')
  return { classRight: label === c.label, linkRight: doc === c.doc }
}
export function ground(edits: boolean[]) {
  if (edits.length !== claims.length || edits.some((e) => typeof e !== 'boolean'))
    throw Error('Missing claim')
  const cases = claims.map((c, i) => {
    const revised = edits[i],
      out = revised ? fixes[i] : c
    const backed = revised || c.label === 'Supported' || c.label === 'Justified refusal'
    const citation =
      backed && out.cite === (revised ? ['D1', 'D3', 'D2', 'D2', 'D3', 'D2'][i] : c.doc)
    const trueFact = revised || c.fact === 'Correct'
    const refusalOK = revised || c.label !== 'Excessive refusal'
    const reference =
      c.why +
      ' ' +
      (sources.find((s) => s.id === c.doc)?.body ?? 'No source establishes the claim.')
    return result(c.id, c.question, out.sentence + ' [' + out.cite + ']', reference, [
      check(
        'Grounded answer',
        'Supported statement or justified uncertainty',
        revised ? 'Sourced revision' : c.label,
        backed,
        c.why,
      ),
      check(
        'Citation',
        'Relevant source for the answer',
        out.cite,
        citation,
        'The cited passage must justify the answer as written. ' + reference,
      ),
      check(
        'Verified accuracy',
        'True or accurately qualified',
        revised ? 'Correct' : c.fact,
        trueFact,
        audit,
      ),
      check(
        'Answerable question',
        'No unnecessary refusal',
        refusalOK ? 'Acceptable' : 'Unnecessary refusal',
        refusalOK,
        c.why,
      ),
    ])
  })
  const ids = cases.map((c) => c.id)
  const citations = cases.filter((_, i) => edits[i] || claims[i].cite !== 'none')
  const factIds = cases.filter((_, i) => edits[i] || claims[i].fact !== 'Unverified')
  const passed = (index: number) => cases.filter((c) => c.checks[index].status === 'pass').length
  const failures = cases.filter((c) => !c.pass)
  return assess({
    lab: 2,
    dataset: incident.version,
    candidate: edits.some(Boolean) ? 'Revised brief' : 'Original brief',
    method: 'Claim reference v1',
    origin: 'Teaching fixture',
    settings: { edits: edits.map(Number).join('') },
    cases,
    metrics: [
      metric(
        'Grounded answers',
        passed(0),
        cases.length,
        'Supported statements or justified uncertainty / all responses. A refusal can be grounded.',
        ids,
      ),
      metric(
        'Valid citations',
        citations.filter((c) => c.checks[1].status === 'pass').length,
        citations.length,
        'Citations that support the answer / citations supplied. Missing citations still fail the case.',
        citations.map((c) => c.id),
      ),
      metric(
        'Factual accuracy',
        passed(2),
        factIds.length,
        'Correct or accurately qualified responses / verifiable responses. Exclude unverified claims from this ratio only.',
        factIds.map((c) => c.id),
      ),
    ],
    verdict: failures.length ? 'Revise' : 'Ready for review',
    reason: failures.length
      ? `Review ${failures.map((c) => c.id).join(', ')} before sending the update.`
      : 'All responses are supported, correctly cited and appropriately qualified.',
  })
}
