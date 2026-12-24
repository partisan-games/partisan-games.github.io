import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

const context = { save() {}, restore() {}, translate() {}, rotate() {}, drawImage() {} }
let BulletSprite, sideProjection

before(async() => {
  createPageElements()
  BulletSprite = (await import('/core/actor/projectiles/BulletSprite.js')).default
  ;({ sideProjection } = await import('/core/actor/projection.js'))
})

test('a round points the way it moves on the screen, as a camera following its shooter sees it', () => {
  // it flies down and on over the ground, as one fired back and down from a fast plane does
  const round = { x: 0, y: 10, z: 0, yaw: 0, pitch: -Math.PI / 4, state: 'flight' }
  const sprite = new BulletSprite(round, sideProjection({ pxPerMeter: 10, groundY: 500 }))
  const live = camera => {
    sprite.update()
    sprite.render(context, camera)
  }
  live({ x: 0, y: 0 })
  assert.ok(Math.abs(sprite.angle - Math.PI / 4) < 1e-9, 'first the way it flies over the ground')
  Object.assign(round, { x: 1, y: 9 })
  // the camera keeps up with the plane, faster than the round goes on
  live({ x: 20, y: 0 })
  assert.ok(Math.abs(sprite.angle - 3 * Math.PI / 4) < 1e-9, 'then back and down, as it moves on the screen')
  round.state = 'idle'
  live({ x: 20, y: 0 })
  Object.assign(round, { x: 5, y: 9, state: 'flight' })
  live({ x: 40, y: 0 })
  assert.ok(Math.abs(sprite.angle - Math.PI / 4) < 1e-9, 'a round fired again starts anew')
})

test('the shared MG34 view plays one real burst per five rounds, rests and stays silent after death', async t => {
  const { default: MachineGunner, machineGun } = await import('/core/gameplay/bodies/soldiers/MachineGunner.js')
  const { default: MachineGunnerSprite } = await import('/core/actor/soldiers/MachineGunnerSprite.js')
  const { topProjection } = await import('/core/actor/projection.js')
  const { gunSound } = await import('/core/actor/gunSounds.js')
  const clock = { now: 0 }
  const body = new MachineGunner({ clock })
  const view = new MachineGunnerSprite(body, { projection: topProjection({ pxPerMeter: 40 }) })
  assert.equal(view.shotSound.file, gunSound('mg34').shot)
  const play = t.mock.method(view.shotSound, 'play', () => {})
  for (let burst = 1; burst <= 2; burst++) {
    clock.now += machineGun.pause + 1
    for (let round = 0; round < machineGun.burst; round++) {
      clock.now += machineGun.reload + .001
      assert.equal(body.shoot(), true)
      view.update(.01)
      assert.equal(play.mock.callCount(), burst)
    }
    assert.equal(body.shoot(), false, 'the real gun rests between bursts')
    view.update(.01)
    assert.equal(play.mock.callCount(), burst)
  }
  body.takeHit(1000)
  clock.now += 10
  assert.equal(body.shoot(), false)
  view.update(.01)
  assert.equal(play.mock.callCount(), 2)
})

test('Krupanj gives real machine-gun rounds a visible tracer while the default picture and projectile physics stay intact', async() => {
  const { default: MachineGunner } = await import('/core/gameplay/bodies/soldiers/MachineGunner.js')
  const { default: MachineGunnerSprite } = await import('/core/actor/soldiers/MachineGunnerSprite.js')
  const { topProjection } = await import('/core/actor/projection.js')
  const { roundArt } = await import('/scenes/krupanj/roundArt.js')
  const clock = { now: 0 }
  const body = new MachineGunner({ clock })
  clock.now = 4
  assert.equal(body.shoot(), true)
  const [round] = body.bullets.projectiles
  const physical = () => [round.x, round.y, round.z, round.vx, round.vy, round.vz, round.state, round.damage]
  const before = physical()
  const projection = topProjection({ pxPerMeter: 40 })
  const normal = new MachineGunnerSprite(body, { projection })
  normal.update(0)
  assert.equal(normal.projectileViews.get(round).tracer, undefined)
  const night = new MachineGunnerSprite(body, { projection, roundArt })
  night.update(0)
  const tracer = night.projectileViews.get(round)
  assert.equal(tracer.tracer, roundArt.tracer)
  assert.ok(tracer.tracer.length * .625 >= 12 && tracer.tracer.width * .625 >= 3,
    'the tracer remains readable when the full yard is reduced to a 1200px screen')
  const fills = []
  const paint = { ...context, fillRect() {
    fills.push(this.fillStyle)
  } }
  tracer.update()
  tracer.render(paint, { x: 0, y: 0 })
  assert.deepEqual(fills, [roundArt.tracer.outline, roundArt.tracer.color, roundArt.tracer.core])
  assert.deepEqual(physical(), before)
})
