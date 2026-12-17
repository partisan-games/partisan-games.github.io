import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import GrenadeHand, { grenades, tossGrenade } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Grenadier, { grenadier } from '/core/gameplay/controllers/Grenadier.js'

const stickGrenade = grenades.stick

/** A soldier facing +x whose throw lasts 3 s, as the Mixamo throw does, with his hand and grenade, as a scene updates them. */
function thrower(options) {
  const body = new Character({ actions: { attack: .5, throw: 3 }, ...options })
  const hand = new GrenadeHand(body)
  const bursts = []
  hand.grenade.onBurst = point => bursts.push(point)
  const play = seconds => {
    for (let i = 0; i < Math.round(seconds * 30); i++)
      for (const part of [hand, body, hand.grenade]) part.update(1 / 30)
  }
  return { body, hand, bursts, play }
}

test('a thrown stick grenade leaves the hand at its release, lands ahead the way he faces and bursts when its fuse burns down', () => {
  const { body, hand, bursts, play } = thrower()
  body.attack('throw')
  play(3 - tossGrenade.release - .1)
  assert.equal(hand.grenade.active, false, 'still in his hand')
  play(.2)
  assert.equal(hand.grenade.active, true, 'thrown')
  play(stickGrenade.flight - .05)
  assert.ok(Math.abs(hand.grenade.x - stickGrenade.distance) < 1, `lands ${stickGrenade.distance} m ahead: ${hand.grenade.x}`)
  assert.ok(Math.abs(hand.grenade.z) < 1e-9)
  assert.equal(bursts.length, 0, 'not yet')
  play(stickGrenade.fuse - stickGrenade.flight)
  assert.equal(bursts.length, 1, `bursts ${stickGrenade.fuse} s after the throw`)
  assert.ok(bursts[0].x > stickGrenade.distance, 'where it rolled to')
})

test('a fallen paratrooper cancels his throw only while the grenade is still in his hand', () => {
  for (const released of [false, true]) {
    const body = new FrontSoldier({ groundAt: () => 0, throwsGrenades: true })
    const target = { x: 15, z: 0, alive: true }
    let bursts = 0
    const hand = new GrenadeHand(body, { onBurst: () => {
      bursts++
    } })
    hand.throwAt(target)
    assert.equal(body.throwGrenade(target, 3), true)
    assert.equal(body.exposed, true)
    const advance = seconds => {
      for (let i = 0; i < Math.round(seconds * 30); i++) {
        body.update(1 / 30)
        hand.update()
        hand.grenade.update(1 / 30)
      }
    }
    advance(released ? 2 : 1)
    assert.equal(hand.grenade.active, released)
    body.takeHit(body.health.maximum)
    advance(6)
    assert.equal(bursts, released ? 1 : 0)
    assert.equal(body.state, 'dead')
  }
})

test('one throw lets one grenade go, and none while the last still flies', () => {
  const { body, hand, play } = thrower()
  body.attack('throw')
  play(3.1)
  const { x } = hand.grenade
  body.attack('throw')
  play(3.1)
  assert.ok(hand.grenade.x > x, 'the first flies on, not thrown again from his hand')
  assert.equal(body.shotsFired, 0, 'a throw is no shot')
})

test('a grenadier throws at the nearest target within a throw, not at one too near or too far, and stands to throw', () => {
  const { body, hand, bursts, play } = thrower({ crouch: true })
  body.crouched = true
  const target = new Character({ x: grenadier.reach + 5, z: 0 })
  const controller = new Grenadier(hand, [target])
  const frames = seconds => {
    for (let i = 0; i < Math.round(seconds * 30); i++) {
      controller.update()
      play(1 / 30)
    }
  }
  frames(.5)
  assert.equal(body.swing, null, 'out of his throw')
  target.x = grenadier.near - 2
  frames(.5)
  assert.equal(body.swing, null, 'so near the burst would reach him')
  Object.assign(target, { x: 0, z: -15 })
  frames(.1)
  assert.equal(body.swing?.kind, 'throw', 'he throws')
  assert.equal(body.crouched, false, 'standing')
  frames(3 + grenades.stick.fuse)
  assert.equal(bursts.length, 1)
  assert.ok(Math.hypot(bursts[0].x - target.x, bursts[0].z - target.z) < 4, `by the target: ${JSON.stringify(bursts[0])}`)
})

test('a Molotov cocktail bursts where it first meets the ground, not after a fuse and not bouncing on', () => {
  const body = new Character({ actions: { attack: .5, throw: 3 } })
  const hand = new GrenadeHand(body, { kind: grenades.molotov })
  const bursts = []
  hand.grenade.onBurst = point => bursts.push(point)
  hand.throwAt({ x: 10, z: 0 })
  body.attack('throw')
  for (let i = 0; i < 6 * 30 && !bursts.length; i++)
    for (const part of [hand, body, hand.grenade]) part.update(1 / 30)
  assert.equal(bursts.length, 1)
  assert.ok(Math.abs(bursts[0].x - 10) < .5 && bursts[0].y === 0, `on the ground where it was thrown: ${JSON.stringify(bursts[0])}`)
})

test('a bomber on the rim of a cut throws ahead of a wagon passing at 6 m/s, after holding his grenade up, and it bursts on its floor by the man aboard', () => {
  const floor = 1.1, speed = 6
  // a man riding a flat wagon along -z, the wagon's floor 2.4 m wide and 10 m long under him
  const rider = { x: 0, y: floor + .9, z: 20, alive: true }
  const onWagon = (x, z) => Math.abs(x) < 1.2 && Math.abs(z - rider.z) < 5
  const body = new Character({ x: 11, z: 0, y: 6.9, actions: { attack: .5, throw: 3 }, groundAt: () => 6 })
  const hand = new GrenadeHand(body, { groundAt: (x, z) => onWagon(x, z) ? floor : 0, cooked: true })
  const bursts = []
  hand.grenade.onBurst = point => bursts.push({ ...point, rider: { ...rider } })
  const controller = new Grenadier(hand, [rider], { windup: 1, lead: true })
  const dt = 1 / 30
  let thrownAfter = null
  for (let t = 0; t < 8 && !bursts.length; t += dt) {
    rider.z -= speed * dt
    controller.update(dt)
    for (const part of [hand, body, hand.grenade]) part.update(dt)
    if (thrownAfter === null && body.swing?.kind === 'throw') thrownAfter = t
  }
  assert.ok(thrownAfter >= 1 - 1e-9, `he holds it up a second first: ${thrownAfter}`)
  assert.equal(bursts.length, 1)
  const [{ x, y, z, rider: aboard }] = bursts
  assert.ok(Math.hypot(x - aboard.x, z - aboard.z) < 2, `by the rider: ${(Math.hypot(x - aboard.x, z - aboard.z)).toFixed(2)} m`)
  assert.ok(Math.abs(y - floor) < .2, `on the floor of the wagon: ${y.toFixed(2)}`)
})
