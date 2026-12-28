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
    p
      .locator('input[type=file]')
      .setInputFiles({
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
