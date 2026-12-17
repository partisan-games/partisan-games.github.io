import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Texture, TextureLoader } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { bodyBox } from '/core3d/helpers.js'
import * as officer from '/core3d/actor/derived/ww2/NaziOfficer.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('the SS officer keeps his soles on the ground in each of his clips, made on a figure of other hips', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(officer.models)
  const { model } = makeCharacter(officer.description)
  const { actions, mixer } = model.anim
  // a fall is laid on the ground by its model as it plays (`showDeath`), whichever was chosen for him
  for (const [name, action] of Object.entries(actions).filter(([name]) => !['dead', 'crouchDead'].includes(name))) {
    mixer.stopAllAction()
    action.reset().play()
    const clip = action.getClip()
    let lowest = Infinity
    for (let k = 0; k < 24; k++) {
      mixer.setTime(clip.duration * k / 24)
      lowest = Math.min(lowest, bodyBox(model.mesh).min.y)
    }
    // a toe may go a centimetre into the grass between the moments the clip is fitted at
    assert.ok(Math.abs(lowest) < .02, `${name}: soles at ${lowest}`)
  }
})
