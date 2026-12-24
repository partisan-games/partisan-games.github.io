import { expect } from '@playwright/test'
import { test, waitForScene } from './helpers.js'

test('Vis solo HUD shows bombs below the score and health on the right', async({ page }) => {
  await page.goto('/#vis')
  await waitForScene(page)
  await page.locator('#start-screen [data-aircraft]').first().click()

  const left = page.locator('#ui .top-left')
  const right = page.locator('#ui .top-right')
  const score = left.getByText('Score: 0', { exact: true })
  const bombs = left.getByRole('img', { name: 'bomb', exact: true })
  const health = right.locator('progress')
  await expect(score).toBeVisible()
  await expect(bombs.first()).toBeVisible()
  await expect(health).toBeVisible()

  const scoreBox = await score.boundingBox()
  expect((await bombs.first().boundingBox()).y).toBeGreaterThanOrEqual(scoreBox.y + scoreBox.height)
  expect((await health.boundingBox()).x).toBeGreaterThan(page.viewportSize().width / 2)

  const initialBombs = await bombs.count()
  await page.evaluate(() => window.sceneManager.instance.scene.pilots[0].body.dropBomb())
  await expect(bombs).toHaveCount(initialBombs - 1)
})
