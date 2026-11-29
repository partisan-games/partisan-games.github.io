import { test } from 'node:test'
import assert from 'node:assert/strict'
import Firearm, { aimError, firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import Character from '/core/gameplay/bodies/characters/Character.js'

const dt = 1 / 30
const rifle = { ...firearmOf('mauserM24'), damage: [80, 120] }
const machineGun = { ...firearmOf('mg42', { reach: 300 }), damage: [40, 60] }

/** Shots fired over `seconds` with the trigger held, or pulled anew each frame it is `clicking`. */
const shots = (gun, seconds, clicking = false) => {
  let fired = 0
  for (let t = 0, frame = 0; t < seconds; t += dt, frame++)
    if (gun.pull(clicking ? frame % 2 === 0 : true, dt)) fired++
  return fired
}

test('guns take their rate, magazine and range from the real weapon table', () => {
  assert.equal(rifle.automatic, false)
  assert.equal(rifle.repeat, 4, 'a Mauser fires 15 aimed rounds a minute')
  assert.equal(rifle.magazine, 5)
  assert.equal(rifle.reach, 500)
  assert.equal(firearmOf('mauserM24', { scale: .1 }).reach, 50, 'a game scales the range')
  assert.equal(machineGun.automatic, true)
  assert.ok(Math.abs(machineGun.repeat - .05) < 1e-12, 'an MG 42 fires 1200 rounds a minute')
  assert.equal(machineGun.magazine, 50, 'its first belt')
  assert.equal(machineGun.reach, 300, 'the game reach where the table has no range')
})

test('a rifle fires once a pull, no faster than its bolt allows', () => {
  assert.equal(shots(new Firearm(rifle), 9), 1, 'held, it fires once')
  const fired = shots(new Firearm(rifle), 9, true)
  assert.equal(fired, Math.ceil(9 / rifle.repeat))
})

test('a shot strays more the farther its target: near it mostly hits a man, far it hardly ever does', () => {
  const offBy = distance => aimError(distance) * distance
  assert.ok(offBy(50) < .5, `within ${offBy(50).toFixed(2)} m of a man at 50 m`)
  assert.ok(offBy(200) > 2.5, `up to ${offBy(200).toFixed(2)} m off at 200 m`)
  assert.ok(offBy(500) > 10, 'and far off at the edge of its range')
})

test('a rifle pulled before its bolt is worked fires the moment it can, not a click later', () => {
  const gun = new Firearm(rifle)
  assert.equal(gun.pull(true, dt), true, 'the first click fires at once')
  gun.pull(false, dt)
  assert.equal(gun.pull(true, dt), false, 'a click a moment later waits for the bolt')
  let fired = 0, waited = 0
  while (!fired && waited < 10) {
    if (gun.pull(false, dt)) fired++
    waited += dt
  }
  assert.equal(fired, 1, 'without another click')
  // two frames of the bolt passed before the wait was counted: the click and the release
  assert.ok(Math.abs(waited + 2 * dt - rifle.repeat) < dt, `after its ${rifle.repeat} s, not ${(waited + 2 * dt).toFixed(2)} s`)
})

test('a machine gun fires while held, then reloads its empty magazine', () => {
  const { repeat, magazine, reload } = machineGun
  const gun = new Firearm(machineGun)
  assert.equal(shots(gun, magazine * repeat), magazine)
  assert.equal(gun.reloading, true)
  // the last shot left a repeat before the magazine ran out
  assert.equal(shots(gun, reload - repeat - .1), 0)
  assert.ok(shots(gun, .3) > 0, 'loaded again')
})

test('the player fires his gun the moment it allows, and takes up another one', () => {
  const body = new Character({ walks: false, actions: { attack: .1 } })
  const input = { attack: true }
  const keys = new TriggerKeys(body, input, new Firearm(rifle))
  keys.update(dt)
  assert.equal(body.state, 'attack')
  assert.equal(body.reach, rifle.reach)
  keys.equip(new Firearm(machineGun))
  assert.deepEqual(body.damage, machineGun.damage)
})

test('its readiness fills from a shot to the next, and through a reload', () => {
  const gun = new Firearm(rifle)
  assert.equal(gun.readiness, 1)
  gun.pull(true, 0)
  gun.pull(false, gun.repeat / 2)
  assert.ok(Math.abs(gun.readiness - .5) < 1e-9)
  gun.pull(false, gun.repeat / 2)
  assert.equal(gun.readiness, 1)
  for (let shot = 1; shot < gun.magazine; shot++) {
    gun.pull(false, gun.repeat)
    gun.pull(true, 0)
  }
  assert.equal(gun.reloading, true)
  gun.pull(false, gun.reload / 4)
  assert.ok(Math.abs(gun.readiness - .25) < 1e-9)
})
