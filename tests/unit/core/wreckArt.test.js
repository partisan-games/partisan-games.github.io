import { test, before, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadAtlas } from '../helpers/atlas.js'

const context = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() {} }

let wreckFor, bodyImage, Tank, tankKinds, TankSprite, vehicleArt, AntiTankGun, AntiTankGunSprite, Bunker, bunkerKinds,
  BunkerSprite, Vehicle, vehicleKinds, VehicleSprite, kinds, Flak, FlakSprite, projection, GameSession

before(async() => {
  createPageElements()
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  ;({ wreckFor, bodyImage } = await import('/core/actor/sprites/wreckView.js'))
  ;({ default: Tank, tankKinds } = await import('/core/gameplay/bodies/vehicles/Tank.js'))
  TankSprite = (await import('/core/actor/vehicles/TankSprite.js')).default
  vehicleArt = (await import('/core/actor/vehicles/vehicleArt.js')).default
  AntiTankGun = (await import('/core/gameplay/bodies/artillery/AntiTankGun.js')).default
  AntiTankGunSprite = (await import('/core/actor/artillery/AntiTankGunSprite.js')).default
  ;({ default: Bunker, bunkerKinds } = await import('/core/gameplay/bodies/artillery/Bunker.js'))
  BunkerSprite = (await import('/core/actor/artillery/BunkerSprite.js')).default
  ;({ groundUnitLooks: kinds } = await import('/core/actor/groundUnitLooks.js'))
  ;({ default: Vehicle, vehicleKinds } = await import('/core/gameplay/bodies/vehicles/Vehicle.js'))
  VehicleSprite = (await import('/core/actor/vehicles/VehicleSprite.js')).default
  Flak = (await import('/core/gameplay/bodies/artillery/Flak.js')).default
  FlakSprite = (await import('/core/actor/artillery/FlakSprite.js')).default
  projection = (await import('/core/actor/projection.js')).sideProjection({ pxPerMeter: 22, groundY: 500 })
  GameSession = (await import('/core/runtime/GameSession.js')).default
})

function readyWreck(body, width) {
  const image = wreckFor(body.image.src)
  assert.ok(image, `${body.image.src} has its own wreck`)
  Object.defineProperties(image, { complete: { value: true, configurable: true }, naturalWidth: { value: width, configurable: true } })
  return image
}

test('downed side-view fighters and dive bombers keep their damaged burning airframes grounded in either direction', async t => {
  const { default: Fighter } = await import('/core/gameplay/bodies/aircraft/Fighter.js')
  const { default: FighterSprite } = await import('/core/actor/aircraft/FighterSprite.js')
  const { default: DiveBomber } = await import('/core/gameplay/bodies/aircraft/DiveBomber.js')
  const { default: DiveBomberSprite } = await import('/core/actor/aircraft/DiveBomberSprite.js')
  for (const [Aircraft, View, width, height] of [[Fighter, FighterSprite, 404, 132], [DiveBomber, DiveBomberSprite, 400, 148]])
    for (const way of [-1, 1]) {
      const session = new GameSession()
      t.after(() => session.dispose())
      const body = new Aircraft({ clock: session.clock, x: 10, y: 15, groundAt: () => 2 })
      body.face(way)
      body.vx = way * 12
      body.vy = 0
      const view = new View(body, { projection })
      loadAtlas(view, width, height)
      loadAtlas(view.damageArt, width, height)
      Object.defineProperty(view.damageArt.image, 'complete', { value: true, configurable: true })
      const burst = t.mock.method(view.burst, 'start', () => {})
      const fires = []
      view.flame = { update() {}, render: () => fires.push([view.flame.x, view.flame.y]) }
      const draws = []
      const drawContext = { ...context, drawImage: image => draws.push(image) }
      const size = [view.width, view.height]
      body.takeHit(body.health.maximum)
      view.update(0)
      assert.equal(view.picture, view.damageArt.image, 'death must not restore the intact painting')
      if (view.propeller) assert.equal(view.propeller.visible, true, 'the propeller remains on the falling aircraft')
      const blades = view.propellers && t.mock.method(view.propellers, 'renderLocal', () => {})
      if (blades) view.drawOver(drawContext)
      for (let i = 0; i < 100 && !body.crashed; i++) {
        body.update(.1)
        view.update(.1)
      }
      assert.equal(body.crashed, true)
      assert.equal(burst.mock.callCount(), 1)
      assert.equal(view.visible, true)
      if (view.propeller) assert.equal(view.propeller.visible, false, 'the crashed engine no longer spins above the wreck')
      assert.equal(view.angle, 0)
      const { art } = view.damageArt
      const bottom = view.y + (art.bounds[3] / art.height - .5) * view.height
      assert.ok(Math.abs(bottom - projection.point(body).y) < 1e-9, 'visible airframe rests on the impact ground')
      assert.deepEqual([view.width, view.height], size)
      for (let i = 0; i < 30 && !body.settled; i++) {
        body.update(.1)
        view.update(.1)
      }
      assert.equal(body.settled, true)
      const resting = [body.x, body.y, view.x, view.y, view.angle]
      for (let i = 0; i < 120; i++) {
        body.update(.1)
        view.update(.1)
      }
      view.render(drawContext)
      assert.deepEqual([body.x, body.y, view.x, view.y, view.angle], resting)
      assert.equal(draws[0], view.damageArt.image)
      assert.equal(fires.length, 1, 'the damaged grounded airframe keeps burning')
      if (blades) assert.equal(blades.mock.callCount(), 1, 'the propeller layer is not drawn after impact')
      assert.equal(burst.mock.callCount(), 1, 'impact does not repeat')
    }
})

