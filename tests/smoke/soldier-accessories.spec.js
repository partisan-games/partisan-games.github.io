import { expect, test } from '@playwright/test'

for (const [game, mobile] of [['bihac', true], ['jablanica', true], ['bihac', false]])
  test(`${game} uses the right belt accessories on ${mobile ? 'mobile' : 'desktop'}`, async({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport: { width: 850, height: 450 }, hasTouch: mobile, isMobile: mobile })
    try {
      const page = await context.newPage()
      let beltModelRequested = false
      page.on('request', request => {
        if (new URL(request.url()).pathname.endsWith('/weapon/kasikara.fbx')) beltModelRequested = true
      })
      await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
        window.sceneManager = module.default
      }))
      await page.goto(`${baseURL}/#${game}`)
      await page.locator('#start-screen').locator('#start, input[type="image"]:visible').first().click()
      await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running')
      const onBelt = await page.evaluate(async() => {
        const { beltGrenadeName } = await import('/core3d/actor/derived/ww2/BeltGrenade.js')
        return !!window.sceneManager.instance.scene.scene.getObjectByName(beltGrenadeName)
      })
      expect({ onBelt, beltModelRequested }).toEqual({ onBelt: !mobile, beltModelRequested: !mobile })
    } finally {
      await context.close()
    }
  })
