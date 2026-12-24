import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'

test('a ship lies at its real length, lengthwise along z, on the ground', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  for (const Loader of [GLTFLoader, FBXLoader])
    t.mock.method(Loader.prototype, 'loadAsync', async url => {
      const bytes = await readFile('.' + url), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
      return Loader === GLTFLoader ? new GLTFLoader().parseAsync(buffer, '') : new FBXLoader().parse(buffer, '')
    })
  const { default: Ship, ships } = await import('/core3d/actor/derived/ww2Ships.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  for (const { model, length } of Object.values(ships)) {
    await requestModels([model])
    const { mesh } = new Ship(model), box = new THREE.Box3().setFromObject(mesh, true)
    const size = box.getSize(new THREE.Vector3())
    assert.ok(Math.abs(size.z - length) < .1, `${model.file}: ${size.z.toFixed(2)} m long`)
    assert.ok(size.x < size.z / 5, `${model.file}: lengthwise`)
    assert.ok(Math.abs(box.min.y) < .01, `${model.file}: on the ground`)
  }
})
