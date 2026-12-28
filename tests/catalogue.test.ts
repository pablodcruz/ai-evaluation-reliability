import { expect, it } from 'vitest'
import { agenda, labs, workshops, labLink, routeInfo } from '../src/content'
it('versioned catalogue and timed routes are internally consistent', () => {
  expect(labs.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(new Set(workshops.map((w) => w.id)).size).toBe(3)
  for (const record of labs) expect(routeInfo(record.route).n).toBe(record.id)
  for (const w of workshops) {
    expect(w.time).toBe(w.steps.reduce((m, s) => m + s.minutes, w.debrief))
    for (const [i, step] of w.steps.entries()) {
      const link = labLink(step.lab, w)
      expect(agenda(w)).toContain(link)
      expect(routeInfo(link)).toMatchObject({
        workshop: w,
        n: step.lab,
        at: i,
        previous: w.steps[i - 1]?.lab,
        next: w.steps[i + 1]?.lab,
      })
    }
  }
})
it('accepts known presets only and never imports text or return links from a route', () => {
  for (const hash of [
    '#/eval-2?workshop=release',
    '#/eval-1?workshop=unknown',
    '#/eval-2?workshop=../x',
  ])
    expect(routeInfo(hash).workshop).toBeUndefined()
  expect(routeInfo('#/unknown').n).toBe(0)
  expect(routeInfo('').n).toBe(1)
  expect(labLink(8, workshops[0])).toBe('#/eval-8')
})
