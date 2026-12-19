import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import SmokeTrail from '/core3d/actor/aircraft/SmokeTrail.js'
import WarplaneModel from '/core3d/actor/aircraft/WarplaneModel.js'
import Warplane, { ordnance } from '/core/gameplay/bodies/aircraft/Warplane.js'
import FreePlane from '/core/gameplay/bodies/aircraft/FreePlane.js'
import { distanceGain } from '/core/io/audio/SpatialAudio.js'
import { audioProfiles } from '/core/io/audio/audioProfiles.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from '../helpers/dom.js'

test('a plane shot down bursts where it hits the ground, its wreck burns as it moves, and the ground keeps a scorch', async t => {
  createPageElements()
  const scene = new THREE.Scene()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial())
  scene.add(ground)
  const { impactAt } = worldQueries([ground])
  const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
  const model = new WarplaneModel(body, { mesh: new THREE.Group(), impactAt })
  scene.add(model.mesh)
  const emit = t.mock.fn()
  model.audioScene = { emit }
  t.mock.method(model.crashSound, 'play', () => {})
  // the model loads its particles on its own
  await import('/core3d/Particles.js')
  await new Promise(setImmediate)

  body.setState('dead')
  model.update(1 / 30, 0)
  assert.equal(emit.mock.callCount(), 0, 'nothing bursts while it falls')
  body.y = 0
  model.update(1 / 30, 0)
  model.update(1 / 30, 0)
  assert.equal(emit.mock.callCount(), 1, 'one blast where it hits the ground')
  assert.equal(model.crashSound.play.mock.callCount(), 1)
  assert.equal(model.explosion.mesh.parent, scene)
  assert.equal(model.fire.mesh.parent, scene)
  assert.equal(model.scorch.parent, ground, 'the scorch moves with the ground')

  body.z += 20
  model.update(1 / 30, 0)
  assert.equal(model.fire.mesh.position.z, body.z, 'the fire stays on the wreck')

  model.end()
  assert.equal(model.fire.mesh.parent, null)
  assert.equal(model.scorch.parent, null)
})

test('every 3D plane set to wreck lies at once on the ground, dead and still, and stays there', async() => {
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const { default: Transport } = await import('/core/gameplay/bodies/aircraft/Transport.js')
  const groundAt = () => 5
  const planes = [new Warplane({ clock: new GameClock(), groundAt, restPitch: .2 }),
    new Interceptor({ target: { x: 100, y: 0, z: 0, alive: true }, clock: new GameClock(), groundAt, restPitch: .2 }),
    new Transport({ y: 20, groundAt })]
  for (const plane of planes) {
    const { x, z } = plane
    plane.setState('wreck')
    for (let i = 0; i < 30; i++) plane.update(1 / 30)
    assert.equal(plane.state, 'wreck', plane.constructor.name)
    assert.ok(plane.dead, plane.constructor.name)
    assert.ok(!plane.airborne, plane.constructor.name)
    assert.equal(plane.y, 5 + plane.restHeight, plane.constructor.name)
    assert.deepEqual([plane.x, plane.z, plane.pitch], [x, z, plane.restPitch ?? 0], plane.constructor.name)
  }
})

test('a cold wreck keeps its scorch but has no blast, fire, smoke or turning propeller, even shot down first', async t => {
  createPageElements()
  const scene = new THREE.Scene()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial())
  scene.add(ground)
  const { impactAt } = worldQueries([ground])
  await import('/core3d/Particles.js')
  const made = () => {
    const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
    const model = new WarplaneModel(body, { mesh: new THREE.Group(), impactAt, propeller: new THREE.Group() })
    scene.add(model.mesh)
    model.audioScene = { emit: t.mock.fn() }
    t.mock.method(model.crashSound, 'play', () => {})
    return { body, model }
  }
  const cold = made()
  while (!cold.model.Fire) await new Promise(setImmediate)
  cold.body.takeHit(1)
  cold.body.setState('wreck')
  const turned = cold.model.propellers[0].quaternion.clone()
  for (let i = 0; i < 3; i++) cold.model.update(1 / 30, 0)
  assert.equal(cold.model.audioScene.emit.mock.callCount(), 0, 'no blast')
  assert.equal(cold.model.crashSound.play.mock.callCount(), 0)
  assert.ok(!cold.model.fire, 'no fire')
  assert.ok(!cold.model.smoke, 'no smoke')
  assert.equal(cold.model.scorch?.parent, ground, 'the ground keeps its scorch')
  assert.ok(cold.model.propellers[0].quaternion.equals(turned), 'its propeller stands still')

  const burning = made()
  while (!burning.model.Fire) await new Promise(setImmediate)
  burning.body.setState('dead')
  burning.body.y = 0
  burning.model.update(1 / 30, 0)
  burning.model.update(1 / 30, 0)
  const fire = burning.model.fire.mesh, { smoke } = burning.model
  assert.ok(smoke.puffs.length > 0, 'it smokes')
  burning.body.setState('wreck')
  burning.model.update(1 / 30, 0)
  assert.equal(fire.parent, null, 'its fire goes out')
  assert.equal(smoke.puffs.length, 0, 'and its smoke')
})