test('the Potez propeller sits on its hub before the game has run a frame, as behind the start screen', async t => {
  const { default: Potez } = await import('/core/gameplay/bodies/aircraft/Potez.js')
  const { default: PotezSprite } = await import('/core/actor/aircraft/PotezSprite.js')
  const session = new GameSession()
  t.after(() => session.dispose())
  const view = new PotezSprite(new Potez({ clock: session.clock, x: 10, y: 60 }), { projection })
  loadAtlas(view, 400, 173)
  const placed = { x: view.propeller.x, y: view.propeller.y }
  view.update(0)
  assert.deepEqual(placed, { x: view.propeller.x, y: view.propeller.y })
})

test('both Potez markings keep their airframe while falling and show a level wreck only after impact', async t => {
  const { default: Potez } = await import('/core/gameplay/bodies/aircraft/Potez.js')
  const { default: PotezSprite, markings } = await import('/core/actor/aircraft/PotezSprite.js')
  const session = new GameSession()
  t.after(() => session.dispose())
  const draws = []
  t.mock.method(context, 'drawImage', (...args) => draws.push(args))
  for (const src of Object.values(markings)) {
    const body = new Potez({ clock: session.clock, x: 10, y: 60 })
    const view = new PotezSprite(body, { src, projection })
    loadAtlas(view, 400, 173)
    Object.defineProperties(view.crew.image, { naturalWidth: { value: 1600 }, naturalHeight: { value: 173 } })
    view.update(0)
    const geometry = [view.width, view.height]
    const wreck = readyWreck(view, 400)
    assert.equal(view.picture, view.image, 'a living plane keeps its intact airframe')
    body.setState('dead')
    view.update(0)
    view.flammable = false
    assert.equal(body.state, 'falling')
    assert.equal(view.picture, view.image, 'the airframe does not become a ground wreck in mid-air')
    assert.equal(view.propeller.visible, true)
    assert.equal(view.rearGunPart.visible, true)
    for (let i = 0; i < 600 && !body.wrecked; i++) {
      body.update(1 / 60)
      view.update(1 / 60)
    }
    assert.equal(body.wrecked, true)
    assert.equal(view.picture, wreck, 'impact selects the correct marked wreck')
    for (let i = 0; i < 60; i++) {
      body.update(1 / 60)
      view.update(1 / 60)
    }
    const before = draws.length
    view.render(context)
    assert.ok(draws.slice(before).some(args => args[0] === wreck), src)
    assert.ok(!draws.slice(before).some(args => args[0] === view.crew.image), 'dead crew never breathes over the wreck')
    assert.equal(view.propeller.visible, false)
    assert.equal(view.rearGunPart.visible, false)
    assert.deepEqual([view.width, view.height], geometry)
    assert.equal(view.angle, 0)
    assert.ok(Math.abs(view.y + view.height / 2 - 500) < 1e-9, 'the level wreck rests on the visible ground')
  }
})

test('a tank wreck uses one complete frame, keeps the body size and hides its barrel', t => {
  const session = new GameSession()
  t.after(() => session.dispose())
  const tank = new Tank({ kind: tankKinds.partisan, clock: session.clock, x: 10, y: 1.45 })
  const view = new TankSprite(tank, { art: vehicleArt.partisanTank, barrel: { src: 'barrel.png' }, projection })
  loadAtlas(view, 1200, 258)
  const before = [view.width, view.height, view.y]
  const wreck = readyWreck(view, 300)
  const draws = []
  t.mock.method(context, 'drawImage', (...args) => draws.push(args))
  tank.setState('dead')
  view.update(0)
  view.flammable = false
  view.render(context)
  assert.equal(draws.at(-1)[0], wreck)
  assert.deepEqual(draws.at(-1).slice(1, 5), [0, 0, 300, 129])
  assert.deepEqual([view.width, view.height, view.y], before)
  const barrelDraws = draws.length
  view.barrel.render(context)
  assert.equal(draws.length, barrelDraws, 'the wreck has no barrel')
})

