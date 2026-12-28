import { test, expect, button, fits } from './helpers'
test('review six reports, approve a subset and repeat the regression check', async ({
  page: p,
}) => {
  await p.goto('/#/eval-7')
  const select = (name: string, value: string) =>
    p.getByRole('combobox', { name }).selectOption(value)
  for (const [i, [action, reason, route]] of [
    ['Correct', 'Missed outage', 'on-call'],
    ['Accept', 'Confirmed route'],
    ['Reject', 'Duplicate'],
    ['Correct', 'Unclear impact', 'review'],
    ['Reject', 'Missing evidence'],
    ['Correct', 'Missed outage', 'on-call'],
  ].entries()) {
    if (i === 2) await expect(p.getByText(/Possible repeat of F1/)).toBeVisible()
    await select('Your review', action)
    await select('Classification', reason)
    if (route) await select('Corrected route', route)
    await button(p, 'Check review').click()
    await button(p, i === 5 ? 'Prepare candidates' : 'Record and continue').click()
  }
  await p.reload()
  await expect(button(p, 'Freeze and rerun')).toBeDisabled()
  for (const id of ['F1', 'F2', 'F4', 'F6'])
    await select('Decision for ' + id, id === 'F6' ? 'Hold' : 'Approve')
  await button(p, 'Freeze and rerun').click()
  await expect(p.getByText(/F6 was held back/)).toBeVisible()
  await button(p, 'Revise approvals').click()
  await select('Decision for F6', 'Approve')
  await button(p, 'Freeze and rerun').click()
  await expect(p.getByText(/F6 is still missed/)).toBeVisible()
  await p.setViewportSize({ width: 320, height: 800 })
  await fits(p)
  const waiting = p.waitForEvent('download')
  await button(p, 'Export change set').click()
  expect((await waiting).suggestedFilename()).toBe('route-watch-1.2.json')
})
