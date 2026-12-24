import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('a factory smokes right over the top of its chimney', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture()
    onLoad?.(texture)
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 256, height: 256 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { factoryModel, factoryChimney: [x, y] } = await import('/core3d/actor/buildings/buildingModels.js')
  await requestModels([factoryModel])
  const mesh = loadedModel(factoryModel)
  mesh.updateMatrixWorld(true)
  const top = new THREE.Box3().setFromObject(mesh, true).max.y
  // the chimney is what reaches its highest half metre
  const tip = new THREE.Box3()
  mesh.traverse(part => {
    if (!part.isMesh) return
    const place = part.geometry.attributes.position
    for (let i = 0; i < place.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(place, i).applyMatrix4(part.matrixWorld)
      if (point.y > top - .5) tip.expandByPoint(point)
    }
  })
  assert.ok(x > tip.min.x && x < tip.max.x, `the smoke at ${x}, the chimney from ${tip.min.x} to ${tip.max.x}`)
  assert.ok(y > top && y - top <= 1.5, `${(y - top).toFixed(2)} m over its top`)
})
