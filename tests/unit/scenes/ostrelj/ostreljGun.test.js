import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import Flakvierling from '/core/gameplay/Flakvierling.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import { defence, menOf } from '/scenes/ostrelj/defence.js'
import { figureOf, later } from '/scenes/ostrelj/men.js'
import { lineZ, ostrelj, poses } from '/scenes/ostrelj/settings.js'
import { landHeight } from '/scenes/ostrelj/world.js'
import StationFilm from '/scenes/ostrelj/StationFilm.js'
import Ambushes from '/scenes/ostrelj/Ambushes.js'
import FlakPost from '/scenes/ostrelj/FlakPost.js'
import Fighters from '/scenes/ostrelj/Fighters.js'
import { clipLengths } from '/core3d/actor/characters/CharacterModel.js'
import { flakSeat } from '/core3d/actor/flak/FlakGunner.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'

const dt = 1 / 60

/** The train with its gun and the player at it, on level ground, as the level builds them. */
async function gunScene(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Train, modelsOf } = await import('/core3d/actor/derived/Train.js')
  const { guns } = await import('/core3d/actor/derived/ww2Guns.js')
  const { default: OstreljScene } = await import('/scenes/ostrelj/Main.js')
  const { default: TrainSounds } = await import('/core3d/actor/derived/TrainSounds.js')
  await requestModels([...modelsOf(ostrelj.train), guns['flakvierling-38'].model])
  const train = new Train(ostrelj.train)
  const scene = Object.assign(Object.create(OstreljScene.prototype),
    { train, cars: [...train.mesh.children], shotBlocks: [], targets: [], tree: { done: true },
      heightAt: landHeight({ data: new Float32Array(4), width: 2, depth: 2 }), inHaze: () => true,
      // silent, with no page to play on
      sounds: new TrainSounds({ emit: () => {}, rail: 12 }), birds: { stop() {} } })
  // as the level does it: the train at its home, and the smoke joins its group before the gun
  scene.film = new StationFilm(scene)
  scene.ambushes = new Ambushes(scene)
  scene.fighters = new Fighters(scene)
  scene.trainMiddle = new THREE.Box3().setFromObject(train.mesh).getCenter(new THREE.Vector3()).z
  scene.placeTrain(0)
  scene.addSmoke()
  scene.blockCars()
  scene.post = new FlakPost(scene)
  scene.player = scene.post.player
  return scene
}

test('the gun on the last flat wagon fires past the cars ahead and fells the miner the train stops for', async t => {
  const scene = await gunScene(t)
  const last = new THREE.Box3().setFromObject(scene.cars[ostrelj.train.lastIndexOf('narrow-flatcar')])
  assert.ok(scene.post.gun.position.z > last.min.z && scene.post.gun.position.z < last.max.z, 'on the last flat wagon')

  const { player } = scene
  // a round fired 6° down to the side is not stopped by the train, but by the ground
  Object.assign(player, { yaw: 0, pitch: -Math.PI / 30 })
  scene.post.follow()
  const { eye, aim } = player
  const reach = scene.obstacleAt(eye, aim, 100)
  const end = { x: eye.x + aim.x * reach, y: eye.y + aim.y * reach, z: eye.z + aim.z * reach }
  assert.ok(reach > 5 && end.y <= scene.heightAt(end.x, end.z) && end.y > scene.heightAt(end.x, end.z) - .5)

  // the train stands short of the miner, who kneels beside the line
  const { man, at } = defence.groups.flatMap(menOf).find(({ man }) => man.miner)
  scene.placeTrain(at - defence.minerShort)
  const miner = new FrontSoldier({ x: man.x, z: lineZ(at), groundAt: (x, z) => scene.heightAt(x, z) })
  scene.targets.push(miner)
  const chest = { x: miner.x, y: miner.y, z: miner.z }
  for (let turn = 0; turn < 3; turn++) {
    const { x, y, z } = player.eye
    player.yaw = Math.atan2(z - chest.z, chest.x - x)
    player.pitch = Math.atan2(chest.y - y, Math.hypot(chest.x - x, chest.z - z))
    scene.post.follow()
  }
  const trigger = new TriggerKeys(player, { attack: true }, new Flakvierling())
  for (let t = 0; t < 1 && miner.alive; t += dt) {
    trigger.update(dt)
    player.update(dt)
    scene.post.follow()
  }
  assert.equal(miner.alive, false)
})

