import { expect, test } from '@playwright/test'

test('a Kraljevo defender enters the mobile render scene only while in view', async({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    const bodies = []
    const fieldGuns = []
    const sandbags = []
    const weapons = new Set()
    const clips = new Set()
    page.on('request', request => {
      const { pathname } = new URL(request.url())
      if (pathname.startsWith('/assets/models/character/soldier/') && pathname.endsWith('.fbx'))
        bodies.push(pathname)
      if (/\/weapon\/cannon\/field-gun-75(?:-hit|-wreck)?\.glb$/.test(pathname)) fieldGuns.push(pathname)
      if (/\/props\/(?:sandbags|barricade-sandbags)\/[^/]+\.glb$/.test(pathname)) sandbags.push(pathname)
      if (pathname.startsWith('/assets/models/weapon/') && !pathname.includes('/cannon/')) weapons.add(pathname)
      if (pathname.startsWith('/assets/models/character/soldier/animations/'))
        clips.add(decodeURIComponent(pathname.split('/').pop()))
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
      const riflePost = figures.find(({ model }) => Math.hypot(model.body.x - 28, model.body.z - 86) < 1)?.model
      return {
        fighters: figures.length,
        geometries: new Set(figures.map(geometry)).size,
        machineGunners: enemies.filter(({ gun }) => gun.repeat === firearmOf('mg34').repeat).length,
        pistols: figures.filter(({ model }) => model.anim.rightHandWeapon).length,
        rifleAtPost: riflePost?.anim.weapon?.file === 'weapon/mosin-nagant/model.glb',
      }
    })
    expect(defenders).toEqual({ fighters: 30, geometries: 1, machineGunners: 2, pistols: 0, rifleAtPost: true })

    const faces = await page.waitForFunction(() => {
      const { enemies, fighterViews } = window.sceneManager.instance.scene
      const paths = enemies.map(body => {
        const { model } = fighterViews.find(view => view.model.body === body)
        const { material } = model.mesh.getObjectByProperty('isSkinnedMesh', true)
        const cloth = [material].flat().find(each => each.name === 'mat_0-1507eda0.jpg')
        return (cloth?.uniforms?.germanFace.value ?? cloth?.map)?.image?.src
      })
      return paths.every(Boolean) && paths.map(path => new URL(path).pathname.split('/').pop())
    })
    const faceOrder = await faces.jsonValue()
    const faceFiles = ['angular.webp', 'narrow.webp', 'older.webp', 'uniform.webp', 'young-1943.webp']
    expect(faceOrder).toEqual(Array.from({ length: 30 }, (_, index) => faceFiles[index % faceFiles.length]))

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

    const gun = await page.evaluateHandle(() => {
      const game = window.sceneManager.instance.scene
      const [gun] = game.guns
      gun.takeHit(1)
      return { gun, visual: game.layout.gunVisuals[0].visual }
    })
    await page.waitForFunction(({ gun, visual }) => gun.alive && visual.getObjectByName('FieldGunDamage')?.visible, gun)
    await page.evaluate(({ gun }) => gun.takeHit(gun.health.current), gun)
    await page.waitForFunction(({ gun, visual }) => {
      const game = window.sceneManager.instance.scene
      const other = game.layout.gunVisuals[1].visual
      return gun.dead && visual === game.layout.gunVisuals[0].visual && visual.parent === game.scene
        && visual.getObjectByName('leftWheel')?.rotation.z < -1.4 && !other.getObjectByName('FieldGunDamage')?.visible
    }, gun)
    expect(fieldGuns).toEqual(['/assets/models/weapon/cannon/field-gun-75.glb'])
    await page.waitForFunction(() => {
      const { rigidBodies } = window.sceneManager.instance.scene.physics
      return rigidBodies.filter(body => body.name === 'Barricade' && body.getObjectByName('Sandbags')).length === 9
    })
    expect(sandbags).toEqual(['/assets/models/props/sandbags/sandbags.glb'])
    expect([...weapons].sort()).toEqual([
      '/assets/models/weapon/mg-34/model.glb',
      '/assets/models/weapon/mosin-nagant/model.glb',
      '/assets/models/weapon/stick-grenade/model.glb',
    ])
    expect([...clips].filter(clip => /^(Dwarf Idle|Hit Reaction Pistol|Pistol Run|Pistol Walk|Shooting)\.glb$/.test(clip)))
      .toEqual([])
  } finally {
    await context.close()
  }
})
