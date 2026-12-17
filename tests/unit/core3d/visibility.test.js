import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import limitVisibility from '/core3d/visibility.js'

test('a limited visibility fogs and cuts the view at its distance, and no one sees beyond it', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(75, 2, .1, 1000)
  const sees = limitVisibility({ scene, camera, metres: 150, color: 0x123456 })
  assert.equal(scene.fog.far, 150)
  assert.ok(scene.fog.near > 0 && scene.fog.near < 150, 'it thickens before it hides')
  assert.equal(camera.far, 150)
  assert.equal(camera.projectionMatrix.equals(new THREE.PerspectiveCamera(75, 2, .1, 150).projectionMatrix), true)
  const from = { x: 0, y: 1, z: 0 }
  assert.equal(sees(from, { x: 0, y: 1, z: 149 }), true)
  assert.equal(sees(from, { x: 0, y: 1, z: 151 }), false)
})
