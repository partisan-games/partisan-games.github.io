import { expect, test } from '@playwright/test'

for (const device of [
  { name: 'phone', viewport: { width: 640, height: 360 }, touch: true, suffix: '-512-phone' },
  { name: 'tablet', viewport: { width: 1024, height: 768 }, touch: true, suffix: '-1024-phone' },
  { name: 'desktop', viewport: { width: 1024, height: 768 }, touch: false, suffix: '' },
])
  test(`Ustanak loads and plays with the expected background on ${device.name}, its canvas taking the player's touches`, async({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport: device.viewport, hasTouch: device.touch, isMobile: device.touch })
    try {
      const page = await context.newPage()
      await page.addInitScript(async() => {
        const { default: SceneManager } = await import('/scenes/SceneManager.js')
        window.sceneManager = SceneManager
      })
      const backgrounds = new Map()
      page.on('response', response => {
        const { pathname } = new URL(response.url())
        if (pathname.startsWith('/assets/images/background/ustanak-mirno/') && /\/(grahovo|vilusi)[^/]*\.webp$/.test(pathname))
          backgrounds.set(pathname.split('/').at(-1), response.status())
      })
      await page.goto(`${baseURL}/#uprising`)
      await page.locator('#jedan-igrac').waitFor({ timeout: 15_000 })
      // two players share a keyboard, which a touch screen lacks
      await expect(page.locator('#dva-igraca')).toHaveCount(device.touch ? 0 : 1)
      await page.locator('#jedan-igrac').click()
      await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running', null, { timeout: 15_000 })
      await expect.poll(() => [...backgrounds].sort()).toEqual([
        [`grahovo${device.suffix}.webp`, 200],
        [`vilusi${device.suffix}.webp`, 200],
      ])
      // nothing of the page lies over the game where it is played
      expect(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.id)).toBe('canvas-2d')
    } finally {
      await context.close()
    }
  })
test('Ustanak fits its intro into the visible landscape screen when opened from the homepage', async({ browser, baseURL }) => {
  const page = await browser.newPage({
    viewport: { width: 1060, height: 560 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  try {
    await page.goto(baseURL)
    const card = page.locator('[data-path=uprising] .arcade-slot')
    await card.scrollIntoViewIfNeeded()
    // The browser lays out a tall page, but the player only sees a short landscape area.
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.6 })
    await card.tap()
    await expect(page.locator('body')).toHaveAttribute('data-loaded-game', 'uprising')

    const start = page.locator('#jedan-igrac')
    const layout = await start.evaluate(button => {
      const { height } = visualViewport
      const report = document.querySelector('#start-screen > .report').getBoundingClientRect()
      const choices = button.closest('.report-beside').getBoundingClientRect()
      const canvas = document.querySelector('#canvas-2d')
      const background = canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height - 2, 1, 1).data
      return {
        sideBySide: report.right <= choices.left,
        buttonFits: button.getBoundingClientRect().bottom <= visualViewport.offsetTop + height,
        backgroundFits: canvas.getBoundingClientRect().height === height && background[3] === 255,
      }
    })
    expect(layout).toEqual({ sideBySide: true, buttonFits: true, backgroundFits: true })
    await start.tap()
    await expect(start).toBeHidden()
  } finally {
    await page.close()
  }
})

for (const [game, count] of [['avatar', 3], ['drvar', 2], ['trieste', 2], ['vis', 4]])
  test(`${game} shows every picture choice on a short landscape screen`, async({ browser, baseURL }) => {
    const page = await browser.newPage({
      viewport: { width: 768, height: 400 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
    })
    try {
      await page.goto(baseURL)
      await page.locator(`[data-path="${game}"] .arcade-slot`).tap()
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.6 })
      await expect(page.locator('body')).toHaveAttribute('data-loaded-game', game)
      await page.evaluate(() => document.fonts.ready)

      const intro = page.locator('#start-screen')
      const choices = intro.locator('[data-paid] input[type=image]')
      await expect(choices).toHaveCount(count)
      for (const choice of await choices.all()) await expect(choice).toBeInViewport({ ratio: 1 })
      expect(await intro.evaluate(panel => panel.scrollHeight - panel.clientHeight)).toBeLessThanOrEqual(1)
    } finally {
      await page.close()
    }
  })

test('Drvar loads the shared church and the low-poly Ju 52 on a phone', async({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    const models = new Map()
    page.on('response', response => {
      const { pathname } = new URL(response.url())
      if (/\/models\/(building\/drvar-church\/church|aircraft\/ju52(-lowpoly)?\/model)[^/]*\.glb$/.test(pathname))
        models.set(pathname.split('/').slice(-2).join('/'), response.status())
    })
    await page.goto(`${baseURL}/#drvar`)
    await expect(page.locator('#start-screen input[type="image"]').first()).toBeVisible({ timeout: 15_000 })
    await expect.poll(() => [...models].sort()).toEqual([
      ['drvar-church/church.glb', 200],
      ['ju52-lowpoly/model.glb', 200],
    ])
  } finally {
    await context.close()
  }
})
