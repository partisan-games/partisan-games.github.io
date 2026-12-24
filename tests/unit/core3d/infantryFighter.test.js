import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { BoxGeometry, Mesh, MeshBasicMaterial, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { requestModels } from '/core3d/assets/models.js'
import makeInfantryFighter from '/core3d/actor/characters/InfantryFighter.js'
import { surrender } from '/core3d/actor/characters/surrenderPose.js'
import { infantryModels } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { createPageElements } from '../helpers/dom.js'
import { motionFilesFromDisk } from '../helpers/motions.js'
import { glbFilesFromDisk } from '../helpers/glbFiles.js'

test('a fighter in a fort is reached by a blast at his limbs, not through a wall, and his limbs go where he walks', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  glbFilesFromDisk(t)
  await requestModels(infantryModels)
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

  const at = bone => bone.getWorldPosition(new Vector3())
  const handHeight = () => Math.min(...fighter.arms.map(({ hand }) => at(hand).y))
  fighter.updateSurrender(surrender.raise / 4, false)
  const rising = handHeight()
  fighter.updateSurrender(surrender.raise, false)
  assert.ok(handHeight() > rising + .1, 'he raises his hands over a moment, not at once')
  const [left, right] = fighter.arms.map(arm => Object.fromEntries(['upper', 'forearm', 'hand'].map(part => [part, at(arm[part])])))
  const across = left.upper.clone().sub(right.upper).normalize()
  for (const [arm, side] of [[left, 1], [right, -1]]) {
    const out = point => point.clone().sub(arm.upper).dot(across) * side
    assert.ok(out(arm.forearm) > .15, 'his elbow is out to his side')
    assert.ok(arm.forearm.y > arm.upper.y, 'above his shoulder')
    assert.ok(arm.hand.y - arm.forearm.y > .8 * arm.hand.distanceTo(arm.forearm), 'his forearm stands upright')
    assert.ok(Math.abs(out(arm.hand) - out(arm.forearm)) < .1, 'his hand is over his elbow, not over his head')
  }
  const ahead = left.upper.clone().sub(right.upper).cross(new Vector3(0, 1, 0)).normalize()
  for (const { side, hand } of fighter.arms) {
    const named = finger => at(fighter.figure.getObjectByName(hand.name + finger))
    const palm = named('Index1').sub(at(hand)).cross(named('Pinky1').sub(at(hand))).multiplyScalar(side).normalize()
    const which = side > 0 ? 'left' : 'right'
    assert.ok(Math.abs(palm.dot(ahead)) > .9, `his ${which} hand is square to his front`)
    assert.ok(named('Thumb1').sub(at(hand)).dot(ahead) > .2 * at(hand).distanceTo(named('Thumb1')),
      `his ${which} thumb stands ahead of it, so his palm faces ahead`)
    const straight = named('Middle4').sub(named('Middle1')).normalize().dot(named('Middle1').sub(at(hand)).normalize())
    assert.ok(straight > .9, 'his fingers are open, straight on from his hand')
  }
})
