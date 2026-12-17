import { test } from 'node:test'
import assert from 'node:assert/strict'
import Firearm, { aimError, firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import Character from '/core/gameplay/bodies/characters/Character.js'

const dt = 1 / 30
const rifle = firearmOf('mauserM24')
const machineGun = firearmOf('mg42', { reach: 300 })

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
  assert.equal(machineGun.reach, 1000, 'the range assumed where the table has none')
})

test('a rifle fires once a pull, no faster than its bolt allows', () => {
  assert.equal(shots(new Firearm(rifle), 9), 1, 'held, it fires once')
  const fired = shots(new Firearm(rifle), 9, true)
  assert.equal(fired, Math.ceil(9 / rifle.repeat))
})

test('a shot in battle hits a man at 30 m about every other time, at 100 m rarely and at 200 m hardly ever', () => {
  // a standing man, half a metre wide and 1.8 m tall, aimed at his middle; the shot strays evenly within the error
  const hits = distance => Math.min(1, .25 / (aimError * distance)) * Math.min(1, .9 / (aimError * distance))
  assert.ok(Math.abs(hits(30) - .5) < .1, `${hits(30).toFixed(2)} at 30 m`)
  assert.ok(hits(100) > .05 && hits(100) < .08, `${hits(100).toFixed(3)} at 100 m`)
  assert.ok(hits(200) < .025, `${hits(200).toFixed(3)} at 200 m`)
})

test('a rifle needs a new press after cycling its bolt or reloading', () => {
  for (const magazine of [rifle.magazine, 1]) {
    const gun = new Firearm({ ...rifle, magazine })
    assert.equal(gun.pull(true, 0), true)
    gun.pull(false, dt)
    assert.equal(gun.pull(true, dt), false, 'the press comes too early')
    assert.equal(gun.pull(true, gun.reloading ? gun.reload : gun.repeat), false, 'holding the early press does not fire')
    assert.equal(gun.readiness, 1)
    assert.equal(gun.pull(false, dt), false, 'releasing does not fire')
    assert.equal(gun.pull(true, dt), true, 'a fresh press fires')
  }
})

test('holding fire through a blocked rifle attack does not start a shot when the player recovers', () => {
  let attacks = 0
  const body = { swing: true, attack: () => {
    attacks++
  } }
  const input = { attack: true }
  const keys = new TriggerKeys(body, input, new Firearm(rifle))
  keys.update(dt)
  body.swing = false
  keys.update(dt)
  assert.equal(attacks, 0)
  input.attack = false
  keys.update(dt)
  input.attack = true
  keys.update(dt)
  assert.equal(attacks, 1)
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
  assert.deepEqual(body.damage, [machineGun.damage, machineGun.damage])
})

test('a queued touch tap fires one shot', () => {
  const body = new Character({ walks: false, actions: { attack: .1 } })
  let pending = true
  const input = { attack: false, consumeTapAttack: () => {
    const queued = pending
    pending = false
    return queued
  } }
  const keys = new TriggerKeys(body, input, new Firearm(rifle))

  keys.update(dt)
  keys.update(dt)

  assert.equal(keys.firearm.rounds, rifle.magazine - 1)
})

test('a shot of the player from a gun of the weapon table strikes its target for the damage of the gun', () => {
  const gun = firearmOf('flakvierling38')
  const target = new Character({ walks: false, x: 10, health: gun.damage * 2 })
  const body = new Character({ walks: false, actions: { attack: .1 }, targets: [target] })
  const keys = new TriggerKeys(body, { attack: true }, new Firearm(gun))
  keys.update(dt)
  for (let t = 0; t < 1 && target.health.current === target.health.maximum; t += dt) body.update(dt)
  assert.equal(target.health.maximum - target.health.current, gun.damage)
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