test('an enemy fires only at what he sees: not through the cars or over the rim of the cut', async t => {
  const scene = await gunScene(t)
  const rifleman = (x, z) => new FrontSoldier({ x, z, groundAt: (px, pz) => scene.heightAt(px, pz) })
  const flat = scene.cars[ostrelj.train.indexOf('narrow-flatcar')]
  const rider = { x: .45, y: scene.floorHeight() + .9, z: new THREE.Box3().setFromObject(flat).getCenter(new THREE.Vector3()).z }
  // in the open, to the side of the train, he sees the rider and the player at the gun
  assert.ok(scene.sees(rifleman(-30, rider.z), rider))
  assert.ok(scene.sees(rifleman(-30, scene.player.z), scene.player))
  // ahead of the train, low and beside the line, the cars hide the gunner on the last wagon
  assert.equal(scene.clearShot(rifleman(1.5, scene.cars[0].position.z - 30), scene.player), false)
  // the train in the cut: a rifleman out in the field beyond its rim does not see down into it
  const cut = defence.cuts.at(-1)
  scene.placeTrain((cut.from + cut.to) / 2)
  const riding = new THREE.Vector3(rider.x, rider.y, rider.z).applyMatrix4(scene.aboard)
  assert.equal(scene.sees(rifleman(-25, riding.z), riding), false)
  assert.ok(scene.sees(rifleman(-cut.rim - 1, riding.z), riding))
})

test('a grenade falling on the running train lands on a flat wagon\'s floor, beside it on the ground', async t => {
  const scene = await gunScene(t)
  scene.placeTrain(500)
  const flat = new THREE.Box3().setFromObject(scene.cars[ostrelj.train.indexOf('narrow-flatcar')]).getCenter(new THREE.Vector3())
  const floor = new THREE.Vector3(flat.x, scene.floorHeight(), flat.z).applyMatrix4(scene.aboard)
  assert.ok(Math.abs(scene.landOn(floor.x, floor.z) - floor.y) < .01)
  assert.equal(scene.landOn(floor.x + 4, floor.z), scene.heightAt(floor.x + 4, floor.z))
})

test('riders climbing back onto the flat wagons before the felled fir find the floor where it stands in the train', async t => {
  const scene = await gunScene(t)
  const home = scene.floorHeight()
  // the train stands on the embankment there, higher than at the station, as each frame's drawing places it
  scene.placeTrain(defence.tree.at)
  scene.train.mesh.updateMatrixWorld(true)
  assert.ok(Math.abs(scene.floorHeight() - home) < .01, `${scene.floorHeight()} ${home}`)
})

test('a rider crouched on a flat wagon fells an exposed enemy 80 metres off the running train, never rising', async t => {
  const scene = await gunScene(t)
  // he aims true, as every pause is the same
  t.mock.method(Math, 'random', () => .5)
  const floor = scene.floorHeight()
  const flat = new THREE.Box3().setFromObject(scene.cars[ostrelj.train.indexOf('narrow-flatcar')]).getCenter(new THREE.Vector3())
  const rider = new Character({ x: -.45, z: flat.z, groundAt: () => floor, gun: firearmOf('mauserM24'), actions: { attack: .5 },
    crouch: true })
  const model = { anim: { weapon: {}, actions: {} } }
  Object.assign(scene, { boarders: [{ body: rider, man: { look: 'strelac' } }], world: { controllers: [] }, enemies: [], woodBlocks: [] })
  scene.fighters.models.set(rider, model)
  Object.defineProperty(scene, 'controllers', { get: () => scene.world.controllers })
  scene.armRiders()
  scene.placeTrain(500)
  const at = new THREE.Vector3(rider.x, rider.y, rider.z).applyMatrix4(scene.aboard)
  const enemy = new FrontSoldier({ x: at.x - 80, z: at.z, groundAt: (x, z) => scene.heightAt(x, z) })
  scene.enemies.push({ body: enemy })
  let rose = false
  for (let time = 0; time < 15 && enemy.alive; time += dt) {
    scene.findTargets()
    scene.controllers.forEach(controller => controller.update(dt))
    rider.update(dt)
    rose ||= !rider.crouched
  }
  assert.equal(enemy.alive, false, `${rider.shotsFired} shots`)
  assert.ok(!rose, 'he fires crouched over the low side of the wagon')
})

