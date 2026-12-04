import { test } from 'node:test'
import assert from 'node:assert/strict'
import { firearmOf } from '/core/gameplay/Firearm.js'
import { hits } from '/core/gameplay/durability.js'
import HeatedFirearm, { barrelHeat } from '/core/gameplay/HeatedFirearm.js'

const dt = 1 / 30
const flak = firearmOf('flakvierling38')

/** The seconds until the gun, its trigger held from cold, first refuses to fire for heat. */
const secondsToOverheat = gun => {
  for (let t = 0; t < 600; t += dt) {
    gun.pull(true, dt)
    if (gun.overheated) return t
  }
  return Infinity
}

test('the Flakvierling fires its four guns automatically, a 20 mm shell a round, from four magazines of 20', () => {
  assert.equal(flak.automatic, true)
  assert.ok(Math.abs(flak.repeat - 60 / 1800) < 1e-12)
  assert.equal(flak.magazine, 80)
  assert.equal(flak.damage, hits.cannon20.damage)
})

test('held down, the barrels grow too hot after their rounds above the lasting rate, reloads included', () => {
  const seconds = secondsToOverheat(new HeatedFirearm(flak))
  assert.ok(seconds > 20 && seconds < 45, `${seconds.toFixed(1)} s`)
})

test('fired no faster than the barrels bear, the gun never grows too hot', () => {
  const gun = new HeatedFirearm(flak)
  const every = 60 / barrelHeat.sustained
  for (let t = 0, next = 0; t < 300; t += dt) {
    const pull = t >= next
    if (gun.pull(pull, dt)) next = t + every
  }
  assert.equal(gun.overheated, false)
})

test('too hot, it does not fire until cooled, and its readiness fills as it cools', () => {
  const gun = new HeatedFirearm(flak)
  secondsToOverheat(gun)
  assert.equal(gun.readiness, 0)
  let cooled = 0
  while (gun.heat - gun.cooling * dt > gun.resume) {
    assert.equal(gun.pull(true, dt), false)
    cooled += dt
  }
  assert.ok(cooled > 5 && cooled < 15, `${cooled.toFixed(1)} s to cool`)
  assert.equal(gun.pull(true, dt), true, 'cooled, it fires again')
})