test('a plane that comes down before its particles have loaded still burns once they have', async() => {
  createPageElements()
  const scene = new THREE.Scene()
  const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 0 })
  const model = new WarplaneModel(body, { mesh: new THREE.Group(), impactAt: () => null })
  scene.add(model.mesh)
  model.crashSound.play = () => {}
  body.setState('dead')
  model.update(1 / 30, 0)
  assert.equal(model.seen.crashed, true)
  assert.equal(model.Fire, undefined, 'it came down before its particles loaded')
  while (!model.Fire) await new Promise(setImmediate)
  assert.equal(model.fire?.mesh.parent, scene, 'its wreck burns')
})

test('a plane drops first the bombs its model carries outside, each gone from it as it falls', async() => {
  createPageElements()
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const clock = new GameClock()
  const body = new Interceptor({ target: { x: 100, y: 0, z: 0, alive: true }, clock, guns: [], bombs: 3, y: 50 })
  const mesh = new THREE.Group()
  const carried = ['bomb-2', 'bomb-1'].map(name => Object.assign(new THREE.Object3D(), { name }))
  mesh.add(...carried)
  const model = new WarplaneModel(body, { mesh })
  new THREE.Scene().add(model.mesh)
  const shown = () => ['bomb-1', 'bomb-2'].map(name => model.mesh.getObjectByName(name).visible)
  model.update(1 / 30, 0)
  assert.deepEqual(shown(), [true, true])
  body.dropBomb()
  model.update(1 / 30, 0)
  assert.deepEqual(shown(), [false, true])
  clock.advance(1)
  body.dropBomb()
  clock.advance(1)
  body.dropBomb()
  model.update(1 / 30, 0)
  assert.deepEqual(shown(), [false, false], 'the last falls from inside it')
})

test('from the plane its own bombs and rockets are heard all the way down, and their blast as loud as one 50 m off', async t => {
  createPageElements()
  await import('/core3d/Particles.js')
  for (const weapon of [ordnance.bomb, ordnance.rocket]) {
    const clock = new GameClock()
    const body = new Warplane({ clock, groundAt: () => 0, ordnance: weapon })
    const model = new WarplaneModel(body, { mesh: new THREE.Group() })
    const emit = t.mock.fn()
    model.audioScene = { emit, attach() {} }
    body.dropBomb()
    model.update(1 / 30, 0)
    const [{ body: shell, flightSound }] = model.bombs
    const heard = profile => distanceGain(Math.hypot(shell.x - body.x, shell.y - body.y, shell.z - body.z), audioProfiles[profile])
    let farthest = 1
    for (let i = 0; i < 300 && !emit.mock.callCount(); i++) {
      clock.advance(1 / 30)
      body.update(1 / 30)
      if (shell.state === 'flight') farthest = Math.min(farthest, heard(flightSound.options.profile))
      model.update(1 / 30, 0)
    }
    assert.equal(emit.mock.callCount(), 1, `the ${weapon.name} bursts`)
    assert.ok(farthest > 0, `the ${weapon.name} is heard in all its flight`)
    const { profile, spatial: { position } } = emit.mock.calls[0].arguments[1]
    const blast = distanceGain(Math.hypot(position.x - body.x, position.y - body.y, position.z - body.z), audioProfiles[profile])
    assert.ok(blast >= distanceGain(50, audioProfiles.explosion), `the ${weapon.name}'s blast is heard from the plane`)
  }
})

test('a plane smokes from its first hit, or one told so only once its health is down to that share', async() => {
  createPageElements()
  for (const [smokesBelow, hurt, smoking] of [[undefined, 10, true], [.6, 30, false], [.6, 40, true]]) {
    const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
    const model = new WarplaneModel(body, { mesh: new THREE.Group(), smokesBelow })
    new THREE.Scene().add(model.mesh)
    body.hitsTaken = 1
    body.health.damage(body.health.maximum * hurt / 100)
    model.update(1 / 30, 0)
    assert.equal(Boolean(model.smoke), smoking, `${hurt}% of its health lost, smoking from ${smokesBelow ?? 'the first hit'}`)
  }
})

