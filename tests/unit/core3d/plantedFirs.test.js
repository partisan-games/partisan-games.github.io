import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import { plantedFirs, trees, woodFir } from '/core3d/actor/nature/Tree.js'

test('firs of the woods are a batch of copies for each part of the fir, each standing at its place', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels([trees[woodFir].model])
  const places = [{ x: 0, y: 0, z: 0 }, { x: 40, y: 3, z: -20 }]
  const firs = plantedFirs(places)
  assert.ok(firs.children.length > 0)
  for (const batch of firs.children) assert.equal(batch.count, places.length)
  const second = new THREE.Box3()
  for (const batch of firs.children) second.union(batchBox(batch, 1))
  assert.ok(second.containsPoint(new THREE.Vector3(40, 4, -20)), 'the second fir stands at its place')
})

/** The box of copy `i` of `batch`. */
function batchBox(batch, i) {
  const matrix = new THREE.Matrix4()
  batch.getMatrixAt(i, matrix)
  batch.geometry.computeBoundingBox()
  return batch.geometry.boundingBox.clone().applyMatrix4(matrix)
}
