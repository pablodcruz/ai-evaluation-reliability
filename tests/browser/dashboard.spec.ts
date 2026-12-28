import { test, button, expect, fits, accessible } from './helpers'
test('explore worked examples and trace a failure to its case', async ({ page: p }) => {
  await p.goto('/#/dashboard')
  const chart = p.getByRole('group', { name: 'Comparable runs in order' })
  await expect(chart.getByRole('button')).toHaveCount(3)
  await expect(p.getByText('Change since Prompt A')).toBeVisible()
  await button(p, 'Escalation · 1/15').click()
  await expect(p.getByText('1 of 15 cases')).toBeVisible()
  await button(p, /S11/).click()
  await expect(p.getByRole('dialog')).toContainText('routine')
  await p.keyboard.press('Escape')
  await chart.getByRole('button', { name: /Prompt C/ }).click()
  await expect(p.getByText('Evidence for Escalation')).toHaveCount(0)
  await p.getByRole('combobox', { name: 'Exercise', exact: true }).selectOption('8')
  await expect(chart.getByRole('button')).toHaveCount(5)
  await p.getByRole('combobox', { name: 'Measure', exact: true }).selectOption('Cost per success')
  await chart.getByRole('button', { name: /Swift/ }).click()
  await expect(chart).toContainText('£0.021')
  await p.setViewportSize({ width: 320, height: 760 })
  await fits(p)
  await accessible(p)
  await button(p, 'My runs (0)').click()
  await expect(p.getByText('Start with a pair of prompts')).toBeVisible()
})
test('bad imported totals preserve the previously selected evidence', async ({ page: p }) => {
  await p.goto('/#/dashboard')
  await p.locator('input[type=file]').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"run":{"totals":{}}}'),
  })
  await expect(p.getByText(/Cannot open that report/)).toBeVisible()
  await expect(button(p, 'Escalation · 1/15')).toBeVisible()
})
test('separate settings changes from verdicts and search for terms offline', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 })
  await p.goto('/#/dashboard')
  await p.getByText('What changed between runs?').click()
  await expect(p.locator('.setting-diff')).toContainText('Route any mention')
  await fits(p)
  await p.getByRole('combobox', { name: 'Exercise', exact: true }).selectOption('4')
  await expect(
    p.getByRole('group', { name: 'Comparable runs in order' }).getByRole('button'),
  ).toHaveCount(2)
  await button(p, /Rubric v2/).click()
  await p.getByText('What changed between runs?').click()
  await expect(p.locator('.setting-diff')).toContainText('Permission veto')
  await button(p, 'Help').click()
  const dialog = p.getByRole('dialog')
  await dialog.getByText('Evaluation glossary').click()
  const term = dialog.getByRole('searchbox', { name: 'Find a term' })
  await term.fill('recall')
  await expect(dialog.getByText('1 term')).toBeVisible()
  await expect(dialog.getByText(/Of all relevant items/)).toBeVisible()
  await fits(p)
  await accessible(p)
  await term.fill('nonexistent')
  await expect(dialog.getByText(/No matching terms/)).toBeVisible()
  await button(p, 'Close dialog').click()
  await expect(p.locator('.setting-diff')).toContainText('Permission veto')
})
