import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

test('an untinted pixel dress shows its picture in its own colours, on a copy, the other materials untouched', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: untintedPixelDress } = await import('/core3d/actor/characters/untintedPixelDress.js')
  const skin = new THREE.MeshStandardMaterial({ name: 'skin', color: 0xc08060 })
  const cloth = new THREE.MeshStandardMaterial({ name: 'cloth', color: 0x604020 })
  const geometry = new THREE.PlaneGeometry()
  geometry.addGroup(0, geometry.index.count, 0)
  const mesh = new THREE.Group().add(new THREE.Mesh(geometry, [skin, cloth]))
  untintedPixelDress({ skin: 'face.webp' })(mesh)
  const [face, rest] = mesh.children[0].material
  assert.notEqual(face, skin, 'a copy, so other figures keep their own face')
  assert.ok(face.map, 'with its picture')
  assert.equal(face.color.getHex(), 0xffffff)
  assert.equal(skin.color.getHex(), 0xc08060)
  assert.equal(rest, cloth)
  assert.equal(cloth.color.getHex(), 0x604020)
})

test('untinted dressing leaves an undrawn material and its tint untouched', async t => {
  let requests = 0
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => {
    requests++
    return new THREE.Texture()
  })
  const { default: untintedPixelDress } = await import('/core3d/actor/characters/untintedPixelDress.js')
  const original = new THREE.MeshStandardMaterial({ name: 'skin', color: 0xc08060 })
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), [original])
  untintedPixelDress({ skin: 'face.webp' })(mesh)
  assert.equal(mesh.material[0], original)
  assert.equal(original.color.getHex(), 0xc08060)
  assert.equal(requests, 0)
})
