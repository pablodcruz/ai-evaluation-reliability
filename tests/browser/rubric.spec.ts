import { test, expect, button, fits } from './helpers'
test('spot an unsafe acceptance, change the veto, then freeze for transfer', async ({
  page: p,
}) => {
  await p.goto('/#/eval-4')
  await button(p, 'Apply rubric').click()
  await expect(p.getByText(/R3 · Mismatch/)).toBeVisible()
  await expect(button(p, 'Freeze and test')).toBeDisabled()
  await p.getByLabel('Reject permission failures').check()
  await button(p, 'Apply rubric').click()
  await expect(p.getByText(/R3 · Match/)).toBeVisible()
  await button(p, 'Freeze and test').click()
  await expect(p.getByText('H1 · Match')).toBeVisible()
  await button(p, 'Make a new version').click()
  await p.setViewportSize({ width: 320, height: 740 })
  await fits(p)
  await button(p, 'Easy sample').click()
  await expect(p.getByText(/Missing categories/)).toBeVisible()
})
