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
    await page.evaluate(() => document.fonts.ready)
    const clipped = await solution.locator('svg').evaluateAll((svgs) => {
      const bad: string[] = []
      for (const svg of svgs) {
        if (!(svg instanceof SVGSVGElement)) continue
        const vb = svg.viewBox.baseVal
        if (!vb || vb.width <= 40 || vb.height <= 40) continue
        const svgCtm = svg.getScreenCTM()
        const toRoot = (el: SVGGraphicsElement, b: DOMRect) => {
          const ctm = el.getScreenCTM()
          if (!svgCtm || !ctm) return { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height }
          const m = svgCtm.inverse().multiply(ctm)
          const p1 = new DOMPoint(b.x, b.y).matrixTransform(m)
          const p2 = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(m)
          return {
            x1: Math.min(p1.x, p2.x),
            y1: Math.min(p1.y, p2.y),
            x2: Math.max(p1.x, p2.x),
            y2: Math.max(p1.y, p2.y),
          }
        }
        const boxes = Array.from(svg.querySelectorAll('rect'))
          .map((r) => toRoot(r, r.getBBox()))
          .filter((b) => b.x2 - b.x1 > 20 && b.y2 - b.y1 > 14 && b.y2 - b.y1 <= 75)
        for (const t of Array.from(svg.querySelectorAll('text'))) {
          const text = (t.textContent ?? '').trim()
          if (!text) continue
          const tb = toRoot(t, t.getBBox())
          if (tb.x1 < vb.x - 1 || tb.x2 > vb.x + vb.width + 1 || tb.y1 < vb.y - 1 || tb.y2 > vb.y + vb.height + 1) {
            bad.push(`viewBox overflow: "${text}"`)
          }
          const cx = (tb.x1 + tb.x2) / 2
          const cy = (tb.y1 + tb.y2) / 2
          for (const rb of boxes) {
            if (cx >= rb.x1 && cx <= rb.x2 && cy >= rb.y1 && cy <= rb.y2) {
              if (tb.x1 < rb.x1 - 1 || tb.x2 > rb.x2 + 1 || tb.y1 < rb.y1 - 1 || tb.y2 > rb.y2 + 1) {
                bad.push(`box overflow: "${text}"`)
              }
            }
          }
        }
      }
      return bad
    })
    expect(clipped, href + ' has SVG text outside bounds').toEqual([])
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
