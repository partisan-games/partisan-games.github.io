import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { register } from 'node:module'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from './helpers/dom.js'
import GameSession from '/core/runtime/GameSession.js'
import GameLoop from '/core/GameLoop.js'
import World from '/core/World.js'

register('./setup/ammo-node.js', import.meta.url)
let CannonScene, UI, reload, stations, loadedModel, breachHits
before(async() => {
  createPageElements()
  CannonScene = (await import('/scenes/jablanica/Main.js')).default
  UI = (await import('/ui/UI.js')).default
  ;({ reload, stations } = await import('/core3d/actor/artillery/Crew.js'))
  ;({ loadedModel } = await import('/core3d/assets/models.js'))
  ;({ breachHits } = await import('/scenes/jablanica/FortPhysics.js'))
})

async function level(t) {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const data = await readFile(new URL(`../..${url}`, import.meta.url))
    return new FBXLoader().parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '')
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const data = await readFile(new URL(`../..${url}`, import.meta.url))
    return new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '')
  })
  const game = Object.assign(Object.create(CannonScene.prototype), {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(75, 16 / 9, .1, 1000),
    canvas: document.getElementById('canvas-2d'),
    session: new GameSession(), gameLoop: new GameLoop(() => {}), world: new World(), syncSounds() {},
  })
  game.ui = new UI(game, { showControls: false })
  await game.init()
  game.cannon.sounds.forEach(sound => t.mock.method(sound, 'play', () => {}))
  game.posts.forEach(post => {
    post.gunner.random = () => 0
  })
  game.session.start()
  game.gameLoop.start()
  t.after(() => {
    game.gameLoop.stop()
    game.world.end(game.player)
    game.session.dispose()
    game.ui.end()
  })
  return game
}

function play(game, seconds) {
  for (let frame = 0; frame < seconds * 60; frame++) {
    game.session.update(1 / 60)
    game.update(1 / 60, frame / 60)
  }
}

test('after a refused surrender only the death of the last defender ends combat', async t => {
  const game = await level(t)
  const { defenders } = game
  assert.equal(defenders.posts.filter(post => post.slit).length, 4)
  const soldiers = [...defenders.posts]
  for (const soldier of soldiers.slice(1, 7)) defenders.kill(soldier)
  game.update(0, 0)
  play(game, 3.5)
  assert.equal(game.surrender.pending, true)
  game.surrender.resolve(false)
  for (const soldier of soldiers.slice(7)) defenders.kill(soldier)
  game.update(0, 0)
  assert.equal(game.session.state, 'running')
  defenders.kill(soldiers[0])
  t.mock.method(game.ui.victorySound, 'play', () => {})
  game.update(0, 0)
  assert.equal(game.session.state, 'finished')
})

