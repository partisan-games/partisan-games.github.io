import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import Posture from '/core/gameplay/bodies/characters/Posture.js'
import { requestModels } from '/core3d/assets/models.js'
import PrisonerModel, { models } from '/core3d/actor/derived/ww2/Prisoner.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

/**
 * How far a foot may sink into the snow or rise off it, and how far in one frame the foot he stands on may slide, in
 * metres, as the recording fades in over the pose before it; the feet take turns stepping, but one always stands.
 */
const allowed = { sink: .02, rise: .2, slide: .015 }
const sides = ['Left', 'Right']

test('a prisoner crouching down and getting up keeps his feet on the ground, and Ilija always stands on one of them', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(models, { parallelAnimations: true })
  for (let index = 0; index < 3; index++) {
    const body = new Character({ crouch: true, actions: { attack: 1 } })
    const model = new PrisonerModel(body, { index, textures: new Map() })
    const posture = new Posture(body, { durations: model.postureDurations, shift: (name, time) => model.shownPostureShift(name, time) })
    const toes = () => {
      model.mesh.updateMatrixWorld(true)
      return sides.map(side => model.mesh.getObjectByName(`mixamorig${side}ToeBase`).getWorldPosition(new Vector3()))
    }
    for (const crouched of [true, false]) {
      body.crouched = crouched
      const step = dt => {
        posture.update(dt)
        body.update(dt)
        model.update(dt, 0)
      }
      step(1 / 30)
      let last = toes(), slide = 0
      for (let frame = 0; frame < 90 && body.posture; frame++) {
        step(1 / 30)
        const now = toes()
        now.forEach((toe, foot) => assert.ok(toe.y > -allowed.sink && toe.y < allowed.rise,
          `prisoner ${index}, ${crouched ? 'crouching' : 'getting up'}: ${sides[foot]} toe at ${toe.y.toFixed(3)} m`))
        slide = Math.max(slide, Math.min(...now.map((toe, foot) => Math.hypot(toe.x - last[foot].x, toe.z - last[foot].z))))
        last = now
      }
      assert.equal(body.posture, null, 'the change ends')
      // only Ilija rests in the stance the changes start and end in; the others' few centimetres of glide between their
      // own rest and it are accepted (owner, 2026-11-29)
      if (index > 0) continue
      assert.ok(slide < allowed.slide,
        `prisoner ${index}, ${crouched ? 'crouching' : 'getting up'}: the foot he stands on slides ${slide.toFixed(3)} m in a frame`)
    }
  }
})
