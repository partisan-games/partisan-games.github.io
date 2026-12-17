import { test } from 'node:test'
import assert from 'node:assert/strict'
import PowerMeter from '/ui/PowerMeter.js'

const charge = (meter, seconds) => {
  for (let i = 0; i < seconds * 60; i++) meter.charge(1 / 60)
}

test('the cannon power rises from 10 to 25 while held and drops back to 10 after a shot', () => {
  const meter = new PowerMeter({ min: 10, max: 25, chargePerSecond: 12 })
  assert.equal(meter.share, 0)

  charge(meter, .5)
  assert.ok(Math.abs(meter.value - 16) < 1e-9, `after half a second: ${meter.value}`)

  charge(meter, 5)
  assert.equal(meter.value, 25)
  assert.equal(meter.share, 1)

  meter.reset()
  assert.equal(meter.value, 10)
})

test('a power meter puts nothing on the page: the game draws its share in its own corner', () => {
  const before = document.body.children.length
  new PowerMeter({ min: 10, max: 25, chargePerSecond: 12 })
  assert.equal(document.body.children.length, before)
})
