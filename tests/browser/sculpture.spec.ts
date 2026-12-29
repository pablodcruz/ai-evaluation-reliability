import type { Page } from '@playwright/test'
import { accessible, button, expect, fits, test } from './helpers'

// Sample the rendered pixels. A running clock or a changed class alone proves no movement.
function picture(page: Page) {
  return page.locator('.sculpture canvas').evaluate((node: HTMLCanvasElement) => {
    const pixels = node.getContext('2d')!.getImageData(0, 0, node.width, node.height).data
    let hash = 0
    for (let i = 0; i < pixels.length; i += 13) hash = (Math.imul(hash, 31) + pixels[i]) | 0
    return hash
  })
}

async function still(page: Page) {
  const pose = await picture(page)
  // Give the browser several chances to draw, including high-refresh-rate screens.
  await page.evaluate(async () => {
    for (let i = 0; i < 24; i++) await new Promise(requestAnimationFrame)
  })
  expect(await picture(page)).toBe(pose)
}

async function moving(page: Page) {
  const pose = await picture(page)
  await expect.poll(() => picture(page)).not.toBe(pose)
}

test('the lesson still works when a viewer disables canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('/')
  await button(page, 'I need more evidence').click()
  await expect(button(page, /S11/)).toBeVisible()
  await expect(page.locator('.sculpture')).toHaveCount(0)
})

test('every destination has its own still illustration with reduced motion', async ({ page }) => {
  const lessons = [
    'comparison',
    'grounding',
    'retrieval',
    'rubric',
    'judges',
    'agents',
    'feedback',
    'release',
  ]
  const destinations = {
    ...Object.fromEntries(lessons.map((form, i) => ['eval-' + (i + 1), form])),
    dashboard: 'dashboard',
    sandbox: 'sandbox',
    workshops: 'workshop',
  }
  const pictures = new Set<number>()
  for (const [route, name] of Object.entries(destinations)) {
    await page.goto('/#/' + route)
    await expect(page.locator('.sculpture')).toHaveAttribute('data-form', name)
    await expect(page.locator('.sculpture button')).toHaveCount(0)
    const hash = await picture(page)
    expect(hash).not.toBe(0)
    expect(pictures.has(hash)).toBe(false)
    pictures.add(hash)
  }
  await still(page)
  await button(page, 'Settings').click()
  await expect(page.getByRole('dialog')).toContainText('reduced motion')
})

test('the keyboard and settings control one local preference without losing a decision', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await moving(page)
  await accessible(page)
  const choice = button(page, /Send to routine/)
  await choice.click()
  const pause = button(page, 'Pause header animations')
  const resume = button(page, 'Resume header animations')
  await pause.press('Space')
  await expect(resume).toBeFocused()
  await still(page)
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(resume).toBeVisible()
  await page.reload()
  await still(page)
  await expect(button(page, 'My runs (0)')).toBeVisible()
  await button(page, 'Settings').click()
  const setting = page.getByRole('checkbox', { name: 'Animate header illustrations' })
  await expect(setting).not.toBeChecked()
  await setting.check()
  await page.keyboard.press('Escape')
  await expect(pause).toBeVisible()
  await moving(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(pause).toHaveCount(0)
  await still(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await moving(page)
})

test.describe('small touch screens', () => {
  test.use({ hasTouch: true, reducedMotion: 'no-preference' })
  test('the illustration can be paused and does not displace the report action', async ({
    page,
  }) => {
    await page.goto('/#/dashboard')
    const pause = button(page, 'Pause header animations')
    for (const width of [320, 360, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 750 })
      await fits(page)
      const art = await pause.boundingBox()
      const title = await page.locator('main h1').boundingBox()
      const file = await page.locator('.board-title .file').boundingBox()
      expect(art!.width).toBeGreaterThanOrEqual(44)
      expect(art!.height).toBeGreaterThanOrEqual(44)
      expect(title!.x + title!.width).toBeLessThan(art!.x)
      expect(art!.x + art!.width).toBeLessThan(file!.x)
      expect(file!.y).toBeLessThan(title!.y + title!.height)
    }
    await pause.tap()
    await still(page)
    await page.getByRole('link', { name: 'Sandbox', exact: true }).tap()
    await button(page, 'Resume header animations').tap()
    await moving(page)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(page.locator('.sculpture')).not.toBeInViewport()
    await still(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await moving(page)
  })
})
