import { test } from 'node:test'
import assert from 'node:assert/strict'
import Grenadier from '/core/gameplay/controllers/Grenadier.js'
import { readFile } from 'node:fs/promises'
import { register } from 'node:module'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import Assault from '/core/gameplay/controllers/Assault.js'
import { mg34, rifle } from '/core3d/actor/weaponModels.js'
import GameClock from '/core/runtime/GameClock.js'
import { createPageElements } from '../../helpers/dom.js'
import { motionFilesFromDisk } from '../../helpers/motions.js'

register('../../setup/ammo-node.js', import.meta.url)

test('the Kraljevo scene fields ten insurgents behind their parapet against thirty German defenders in five lines', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture()
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  // what the fighters wear is read as it is, like their bodies; vehicles and the rest are boxes
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    if (!url.includes('/character/')) return { scene: new THREE.Mesh(new THREE.BoxGeometry(2, 2, 4)), animations: [] }
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  t.mock.method(OBJLoader.prototype, 'loadAsync', async() => new THREE.Mesh(new THREE.BoxGeometry(2, 2, 4)))
  t.mock.method(MTLLoader.prototype, 'loadAsync', async() => new MTLLoader().parse('', ''))
  const { default: Kraljevo } = await import('/scenes/kraljevo/Main.js')
  const { posts, kraljevo } = await import('/scenes/kraljevo/kraljevo.js')
  const cleanups = [], objects = [], entries = []
  const scene = {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), controllers: [],
    session: { scope: { add: cleanup => cleanups.push(cleanup) }, clock: new GameClock(), active: true,
      gameplay: { after: (seconds, action) => entries.push({ seconds, action }) } },
    add: (...items) => objects.push(...items), addToWorld: (...items) => objects.push(...items), addMesh(mesh) {
      this.scene.add(mesh)
    },
    ui: { scoreUI: (label, value) => `${label} ${value}` },
    arm: Kraljevo.prototype.arm, burst: Kraljevo.prototype.burst, loadThrow: Kraljevo.prototype.loadThrow,
    addFighter: Kraljevo.prototype.addFighter, showValley: Kraljevo.prototype.showValley,
    sendPanzers: Kraljevo.prototype.sendPanzers, prepare: Kraljevo.prototype.prepare,
    raiseFighters: Kraljevo.prototype.raiseFighters,
  }
  t.after(() => {
    for (const object of objects) object.end?.()
    for (const cleanup of cleanups) cleanup()
  })
  await Kraljevo.prototype.init.call(scene)
  assert.ok(scene.camera.position.z < kraljevo.start.z, 'the choice screen looks from behind the starting line')
  assert.ok(scene.camera.position.y > 2, 'the preview is above the ground before a tank is chosen')
  assert.ok(scene.camera.getWorldDirection(new THREE.Vector3()).z > 0, 'it looks towards the defenders')
  assert.deepEqual([scene.comrades.length, scene.enemies.length], [10, 30], 'every fighter stands while the player chooses')
  await scene.prepare('renault')
  assert.equal(scene.player.maxSpeed, 20, 'the player drives the Renault he chose')
  assert.equal(scene.germanTargets.length, 12, 'the Germans fire at both tanks as well as at the insurgents')
  assert.ok(scene.ally, 'and the Hotchkiss goes in beside it')
  const hud = Kraljevo.prototype.sceneUI.call(scene)
  assert.match(hud, /Comrades: 10/)
  assert.match(hud, /<progress[^>]*value="100"/, 'the tank whole, its armor bar full')
  assert.equal(scene.guns.length, 2, 'two German guns fire at it')
  const crews = objects.filter(object => object.crew)
  assert.deepEqual(crews.map(({ crew }) => crew.members.length), [1, 1], 'one German serves each gun (owner)')
  scene.guns[0].setState('dead')
  crews[0].update(.1)
  assert.equal(crews[0].crew.members[0].health.alive, false, 'and falls with his gun')
  assert.ok(crews[1].crew.members[0].health.alive)
  assert.deepEqual(entries.map(({ seconds }) => seconds), kraljevo.panzers.entries.map(({ after }) => after), 'two German tanks follow, at their times')
  assert.equal(new Set(scene.comrades.map(({ x, z }) => `${x},${z}`)).size, 10)
  assert.equal(scene.controllers.filter(controller => controller instanceof Assault).length, 40, 'the insurgents and the Germans alike')
  const viewOf = body => objects.find(object => object.body === body && object.mesh)
  const [, , , rifleman, furCap] = scene.comrades
  assert.ok(viewOf(rifleman).mesh.getObjectByName('Partisan').material.some(material => material.name === 'cockade'))
  assert.ok(viewOf(furCap).mesh.getObjectByName('Šubara'))
  assert.deepEqual(scene.comrades.map(body => viewOf(body).anim.weapon.file),
    [rifle, rifle, rifle, rifle, mg34, rifle, rifle, rifle, rifle, mg34]
      .map(({ file }) => file))
  assert.ok(scene.comrades.every(body => viewOf(body).actions.attack && viewOf(body).actions.crouchAttack),
    'every comrade has both attack animations for the weapon he holds')

  assert.equal(scene.enemies.length, 30)
  const grenadiers = () => scene.controllers.filter(controller => controller instanceof Grenadier)
  assert.equal(grenadiers().length, 0, 'none throws before his throw has loaded')
  await scene.throwLoad
  assert.equal(grenadiers().length, 10, 'ten throw grenades once it has')
  assert.ok(grenadiers().every(({ hand }) => hand.thrower.actions.throw > 0), 'each knows how long his throw lasts')
  assert.equal(furCap.reach, furCap.gun.reach)
  const [first] = scene.comrades
  const from = { x: -8, y: 1.2, z: 60.5 }, way = { x: first.x - from.x, y: .8 - from.y, z: first.z - from.z }
  assert.ok(first.obstacleAt(from, way, 500) < Math.hypot(way.x, way.y, way.z) - 1,
    'a German shot at a man crouched behind the insurgents parapet stops at it')
  assert.equal(posts.filter(({ arm }) => arm === 'machineGun').length, 2)
  const [firstBarricade, secondBarricade] = kraljevo.barricades.slice(1)
  const { square, street } = kraljevo
  const ranges = [[kraljevo.trench.z, street.from, 15], [firstBarricade, secondBarricade, 5],
    [secondBarricade, square.z - square.radius, 5], [square.z - square.radius, square.z, 5]]
  for (const [from, to, count] of ranges) {
    const line = scene.enemies.filter(({ z }) => z >= from && z < to)
    assert.equal(line.length, count)
    assert.ok(line.some(({ x }) => x < 0) && line.some(({ x }) => x > 0))
  }
  const fighters = scene.controllers.filter(controller => controller instanceof Assault)
  for (const [i, { x, z }] of posts.entries()) {
    const enemy = scene.enemies[i]
    assert.deepEqual([enemy.x, enemy.z], [x, z])
    assert.deepEqual(enemy.blowDamage, [enemy.gun.damage, enemy.gun.damage], 'each hits as hard as his gun')
    assert.equal(enemy.reach, enemy.gun.reach, 'each reaches as far as his gun')
    const { enemies } = fighters.find(({ body }) => body === enemy)
    assert.ok(enemies.includes(rifleman) && enemies.includes(furCap), 'each fires on the insurgents')
  }
})

