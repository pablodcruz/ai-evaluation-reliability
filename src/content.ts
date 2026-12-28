import catalogue from '../content/catalogue.json'
export const { labs, workshops } = catalogue
export type Workshop = (typeof workshops)[number]
export function labLink(n: number, workshop?: Workshop) {
  const lab = labs[n - 1]
  if (!lab) throw Error('Unknown exercise')
  return lab.route + (workshop?.steps.some((t) => t.lab === n) ? '?workshop=' + workshop.id : '')
}
export function routeInfo(hash: string) {
  const [raw, search] = hash.replace(/^#\/?/, '').split('?')
  const route = raw || 'eval-1'
  const params = new URLSearchParams(search)
  const plan = workshops.find((w) => w.id === params.get('workshop'))
  const n = labs.find((l) => l.route === '#/' + route)?.id || 0
  const workshop =
    plan && (route === 'workshops' || plan.steps.some((s) => s.lab === n)) ? plan : undefined
  const sequence = workshop ? workshop.steps.map((s) => s.lab) : labs.map((l) => l.id)
  const at = sequence.indexOf(n)
  return { route, n, workshop, at, previous: sequence[at - 1], next: sequence[at + 1] }
}
export function agenda(plan: Workshop) {
  return [
    catalogue.brand + ' | ' + catalogue.title,
    plan.name + ' · ' + plan.time + ' minutes',
    plan.purpose,
    'Rotate three roles. The service owner names the risk, the reviewer checks the evidence and the engineer proposes a new test.',
    ...plan.steps.map((s) =>
      [labs[s.lab - 1].name + ' · ' + s.minutes + ' minutes', s.task, labLink(s.lab, plan)].join(
        '\n',
      ),
    ),
    'Debrief · ' + plan.debrief + ' minutes\n' + plan.question,
    'Ask for a denominator, a specific case, a consequence and a next test. Review the explanation separately from the numeric result.',
  ].join('\n\n')
}
