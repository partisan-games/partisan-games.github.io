import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import { requestModels } from '/core3d/assets/models.js'
import PrisonerModel, { models, prisonerLooks } from '/core3d/actor/derived/ww2/Prisoner.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

/** How far a toe may go into the ground or rise off it while he stands or crouches at rest, in metres. */
const allowed = { sink: .02, rise: .1 }

test('each prisoner stands and crouches at rest with his toes on the ground', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(models, { parallelAnimations: true })
  const found = []
  for (const [index, { name, height }] of prisonerLooks.entries()) {
    const body = new Character({ crouch: true, actions: { attack: 1 }, size: { height, length: .4, width: .4 } })
    const model = new PrisonerModel(body, { index, textures: new Map() })
    for (const crouched of [false, true]) {
      body.crouched = crouched
      body.followPosture(Infinity)
      let lowest = Infinity, highest = -Infinity
      for (let frame = 0; frame < 120; frame++) {
        body.update(1 / 30)
        model.update(1 / 30, 0)
        // at rest, once the pose before has faded out
        if (frame < 30) continue
        model.mesh.updateMatrixWorld(true)
        const toes = ['Left', 'Right'].map(side => model.mesh.getObjectByName(`mixamorig${side}ToeBase`).getWorldPosition(new Vector3()).y)
        lowest = Math.min(lowest, ...toes)
        highest = Math.max(highest, Math.min(...toes))
      }
      found.push(`${name} ${crouched ? 'crouched' : 'standing'} (${model.clip}): toes ${lowest.toFixed(3)} to ${highest.toFixed(3)} m`)
      assert.ok(lowest > -allowed.sink && highest < allowed.rise, found.at(-1))
    }
  }
})