test('the tank on the square takes Kraljevo only with a living comrade there too', async() => {
  createPageElements()
  const { kraljevo, townTaken } = await import('/scenes/kraljevo/kraljevo.js')
  const onSquare = { x: 0, z: kraljevo.square.z }, behind = { x: 0, z: kraljevo.square.z - kraljevo.square.radius - 50 }
  assert.equal(townTaken(onSquare, [{ ...behind, alive: true }]), false, 'his comrades far behind')
  assert.equal(townTaken(onSquare, [{ ...onSquare, alive: false }]), false, 'only a fallen comrade by it')
  assert.equal(townTaken(onSquare, [{ ...behind, alive: true }, { ...onSquare, alive: true }]), true)
  assert.equal(townTaken(behind, [{ ...onSquare, alive: true }]), false, 'the comrades there without the tank')
})

test('each German gun and tank fights the nearer insurgent tank, and the Renault the nearest German machine in sight', async() => {
  createPageElements()
  const { default: Kraljevo } = await import('/scenes/kraljevo/Main.js')
  const at = (x, z, alive = true) => ({ x, z, alive })
  const scene = {
    armored: at(0, 0), ally: at(-3, 50),
    guns: [at(8, 76), at(-8, 76, false)], panzers: [at(2, 10)], enemies: [at(-3, 60), at(0, 200)],
  }
  Kraljevo.prototype.chooseTargets.call(scene)
  assert.equal(scene.guns[0].target, scene.ally, 'the gun by the trench at the Renault before it')
  assert.equal(scene.panzers[0].target, scene.armored, 'the German tank at the tank beside it')
  assert.equal(scene.ally.target, scene.guns[0], 'the Renault at the gun, not at the wrecked one nor the men')
  scene.guns[0].alive = false
  scene.panzers[0] = at(0, 200)
  Kraljevo.prototype.chooseTargets.call(scene)
  assert.equal(scene.ally.target, scene.enemies[0], 'with no machine in sight, at the nearest German')
  scene.ally.alive = false
  Kraljevo.prototype.chooseTargets.call(scene)
  assert.equal(scene.panzers[0].target, scene.armored, 'its wreck draws no fire')
})

test('the fighters kept out of view on a phone have their shaders compiled before the first draw', async() => {
  createPageElements()
  const { default: Kraljevo } = await import('/scenes/kraljevo/Main.js')
  const scene = new THREE.Scene(), group = new THREE.Group()
  let compiled
  await Kraljevo.prototype.imagesLoaded.call({
    fighterViews: [{ group }], scene, children: [], addMesh: mesh => scene.add(mesh),
    webglRenderer: { compileAsync: async() => {
      compiled = [...scene.children]
    } },
  })
  assert.deepEqual(compiled, [group])
})
