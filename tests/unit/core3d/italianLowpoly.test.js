import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Texture, TextureLoader } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { meshModel as germanBody } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { dressOf, meshModel, models, sideCap } from '/core3d/actor/derived/ww2/ItalianLowpoly.js'
import { wearAccessory } from '/core3d/actor/characters/accessories.js'
import { models as capModels, wornCapName } from '/core3d/actor/derived/ww2/PartisanCap.js'
import { glbFilesFromDisk } from '../helpers/glbFiles.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('the Italian keeps the shared body, rig and original faces, with a plain reusable cap and one new atlas', async t => {
  const requests = []
  t.mock.method(TextureLoader.prototype, 'load', path => {
    requests.push(path)
    return new Texture()
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  glbFilesFromDisk(t)
  assert.equal(meshModel, germanBody, 'no second preparation or geometry for the same body')
  assert.ok(capModels.every(model => models.includes(model)))
  await requestModels([meshModel, ...capModels])
  const sharedSkin = loadedModel(meshModel).getObjectByProperty('isSkinnedMesh', true)
  const originalUv = sharedSkin.geometry.attributes.uv.array.slice()
  const originalMaterial = sharedSkin.material
  requests.length = 0
  const first = clone(loadedModel(meshModel)), second = clone(loadedModel(meshModel))
  const skin = first.getObjectByProperty('isSkinnedMesh', true), { skeleton } = skin
  const dress = dressOf()
  for (const figure of [first, second]) {
    dress(figure)
    // his cap, an accessory the catalogue moves by hand
    wearAccessory(figure, sideCap)
  }
  assert.equal(skin.skeleton, skeleton)
  assert.equal(skin.material.userData.italianCollar, true, 'Italian collar stars use their own planar projection')
  assert.equal(skin.material, second.getObjectByProperty('isSkinnedMesh', true).material, 'Italians share one dressed material')
  assert.deepEqual(sharedSkin.geometry.attributes.uv.array, originalUv, 'the German atlas UVs remain untouched')
  assert.equal(sharedSkin.material, originalMaterial)
  assert.ok(![originalMaterial].flat().some(material => material.userData.italianCollar), 'the shared German body keeps its material')
  assert.ok(skin.geometry.index.count / 3 < 732, 'German helmet is removed')
  const cap = first.getObjectByName(wornCapName), otherCap = second.getObjectByName(wornCapName)
  assert.ok(cap)
  assert.equal(cap.geometry, otherCap.geometry)
  assert.equal(cap.material, otherCap.material)
  assert.equal(cap.material.map.source, skin.material.map.source, 'the cap reuses the uniform image')
  assert.notEqual(cap.material.map, skin.material.map, 'its crop leaves the body UV transform alone')
  assert.equal(cap.material.type, skin.material.type, 'the cap uses the same lighting model as the blouse')
  assert.deepEqual(cap.material.color.toArray(), skin.material.color.toArray())
  const { uv } = cap.geometry.attributes, matrix = cap.material.map.matrix.elements
  for (let i = 0; i < uv.count; i++) {
    const u = matrix[0] * uv.getX(i) + matrix[3] * uv.getY(i) + matrix[6]
    const v = matrix[1] * uv.getX(i) + matrix[4] * uv.getY(i) + matrix[7]
    assert.ok(u > .25 && u < .5 && v > .5 && v < .75, 'the entire cap samples cloth, away from skin and gear')
  }
  assert.equal(requests.length, 1, 'dressing never downloads another cap atlas')
  assert.match(requests[0], /italian-grigioverde\/uniform.webp$/)
  assert.ok(cap.parent.name.includes('Head'), 'cap follows the original head bone')
})
