import { test } from 'node:test'
import assert from 'node:assert/strict'
import Bomb from '/core/gameplay/bodies/projectiles/Bomb.js'

const released = plane => {
  const bomb = new Bomb()
  bomb.release({ x: 0, y: 20, z: 0 }, plane)
  return bomb
}

test('a bomb leaves along the nose of its plane: never back nor up, whatever way the plane moves', () => {
  const level = { forward: 1, pitch: 0 }
  for (const [vx, vy] of [[20, 0], [20, 8], [-3, 5], [5, -4]]) {
    const bomb = released({ ...level, vx, vy })
    assert.equal(bomb.yaw, 0)
    assert.ok(bomb.vx >= 0, `forward, from ${vx}, ${vy}`)
    assert.equal(bomb.vy, 0, `level, from ${vx}, ${vy}`)
  }
  const left = released({ forward: -1, pitch: 0, vx: 4, vy: 0 })
  assert.equal(left.yaw, Math.PI)
  assert.ok(left.vx <= 0, 'a plane facing left drops it straight down, not to the right')
})

test('from a diving plane it leaves along the dive, at the plane\'s speed', () => {
  const pitch = -Math.PI / 3, speed = 30
  const bomb = released({ forward: -1, pitch, vx: -speed * Math.cos(pitch), vy: speed * Math.sin(pitch) })
  assert.ok(Math.abs(Math.hypot(bomb.vx, bomb.vy) - speed) < 1e-9)
  assert.ok(Math.abs(Math.atan2(bomb.vy, -bomb.vx) - pitch) < 1e-9)
})
