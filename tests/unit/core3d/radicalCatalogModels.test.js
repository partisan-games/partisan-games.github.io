import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, ImageBitmapLoader, Raycaster, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const load = async file => {
  const bytes = await readFile('assets/models/' + file)
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  scene.updateMatrixWorld(true)
  return { bytes, scene }
}
const triangles = scene => {
  let count = 0
  scene.traverse(part => {
    if (part.isMesh) count += (part.geometry.index ?? part.geometry.attributes.position).count / 3
  })
  return count
}
const images = t => t.mock.method(ImageBitmapLoader.prototype, 'load', (_url, ready) => {
  queueMicrotask(() => ready({ width: 512, height: 512 }))
  return {}
})

for (const file of ['aircraft/macchi-c-200-saetta'])
  test(`${file} lowpoly removes most triangles while retaining the source dimensions`, async t => {
    images(t)
    const before = await load(file + '/model.glb'), after = await load(file + '-lowpoly/model.glb')
    assert.ok(triangles(after.scene) < triangles(before.scene) * .41, 'at least 59% fewer triangles')
    assert.ok(after.bytes.length < before.bytes.length * .6, 'at least 40% smaller download')
    const oldBox = new Box3().setFromObject(before.scene, true), newBox = new Box3().setFromObject(after.scene, true)
    const scale = oldBox.getSize(new Vector3()).length()
    for (const corner of ['min', 'max']) assert.ok(oldBox[corner].distanceTo(newBox[corner]) < scale * .015,
      `${corner}: the muzzle, wings, wheels and trails stay within the source envelope`)
    if (!file.startsWith('aircraft')) return
    const oldPropeller = before.scene.getObjectByName('propeller-1'), newPropeller = after.scene.getObjectByName('propeller-1')
    assert.deepEqual(newPropeller.matrixWorld.elements, oldPropeller.matrixWorld.elements, 'same shaft and pivot')
    const oldBlades = before.scene.getObjectByName('Blades-1'), newBlades = after.scene.getObjectByName('Blades-1')
    assert.equal(newBlades.geometry.index.count, oldBlades.geometry.index.count)
    const oldReach = new Box3().setFromObject(oldBlades, true), newReach = new Box3().setFromObject(newBlades, true)
    assert.ok(oldReach.min.distanceTo(newReach.min) < .001 && oldReach.max.distanceTo(newReach.max) < .001)
    const ray = new Raycaster(new Vector3(0, 3, .85), new Vector3(0, -1, 0))
    const hit = ray.intersectObject(after.scene, true)[0]
    assert.ok(hit && hit.point.y < 1.92, 'the cockpit is open above its recessed interior')
    assert.ok(after.scene.getObjectByName('Windscreen'), 'a short windscreen remains ahead of the opening')
  })
