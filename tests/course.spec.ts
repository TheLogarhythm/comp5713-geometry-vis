import { expect, test } from '@playwright/test'
import { snippetDiagnostics } from './snippetDiagnostics'

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]

test('the map links all nineteen original lectures with reading, proofs and runnable examples', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.goto('/')
  const rows = page.locator('.lecture-row')
  await expect(rows).toHaveCount(numbers.length)
  const hrefs = await rows.evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  expect(hrefs).toEqual(numbers.map((n) => '#/lectures/' + String(n).padStart(2, '0')))
  for (const href of hrefs) {
    await page.goto('/' + href)
    await expect(page.locator('.chapter-heading .course-kicker')).toContainText(
      'Lecture ' + href!.slice(-2),
    )
    expect(await page.locator('.lecture-section').count()).toBeGreaterThan(0)
    expect(await page.locator('.proof').count()).toBeGreaterThan(0)
    expect(await page.locator('.chapter-examples a').count()).toBeGreaterThan(0)
    await expect(page.locator('.chapter-source')).toContainText('.pdf')
    await page.locator('.proof summary').first().click()
    await expect(page.locator('.proof[open] p').first()).toBeVisible()
  }
})

test('every example runs both cases, reaches its final state and displays its source', async ({
  page,
}) => {
  test.setTimeout(240000)
  const errors: string[] = []
  const sources = new Map<string, string>()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/#/examples')
  await expect(page.locator('.index-row').first()).toBeVisible()
  const hrefs = await page
    .locator('.index-row')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!))
  expect(new Set(hrefs).size).toBe(hrefs.length)
  expect(hrefs.length).toBeGreaterThanOrEqual(19)
  for (const href of hrefs) {
    for (const mode of ['simple', 'challenge']) {
      await page.goto('/' + href + '?case=' + mode)
      const timeline = page.getByRole('slider', { name: 'Timeline' })
      await expect(page.locator('.case-tabs a[aria-current]')).toHaveAttribute(
        'href',
        href + '?case=' + mode,
      )
      await expect(timeline).toBeVisible()
      await expect(
        page.getByRole('link', {
          name: mode === 'simple' ? 'Simple case' : 'Challenge case',
          exact: true,
        }),
      ).toHaveAttribute('aria-current', 'page')
      const last = Number(await timeline.getAttribute('max'))
      expect(last, href + ' ' + mode).toBeGreaterThan(0)
      await timeline.press('End')
      await expect(timeline).toHaveValue(String(last))
      await expect(page.locator('.example-pseudo [aria-current="step"]')).toHaveCount(1)
      await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled()
      await page.getByRole('tab', { name: 'TypeScript' }).click()
      const source = page.locator('.example-real-code')
      await expect(source).toContainText(/function|const|class/)
      if (test.info().project.name === 'desktop') {
        sources.set(href.split('/').at(-1) + '-' + mode + '.ts', await source.innerText())
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        href + ' ' + mode + ' exceeds viewport',
      ).toBe(true)
    }
  }
  expect(errors).toEqual([])
  if (sources.size) expect(snippetDiagnostics(sources)).toEqual([])
})

