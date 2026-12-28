import { test, button, expect, fits } from './helpers'
test('review claims including both types of refusal and repair citations', async ({ page: p }) => {
  await p.goto('/#/eval-2')
  const answers = [
    ['D1', 'Supported'],
    ['D3', 'Contradicted'],
    ['No passage', 'Unsupported'],
    ['D2', 'Supported'],
    ['D3', 'Justified refusal'],
    ['D2', 'Excessive refusal'],
  ]
  for (const [i, [doc, label]] of answers.entries()) {
    await button(p, new RegExp('^' + doc)).click()
    await button(p, label).click()
    await button(p, 'Check claim').click()
    await expect(p.getByText(/Matched\./)).toBeVisible()
    await button(p, i === 5 ? 'Review the incident' : 'Next claim').click()
  }
  await p.setViewportSize({ width: 320, height: 760 })
  await fits(p)
  for (const pick of await p.locator('.group .pick:nth-child(2)').all()) await pick.click()
  await button(p, 'Evaluate revised brief').click()
  await expect(p.getByText('Ready for review.', { exact: true })).toBeVisible()
  await fits(p)
})
