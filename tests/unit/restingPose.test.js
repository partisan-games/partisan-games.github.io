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

test('a plane with its wheels level stands level, its lowest point on the ground', () => {
  const { restPitch, restHeight } = restingPose(model([[0, -1.5, -2], [0, -1.5, 3], [0, 1, 0]]))
  assert.equal(restPitch, 0)
  assert.ok(Math.abs(restHeight - 1.5) < 1e-9, restHeight)
})
