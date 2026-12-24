import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadAtlas } from '../helpers/atlas.js'

let ArtClip, art, Crew, CrewView, SideSoldier, sideSoldiers, SideSoldierView, Hummel, VehicleView, Gun, GunView
let sideProjection, spriteArt, Clock, italianRiflemanViews
before(async() => {
  createPageElements()
  ;[ArtClip, Crew, CrewView, SideSoldier, SideSoldierView, Hummel, VehicleView, Gun, GunView, Clock] = await Promise.all([
    import('/core/actor/sprites/ArtClip.js'), import('/core/gameplay/bodies/soldiers/CannonCrew.js'), import('/core/actor/soldiers/CannonCrewSprite.js'),
    import('/core/gameplay/bodies/soldiers/SideSoldier.js'),
    import('/core/actor/soldiers/SideSoldierSprite.js'),
    import('/core/gameplay/bodies/vehicles/Hummel.js'), import('/core/actor/vehicles/VehicleSprite.js'),
    import('/core/gameplay/bodies/artillery/FieldGun.js'), import('/core/actor/artillery/FieldGunSprite.js'),
    import('/core/runtime/GameClock.js'),
  ]).then(modules => modules.map(module => module.default))
  ;({ sideSoldiers } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js'))
  art = await import('/core/actor/soldiers/actionArt.js')
  ;({ sideProjection } = await import('/core/actor/projection.js'))
  ;({ default: spriteArt } = await import('/core/actor/soldiers/spriteArt.js'))
  ;({ italianRiflemanViews } = await import('/core/actor/soldiers/uprisingArt.js'))
})

const viewOptions = () => ({ projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
const context = () => {
  const draws = []
  return { draws, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    drawImage: (...args) => draws.push(args) }
}

test('separate clips honour unequal frame times, loops, reverse order and a long final step', () => {
  const clip = new ArtClip(art.hummelAttack)
  assert.deepEqual(clip.sample('attack', .039), { row: 0, frame: 0 })
  assert.deepEqual(clip.sample('attack', .04), { row: 0, frame: 1 })
  assert.deepEqual(clip.sample('attack', 30), { row: 0, frame: 5 })
  const walk = new ArtClip(art.partisanMovement)
  assert.deepEqual(walk.sample('walk', .85), { row: 2, frame: 0 })
  assert.deepEqual(walk.sample('standUp', 0, true), { row: 1, frame: 3 })
})

for (const italian of [false, true]) test(`${italian ? 'Italian' : 'partisan'} crew cancels loading and holds its actual fall atlas`, t => {
  const body = new Crew({ x: 5, yaw: italian ? Math.PI : 0 })
  const view = new CrewView(body, { italian, ...viewOptions() })
  loadAtlas(view, italian ? 1254 : 1263, italian ? 1254 : 1246)
  loadAtlas(view.deathArt, 2080, 688)
  const stopped = t.mock.method(view.loadSound, 'stop', () => {})
  body.setState('load')
  view.update(.1)
  body.takeHit(100)
  const ctx = context()
  for (const [time, frame] of [[.05, 0], [.15, 1], [.35, 2], [1, 3]]) {
    const dt = time - body.stateTime
    body.update(dt)
    view.update(dt)
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0], view.deathArt.image)
    assert.deepEqual(ctx.draws.at(-1).slice(1, 5), [4 + frame * 520, 348, 512, 336])
  }
  assert.ok(stopped.mock.callCount() > 0)
  body.setState('load')
  assert.equal(body.state, 'dead', 'only a fresh body returns from the terminal pose')
  view.update(0)
  view.render(ctx)
  assert.deepEqual(ctx.draws.at(-1), ctx.draws.at(-2), 'pause keeps the same grounded final frame')
  body.update(3)
  view.update(3)
  view.render(ctx)
  assert.deepEqual(ctx.draws.at(-1), ctx.draws.at(-2), 'later renders retain the final frame')
})

test('the completed partisan fires from his standing supplement and returns to the original crouching art', t => {
  for (const way of [-1, 1]) {
    const clock = new Clock()
    const kind = { ...sideSoldiers.skirmisher, kneel: { ...sideSoldiers.skirmisher.kneel, rests: false } }
    const body = new SideSoldier({ kind, clock, x: 5 })
    body.face(way)
    const view = new SideSoldierView(body, { art: art.partisanMovement, ...viewOptions() })
    loadAtlas(view.sheets[0], 2112, 1160)
    loadAtlas(view.sheets[1], 1056, 464)
    const ctx = context()
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0], view.sheets[1].image, 'standing idle uses the new whole pose')
    const flash = t.mock.method(view.flash, 'start', () => {})
    const tick = dt => {
      clock.advance(dt)
      body.update(dt)
      view.update(dt)
    }
    body.setState('attack')
    for (let i = 0; i < 300 && !body.shotsFired; i++) tick(1 / 30)
    assert.ok(body.shotsFired > 0, 'the real rifle fires while standing')
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0], view.sheets[1].image)
    assert.equal(flash.mock.callCount(), 1, 'a supplementary attack must still create its muzzle flash')
    const { art: standing } = view.sheets[1]
    const anchor = view.anchorAt(standing), { muzzle } = standing.clips.attack
    const point = flash.mock.calls[0].arguments[0]
    assert.equal(point.x, anchor.x + way * (muzzle.x - standing.anchor.x) * view.scaleOf(standing))
    assert.equal(point.y, anchor.y + (muzzle.y - standing.anchor.y) * view.scaleOf(standing))
    body.setState('kneel')
    tick(.61)
    const shots = body.shotsFired
    for (let i = 0; i < 300 && body.shotsFired === shots; i++) tick(1 / 30)
    view.render(ctx)
    assert.equal(body.crouched, true)
    assert.equal(view.animation.name, 'crouchAttack')
    assert.equal(ctx.draws.at(-1)[0], view.sheets[0].image, 'the original kneeling poses stay in use')
    body.setState('standUp')
    tick(.61)
    view.render(ctx)
    assert.equal(body.crouched, false)
    assert.equal(ctx.draws.at(-1)[0], view.sheets[1].image)
  }
})

