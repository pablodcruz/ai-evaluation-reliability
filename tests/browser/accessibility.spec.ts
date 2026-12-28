import { test, expect, button, accessible, fits } from './helpers'
const routes = [
  'eval-1',
  'eval-2',
  'eval-3',
  'eval-4',
  'eval-5',
  'eval-6',
  'eval-7',
  'eval-8',
  'dashboard',
  'sandbox',
  'workshops',
]
for (const route of routes) {
  test('entry view, text zoom and reflow · ' + route, async ({ page: p }) => {
    await p.goto('/#/' + route)
    await expect(p.locator('main h1')).toHaveCount(1)
    await expect(p.getByText(/could not be evaluated/)).toHaveCount(0)
    await accessible(p)
    await p.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    for (const width of [320, 768, 1366]) {
      await p.setViewportSize({ width, height: 850 })
      await fits(p)
      expect(
        await p.evaluate(() =>
          Array.from(document.querySelectorAll('main button,header a'))
            .filter((b) => b.clientWidth > 0 && b.scrollWidth > b.clientWidth + 3)
            .map((b) => b.textContent),
        ),
      ).toEqual([])
    }
  })
}
test('a dark host cannot obscure the lab, dashboard or case inspector', async ({ page: p }) => {
  await p.emulateMedia({ colorScheme: 'dark' })
  await p.goto('/')
  // A file viewer can style the surrounding document independently of the OS preference.
  await p.addStyleTag({
    content: 'html, body { background: black !important; color-scheme: dark !important }',
  })
  await expect(p.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(p.locator('#app')).toHaveCSS('background-color', 'rgb(249, 249, 246)')
  await expect(p.locator('main h1')).toContainText('Prompt regression')
  await accessible(p)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(p.locator('main h1')).toContainText('Dashboard')
  await accessible(p)
  await button(p, 'Escalation · 1/15').click()
  await button(p, /S11/).click()
  const dialog = p.getByRole('dialog')
  await expect(dialog).toContainText('Escalation')
  await expect(dialog).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await accessible(p)
  await fits(p)
})
test('skip link, module chooser, focus return and local reset', async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 })
  await p.goto('/')
  await p.keyboard.press('Tab')
  const skip = p.getByRole('link', { name: 'Skip to activity' })
  await expect(skip).toBeFocused()
  await p.keyboard.press('Enter')
  await expect(p.locator('main')).toBeFocused()
  const menu = button(p, /01 · Prompt regression/)
  await menu.focus()
  await p.keyboard.press('Enter')
  const dialog = p.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await accessible(p)
  await p.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await dialog.getByRole('link', { name: 'Grounding' }).click()
  await expect(p.locator('main')).toBeFocused()
  await p.evaluate(() => localStorage.setItem('unrelated', 'kept'))
  await button(p, 'Settings').click()
  await button(p, 'Reset progress').click()
  await button(p, 'Cancel').click()
  await expect(p).toHaveURL(/eval-2$/)
  await button(p, 'Settings').click()
  await button(p, 'Reset progress').click()
  await button(p, 'Reset all progress').click()
  await expect(p).toHaveURL(/eval-1$/)
  expect(await p.evaluate(() => localStorage.getItem('unrelated'))).toBe('kept')
})
test('corrupt storage stays intact until an explicit reset', async ({ page: p }) => {
  await p.goto('/')
  await p.evaluate(() => localStorage.setItem('training-partner:reliability:v1', 'bad data'))
  await p.reload()
  await expect(p.getByText(/Saved data is unavailable/)).toBeVisible()
  await button(p, /more evidence/).click()
  expect(await p.evaluate(() => localStorage.getItem('training-partner:reliability:v1'))).toBe(
    'bad data',
  )
  await button(p, 'Settings').click()
  await button(p, 'Reset progress').click()
  await button(p, 'Reset all progress').click()
  await expect(p.getByText(/Saved data is unavailable/)).toHaveCount(0)
})
