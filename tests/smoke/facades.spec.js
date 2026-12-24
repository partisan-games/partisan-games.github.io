import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })

async function start(page, game) {
  await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
    window.sceneManager = module.default
  }))
  await page.goto(`/#${game}`)
  await page.locator('#start-screen').locator('#start, input[type="image"]:visible').first().click()
  await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running')
}

/** Draws the game and tells whether WebGL took every picture, which it refuses in a size other than its texture's. */
const drawsCleanly = page => page.evaluate(() => {
  const game = window.sceneManager.instance.scene
  game.render()
  return game.webglRenderer.getContext().getError() === 0
})

test('nearby Bihać facades paint on the merged city meshes', async({ page }) => {
  await start(page, 'bihac')
  await page.waitForFunction(() => {
    const game = window.sceneManager.instance.scene
    let painted = false
    game.solids[0].traverse(mesh => {
      const map = mesh.material?.map
      if (map?.name.includes('/buildings/') && map.image.width > 1) painted = true
    })
    return painted
  })
  expect(await drawsCleanly(page)).toBe(true)
})

test('Ratweek paints the station after the camera approaches the route landmark', async({ page }) => {
  await start(page, 'ratweek')
  const station = await page.evaluateHandle(() => {
    const game = window.sceneManager.instance.scene
    game.gameLoop.pause()
    const { u } = game.route.segment(0).things.find(thing => thing.kind === 'station')
    game.travelled = u - 275
    game.addLandmarks()
    const { body, model } = game.buildings.find(({ body }) => body.kind === 'building')
    model.update(0)
    game.camera.position.set(body.x, body.y + 18, body.z + 275)
    game.camera.lookAt(body.x, body.y, body.z)
    game.render()
    return model.mesh
  })
  expect(await station.evaluate(mesh => mesh.material[4].map.image.width)).toBe(1)
  await page.evaluate(mesh => {
    const game = window.sceneManager.instance.scene
    const { x, y, z } = mesh.position
    game.camera.position.set(x, y + 18, z + 60)
    game.camera.lookAt(x, y, z)
    game.render()
  }, station)
  await expect.poll(() => station.evaluate(mesh => mesh.material[4].map.image.width)).toBeGreaterThan(1)
  expect(await drawsCleanly(page)).toBe(true)
})