test('the partisan rises before walking, kneels before firing, and uses the standing death after walking', () => {
  const body = new SideSoldier({ kind: sideSoldiers.skirmisher, x: 5 })
  const view = new SideSoldierView(body, { art: art.partisanMovement, ...viewOptions() })
  loadAtlas(view.sheets[0], 2112, 1160)
  body.setState('move')
  assert.equal(body.state, 'standUp')
  body.update(.3)
  assert.equal(body.x, 5, 'the rise does not slide along the ground')
  body.update(.31)
  assert.equal(body.state, 'move')
  body.update(.2)
  view.update(.2)
  assert.ok(body.x > 5)
  body.setState('attack')
  assert.equal(body.state, 'kneel')
  body.update(.61)
  assert.equal(body.state, 'attack')
  assert.equal(body.standing, false)
  body.setState('move')
  body.update(.61)
  body.takeHit(100)
  body.update(3)
  view.update(3)
  const ctx = context()
  view.render(ctx)
  assert.equal(ctx.draws[0][0], view.sheets[0].image)
  assert.deepEqual(ctx.draws[0].slice(1, 5), [1852, 700, 256, 224])
  const kneeling = new SideSoldier({ kind: sideSoldiers.skirmisher })
  const kneelingView = new SideSoldierView(kneeling, { art: art.partisanMovement, ...viewOptions() })
  loadAtlas(kneelingView.sheets[0], 2112, 1160)
  kneeling.takeHit(100)
  kneeling.update(3)
  kneelingView.update(3)
  kneelingView.render(ctx)
  assert.deepEqual(ctx.draws[1].slice(1, 5), [796, 700, 256, 224])
})

test('the Italian keeps adult stature across his combat, movement and reaction sheets in both views', () => {
  const body = new SideSoldier({ kind: sideSoldiers.skirmisher })
  const expectedHeight = viewOptions().projection.length(body.size.height)
  for (const portrait of Object.values(italianRiflemanViews)) {
    const view = new SideSoldierView(body, { art: portrait, ...viewOptions() })
    for (const sheet of view.sheets) {
      // The standing sprite measures 295 visible pixels in both views, not the 400px padded frame.
      assert.ok(Math.abs(295 * view.scaleOf(sheet.art) - expectedHeight) < 1, sheet.art.src)
      const anchor = view.anchorAt(sheet.art)
      assert.equal(anchor.y, view.y + view.height / 2, 'all sheets keep the same foot contact')
    }
  }
})

