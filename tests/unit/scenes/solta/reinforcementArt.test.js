import { before, test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import { loadAtlas } from '../../helpers/atlas.js'
import { hits } from '/core/gameplay/durability.js'

const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() {},
  beginPath() {}, arc() {}, fill() {} }
let Body, BodySprite, World, sideProjection, bodyImage, actorArt, damageBySource, SeaMine
let SideSoldier, sideSoldiers, SideSoldierSprite, spriteArt, GameClock
let ActorAtlas, GunCarrier, gunCarrierKinds

const loaded = (view, width, height) => {
  loadAtlas(view, width, height)
  Object.defineProperty(view.image, 'complete', { value: true, configurable: true })
}

before(async() => {
  createPageElements()
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  ;({ default: Body } = await import('/core/gameplay/bodies/Body.js'))
  ;({ default: BodySprite } = await import('/core/actor/sprites/BodySprite.js'))
  ;({ default: World } = await import('/core/World.js'))
  ;({ sideProjection } = await import('/core/actor/projection.js'))
  ;({ bodyImage } = await import('/core/actor/sprites/wreckView.js'))
  ;({ actorArt, damageBySource } = await import('/core/actor/soldiers/reinforcementArt.js'))
  ;({ default: SeaMine } = await import('/core/gameplay/bodies/boats/SeaMine.js'))
  ;({ default: SideSoldier, sideSoldiers } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js'))
  ;({ default: SideSoldierSprite } = await import('/core/actor/soldiers/SideSoldierSprite.js'))
  ;({ default: spriteArt } = await import('/core/actor/soldiers/spriteArt.js'))
  ;({ default: GameClock } = await import('/core/runtime/GameClock.js'))
  ;({ default: ActorAtlas } = await import('/core/actor/sprites/ActorAtlas.js'))
  ;({ default: GunCarrier, gunCarrierKinds } = await import('/core/gameplay/bodies/vehicles/GunCarrier.js'))
})

test('propellers and the turret are separate live layers and disappear on the held wreck pose', t => {
  const draws = []
  t.mock.method(ctx, 'drawImage', (...args) => draws.push(args))
  for (const id of ['he111', 'storch', 'sdkfz222', 'motorcycle']) {
    const art = actorArt[id]
    const sheet = new ActorAtlas(art)
    loaded(sheet, art.width * 4, art.height * 6)
    for (const layer of sheet.layers)
      if (layer.view) loaded(layer.view, layer.frame[0] * layer.frames, layer.frame[1])
    draws.length = 0
    sheet.drawLocal(ctx, { width: 240, height: 100 }, 'idle', .2)
    assert.equal(draws.length, 2, id + ': body plus separate attachment')
    assert.equal(draws[1][0], sheet.layers[0].view?.image ?? sheet.image)
    draws.length = 0
    sheet.drawLocal(ctx, { width: 240, height: 100 }, 'dead', 100)
    assert.equal(draws.length, 1, id + ': no propeller or turret on the wreck')
    assert.equal(draws[0][2], art.clips.dead.row * art.height)
  }
})

for (const [kindId, artId] of [['armoredCar', 'sdkfz222'], ['motorcycle', 'motorcycle']])
  test(`the rotating ${kindId} barrel, muzzle and projectile direction agree in both directions`, () => {
    const kind = gunCarrierKinds[kindId]
    const art = actorArt[artId]
    const layer = art.layers[0]
    const [left, top, right, bottom] = art.bounds
    const sx = kind.size.length / (right - left), sy = kind.size.height / (bottom - top)
    const vx = (art.muzzlePoint[0] - layer.anchor[0]) * sx
    const vy = (art.muzzlePoint[1] - layer.anchor[1]) * sy
    for (const yaw of [0, Math.PI]) {
      const body = new GunCarrier({ kind, x: 20, y: 3, yaw, clock: new GameClock() })
      body.aimAt({ x: body.x + body.forward * 20, y: 8 })
      const angle = -body.gunPitch * art.facing
      const screenX = (layer.mount[0] - (left + right) / 2) * sx + vx * Math.cos(angle) - vy * Math.sin(angle)
      const screenY = (layer.mount[1] - (top + bottom) / 2) * sy + vx * Math.sin(angle) + vy * Math.cos(angle)
      assert.ok(Math.abs(body.muzzle.x - body.x - screenX * body.forward * art.facing) < 1e-9)
      assert.ok(Math.abs(body.muzzle.y - body.y + screenY) < 1e-9)
      const origin = body.muzzle, target = body.aimPoint
      const pitch = Math.atan2(target.y - origin.y, Math.abs(target.x - origin.x))
      const baseline = Math.atan2(kind.gun.barrel.above, kind.gun.barrel.ahead)
      assert.ok(Math.abs(pitch - body.gunPitch - baseline) < 1e-9)
    }
  })

test('a hit is a finite view reaction, freezes at zero time, and never overrides death or changes the collider', t => {
  const body = new SideSoldier({ kind: sideSoldiers.rifleman, x: 10, clock: new GameClock() })
  const projection = sideProjection({ pxPerMeter: 22, groundY: 300 })
  const art = Object.values(spriteArt).find(item => item.src === 'game-ready/vojnici/nemacki-strelac-sprites.webp')
  const view = new SideSoldierSprite(body, { art, projection })
  const world = new World()
  world.add(body, view)
  t.after(() => world.end())
  loaded(view.sheets[0], 1984, 1180)
  const collider = { ...body.size }
  const draws = []
  t.mock.method(ctx, 'drawImage', (...args) => draws.push(args))
  body.takeHit(1)
  world.update(0)
  view.render(ctx)
  assert.equal(draws.at(-1)[0], view.sheets[0].image)
  assert.equal(draws.at(-1)[2], 948)
  world.update(.12)
  view.render(ctx)
  const frame = draws.at(-1)[1]
  world.update(0)
  view.render(ctx)
  assert.equal(draws.at(-1)[1], frame)
  world.update(.3)
  view.render(ctx)
  assert.equal(draws.at(-1)[2], 240, 'back at ease')
  body.takeHit(1000)
  world.update(0)
  assert.equal(view.animation.name, 'dead')
  assert.deepEqual(body.size, collider)
})

test('the skirmisher hit preserves the visible kneeling height and foot line in both directions', async t => {
  const { partisanMovement } = await import('/core/actor/soldiers/actionArt.js')
  // the drawn figure's box in the cells of standing and of the hit, as its sheet was measured when it was made
  const bounds = { '0,0': [44, 59, 241, 196], '1,4': [35, 57, 192, 196] }
  const draws = []
  t.mock.method(ctx, 'drawImage', (...args) => draws.push(args))
  for (const yaw of [0, Math.PI]) {
    const body = new SideSoldier({ kind: sideSoldiers.skirmisher, yaw })
    const view = new SideSoldierSprite(body, { art: partisanMovement, projection: sideProjection({ pxPerMeter: 40, groundY: 300 }) })
    const world = new World()
    world.add(body, view)
    t.after(() => world.end())
    loaded(view.sheets[0], 2112, 1160)
    view.render(ctx)
    const idleDraw = draws.at(-1)
    const idleHeight = (bounds['0,0'][3] - bounds['0,0'][1]) * idleDraw[8] / 224
    const idleFoot = idleDraw[6] + bounds['0,0'][3] * idleDraw[8] / 224
    body.takeHit(1)
    world.update(0)
    view.render(ctx)
    const hitDraw = draws.at(-1)
    assert.equal(hitDraw[0], view.sheets[0].image)
    assert.deepEqual(hitDraw.slice(1, 5), [1060, 236, 256, 224])
    const hitHeight = (bounds['1,4'][3] - bounds['1,4'][1]) * hitDraw[8] / 224
    const hitFoot = hitDraw[6] + bounds['1,4'][3] * hitDraw[8] / 224
    assert.ok(Math.abs(hitHeight - idleHeight) < 1, 'a hit must not enlarge the visible figure')
    assert.ok(Math.abs(hitFoot - idleFoot) < .1, 'a hit keeps the same foot line')
    assert.deepEqual(body.size, { length: 2.2, height: 2, width: .25 })
    body.setState('move')
    world.update(.61)
    body.takeHit(1)
    world.update(0)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).slice(1, 5), [4, 932, 256, 224], 'a standing hit must keep its standing posture')
  }
})

