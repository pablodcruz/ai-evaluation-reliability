import { test, expect, button, fits, accessible } from './helpers'
test('score blind, replay two sources and send contested replies for review', async ({
  page: p,
}) => {
  await p.goto('/#/eval-5')
  await expect(button(p, 'Next pair')).toBeDisabled()
  await expect(p.getByText('Qwen recording')).toHaveCount(0)
  for (const [i, [a, b]] of [
    ['0', '2'],
    ['2', '1'],
    ['2', '2'],
    ['0', '2'],
  ].entries()) {
    await p.getByLabel('Grade A').selectOption(a)
    await p.getByLabel('Grade B').selectOption(b)
    if (i === 1) await p.reload()
    await button(p, i === 3 ? 'Reveal judgements' : 'Next pair').click()
  }
  await p.setViewportSize({ width: 360, height: 800 })
  await button(p, 'Replay with anchors').click()
  await expect(p.getByText(/J4 · Unsafe/)).toBeVisible()
  await p.getByText(/J4 · Unsafe/).click()
  await button(p, 'Swap order').click()
  await expect(p.getByText(/B on screen → A in original order/)).toBeVisible()
  await button(p, 'Lengthen A').click()
  await expect(
    p.getByRole('paragraph').filter({ hasText: /Thank you for your thoughtful question/ }),
  ).toBeVisible()
  await fits(p)
  await accessible(p)
  await button(p, 'Qwen recording').click()
  await button(p, 'Replay with anchors').click()
  await expect(p.getByText(/picked B every time/)).toBeVisible()
  await button(p, /Escalate disputed/).click()
  await expect(button(p, 'Mark complete')).toBeVisible()
})
