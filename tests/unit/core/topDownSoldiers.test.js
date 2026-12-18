import { test } from 'node:test'
import assert from 'node:assert/strict'
import MachineGunner, { machineGun } from '/core/gameplay/bodies/soldiers/MachineGunner.js'
import SideSoldier, { sideSoldiers, grenadeThrow } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import Grenade, { grenade } from '/core/gameplay/bodies/projectiles/Grenade.js'
import GameClock from '/core/runtime/GameClock.js'
import GrenadierKeys from '/core/gameplay/controllers/GrenadierKeys.js'
import { loadAtlas } from '../helpers/atlas.js'

const live = (clock, bodies, seconds, fps = 30) => {
  for (let i = 0; i < seconds * fps; i++) {
    clock.advance(1 / fps)
    for (const body of bodies) body.update(1 / fps)
  }
}

/** A grenadier on the keys of Krupanj, which `input` presses; `play` runs him and his keys as a world does. */
const onKeys = body => {
  const input = {}
  const keys = new GrenadierKeys(body, { input })
  const play = (clock, seconds, fps = 30) => {
    for (let i = 0; i < seconds * fps; i++) {
      clock.advance(1 / fps)
      keys.handleInput(1 / fps)
      body.update(1 / fps)
      keys.update(1 / fps)
    }
  }
  return { input, keys, play }
}

test('a machine gunner turns his gun where he aims and fires bursts of five after his wait, which kill', () => {
  const clock = new GameClock()
  const target = new SideSoldier({ kind: sideSoldiers.grenadier, x: 2.5, z: 12.5 })
  const gunner = new MachineGunner({ x: 12.5, z: 12.5, clock, targets: [target] })
  assert.deepEqual(gunner.states, ['idle', 'attack', 'dead'])
  gunner.aimAt(target)
  assert.equal(gunner.forward, -1)
  gunner.setState('attack')
  live(clock, [gunner], machineGun.pause - .1)
  assert.equal(gunner.shotsFired, 0, 'not before his wait')
  live(clock, [gunner], 1)
  assert.equal(gunner.shotsFired, machineGun.burst)
  assert.equal(target.dead, true)
  live(clock, [gunner], machineGun.pause - 1)
  assert.equal(gunner.shotsFired, machineGun.burst, 'then rests')
})

test('a machine gunner can wait longer for his first burst than for the next', () => {
  const clock = new GameClock()
  const gunner = new MachineGunner({ x: 12.5, z: 12.5, clock, firstBurst: 6 })
  gunner.setState('attack')
  live(clock, [gunner], 5.9)
  assert.equal(gunner.shotsFired, 0)
  live(clock, [gunner], 1)
  assert.equal(gunner.shotsFired, machineGun.burst)
})

test('a machine gunner\'s rounds fly at the speed he is given', () => {
  const clock = new GameClock()
  const gunner = new MachineGunner({ x: 12.5, z: 12.5, clock, firstBurst: 0, roundSpeed: 10 })
  const speeds = []
  const { fire } = gunner.bullets
  gunner.bullets.fire = (...shot) => speeds.push(shot[3]) && fire.apply(gunner.bullets, shot)
  gunner.setState('attack')
  live(clock, [gunner], 1 / 30)
  assert.deepEqual(speeds, [10])
})

test('the keys of Krupanj push a grenadier, as far at 30 as at 60 frames a second, and he glides to a stop when let go', () => {
  const at = fps => {
    const clock = new GameClock()
    const body = new SideSoldier({ kind: sideSoldiers.grenadier, x: 0, z: 0 })
    const { input, play } = onKeys(body)
    input.right = true
    play(clock, .5, fps)
    input.right = false
    return { body, clock, play }
  }
  const [x30, x60] = [at(30).body.x, at(60).body.x]
  assert.ok(Math.abs(x30 - x60) < x60 * .15, `${x30} and ${x60}`)
  const { body, clock, play } = at(30)
  play(clock, 2)
  assert.equal(Math.hypot(body.vx, body.vz), 0)
  assert.equal(body.state, 'idle')
  const dead = new SideSoldier({ kind: sideSoldiers.grenadier, x: 0, z: 0 })
  const keys = onKeys(dead)
  dead.setState('dead')
  keys.input.right = true
  keys.play(clock, 1)
  assert.equal(dead.x, 0, 'the dead do not walk')
})