test('gun crews retain visible scale and ground contact during a hit, both armies and directions', async t => {
  const Crew = (await import('/core/gameplay/bodies/soldiers/CannonCrew.js')).default
  const CrewView = (await import('/core/actor/soldiers/CannonCrewSprite.js')).default
  const cases = [
    { italian: false, size: [1263, 1246], rows: 4, top: 15, bottom: 295 },
    { italian: true, size: [1254, 1254], rows: 4, top: 16, bottom: 303 },
  ]
  const draws = []
  const paint = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, beginPath() {},
    moveTo() {}, lineTo() {}, stroke() {}, drawImage: (...args) => draws.push(args) }
  for (const item of cases) for (const yaw of [0, Math.PI]) {
    const body = new Crew({ yaw })
    const view = new CrewView(body, { italian: item.italian, projection: sideProjection({ pxPerMeter: 40, groundY: 300 }) })
    const world = new World()
    world.add(body, view)
    t.after(() => world.end())
    loaded(view, ...item.size)
    const hit = view.hitReaction.art
    loaded(view.hitReaction, (hit.width + 2 * (hit.gutter ?? 0)) * 4, hit.height + 2 * (hit.gutter ?? 0))
    view.render(paint)
    const idle = draws.at(-1), sourceHeight = item.size[1] / item.rows
    const height = (item.bottom - item.top) * idle[8] / sourceHeight
    const feet = idle[6] + item.bottom * idle[8] / sourceHeight
    body.takeHit(1)
    world.update(0)
    view.render(paint)
    const struck = draws.at(-1)
    assert.equal(struck[0], view.hitReaction.image)
    assert.ok(Math.abs((hit.bounds[3] - hit.bounds[1]) * struck[8] / hit.height - height) < .2)
    assert.ok(Math.abs(struck[6] + hit.bounds[3] * struck[8] / hit.height - feet) < .2)
  }
})