test('a skipped picture ends on the next frame, the train under way, the start screen over the view from the gun', async t => {
  const scene = await gunScene(t)
  let shown = 0
  const watcher = { attack() {} }, added = []
  Object.assign(scene.fighters, { learned: { farewell: new Map() }, models: new Map([[watcher, {}]]) })
  Object.assign(scene, { boarders: [], time: 0, gameLoop: { pause() {} },
    ui: { renderStartScreen: () => shown++ }, crowd: [], escort: [], watcher,
    camera: new THREE.PerspectiveCamera(), session: { scope: { add() {} } }, add: (...items) => added.push(...items) })
  scene.film.skip()
  scene.move(1 / 30)
  assert.equal(shown, 1)
  assert.ok(scene.travel > ostrelj.camera.cut)
  assert.ok(!scene.fighting, 'the fight waits for Start')
  // the camera is the gunner's eyes on the running train, turned the way the fight begins, his own gun before him
  assert.ok(scene.camera.position.distanceTo(scene.post.eye) < .01, 'at the gun')
  const ahead = scene.camera.getWorldDirection(new THREE.Vector3())
  assert.ok(ahead.dot(new THREE.Vector3(Math.cos(ostrelj.gun.yaw), 0, -Math.sin(ostrelj.gun.yaw))) > .99, 'the way of the fight')
  assert.ok(added.includes(scene.post.view) && !scene.post.gun.visible)
})

test('the gunner aims by the ring sight of the gun, with no second sight drawn over it', async t => {
  const scene = await gunScene(t)
  const { views: [sight] } = flakSeat(scene.player, guns['flakvierling-38'].model, new THREE.PerspectiveCamera())
  assert.equal(sight.showTarget(), false)
})

test('as the train sets out, everyone staying at the station salutes it, each at his own time and pace, one with a gun putting it down first', async t => {
  const scene = await gunScene(t)
  const models = new Map(), figures = new Map()
  const starts = new Map()
  // a body as the scene makes it, its actions as long as its clips, which learns the farewell's once they have come;
  // only the clips are stand-ins
  const man = (pose, gun = null) => {
    const { animDict } = figureOf({ character: 'worker', look: 'smedja' }, pose)
    const clips = [...new Set(Object.values(animDict))].map(name => new THREE.AnimationClip(name, 2, []))
    const body = new Character({ x: 3, z: 4, groundAt: () => .5, actions: clipLengths(clips, animDict) })
    body.pose = pose
    const mixer = new THREE.AnimationMixer(new THREE.Object3D())
    models.set(body, { anim: { twoHandedWeapon: gun, actions: {},
      addAction(state, clip) {
        this.actions[state] = mixer.clipAction(clip)
      },
      hold(weapon) {
        gun?.removeFromParent()
        this.twoHandedWeapon = weapon
      } } })
    figures.set(body, 'smedja')
    return body
  }
  const gun = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, 1.1))
  new THREE.Group().add(gun)
  const armed = man('stand', gun)
  const crowd = [man('sit'), armed, man('salute'), man('lie')]
  const farewell = later.farewell.clips.map(state => new THREE.AnimationClip(state, 2, []))
  Object.assign(scene.fighters, { learned: { farewell: new Map([['smedja', farewell]]) }, models, figures })
  Object.assign(scene, { boarders: [], time: 0, station: { next: 0, enemies: [] },
    scene: new THREE.Scene(), crowd: crowd.slice(0, 2), escort: [crowd[2]], watcher: crowd[3] })
  crowd.forEach(body => scene.fighters.teach(body, 'farewell'))
  scene.move(dt)
  assert.ok(crowd.every(body => !body.swing), 'not before it leaves')
  // the first draws late salutes, the rest early times and varied paces, as would put a gesture before a salute
  let draws = 0
  const late = [.9, .8, .7, .95]
  t.mock.method(Math, 'random', () => late[draws++] ?? draws * .37 % .2)
  for (scene.time = scene.departsAt; scene.time < scene.departsAt + 2; scene.time += dt) {
    scene.move(dt)
    // a gesture begun first would turn his salute away
    assert.ok(crowd.every(body => body.swing?.kind !== 'special'), 'no gesture before the salute')
    for (const body of crowd) {
      if (body.swing?.kind === 'salute' && !starts.has(body)) starts.set(body, { at: scene.time, length: body.swing.length })
      body.update(dt)
    }
  }
  assert.equal(starts.size, crowd.length, 'all salute')
  const seen = [...starts.values()]
  assert.ok(new Set(seen.map(({ at }) => at.toFixed(3))).size > 1, 'not all together')
  assert.equal(new Set(seen.map(({ length }) => length.toFixed(3))).size, crowd.length, 'each as long as he holds it')
  assert.ok(crowd.every(body => !body.crouched && !poses[body.pose].rest), 'all stay standing')
  assert.equal(models.get(armed).anim.twoHandedWeapon, null)
  assert.equal(gun.parent, scene.scene)
  const box = new THREE.Box3().setFromObject(gun)
  assert.ok(Math.abs(box.min.y - .5) < 1e-6 && box.max.y - box.min.y < .06, 'it lies flat on the ground')
})