test('the Italian rises, walks, reacts upright and uses his drawn standing fall', () => {
  for (const way of [1, -1]) {
    const body = new SideSoldier({ kind: sideSoldiers.skirmisher, x: 5, yaw: way === 1 ? 0 : Math.PI })
    const view = new SideSoldierView(body, { art: italianRiflemanViews.side, ...viewOptions() })
    const [combat, walking] = view.sheets
    loadAtlas(combat, 1792, 1632)
    loadAtlas(walking, 3584, 816)
    const reactions = view.sheetOf('hit')
    loadAtlas(reactions, 1792, 816)
    const tick = dt => {
      body.update(dt)
      view.update(dt)
    }
    const ctx = context()
    body.setState('move')
    tick(.3)
    view.render(ctx)
    assert.equal(body.x, 5, 'rising keeps the feet grounded')
    assert.equal(ctx.draws.at(-1)[0], walking.image)
    tick(.31)
    assert.equal(body.state, 'move')
    const frames = new Set()
    for (let step = 0; step < 8; step++) {
      tick(.125)
      view.render(ctx)
      const draw = ctx.draws.at(-1)
      assert.equal(draw[0], walking.image)
      assert.equal(draw[2], 412)
      assert.ok(Math.abs(draw[6] + 340 * view.scaleOf(walking.art)) < 1e-9, 'the measured foot baseline stays on the ground')
      frames.add(draw[1])
    }
    assert.equal(frames.size, 8)
    const paused = ctx.draws.at(-1)
    view.render(ctx)
    assert.deepEqual(ctx.draws.at(-1), paused)
    body.takeHit(10)
    tick(.04)
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0] === reactions.image, true, 'a hit while walking uses the standing reaction')
    body.setState('attack')
    assert.equal(body.state, 'kneel')
    tick(.61)
    view.render(ctx)
    assert.equal(body.state, 'attack')
    assert.equal(ctx.draws.at(-1)[0], combat.image)
    body.setState('move')
    tick(.61)
    body.takeHit(100)
    tick(.1)
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0] === reactions.image, true, 'the standing casualty uses the new fall immediately')
    tick(2)
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[0] === reactions.image, true)
    assert.deepEqual(ctx.draws.at(-1).slice(1, 5), [1348, 412, 440, 400])
    const fallen = ctx.draws.at(-1)
    tick(1)
    view.render(ctx)
    assert.deepEqual(ctx.draws.at(-1), fallen)
  }
})

test('both mortar crews draw standing, loading, reaching and falling from the same atlas', async() => {
  const { default: MortarCrewSprite } = await import('/core/actor/soldiers/MortarCrewSprite.js')
  for (const [italian, column, fallRow] of [[true, 0, 1], [false, 3, 2]]) {
    const body = new Crew({ x: 5, yaw: italian ? Math.PI : 0 })
    const view = new MortarCrewSprite(body, { italian, ...viewOptions() })
    loadAtlas(view.sheet, 1488, 660)
    const ctx = context()
    for (const [state, offset] of [['idle', 0], ['load', 2], ['attack', 1]]) {
      body.setState(state)
      view.render(ctx)
      assert.deepEqual(ctx.draws.at(-1).slice(0, 5), [view.sheet.image, 4 + (column + offset) * 248, 4, 240, 212])
    }
    body.takeHit(100)
    body.update(2)
    view.update(2)
    view.render(ctx)
    assert.deepEqual(ctx.draws.at(-1).slice(0, 5), [view.sheet.image, 1244, 4 + fallRow * 220, 240, 212])
  }
})

test('a rifleman at rest shows his aim as it turns: level, or with his gun raised to the sky', () => {
  const body = new SideSoldier({ kind: sideSoldiers.rifleman, random: () => 0 })
  const view = new SideSoldierView(body, { art: spriteArt.rifleman, ...viewOptions() })
  assert.equal(view.animation.name, 'idle')
  body.aiming = true
  body.aimAt({ x: body.x - 13, y: body.y + 1 })
  assert.equal(view.animation.name, 'aim')
  body.aimAt({ x: body.x - 1, y: body.y + 13 })
  assert.deepEqual(view.animation, { name: 'raisedAttack', time: 0 })
})

for (const yaw of [0, Math.PI]) test(`Hummel fires a real shell at the drawn muzzle and then returns to idle, yaw ${yaw}`, t => {
  const body = new Hummel({ x: 6, y: 1.68, yaw })
  const options = viewOptions()
  const view = new VehicleView(body, { art: spriteArt.hummel, attack: art.hummelAttack, facing: 1, ...options })
  loadAtlas(view, 1312, 336)
  loadAtlas(view.attackArt, 2352, 184)
  const sound = t.mock.method(view.shotSound, 'play', () => {})
  assert.equal(body.shoot(), true)
  assert.equal(body.shoot(), false)
  assert.equal(body.shotsFired, 1)
  assert.equal(body.shells.projectiles.length, 1)
  const point = options.projection.point(body.muzzle)
  const { muzzle, anchor } = art.hummelAttack
  assert.ok(Math.abs(point.x - (view.x + body.forward * (muzzle.x - anchor.x) * view.artScale)) < 1e-8)
  assert.ok(Math.abs(point.y - (view.y + view.height / 2 - (anchor.y - muzzle.y) * view.artScale)) < 1e-8)
  view.update(.01)
  const ctx = context()
  view.render(ctx)
  assert.equal(ctx.draws[0][0], view.attackArt.image)
  assert.deepEqual(ctx.draws[0].slice(1, 5), [4, 4, 384, 176], 'recoil starts inside its padded cell')
  view.update(0)
  assert.equal(sound.mock.callCount(), 1)
  body.update(.9)
  view.update(.9)
  assert.equal(body.state, 'idle')
  view.render(ctx)
  assert.equal(ctx.draws.at(-1)[0], view.image)
  assert.deepEqual(ctx.draws.at(-1).slice(1, 5), [4, 4, 320, 160], 'idle uses the hull cell inside its gutter')
  body.takeHit(1000)
  assert.equal(body.shoot(), false)
})

