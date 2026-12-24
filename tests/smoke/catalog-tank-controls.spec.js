import { expect, test } from '@playwright/test'

// Observe the real catalogue bodies through both registration paths; no replacement controls or clocks.
test.beforeEach(async({ page }) => {
  await page.route('**/catalog/Stage3D.js', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, body: (await response.text()).replace('meshOf(block) {',
      'meshOf(block) {window.tankInspection = {stage: this, block};') })
  })
})

const sample = page => page.evaluate(async() => {
  const { stage, block } = window.tankInspection
  const root = stage.meshOf(block), turret = root.getObjectByName('turret'), gun = root.getObjectByName('gun')
  const { liftOf } = await import('/core3d/actor/derived/turretAim.js')
  return { x: block.x, z: block.z, yaw: block.yaw, turret: turret.rotation.y, lift: gun ? liftOf(gun) : 0,
    ahead: block.steering.ahead, turn: block.steering.turn, shots: block.shotsFired ?? 0, dead: block.dead }
})

async function hold(page, key) {
  await page.keyboard.down(key)
  try {
    await page.waitForTimeout(450)
  } finally {
    await page.keyboard.up(key)
  }
}

test('the old catalogue address keeps the selected item and query when it redirects', async({ page }) => {
  const selection = '?source=bookmark#3d/tenkovi/tenkovi/hotchkiss-h35'
  await page.goto(`/pages/catalog.html${selection}`)
  await expect(page).toHaveURL(`/pages/katalog.html${selection}`)
  await expect(page.locator('#catalog-panel h2')).toContainText('Hotchkiss H35')
})

for (const slug of ['hotchkiss-h35', 'panzer-iv', 'renault-ft'])
  test(`${slug}: shared tank driving, aiming, firing and wreck controls`, async({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`/pages/katalog.html#3d/tenkovi/tenkovi/${slug}`)
    await page.waitForFunction(() => window.tankInspection?.stage.meshOf(window.tankInspection.block))
    const idle = await sample(page)
    await hold(page, 'ArrowLeft')
    await hold(page, 'ArrowUp')
    const aimed = await sample(page)
    expect(aimed.turret).toBeGreaterThan(idle.turret)
    expect([aimed.x, aimed.z, aimed.yaw]).toEqual([idle.x, idle.z, idle.yaw])
    if (slug !== 'renault-ft') expect(aimed.lift).toBeGreaterThan(idle.lift)

    await hold(page, 'KeyW')
    await expect.poll(async() => (await sample(page)).ahead).toBe(0)
    const driven = await sample(page)
    expect(Math.hypot(driven.x - aimed.x, driven.z - aimed.z)).toBeGreaterThan(.02)
    expect([driven.turret, driven.lift]).toEqual([aimed.turret, aimed.lift])
    await hold(page, 'KeyA')
    const turned = await sample(page)
    expect(turned.yaw).toBeGreaterThan(driven.yaw)
    expect([turned.turret, turned.lift]).toEqual([aimed.turret, aimed.lift])

    await hold(page, 'Space')
    await expect.poll(async() => (await sample(page)).shots).toBeGreaterThan(turned.shots)
    await expect(page.locator('.joystick, .game-btn')).toHaveCount(0)

    await page.locator('[data-state="wreck"]').click()
    const wreck = await sample(page)
    await hold(page, 'ArrowLeft')
    await hold(page, 'KeyW')
    await hold(page, 'Space')
    expect(await sample(page)).toEqual(wreck)

    await page.evaluate(() => {
      window.previousTank = window.tankInspection.block
    })
    await page.locator('[data-again]').click()
    await page.waitForFunction(() => window.tankInspection.block !== window.previousTank
      && window.tankInspection.stage.meshOf(window.tankInspection.block))
    expect((await sample(page)).dead).toBe(false)
    await page.locator('[data-again]').blur()
    await hold(page, 'KeyW')
    await expect.poll(async() => (await sample(page)).ahead).toBe(0)
    await hold(page, 'Space')
    await expect.poll(async() => (await sample(page)).shots).toBeGreaterThan(0)
    expect(errors).toEqual([])
  })

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('the ring turns the turret of a tank and its button fires, one of each after a reset too', async({ page }) => {
    await page.goto('/pages/katalog.html#3d/tenkovi/tenkovi/renault-ft')
    await page.waitForFunction(() => window.tankInspection?.stage.meshOf(window.tankInspection.block))
    const before = await sample(page)
    // a thumb on the left half pushes the ring to the right
    const thumb = (type, dx) => page.evaluate(([kind, x]) => document.querySelector('canvas').dispatchEvent(new PointerEvent(kind,
      { bubbles: true, pointerType: 'touch', pointerId: 9, clientX: 80 + x, clientY: innerHeight - 120 })), [type, dx])
    await thumb('pointerdown', 0)
    await thumb('pointermove', 60)
    await page.waitForTimeout(300)
    await thumb('pointerup', 60)
    const turned = await sample(page)
    expect(turned.turret).toBeLessThan(before.turret)
    expect([turned.turn, turned.ahead]).toEqual([0, 0])

    const fire = page.locator('.button-container .game-btn')
    await fire.dispatchEvent('pointerdown')
    await page.waitForTimeout(450)
    await fire.dispatchEvent('pointerup')
    await expect.poll(async() => (await sample(page)).shots).toBeGreaterThan(turned.shots)

    await page.locator('[data-again]').click()
    await expect(page.locator('.joystick')).toHaveCount(1)
    await expect(fire).toHaveCount(1)
  })
})
