import { test as localFileTest } from '@playwright/test'
import { expect, test, button } from './helpers'
import { pathToFileURL } from 'node:url'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
test('an embedded offline viewer keeps navigation and runs inside the lab', async ({ page: p }) => {
  const html = await readFile('dist/AI-Evaluation-Lab.html', 'utf8')
  await p.emulateMedia({ colorScheme: 'dark' })
  await p.evaluate((content) => {
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.width = '390'
    frame.height = '780'
    frame.srcdoc = content
    document.body.append(frame)
  }, html)
  const lab = p.frameLocator('iframe')
  const link = (name: string) => lab.getByRole('link', { name, exact: true })
  await lab.getByRole('button', { name: 'I need more evidence' }).click()
  await link('Dashboard').press('Enter')
  await expect(lab.getByRole('button', { name: 'My runs (2)' })).toBeVisible()
  await link('Sandbox').click()
  await expect(lab.getByRole('button', { name: 'Run evaluation' })).toBeVisible()
  await link('Learning lab').click()
  await expect(lab.getByRole('button', { name: /S11/ })).toBeVisible()
})

test('subdirectory assets, deep links and the evidence fingerprint', async ({ page: p }) => {
  const prefix = '/teaching/reliability/'
  await p.goto(prefix + '#/eval-3')
  await expect(p.getByRole('heading', { level: 1 })).toContainText('RAG evaluation')
  await expect(p.locator('.brand img')).toHaveJSProperty('complete', true)
  const manifest = await (await p.request.get(prefix + 'evidence-manifest.json')).json()
  const catalogue = await (await p.request.get(prefix + 'catalogue.json')).json()
  expect(catalogue.labs).toHaveLength(8)
  for (const [path, digest] of Object.entries(manifest.files))
    expect(
      createHash('sha256')
        .update(await readFile(path))
        .digest('hex'),
    ).toBe(digest)
  expect(createHash('sha256').update(JSON.stringify(manifest.files)).digest('hex')).toBe(
    manifest.fingerprint,
  )
  await button(p, 'Evaluate search').click()
  await p.getByText('Inspect answer checks').click()
  const download = p.waitForEvent('download')
  await button(p, 'Export JSON').click()
  const run = JSON.parse(await readFile(await (await download).path(), 'utf8')).run
  expect(run.fingerprint).toBe(manifest.fingerprint)
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(p).toHaveURL(/teaching\/reliability\/#\/dashboard$/)
})
localFileTest(
  'single-file lab works without any network resources',
  async ({ page: p, context }) => {
    const requests: string[] = [],
      errors: string[] = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url())
    })
    if (process.env.CHROMIUM_PATH) {
      // Managed system Chromium disallows file URLs. Serve only the one HTML document.
      const local = 'http://127.0.0.1:4173/AI-Evaluation-Lab.html'
      await context.route('**/*', (route) =>
        route.request().url() === local ? route.continue() : route.abort(),
      )
      await p.goto(local)
      expect(requests.splice(0)).toEqual([local])
      await context.setOffline(true)
    } else {
      await context.setOffline(true)
      await p.goto(pathToFileURL('dist/AI-Evaluation-Lab.html').href)
    }
    await p.emulateMedia({ colorScheme: 'dark' })
    await p.evaluate(() => {
      document.body.style.background = 'black'
      document.body.style.colorScheme = 'dark'
      document.body.style.color = 'white'
    })
    await expect(p.locator('#app')).toHaveCSS('background-color', 'rgb(249, 249, 246)')
    await expect(p.locator('main h1')).toHaveCSS('color', 'rgb(27, 28, 25)')
    await button(p, /more evidence/).click()
    await expect(button(p, /S11/)).toBeVisible()
    await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(button(p, 'My runs (2)')).toBeVisible()
    await p.getByRole('link', { name: 'Sandbox', exact: true }).click()
    await button(p, 'Run evaluation').click()
    await expect(button(p, /Checks passed/)).toContainText('119 / 120')
    await button(p, 'Settings').click()
    await p.getByText('Evidence version and licences').click()
    await expect(p.getByRole('dialog')).toContainText('SIL OPEN FONT LICENSE')
    expect(requests).toEqual([])
    expect(errors).toEqual([])
  },
)