test('both bearers keep native detail, ground contact and a falling flag in all shared actions', async() => {
  const { readFile } = await import('node:fs/promises')
  const { default: Bearer, bearerKinds } = await import('/core/gameplay/bodies/soldiers/FlagBearer.js')
  const { default: BearerView } = await import('/core/actor/soldiers/FlagBearerSprite.js')
  const draws = []
  const paint = { save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    drawImage: (...args) => draws.push(args) }
  for (const italian of [false, true]) for (const yaw of [0, Math.PI]) for (const pxPerMeter of [40, 100]) {
    const body = new Bearer({ yaw, kind: bearerKinds[italian ? 'italian' : 'partisan'] })
    const view = new BearerView(body, { italian, projection: sideProjection({ pxPerMeter, groundY: 300 }), flagTime: () => 0 })
    const { art } = view.sheet
    const bytes = await readFile('assets/images/' + art.src)
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L')
    const dimensions = bytes.readUInt32LE(21)
    assert.deepEqual([(dimensions & 0x3fff) + 1, (dimensions >>> 14 & 0x3fff) + 1],
      [4 * (art.width + 8), 4 * (art.height + 8)], 'the real exported atlas matches the runtime grid')
    loaded(view.sheet, 4 * (art.width + 8), 4 * (art.height + 8))
    const frame = row => {
      draws.length = 0
      view.render(paint)
      assert.equal(draws.length, 1)
      const [image, , sy, width, height] = draws[0]
      assert.equal(image, view.sheet.image)
      assert.deepEqual([sy, width, height], [row * (art.height + 8) + 4, art.width, art.height])
      assert.ok(Math.abs(draws[0][6] + art.anchor.y * view.height / art.referencePixels) < 1e-9,
        'feet stay on the shared baseline')
    }
    frame(0)
    assert.equal(view.flag.width, 104 * view.height / 80, 'the separate flag uses the same physical scale')
    assert.ok(Math.abs(view.poleX - view.x - art.poleAhead * view.height / art.referencePixels * view.flipY) < 1e-9)
    body.setState('move')
    body.update(.2)
    view.update(.2)
    frame(1)
    assert.equal(draws[0][1], 364, 'the stepping pose follows distance walked')
    body.takeHit(1)
    view.update(0)
    frame(2)
    body.takeHit(1000)
    body.update(2)
    view.update(2)
    frame(3)
    assert.equal(draws[0][1], 1084, 'the last drawn bloody fall is held')
    assert.equal(view.poleAngle, Math.PI / 2)
    assert.equal(view.flag.settle, 1)
    body.setState('move')
    assert.equal(body.state, 'dead')
  }
})

