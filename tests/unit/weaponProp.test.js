import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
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

test('another model of a gun or a grenade lies as the first: the PS1 MP40 as long, its barrel across, its magazine down', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { createPageElements } = await import('./helpers/dom.js')
  createPageElements()
  const { props } = await import('/catalog/stories/props3d.js')
  for (const id of ['mp40-ps1', 'bomba-s-drskom-pbr']) {
    const story = props.find(story => story.id === id)
    const added = []
    const { mesh } = await story.create({ add: block => added.push(block) })
    mesh.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(mesh), size = box.getSize(new THREE.Vector3())
    assert.ok(Math.abs(box.min.y) < 1e-6, `${id}: on the ground`)
    if (id === 'mp40-ps1') {
      assert.ok(Math.abs(size.x - .66) < .01, `${id}: ${size.x} m along x`)
      const muzzleEnd = new THREE.Box3().setFromPoints([...pointsOf(mesh)].filter(point => point.x > box.max.x - .01))
      assert.ok(muzzleEnd.min.y > box.getCenter(new THREE.Vector3()).y, `${id}: its barrel above its magazine`)
    } else assert.ok(Math.abs(Math.max(size.x, size.y, size.z) - .365) < .01, `${id}: ${size.y} m tall`)
  }
})

function* pointsOf(object) {
  const point = new THREE.Vector3()
  for (const part of object.getObjectsByProperty('isMesh', true)) {
    const position = part.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) yield point.fromBufferAttribute(position, i).applyMatrix4(part.matrixWorld).clone()
  }
}
