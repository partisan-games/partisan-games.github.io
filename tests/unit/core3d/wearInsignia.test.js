import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import wearInsignia from '/core3d/actor/characters/wearInsignia.js'

/**
 * A figure of two bones: a front and a back wall of cloth, facing +z and -z, each of two squares of 1 a side, the left
 * square of the front of the material `cloth` on the bone `arm`, the rest of `skin` on the bone `body`.
 */
function figure() {
  const square = (x, z, normal) => {
    const [a, b, c, d] = [[x, 0], [x + 1, 0], [x + 1, 1], [x, 1]].map(([px, py]) => [px, py, z])
    return { positions: [a, b, c, a, c, d].flat(), normals: Array(6).fill([0, 0, normal]).flat() }
  }
  const parts = [[square(-1, 0, 1), 0, 1], [square(0, 0, 1), 1, 0], [square(-1, -.1, -1), 0, 0], [square(0, -.1, -1), 1, 0]]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(parts.flatMap(([part]) => part.positions), 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(parts.flatMap(([part]) => part.normals), 3))
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(parts.flatMap(([, , bone]) => Array(6).fill([bone, 0, 0, 0]).flat()), 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array(24).fill([1, 0, 0, 0]).flat(), 4))
  parts.forEach(([, material], index) => geometry.addGroup(index * 6, 6, material))
  const bones = [new THREE.Bone(), new THREE.Bone()]
  Object.assign(bones[0], { name: 'body' })
  Object.assign(bones[1], { name: 'arm' })
  bones[0].add(bones[1])
  const skin = new THREE.SkinnedMesh(geometry, [new THREE.MeshLambertMaterial({ name: 'cloth' }), new THREE.MeshLambertMaterial({ name: 'skin' })])
  skin.add(bones[0])
  skin.bind(new THREE.Skeleton(bones))
  const mesh = new THREE.Group()
  mesh.add(skin)
  return mesh
}

const badge = { picture: 'badge.webp', on: ['cloth'], at: [-.5, .5, 0], facing: [0, 0, 1], up: [0, 1, 0],
  width: .5, height: .5, depth: .05 }

test('a badge lies on the cloth it faces, moves with its bones and is made once for a shared geometry', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const mesh = figure()
  const skin = mesh.children[0]
  wearInsignia(mesh, [badge])
  const [, layer] = mesh.children
  assert.ok(layer.isSkinnedMesh)
  assert.equal(layer.skeleton, skin.skeleton)
  assert.match(layer.material.map.name, /\/badge\.webp$/)
  assert.notEqual(layer.material.name, 'cloth', 'not dressed as the cloth by a dress that follows')
  assert.ok(layer.material.polygonOffset && layer.material.alphaTest > 0)
  assert.equal(layer.material.map.minFilter, THREE.NearestFilter, 'whole where shown small')

  // only the front square of the cloth, not the skin beside it nor the cloth behind
  const { position, uv, skinIndex } = layer.geometry.attributes
  assert.equal(position.count, 6)
  for (let vertex = 0; vertex < position.count; vertex++) {
    assert.equal(position.getZ(vertex), 0)
    assert.equal(skinIndex.getX(vertex), 1, 'on the bone of the cloth under it')
  }
  // the badge's picture over its own width and height, its middle at `at`
  const corner = [...Array(position.count).keys()].find(vertex => position.getX(vertex) === -1 && position.getY(vertex) === 0)
  assert.deepEqual([uv.getX(corner), uv.getY(corner)], [-.5, -.5])

  const other = new THREE.Group()
  other.add(new THREE.SkinnedMesh(skin.geometry, skin.material))
  other.children[0].bind(skin.skeleton)
  wearInsignia(other, [badge])
  assert.equal(other.children[1].geometry, layer.geometry)
  assert.equal(other.children[1].material, layer.material)
})

test('a badge lies on a figure of one material, whose geometry has no groups', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const mesh = figure()
  const skin = mesh.children[0]
  skin.geometry.clearGroups()
  skin.material = skin.material[0]
  wearInsignia(mesh, [badge])
  const { position } = mesh.children[1].geometry.attributes
  assert.equal(position.count, 6, 'the front square under it, not the wall behind')
})
