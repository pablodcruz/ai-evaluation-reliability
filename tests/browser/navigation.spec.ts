import { test, expect, button, fits, accessible } from './helpers'

test('Learning lab returns to the last workshop activity across tools, reload and reset', async ({
  page: p,
}) => {
  const learning = p.getByRole('link', { name: 'Learning lab', exact: true })
  await p.goto('/#/eval-6?workshop=release')
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await p.reload()
  await p.getByRole('link', { name: 'Sandbox', exact: true }).click()
  await learning.click()
  await expect(p).toHaveURL(/eval-6\?workshop=release$/)
  await expect(p.getByText(/Group task · 15/)).toBeVisible()
  await p.getByRole('link', { name: 'Leave session' }).click()
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(learning).toHaveAttribute('href', '#/eval-6')
  await button(p, 'Settings').click()
  await button(p, 'Reset progress').click()
  await button(p, 'Reset all progress').click()
  await expect(p).toHaveURL(/eval-1$/)
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(learning).toHaveAttribute('href', '#/eval-1')
})

test('ticket map reveals the changed cases and preserves the learner’s place in the list', async ({
  page: p,
}) => {
  await p.goto('/')
  await button(p, 'View policy').click()
  await expect(p.getByRole('dialog')).not.toContainText('Prompt B')
  await p.keyboard.press('Escape')
  await button(p, 'I need more evidence').click()
  await button(p, 'Compare prompt text').click()
  await expect(p.getByRole('dialog')).toContainText('Prompt B')
  await expect(p.getByRole('dialog')).not.toContainText('Prompt C')
  await p.keyboard.press('Escape')
  const map = p.getByRole('group', { name: 'Ticket outcomes' })
  await expect(map.getByRole('button')).toHaveCount(15)
  await expect(map.getByRole('button', { name: /new failure/i })).toHaveCount(1)
  await expect(map.getByRole('button', { name: /fixed/i })).toHaveCount(3)
  await expect(map.getByRole('button', { name: /still passing/i })).toHaveCount(11)
  await expect(button(p, 'Try a repair')).toBeDisabled()
  await map.getByRole('button', { name: /S04/ }).click()
  await expect(p.getByRole('dialog')).toContainText('routine')
  await p.keyboard.press('Escape')
  await expect(button(p, 'Try a repair')).toBeDisabled()
  await button(p, 'List view').click()
  await expect(p.locator('.case-row')).toHaveCount(1)
  await button(p, 'Map view').click()
  const failure = map.getByRole('button', { name: /S11/ })
  await failure.focus()
  await p.keyboard.press('Enter')
  await expect(p.getByRole('dialog')).toContainText('Escalation')
  await p.keyboard.press('Escape')
  await expect(failure).toBeFocused()
  await expect(button(p, 'Try a repair')).toBeEnabled()
  for (const width of [320, 390, 768, 1024, 1366]) {
    await p.setViewportSize({ width, height: 800 })
    await fits(p)
    expect(
      await failure.evaluate((el) => Math.min(el.clientHeight, el.clientWidth)),
    ).toBeGreaterThanOrEqual(40)
  }
  await p.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  await p.setViewportSize({ width: 320, height: 740 })
  await fits(p)
  await accessible(p)
})

test('navigation stays reachable without hiding the focused stage or the last control', async ({
  page: p,
}) => {
  await p.goto('/')
  for (const width of [1280, 390]) {
    await p.setViewportSize({ width, height: 760 })
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(p.getByRole('link', { name: 'Dashboard', exact: true })).toBeInViewport()
    if (width === 1280)
      await expect(p.getByRole('link', { name: 'Prompt regression', exact: true })).toBeInViewport()
    await p.getByRole('link', { name: 'Learning lab', exact: true }).click()
    await expect(p.locator('main h1')).toBeInViewport()
  }
  await button(p, 'I need more evidence').click()
  await expect(p.locator('.steps')).toBeInViewport()
  await expect
    .poll(() =>
      p.evaluate(
        () =>
          document.querySelector('.steps')!.getBoundingClientRect().top >=
          document.querySelector('.masthead')!.getBoundingClientRect().bottom,
      ),
    )
    .toBe(true)
})
