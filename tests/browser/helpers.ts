import { test as base, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
export const test = base.extend({
  page: async ({ page }, usePage) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.context().route('**/*', async (route) => {
      const request = route.request()
      if (!request.url().startsWith('http://127.0.0.1:4173/') || request.method() !== 'GET') {
        errors.push(request.method() + ' ' + request.url())
        await route.abort()
      } else await route.continue()
    })
    await usePage(page)
    expect(errors).toEqual([])
  },
})
export { expect }
export const button = (p: Page, name: string | RegExp) =>
  p.getByRole('button', { name, exact: typeof name === 'string' })
export async function fits(p: Page) {
  await p.evaluate(() => document.fonts.ready)
  expect(
    await p.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1)
}
export async function accessible(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([])
}