test('all four Kluz vehicles draw their own wreck on the unchanged live ground anchor', t => {
  const draws = []
  t.mock.method(context, 'drawImage', (...args) => draws.push(args))
  for (const name of ['truck', 'legionTruck', 'tank', 'train']) {
    const kind = vehicleKinds[name]
    const body = new Vehicle({ kind, x: 14, y: kind.size.height / 2 })
    const view = new VehicleSprite(body, { ...kinds[name], projection })
    const { width, height } = view.art.frame
    loadAtlas(view, width * 4, height * 2)
    const wreck = readyWreck(view, width)
    view.flammable = false
    view.update(0)
    view.render(context)
    const destination = draws.at(-1).slice(5)
    body.setState('dead')
    view.update(0)
    view.render(context)
    assert.equal(draws.at(-1)[0], wreck)
    assert.deepEqual(draws.at(-1).slice(1, 5), [0, 0, width, height])
    assert.deepEqual(draws.at(-1).slice(5), destination)
    assert.ok(Math.abs(view.y + view.height / 2 - 500) < 1e-9)
  }
})

test('the Za Trst gun and both bunkers draw their own wreck at their live size', t => {
  const session = new GameSession()
  t.after(() => session.dispose())
  const draws = []
  t.mock.method(context, 'drawImage', (...args) => draws.push(args))
  const gun = new AntiTankGun({ clock: session.clock, x: 10, y: .73, yaw: Math.PI })
  const views = [[gun, new AntiTankGunSprite(gun, { projection }), 233]]
  for (const [kind, width] of [['house', 856], ['pillbox', 492]]) {
    const bunker = new Bunker({ kind: bunkerKinds[kind], clock: session.clock, x: 10, y: 3, yaw: Math.PI })
    const view = new BunkerSprite(bunker, { kind, projection })
    const { height } = view.damageArt.art
    loadAtlas(view, width, height)
    loadAtlas(view.damageArt, width, height)
    Object.defineProperty(view.damageArt.image, 'complete', { value: true })
    const geometry = [view.width, view.height, view.x, view.y]
    const muzzle = projection.point(bunker.muzzle)
    assert.equal(bodyImage(view), view.image)
    bunker.takeHit(bunker.health.maximum * .4)
    view.update(0)
    assert.equal(bodyImage(view), view.damageArt.image)
    assert.deepEqual([view.width, view.height, view.x, view.y], geometry)
    assert.deepEqual(projection.point(bunker.muzzle), muzzle)
    views.push([bunker, view, width])
  }
  for (const [body, view, width] of views) {
    const wreck = readyWreck(view, width)
    const geometry = [view.width, view.height, view.y]
    view.flammable = false
    body.setState('dead')
    view.update(0)
    view.render(context)
    assert.equal(draws.find(args => args[0] === wreck) !== undefined, true)
    assert.deepEqual([view.width, view.height, view.y], geometry)
  }
})

test('destroying a Flak removes its operational tube and flash while preserving the base dimensions', t => {
  const session = new GameSession()
  t.after(() => session.dispose())
  const gun = new Flak({ clock: session.clock, x: 10, y: 2.08 })
  const view = new FlakSprite(gun, { projection, camera: { cameraX: 0, cameraY: 0 } })
  loadAtlas(view, 204, 122)
  const wreck = readyWreck(view, 204)
  const geometry = [view.width, view.height, view.y]
  gun.setState('dead')
  view.update(0)
  assert.equal(bodyImage(view), wreck)
  assert.equal(view.barrel.visible, false)
  assert.equal(view.muzzleFlash.visible, false)
  assert.deepEqual([view.width, view.height, view.y], geometry)
})

