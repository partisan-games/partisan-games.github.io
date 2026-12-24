import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { SkinnedMesh, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { meshModel } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { germanHelmet, takeOffGasCan, takeOffHelmet, wearOwnHelmet } from '/core3d/actor/characters/germanHelmet.js'
import { takeOffAccessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

const count = mesh => (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3

test('civilians lose only the gas can, independently of the helmet and without changing poses or shared soldiers', async t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels([meshModel])
  const source = loadedModel(meshModel)
  const first = clone(source), second = clone(source)
  first.updateMatrixWorld(true)
  const skin = first.getObjectByProperty('isSkinnedMesh', true)
  const spine = skin.skeleton.bones.find(bone => bone.name === 'mixamorigSpine')
  const head = skin.skeleton.bones.find(bone => bone.name === 'mixamorigHead')
  const spinePose = spine.rotation.clone(), headPose = head.rotation.clone()
  const original = new SkinnedMesh(skin.geometry, skin.material)
  original.bind(skin.skeleton, skin.bindMatrix)
  original.bindMatrixInverse.copy(skin.bindMatrixInverse)
  original.matrixWorld.copy(skin.matrixWorld)
  // Independent identification by the can's atlas island, rather than the spatial test used by production code.
  const { uv } = original.geometry.attributes
  const expected = new SkinnedMesh(original.geometry.clone(), original.material)
  const indices = original.geometry.index?.array ?? Uint32Array.from({ length: uv.count }, (_, i) => i)
  const retained = []
  for (let i = 0; i < indices.length; i += 3) {
    const can = [0, 1, 2].every(k => uv.getX(indices[i + k]) > .74 && uv.getY(indices[i + k]) > 1.38 && uv.getY(indices[i + k]) < 1.51)
    if (!can) retained.push(indices[i], indices[i + 1], indices[i + 2])
  }
  expected.geometry.setIndex(retained)
  expected.bind(skin.skeleton, skin.bindMatrix)
  expected.bindMatrixInverse.copy(skin.bindMatrixInverse)
  expected.matrixWorld.copy(skin.matrixWorld)
  assert.equal(count(expected), 704)
  takeOffGasCan(first)
  assert.equal(count(skin), 704)
  for (const [name, attribute] of Object.entries(skin.geometry.attributes))
    for (let i = 0; i < retained.length; i++)
      for (let component = 0; component < attribute.itemSize; component++)
        assert.equal(attribute.getComponent(skin.geometry.index.getX(i), component),
          original.geometry.attributes[name].getComponent(retained[i], component), 'retained ' + name + ' is unchanged')
  for (const angle of [0, .5, -.7]) {
    skin.skeleton.bones.find(bone => bone.name === 'mixamorigSpine').rotation.z = angle
    skin.skeleton.bones.find(bone => bone.name === 'mixamorigHead').rotation.y = angle
    first.updateMatrixWorld(true)
    assert.deepEqual(corners(skin), corners(expected), 'all retained corners and UVs follow the unchanged bones')
  }
  // Restore the pose for comparison with removing the same equipment in the opposite order.
  spine.rotation.copy(spinePose)
  head.rotation.copy(headPose)
  first.updateMatrixWorld(true)
  takeOffHelmet(first)
  takeOffHelmet(second)
  takeOffGasCan(second)
  second.updateMatrixWorld(true)
  const otherSkin = second.getObjectByProperty('isSkinnedMesh', true)
  assert.equal(count(skin), 674)
  assert.equal(count(otherSkin), 674)
  assert.ok(corners(skin).join('|') === corners(otherSkin).join('|'), 'both removal orders preserve the same posed body')
  const { geometry } = skin
  takeOffGasCan(first)
  takeOffHelmet(first)
  assert.equal(skin.geometry, geometry, 'repeated dressing reuses the cleaned body')
  assert.equal(count(source.getObjectByProperty('isSkinnedMesh', true)), 732, 'shared soldiers keep their equipment')
})

/** Each drawn corner, including its atlas coordinate, in a repeatable order. */
function corners(mesh) {
  const { geometry } = mesh, point = new Vector3(), result = []
  for (let i = 0; i < (geometry.index?.count ?? geometry.attributes.position.count); i++) {
    const index = geometry.index ? geometry.index.getX(i) : i
    mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld)
    result.push([...point.toArray(), geometry.attributes.uv.getX(index), geometry.attributes.uv.getY(index)]
      .map(value => Math.round(value * 100000)).join(','))
  }
  return result.sort()
}

test('the shared German body loses only its helmet, which keeps the atlas and exact skinning in head poses', async t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels([meshModel])
  const figure = clone(loadedModel(meshModel))
  const other = clone(loadedModel(meshModel))
  const skin = figure.getObjectByProperty('isSkinnedMesh', true)
  figure.updateMatrixWorld(true)
  const original = new SkinnedMesh(skin.geometry, skin.material)
  original.bind(skin.skeleton, skin.bindMatrix)
  original.bindMatrixInverse.copy(skin.bindMatrixInverse)
  original.matrixWorld.copy(skin.matrixWorld)
  assert.equal(count(skin), 732)

  const [helmet] = wearAccessory(figure, germanHelmet)
  figure.updateMatrixWorld(true)
  assert.equal(count(skin), 666)
  assert.equal(count(helmet), 66)
  assert.equal(helmet.skeleton, skin.skeleton)
  assert.equal(helmet.material, skin.material, 'same atlas and face shader, no extra picture')
  assert.deepEqual(germanHelmet.models, [], 'same body file supplies the accessory')
  assert.equal(count(other.getObjectByProperty('isSkinnedMesh', true)), 732, 'another figure stays unchanged')

  const head = skin.skeleton.bones.find(bone => bone.name === 'mixamorigHead')
  const neck = skin.skeleton.bones.find(bone => bone.name === 'mixamorigNeck')
  for (const angle of [0, .5, -.4]) {
    head.rotation.y = angle
    neck.rotation.x = angle * .4
    figure.updateMatrixWorld(true)
    assert.deepEqual([...corners(skin), ...corners(helmet)].sort(), corners(original), 'every original corner stays in place')
  }
  takeOffAccessory(figure, germanHelmet.id)
  assert.equal(helmet.parent, null)
  assert.equal(count(skin), 702, 'a rounded scalp closes the opening that the helmet used to hide')
  for (const attribute of Object.values(skin.geometry.attributes)) assert.ok(attribute.array.every(Number.isFinite))
  assert.equal(wearOwnHelmet(figure), helmet, 'putting it back reuses its geometry')
  takeOffHelmet(figure)
  assert.equal(helmet.parent, null)
  const untouched = clone(loadedModel(meshModel))
  takeOffHelmet(untouched)
  assert.equal(count(untouched.getObjectByProperty('isSkinnedMesh', true)), 702, 'a game can load the closed bare head directly')
})

test('the Chetnik and the Italian on the German body go without his gas-mask can', async t => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { description: chetnik } = await import('/core3d/actor/derived/ww2/ChetnikLowpoly.js')
  const { dressOf: italian } = await import('/core3d/actor/derived/ww2/ItalianLowpoly.js')
  await requestModels([meshModel])
  for (const dress of [mesh => chetnik.dress(mesh, new Map()), mesh => italian()(mesh)]) {
    const mesh = clone(loadedModel(meshModel))
    dress(mesh)
    assert.equal(mesh.getObjectByProperty('isSkinnedMesh', true).geometry.userData.germanGasCanRemoved, true)
  }
})
