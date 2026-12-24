import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { instancedCopies } from '/core3d/assets/instancedCopies.js'

/** A tree of a trunk and a crown above it, and a hidden helper that is not drawn. */
function tree() {
  const model = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial())
  const crown = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial())
  crown.position.y = 3
  const helper = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial())
  helper.visible = false
  model.add(trunk, crown, helper)
  return model
}

const at = (x, z, turn = 0) => new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0, z)
const positionOf = (batch, i) => {
  const matrix = new THREE.Matrix4()
  batch.getMatrixAt(i, matrix)
  return new THREE.Vector3().setFromMatrixPosition(matrix)
}

test('every visible part is copied to every placement, keeping its place in the model', () => {
  const copies = instancedCopies(tree(), [at(0, 0), at(10, 5)])
  assert.equal(copies.children.length, 2, 'the hidden helper is not drawn')
  const [trunk, crown] = copies.children
  assert.equal(trunk.count, 2)
  assert.deepEqual(positionOf(crown, 1).toArray(), [10, 3, 5], 'the crown stays above its trunk')
})

test('all parts of one copy turn together', () => {
  const model = tree()
  model.children[1].position.set(1, 3, 0)
  const [trunk, crown] = instancedCopies(model, [at(0, 0, Math.PI / 2)]).children
  const offset = positionOf(crown, 0).sub(positionOf(trunk, 0))
  assert.ok(offset.distanceTo(new THREE.Vector3(0, 3, -1)) < 1e-9)
})

test('colours shade each copy and tiles split the copies by square on the ground', () => {
  const colors = [new THREE.Color('red'), new THREE.Color('blue'), new THREE.Color('lime')]
  const copies = instancedCopies(tree(), [at(1, 1), at(150, 1), at(2, 3)], { colors, tile: 100 })
  assert.equal(copies.children.length, 4, 'two squares of two parts')
  const [nearTrunk, , farTrunk] = copies.children
  assert.equal(nearTrunk.count, 2)
  assert.equal(farTrunk.count, 1)
  const color = new THREE.Color()
  nearTrunk.getColorAt(1, color)
  assert.equal(color.getHexString(), '00ff00')
  farTrunk.getColorAt(0, color)
  assert.equal(color.getHexString(), '0000ff')
})

test('shadows follow the part unless asked for', () => {
  const model = tree()
  model.children[0].castShadow = true
  const [trunk, crown] = instancedCopies(model, [at(0, 0)]).children
  assert.equal(trunk.castShadow, true)
  assert.equal(crown.castShadow, false)
  const shaded = instancedCopies(model, [at(0, 0)], { receiveShadow: true }).children
  assert.ok(shaded.every(batch => batch.receiveShadow))
})
