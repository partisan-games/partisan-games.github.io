import { test } from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { popVlado } from '/core3d/actor/derived/ww2/PopVlado.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('Pop Vlado stands on the ground as he idles, his clothes on materials of his model', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { model } = popVlado.description
  await requestModels([model])
  const figure = loadedModel(model)
  const clip = figure.userData.animations.find(({ name }) => name === model.animDict.idle)
  new THREE.AnimationMixer(figure).clipAction(clip).play().getMixer().update(10 / 30)
  figure.updateMatrixWorld(true)
  const [skin] = figure.getObjectsByProperty('isSkinnedMesh', true)
  const { position } = skin.geometry.attributes
  let low = Infinity, high = -Infinity
  for (let i = 0; i < position.count; i++) {
    const { y } = skin.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(position, i)).applyMatrix4(skin.matrixWorld)
    low = Math.min(low, y)
    high = Math.max(high, y)
  }
  assert.ok(Math.abs(low) < .04, `his soles are on the ground, not ${low.toFixed(3)} m from it`)
  assert.ok(Math.abs(high - 1.8) < .1, `he is about 1.8 m tall: ${high.toFixed(2)}`)

  const materials = new Set([skin.material].flat().map(({ name }) => name))
  for (const { outfit } of Object.values(popVlado.looks)) for (const [material, file] of Object.entries(outfit)) {
    assert.ok(materials.has(material), `his model has the material ${material}`)
    await access(`assets/models/character/soldier/${file}`)
  }
})