test('old exercise bookmarks select the matching case and canonical URL', async ({ page }) => {
  await page.goto('/#/lab/hull?preset=exercise')
  await expect(page).toHaveURL(/#\/examples\/convex-hull\?preset=exercise$/)
  await expect(page.getByRole('link', { name: 'Simple case', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.getByRole('button', { name: /^Point [A-Z]+ at/ })).toHaveCount(5)
  await page.getByRole('link', { name: 'Challenge case', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Point [A-Z]+ at/ })).toHaveCount(22)
  const slider = page.getByRole('slider', { name: 'Timeline' })
  const start = Number(await slider.inputValue())
  await page.getByRole('button', { name: 'Next pop', exact: true }).click()
  expect(Number(await slider.inputValue())).toBeGreaterThan(start)
})

test('the lifting construction has linked planar and rotatable spatial views', async ({ page }) => {
  await page.goto('/#/examples/delaunay-lifting?case=challenge')
  await expect(page.locator('.linked-plots>.course-plot')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Rotate view left' })).toBeVisible()
  await page.getByRole('button', { name: 'Rotate view left' }).click()
  await page.getByRole('button', { name: 'Reset view' }).click()
  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(page.locator('.spatial-stage')).toBeVisible()
})

test('dragging primal A updates its dual line while preserving the current step', async ({
  page,
}) => {
  await page.goto('/#/examples/point-line-duality?case=simple')
  await page.getByRole('button', { name: 'Next step', exact: true }).click()
  const timeline = page.getByRole('slider', { name: 'Timeline' })
  const offset = page.getByRole('slider', { name: /Move site A vertically/ })
  await expect(timeline).toHaveValue('1')
  await expect(offset).toHaveValue('0')

  const plot = page.locator('svg.course-plot')
  const handle = plot.locator('g[data-drag-axis="y"]')
  await expect(handle.locator('text')).toHaveText('A')
  await handle.scrollIntoViewIfNeeded()

  // The dual origin is at (447, 170). Interpolate there so line clipping does not affect the measurement.
  const dualIntercepts = () =>
    plot.locator('line').evaluateAll((lines) =>
      lines
        .filter(
          (line): line is SVGLineElement =>
            line instanceof SVGLineElement && line.x1.baseVal.value > 300,
        )
        .map((line) => {
          const x1 = line.x1.baseVal.value,
            y1 = line.y1.baseVal.value
          const x2 = line.x2.baseVal.value,
            y2 = line.y2.baseVal.value
          return y1 + ((447 - x1) * (y2 - y1)) / (x2 - x1)
        }),
    )
  const before = await dualIntercepts()
  expect(before).toHaveLength(4)

  const gesture = await handle
    .locator('circle')
    .first()
    .evaluate((circle) => {
      if (!(circle instanceof SVGCircleElement))
        throw new Error('The draggable site must be a circle.')
      const matrix = circle.getScreenCTM()!
      const at = (dy: number) => {
        const p = new DOMPoint(
          circle.cx.baseVal.value,
          circle.cy.baseVal.value + dy,
        ).matrixTransform(matrix)
        return { x: p.x, y: p.y }
      }
      return { start: at(0), end: at(-12) }
    })
  await page.mouse.move(gesture.start.x, gesture.start.y)
  await page.mouse.down()
  await page.mouse.move(gesture.end.x, gesture.end.y, { steps: 6 })
  await page.mouse.up()

  await expect.poll(async () => Number(await offset.inputValue())).toBeGreaterThan(0)
  await expect(timeline).toHaveValue('1')
  const delta = Number(await offset.inputValue())
  const after = await dualIntercepts()
  expect(after[0] - before[0]).toBeCloseTo((44 * delta) / 100, 2)
  expect(after.slice(1)).toEqual(before.slice(1))
})

test('the k-d construction grows with playback and can fit a large tree on screen', async ({ page }) => {
  await page.goto('/#/examples/kd-build?case=challenge')
  const diagram = page.locator('figure.structure-diagram')
  const timeline = page.getByRole('slider', { name: 'Timeline' })
  await expect(diagram.getByRole('img', { name: 'K-d tree' })).toBeVisible()
  await expect(diagram.locator('.structure-node')).toHaveCount(1)
  await page.getByRole('button', { name: 'Next median split' }).click()
  await expect(diagram.locator('.structure-node')).toHaveCount(3)
  await expect(diagram.locator('.structure-node.focused')).toContainText('x =')
  await timeline.press('End')
  await expect(diagram.locator('.structure-node')).toHaveCount(39)
  await diagram.getByRole('button', { name: 'Fit whole diagram' }).click()
  const allVisible = await diagram.locator('.structure-window').evaluate((view) =>
    view.scrollWidth <= view.clientWidth + 1 && view.scrollHeight <= view.clientHeight + 1)
  expect(allVisible).toBe(true)
  await diagram.getByRole('button', { name: 'Read at full size' }).click()
  await expect(diagram.locator('.structure-window')).toHaveAttribute('tabindex', '0')
  await timeline.press('Home')
  await expect(diagram.locator('.structure-node')).toHaveCount(1)
})

test('the three featured examples open the hand-traceable case from the course map', async ({ page }) => {
  for (const id of ['convex-hull', 'kd-tree', 'delaunay']) {
    await page.goto('/#/examples/' + id)
    await expect(page.getByRole('link', { name: 'Simple case', exact: true })).toHaveAttribute('aria-current', 'page')
  }
})
