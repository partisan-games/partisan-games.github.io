import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import { wornPackName } from '/core3d/actor/derived/ww2/CapturedPack.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import CivilianModel, { models as civilianModels } from '/core3d/actor/characters/CivilianModel.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('refugees are women with packs and men between them, unarmed, and they fall when killed', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(civilianModels)
  const figures = [0, 1, 2, 3].map(look => {
    const body = new Building({ kind: 'civilian', size: { length: .5, height: 1.8, width: .5 }, y: .9, health: 100 })
    return { body, model: new CivilianModel(body, { look, walk: true }) }
  })
  const packs = figures.map(({ model }) => Boolean(model.mesh.getObjectByName(wornPackName)))
  assert.deepEqual(packs, [true, false, true, false], 'a woman with a pack every other one')
  const [first, second] = figures.map(({ model }) => model.figure.getObjectByProperty('isSkinnedMesh', true).geometry.uuid)
  assert.notEqual(first, second, 'women and men are different figures')
  for (const { model } of figures)
    model.mesh.traverse(part => assert.ok(!/rifle|mp40|mg42|grenade|kapa|cap/i.test(part.name), `${part.name} is no weapon or cap`))
  const [{ body, model }] = figures
  body.takeHit(1000)
  model.update(.1)
  assert.ok(model.falling.isRunning(), 'she falls')
  for (const each of figures) each.model.end()
})

test('a man among the refugees, on the enemies\' low-poly body, stands on the ground, not above it', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const { civilianModel } = await import('/core3d/actor/characters/CivilianModel.js')
  const { meshModel } = await import('/core3d/actor/derived/ww2/GermanLowpoly.js')
  assert.equal(civilianModel.file, meshModel.file)
  await requestModels(civilianModels)
  const body = new Building({ kind: 'civilian', size: { length: .5, height: 1.8, width: .5 }, y: .9, health: 100 })
  const model = new CivilianModel(body, { look: 1 })
  model.mesh.updateMatrixWorld(true)
  const { min } = new THREE.Box3().setFromObject(model.mesh, true)
  assert.ok(Math.abs(min.y) < .06, `his soles at ${min.y.toFixed(2)} m`)
  model.end()
})

test('every woman among the refugees is Milka\'s low-poly body, so one light woman\'s body loads (owner)', async() => {
  const { meshModel } = await import('/core3d/actor/derived/ww2/MilkaLowpoly.js')
  const bodies = civilianModels.filter(({ file }) => /^woman-/.test(file)).map(({ file }) => file)
  assert.deepEqual([...new Set(bodies)], [meshModel.file])
})
