import { expect, test } from '@playwright/test'

test('all review problems have direct links and independently disclosed hints and solutions', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('/#/exercises?set=review')
  const links = page.locator('.ex-problem-link')
  await expect(links).toHaveCount(26)
  const problems = await links.evaluateAll((rows) =>
    rows.map((row) => ({
      href: row.getAttribute('href')!,
      title: row.querySelector('.ex-title')?.firstChild?.textContent,
    })),
  )
  const expected = Array.from(
    { length: 26 },
    (_, i) => '#/exercises/review-' + String(i + 1).padStart(2, '0'),
  )
  expect(problems.map((p) => p.href)).toEqual(expected)
  for (const { href, title } of problems) {
    await page.goto('/' + href)
    await expect(page.getByRole('heading', { name: title!, exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Problem', exact: true })).toBeVisible()
    const hint = page
      .locator('details')
      .filter({ has: page.locator('summary', { hasText: 'Hint' }) })
    const solution = page.locator('.review-solution')
    await expect(hint).not.toHaveAttribute('open', '')
    await expect(solution).not.toHaveAttribute('open', '')
    await hint.locator('summary').click()
    await expect(hint.locator('p')).toBeVisible()
    await expect(solution).not.toHaveAttribute('open', '')
    await solution.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(solution.getByRole('heading', { name: 'Why it works' })).toBeVisible()
    if (!['15', '16', '17', '22', '24'].includes(href.slice(-2))) {
      await expect(solution.locator('pre code')).toBeVisible()
    }
    if (href.endsWith('16')) await expect(solution.getByRole('img')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(overflow, href + ' exceeds viewport width').toBeLessThanOrEqual(1)
  }
})

test('exercise links from a lecture and search preserve navigation and solution state boundaries', async ({
  page,
}) => {
  await page.goto('/#/lectures/03')
  await page.getByRole('link', { name: 'Review 05', exact: true }).click()
  await expect(page).toHaveURL(/#\/exercises\/review-05$/)
  await page.locator('.review-solution summary').click()
  await page.getByRole('link', { name: /Next · Review 06/ }).click()
  await expect(page.getByRole('heading', { name: 'Rectangle intersection' })).toBeVisible()
  await expect(page.locator('.review-solution')).not.toHaveAttribute('open', '')
  await page.getByRole('link', { name: 'Review exercises', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Search exercises' })
  await search.fill('Review 16')
  await page.locator('.ex-problem-link').click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'No immediate reverse flip' })).toBeVisible()
  await page.goBack()
  await expect(search).toHaveValue('Review 16')
})

test('companion prompts, hints and full answers can be read independently', async ({ page }) => {
  await page.goto('/#/exercises?set=companion')
  const rows = page.locator('.ex-entry')
  await expect(rows).toHaveCount(14)
  for (const row of await rows.all()) {
    await row.locator('details > summary').first().click()
    await expect(row.locator('.companion-prompt')).toBeVisible()
    const hint = row.locator('.companion-disclosure').filter({ has: page.locator('summary', { hasText: /^Hint$/ }) })
    const answer = row.locator('.companion-disclosure').filter({ has: page.locator('summary', { hasText: /^Worked solution$/ }) })
    await expect(answer).not.toHaveAttribute('open', '')
    await answer.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(answer.locator('p').first()).toBeVisible()
    await expect(hint).not.toHaveAttribute('open', '')
    await hint.locator('summary').click()
    await expect(hint.locator('p')).toBeVisible()
  }
  await expect(page.getByRole('combobox', { name: 'Representative of' })).toBeVisible()
})

test('proof figures connect a geometric choice to its numerical result', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/#/exercises/review-09')
  await page.locator('.review-solution summary').click()
  const direction = page.getByLabel('Strip direction')
  const figure = page.locator('.proof-figure')
  await expect(figure.locator('figcaption')).toContainText('width 2 and contains 4 sites')
  await direction.selectOption({ label: 'Parallel to BC' })
  await expect(figure.locator('figcaption')).toContainText('1.664 (6/√13) and contains 3 sites')
  await direction.selectOption({ label: 'Vertical' })
  await expect(figure.locator('figcaption')).toContainText('width 3 and contains 4 sites')
  await page.goto('/#/exercises/review-25')
  await page.locator('.review-solution summary').click()
  await expect(figure.locator('figcaption')).toContainText('no edge from 0 to 10')
  await page.getByLabel('Representative of').selectOption('10')
  await expect(figure.locator('figcaption')).toContainText('exact nearest neighbor of 0')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
