import { test } from 'node:test'
import assert from 'node:assert/strict'
import Flak from '/core/gameplay/bodies/artillery/Flak.js'
import AntiTankGun from '/core/gameplay/bodies/artillery/AntiTankGun.js'
import Bullet from '/core/gameplay/bodies/projectiles/Bullet.js'
import GameClock from '/core/runtime/GameClock.js'
import { hits } from '/core/gameplay/durability.js'

/** A round of `damage` fired at `target` that hits it at once. */
function strike(target, damage, explosive = false) {
  const round = new Bullet({ damage: { min: damage, max: damage }, explosive, random: () => 0 })
  round.launch({ x: 0, y: 0, z: 0 }, 0, 0, 10)
  round.update(.01)
  round.strike({ target, time: 0 })
}

test('machine-gun rounds silence a gun by its crew of two, while its steel takes only explosions', () => {
  for (const Gun of [Flak, AntiTankGun]) {
    const gun = new Gun({ clock: new GameClock() })
    for (let i = 0; i < 3; i++) strike(gun, hits.machineGun.damage)
    assert.equal(gun.alive, true, `${Gun.name}: one man still serves it`)
    assert.equal(gun.health.current, gun.health.maximum, 'the bullets hit the men, not the gun')
    strike(gun, hits.machineGun.damage)
    assert.equal(gun.alive, false, `${Gun.name}: silent once the last man falls`)
    const shelled = new Gun({ clock: new GameClock() })
    strike(shelled, hits.cannon20.damage, true)
    assert.equal(shelled.health.current, shelled.health.maximum - hits.cannon20.damage, 'a 20 mm shell hits the gun itself')
  }
})
