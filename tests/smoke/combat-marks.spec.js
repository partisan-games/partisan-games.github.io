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

test('Kraljevo keeps recent impacts across groups and frees old wheel and shot marks on mobile', async({ page }) => {
  await start(page, 'kraljevo')
  const result = await page.evaluate(async() => {
    const game = window.sceneManager.instance.scene
    game.gameLoop.pause()
    const { Group, Mesh, Object3D, PlaneGeometry, Vector3 } = await import('three')
    const { removeShotDecal, shootDecals } = await import('/core3d/decals.js')
    const ground = new Mesh(new PlaneGeometry(50, 50).rotateX(-Math.PI / 2))
    const firstGroup = new Group(), secondGroup = new Group()
    game.scene.add(ground, firstGroup, secondGroup)
    game.scene.updateMatrixWorld(true)
    const hit = { object: ground, point: new Vector3(), face: { normal: new Vector3(0, 1, 0) } }
    const shot = scene => shootDecals(hit, { scene })
    const first = shot(firstGroup)
    ground.attach(first)
    let freedGeometry = 0, freedMaterial = 0
    first.geometry.addEventListener('dispose', () => freedGeometry++)
    first.material.addEventListener('dispose', () => freedMaterial++)
    const rest = Array.from({ length: 52 }, (_, i) => shot(i % 2 ? firstGroup : secondGroup))
    removeShotDecal(first)

    const tracks = game.trackMarks
    const mesh = new Object3D()
    const wheelMeshes = Array.from({ length: 4 }, () => new Object3D())
    tracks.leave({ mesh, wheelMeshes, ground })
    const firstTrack = tracks.marks[0].mark
    let freedTrack = false
    firstTrack.geometry.addEventListener('dispose', () => {
      freedTrack = true
    })
    for (let i = 1; i <= 65; i++) {
      for (const wheel of wheelMeshes) wheel.position.z = i / 5
      tracks.leave({ mesh, wheelMeshes, ground })
    }
    return { shots: rest.filter(mark => mark.parent).length, latestShotKept: !!rest.at(-1).parent,
      firstShotRemoved: !first.parent, freedGeometry, freedMaterial, tracks: tracks.marks.length,
      firstTrackRemoved: !firstTrack.parent, freedTrack }
  })
  expect(result).toEqual({ shots: 48, latestShotKept: true, firstShotRemoved: true, freedGeometry: 1,
    freedMaterial: 1, tracks: 120, firstTrackRemoved: true, freedTrack: true })
})

test('Jablanica retains only the newest masonry scorches on mobile', async({ page }) => {
  await start(page, 'jablanica')
  const result = await page.evaluate(async() => {
    const { scene, scorches } = window.sceneManager.instance.scene
    const { BoxGeometry, Mesh, Vector3 } = await import('three')
    const target = new Mesh(new BoxGeometry())
    scene.add(target)
    const at = new Vector3(0, 0, .5)
    scorches.add(at, [target])
    const first = target.children.at(-1)
    for (let i = 0; i < 16; i++) scorches.add(at, [target])
    return { firstRemoved: !first.parent, count: target.children.length }
  })
  expect(result).toEqual({ firstRemoved: true, count: 16 })
})