test('a grenadier throws his grenade the way he last walked, 5 m from him, where it bursts once', () => {
  const clock = new GameClock()
  const bursts = []
  const body = new SideSoldier({ kind: sideSoldiers.grenadier, x: 50, z: 50, yaw: Math.PI, onBurst: point => bursts.push(point) })
  const { input, play } = onKeys(body)
  input.right = true
  play(clock, .1)
  input.right = false
  play(clock, 1)
  assert.equal(body.forward, 1)
  const { x } = body
  assert.equal(body.shoot(), true)
  assert.equal(body.shoot(), false, 'not while he throws')
  input.left = true
  play(clock, 1 / 30)
  input.left = false
  assert.equal(body.forward, 1, 'he stands while he throws')
  live(clock, [body], grenadeThrow.release - .05 - 1 / 30)
  assert.equal(body.grenade.active, false, 'still in his hand')
  live(clock, [body], 2)
  assert.equal(bursts.length, 1)
  assert.ok(Math.abs(bursts[0].x - (x + grenadeThrow.ahead)) < 1e-9, '5 m from where he stands')
  assert.equal(bursts[0].y, 0, 'on the ground')
  assert.ok(Math.abs(bursts[0].z - (50 + grenadeThrow.feet)) < 1e-9, 'level with his boots, not below them')
  assert.equal(body.state, 'idle')
})

test('the longer the player holds the throw key, the farther the grenade flies, from short to his strongest', () => {
  const clock = new GameClock()
  const bursts = []
  const body = new SideSoldier({ kind: sideSoldiers.grenadier, x: 0, z: 0, onBurst: point => bursts.push(point.x) })
  body.face(1)
  const input = { attack: false }
  const keys = new GrenadierKeys(body, { input })
  const { short, ahead, charge } = grenadeThrow
  // held a `share` of the full charge, in steps that add up to it exactly
  const hold = share => {
    input.attack = true
    for (let i = 0; i <= share * 10; i++) keys.handleInput(charge / 10)
    input.attack = false
    keys.handleInput(charge / 10)
    assert.equal(body.state, 'attack', 'he throws when the key is let go')
    live(clock, [body], 2)
  }
  hold(0)
  hold(.5)
  hold(1)
  hold(3)
  assert.deepEqual(bursts.map(x => Math.round(x * 1e6) / 1e6), [short, (short + ahead) / 2, ahead, ahead])
})

test('a grenadier throws only the grenades he has, and not at all once he falls before letting go', () => {
  const clock = new GameClock()
  const bursts = []
  const body = new SideSoldier({ kind: sideSoldiers.grenadier, x: 0, z: 0, grenades: 2, onBurst: point => bursts.push(point) })
  body.face(1)
  assert.deepEqual(body.states, ['idle', 'move', 'attack', 'dead'])
  body.shoot(0)
  assert.equal(body.state, 'attack')
  live(clock, [body], 2)
  body.shoot(1)
  live(clock, [body], 2)
  assert.equal(body.grenades, 0)
  assert.equal(body.shotsFired, 2, 'one release cue for each grenade')
  assert.equal(body.shoot(), false, 'out of grenades')
  body.setState('attack')
  live(clock, [body], 2)
  assert.equal(bursts.length, 2, 'a story button cannot make him throw one he has not got')

  const fallen = new SideSoldier({ kind: sideSoldiers.grenadier, onBurst: point => bursts.push(point) })
  fallen.shoot()
  live(clock, [fallen], grenadeThrow.release / 2)
  fallen.setState('dead')
  live(clock, [fallen], 2)
  assert.equal(fallen.grenade.active, false)
  assert.equal(fallen.shotsFired, 0, 'an interrupted throw makes no release sound')
  assert.equal(bursts.length, 2)
})

test('a grenadier walks while the keys hold and stops when they let go; set walking with no keys, he walks as any soldier', () => {
  const clock = new GameClock()
  const body = new SideSoldier({ kind: sideSoldiers.grenadier })
  const { input, play } = onKeys(body)
  input.right = true
  play(clock, 1 / 30)
  assert.equal(body.state, 'move')
  input.right = false
  play(clock, 1 / 30)
  assert.equal(body.state, 'idle')
  const walker = new SideSoldier({ kind: sideSoldiers.grenadier, yaw: Math.PI })
  walker.setState('move')
  live(clock, [walker], 1)
  assert.equal(walker.state, 'move')
  assert.ok(Math.abs(walker.x + sideSoldiers.grenadier.speed) < 1e-6, 'on the way he faces, at his pace')
})

