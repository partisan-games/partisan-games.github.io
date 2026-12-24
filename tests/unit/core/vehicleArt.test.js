import { test, before, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadAtlas } from '../helpers/atlas.js'

let Tank, tankKinds, TankSprite, sideProjection, vehicleArt, GameClock, looks
const context = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() {} }

before(async() => {
  createPageElements()
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  ;({ default: Tank, tankKinds } = await import('/core/gameplay/bodies/vehicles/Tank.js'))
  ;({ default: TankSprite } = await import('/core/actor/vehicles/TankSprite.js'))
  ;({ sideProjection } = await import('/core/actor/projection.js'))
  ;({ default: vehicleArt } = await import('/core/actor/vehicles/vehicleArt.js'))
  ;({ default: GameClock } = await import('/core/runtime/GameClock.js'))
  looks = await import('/core/actor/vehicles/tankLooks.js')
})

for (const [name, kindName, artName, width, height, yaw] of [
  ['partisan', 'partisan', 'partisanTank', 300, 129, 0],
  ['Panzer IV', null, 'panzerIV', 233, 96, Math.PI],
  ['Somua', 'somua', 'somuaS35', 379, 166, Math.PI],
  ['M15/42', null, 'm15', 202, 102, Math.PI],
  ['StuG III', null, 'stug', 216, 89, Math.PI],
  ['Hotchkiss', null, 'hotchkiss', 169, 88, Math.PI],
]) test(`${name} tank view fits the atlas to the body and rolls both ways`, t => {
  const look = kindName ? null : looks[artName]
  const kind = look?.kind ?? tankKinds[kindName]
  const art = look?.art ?? vehicleArt[artName]
  assert.equal(art.gutter, 4)
  const projection = sideProjection({ pxPerMeter: 22, groundY: 300 })
  const tank = new Tank({ kind, yaw, x: 20, clock: new GameClock() })
  const view = new TankSprite(tank, { art, barrel: { src: 'barrel.png' }, projection })
  loadAtlas(view, (width + 8) * 4, (height + 8) * (art.wreckRow === undefined ? 6 : 7))
  assert.deepEqual([view.width, view.height, view.y], [kind.size.length * 22, kind.size.height * 22, 300],
    'a loaded atlas keeps the body size before the game moves anything')
  const draws = []
  t.mock.method(context, 'drawImage', (...args) => draws.push(args))
  const roll = (way, dt) => {
    tank.vx = way * 2
    tank.update(dt)
    view.update(dt)
    view.render(context)
  }
  roll(tank.forward, .16)
  assert.deepEqual(draws.at(-1).slice(1, 5), [width + 12, height + 12, width, height])
  assert.equal(draws.at(-2)[2], (height + 8) * 3 + 4, 'forward turret over the rolling hull')
  tank.aimAt({ x: tank.x - tank.forward * 12, y: tank.y })
  view.render(context)
  assert.equal(draws.at(-2)[2], (height + 8) * 5 + 4, 'only the turret switches to its opposite side')
  assert.deepEqual(draws.at(-1).slice(1, 5), [width + 12, height + 12, width, height])
  const { clipTime } = view
  view.update(0)
  assert.equal(view.clip, 'drive', 'the first zero-time tick after resuming preserves the pose')
  assert.equal(view.clipTime, clipTime, 'pause/resume preserves the held drive phase')
  view.clipTime = 0
  roll(-tank.forward, .16)
  assert.deepEqual(draws.at(-1).slice(1, 5), [(width + 8) * 3 + 4, height + 12, width, height])
  roll(0, .1)
  assert.equal(draws.at(-1)[2], 4, 'stopping uses the padded static idle row')
  loadAtlas(view.armorHits, width, height)
  tank.takeHit(10)
  assert.equal(tank.shoot(), true)
  view.update(0)
  assert.equal(view.flash.visible, true)
  assert.deepEqual([view.flash.x, view.flash.y], Object.values(projection.point(tank.muzzle)))
  roll(tank.forward, .16)
  assert.equal(draws.at(-1)[0], view.armorHits.image)
  assert.equal(draws.at(-2)[2], height + 12, 'damage is drawn over the moving track frame')
  tank.setState('dead')
  tank.update(1)
  view.update(1)
  assert.equal(view.flash.visible, false)
  assert.equal(view.clip, 'idle')
  assert.equal(view.frameIndex, 0)
  if (art.wreckRow !== undefined) {
    const before = [view.width, view.height, view.y]
    view.flammable = false
    view.render(context)
    assert.deepEqual(draws.at(-1).slice(1, 5), [4, (height + 8) * 6 + 4, width, height])
    assert.deepEqual([view.width, view.height, view.y], before, 'padding does not resize embedded wrecks')
  }
})

