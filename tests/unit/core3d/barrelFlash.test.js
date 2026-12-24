import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

test('a big barrel flashes out of its muzzle along the barrel from the frame of its shot, follows it and goes out', async() => {
  createPageElements()
  const { default: BarrelFlash, flashTime, barrelFlashes } = await import('/core3d/actor/BarrelFlash.js')
  const flash = new BarrelFlash()
  flash.update(1 / 30)
  assert.equal(flash.mesh.visible, false, 'no flash before a shot')
  const unlit = new THREE.Box3().setFromObject(flash.mesh, true)
  assert.ok(unlit.max.length() < 1 && unlit.min.length() < 1, 'its unlit fire stays at the muzzle, not widening the bounds')

  const muzzle = new THREE.Vector3(1, 2, 3), way = new THREE.Vector3(1, 0, 0)
  flash.fire(muzzle, way)
  flash.update(1 / 30, { at: muzzle, way })
  assert.equal(flash.mesh.visible, true, 'it shows in the frame of the shot')
  assert.equal(flash.mesh.material.opacity, 1)
  flash.mesh.updateMatrixWorld()
  const { position } = flash.mesh.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const fire = flash.mesh.localToWorld(new THREE.Vector3().fromBufferAttribute(position, i)).sub(muzzle)
    // at the muzzle it is as wide as its mouth, and it widens no faster than it reaches ahead
    assert.ok(fire.x > 0 && Math.hypot(fire.y, fire.z) < fire.x + barrelFlashes.cannon.spread / 2,
      'the fire leaves ahead along the barrel, not around it')
  }

  const moved = new THREE.Vector3(1, 2, 4)
  flash.update(flashTime / 2, { at: moved, way })
  assert.ok(flash.mesh.visible && flash.mesh.position.equals(moved), 'it stays on the muzzle as the barrel moves')
  assert.ok(flash.mesh.material.opacity < 1, 'it fades')

  flash.update(flashTime)
  assert.equal(flash.mesh.visible, false, 'it goes out')

  flash.fire(muzzle, way)
  flash.update(0, { hidden: true })
  assert.equal(flash.mesh.visible, false, 'a destroyed gun shows none')
})
