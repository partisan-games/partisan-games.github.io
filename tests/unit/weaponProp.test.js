import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import { luger, rifle } from '/core3d/actor/weaponModels.js'
import WeaponProp from '/core3d/actor/WeaponProp.js'

test('a gun on its own is as long as it really is, its barrel across the view and its grip below, on the ground', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels([rifle, luger])
  for (const [model, length] of [[rifle, rifle.hold.length], [luger, .22]]) {
    const { mesh } = new WeaponProp(model, length)
    mesh.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(mesh)
    const size = bounds.getSize(new THREE.Vector3())
    assert.ok(Math.abs(size.x - length) < .01, `${model.file}: ${size.x} m along x`)
    assert.ok(size.x > size.y && size.x > size.z, `${model.file}: its barrel across the view`)
    assert.ok(Math.abs(bounds.min.y) < 1e-6, `${model.file}: on the ground`)
  }
  // the Luger's muzzle, at the top of its barrel, above its grip
  const { mesh } = new WeaponProp(luger, .22)
  mesh.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(mesh)
  const muzzleEnd = new THREE.Box3().setFromPoints([...pointsOf(mesh)].filter(point => point.x > box.max.x - .01))
  assert.ok(muzzleEnd.min.y > box.getCenter(new THREE.Vector3()).y, 'its barrel above its grip')
})

function* pointsOf(object) {
  const point = new THREE.Vector3()
  for (const part of object.getObjectsByProperty('isMesh', true)) {
    const position = part.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) yield point.fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld).clone()
  }
}
