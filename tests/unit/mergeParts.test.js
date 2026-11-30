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
