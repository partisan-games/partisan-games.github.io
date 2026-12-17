import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import Horse, { models } from '/core3d/actor/animals/Horse.js'

test('a horse walks: its legs move as time passes, and two horses walk apart', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels(models)
  const one = new Horse(), other = new Horse()
  const bones = horse => {
    const all = []
    horse.mesh.traverse(part => part.isBone && all.push(part))
    return all
  }
  const pose = horse => bones(horse).map(bone => bone.quaternion.toArray().join())
  one.update(0)
  other.update(0)
  const still = pose(one)
  one.update(.3)
  assert.notDeepEqual(pose(one), still, 'its walk moves its bones')
  assert.deepEqual(pose(other), still, 'another horse keeps its own pace, as it has its own skeleton')
  const box = new THREE.Box3().setFromObject(one.mesh)
  assert.ok(box.max.y > 1.8 && box.max.y < 2.6, `as tall as a horse: ${box.max.y}`)
  one.end()
  other.end()
})

test('a fallen horse lies on its side, its walk stopped', async() => {
  await requestModels(models)
  const horse = new Horse()
  horse.update(.1)
  horse.lie()
  const bones = []
  horse.mesh.traverse(part => part.isBone && bones.push(part))
  const pose = () => bones.map(bone => bone.quaternion.toArray().join())
  const lying = pose()
  horse.update(.3)
  assert.deepEqual(pose(), lying)
  const box = new THREE.Box3().setFromObject(horse.mesh)
  assert.ok(box.max.y < 1.6, `lower lying than standing: ${box.max.y}`)
  horse.end()
})
