import { test } from 'node:test'
import assert from 'node:assert/strict'
import { followNose, goal, homeBearing, landedHome } from '/scenes/kozara/Main.js'

test('the chase camera turns after the plane\'s nose, not ahead of it, and the short way round', () => {
  const view = { yaw: 0, pitch: 0 }
  const plane = { yaw: 0, pitch: .5 }
  followNose(view, plane, 1 / 30)
  assert.ok(view.pitch > 0 && view.pitch < .5, 'it lags the nose as the plane climbs')
  for (let i = 0; i < 90; i++) followNose(view, plane, 1 / 30)
  assert.ok(Math.abs(view.pitch - .5) < 1e-3, 'and catches up')

  const across = { yaw: 3, pitch: 0 }
  followNose(across, { yaw: -3, pitch: 0 }, 1 / 30)
  assert.ok(across.yaw > 3, 'it turns across the back, not all the way round')
})

test('the Potez is home only standing near its field with its bombs spent', () => {
  const home = { x: 0, z: 0 }, plane = { x: 100, z: 0, parked: true, bombsLeft: 0 }
  assert.ok(landedHome(plane, home))
  assert.ok(!landedHome({ ...plane, bombsLeft: 8 }, home), 'not before it set off')
  assert.ok(!landedHome({ ...plane, parked: false }, home), 'not still rolling or wrecked')
  assert.ok(!landedHome({ ...plane, x: goal.field + 1 }, home), 'not landed in a field elsewhere')
})

test('the arrow home points ahead, to the left or behind as the field lies from the nose', () => {
  const plane = { x: 0, z: 0, yaw: 0 }
  const near = (a, b) => Math.abs(a - b) < 1e-9
  assert.ok(near(homeBearing(plane, { x: 100, z: 0 }), 0), 'ahead')
  assert.ok(near(homeBearing(plane, { x: 0, z: -100 }), Math.PI / 2), 'to the left, north of an east-flying plane')
  assert.ok(near(Math.abs(homeBearing(plane, { x: -100, z: 0 })), Math.PI), 'behind')
  assert.ok(near(homeBearing({ ...plane, yaw: 3 }, { x: 100, z: 1e-9 }), -3), 'the short way round')
})
