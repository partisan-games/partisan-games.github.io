import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../helpers/dom.js'
import turretAim, { gunSpeed, liftOf, setTurn, traverse, turretSpeed } from '/core3d/actor/derived/turretAim.js'

register('../setup/ammo-node.js', import.meta.url)
before(createPageElements)

/** A hull with a turret and a gun, its barrel pointing `muzzleZ` along z, which may lift between -16 and 20 degrees. */
function tankOf(muzzleZ) {
  const hull = new THREE.Group()
  const turret = new THREE.Object3D()
  turret.name = 'turret'
  turret.position.set(0, 1.2, 0)
  const gun = new THREE.Object3D()
  gun.name = 'gun'
  gun.position.set(-.15, .37, .55 * Math.sign(muzzleZ))
  gun.userData.elevation = [-16, 20]
  const muzzle = new THREE.Object3D()
  muzzle.name = 'muzzle'
  muzzle.position.z = muzzleZ
  gun.add(muzzle)
  turret.add(gun)
  hull.add(turret)
  hull.updateMatrixWorld(true)
  return { hull, turret, gun, muzzle, aim: turretAim(turret, gun) }
}

/** The way the barrel points in the world, from its trunnion to its muzzle. */
const barrel = ({ gun, muzzle }) => muzzle.getWorldPosition(new THREE.Vector3()).sub(gun.getWorldPosition(new THREE.Vector3())).normalize()

for (const muzzleZ of [.8, -.8])
  test(`the turret turns toward the point at its own speed and stops on it, its barrel facing ${muzzleZ > 0 ? '+z' : '-z'}`, () => {
    const tank = tankOf(muzzleZ)
    const point = new THREE.Vector3(30, 1.5, 30 * Math.sign(muzzleZ))
    tank.aim.aimAt(point, 1)
    assert.ok(Math.abs(Math.abs(tank.turret.rotation.y) - turretSpeed) < 1e-9, 'one second turns it no farther than its speed')
    for (let i = 0; i < 100; i++) tank.aim.aimAt(point, .1)
    tank.hull.updateMatrixWorld(true)
    const toPoint = point.clone().sub(tank.turret.getWorldPosition(new THREE.Vector3())).normalize()
    assert.ok(barrel(tank).dot(toPoint) > .999, 'the barrel points at the point')
  })

test('a game may give a gun its own speeds, the shared ones left for the rest', () => {
  const { turret, gun } = tankOf(.8)
  const aim = turretAim(turret, gun, { turn: .5, rise: .3 })
  aim.aimAt(new THREE.Vector3(30, 400, 30), 1)
  assert.ok(Math.abs(Math.abs(turret.rotation.y) - .5) < 1e-9, 'it turns at its own speed')
  assert.ok(Math.abs(liftOf(gun) - .3) < 1e-9, 'and rises at its own')
})

test('a model without a turret still gets an aim, as before', () => {
  assert.doesNotThrow(() => turretAim(undefined, undefined))
})

test('the first manual update preserves a model-authored half turn, with or without input', () => {
  for (const way of [0, 1, -1]) {
    const turret = new THREE.Object3D()
    turret.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)
    const expected = turret.quaternion.clone().premultiply(new THREE.Quaternion()
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), way * turretSpeed * .1))
    traverse(turret, undefined, way, 0, .1)
    assert.ok(turret.quaternion.angleTo(expected) < 1e-7, `first input ${way} must not reset its heading`)
  }
})

test('manual control leaves every catalogue vehicle turret in its authored orientation while idle', async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  const { vehicles } = await import('/core3d/actor/derived/ww2Vehicles.js')
  const { turretsOf, aimTurrets } = await import('/catalog/turretKeys.js')
  const changed = []
  for (const { model } of Object.values(vehicles)) {
    if (!model.file.endsWith('.glb')) continue
    const bytes = await readFile('assets/models/' + model.file)
    const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
    const turrets = turretsOf(scene)
    const before = turrets.map(([turret]) => turret.quaternion.clone().normalize())
    aimTurrets(turrets, 0, 0, .016)
    turrets.forEach(([turret], i) => {
      // Imported quaternion components may be rounded; compare unit rotations, within export precision.
      const error = turret.quaternion.clone().normalize().angleTo(before[i])
      if (error > 1e-3) changed.push(`${model.file}: ${turret.name} (${error})`)
    })
  }
  assert.deepEqual(changed, [], 'idle control must preserve every authored turret heading')
})