test('Battle for Jablanica initializes its actual model and puts the camera close to the barrel', async t => {
  const game = await level(t)
  const partisan = game.infantry.fighters[0].figure.getObjectByProperty('isSkinnedMesh', true)
  const uniform = partisan.material.find(({ name }) => name === '_1___Default')
  assert.ok(uniform.uniforms.sutjeskaTrousers.value.isTexture)
  const introPosition = game.camera.position.clone()
  const introDirection = game.camera.getWorldDirection(new THREE.Vector3())
  play(game, 1)
  assert.ok(game.camera.position.distanceTo(introPosition) < 1e-5)
  assert.ok(game.camera.getWorldDirection(new THREE.Vector3()).distanceTo(introDirection) < 1e-5)
  const breech = game.barrel.getWorldPosition(new THREE.Vector3())
  const cameraDistance = game.camera.position.distanceTo(breech)
  assert.ok(cameraDistance > 3.7 && cameraDistance < 4.7)
  assert.ok(game.camera.fov >= 60 && game.camera.fov < 70)
  const initial = game.camera.getWorldDirection(new THREE.Vector3())
  assert.ok(initial.z < -.98 && Math.abs(initial.x) < .01)
  game.shoot()
  assert.equal(game.shells.length, 0, 'the gun cannot fire before the loader finishes')
  game.input.keyboard.pressed.Space = true
  const initialMuzzle = game.muzzle.getWorldPosition(new THREE.Vector3())
  game.input.keyboard.up = true
  play(game, .6)
  game.input.keyboard.up = false
  play(game, .3)
  assert.ok(game.camera.getWorldDirection(new THREE.Vector3()).y > initial.y)
  assert.ok(game.muzzle.getWorldPosition(new THREE.Vector3()).y > initialMuzzle.y)
  assert.ok(game.muzzle.getWorldDirection(new THREE.Vector3()).y > .3, 'the barrel can rise above the terrace roofline')
  play(game, .4)
  game.input.keyboard.pressed.Space = false

  // Read the front ring from the visible tube independently of the Muzzle marker.
  const tube = game.barrel.getObjectByName('Barrel')
  const coords = tube.geometry.attributes.position
  tube.geometry.computeBoundingBox()
  const front = tube.geometry.boundingBox.min.z
  const opening = tube.localToWorld(new THREE.Vector3(0, 0, front))
  const bore = opening.clone().sub(tube.getWorldPosition(new THREE.Vector3())).normalize()
  let innerRadius = Infinity
  for (let i = 0; i < coords.count; i++)
    if (Math.abs(coords.getZ(i) - front) < 1e-5)
      innerRadius = Math.min(innerRadius, Math.hypot(coords.getX(i), coords.getY(i)))
  game.shoot()
  const shell = game.shells[0]
  assert.ok(shell.mesh.position.distanceTo(opening) < 1e-5)
  assert.ok(shell.way.dot(bore) > .99999)
  // within a tenth of a millimetre, as Draco keeps the ring's points to a 65,536th of the gun's size
  assert.ok(Math.abs(shell.mesh.scale.x * .078 - innerRadius) < 1e-4)
  const { round } = game.crew.loader
  game.crew.update(reload.align, 0, true)
  assert.ok(round.visible)
  const loadingTip = round.localToWorld(new THREE.Vector3(0, .193, 0))
  assert.ok(loadingTip.distanceTo(game.barrel.localToWorld(new THREE.Vector3(0, 0, .47))) < 1e-5)
  game.input.keyboard.pressed.ArrowDown = true
  game.crew.update(reload.total - reload.align, 0, true)
  play(game, .7)
  assert.equal(round.visible, false, 'the loaded round has disappeared inside the gun')
  assert.ok(game.muzzle.getWorldPosition(new THREE.Vector3()).y < initialMuzzle.y)
})

test('releasing fire early lets the loader finish and fires the queued shot', async t => {
  const game = await level(t)
  game.input.keyboard.pressed.Space = true
  play(game, .2)
  game.input.keyboard.pressed.Space = false
  play(game, .05)
  assert.equal(game.queuedShot, true)
  assert.equal(game.shells.length, 0)
  play(game, reload.total)
  assert.equal(game.queuedShot, false)
  assert.equal(game.shells.length, 1)
})

test('the hits short of a breach leave the real fort motionless while all surviving machine guns keep firing', async t => {
  const game = await level(t)
  const crewHealth = () => game.crew.members.reduce((total, member) => total + member.health.current, 0)
  const health = crewHealth()
  const foundation = Math.min(...game.stones.map(stone => stone.position.y))
  const part = game.stones.find(stone => stone.position.y === foundation && Math.abs(stone.position.x) < .3)
  const point = part.position.clone().add(new THREE.Vector3(0, 0, .2))
  for (let shot = 0; shot < breachHits - 1; shot++) {
    game.explode(point)
    play(game, 2)
    assert.ok(game.stones.every(stone => stone.position.distanceTo(stone.userData.home) < .5))
    assert.equal(game.fortPhysics.fixed.size, game.stones.length)
  }
  assert.ok(crewHealth() < health, 'the garrison keeps hitting the crew during the opening shots')
  assert.equal(game.garrison.surrendered, false)
  game.explode(point)
  play(game, 1)
  assert.ok(game.fortPhysics.fixed.size < game.stones.length)
  assert.ok(game.fortPhysics.fixed.size > game.stones.length / 2, 'one breach must leave most of the fort firm')
  game.scene.updateMatrixWorld(true)
  for (const stone of game.stones) {
    if (stone.userData.body.isStaticOrKinematicObject()) {
      assert.equal(stone.matrixAutoUpdate, false)
      continue
    }
    assert.equal(stone.matrixAutoUpdate, true, 'released masonry resumes automatic transforms')
    assert.equal(stone.matrixWorldAutoUpdate, true)
    assert.ok(new THREE.Vector3().setFromMatrixPosition(stone.matrixWorld).distanceTo(stone.position) < 1e-6,
      'visible rubble follows the physics position after the fixed wall breaks')
  }
})

