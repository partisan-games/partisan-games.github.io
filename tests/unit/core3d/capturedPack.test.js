import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { models, wearPack, wornPackName } from '/core3d/actor/derived/ww2/CapturedPack.js'
import { mira } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { faceOf } from '/core3d/actor/derived/ww2/wornGear.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

const arrayOf = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)

test('the SS gunner\'s pack lies on the back of a partisan woman, moved by it, without his gas mask canister', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url =>
    new FBXLoader().parse(arrayOf(await readFile(decodeURI(url.slice(1)))), ''))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url =>
    new GLTFLoader().parseAsync(arrayOf(await readFile(decodeURI(url.slice(1)))), ''))
  motionFilesFromDisk(t)
  const her = mira.description.model
  await requestModels([her, ...models])
  assert.ok(models.every(({ file }) => !file.includes('german-machine-gunner')), 'not the whole SS gunner for his pack')
  const figure = loadedModel(her)
  const pack = wearPack(figure)
  assert.equal(pack.name, wornPackName)
  assert.equal(pack.parent.name, 'mixamorigSpine2', 'her upper back moves it')
  assert.deepEqual(pack.material.map(({ name }) => name).sort(), ['mat_2-3359AD00.jpg', 'mat_8-3753F6A0.jpg'])
  assert.equal(pack.geometry.groups.length, 2, 'a draw for each of its cloths')

  figure.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(pack)
  const skin = figure.getObjectByProperty('isSkinnedMesh', true)
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new THREE.Vector3())
  const [neck, hips] = [place('mixamorigNeck'), place('mixamorigHips')]
  // behind her, the nearest of it close behind her neck
  const face = faceOf(skin)
  const points = []
  pack.geometry.getAttribute('position').array.forEach((_, i, array) => i % 3 || points.push(
    new THREE.Vector3(array[i], array[i + 1], array[i + 2]).applyMatrix4(pack.matrixWorld)))
  const front = Math.max(...points.map(point => point.sub(neck).dot(face)))
  assert.ok(front < 0 && front > -.15, `against her back: ${front} m before her neck`)
  assert.ok(box.min.y > hips.y && box.min.y < neck.y, `on her back: ${box.min.y}, hips ${hips.y}, neck ${neck.y}`)
})