test('every registered damage picture preloads, appears only below half health, and yields to destruction', () => {
  for (const [src, id] of Object.entries(damageBySource)) {
    const body = new Body({ states: { idle: {}, dead: {} } })
    const view = new BodySprite(body, src, { projection: sideProjection({ pxPerMeter: 22, groundY: 300 }) })
    const { width, height } = actorArt[id]
    loaded(view.damageArt, width, height)
    const original = [view.width, view.height]
    body.takeHit(40)
    assert.equal(bodyImage(view), view.image, id)
    body.takeHit(20)
    assert.equal(bodyImage(view), view.damageArt.image, id)
    assert.deepEqual([view.width, view.height], original, id)
    if (view.heavyArt) {
      loaded(view.heavyArt, width, height)
      body.takeHit(20)
      assert.equal(bodyImage(view), view.heavyArt.image, id)
    }
    body.takeHit(1000)
    assert.notEqual(bodyImage(view), view.damageArt.image, id)
  }
})

test('partisan roles move, actually shoot, reject unsupported special/attack, and cannot resume after dying', () => {
  for (const role of ['runner', 'lmg', 'rear', 'loader']) {
    const body = new SideSoldier({ kind: sideSoldiers[role], role, groundAt: () => 2 })
    assert.equal(body.y, 2.9)
    body.setState('move')
    body.update(.5)
    assert.ok(body.x > 0, role)
    body.aimAt(body.ahead(10))
    const previous = body.shotsFired
    body.setState('attack')
    body.update(.1)
    assert.equal(body.shotsFired > previous, role !== 'loader', role)
    body.takeHit(1000)
    assert.equal(body.state, 'dead', role)
    const { x } = body
    body.setState('move')
    body.update(1)
    assert.equal(body.x, x, role)
    assert.equal(body.state, 'dead', role)
  }
})

test('the runner draws all eight padded frames at the same traveled distances in both games', async() => {
  const { clips, anchor, bounds } = actorArt['partisan-runner']
  assert.deepEqual(anchor, { x: 150, y: 200 })
  assert.deepEqual(bounds, [67, 20, 233, 200])
  assert.equal(clips.run.ms.length, 8)
  assert.equal(clips.run.ms.reduce((sum, ms) => sum + ms, 0), 560)

  for (const speed of [8, 3.5]) {
    const body = new SideSoldier({ kind: sideSoldiers.runner, role: 'runner', y: .9 })
    const view = new SideSoldierSprite(body, { art: actorArt['partisan-runner'], projection: sideProjection({ pxPerMeter: 40, groundY: 300 }) })
    loaded(view.sheets[0], 2464, 690)
    const draws = []
    const canvas = { ...ctx, drawImage: (...args) => draws.push(args.slice(1)) }
    view.render(canvas)
    assert.deepEqual(draws.at(-1).slice(0, 4), [4, 4, 300, 222])
    assert.deepEqual(view.sheets[0].sample('attack', 0), { row: 0, frame: 4 })
    assert.deepEqual(view.sheets[0].sample('hit', 0), { row: 2, frame: 0 })
    assert.deepEqual(view.sheets[0].sample('dead', 1), { row: 2, frame: 7 })

    body.speed = speed
    body.setState('move')
    let phase = 0, previous = 0
    for (const [index, duration] of clips.run.ms.entries()) {
      const sample = phase + duration / 2
      const dt = (sample - previous) / 1000 * 8 / speed
      body.update(dt)
      view.update(dt)
      view.render(canvas)
      assert.deepEqual(draws.at(-1).slice(0, 4), [4 + index * 308, 234, 300, 222])
      assert.ok(Math.abs(body.x - sample * .008) < 1e-6)
      previous = sample
      phase += duration
    }
    const dt = (phase + 1 - previous) / 1000 * 8 / speed
    body.update(dt)
    view.update(dt)
    view.render(canvas)
    assert.deepEqual(draws.at(-1).slice(0, 4), [4, 234, 300, 222])
  }
})