test('a tank barrel leads with its mouth: art pointing left is mirrored, never turned upside down', () => {
  const projection = sideProjection({ pxPerMeter: 22, groundY: 300 })
  for (const [kind, yaw, facing, flips] of [['partisan', 0, 1, []], ['german', Math.PI, -1, [['scale', -1, 1]]]]) {
    const tank = new Tank({ kind: tankKinds[kind], yaw, x: 20, clock: new GameClock() })
    const view = new TankSprite(tank, { art: vehicleArt.partisanTank, barrel: { src: 'barrel.png', facing }, projection })
    loadAtlas(view.barrel, 194, 28)
    const calls = []
    const ctx = { save() {}, restore() {}, translate() {},
      drawImage: (image, ...source) => calls.push(['draw', Math.sign(source[4])]),
      rotate: angle => calls.push(['rotate', angle]), scale: (...args) => calls.push(['scale', ...args]) }
    view.barrel.render(ctx)
    assert.deepEqual(calls, [['rotate', projection.angle(yaw, tank.elevation)], ...flips, ['draw', facing < 0 ? -1 : 0]], kind)
  }
})

test('a tank view mirrors its art only when the body faces the other way than the art points', () => {
  const projection = sideProjection({ pxPerMeter: 22, groundY: 300 })
  const flip = (yaw, facing) => new TankSprite(new Tank({ yaw, clock: new GameClock() }),
    { art: looks.panzerIV.art, facing, barrel: { src: 'barrel.png' }, projection }).flipY
  assert.deepEqual([flip(Math.PI, -1), flip(0, -1), flip(0, 1), flip(Math.PI, 1)], [1, -1, 1, -1])
})

test('the Hummel catalogue drives with the game atlas and stops on one still frame', async t => {
  const { vehicles } = await import('/catalog/stories/franjoKluz.js')
  const { create } = vehicles.find(({ id }) => id === 'hummel')
  let view
  const projection = sideProjection({ pxPerMeter: 40, groundY: 400 })
  const stage = { width: 800, groundY: 400, cameraX: 0, cameraY: 0, projection,
    add(_body, sprite) {
      view = sprite
    } }
  const body = create(stage, 1)
  loadAtlas(view, 1312, 336)
  const frames = []
  t.mock.method(context, 'drawImage', (_image, x, y) => frames.push([x, y]))
  body.setState('move')
  for (let i = 0; i < 4; i++) {
    body.update(.16)
    view.update(.16)
    view.render(context)
  }
  assert.deepEqual(frames, [[332, 172], [660, 172], [988, 172], [4, 172]])
  body.setState('idle')
  for (let i = 0; i < 2; i++) {
    body.update(.3)
    view.update(.3)
    view.render(context)
  }
  assert.deepEqual(frames.slice(-2), [[4, 4], [4, 4]])
})

test('regular 2D catalogue vehicles can switch from a burning wreck to scenery', async() => {
  const modules = await Promise.all(['syrmianFront', 'franjoKluz', 'trieste'].map(name => import(`/catalog/stories/${name}.js`)))
  const { default: Flame } = await import('/core/actor/effects/Flame.js')
  const projection = sideProjection({ pxPerMeter: 40, groundY: 400 })
  for (const { id, create, way } of modules.flatMap(module => module.vehicles)) {
    let view
    const stage = { width: 800, groundY: 400, cameraX: 0, cameraY: 0, projection, controllers: [],
      session: { clock: new GameClock() },
      add(_body, sprite) {
        view = sprite
      },
    }
    const body = create(stage, way)
    view.flame = new Flame()
    assert.ok(body.states.includes('wreck'), id)
    body.setState('dead')
    view.update(.1)
    assert.equal(view.burning, true, id)
    assert.ok(view.flame.sparks.length, id)
    body.setState('wreck')
    body.setState('move')
    const { x } = body
    body.update(.1)
    view.update(.1)
    assert.equal(body.state, 'wreck', id)
    assert.equal(body.health.current, 0, id)
    assert.equal(body.x, x, id)
    assert.equal(view.burning, false, id)
    assert.equal(view.flame.sparks.length, 0, id)
  }
})