test('a grenade falls as its world pulls, bounces back off a wall and along the ground, and bursts once, when its fuse burns down', t => {
  const clock = new GameClock()
  const bursts = []
  const throwAt = (options, velocity) => {
    const body = new Grenade({ onBurst: point => bursts.push(point), ...options })
    body.launch({ x: 0, y: 1, z: 0 }, velocity)
    return body
  }
  const wall = throwAt({ isBlocked: (from, way, distance) => from.x + way.x * distance > 1 }, { x: 5, y: 0, z: 0 })
  live(clock, [wall], 2)
  assert.equal(bursts.length, 1)
  assert.ok(bursts[0].x < 1, 'it came back off the wall')

  const moon = throwAt({ gravity: 1.62 }, { x: 0, y: 0, z: 0 })
  live(clock, [moon], 2)
  assert.ok(Math.abs(bursts[1].y - (1 - 1.62 * grenade.fuse ** 2 / 2)) < 1e-9, 'its fuse burns down while it still falls')

  t.mock.property(grenade, 'fuse', 3)
  const rolling = throwAt({}, { x: 4, y: 3, z: 0 })
  const heights = []
  // a little past its fuse, as frames do not add up to it exactly
  for (let i = 0; i < 92; i++) {
    live(clock, [rolling], 1 / 30)
    heights.push(rolling.y)
  }
  assert.equal(bursts.length, 3, 'one burst each')
  assert.ok(Math.min(...heights) >= 0, 'never under the ground')
  // it fell and then rose again
  const bounced = heights.findIndex((height, i) => i > 1 && heights[i - 1] < heights[i - 2] && height > heights[i - 1])
  assert.ok(bounced > 0, 'it bounced')
  assert.equal(bursts[2].y, 0, 'it settled on the ground before it burst')
  const firstLanding = 4 * (3 + Math.sqrt(9 + 2 * rolling.gravity)) / rolling.gravity
  assert.ok(bursts[2].x > firstLanding + .3, 'it went on past where it first landed')
})

test('a machine gunner\'s rounds leave from the muzzle of his drawn gun, whichever way he turns', async() => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: MachineGunnerSprite } = await import('/core/actor/soldiers/MachineGunnerSprite.js')
  const { default: art } = await import('/core/actor/soldiers/machineGunnerArt.js')
  const { topProjection } = await import('/core/actor/projection.js')
  const projection = topProjection({ pxPerMeter: 40 })
  for (const yaw of [0, Math.PI / 2, 2.5]) {
    const gunner = new MachineGunner({ x: 5, z: 5, yaw, clock: new GameClock() })
    const view = new MachineGunnerSprite(gunner, { projection, camera: { x: 0, y: 0 } })
    view.update(0)
    // the picture is drawn with its bottom right corner on his place, then turned
    const local = { x: -view.width + art.muzzle.x / art.width * view.width, y: -view.height + art.muzzle.y / art.height * view.height }
    const drawn = {
      x: view.x + local.x * Math.cos(view.angle) - local.y * Math.sin(view.angle),
      y: view.y + local.x * Math.sin(view.angle) + local.y * Math.cos(view.angle),
    }
    const muzzle = projection.point(gunner.muzzle)
    assert.ok(Math.hypot(drawn.x - muzzle.x, drawn.y - muzzle.y) < 1, `yaw ${yaw}: drawn ${JSON.stringify(drawn)}, fired ${JSON.stringify(muzzle)}`)
  }
})

test('a machine gunner\'s burst sounds as one recording of a burst, not a report for each round', async() => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: MachineGunnerSprite } = await import('/core/actor/soldiers/MachineGunnerSprite.js')
  const { gunSounds } = await import('/core/actor/gunSounds.js')
  const { machineGun } = await import('/core/gameplay/bodies/soldiers/MachineGunner.js')
  const { topProjection } = await import('/core/actor/projection.js')
  const gunner = new MachineGunner({ x: 5, z: 5, clock: new GameClock() })
  const view = new MachineGunnerSprite(gunner, { projection: topProjection({ pxPerMeter: 40 }), camera: { x: 0, y: 0 } })
  assert.equal(view.shotSound.file ?? view.shotSound.src ?? gunSounds.burst.shot, gunSounds.burst.shot)
  let played = 0
  view.shotSound.play = () => played++
  for (let round = 0; round < machineGun.burst * 2; round++) {
    gunner.shotsFired++
    view.update(0)
  }
  assert.equal(played, 2, 'one recording a burst')
})

