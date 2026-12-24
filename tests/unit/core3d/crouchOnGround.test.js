import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { ImageBitmapLoader, Texture, TextureLoader } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { bodyBox } from '/core3d/helpers.js'
import * as partisan from '/core3d/actor/derived/ww2/Partisan.js'
import * as partisanLowpoly from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import * as resistanceFighter from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import * as sovietPartisan from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { danica } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { createPageElements } from '../helpers/dom.js'
import { glbFilesFromDisk } from '../helpers/glbFiles.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

/** The lowest point of the skinned figure in its pose now, in the world. */
const lowest = model => bodyBox(model.mesh).min.y

test('a partisan crouching or firing from the crouch keeps his boots on the ground', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  glbFilesFromDisk(t)
  const figures = { partisan, partisanLowpoly, resistanceFighter, sovietPartisan, danica }
  await requestModels(Object.values(figures).flatMap(figure => figure.models))
  for (const [name, figure] of Object.entries(figures)) {
    const { body, model } = makeCharacter(figure.description)
    model.mesh.traverse(part => {
      if (!part.isSkinnedMesh) return
      for (const attribute of Object.values(part.geometry.attributes))
        assert.ok(attribute.array.every(Number.isFinite), `${name}: finite geometry and skin weights`)
    })
    assert.ok(body.crouch, `${name} can crouch`)
    body.crouched = true
    body.followPosture(Infinity)
    for (let frame = 0; frame < 5; frame++) model.update(.2, 0)
    assert.equal(model.clip, 'crouch')
    const crouching = lowest(model) - body.feet
    body.attack()
    model.update(.2, 0)
    assert.equal(model.clip, 'crouchAttack')
    const firing = lowest(model) - body.feet
    // a knee or a toe may go a few centimetres into the grass, as the recordings kneel
    assert.ok(Math.abs(crouching) < .1 && Math.abs(firing) < .1, `${name}: ${crouching} crouching, ${firing} firing`)
  }
})
