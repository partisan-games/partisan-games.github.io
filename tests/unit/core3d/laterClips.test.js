import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../helpers/dom.js'
import { requestModels } from '/core3d/assets/models.js'
import withClips, { guardClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { learnClip, requestClip } from '/core3d/actor/characters/laterClips.js'
import { description } from '/core3d/actor/derived/ww2/GermanSoldier.js'

/** Model files load from disk, their pictures as blank ones; `fails` names those that fail once, and `asked` counts each. */
function modelFiles(t, fails = new Set()) {
  const asked = new Map()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 4, height: 4 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  // models are FBX, their motions GLB
  for (const Loader of [FBXLoader, GLTFLoader]) t.mock.method(Loader.prototype, 'loadAsync', async url => {
    const file = decodeURI(url.slice(1))
    asked.set(file, (asked.get(file) ?? 0) + 1)
    if (fails.delete(file)) throw new Error(`${file} did not come`)
    const bytes = await readFile(file)
    const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    return file.endsWith('.glb') ? new GLTFLoader().parseAsync(data, '') : new FBXLoader().parse(data, '')
  })
  return asked
}

const saluteFile = 'assets/models/character/soldier/animations/Salute.glb'

test('a move loaded in the middle of a game, once for the page, is learned by a character already in it, who then plays it', async t => {
  createPageElements()
  const asked = modelFiles(t)
  const guard = withClips(description, guardClips)
  await requestModels(modelsOf([guard]))
  const { body, model } = makeCharacter(guard)
  assert.equal(model.actions.salute, undefined, 'the game began without it')
  assert.equal(asked.has(saluteFile), false)

  const [clip, again] = await Promise.all([requestClip(guard.model, 'Salute'), requestClip(guard.model, 'Salute')])
  assert.equal(clip, again)
  assert.equal(await requestClip(guard.model, 'Salute'), clip)
  assert.equal(asked.get(saluteFile), 1, 'loaded once')

  learnClip({ body, model }, 'salute', clip)
  assert.equal(body.actions.salute, clip.duration)
  body.attack('salute')
  model.update(1 / 30)
  assert.equal(model.clip, 'salute')
  assert.equal(model.actions.salute.loop, THREE.LoopOnce)
  assert.throws(() => learnClip({ body, model }, 'attack', clip), /comes with the model/)
})

test('a move that failed to load is asked for again on the next request', async t => {
  createPageElements()
  const asked = modelFiles(t, new Set([saluteFile]))
  const guard = withClips(description, guardClips)
  await requestModels([guard.model])
  // another prepared model than the first test's, so its clips are its own
  const model = { ...guard.model, size: 1.81 }
  await requestModels([model])
  await assert.rejects(requestClip(model, 'Salute'), /did not come/)
  const clip = await requestClip(model, 'Salute')
  assert.equal(clip.name, 'Salute')
  assert.equal(asked.get(saluteFile), 2)
})
