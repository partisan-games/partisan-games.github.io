import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import barrelLaid from '/core3d/physics/barrelLaid.js'
import { laidWithin } from '/core/gameplay/angles.js'

/** A gun at the origin, its barrel 2 m long along +z, turned `yaw` radians about the upright axis. */
function barrel(yaw = 0) {
  const gun = new THREE.Object3D()
  const muzzle = new THREE.Object3D()
  muzzle.position.z = 2
  gun.add(muzzle)
  gun.rotation.y = yaw
  gun.updateMatrixWorld(true)
  return { gun, muzzle }
}

test('a barrel is laid on what it points at, and not on what lies to its side', () => {
  const ahead = new THREE.Vector3(0, 0, 50), aside = new THREE.Vector3(50, 0, 0)
  assert.equal(barrelLaid([barrel()], ahead), true)
  assert.equal(barrelLaid([barrel()], aside), false, 'a barrel looking the other way does not hit')
  assert.equal(barrelLaid([barrel(laidWithin / 2)], ahead), true, 'within its tolerance')
  assert.equal(barrelLaid([barrel(laidWithin * 2)], ahead), false, 'past its tolerance')
})

test('a body is laid when any of its barrels is', () => {
  const aside = new THREE.Vector3(50, 0, 0)
  assert.equal(barrelLaid([barrel(), barrel(Math.PI / 2)], aside), true)
  assert.equal(barrelLaid([], aside), false)
})
