import { expect } from '@playwright/test'
import { test, waitForScene } from './helpers.js'

test.beforeEach(async({ page }) => {
  // Observe what the real page draws, without replacing its bodies, clocks or controls.
  await page.addInitScript(() => {
    window.artDraws = []
    const original = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
      if (this.canvas.id === 'canvas-2d' && image.src) {
        window.artDraws.push({ src: image.src, source: args.slice(0, 4), at: performance.now() })
        if (window.artDraws.length > 1000) window.artDraws.splice(0, 500)
      }
      return original.call(this, image, ...args)
    }
  })
})

/**
 * Waits for `src` in the latest frame drawn, at `x`, `y` of its atlas if given. The frame is measured from the last draw,
 * not from now: a machine loaded by the whole suite draws less often, and a picture shown only for a moment, as a
 * Hummel's shot, fell out of a window counted from now before the check saw it.
 */
const drawn = (page, src, x = null, y = null) => page.waitForFunction(({ src, x, y }) => {
  const latest = window.artDraws.at(-1)?.at
  return window.artDraws.some(draw => draw.at > latest - 50 && draw.src.endsWith(src)
    && (x === null || draw.source[0] === x) && (y === null || draw.source[1] === y))
}, { src, x, y }, { timeout: 5000 })

/** Presses the panel button `selector` with the record of drawn art cleared. */
async function press(page, selector) {
  await page.evaluate(() => {
    window.artDraws.length = 0
  })
  await page.locator(selector).click()
}

const state = (page, name) => press(page, `[data-state="${name}"]`)

for (const way of ['1', '-1']) test(`new field gun and wreck: facing ${way}`, async({ page }, info) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/pages/catalog.html#2d/artiljerija/schneider-155')
  await page.locator(`[data-way="${way}"]`).click()
  await drawn(page, '/field-gun-barrel-pixel.webp')
  await drawn(page, '/field-gun-carriage-pixel.webp')
  await state(page, 'dead')
  await drawn(page, '/wrecks/field-gun.webp', 0, 0)
  const carriageStillDrawn = await page.evaluate(() => window.artDraws.some(draw =>
    draw.at > performance.now() - 100 && draw.src.endsWith('/field-gun-carriage-pixel.webp')))
  // Allow the previous animation frame to leave the observation window.
  if (carriageStillDrawn) await page.waitForTimeout(160)
  expect(await page.evaluate(() => window.artDraws.some(draw =>
    draw.at > performance.now() - 100 && draw.src.endsWith('/field-gun-carriage-pixel.webp')))).toBe(false)
  await page.locator('#canvas-2d').screenshot({ path: info.outputPath('gun-wreck.png') })
  expect(errors).toEqual([])
})

for (const [file, address] of [['partizanska', 'partizani/posada-topa'], ['italijanska', 'italijani/bocno/posada-topa']])
  test(`gun crew terminal fall: ${file}`, async({ page }, info) => {
    await page.goto(`/pages/catalog.html#2d/vojnici/${address}`)
    await state(page, 'load')
    await state(page, 'dead')
    await drawn(page, `/${file}-posada-reakcije.webp`, 1564, 348)
    await page.waitForTimeout(200)
    await drawn(page, `/${file}-posada-reakcije.webp`, 1564, 348)
    await page.locator('#canvas-2d').screenshot({ path: info.outputPath('crew-fallen.png') })
  })

test('partisan walk and both falls use the prepared atlas through actual state controls', async({ page }, info) => {
  await page.goto('/pages/catalog.html#2d/vojnici/partizani/strelac')
  await state(page, 'move')
  await drawn(page, '/partizanski-strelac-standard.webp', null, 468)
  await state(page, 'dead')
  await drawn(page, '/partizanski-strelac-standard.webp', 1852, 700)
  await page.locator('#canvas-2d').screenshot({ path: info.outputPath('standing-fall.png') })
  // the catalog's partisan stands at rest, so he kneels before the second fall
  await page.locator('[data-again]').click()
  await state(page, 'kneel')
  await page.waitForTimeout(800)
  await state(page, 'dead')
  await drawn(page, '/partizanski-strelac-standard.webp', 796, 700)
})

test('the German rifleman fires his MP 40 and falls through his atlas', async({ page }) => {
  await page.goto('/pages/catalog.html#2d/vojnici/nemci/bocno/pesadijski-mitraljezac-kapa')
  await state(page, 'attack')
  await drawn(page, '/nemacki-strelac-sprites.webp', null, 4)
  await state(page, 'dead')
  await drawn(page, '/nemacki-strelac-sprites.webp', 748, 240)
})

test('Hummel actual fire control uses the new attack, a shell, then the existing wreck', async({ page }, info) => {
  await page.goto('/pages/catalog.html#2d/tenkovi/samohodna-orudja/hummel')
  await state(page, 'attack')
  await drawn(page, '/hummel-fire-sprites.webp')
  // the shell flies only a moment: look for it before a slow screenshot lets it land
  await drawn(page, '/projektili/granata.webp')
  await page.locator('#canvas-2d').screenshot({ path: info.outputPath('hummel-fire.png') })
  await drawn(page, '/hummel-sprites.webp')
  await state(page, 'dead')
  await drawn(page, '/wrecks/hummel.webp')
})

test('Ustanak level uses the redrawn mortar and falls its crew when that mortar is destroyed', async({ page }, info) => {
  await page.goto('/#uprising')
  await waitForScene(page)
  await page.locator('#dva-igraca').click()
  await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running')
  await drawn(page, '/minobacac/cev.webp')
  await page.evaluate(() => window.sceneManager.instance.scene.guns[1].takeHit(1000))
  // the Italian crew's last fallen frame: its row of the shared sheet, the sixth column
  await drawn(page, '/minobacac/posada-sprites.webp', 1244, 224)
  expect(await page.evaluate(() => window.sceneManager.instance.scene.crewOf(1).state)).toBe('dead')
  await page.locator('#canvas-2d').screenshot({ path: info.outputPath('uprising-integrated.png') })
})

test('Kluz level uses the same Hummel attack without enlisting it as an anti-aircraft gun', async({ page }, info) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/#franjo-kluz')
  await waitForScene(page)
  await page.locator('#start').click()
  await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running')
  const result = await page.evaluate(() => {
    const { scene } = window.sceneManager.instance
    const { body } = scene.enemies.find(enemy => enemy.body.constructor.name === 'Hummel')
    scene.player.x = body.x
    scene.player.y = Math.max(8, scene.player.y)
    scene.cameraX = scene.projection.point(body).x - scene.canvas.width / 2
    scene.followPlane(0)
    return { automatic: scene.armed.includes(body), fired: body.shoot() }
  })
  expect(result).toEqual({ automatic: false, fired: true })
  await drawn(page, '/hummel-fire-sprites.webp')
  await page.locator('#canvas-2d').screenshot({ path: info.outputPath('kluz-hummel-integrated.png') })
  expect(errors).toEqual([])
})
