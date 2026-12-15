import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three'
import { restingPose } from '/core3d/actor/aircraft/restingPose.js'

const model = points => new Group().add(new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points.flat(), 3))))

test('a tail-wheel plane rests on its main wheels and its tail wheel, nose up', () => {
  // its main wheels 2 m under its middle, a metre ahead, and its tail wheel a metre under it, 5 m behind; nose at -z
  const { restPitch, restHeight } = restingPose(model([[0, -2, -1], [0, -1, 5], [0, 1, -4]]))
  const lean = Math.atan2(1, 6)
  assert.ok(Math.abs(restPitch - lean) < .002, restPitch)
  // both wheels on the ground
  for (const [y, z] of [[-2, -1], [-1, 5]]) assert.ok(Math.abs(y * Math.cos(restPitch) - z * Math.sin(restPitch) + restHeight) < .01)
})

test('a tail-wheel plane whose model has its origin in the nose, ahead of the main wheels, rests on its tail, not its nose', () => {
  // its nose at the origin, main wheels 2 m under it a metre behind, its tail wheel a metre under it, 7 m behind
  const { restPitch, restHeight } = restingPose(model([[0, 0, -1], [0, -2, 1], [0, -1, 7], [0, 1, 7]]))
  assert.ok(Math.abs(restPitch - Math.atan2(1, 6)) < .002, restPitch)
  for (const [y, z] of [[-2, 1], [-1, 7]]) assert.ok(Math.abs(y * Math.cos(restPitch) - z * Math.sin(restPitch) + restHeight) < .01)
})

test('a plane on a nose wheel rests on it and its main wheels, though the middle of its box lies behind them', () => {
  // its nose wheel 1.5 m under its middle, 3 m ahead, its main wheels as low, 2 m behind, and a long tail, its bottom
  // a metre under the middle: a tail-wheel plane would sit back on it
  const points = [[0, -1.5, -3], [0, -1.5, 2], [0, -1, 9], [0, 1, 9]]
  assert.ok(Math.abs(restingPose(model(points)).restPitch - Math.atan2(.5, 7)) < .002)
  const { restPitch, restHeight } = restingPose(model(points), [], { noseWheel: true })
  assert.equal(restPitch, 0)
  assert.ok(Math.abs(restHeight - 1.5) < 1e-9, restHeight)
})

test('a plane with its wheels level stands level, its lowest point on the ground', () => {
  const { restPitch, restHeight } = restingPose(model([[0, -1.5, -2], [0, -1.5, 3], [0, 1, 0]]))
  assert.equal(restPitch, 0)
  assert.ok(Math.abs(restHeight - 1.5) < 1e-9, restHeight)
})
