import { expect, test, type Locator, type Page } from '@playwright/test'

/*
 * Seasonal layer (src/lib/seasonal.ts, src/seasonal.css). Automated browsers
 * stay off season unless previewing, so the rest of the suite sees the
 * everyday page; these tests opt in with ?season=christmas.
 */

const VIEWPORTS = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
] as const

const seasonOf = (page: Page) => page.evaluate(() => document.documentElement.getAttribute('data-cc-season'))

/** True when the topmost element at the target's centre is the target (or inside it). */
const isUncovered = (locator: Locator) =>
  locator.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    return Boolean(hit && (hit === element || element.contains(hit)))
  })

const hasNoHorizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

test.describe('Christmas seasonal layer', () => {
  test('stays off for automated browsers and never fetches the art', async ({ page }) => {
    const artRequests: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('season-art')) artRequests.push(request.url())
    })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(await seasonOf(page)).toBeNull()
    await expect(page.locator('.cc-greeting')).toBeHidden()
    await expect(page.locator('#cc-season-title')).toBeHidden()
    expect(artRequests).toEqual([])
  })

  for (const viewport of VIEWPORTS) {
    test(`preview decorates the page without covering controls (${viewport.name})`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.goto('/?season=christmas')

      expect(await seasonOf(page)).toBe('christmas')
      await expect(page.locator('.cc-greeting')).toBeVisible()
      await expect(page.locator('.cc-strand')).toBeVisible()
      await expect(page.locator('.cc-crown')).toBeVisible()

      await page.waitForTimeout(1500)
      const book = page.getByTestId('hero-book')
      await book.scrollIntoViewIfNeeded()
      expect(await isUncovered(book)).toBe(true)
      expect(await hasNoHorizontalOverflow(page)).toBe(true)

      await page.locator('#cc-season-title').scrollIntoViewIfNeeded()
      await expect(page.locator('#cc-season-title')).toBeVisible()
      await expect(page.locator('.cc-scene svg')).toBeVisible()

      const closing = page.getByTestId('closing-book')
      await closing.scrollIntoViewIfNeeded()
      await page.waitForTimeout(600)
      expect(await isUncovered(closing)).toBe(true)
      expect(await hasNoHorizontalOverflow(page)).toBe(true)
    })
  }

  test('decorative art is hidden from assistive tech', async ({ page }) => {
    await page.goto('/?season=christmas')
    await expect(page.locator('.cc-strand')).toBeVisible()
    const exposed = await page.evaluate(
      () =>
        [...document.querySelectorAll('.cc-season-only svg, .cc-strand, .cc-sparkle, .cc-scene svg')].filter(
          (element) => !element.closest('[aria-hidden="true"]'),
        ).length,
    )
    expect(exposed).toBe(0)
  })

  test('the preview persists in the tab and ?season=off opts out', async ({ page }) => {
    await page.goto('/?season=christmas')
    expect(await seasonOf(page)).toBe('christmas')
    await page.goto('/')
    expect(await seasonOf(page)).toBe('christmas')

    await page.goto('/?season=off')
    expect(await seasonOf(page)).toBeNull()
    await expect(page.locator('.cc-greeting')).toBeHidden()
    await page.goto('/')
    expect(await seasonOf(page)).toBeNull()
  })

  test('reduced motion shows the lit, final state without animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?season=christmas')
    await expect(page.locator('.cc-strand')).toBeVisible()
    const state = await page.evaluate(() => {
      const glass = document.querySelector('.cc-strand .cc-bulb-glass')
      const sparkle = document.querySelector('.cc-sparkle')
      return {
        animation: glass ? getComputedStyle(glass).animationName : 'missing',
        opacity: glass ? getComputedStyle(glass).opacity : 'missing',
        sparkle: sparkle ? getComputedStyle(sparkle).display : 'missing',
      }
    })
    expect(state).toEqual({ animation: 'none', opacity: '1', sparkle: 'none' })
    // No loops run, so there is nothing to pause.
    await expect(page.getByRole('button', { name: 'Pause holiday animations' })).toBeHidden()
  })

  test('the pause control is a real toggle that is remembered', async ({ page }) => {
    await page.goto('/?season=christmas')
    const toggle = page.getByRole('button', { name: 'Pause holiday animations' })
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    const box = await toggle.boundingBox()
    expect(box && box.width >= 32 && box.height >= 32).toBe(true)
    await toggle.scrollIntoViewIfNeeded()
    expect(await isUncovered(toggle)).toBe(true)

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).toHaveAttribute('data-cc-still', '')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-cc-still', '')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(page.locator('html')).not.toHaveAttribute('data-cc-still', /.*/)
  })

  test('the time arc follows the preview phase and daypart', async ({ page }) => {
    await page.goto('/?season=christmas&phase=newyear&daypart=night')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-cc-phase', 'newyear')
    await expect(html).toHaveAttribute('data-cc-daypart', 'night')
    await expect(page.locator('.cc-greeting')).toContainText('Happy New Year')
    await expect(page.locator('link[rel="icon"][href="/seasonal/icon.svg"]')).toHaveCount(1)

    // Off season the preview parameters do nothing, and the everyday icon stays.
    await page.goto('/?season=off&phase=eve&daypart=dusk')
    await expect(html).not.toHaveAttribute('data-cc-phase', /.*/)
    await expect(html).not.toHaveAttribute('data-cc-daypart', /.*/)
    await expect(page.locator('link[href="/seasonal/icon.svg"]')).toHaveCount(0)
  })

  test('the 404 page is themed in season and plain out of it', async ({ page }) => {
    // Vercel serves dist/404.html for unknown paths; vite preview falls back
    // to the page, so the 404 is opened directly here.
    await page.goto('/404.html?season=christmas')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('drifted')
    await expect(page.locator('.cc-globe')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to the Main House' })).toBeVisible()
    expect(await hasNoHorizontalOverflow(page)).toBe(true)

    await page.goto('/404.html?season=off')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('drifted')
    await expect(page.locator('.cc-globe')).toBeHidden()
  })
})