test('the player boat draws damage and then its wreck at the same size and bow position', async t => {
  const session = new GameSession()
  t.after(() => session.dispose())
  const { default: Boat } = await import('/core/gameplay/bodies/boats/Boat.js')
  const { default: BoatSprite } = await import('/core/actor/boats/BoatSprite.js')
  const { topProjection } = await import('/core/actor/projection.js')
  const boat = new Boat({ clock: session.clock })
  const view = new BoatSprite(boat, { projection: topProjection({ pxPerMeter: 10 }) })
  loadAtlas(view, 710, 304)
  loadAtlas(view.damageArt, 710, 304)
  Object.defineProperty(view.damageArt.image, 'complete', { value: true })
  const wreck = readyWreck(view, 710)
  const size = [view.width, view.height]
  const bow = view.projection.point(boat.muzzle)
  assert.deepEqual(size, [71, 30.4])
  assert.equal(bodyImage(view), view.image)
  boat.takeHit(boat.health.maximum * .6)
  view.update(0)
  assert.equal(bodyImage(view), view.damageArt.image)
  boat.setState('dead')
  view.update(0)
  assert.equal(bodyImage(view), wreck)
  assert.deepEqual([view.width, view.height], size)
  assert.deepEqual(view.projection.point(boat.muzzle), bow)
})

test('registered damage pictures appear before smoke, clear on repair, and retain the heavy stage', async() => {
  createPageElements()
  const { damageBySource } = await import('/core/actor/soldiers/reinforcementArt.js')
  const { default: Body } = await import('/core/gameplay/bodies/Body.js')
  const { default: BodySprite } = await import('/core/actor/sprites/BodySprite.js')
  const { default: DamageSmoke } = await import('/core/actor/effects/DamageSmoke.js')
  for (const src of Object.keys(damageBySource)) {
    const body = new Body({ health: 100, states: { idle: {}, dead: {} } })
    const view = new BodySprite(body, src, { projection })
    for (const art of [view.damageArt, view.heavyArt].filter(Boolean)) {
      loadAtlas(art, art.art.width, art.art.height)
      Object.defineProperty(art.image, 'complete', { value: true, configurable: true })
    }
    const smoke = view.children.find(child => child instanceof DamageSmoke)
    body.takeHit(40)
    assert.equal(bodyImage(view), view.image, src + ': intact at 60%')
    body.takeHit(5)
    assert.equal(bodyImage(view), view.damageArt.image, src + ': painted damage at 55%')
    assert.equal(smoke.active, false, src + ': no smoke at 55%')
    body.takeHit(5)
    assert.equal(smoke.active, false, src + ': no smoke at 50%')
    body.takeHit(5)
    assert.equal(smoke.active, true, src + ': smoke below 50%')
    body.takeHit(21)
    assert.equal(bodyImage(view), view.heavyArt?.image ?? view.damageArt.image, src + ': heavy damage retained')
    body.health.reset()
    assert.equal(bodyImage(view), view.image, src + ': repaired picture')
    assert.equal(smoke.active, false, src + ': repaired smoke')
  }
})

test('custom vehicle and aircraft atlases show damage before their smoke without changing death or repair, a plane of one picture as it is', async t => {
  createPageElements()
  const { default: Body } = await import('/core/gameplay/bodies/Body.js')
  const { default: RoadVehicleSprite, roadVehicleArt } = await import('/core/actor/vehicles/RoadVehicleSprite.js')
  const { default: GunCarrierSprite, gunCarrierPictures } = await import('/core/actor/vehicles/GunCarrierSprite.js')
  const { default: PictureAircraftSprite, aircraftPictures } = await import('/core/actor/aircraft/PictureAircraftSprite.js')
  const { default: DamageSmoke } = await import('/core/actor/effects/DamageSmoke.js')
  const views = [
    ...Object.keys(roadVehicleArt).map(id => body => new RoadVehicleSprite(body, { id, projection })),
    ...Object.values(gunCarrierPictures).map(picture => body => new GunCarrierSprite(body, { picture, projection })),
    ...Object.values(aircraftPictures).map(picture => body => new PictureAircraftSprite(body, { picture, projection })),
  ]
  for (const create of views) {
    const body = new Body({ health: 100, states: { idle: {}, dead: {} } })
    body.shotsFired = body.gunPitch = 0
    const view = create(body)
    view.flammable = false
    const clips = []
    t.mock.method(view.sheet, 'drawLocal', (ctx, actor, clip) => clips.push(clip))
    const smoke = view.children.find(child => child instanceof DamageSmoke)
    // a plane drawn in one picture shows it in every pose
    const drawn = clip => view.sheet.art.clips?.[clip] === undefined && view.sheet.art.clips?.idle ? 'idle' : clip
    for (const [amount, clip, smoking] of [[40, 'idle', false], [5, 'damaged', false], [10, 'damaged', true]]) {
      body.takeHit(amount)
      view.render(context)
      assert.equal(clips.at(-1), drawn(clip), view.image.src)
      assert.equal(smoke.active, smoking)
    }
    body.health.reset()
    view.render(context)
    assert.equal(clips.at(-1), 'idle')
    body.takeHit(100)
    view.render(context)
    assert.equal(clips.at(-1), drawn('dead'))
    assert.equal(smoke.active, false)
  }
})
