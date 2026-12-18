import { expect } from '@playwright/test'
import { games } from '../../games.js'
import { test, watchProblems, waitForScene } from './helpers.js'

test.use({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true })

const balance = page => page.evaluate(async() => {
  const { default: DevelopmentCoins } = await import('/ui/DevelopmentCoins.js')
  return new DevelopmentCoins().read().remaining
})

const verifiedScenery = ['uprising', 'rajlovac', 'kraljevo', 'drvar']

for (const game of verifiedScenery)
  test(`${game} starts a fresh mobile match with its prepared scenery`, async({ page }) => {
    const problems = watchProblems(page)
    let bunkerLoads = 0
    if (game === 'rajlovac') page.on('request', request => {
      if (new URL(request.url()).pathname.endsWith('/building/bunker.fbx')) bunkerLoads++
    })
    await page.goto(`/#${game}`)
    await waitForScene(page)
    if (game === 'rajlovac') expect(bunkerLoads).toBe(1)
    const start = page.locator(game === 'uprising' ? '#jedan-igrac' : '#start-screen input[type="image"]').first()
    const initial = await balance(page)

    for (let replay = 0; replay < 2; replay++) {
      await start.click()
      await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running')
      expect(await balance(page)).toBe(initial - replay - 1)
      await page.evaluate(game => {
        const { scene } = window.sceneManager.instance
        const sample = window.previousMatch = { scene, player: scene.player, world: scene.world, fired: false }
        scene.session.gameplay.after(1, () => {
          sample.fired = true
        })
        if (game === 'uprising') {
          scene.draw()
          sample.picture = scene.battlefield.firstPicture
          sample.image = scene.battlefield.ground.earth
          sample.terrain = scene.terrain
          scene.score[1] = 1
          scene.roundWinner = 1
          scene.nextRound()
          scene.terrain.blast(90)
        } else {
          sample.disposals = 0
          const ground = game === 'rajlovac' ? scene.airfieldSurfaces.terrain.ground
            : game === 'kraljevo' ? scene.valleyFloor.ground : scene.landscape[1]
          const { geometry } = ground
          geometry.addEventListener('dispose', () => {
            sample.disposals++
          })
          if (game === 'rajlovac') {
            scene.alarmed = true
            sample.aircraft = scene.aircraft
          } else if (game === 'kraljevo') {
            sample.body = ground.userData.body
            const [pointer, bag] = scene.layout.bags.entries().next().value
            sample.bag = bag
            sample.bagPosition = bag.position.clone()
            scene.physics.remove(bag)
            scene.layout.bags.delete(pointer)
            scene.layout.cover.splice(scene.layout.cover.indexOf(bag), 1)
            sample.nativeCount = scene.physics.nativeCount
          } else scene.wave = 2
        }
        scene.defeat('Test defeat')
      }, game)

      await page.locator('#play-again').evaluate(button => {
        button.click()
        button.click()
      })
      await waitForScene(page)
      await expect(start).toBeVisible()
      expect(await balance(page)).toBe(initial - replay - 1)
      const checks = await page.evaluate(async game => {
        const { scene } = window.sceneManager.instance
        const old = window.previousMatch
        const common = scene !== old.scene && scene.world !== old.world && old.scene.session.state === 'disposed'
          && scene.session.state === 'ready' && !old.fired
        if (game === 'uprising') return {
          common,
          reused: Boolean(old.picture) && scene.battlefield.firstPicture === old.picture && scene.battlefield.ground.earth === old.image,
          reset: scene.battlefield.place.place.name === 'Grahovo' && scene.round === 1 && scene.score.every(n => n === 0)
            && scene.turns.active === 0 && scene.terrain !== old.terrain && scene.battlefield.ground.cuts.length === 0,
        }
        if (game === 'rajlovac') return {
          common,
          reused: scene.airfieldSurfaces.terrain === old.scene.airfieldSurfaces.terrain
            && scene.airfieldSurfaces.runwayMesh === old.scene.airfieldSurfaces.runwayMesh
            && scene.airfieldSurfaces.bunkers === old.scene.airfieldSurfaces.bunkers && old.disposals === 0,
          reset: !scene.alarmed && scene.player !== old.player && scene.aircraft !== old.aircraft
            && scene.airfieldSurfaces.bunkers.every(bunker => scene.solids.includes(bunker)),
        }
        if (game === 'drvar') return {
          common,
          reused: scene.landscape === old.scene.landscape && old.disposals === 0,
          reset: scene.wave === 0 && scene.player !== old.player && scene.enemies.length === 0,
        }
        const { Ammo } = await import('/core3d/physics/index.js')
        const { x, y, z } = old.bagPosition
        const from = new Ammo.btVector3(x, y + 2, z), to = new Ammo.btVector3(x, y, z)
        const contact = new Ammo.ClosestRayResultCallback(from, to)
        scene.physics.physicsWorld.rayTest(from, to, contact)
        const bag = contact.hasHit() && scene.layout.bags.get(Ammo.getPointer(contact.get_m_collisionObject()))
        Ammo.destroy(contact)
        Ammo.destroy(from)
        Ammo.destroy(to)
        return {
          common,
          reused: scene.valleyFloor === old.scene.valleyFloor && old.disposals === 0,
          reset: scene.physics !== old.scene.physics && old.scene.physics.nativeCount === 0
            && scene.valleyFloor.ground.userData.body !== old.body && Boolean(bag)
            && bag !== old.bag && bag.parent === scene.scene && scene.layout.cover.includes(bag)
            && scene.physics.nativeCount > 0 && scene.physics.nativeCount < old.nativeCount,
        }
      }, game)
      expect(checks).toEqual({ common: true, reused: true, reset: true })
      if (game === 'rajlovac') expect(bunkerLoads).toBe(1)
    }

    await page.evaluate(() => {
      location.hash = ''
    })
    await page.waitForFunction(() => window.sceneManager.instance.scene === null)
    expect(await page.evaluate(game => game === 'uprising' ? window.previousMatch.picture.width === 0
      : window.previousMatch.disposals === 1, game)).toBe(true)
    expect(problems).toEqual([])
  })

