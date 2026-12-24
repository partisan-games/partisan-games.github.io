import { expect } from '@playwright/test'
import { test, waitForScene } from './helpers.js'

test('Vis enemy aircraft smoke at 60% health and burn when shot down', async({ page }) => {
  await page.goto('/#vis')
  await waitForScene(page)
  await page.locator('#start-screen [data-aircraft]').first().click()
  await page.waitForFunction(() => {
    const { scene } = window.sceneManager.instance
    const enemy = scene.waves.enemies.find(({ body, view }) => scene.onScreen(body) && view.flame && view.image.naturalWidth)
    if (!enemy) return false

    const { body, view } = enemy
    const effects = new Set()
    const { render } = view.flame
    view.flame.render = function(withSmoke) {
      effects.add(withSmoke ? 'smoke' : 'fire')
      return render.call(this, withSmoke)
    }
    window.testEnemy = { body, effects }
    const { maximum } = body.health
    body.takeHit(maximum - maximum * .6)
    return true
  })

  const effects = () => page.evaluate(() => [...window.testEnemy.effects])
  await expect.poll(effects).toEqual(['smoke'])
  await page.evaluate(() => {
    const { body } = window.testEnemy
    body.takeHit(body.health.current)
  })
  await expect.poll(effects).toEqual(['smoke', 'fire'])
})
