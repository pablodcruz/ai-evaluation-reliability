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

test('weight shares respond to the denominator and a zero total cannot be scored', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 680 })
  await p.goto('/#/eval-4')
  await button(p, 'Go to weights').click()
  await expect(p.locator('#rubric-rules')).toBeFocused()
  const permission = p.getByRole('slider', { name: 'Permission weight' })
  await expect(permission).toHaveAttribute('aria-valuetext', '5 points, 5% of the score')
  await p.getByRole('slider', { name: 'Clarity weight' }).press('Home')
  await expect(permission).toHaveAttribute('aria-valuetext', '5 points, 10% of the score')
  await expect(p.getByText('Available points · 50')).toBeVisible()
  await fits(p)
  for (const slider of await p.getByRole('slider', { name: /weight$/ }).all())
    await slider.press('Home')
  await expect(button(p, 'Apply rubric')).toBeDisabled()
  await expect(p.locator('.weight-shares')).toHaveCount(0)
  await button(p, 'Restore initial weights').click()
  await button(p, 'Apply rubric').click()
  await expect(p.locator('#rubric-results')).toBeFocused()
  await button(p, 'Adjust weights').click()
  await expect(p.locator('#rubric-rules')).toBeFocused()
})
