import { expect, test } from '@playwright/test'

test('a Kraljevo defender enters the mobile render scene only while in view', async({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    const bodies = []
    page.on('request', request => {
      const { pathname } = new URL(request.url())
      if (pathname.startsWith('/assets/models/character/soldier/') && pathname.endsWith('.fbx'))
        bodies.push(pathname)
    })
    await page.addInitScript(() => import('/scenes/SceneManager.js').then(module => {
      window.sceneManager = module.default
    }))
    await page.goto(`${baseURL}/#kraljevo`)
    await page.locator('#start-screen input[type="image"]').first().click()
    await page.waitForFunction(() => window.sceneManager?.instance?.scene?.session?.state === 'running')
    await page.waitForFunction(() => {
      const { grenadiers } = window.sceneManager.instance.scene
      return grenadiers.length > 0 && grenadiers.every(({ model }) => model.actions.throw)
    })

    expect(bodies.filter(path => /\/(german-lowpoly|german-soldier|nazi|nazi-officer)\//.test(path)))
      .toEqual(['/assets/models/character/soldier/german-lowpoly/model.fbx'])
    expect(bodies.filter(path => path.includes('/cetnik/'))).toEqual(['/assets/models/character/soldier/cetnik/model.fbx'])
    expect(bodies.filter(path => /\/(chetnik-lowpoly|resistance-fighter|german-machine-gunner)\//.test(path)))
      .toEqual([])
    expect(bodies.filter(path => /\/woman-[^/]+\/model\.fbx$/.test(path)))
      .toEqual(['/assets/models/character/soldier/woman-rebecca/model.fbx'])
    const defenders = await page.evaluate(async() => {
      const { firearmOf } = await import('/core/gameplay/Firearm.js')
      const { enemies, fighterViews } = window.sceneManager.instance.scene
      const geometry = ({ model }) => model.mesh.getObjectByProperty('isSkinnedMesh', true).geometry
      const figures = fighterViews.filter(({ model }) => enemies.includes(model.body))
      return {
        fighters: figures.length,
        geometries: new Set(figures.map(geometry)).size,
        machineGunners: enemies.filter(({ gun }) => gun.repeat === firearmOf('mg34').repeat).length,
        officers: enemies.filter(({ gun }) => gun.repeat === firearmOf('luger').repeat).length,
      }
    })
    expect(defenders).toEqual({ fighters: 30, geometries: 1, machineGunners: 2, officers: 1 })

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
