import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Texture, TextureLoader } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import { requestModels } from '/core3d/assets/models.js'
import PrisonerModel, { models } from '/core3d/actor/derived/ww2/Prisoner.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('a prisoner who survives a hit standing flinches, and crouched keeps his pose', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(models, { parallelAnimations: true })
  const body = new Character({ crouch: true, actions: { attack: 1 } })
  const model = new PrisonerModel(body, { index: 0, textures: new Map() })
  assert.ok(body.actions.hit > 0, 'his flinch lasts as long as its recording')
  body.takeHit(10)
  model.update(1 / 30, 0)
  assert.equal(model.clip, 'hit')
  body.update(body.actions.hit)
  body.crouched = true
  body.takeHit(10)
  model.update(1 / 30, 0)
  assert.equal(model.clip, 'crouchIdle')
})