test('the detailed partisan gunner shares padded poses, distance-paced steps and the real muzzle', async() => {
  const { readFile } = await import('node:fs/promises')
  const art = actorArt['partisan-lmg']
  const bytes = await readFile('assets/images/' + art.src)
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L')
  const dimensions = bytes.readUInt32LE(21)
  assert.deepEqual([(dimensions & 0x3fff) + 1, (dimensions >>> 14 & 0x3fff) + 1], [1184, 1320])
  assert.equal(art.bounds[3] - art.bounds[1], 220, 'the drawn standing figure has enough native pixels for the catalogue')
  assert.equal(art.clips.attack.ms.reduce((sum, ms) => sum + ms, 0), 180, 'all recoil poses fit between shots')
  for (const yaw of [0, Math.PI]) for (const speed of [3, 1.5]) {
    const body = new SideSoldier({ kind: sideSoldiers.lmg, role: 'lmg', y: .9, yaw })
    const projection = sideProjection({ pxPerMeter: 100, groundY: 300 })
    const view = new SideSoldierSprite(body, { art, projection })
    loaded(view.sheets[0], 1184, 1320)
    const draws = []
    const paint = { ...ctx, drawImage: (...args) => draws.push(args) }
    const row = expected => {
      view.render(paint)
      assert.equal(draws.at(-1)[2], expected * 264 + 4)
    }
    row(0)
    body.speed = speed
    body.setState('move')
    body.update(.3 / speed)
    view.update(.3 / speed)
    row(1)
    assert.equal(draws.at(-1)[1], 4, 'less than a quarter stride stays in the first step')
    body.update(.3 / speed)
    view.update(.3 / speed)
    row(1)
    assert.equal(draws.at(-1)[1], 300, 'the same covered distance advances the step at either speed')
    const firingX = body.x
    body.setState('attack')
    assert.equal(body.vx, 0, 'a kneeling gunner stops before his burst')
    body.update(.01)
    assert.equal(body.x, firingX, 'he cannot slide while kneeling')
    body.shoot()
    view.update(0)
    for (let frame = 0; frame < 4; frame++) {
      view.sinceShot = (frame + .5) * .045
      row(2)
      assert.equal(draws.at(-1)[1], 4 + frame * 296)
    }
    const muzzle = projection.point(body.muzzle), scale = view.height / 220
    assert.ok(Math.abs(muzzle.x - view.x - (258 - 156) * scale * view.flipY) < 1e-9)
    assert.ok(Math.abs(muzzle.y - (view.y + view.height / 2 - (244 - 125) * scale)) < 1e-9)
    body.takeHit(1)
    view.update(0)
    row(3)
    body.takeHit(1000)
    body.update(2)
    view.update(2)
    row(4)
    assert.equal(draws.at(-1)[1], 892, 'the final fallen pose stays visible')
    assert.equal(view.flash.visible, false)
  }
})

