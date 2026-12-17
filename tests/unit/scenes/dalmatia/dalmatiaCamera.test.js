import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import ChaseCamera from '/core3d/actor/ChaseCamera.js'
import UprightCamera from '/scenes/dalmatia/UprightCamera.js'

test('a car on its back is still seen from above and behind, never from under the land', () => {
  const car = new THREE.Object3D()
  car.position.set(0, 1, 0)
  const camera = new THREE.PerspectiveCamera()
  const chase = new ChaseCamera({ camera, mesh: car, offset: [0, 2, -5], lookAt: [0, 2, 5], speed: 4 })
  const upright = new UprightCamera({ chase, groundAt: () => 0 })
  car.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI)
  for (let i = 0; i < 60; i++) upright.update(1 / 30)
  assert.ok(camera.position.y > 2.5, `${camera.position.y.toFixed(2)} m high`)
  assert.ok(camera.position.z < -4, `${camera.position.z.toFixed(2)} m along`)
})
