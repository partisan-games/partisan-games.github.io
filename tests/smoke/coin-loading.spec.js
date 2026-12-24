import { expect } from '@playwright/test'
import { test } from './helpers.js'

test.beforeEach(async({ page }) => {
  await page.addInitScript(() => {
    const { animate } = Element.prototype
    Element.prototype.animate = {
      animate(...args) {
        const animation = animate.apply(this, args)
        if (this.matches('.arcade-slot .arcade-coin')) {
          animation.pause()
          window.coinFlight = animation
        }
        return animation
      },
    }.animate
  })
})

/** Leave the hold pending until the test chooses to let it expire. */
const holdCoin = page => page.evaluate(() => {
  const { setTimeout } = window
  window.setTimeout = (callback, delay, ...args) => {
    if (delay !== 150) return setTimeout(callback, delay, ...args)
    window.setTimeout = setTimeout
    const timer = setTimeout(callback, 30_000, ...args)
    window.finishCoinHold = () => {
      clearTimeout(timer)
      callback(...args)
    }
    return timer
  }
})

test('the game loads its first background while the coin is still on screen', async({ page }) => {
  await page.goto('/')
  const firstPicture = page.waitForResponse(response => /\/ustanak-mirno\/grahovo[^/]*\.webp$/.test(new URL(response.url()).pathname))
  await page.locator('[data-path=uprising] .arcade-slot').click()
  expect((await firstPicture).ok()).toBe(true)
  expect(new URL(page.url()).hash).toBe('')
  expect(await page.evaluate(() => window.coinFlight.effect.getTiming().duration)).toBe(550)
  await expect(page.locator('.homepage')).toBeVisible()
  await expect(page.locator('#canvas-2d')).toBeHidden()
  await expect(page.locator('#start-screen')).toHaveCount(0)

  await holdCoin(page)
  await page.evaluate(() => window.coinFlight.finish())
  await page.waitForURL('**/#uprising', { timeout: 5000 })
  await expect(page.locator('#jedan-igrac')).toBeVisible()
  await expect(page.locator('.page-spinner')).toHaveCount(0)
})

test('the start screen opens as the coin lands, while the first background still loads behind it', async({ page }) => {
  const background = '**/ustanak-mirno/grahovo*.webp'
  let releasePicture
  const blockedPicture = new Promise(resolve => {
    releasePicture = resolve
  })
  await page.route(background, async route => {
    await blockedPicture
    await route.continue()
  })
  try {
    await page.goto('/')
    const request = page.waitForRequest(background)
    await page.locator('[data-path=uprising] .arcade-slot').click()
    await request
    await expect(page.locator('.homepage')).toBeVisible()

    await page.evaluate(() => window.coinFlight.finish())
    await expect(page.locator('#jedan-igrac')).toBeVisible()
    await expect(page.locator('.homepage')).toHaveCount(0)
    await expect(page.locator('.page-spinner')).toBeHidden()
    expect(await page.evaluate(() => window.sceneManager.instance.scene.loading)).toBe(true)

    releasePicture()
    await expect.poll(() => page.evaluate(() => window.sceneManager.instance.scene.loading)).toBe(false)
  } finally {
    releasePicture()
  }
})

test('changing the address during coin insertion opens the newly selected game', async({ page }) => {
  await page.goto('/')
  await page.locator('[data-path=uprising] .arcade-slot').click()
  await page.evaluate(() => {
    location.hash = 'krupanj'
  })
  await expect(page.locator('body')).toHaveAttribute('data-loaded-game', 'krupanj')

  await page.evaluate(() => window.coinFlight.finish())
  expect(new URL(page.url()).hash).toBe('#krupanj')
  await expect(page.locator('body')).toHaveAttribute('data-loaded-game', 'krupanj')
})
