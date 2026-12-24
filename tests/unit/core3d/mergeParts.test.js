import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import mergeParts from '/core3d/geometry/mergeParts.js'

const box = (material, x) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material)
  mesh.position.x = x
  return mesh
}

test('the parts of one material become one mesh, where they stood, and a part of its own material stays', () => {
  const leaf = new THREE.MeshLambertMaterial(), bark = new THREE.MeshLambertMaterial()
  const model = new THREE.Group()
  model.position.set(10, 0, 0)
  model.scale.setScalar(2)
  const branch = new THREE.Group()
  branch.position.y = 3
  branch.add(box(leaf, 1), box(leaf, -1))
  model.add(branch, box(leaf, 0), box(bark, 0))
  model.updateMatrixWorld(true)
  const before = new THREE.Box3().setFromObject(model)

  mergeParts(model)
  const meshes = []
  model.traverse(part => part.isMesh && meshes.push(part))
  assert.deepEqual(meshes.map(mesh => mesh.material).sort((a, b) => a.id - b.id), [leaf, bark].sort((a, b) => a.id - b.id))
  model.updateMatrixWorld(true)
  assert.ok(new THREE.Box3().setFromObject(model).equals(before), 'the model takes the same room')
})

test('a part of several materials is cut by material, each piece joining the parts of its material', () => {
  const steel = new THREE.MeshLambertMaterial(), rubber = new THREE.MeshLambertMaterial()
  // a hull: its rubber the first two sides of a box, its steel the rest, with a rubber part hung on it
  const hull = new THREE.BoxGeometry(1, 1, 1)
  hull.clearGroups()
  hull.addGroup(0, 12, 1)
  hull.addGroup(12, 24, 0)
  const part = new THREE.Mesh(hull, [steel, rubber]).translateY(2)
  part.add(box(rubber, 2))
  // a steel part that lists its triangles' corners without an index
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), steel).translateX(-3)
  const model = new THREE.Group().add(part, plate)
  model.updateMatrixWorld(true)
  const before = new THREE.Box3().setFromObject(model)

  mergeParts(model)
  const meshes = []
  model.traverse(mesh => mesh.isMesh && meshes.push(mesh))
  const triangles = material => meshes.filter(mesh => mesh.material === material)
    .reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0)
  assert.equal(meshes.length, 2, 'one draw for the steel, one for the rubber')
  assert.equal(triangles(steel), 8 + 12)
  assert.equal(triangles(rubber), 4 + 12)
  model.updateMatrixWorld(true)
  assert.ok(new THREE.Box3().setFromObject(model).equals(before), 'the model takes the same room')
})

test('a part marked as moving stays apart with what it holds, for a game to turn it', () => {
  const paint = new THREE.MeshLambertMaterial(), marks = new THREE.MeshLambertMaterial()
  const model = new THREE.Group()
  const turret = box(paint, 0)
  turret.userData.moves = 1
  turret.add(box(marks, 1))
  model.add(box(paint, 2), box(paint, 3), box(marks, 4), turret)

  mergeParts(model)
  assert.equal(turret.parent, model, 'the turret stays on the model')
  assert.equal(turret.children.length, 1, 'with its markings on it')
  const paints = []
  model.traverse(part => part.isMesh && part.material === paint && paints.push(part))
  assert.equal(paints.length, 2, 'the hull joined, the turret apart')
})

test('a part of several materials that holds nothing is cut without an error', t => {
  const errors = t.mock.method(console, 'error', () => {})
  const part = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), Array.from({ length: 6 }, () => new THREE.MeshLambertMaterial()))
  mergeParts(new THREE.Group().add(part))
  assert.equal(errors.mock.callCount(), 0)
})
