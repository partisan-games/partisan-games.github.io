import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { description, meshModel, models } from '/core3d/actor/derived/ww2/MilkaLowpoly.js'
import { wornPackName } from '/core3d/actor/derived/ww2/CapturedPack.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

const arrayOf = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)

test('Milka lowpoly keeps her face and skeleton, walks and falls with her pack and no weapons', async t => {
  const warnings = []
  t.mock.method(console, 'warn', (...args) => warnings.push(args.join(' ')))
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, ready) => {
    const texture = new THREE.Texture({ width: 512, height: 512 })
    queueMicrotask(() => ready?.(texture))
    return texture
  })
  const parse = async file => new FBXLoader().parse(arrayOf(await readFile(file)), '')
  t.mock.method(FBXLoader.prototype, 'loadAsync', url => parse(decodeURI(url.slice(1))))
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (url, ready) => {
    queueMicrotask(() => ready({ width: 64, height: 64 }))
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url =>
    new GLTFLoader().parseAsync(arrayOf(await readFile(decodeURI(url.slice(1)))), ''))
  motionFilesFromDisk(t)
  const original = (await parse('assets/models/character/soldier/woman-rebecca/model.fbx'))
    .getObjectByProperty('isSkinnedMesh', true)
  const reduced = (await parse('assets/models/character/soldier/woman-rebecca-lowpoly/model.fbx'))
    .getObjectByProperty('isSkinnedMesh', true)
  const face = skin => {
    const head = skin.skeleton.bones.findIndex(bone => /Head$/.test(bone.name))
    const { position, skinWeight, skinIndex } = skin.geometry.attributes
    const points = new Set()
    for (let i = 0; i < position.count; i++)
      for (let j = 0; j < 4; j++)
        if (skinIndex.getComponent(i, j) === head && skinWeight.getComponent(i, j) > .5)
          points.add([position.getX(i), position.getY(i), position.getZ(i)].map(n => n.toFixed(3)).join(','))
    return [...points].sort()
  }
  assert.deepEqual(face(reduced), face(original), 'the protected head keeps its original points')
  assert.deepEqual(reduced.skeleton.bones.map(bone => [bone.name, bone.matrix.toArray()]),
    original.skeleton.bones.map(bone => [bone.name, bone.matrix.toArray()]))
  assert.ok(reduced.geometry.attributes.position.count < original.geometry.attributes.position.count)
  assert.ok(models.every(model => !/rifle|grenade|sutjeska|german-machine-gunner/.test(model.file)))
  assert.equal(meshModel.ownPictures, false, 'no unused original technical textures')
  await requestModels(models)
  const { model } = makeCharacter(description)
  const pack = model.mesh.getObjectByName(wornPackName)
  assert.equal(pack.parent.name, 'mixamorigSpine2')
  assert.equal(loadedModel(meshModel).userData.animations.length, 4)
  for (const [state, time] of [['idle', .5], ['walk', .5], ['run', .5], ['dead', 1]]) {
    model.anim.mixer.stopAllAction()
    const clip = loadedModel(meshModel).userData.animations.find(clip => clip.name === description.animDict[state])
    model.anim.mixer.clipAction(clip).reset().play()
    model.anim.mixer.update(time)
    model.mesh.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(model.mesh, true)
    assert.ok([...bounds.min, ...bounds.max].every(Number.isFinite), `${state} has finite posed bounds`)
    assert.ok(bounds.max.distanceTo(bounds.min) < 4, `${state} keeps the skin and pack together`)
  }
  assert.ok(warnings.every(message => /SpecularFactor|4 skinning weights|mixamorig(?:Left|Right)Hand/.test(message)),
    warnings.join('\n'))
  model.end?.()
})