const staticResource = {
  'crveni-krst': 'snowGrain',
  kozara: 'ground',
  ostrelj: 'terrain',
  bihac: 'floor',
  jablanica: 'canyonSurfaces',
  dalmatia: 'landscape',
  ratweek: 'paintColumns',
}

for (const path of Object.keys(games).filter(path => !verifiedScenery.includes(path)))
  test(`${path} reuses prepared assets without carrying the old match into Play Again`, async({ page }) => {
    const problems = watchProblems(page)
    if (path === 'ostrelj') await page.addInitScript(() => {
      localStorage.setItem('partisan-games-settings', JSON.stringify({ ostreljIntroSeen: true }))
    })
    await page.goto(`/#${path}`)
    await waitForScene(page)
    const start = page.locator('#start-screen').locator('#start, #jedan-igrac, input[type="image"]:visible').first()
    const initial = await balance(page)
    const { hasStartScreen, paid } = await page.evaluate(() => {
      const { scene } = window.sceneManager.instance
      return { hasStartScreen: scene.hasStartScreen, paid: scene.hasStartScreen && !scene.free }
    })
    if (path === 'ostrelj') await page.getByRole('button', { name: 'Skip intro' }).click()
    if (hasStartScreen) await start.click()
    await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running')
    expect(await balance(page)).toBe(initial - Number(paid))

    await page.evaluate(() => {
      const { scene } = window.sceneManager.instance
      window.previousMatch = scene
      scene.defeat('Test defeat')
    })
    await page.locator('#play-again').click()
    await waitForScene(page)
    expect(await balance(page)).toBe(initial - Number(paid))

    const checks = await page.evaluate(resource => {
      const { scene } = window.sceneManager.instance
      const previous = window.previousMatch
      const fresh = previous.session.state === 'disposed' && scene.world !== previous.world
        && scene.session !== previous.session && (!scene.player || scene.player !== previous.player)
      const ready = scene.session.state === (scene.hasStartScreen ? 'ready' : 'running')
      if (scene.physics && previous.physics && (scene.physics === previous.physics || previous.physics.nativeCount !== 0))
        return { fresh: false, ready, retained: false }
      if (resource) return { fresh, ready, retained: Boolean(scene[resource]) && scene[resource] === previous[resource] }
      if (scene.route?.raster) return { fresh, ready, retained: scene.route.raster === previous.route.raster }
      const shared = [...previous.gameAssets.images].some(([url, img]) => img.complete && img.naturalWidth
        && scene.gameAssets.images.get(url) === img)
      return { fresh, ready, retained: shared }
    }, staticResource[path] ?? null)
    expect(checks).toEqual({ fresh: true, ready: true, retained: true })

    if (hasStartScreen) await start.click()
    await page.waitForFunction(() => window.sceneManager.instance.scene.session.state === 'running')
    expect(await balance(page)).toBe(initial - 2 * Number(paid))
    if (path === 'trieste') {
      await page.evaluate(() => {
        window.trieste = window.sceneManager.instance.scene
        location.hash = 'krupanj'
      })
      await waitForScene(page)
      expect(await page.evaluate(() => {
        const { scene } = window.sceneManager.instance
        return window.trieste.session.state === 'disposed' && scene.gameAssets.images !== window.trieste.gameAssets.images
      })).toBe(true)
    }
    await page.evaluate(() => {
      location.hash = ''
    })
    await page.waitForFunction(() => window.sceneManager.instance.scene === null)
    expect(problems).toEqual([])
  })
