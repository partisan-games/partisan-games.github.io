import { expect, test } from '@playwright/test'

test('a Kraljevo defender enters the mobile render scene only while in view', async({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
      window.sceneManager = module.default
    }))
    await page.goto(`${baseURL}/#kraljevo`)
    await page.locator('#start-screen input[type="image"]').first().click()
    await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running')

    const result = await page.evaluate(() => {
      const game = window.sceneManager.instance.scene
      const body = game.enemies[0]
      const { model, group } = game.fighterViews.find(view => view.model.body === body)
      const { x, y, z } = model.mesh.position
      const snapshot = () => ({
        rendered: group.parent === game.scene,
        inBattle: game.children.includes(body) && game.enemies.includes(body),
      })
      game.render()
      const far = snapshot()
      game.camera.position.set(x, y + 3, z - 20)
      game.camera.lookAt(x, y + 1, z)
      game.render()
      const near = snapshot()
      game.camera.lookAt(x, y + 1, z - 40)
      game.render()
      const behindCamera = snapshot()
      game.camera.lookAt(x, y + 1, z)
      game.render()
      return { far, near, behindCamera, backInView: snapshot() }
    })

    expect(result).toEqual({
      far: { rendered: false, inBattle: true },
      near: { rendered: true, inBattle: true },
      behindCamera: { rendered: false, inBattle: true },
      backInView: { rendered: true, inBattle: true },
    })
  } finally {
    await context.close()
  }
})