test('the partisan courier retains every pose and both real muzzle origins', async t => {
  const { readFile } = await import('node:fs/promises')
  const { default: art } = await import('/core/actor/soldiers/courierArt.js')
  const bytes = await readFile('assets/images/' + art.src)
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L')
  const dimensions = bytes.readUInt32LE(21)
  assert.deepEqual([(dimensions & 0x3fff) + 1, (dimensions >>> 14 & 0x3fff) + 1], [1184, 1848])
  for (const way of [-1, 1]) {
    const clock = new GameClock()
    const body = new SideSoldier({ kind: sideSoldiers.courier, y: .83, yaw: way < 0 ? Math.PI : 0, clock, random: () => 0 })
    const projection = sideProjection({ pxPerMeter: 100, groundY: 300 })
    const view = new SideSoldierSprite(body, { art, projection })
    const world = new World()
    world.add(body, view)
    t.after(() => world.end())
    loaded(view.sheets[0], 1184, 1848)
    const draws = []
    const paint = { ...ctx, drawImage: (...args) => draws.push(args) }
    const row = index => {
      view.render(paint)
      assert.equal(draws.at(-1)[2], index * 264 + 4)
      assert.deepEqual(draws.at(-1).slice(3, 5), [288, 256])
    }
    world.update(0)
    row(3)
    body.setState('move')
    body.face(way)
    world.update(.3)
    row(4)
    assert.equal(draws.at(-1)[1], 300, 'the walking frame follows distance')
    body.setState('attack')
    for (const raised of [false, true]) {
      body.raised = raised
      clock.advance(sideSoldiers.courier.weapon.interval + .1)
      world.update(.01)
      row(raised ? 5 : 1)
      assert.equal(view.flash.visible, true)
      assert.equal(view.flash.width, projection.length(.4), 'flash size follows the same world scale as the soldier')
      const { muzzle } = art.clips[raised ? 'raisedAttack' : 'attack']
      const expectedX = view.x + (muzzle.x - 150) * view.scale * view.flipY
      const expectedY = view.y + view.height / 2 + (muzzle.y - 244) * view.scale
      assert.ok(Math.abs(view.flash.x - expectedX) < 1e-9, 'flash follows the drawn muzzle horizontally')
      assert.ok(Math.abs(view.flash.y - expectedY) < 1e-9, 'flash follows the drawn muzzle vertically')
      const from = projection.point(body.muzzle)
      assert.ok(Math.hypot(view.flash.x - from.x, view.flash.y - from.y) < 1e-9, 'the bullet leaves where the flash shows')
    }
    body.takeHit(1)
    world.update(0)
    row(6)
    body.takeHit(100)
    world.update(2)
    row(2)
    assert.equal(draws.at(-1)[1], 892, 'the last bloody fallen drawing stays')
    assert.equal(view.flash.visible, false)
  }
  const regular = new SideSoldierSprite(new SideSoldier({ kind: sideSoldiers.rifleman, clock: new GameClock() }), {
    art: spriteArt.rifleman, projection: sideProjection({ pxPerMeter: 100, groundY: 300 }),
  })
  assert.ok(regular.flash !== undefined, 'the MP 40 of the rifleman flashes at its drawn muzzle')
})

test('a mine can be shot on the continuous path and stays destroyed', () => {
  const mine = new SeaMine({ x: 5, z: 3 })
  assert.ok(mine.hitTime({ x: 0, z: 3 }, { x: 10, z: 3 }) !== null)
  mine.takeHit(hits.machineGun.damage)
  assert.equal(mine.state, 'dead', 'one round sets it off')
  mine.update(1)
  assert.equal(mine.alive, false)
})

test('a deployed contact mine sinks the player once and leaves no target in the next stage', async t => {
  const { default: Scene } = await import('/scenes/solta/Main.js')
  const scene = new Scene({ stage: 0 })
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const field = scene.minefield
  const point = field.pending[0]
  Object.assign(scene.player, point)
  scene.cameraX = scene.projection.point(scene.player).x
  field.update()
  const [{ body }] = field.mines
  assert.equal(body.dead, true)
  assert.equal(scene.player.dead, true, 'a contact mine sinks the boat')
  const { hitsTaken } = scene.player
  field.update()
  assert.equal(scene.player.hitsTaken, hitsTaken, 'a detonated mine cannot hit twice')
  field.clear()
  assert.equal(scene.targets.includes(body), false)
  assert.equal(scene.children.includes(body), false)
  assert.equal(field.pending.length, 0)
})
