import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModel } from '/core3d/assets/models.js'

const figure = () => {
  const model = new THREE.Group()
  model.add(new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshLambertMaterial({ name: 'cloth' })))
  model.animations = []
  return model
}

test('descriptions of one FBX file asked for together parse it once, each with parts of its own, and a failed parse is tried again', async t => {
  let parses = 0, failing = true
  t.mock.method(FBXLoader.prototype, 'loadAsync', async() => {
    parses++
    if (failing) throw new Error('dropped')
    return figure()
  })
  const plain = { file: 'shared-test/model.fbx', size: 2 }
  const painted = { ...plain, size: 1, materials: { cloth: { color: [1, 0, 0] } } }
  await assert.rejects(requestModel(plain), /dropped/)
  failing = false
  const [one, other] = await Promise.all([requestModel(plain), requestModel(painted)])
  assert.equal(parses, 2, 'the failed parse and one more for both')
  const meshOf = model => model.getObjectByProperty('isMesh', true)
  assert.notEqual(meshOf(one).geometry, meshOf(other).geometry)
  assert.notEqual(meshOf(one).material, meshOf(other).material)
  assert.deepEqual(meshOf(other).material.color.toArray(), [1, 0, 0])
  assert.notDeepEqual(meshOf(one).material.color.toArray(), [1, 0, 0])
})
