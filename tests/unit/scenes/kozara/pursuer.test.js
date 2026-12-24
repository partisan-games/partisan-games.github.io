import { test } from 'node:test'
import assert from 'node:assert/strict'
import Pursuer, { pursuit } from '/scenes/kozara/pursuer.js'

const potez = over => ({ x: 0, y: over, z: 0, yaw: 0, pitch: 0, speed: 0, size: { length: 7, height: 3, width: 9 }, alive: true,
  airborne: true, health: 0, takeHit(damage) {
    this.health += damage
  } })

test('it sets off behind the Potez and closes on it, firing once it has it before its guns', () => {
  const target = potez(300), chaser = Pursuer.behind(target, { groundAt: () => 0, random: () => .5 })
  assert.ok(chaser.x < -pursuit.behind + 1 && chaser.y > target.y, 'behind and above')
  for (let i = 0; i < 600 && !chaser.shots; i++) chaser.update(.05)
  assert.ok(chaser.shots > 0, 'it caught up and fired')
  for (let i = 0; i < 60; i++) chaser.update(1 / 60)
  assert.ok(target.health > 0, 'its rounds flew into the Potez')
})

test('it keeps its floor over the land, so it cannot follow the Potez down a valley', () => {
  const target = potez(20), chaser = Pursuer.behind(target, { groundAt: () => 0, random: () => 0 })
  let lowest = Infinity
  for (let i = 0; i < 400; i++) {
    chaser.update(.05)
    lowest = Math.min(lowest, chaser.y)
  }
  assert.ok(chaser.alive && chaser.airborne, 'it did not fly into the ground')
  assert.ok(lowest > pursuit.floor * .7, `it stayed high, lowest ${lowest.toFixed(0)} m`)
})
