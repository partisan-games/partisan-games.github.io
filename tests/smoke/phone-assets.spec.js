import { expect, test } from '@playwright/test'

for (const device of [
  { name: 'phone', viewport: { width: 640, height: 360 }, touch: true, suffix: '-512-phone' },
  { name: 'tablet', viewport: { width: 1024, height: 768 }, touch: true, suffix: '-1024-phone', nextSuffix: '' },
  { name: 'desktop', viewport: { width: 1024, height: 768 }, touch: false, suffix: '' },
])
  test(`Ustanak loads and plays with the expected background on ${device.name}`, async({ browser, baseURL }) => {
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
      await page.locator('#jedan-igrac').click({ timeout: 15_000 })
      await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running', null, { timeout: 15_000 })
      await expect.poll(() => [...backgrounds].sort()).toEqual([
        [`grahovo${device.suffix}.webp`, 200],
        [`vilusi${device.nextSuffix ?? device.suffix}.webp`, 200],
      ])
    } finally {
      await context.close()
    }
  })
test('Drvar loads the smaller church and Ju 52 on a phone', async({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    const models = new Map()
    page.on('response', response => {
      const { pathname } = new URL(response.url())
      if (/\/models\/(building\/drvar-church\/church|aircraft\/ju52\/model)[^/]*\.glb$/.test(pathname))
        models.set(pathname.split('/').at(-1), response.status())
    })
    await page.goto(`${baseURL}/#drvar`)
    await expect(page.locator('#start-screen input[type="image"]').first()).toBeVisible({ timeout: 15_000 })
    await expect.poll(() => [...models].sort()).toEqual([
      ['church-256-phone.glb', 200],
      ['model-256-phone.glb', 200],
    ])
  } finally {
    await context.close()
  }
})