test('the surviving crew member can fire and losing the last one ends the battle', async t => {
  const game = await level(t)
  game.crew.update(reload.total, 0, true)
  for (const post of game.posts.slice(1)) post.gunner.wait = Infinity
  t.mock.method(game.posts[0].gunner, 'update', () => ({ hit: true }))
  const [first, second] = game.crew.members
  t.mock.method(game.crew, 'pickTarget', () => game.crew.members.find(member => member.health.alive))
  const fullHealth = game.player.health.maximum
  game.update(1 / 60, 0)
  const damage = fullHealth - game.player.health.current
  assert.ok(damage > 0 && first.health.alive)
  assert.equal(game.player.health.current, first.health.current + second.health.current)
  for (let left = first.health.current; left > 0; left -= damage) game.fireBack(0)
  const fallen = game.crew.members.find(member => !member.health.alive)
  assert.equal(fallen.mesh.parent, game.scene)
  assert.equal(game.player.health.current, second.health.current)
  assert.equal(game.session.state, 'running')
  game.shoot()
  assert.equal(game.shells.length, 1)
  for (let left = second.health.current; left > damage; left -= damage) game.fireBack(0)
  game.update(1 / 60, 1 / 60)
  assert.equal(game.player.health.current, 0)
  assert.equal(game.session.state, 'running', 'the last of the crew is still falling')
  play(game, game.crew.deathClip.duration + .2)
  assert.equal(game.session.state, 'finished')
  assert.match(game.ui.outro, /gun crew has been killed/)
  const shells = game.shells.length
  game.shoot()
  assert.equal(game.shells.length, shells)
})

test('only enemy bursts draw tracers and a fallen flank fighter costs the crew no health', async t => {
  const game = await level(t)
  t.mock.method(game, 'alliedFire', () => {})
  const fighter = game.infantry.fighters[0]
  fighter.gun.wait = 0
  const bursts = t.mock.method(game.tracers, 'burst')
  game.update(.08, 0)
  assert.equal(fighter.gun.shots, 1)
  assert.equal(bursts.mock.callCount(), 0)
  assert.equal(game.shells.length, 0)
  const health = game.player.health.current
  const post = game.posts[0]
  t.mock.method(post.gunner, 'update', () => ({ hit: false }))
  t.mock.method(game.infantry, 'pickTarget', () => fighter)
  game.fireBack(0)
  assert.equal(bursts.mock.callCount(), 1)
  assert.equal(bursts.mock.calls[0].arguments[0], post.position)
  assert.equal(fighter.alive, false)
  assert.equal(game.player.health.current, health)
  assert.equal(game.player.health.current, health)
  fighter.gun.wait = 0
  fighter.update(1)
  assert.equal(fighter.gun.shots, 1)
})

test('the flank reaches only gunners at their slits until the masonry in front of the others is gone', async t => {
  const game = await level(t)
  t.mock.method(Math, 'random', () => 0)
  const from = game.infantry.fighters[0].gun.muzzle.getWorldPosition(new THREE.Vector3())
  const fire = () => game.alliedFire(game.defenders.members.filter(member => member.fighter.alive).map(post => ({ from, post })))
  fire()
  const fallen = game.defenders.members.filter(member => !member.fighter.alive)
  assert.ok(fallen.length > 0)
  assert.ok(fallen.every(member => member.slit), 'whole walls hide the defenders behind them')
  game.stones = []
  fire()
  assert.ok(game.defenders.members.every(member => !member.fighter.alive))
})

test('the gunner wears a look of the catalog, not the bare texture of his model file', async t => {
  const game = await level(t)
  const { look } = stations[0]
  const [slot] = Object.keys(look.outfit)
  const mapsOf = figure => {
    const maps = []
    figure.traverse(part => {
      if (part.isMesh) maps.push(...[part.material].flat().filter(material => material.name === slot).map(material => material.map))
    })
    return maps
  }
  const own = mapsOf(loadedModel(look.model))
  const worn = mapsOf(game.crew.members[0].figure)
  assert.ok(own.length && worn.length)
  assert.ok(worn.every(map => !own.includes(map)), 'his clothes are the catalog look\'s picture')
})