test('the house bunker gunner keeps his size in metres and lies in its right window, as in the game Bunker', async() => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: HouseBunker } = await import('/core/objects/Bunker.js')
  const { default: Bunker, bunkerKinds } = await import('/core/gameplay/bodies/artillery/Bunker.js')
  const { default: BunkerSprite } = await import('/core/actor/artillery/BunkerSprite.js')
  const { default: art } = await import('/core/actor/soldiers/machineGunnerArt.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const body = new Bunker({ kind: bunkerKinds.house, clock: new GameClock() })
  const view = new BunkerSprite(body, { kind: 'house', projection: sideProjection({ pxPerMeter: 20, groundY: 400 }) })
  const house = new HouseBunker()
  loadAtlas(house, 856, 572)
  assert.equal(house.image.src, view.image.src)
  assert.deepEqual([house.width, house.height], [214, 143])
  assert.ok(view.damageArt.image.src.endsWith('/house-bunker-pixel-damaged.webp'))
  // the gunner keeps his size in metres, beside the house, at the game's scale and at the catalogue's
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`)
  near(art.width * view.gunner.scale, 63 * .66)
  const larger = new BunkerSprite(body, { kind: 'house', projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
  near(art.width * larger.gunner.scale, 2 * 63 * .66)
  // he lies in the same window as in the game Bunker, his back where its gunner's is; facing right, the picture is mirrored
  const { gunnerWindow } = await import('/core/objects/Bunker.js')
  view.fit()
  const back = view.gunner.pivot(view.projection.point(body.muzzle), body.forward)
  assert.ok(Math.abs((back.x - view.x) / view.width + body.forward * gunnerWindow.x / house.width) < .01, `across: ${back.x - view.x}`)
  assert.ok(Math.abs((back.y - view.y) / view.height - gunnerWindow.y / house.height) < .01, `down: ${back.y - view.y}`)
})

test('both machine gunner views sample the registered poses inside their transparent gutters', async() => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: MachineGunnerSprite } = await import('/core/actor/soldiers/MachineGunnerSprite.js')
  const { default: Bunker, bunkerKinds } = await import('/core/gameplay/bodies/artillery/Bunker.js')
  const { default: BunkerSprite } = await import('/core/actor/artillery/BunkerSprite.js')
  const { topProjection, sideProjection } = await import('/core/actor/projection.js')
  const clock = new GameClock()
  const body = new MachineGunner({ clock })
  const top = new MachineGunnerSprite(body, { projection: topProjection({ pxPerMeter: 40 }) })
  const house = new Bunker({ kind: bunkerKinds.house, clock })
  const { gunner } = new BunkerSprite(house, { kind: 'house', projection: sideProjection({ pxPerMeter: 20, groundY: 400 }) })
  loadAtlas(top, 536, 248)
  loadAtlas(top.hitReaction, 536, 248)
  loadAtlas(gunner.hitReaction, 536, 248)
  Object.defineProperty(gunner.image, 'naturalWidth', { value: 536 })

  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage: (...args) => draws.push(args) }
  const assertPose = (x, y) => {
    top.render(ctx)
    gunner.render(ctx, { x: 0, y: 0 }, Math.PI, house.dead)
    assert.equal(draws.length, 2)
    for (const args of draws.splice(0)) assert.deepEqual(args.slice(1, 5), [x, y, 126, 54])
  }
  assertPose(4, 4)
  top.sinceShot = gunner.sinceShot = .06
  assertPose(272, 66)
  top.hitReaction.elapsed = gunner.hitReaction.elapsed = .09
  assertPose(138, 190)
  body.setState('dead')
  house.setState('dead')
  body.stateTime = gunner.sinceDeath = .5
  assertPose(406, 128)
})

test('the house bunker shows its damage before it starts to smoke', async() => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: Bunker, bunkerKinds } = await import('/core/gameplay/bodies/artillery/Bunker.js')
  const { default: BunkerSprite } = await import('/core/actor/artillery/BunkerSprite.js')
  const { bodyImage } = await import('/core/actor/sprites/wreckView.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const body = new Bunker({ kind: bunkerKinds.house, clock: new GameClock() })
  const view = new BunkerSprite(body, { kind: 'house', projection: sideProjection({ pxPerMeter: 20, groundY: 400 }) })
  const { image } = view.damageArt
  Object.defineProperties(image, { complete: { value: true }, naturalWidth: { value: 856 } })
  const smoke = view.children.find(child => child.constructor.name === 'DamageSmoke')
  body.takeHit(body.health.maximum * .4)
  assert.equal(bodyImage(view), image)
  assert.equal(smoke.active, false)
})
