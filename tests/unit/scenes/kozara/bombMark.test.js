import { test } from 'node:test'
import assert from 'node:assert/strict'
import FallingBomb from '/core/gameplay/bodies/projectiles/FallingBomb.js'
import { earthGravity } from '/core/gameplay/gravity.js'
import { bombFall } from '/scenes/kozara/bombMark.js'
import { bombFrom } from '/core/gameplay/bodies/aircraft/FreePlane.js'

test('the bomb mark shows where a bomb let go now comes down, on sloping ground too', () => {
  const groundAt = x => 100 + x * .05
  const plane = { x: 0, y: 200, z: 0, yaw: .4, pitch: -.1, speed: 55, size: { height: 2 }, gravity: earthGravity }
  const bomb = new FallingBomb({ groundAt, life: 30 })
  bomb.launch(bombFrom(plane), plane.yaw, plane.pitch, plane.speed)
  for (let i = 0; i < 3000 && !bomb.bursts; i++) bomb.update(1 / 60)
  const mark = bombFall(plane, groundAt)
  assert.ok(bomb.bursts, 'the bomb came down')
  assert.ok(Math.hypot(mark.x - bomb.x, mark.z - bomb.z) < 3, `within a few metres: ${mark.x} ${mark.z} ${bomb.x} ${bomb.z}`)
  assert.ok(mark.x > 100, 'well ahead of the plane, not under it')
})
