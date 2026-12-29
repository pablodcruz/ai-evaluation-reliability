import { expect, it } from 'vitest'
import { ribs, type Form } from '../src/ui/forms'

const forms: Form[] = [
  'comparison',
  'grounding',
  'retrieval',
  'rubric',
  'judges',
  'agents',
  'feedback',
  'release',
  'dashboard',
  'sandbox',
  'workshop',
]

it('keeps every projected rib inside the header for a whole cycle', () => {
  for (const form of forms) {
    let width = 0,
      height = 0
    for (let step = 0; step < 48; step++) {
      for (const rib of ribs(form, (step * Math.PI) / 24)) {
        const { x, y, radius, angle, depth } = rib
        const a = Math.cos(angle),
          b = Math.sin(angle)
        // Include the outline in the rotated ellipse bounds.
        width = Math.max(width, Math.abs(x) + (radius + 0.5) * Math.hypot(a * depth, b))
        height = Math.max(height, Math.abs(y) + (radius + 0.5) * Math.hypot(b * depth, a))
      }
    }
    expect(width, form).toBeLessThan(140)
    expect(height, form).toBeLessThan(88)
  }
})

it('moves each form gently with no jump at the seam', () => {
  for (const form of forms) {
    const start = ribs(form, 0)
    let previous = start,
      maxStep = 0,
      displacement = 0
    for (let step = 1; step <= 72; step++) {
      const current = ribs(form, (step * Math.PI) / 36)
      for (const [i, { x, y }] of current.entries()) {
        maxStep = Math.max(maxStep, Math.hypot(x - previous[i].x, y - previous[i].y))
        displacement = Math.max(displacement, Math.hypot(x - start[i].x, y - start[i].y))
      }
      previous = current
    }
    // Quarter-second samples at the nominal 18-second period.
    expect(maxStep, form).toBeLessThan(1.25)
    expect(displacement, form).toBeGreaterThan(2)
    expect(
      previous.every(
        (rib, i) =>
          Math.hypot(
            rib.x - start[i].x,
            rib.y - start[i].y,
            rib.radius - start[i].radius,
            rib.depth - start[i].depth,
            Math.sin(rib.angle - start[i].angle),
          ) < 1e-6,
      ),
      form,
    ).toBe(true)
  }
})