test('a turret its model turns half round turns to the point as any other', () => {
  const tank = tankOf(-.8)
  tank.turret.quaternion.set(0, 1, 0, 0)
  tank.hull.updateMatrixWorld(true)
  const aim = turretAim(tank.turret, tank.gun)
  const point = new THREE.Vector3(-30, 1.5, 30)
  for (let i = 0; i < 100; i++) aim.aimAt(point, .1)
  tank.hull.updateMatrixWorld(true)
  const toPoint = point.clone().sub(tank.turret.getWorldPosition(new THREE.Vector3())).normalize()
  assert.ok(barrel(tank).dot(toPoint) > .999, 'the barrel points at the point')
})

test('the turret turns the short way round, and the gun stays within its elevation', () => {
  const tank = tankOf(.8)
  tank.aim.aimAt(new THREE.Vector3(-1, 1.5, -30), 1)
  assert.ok(tank.turret.rotation.y < 0, 'a point behind and to the left (-x) is reached by turning left')
  for (let i = 0; i < 100; i++) tank.aim.aimAt(new THREE.Vector3(0, 400, 10), .5)
  assert.ok(Math.abs(liftOf(tank.gun) - THREE.MathUtils.degToRad(20)) < 1e-9, 'a point far above lifts it only to its highest')
  tank.aim.aimAt(new THREE.Vector3(0, -400, 10), 1)
  assert.ok(Math.abs(liftOf(tank.gun) - (THREE.MathUtils.degToRad(20) - gunSpeed)) < 1e-9, 'it sinks at its own speed')
  for (let i = 0; i < 100; i++) tank.aim.aimAt(new THREE.Vector3(0, -400, 10), .5)
  assert.ok(Math.abs(liftOf(tank.gun) + THREE.MathUtils.degToRad(16)) < 1e-9, 'and no lower than its lowest')
})

