import { expect, test as base } from '@playwright/test'
import type { Page } from '@playwright/test'

const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await use(page)
    expect(errors, 'uncaught JavaScript errors').toEqual([])
  },
})

async function expectViewportFits(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const viewport = page.viewportSize()!
  const width = await page.evaluate(() =>
    Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  )
  expect(width, 'page should fit the viewport without horizontal scrolling').toBeLessThanOrEqual(
    viewport.width + 1,
  )
}

test('the default route opens the English course map with live examples', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: /course map/i }).first()).toBeVisible()
  for (const example of ['convex-hull', 'kd-tree', 'delaunay']) {
    await expect(page.locator('a[href="#/examples/' + example + '"]').first()).toBeVisible()
  }
  await expectViewportFits(page)
})

for (const [route, title] of [
  ['convex-hull', '2D Convex Hull'],
  ['kd-tree', 'k-d Tree Range Search'],
  ['delaunay', 'Delaunay edge flip'],
]) {
  test(title + ' links from the map and replays in both directions', async ({ page }) => {
    await page.goto('/')
    await page
      .locator('a[href="#/examples/' + route + '"]')
      .first()
      .click()
    await expect(page).toHaveURL(new RegExp('#/examples/' + route + '$'))
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await expectViewportFits(page)
    const timeline = page.getByRole('slider', { name: 'Timeline' })
    const start = Number(await timeline.inputValue())
    await page.getByRole('button', { name: /next step/i }).click()
    await expect(timeline).toHaveValue(String(start + 1))
    await page.getByRole('button', { name: /previous step/i }).click()
    await expect(timeline).toHaveValue(String(start))
    await page.getByRole('tab', { name: 'TypeScript' }).click()
    await expect(page.locator('pre').filter({ hasText: 'function' }).first()).toBeVisible()
    await expectViewportFits(page)
    await page.reload()
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
  })
}

test('exercise search links Companion E9 to its exact geometric configuration', async ({
  page,
}) => {
  await page.goto('/#/exercises')
  const search = page.getByRole('searchbox')
  await search.fill('E9')
  const row = page.locator('summary').filter({ hasText: 'Incircle test and an edge flip' })
  await expect(row).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(/1 exercise matching/)
  await expectViewportFits(page)
  await row.click()
  await page.getByRole('link', { name: 'Open Delaunay flip example' }).click()
  await expect(page.getByRole('heading', { name: 'Delaunay edge flip', exact: true })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Preset', exact: true })).toHaveValue('0')
  await expect(page.getByRole('group', { name: /Point D at \(0, 1\)/ })).toBeVisible()
})

test('a square keeps its diagonal and moving D reveals the new test outcome', async ({ page }) => {
  await page.goto('/#/examples/delaunay?case=simple')
  await page
    .getByRole('combobox', { name: 'Preset', exact: true })
    .selectOption({ label: 'Cocircular square' })
  await page.getByRole('button', { name: /next step/i }).click()
  await expect(page.getByText(/Both diagonals satisfy the local Delaunay test/)).toBeVisible()
  const point = page.getByRole('group', { name: /Point D at/ })
  await point.focus()
  await point.press('ArrowDown')
  await expect(point).toHaveAttribute('aria-label', /\(0, 1.75\)/)
  await expect(page.getByText(/AC fails the local Delaunay test/)).toBeVisible()
})

test('a query for the entire k-d tree reports every site', async ({ page }) => {
  await page.goto('/#/examples/kd-tree?case=simple')
  await page.getByLabel('Query preset').selectOption({ label: 'All sites' })
  const timeline = page.getByRole('slider', { name: 'Timeline' })
  await timeline.press('End')
  await expect(page.getByRole('img', { name: /Search tree/ })).toHaveAttribute(
    'aria-label',
    /Reported sites.*A/,
  )
  const description = await page
    .getByRole('img', { name: /Search tree/ })
    .getAttribute('aria-label')
  expect(description?.split('Reported sites ')[1].match(/[A-H]/g)?.sort().join('')).toBe('ABCDEFGH')
})

test('the hull player runs, pauses, and responds to input changes', async ({ page }) => {
  await page.goto('/#/examples/convex-hull?case=simple')
  const timeline = page.getByRole('slider', { name: 'Timeline' })
  await timeline.press('Home')
  await page.getByLabel('Playback speed').selectOption('2')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(() => timeline.inputValue()).not.toBe('0')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  const sites = page.getByRole('button', { name: /^Point [A-Z]+ at/ })
  await expect(sites).toHaveCount(5)
  await page.getByRole('button', { name: 'Add point' }).click()
  await expect(sites).toHaveCount(6)
  await page.getByRole('button', { name: 'Reset points' }).click()
  await expect(sites).toHaveCount(5)
})