test('the gunner always falls first, so the loader keeps the gun firing until the last of the crew', async t => {
  const game = await level(t)
  const { crew } = game
  const [gunner, loader] = crew.members
  assert.equal(crew.pickTarget(), gunner)
  crew.hit(gunner, gunner.health.current, game.scene)
  assert.equal(crew.pickTarget(), loader)
  crew.update(reload.total, 0, true)
  assert.equal(crew.ready, true)
})

test('the canyon frames the barracks on a raised terrace on the gun bank', async t => {
  const game = await level(t)
  play(game, .1)
  game.scene.updateMatrixWorld(true)
  assert.ok(game.scene.fog)
  const origin = new THREE.Vector3(0, 3, -13)
  for (const side of [-1, 1]) {
    const ray = new THREE.Raycaster(origin, new THREE.Vector3(side, 0, 0), 1, 40)
    assert.ok(ray.intersectObjects(game.scene.children, true).length > 0, 'the inward cliff face must be visible from the valley')
  }
  const terrain = game.physics.rigidBodies.filter(mesh => mesh.userData.body.isStaticOrKinematicObject() && !game.stones.includes(mesh))
  const height = z => new THREE.Raycaster(new THREE.Vector3(0, 4, z), new THREE.Vector3(0, -1, 0))
    .intersectObjects(terrain, false)[0].point.y
  assert.equal(height(0), 0)
  assert.ok(height(-7) > height(0) && height(-7) < height(-13))
  assert.ok(Math.abs(height(-13) - height(-16.5)) < .001)
  assert.ok(height(-22) < height(-16.5))
  const barrel = game.barrels[0]
  const groundAtBarrel = new THREE.Raycaster(new THREE.Vector3(barrel.position.x, 4, barrel.position.z), new THREE.Vector3(0, -1, 0))
    .intersectObjects(terrain, false)[0].point.y
  assert.ok(Math.abs(new THREE.Box3().setFromObject(barrel).min.y - groundAtBarrel) < .015)
  assert.ok(game.scenery.props.every(({ mesh }) => !mesh.userData.body.isStaticOrKinematicObject()))
  const start = barrel.position.clone()
  game.explode(start.clone().add(new THREE.Vector3(.35, .2, 0)))
  play(game, .3)
  assert.ok(barrel.position.distanceTo(start) > .05, 'a blast moves the visible barrel')
  const log = game.scenery.instances.find(({ batch }) => batch.geometry.type === 'CylinderGeometry')
  const before = log.mesh.position.clone()
  game.explode(before.clone().add(new THREE.Vector3(0, .1, -.25)))
  play(game, .2)
  const drawn = new THREE.Matrix4()
  log.batch.getMatrixAt(log.index, drawn)
  assert.ok(log.mesh.position.distanceTo(before) > .05)
  assert.ok(new THREE.Vector3().setFromMatrixPosition(drawn).distanceTo(log.mesh.position) < 1e-5)
  const stones = game.scene.children.flatMap(child => [child, ...child.children]).find(mesh => mesh.isInstancedMesh)
  let disposals = 0
  stones.addEventListener('dispose', () => {
    disposals++
  })
  game.session.dispose()
  assert.equal(disposals, 1, 'the session must release the instance buffer as well as its geometry and material')
  game.session.dispose()
  assert.equal(disposals, 1)
})

test('a crew hit at once falls slowly and comes to lie on the ground, not under it', async t => {
  const game = await level(t)
  const { crew } = game
  for (const member of crew.members) crew.hit(member, member.health.current, game.scene)
  crew.update(1 / 30, 0)
  assert.ok(crew.members.every(member => member.fallMixer), 'they are still falling')
  for (let time = 0; time < crew.deathClip.duration + .1; time += 1 / 30) crew.update(1 / 30, 0)
  for (const member of crew.members) {
    assert.equal(member.fallMixer, null)
    member.mesh.updateMatrixWorld(true)
    member.figure.traverse(part => part.skeleton?.update())
    const lowest = new THREE.Box3().setFromObject(member.figure, true).min.y
    assert.ok(Math.abs(lowest) < .02, `lowest point ${lowest}`)
  }
})

test('on a touch screen the fire button, held and let go, fires the gun', async t => {
  const game = await level(t)
  const button = document.querySelector('.game-btn')
  button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1 }))
  play(game, .5)
  button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 1 }))
  play(game, reload.total)
  assert.equal(game.shells.length, 1)
})