for (const kind of ['hotchkiss', 'renault']) test(`the ${kind} of Kraljevo faces ahead, turns its turret and gun toward a point, and its shots leave from the barrel it points`, async t => {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  // the Renault's pictures, given apart from its model
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async() => new THREE.Texture())
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: PhysicsWorld } = await import('/core3d/physics/PhysicsWorld.js')
  await (await import('/core3d/physics/index.js')).ammoReady
  const { default: Tank, tankSize, tanks } = await import('/core3d/physics/Tank.js')
  const { chaseView } = await import('/core3d/physics/Vehicle.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  await requestModels([tanks[kind].model])
  const world = new PhysicsWorld()
  const camera = new THREE.PerspectiveCamera()
  const tank = new Tank({ kind, world, camera, pos: { x: 0, y: 1, z: 0 } })
  t.after(() => {
    tank.end()
    world.dispose()
  })
  // its chase camera stands where a game can show it before the tank exists, as Kraljevo's choice screen does
  const { offset } = chaseView(tankSize(kind))
  assert.ok(camera.position.distanceTo(new THREE.Vector3(offset[0], 1 + offset[1], offset[2])) < .01,
    'the chase camera stands where its view says')
  const { mesh } = tank
  mesh.updateMatrixWorld(true)
  const gun = mesh.getObjectByName('gun')
  assert.deepEqual(gun.userData.elevation, [-16, 20], 'the 37 mm SA 18 lays from -16 to +20 degrees')
  assert.ok(tank.muzzle.z > gun.getWorldPosition(new THREE.Vector3()).z, 'its gun points ahead, along +z, the way it drives')
  const point = mesh.localToWorld(new THREE.Vector3(-40, 12, 40))
  for (let i = 0; i < 400; i++) tank.aimAt(point, .1)
  mesh.updateMatrixWorld(true)
  const from = gun.getWorldPosition(new THREE.Vector3())
  const toPoint = point.clone().sub(from).normalize()
  const way = tank.muzzle.sub(from).normalize()
  assert.ok(way.dot(toPoint) > .995, 'the muzzle stands on the line to the point')

  // the player drives on WASD and turns the turret on the arrows; the camera looks the way the gun points
  const before = tank.gunWay
  const key = (type, code) => document.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }))
  const turned = mesh.getObjectByName('turret').rotation.y
  key('keydown', 'ArrowLeft')
  assert.deepEqual({ ...tank.driving }, { ahead: false, back: false, left: false, right: false }, 'the arrows do not drive it')
  tank.update(1, 0)
  key('keyup', 'ArrowLeft')
  tank.updateMeshes()
  tank.updateView()
  assert.ok(Math.abs(mesh.getObjectByName('turret').rotation.y - turned - turretSpeed) < 1e-9, 'a second turns it as far as the turret turns')
  const left = before.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), turretSpeed)
  assert.ok(tank.gunWay.dot(left) > .999, 'the gun turns to the left')
  const seen = new THREE.Vector3(0, 0, 1).applyQuaternion(tank.view.quaternion).setY(0).normalize()
  assert.ok(seen.dot(left) > .999, 'the camera looks the way the gun points')
  key('keydown', 'KeyA')
  assert.equal(tank.driving.left, true, 'A steers it')
  key('keyup', 'KeyA')

  // a finger's drag turns the turret as far as it asks, no faster than the turret turns
  const dragged = mesh.getObjectByName('turret').rotation.y
  tank.look(-.1, .3)
  tank.update(.1, 0)
  assert.ok(Math.abs(mesh.getObjectByName('turret').rotation.y - dragged + turretSpeed * .1) < 1e-9, 'as fast as it turns')
  tank.update(1, 0)
  assert.ok(Math.abs(mesh.getObjectByName('turret').rotation.y - dragged + .1) < 1e-9, 'and no farther than asked')
})

test('a vehicle that fires turns its turret to its shooter\'s target, and stays put with none', async() => {
  const { default: aimsAtTarget } = await import('/core3d/actor/derived/aimsAtTarget.js')
  const tank = tankOf(-.8)
  const shooter = { target: null }
  const aims = aimsAtTarget(tank.hull, shooter)
  aims.update(1)
  assert.equal(tank.turret.rotation.y, 0, 'no target, no turning')
  shooter.target = { x: 30, y: 1.5, z: 0 }
  aims.update(.1)
  assert.equal(aims.laid(), false, 'not laid while it turns')
  for (let i = 0; i < 400; i++) aims.update(.1)
  assert.ok(aims.laid(), 'laid once it points at the target')
  tank.hull.updateMatrixWorld(true)
  const toTarget = new THREE.Vector3(30, 1.5, 0).sub(tank.turret.getWorldPosition(new THREE.Vector3())).normalize()
  assert.ok(barrel(tank).dot(toTarget) > .99, 'the barrel points at it')
  assert.equal(aimsAtTarget(new THREE.Group(), shooter), null, 'a model with no turret is left alone')
})

test('a casemate mount turns only within its traverse, from where it stands in the model, and still knows how far off it is', () => {
  const tank = tankOf(-.8)
  tank.turret.rotation.y = .4
  tank.turret.userData.traverse = [-10, 15]
  const point = new THREE.Vector3(-30, 1.5, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), .4)
  for (let step = 0; step < 60; step++) tank.aim.aimAt(point, .1)
  assert.ok(Math.abs(tank.turret.rotation.y - (.4 + THREE.MathUtils.degToRad(15))) < 1e-9, 'stops at the arc')
  assert.ok(Math.abs(tank.aim.offBy(point).turn) > 1, 'the point is still well off the barrel')
  setTurn(tank.turret, -5)
  assert.ok(Math.abs(tank.turret.rotation.y - (.4 - THREE.MathUtils.degToRad(10))) < 1e-9, 'the other side of the arc')
})
