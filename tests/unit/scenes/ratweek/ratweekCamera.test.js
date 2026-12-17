import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import Ratweek from '/scenes/ratweek/Main.js'

test('the chase camera of a falling plane stays over the land, never under it', () => {
  const camera = new THREE.PerspectiveCamera()
  // the plane rolled over on its way down: its chase view puts the camera 5 m under the ground, which is 10 m high here
  const chase = { alignCamera: () => camera.position.set(0, 5, 20), currentLookAt: new THREE.Vector3(0, 0, -20) }
  const scene = { chase, camera, groundAt: () => 10, showAim() {}, showTargetMarks() {} }
  for (let i = 0; i < 30; i++) {
    Ratweek.prototype.followPlane.call(scene, 1 / 30)
    assert.ok(camera.position.y > 10, `over the ground: ${camera.position.y}`)
  }
})
