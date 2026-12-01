import { test } from 'node:test'
import assert from 'node:assert/strict'
import Parachutist, { parachutist } from '/core/gameplay/bodies/characters/Parachutist.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import landedSoldier from '/scenes/drvar/landing.js'

const fall = (body, seconds, dt = 1 / 30) => {
  for (let t = 0; t < seconds; t += dt) body.update(dt)
}

test('a parachutist sinks at his descent speed, drifting with the wind, and lands on the ground', () => {
  const body = new Parachutist({ y: 50, drift: { x: 1, z: -.5 }, groundAt: () => 2 })
  fall(body, 2)
  assert.ok(Math.abs(body.y - (50 - 2 * parachutist.descent)) < .2, `${body.y}`)
  assert.ok(body.x > 1.9 && body.z < -.9)
  assert.equal(body.landed, false)
  fall(body, 10)
  assert.equal(body.landed, true)
  assert.equal(body.feet, 2)
  const { x } = body
  fall(body, 1)
  assert.equal(body.x, x, 'once down he no longer drifts')
})

test('he is down for good wherever he lands, even where his feet come out a rounding above the ground', () => {
  // (3.109 + .9) - .9 is a little more than 3.109
  const ground = 3.1090021668989554
  for (const alive of [true, false]) {
    const body = new Parachutist({ y: 20, groundAt: () => ground })
    if (!alive) body.takeHit(body.health.maximum)
    fall(body, 5)
    assert.ok(body.feet > ground, 'the rounding this guards against')
    assert.equal(body.grounded, true)
    assert.equal(body.landed, alive)
  }
})

test('shot dead in the air he still sinks under his canopy and lies where he lands, never landed', () => {
  const body = new Parachutist({ y: 30 })
  body.takeHit(body.health.maximum)
  fall(body, 10)
  assert.equal(body.dead, true)
  assert.equal(body.landed, false)
  assert.equal(body.feet, 0)
  body.setState('landed')
  assert.equal(body.state, 'dead', 'landing controls cannot revive a casualty')
})

test('selecting landed uses the real ground and stops drift immediately', () => {
  const body = new Parachutist({ x: 3, z: 2, y: 25, drift: { x: .6, z: -.2 }, groundAt: (x, z) => x / 4 + z / 2 })
  body.setState('landed')
  assert.equal(body.feet, 1.75)
  assert.deepEqual([body.vx, body.vy, body.vz], [0, 0, 0])
  fall(body, 1)
  assert.deepEqual([body.x, body.feet, body.z], [3, 1.75, 2])
})

test('collapse is a grounded landing phase which finishes without restarting descent', () => {
  const body = new Parachutist({ y: 20, drift: { x: .6, z: -.2 } })
  body.setState('collapse')
  assert.equal(body.feet, 0)
  assert.equal(body.landed, true)
  assert.deepEqual([body.vx, body.vy, body.vz], [0, 0, 0])
  body.update(parachutist.collapseSeconds - .01)
  assert.equal(body.state, 'collapse')
  body.update(.02)
  assert.equal(body.state, 'landed')
  assert.equal(body.feet, 0)
})

for (const lethal of [false, true]) test(`the Drvar ground fighter retains ${lethal ? 'death' : 'all airborne wounds'} on landing`, () => {
  const body = new Parachutist({ y: 20, health: 150 })
  const source = new Character()
  body.takeHit(20, source)
  body.takeHit(lethal ? 200 : 30, source)
  fall(body, 10)
  const soldier = landedSoldier(body, { x: 6, z: -3, groundAt: () => 2 })
  assert.equal(soldier.health.maximum, 150)
  assert.equal(soldier.health.current, lethal ? 0 : 100)
  assert.equal(soldier.hitsTaken, 2, 'the transfer neither erases nor invents a hit')
  assert.equal(soldier.hitBy, source)
  assert.equal(soldier.state, lethal ? 'dead' : 'idle')
  assert.deepEqual([soldier.x, soldier.y - soldier.size.height / 2, soldier.z], [6, 2, -3])
})

test('a rifleman on the ground hits a parachutist above him', () => {
  const body = new Parachutist({ x: 20, y: 20 })
  const rifleman = new Character({ reach: 100, damage: [200, 200], targets: [body], aimable: true,
    pitchRange: { min: -Math.PI / 2, max: Math.PI / 2 } })
  rifleman.y = rifleman.size.height / 2
  rifleman.yaw = 0
  rifleman.pitch = Math.atan2(body.y - rifleman.eye.y, body.x)
  rifleman.land({ kind: 'attack', time: 0, length: .3, landed: false })
  assert.equal(body.dead, true)
})
