import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import InstancedParts from '/core3d/assets/InstancedParts.js'

test('parts that wear one shared material are drawn by one set that stays seen, each where it lies', () => {
  const scene = new THREE.Scene()
  const geometry = new THREE.BoxGeometry(1, .5, .5), material = new THREE.MeshLambertMaterial()
  const parts = [0, 1, 2].map(x => {
    const part = new THREE.Mesh(geometry, material)
    part.position.x = x
    scene.add(part)
    return part
  })
  const view = new InstancedParts({ parts, scene })

  assert.equal(view.sets.length, 1)
  const [{ mesh }] = view.sets
  assert.equal(mesh.material.visible, true, 'hiding the parts does not hide their set')
  assert.ok(parts.every(part => !part.material.visible), 'no part draws itself')

  parts[1].position.y = 2
  scene.remove(parts[2])
  view.update()
  const at = new THREE.Matrix4()
  mesh.getMatrixAt(1, at)
  assert.equal(new THREE.Vector3().setFromMatrixPosition(at).y, 2, 'drawn where it lies')
  mesh.getMatrixAt(2, at)
  assert.equal(new THREE.Vector3().setFromMatrixScale(at).length(), 0, 'a part out of the scene is drawn no more')
})
