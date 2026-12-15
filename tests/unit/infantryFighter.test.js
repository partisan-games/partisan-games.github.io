import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { BoxGeometry, Mesh, MeshBasicMaterial, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import makeInfantryFighter from '/core3d/actor/characters/InfantryFighter.js'
import { infantryModels } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { createPageElements } from './helpers/dom.js'
import { motionFilesFromDisk } from './helpers/motions.js'

test('a fighter in a fort is reached by a blast at his limbs, not through a wall, and his limbs go where he walks', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  await requestModels(infantryModels, { parallelAnimations: true })
  const fighter = makeInfantryFighter(figureOf('koca', 'strelac'), [{ position: new Vector3(0, 1, 20) }], new Map())
  fighter.place(new Vector3(), () => 0)
  fighter.measureLimbs()
  const head = fighter.limbs[0].line.start.clone()
  assert.ok(head.y > .5 && head.y < 1.9, `the head is ${head.y} m up`)

  const beside = head.clone().add(new Vector3(.6, 0, 0))
  assert.equal(fighter.reachedBy(beside, .5, []), true)
  assert.equal(fighter.reachedBy(head.clone().add(new Vector3(3, 0, 0)), .5, []), false)
  const wall = new Mesh(new BoxGeometry(.05, 4, 4), new MeshBasicMaterial())
  wall.position.set(head.x + .4, head.y, head.z)
  wall.updateMatrixWorld(true)
  assert.equal(fighter.reachedBy(beside, .5, [wall]), false, 'a wall between stops the blast')

  fighter.surrender()
  const step = new Vector3(1, 0, 0)
  fighter.move(step, { facing: true })
  assert.ok(fighter.limbs[0].line.start.distanceTo(head.add(step)) < 1e-9, 'his head went with him')
  assert.equal(fighter.body.x, fighter.mesh.position.x)
  assert.ok(Math.abs(fighter.body.yaw) < 1e-9, 'he faces the way he walks, +x')
})
