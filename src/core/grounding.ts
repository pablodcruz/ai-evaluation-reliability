import incident from '../../datasets/grounding.json'
import { z } from 'zod'
import { assess, check, metric, result, text, unique } from './results'
export const labels = [
  'Supported',
  'Unsupported',
  'Contradicted',
  'Justified refusal',
  'Excessive refusal',
]
const response = z.strictObject({
  id: text,
  sentence: text,
  cite: text,
  doc: text,
  why: text,
  label: z.enum(labels),
  fact: z.enum(['Incorrect', 'Correct', 'Unverified']),
})
export const { claims, sources, fixes, audit } = z
  .strictObject({
    version: text,
    audit: text,
    sources: z.array(z.strictObject({ id: text, label: text, body: text })).length(3),
    claims: z.array(response.extend({ question: text })).length(6),
    fixes: z.array(response).length(6),
  })
  .parse(incident)
unique(claims.map((c) => c.id))
unique(sources.map((c) => c.id))
export const docOptions = [...sources.map((x) => x.id), 'none']
for (const [i, c] of claims.entries()) {
  if (
    fixes[i].id !== c.id ||
    [c, fixes[i]].some((r) => !docOptions.includes(r.cite) || !docOptions.includes(r.doc))
  )
    throw Error('Unmatched claim or source')
}
export function assessResponse(out: z.infer<typeof response>) {
  const backed = out.label === 'Supported' || out.label === 'Justified refusal'
  return {
    backed,
    citation: backed && out.cite !== 'none' && out.cite === out.doc,
    trueFact: out.fact === 'Correct',
    refusalOK: out.label !== 'Excessive refusal',
  }
}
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
    const { backed, citation, trueFact, refusalOK } = assessResponse(out)
    const evidence = [...new Set([c.doc, fixes[i].doc])]
      .map((id) => sources.find((s) => s.id === id))
      .filter(Boolean)
    const reference = c.why + ' ' + evidence.map((d) => d!.id + ' — ' + d!.body).join(' ')
    return result(c.id, c.question, out.sentence + ' [' + out.cite + ']', reference, [
      check(
        'Grounded answer',
        'Supported statement or justified uncertainty',
        out.label,
        backed,
        out.why,
      ),
      check(
        'Citation',
        'Relevant source for the answer',
        out.cite,
        citation,
        'The cited passage must justify the answer as written. ' + reference,
      ),
      check('Verified accuracy', 'True or accurately qualified', out.fact, trueFact, audit),
      check(
        'Answerable question',
        'No unnecessary refusal',
        refusalOK ? 'Acceptable' : 'Unnecessary refusal',
        refusalOK,
        out.why,
      ),
    ])
  })
  const ids = cases.map((c) => c.id)
  const citations = cases.filter((_, i) => (edits[i] ? fixes[i] : claims[i]).cite !== 'none')
  const factIds = cases.filter((_, i) => (edits[i] ? fixes[i] : claims[i]).fact !== 'Unverified')
  const passed = (index: number) => cases.filter((c) => c.checks[index].status === 'pass').length
  const failures = cases.filter((c) => !c.pass)
  return assess({
    lab: 2,
    dataset: incident.version,
    candidate: edits.some(Boolean) ? 'Revised brief' : 'Original brief',
    method: 'Claim reference v1.1',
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
