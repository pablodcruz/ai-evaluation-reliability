import { test, expect, button, fits, accessible } from './helpers'
import { readFile } from 'node:fs/promises'
test('edit a prompt without changing scores, export JSONL, reject invalid rows and import a subset', async ({
  page: p,
}) => {
  await p.goto('/')
  await p.getByRole('link', { name: 'Sandbox', exact: true }).click()
  await p.getByText('Draft a prompt for a future run').click()
  await p.getByLabel('Private draft').fill('This text must never be treated as an output.')
  await button(p, 'Run evaluation').click()
  await expect(button(p, /Checks passed/)).toContainText('119 / 120')
  await button(p, /S11/).click()
  await expect(p.getByRole('dialog')).toContainText('routine')
  await p.keyboard.press('Escape')
  await p.getByText('Import or export cases').click()
  const waiting = p.waitForEvent('download')
  await button(p, 'JSONL cases').click()
  const lines = (await readFile(await (await waiting).path(), 'utf8')).trim().split('\n')
  expect(lines.length).toBe(15)
  const load = (s: string) =>
    p.locator('input[type=file]').setInputFiles({
      name: 'sample.jsonl',
      mimeType: 'application/x-ndjson',
      buffer: Buffer.from(s),
    })
  await load(lines[0] + '\n' + lines[0])
  await expect(p.getByText(/unique ID/)).toBeVisible()
  await expect(button(p, /Checks passed/)).toContainText('119 / 120')
  await load(lines.slice(0, 2).join('\n'))
  await button(p, 'Use 2 cases').click()
  await button(p, 'Run evaluation').click()
  await expect(button(p, /Checks passed/)).toContainText('16 / 16')
  await expect(p.getByText(/A direct comparison/)).toBeVisible()
  await button(p, 'Save custom run to dashboard').click()
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(p.getByText(/My runs \(3\)/)).toBeVisible()
})
test('create a synthetic case with structured controls and no automatic persistence', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 780 })
  await p.goto('/#/sandbox')
  await p.getByLabel('Output source').selectOption('custom')
  await button(p, 'Add case').click()
  const dialog = p.getByRole('dialog')
  await dialog.getByLabel('Support ticket').fill('All sites are down.')
  await dialog.getByLabel('Why is this').fill('No backup. Every depot affected.')
  await dialog.getByRole('combobox', { name: 'Expected Route' }).selectOption('on-call')
  await fits(p)
  await accessible(p)
  await button(p, 'Save case').click()
  await expect(p.getByText('4 cases', { exact: true })).toBeVisible()
  await button(p, 'Run evaluation').click()
  await expect(button(p, /X4/)).toContainText('Critical')
  await p.getByText('Criterion weights').click()
  await p.getByLabel('Escalation weight').press('End')
  await button(p, 'Run evaluation').click()
  await expect(p.getByText(/Weighted points ·/)).toBeVisible()
  await fits(p)
  await p.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(button(p, 'My runs (0)')).toBeVisible()
})

test('run the public workshop sample and repair the observed route', async ({ page: p }) => {
  await p.goto('/#/sandbox')
  await p.getByText('Import or export cases').click()
  await p.locator('input[type=file]').setInputFiles('docs/examples/routing.jsonl')
  await button(p, 'Use 2 cases').click()
  await button(p, 'Run evaluation').click()
  await expect(button(p, /Checks passed/)).toContainText('15 / 16')
  await expect(button(p, /W02/)).toContainText('Critical')
  await p.getByLabel('Selected case').selectOption('W02')
  await button(p, 'Edit case').click()
  const d = p.getByRole('dialog')
  await expect(d.getByRole('combobox', { name: 'Expected Route' })).toHaveValue('on-call')
  await d.getByRole('combobox', { name: 'Actual Route' }).selectOption('on-call')
  await button(p, 'Save case').click()
  await button(p, 'Run evaluation').click()
  await expect(button(p, /Checks passed/)).toContainText('16 / 16')
  await expect(button(p, /W02/)).toContainText('Fixed')
})

test('a phone can run, revise thresholds and inspect the changed verdict from the setup', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto('/#/sandbox')
  const run = button(p, 'Run evaluation')
  const setup = p.getByRole('region', { name: 'Evaluation setup' })
  const summary = p.getByRole('region', { name: 'Run summary' })
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [320, 680],
    [375, 667],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await expect(run).toBeInViewport({ ratio: 1 })
    await fits(p)
  }
  await expect(setup).toContainText('114 of 120 points')
  await expect(setup).toContainText('14 of 15 cases')
  await button(p, 'Inspect inputs').click()
  await p.getByText('Read the prompts').click()
  await expect(p.getByText('Baseline · Prompt A')).toBeInViewport()
  await button(p, 'Return to setup').click()
  await expect(setup).toBeFocused()
  await p.getByLabel('Candidate prompt').selectOption('C')
  await run.click()
  await expect(summary.getByRole('status')).toContainText('Advance')
  await expect(button(p, 'Inspect failure')).toBeInViewport()
  await button(p, 'Inspect failure').click()
  await expect(p.getByRole('dialog')).toContainText('S08')
  await p.keyboard.press('Escape')
  await button(p, 'Change scoring rules').click()
  const whole = p.getByRole('slider', { name: 'Whole cases minimum' })
  await whole.press('End')
  await button(p, 'Review setup').click()
  await expect(setup).toContainText('15 of 15 cases')
  await button(p, 'Previous result').click()
  await expect(p.getByText(/Inputs changed/)).toBeInViewport()
  await expect(summary.getByRole('status')).toContainText('Advance')
  await button(p, 'Back to setup').click()
  await run.click()
  await expect(summary.getByRole('status')).toContainText('Hold')
  await expect(p.getByText(/Inputs changed/)).toHaveCount(0)
  await fits(p)
  await accessible(p)
})

test('zero weights stop a run and a saved result exports identically from both views', async ({
  page: p,
}) => {
  await p.goto('/#/sandbox')
  await button(p, 'Edit rules').click()
  await p.getByText('Criterion weights').click()
  const weights = p.getByRole('slider', { name: / weight$/ })
  await expect(weights).toHaveCount(8)
  for (const input of await weights.all()) await input.press('Home')
  await expect(button(p, 'Run evaluation')).toBeDisabled()
  await expect(p.getByText('Assign a weight first')).toBeVisible()
  await button(p, 'Restore defaults').click()
  await button(p, 'Review setup').click()
  await p.getByLabel('Output source').selectOption('capture')
  await button(p, 'Run evaluation').click()
  const report = async () => {
    const download = p.waitForEvent('download')
    await button(p, 'Export JSON').click()
    return JSON.parse(await readFile(await (await download).path(), 'utf8')).run
  }
  const saved = await report()
  expect(saved.report.origin).toBe('Local model recording')
  await p.getByRole('link', { name: 'View dashboard' }).click()
  await expect(button(p, 'My runs (2)')).toBeVisible()
  expect(await report()).toEqual(saved)
})
