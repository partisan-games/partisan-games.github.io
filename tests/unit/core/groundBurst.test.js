import { test } from 'node:test'
import assert from 'node:assert/strict'
import ProjectilePool from '/core/gameplay/bodies/projectiles/ProjectilePool.js'
import Missile from '/core/gameplay/bodies/projectiles/Missile.js'
import FallingBomb from '/core/gameplay/bodies/projectiles/FallingBomb.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'

// a low vehicle on the ground, and a shot coming down onto it in one long step that reaches the ground beyond it
const vehicle = () => new Building({ size: { length: 3, height: 2, width: 3 }, x: 0, y: 1, z: 0, health: 5000 })

for (const [name, make] of [['rocket', () => new Missile()], ['bomb', () => new FallingBomb()]])
  test(`a ${name} hits a low target it passes through in the step that brings it to the ground, and bursts once`, () => {
    const pool = new ProjectilePool(make), target = vehicle()
    const shot = pool.fire({ x: 0, y: 3, z: 2 }, Math.PI / 2, -Math.PI / 4, 100)
    pool.update(1 / 20, [target])
    assert.equal(target.hitsTaken, 1, 'the target is hit')
    pool.update(1 / 20, [target])
    assert.equal(shot.bursts, 1, 'one burst, on the target')
    // the next shot of the pool, the same projectile, flies and bursts on bare ground as before
    const again = pool.fire({ x: 50, y: 3, z: 2 }, Math.PI / 2, -Math.PI / 4, 100)
    assert.equal(again, shot)
    for (let i = 0; i < 3; i++) pool.update(1 / 20, [target])
    assert.equal(shot.bursts, 2, 'it bursts on the ground')
    assert.equal(target.hitsTaken, 1)
  })
