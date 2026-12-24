import { test } from 'node:test'
import assert from 'node:assert/strict'
import runOver, { crushing } from '/core/gameplay/runOver.js'

const man = (x, z, alive = true) => ({ x, z, alive })

test('a man near the middle of a vehicle fast enough dies under it; one farther off, the dead and those under a slow car do not', () => {
  const under = man(1, 1), beside = man(2, 1), dead = man(0, 0, false)
  assert.deepEqual(runOver({ x: 0, z: 0, speed: 6, kind: 'armoredCar' }, [under, beside, dead]), [under])
  assert.deepEqual(runOver({ x: 0, z: 0, speed: -4, kind: 'armoredCar' }, [under]), [], 'a car rolling slowly crushes no one')
  assert.deepEqual(runOver({ x: 0, z: 0, speed: 0, kind: 'tank' }, [under, beside]), [under], 'tracks crush at any speed')
  assert.ok(crushing.tank.near < crushing.armoredCar.near)
  assert.deepEqual(runOver({ x: 0, z: 0, speed: 0, kind: 'tank' }, [beside], { near: 3, speed: 0 }), [beside], 'a game\'s own measure')
})
