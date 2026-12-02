import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

function darkModeButton(page: Page) {
  return page.getByRole('button', { name: 'Dark mode', exact: true })
}

async function expectAppearance(page: Page, mode: 'light' | 'dark') {
  await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
  await expect(darkModeButton(page)).toHaveAttribute('aria-pressed', String(mode === 'dark'))
}

test('a fresh visit uses the system appearance and remembers a keyboard override', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expectAppearance(page, 'dark')
  const button = darkModeButton(page)
  await expect(button).toBeInViewport()
  const darkSurface = await page
    .locator('html')
    .evaluate((el) => getComputedStyle(el).backgroundColor)

  await button.focus()
  await page.keyboard.press('Space')
  await expectAppearance(page, 'light')
  await expect(button).toBeFocused()
  await expect(page.locator('html')).not.toHaveCSS('background-color', darkSurface)

  await page.getByRole('link', { name: 'Exercises', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Exercises', exact: true })).toBeVisible()
  await page.reload()
  await expectAppearance(page, 'light')
})

test('switching to dark preserves the edited hull and playback position', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/#/examples/convex-hull?case=simple')
  await expectAppearance(page, 'light')

  await page.getByRole('button', { name: 'Add point' }).click()
  const points = page.getByRole('button', { name: /^Point [A-Z]+ at/ })
  await expect(points).toHaveCount(6)
  await page.getByRole('button', { name: 'Next step', exact: true }).click()
  const timeline = page.getByRole('slider', { name: 'Timeline' })
  const step = await timeline.inputValue()
  const source = page.getByRole('tab', { name: 'TypeScript', exact: true })
  await source.click()

  await darkModeButton(page).click()
  await expectAppearance(page, 'dark')
  await expect(points).toHaveCount(6)
  await expect(timeline).toHaveValue(step)
  await expect(source).toHaveAttribute('aria-selected', 'true')
  await page.reload()
  await expectAppearance(page, 'dark')
})
