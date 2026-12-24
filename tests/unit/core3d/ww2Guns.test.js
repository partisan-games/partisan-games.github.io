import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../helpers/dom.js'

test('a gun stands on the ground at its real size, its barrel along z', async t => {
  createPageElements()
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + url)
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: Gun, guns } = await import('/core3d/actor/derived/ww2Guns.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  for (const { model } of Object.values(guns)) {
    await requestModels([model])
    const { mesh } = new Gun(model), box = new THREE.Box3().setFromObject(mesh, true)
    assert.ok(Math.abs(box.min.y) < .01, `${model.file}: on the ground`)
    // the cross mount is square, so only the barrel makes it longer one way, if only a little on the short barrel of
    // the mortar, whose bipod is almost as wide as it is long
    const size = box.getSize(new THREE.Vector3())
    assert.ok(size.z > size.x, `${model.file}: barrel along z`)
  }
})
