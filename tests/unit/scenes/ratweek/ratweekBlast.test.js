import { test } from 'node:test'
import assert from 'node:assert/strict'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import { toughness } from '/core/gameplay/durability.js'
import Ratweek from '/scenes/ratweek/Main.js'

test('a rocket bursting beside men on the ground kills those near it, and spares what it struck from a second blow', () => {
  const man = (x, z) => ({ body: new Building({ kind: 'rifleman', size: { length: .6, height: 1.8, width: .6 }, x, y: .9, z, ...toughness('soldier') }) })
  const tank = { body: new Building({ kind: 'tank', size: { length: 3, height: 2.5, width: 6 }, x: 30, y: 1.25, z: 0, ...toughness('mediumTank') }) }
  const near = man(3, 0), far = man(0, 14)
  const rockets = [{ x: 0, y: 0, z: 0, bursts: 1 }, { x: 30, y: 2.5, z: 0, bursts: 1 }]
  const scene = { player: { bombs: { projectiles: rockets } }, buildings: [near, far, tank], flare() {} }
  tank.body.takeHit(500)
  Ratweek.prototype.blastAround.call(scene)
  assert.ok(!near.body.alive, 'the man 3 m off falls')
  assert.ok(far.body.alive, 'the man 14 m off lives')
  assert.ok(tank.body.alive, 'the struck tank takes no blast of its own rocket')
  Ratweek.prototype.blastAround.call(scene)
  assert.ok(far.body.alive, 'a burst strikes once')
})

test('the fireball of a rocket burns out on its own though the next rocket bursts meanwhile', () => {
  const added = []
  const scene = { blasts: [], addMesh: mesh => added.push(mesh) }
  Ratweek.prototype.flare.call(scene, { x: 0, y: 0, z: 0 })
  Ratweek.prototype.flare.call(scene, { x: 10, y: 0, z: 0 })
  assert.equal(added.length, 2, 'a fireball for each')
  assert.deepEqual(scene.blasts.map(({ mesh }) => mesh.position.x), [0, 10], 'the first one stays where it burst')
  for (const blast of scene.blasts) blast.mesh.visible = false
  Ratweek.prototype.flare.call(scene, { x: 20, y: 0, z: 0 })
  assert.equal(added.length, 2, 'a burnt-out one burns again')
})
