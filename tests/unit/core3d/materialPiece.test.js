import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { ownPiece, takeOffPiece } from '/core3d/actor/characters/materialPiece.js'
import { takeOffAccessory, wearAccessory, wornAccessory } from '/core3d/actor/characters/accessories.js'

const bytes = await readFile('assets/models/character/soldier/winston/model.fbx')
const hiker = () => new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
const skinOf = mesh => mesh.getObjectByProperty('isSkinnedMesh', true)
const drawn = (skin, material) => skin.geometry.groups
  .filter(group => material.test([skin.material].flat()[group.materialIndex].name)).reduce((sum, { count }) => sum + count, 0)
const pack = /backpack/

test('a piece of a figure\'s own mesh is taken off its body and worn again as an accessory moving with its bones', () => {
  const mesh = hiker(), skin = skinOf(mesh)
  const before = drawn(skin, pack)
  assert.ok(before > 0)
  takeOffPiece(mesh, pack)
  assert.equal(drawn(skin, pack), 0, 'the body no longer draws the pack')
  assert.ok(drawn(skin, /body/) > 0, 'the body keeps its clothes')

  const accessory = ownPiece('ranac', 'Ranac', pack)
  const [piece] = wearAccessory(mesh, accessory)
  assert.equal(drawn(piece, pack), before, 'the worn pack is the whole pack of the mesh')
  assert.equal(piece.skeleton, skin.skeleton, 'it moves with the figure\'s own bones')
  assert.equal(drawn(skin, pack), 0, 'the body does not draw it twice')

  takeOffAccessory(mesh, 'ranac')
  assert.equal(wornAccessory(mesh, 'ranac').length, 0)
  assert.equal(drawn(skin, pack), 0)
  wearAccessory(mesh, accessory)
  assert.equal(wornAccessory(mesh, 'ranac').length, 1, 'it can be put on again')
})

test('two figures of one model each wear their own piece, sharing the split geometry', () => {
  const [first, second] = [hiker(), hiker()]
  second.traverse(object => {
    if (object.isSkinnedMesh) object.geometry = skinOf(first).geometry
  })
  const accessory = ownPiece('ranac', 'Ranac', pack)
  for (const mesh of [first, second]) takeOffPiece(mesh, pack)
  const [a] = wearAccessory(first, accessory), [b] = wearAccessory(second, accessory)
  assert.notEqual(a, b)
  assert.equal(a.geometry, b.geometry)
  assert.equal(b.skeleton, skinOf(second).skeleton)
})

test('a piece taken off is worn again after clothes take other parts off on a new geometry', async() => {
  const { default: takeOff } = await import('/core3d/actor/characters/takeOff.js')
  const mesh = hiker(), skin = skinOf(mesh)
  takeOffPiece(mesh, pack)
  takeOff(mesh, [[skin.material].flat().find(({ name }) => /teeth/.test(name)).name])
  const [piece] = wearAccessory(mesh, ownPiece('ranac', 'Ranac', pack))
  assert.ok(drawn(piece, pack) > 0)
  assert.equal(drawn(skin, pack), 0)
})

test('Pop Vlado goes without his pack, which he offers as an accessory (owner)', async t => {
  const THREE = await import('three')
  const { clone } = await import('three/examples/jsm/utils/SkeletonUtils.js')
  const { requestModels, loadedModel } = await import('/core3d/assets/models.js')
  const { popVlado } = await import('/core3d/actor/derived/ww2/PopVlado.js')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const pictures = []
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, ready) => {
    pictures.push(url)
    const texture = new THREE.Texture()
    texture.userData.url = url
    queueMicrotask(() => ready?.(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 8, height: 8 }))
    return {}
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const file = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const file = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  })
  await requestModels(popVlado.models)
  const mesh = clone(loadedModel(popVlado.description.model))
  const original = drawn(skinOf(mesh), pack)
  pictures.length = 0
  popVlado.description.dress(mesh)
  assert.ok(original > 0)
  assert.equal(drawn(skinOf(mesh), pack), 0)
  assert.equal(wornAccessory(mesh, 'ranac').length, 0)
  assert.ok(popVlado.accessories.some(({ id }) => id === 'ranac'))
  const packPicture = '/assets/models/character/soldier/winston/maslinasta-bluza-0-art.webp'
  assert.ok(!pictures.includes(packPicture), 'a removed pack does not request its texture')
  const accessory = popVlado.accessories.find(({ id }) => id === 'ranac')
  const [worn] = wearAccessory(mesh, accessory)
  assert.ok(drawn(worn, pack) > 0)
  assert.equal(pictures.filter(url => url === packPicture).length, 1, 'the picture is requested when the pack is first worn')
  assert.ok([worn.material].flat().some(material => material.map?.userData.url === packPicture))
  takeOffAccessory(mesh, 'ranac')
  wearAccessory(mesh, accessory)
  assert.equal(pictures.filter(url => url === packPicture).length, 1, 'putting it on again reuses the picture')
})