for (const yaw of [0, Math.PI]) test(`BP-42 fires once from the prepared barrel, yaw ${yaw}`, async t => {
  const { default: Train } = await import('/core/gameplay/bodies/vehicles/BP42.js')
  const body = new Train({ x: 10, yaw })
  body.y = body.size.height / 2
  const options = viewOptions()
  const view = new VehicleView(body, { art: spriteArt.bp42, attack: art.bp42Attack, facing: -1, ...options })
  loadAtlas(view, 2304, 512)
  loadAtlas(view.attackArt, 4224, 256)
  t.mock.method(view.shotSound, 'play', () => {})
  body.setState('move')
  body.update(.25)
  body.setState('attack')
  body.setState('attack')
  view.update(0)
  const { x, y } = body.muzzle
  assert.equal(body.shells.projectiles.length, 1)
  assert.equal(body.shells.projectiles[0].x, x)
  assert.equal(body.shells.projectiles[0].y, y)
  assert.equal(body.vx, 0)
  assert.equal(body.shotsFired, 1)
  assert.ok(Math.abs(view.muzzleFlash.x - (view.x + body.forward * 278 * view.artScale)) < 1e-8)
  assert.ok(Math.abs(view.muzzleFlash.y - (view.y + view.height / 2 - 175 * view.artScale)) < 1e-8)
  const flashX = view.muzzleFlash.x
  const flashY = view.muzzleFlash.y
  view.update(.08)
  assert.equal(view.muzzleFlash.x, flashX + 6 * view.artScale * view.flipY)
  view.update(.04)
  assert.equal(view.muzzleFlash.x, flashX - 5 * view.artScale * view.flipY)
  assert.equal(view.muzzleFlash.y, flashY - 4 * view.artScale)
  view.update(.23)
  assert.equal(view.muzzleFlash.visible, false)
  body.update(.8)
  assert.equal(body.state, 'idle')
  body.setState('dead')
  body.setState('move')
  view.update(0)
  assert.equal(body.state, 'dead')
  assert.equal(view.muzzleFlash.visible, false)
})

for (const yaw of [0, Math.PI]) test(`gun carriage keeps the same scale from image load through first update, yaw ${yaw}`, () => {
  for (const order of [['barrel', 'carriage'], ['carriage', 'barrel']]) {
    const body = new Gun({ x: 8, yaw })
    const view = new GunView(body, viewOptions())
    const dimensions = () => [view.carriage.width, view.carriage.height]
    assert.deepEqual(dimensions(), [300, 74.25])
    for (const part of order) {
      if (part === 'barrel') loadAtlas(view, 274, 52)
      else loadAtlas(view.carriage, 400, 99)
      assert.deepEqual(dimensions(), [300, 74.25], `${part} load must not replace projected dimensions with native pixels`)
    }
    view.update(1 / 60)
    assert.deepEqual(dimensions(), [300, 74.25], 'Start must not change the loaded carriage size')
  }
})

for (const yaw of [0, Math.PI]) test(`redrawn gun aligns its projectile and wreck with the art, yaw ${yaw}`, () => {
  const body = new Gun({ x: 8, yaw })
  const options = viewOptions()
  const view = new GunView(body, options)
  loadAtlas(view, 274, 52)
  loadAtlas(view.carriage, 400, 99)
  loadAtlas(view.wreckArt, 500, 260)
  for (const elevation of [.0832, .6032]) {
    body.elevation = elevation
    view.update(0)
    const dx = 173 * .75, dy = -8 * .75 * body.forward
    const muzzle = { x: view.x + dx * Math.cos(view.angle) - dy * Math.sin(view.angle),
      y: view.y + dx * Math.sin(view.angle) + dy * Math.cos(view.angle) }
    const actual = options.projection.point(body.muzzle)
    assert.ok(Math.abs(muzzle.x - actual.x) < 1e-8)
    assert.ok(Math.abs(muzzle.y - actual.y) < 1e-8)
  }
  assert.ok(Math.abs(view.carriage.y + (96 - 49.5) * .75 - 400) < 1e-8)
  body.takeHit(1000)
  view.update(1)
  assert.equal(view.carriage.visible, false)
  const ctx = context()
  view.render(ctx)
  assert.equal(ctx.draws[0][0], view.wreckArt.image)
  assert.ok(Math.abs(options.projection.point(body.carriage).y + (211 - 164.5) * .75 - 400) < 1e-8)
})
