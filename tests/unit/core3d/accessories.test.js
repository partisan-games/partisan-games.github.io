import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Object3D } from 'three'
import { accessory, takeOffAccessory, wearAccessory, wornAccessory } from '/core3d/actor/characters/accessories.js'

/** Puts a new object on the bone of `mesh`, as worn gear hangs on a bone. */
const hang = mesh => {
  const object = new Object3D()
  mesh.getObjectByName('mixamorigHips').add(object)
  return object
}

test('an accessory is put on and taken off on its own, whatever it puts on', () => {
  const mesh = new Group(), bone = new Object3D()
  bone.name = 'mixamorigHips'
  mesh.add(bone)
  const pouches = accessory('torbice', 'Torbice', [], mesh => [hang(mesh), hang(mesh)])
  const pack = accessory('ranac', 'Ranac', [], hang)
  assert.equal(wearAccessory(mesh, pouches).length, 2)
  assert.equal(wearAccessory(mesh, pack).length, 1, 'one object put on is worn as one')
  assert.equal(wornAccessory(mesh, 'torbice').length, 2)
  takeOffAccessory(mesh, 'torbice')
  assert.equal(wornAccessory(mesh, 'torbice').length, 0, 'all it put on is taken off')
  assert.equal(wornAccessory(mesh, 'ranac').length, 1, 'another stays on')
  assert.equal(bone.children.length, 1)
})