test('a plane smokes from low on its fuselage, a fifth of its height above its middle, and leaves it in the air', () => {
  createPageElements()
  const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
  const model = new WarplaneModel(body, { mesh: new THREE.Group() })
  new THREE.Scene().add(model.mesh)
  body.hitsTaken = 1
  body.health.damage(1)
  model.update(0, 0)
  const [first] = model.smoke.puffs
  assert.ok(Math.abs(first.position.y - 30.6) < 1e-9, `${first.position.y - 30} m above its middle`)
  const { x } = first.position
  body.x += 50
  model.update(.1, 0)
  assert.ok(Math.abs(first.position.x - x) < 1e-9, 'the puff stays where it was given off')
  const given = model.smoke.puffs.slice(1).map(puff => puff.position.x - x)
  assert.ok(given.length > 1 && given.every(off => off > 0 && off <= 50), `the new ones along its way: ${given}`)
})

test('a plane\'s smoke is the thicker, darker and longer-lived, the worse it is hurt', () => {
  createPageElements()
  const puffOf = hurt => {
    const body = new Warplane({ clock: new GameClock(), size: { length: 9, height: 3, width: 10 }, y: 30 })
    const model = new WarplaneModel(body, { mesh: new THREE.Group() })
    new THREE.Scene().add(model.mesh)
    body.hitsTaken = 1
    body.health.damage(body.health.maximum * hurt)
    model.update(0, 0)
    return model.smoke.puffs[0]
  }
  const light = puffOf(.1), bad = puffOf(.8)
  assert.ok(bad.material.opacity > light.material.opacity, 'thicker')
  assert.ok(bad.material.color.getHSL({}).l < light.material.color.getHSL({}).l, 'darker')
  assert.ok(bad.userData.life > light.userData.life, 'longer-lived')
})

test('a puff of smoke fades away as the camera nears it, and not out of its way', () => {
  const puff = new SmokeTrail(new THREE.Scene(), 3)
  puff.update(0, new THREE.Vector3(), 1)
  const [sprite] = puff.puffs, camera = new THREE.PerspectiveCamera()
  camera.position.set(0, 0, 100)
  sprite.onBeforeRender(null, null, camera)
  assert.equal(sprite.material.opacity, sprite.userData.shown, 'whole far off')
  camera.position.set(0, 0, 1)
  sprite.onBeforeRender(null, null, camera)
  assert.ok(sprite.material.opacity < sprite.userData.shown / 10, 'all but gone by the lens')
})

test('stationary smoke rises vertically as its puffs grow and fade', () => {
  const scene = new THREE.Scene()
  const smoke = new SmokeTrail(scene, 1, {
    every: 1, rise: 2, startSize: .2, endSize: 1.5, life: [2, 2], opacity: [.4, .4],
  })
  const source = new THREE.Vector3()
  smoke.update(0, source, 0)
  const [puff] = smoke.puffs
  assert.equal(puff.scale.x, .2)
  smoke.update(.5, source, 0)
  assert.equal(smoke.puffs.length, 1)
  assert.deepEqual(puff.position.toArray(), [0, 1, 0])
  assert.ok(puff.scale.x > .2)
  assert.ok(puff.material.opacity < .4)
  smoke.update(2, source, 0)
  assert.equal(puff.parent, null)
  smoke.dispose()
  assert.equal(scene.children.length, 0)
})

test('a plane flown with a throttle sounds louder and higher as it opens it', () => {
  createPageElements()
  const body = new FreePlane({ size: { length: 9, height: 3, width: 10 }, y: 300 })
  const model = new WarplaneModel(body, { mesh: new THREE.Group() })
  const hear = throttle => {
    body.throttle = throttle
    for (let i = 0; i < 90; i++) model.update(1 / 30, 0)
    return { volume: model.engineSound.volume, pitch: model.engineSound.pitch }
  }
  const closed = hear(0), open = hear(1)
  assert.ok(open.volume > closed.volume * 2, 'louder')
  assert.ok(open.pitch > closed.pitch + .2, 'higher')
})

test('a falling bomb points along its flight, leaving level and tipping nose down', () => {
  const clock = new GameClock()
  const body = new Warplane({ clock, groundAt: () => 0, ordnance: ordnance.bomb })
  body.y = 500
  const model = new WarplaneModel(body, { mesh: new THREE.Group() })
  body.dropBomb()
  model.update(1 / 30, 0)
  const [{ body: bomb, mesh }] = model.bombs
  const nose = () => new THREE.Vector3(1, 0, 0).applyEuler(mesh.rotation)
  const flight = () => new THREE.Vector3(bomb.vx, bomb.vy, bomb.vz).normalize()
  const level = nose().y
  for (let i = 0; i < 60; i++) {
    bomb.update(1 / 30)
    model.update(1 / 30, 0)
  }
  assert.ok(nose().distanceTo(flight()) < 1e-6, 'along its flight')
  assert.ok(nose().y < level - .3, 'its nose down as it falls')
})
