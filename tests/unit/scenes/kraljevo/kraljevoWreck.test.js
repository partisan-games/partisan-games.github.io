import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../../helpers/dom.js'

register('../../setup/ammo-node.js', import.meta.url)
let PhysicsWorld
before(async() => {
  createPageElements()
  PhysicsWorld = (await import('/core3d/physics/PhysicsWorld.js')).default
  await (await import('/core3d/physics/index.js')).ammoReady
})

function loadTankAssetsFromDisk(t) {
  // Tank.js also loads the Hotchkiss, whose paint maps come through TextureLoader rather than GLTFLoader.
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture({ width: 32, height: 64 })
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 32, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
}

test('the Renault FT shoves a burnt-out lorry of Kraljevo aside, slowly', async t => {
  loadTankAssetsFromDisk(t)
  const { default: Tank, models } = await import('/core3d/physics/Tank.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { wreckMass } = await import('/scenes/kraljevo/kraljevo.js')
  await requestModels(models)
  const world = new PhysicsWorld()
  const ground = new THREE.Mesh(new THREE.BoxGeometry(400, 1, 400))
  ground.position.y = -.5
  world.add(ground, 0)
  // two tanks side by side, far apart; a lorry lies across the way of the first only
  const tank = new Tank({ world, pos: { x: 0, y: 1, z: 0 } })
  const free = new Tank({ world, pos: { x: 60, y: 1, z: 0 } })
  t.after(() => {
    tank.end()
    free.end()
    world.dispose()
  })
  const drive = frames => {
    for (let i = 0; i < frames; i++) {
      for (const each of [tank, free]) {
        each.forward()
        each.updatePhysics()
      }
      world.update(1 / 60)
    }
  }
  drive(30)
  const heading = tank.mesh.position.clone().setY(0).normalize()
  // a lorry the size of the wreck, across the way, a few metres ahead
  const lorry = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 2.2))
  lorry.position.copy(tank.mesh.position).addScaledVector(heading, 5).setY(1.1)
  lorry.lookAt(lorry.position.clone().add(heading))
  world.add(lorry, wreckMass)
  const start = lorry.position.clone(), from = [tank, free].map(each => each.mesh.position.clone())
  drive(360)
  const pushed = lorry.position.distanceTo(start)
  const [pushing, alone] = [tank, free].map((each, i) => each.mesh.position.distanceTo(from[i]))
  assert.ok(pushed > 1, `the lorry moved ${pushed.toFixed(2)} m`)
  assert.ok(pushing < alone * .8, `slowly: ${pushing.toFixed(1)} m against ${alone.toFixed(1)} m on a free way`)
})

test('both player tanks of Kraljevo scatter sandbags and street barricades even when pinned in place', async t => {
  loadTankAssetsFromDisk(t)
  const { default: Tank, tanks } = await import('/core3d/physics/Tank.js')
  const { default: SandbagWall, models: walls } = await import('/core3d/actor/buildings/SandbagWall.js')
  const { default: Sandbags } = await import('/core3d/actor/buildings/Sandbags.js')
  const { default: Barricade } = await import('/core3d/actor/buildings/Barricade.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Assault, Squad } = await import('/core/gameplay/controllers/Assault.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { watchSandbagContacts } = await import('/scenes/kraljevo/kraljevo.js')
  await requestModels([...Object.values(tanks).map(({ model }) => model), ...walls])
  for (const kind of Object.keys(tanks)) {
    const scene = new THREE.Scene()
    const world = new PhysicsWorld({ scene })
    const tank = new Tank({ kind, world, pos: { x: 0, y: 1, z: 0 } })
    t.after(() => {
      tank.end()
      world.dispose()
    })
    const ground = new THREE.Mesh(new THREE.BoxGeometry(100, 1, 100))
    ground.position.y = -.5
    world.add(ground, 0)
    const bags = new Map(), cover = []
    const squad = new Squad({ lines: [], spots: [] })
    const stopWatching = watchSandbagContacts(world, tank.body, bags, cover, at => squad.removeSpot(at))
    t.after(stopWatching)
    const wall = new SandbagWall().mesh, barricade = new Barricade(new Sandbags().mesh).mesh
    const wallHeights = [wall, barricade].map(bag => bag.children[0].scale.y)
    for (const [bag, z, mass] of [[wall, 5, SandbagWall.mass], [barricade, 11, 110]]) {
      bag.position.z = z
      world.add(bag, mass)
      bags.set(world.contacts.pointerOf(bag.userData.body), bag)
      cover.push(bag)
      squad.addSpot({ at: bag.position, radius: .6 })
    }
    const rifleman = new Character()
    const attacker = new Assault(rifleman, { squad, enemies: [] })
    const [wallSpot] = squad.spots
    attacker.take(wallSpot, { x: 0, z: 30 })
    assert.equal(squad.cover.holder(wallSpot), attacker)
    // The ends of the trench wall are pinned, with enough room for the tank in the middle.
    for (const x of [-1.9, 1.9]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.3, .5))
      post.position.set(x, .65, 5.82)
      world.add(post, 0)
    }
    const firstPose = new Map(), matrix = new THREE.Matrix4()
    for (let i = 0; i < 390; i++) {
      tank.forward()
      tank.updatePhysics()
      world.update(1 / 60)
      for (const bag of [wall, barricade]) {
        const pieces = bag.getObjectByName('Scattered sandbags')
        if (!pieces || firstPose.has(bag)) continue
        pieces.getMatrixAt(0, matrix)
        firstPose.set(bag, new THREE.Vector3().setFromMatrixPosition(matrix))
      }
    }
    assert.ok(tank.mesh.position.z > 13, `${kind} cleared the barricade: ${tank.mesh.position.z}`)
    assert.equal(bags.size, 0)
    assert.deepEqual(cover, [])
    assert.deepEqual(squad.spots, [])
    assert.equal(squad.cover.holder(wallSpot), undefined)
    assert.equal(attacker.spot, null)
    assert.deepEqual(attacker.place, { x: rifleman.x, z: rifleman.z })
    for (const [index, bag] of [wall, barricade].entries()) {
      assert.ok(!world.rigidBodies.includes(bag))
      assert.equal(bag.parent, scene)
      assert.ok(bag.children[0].scale.y < wallHeights[index] * .2)
      const pieces = bag.getObjectByName('Scattered sandbags')
      assert.equal(pieces.count, 4)
      pieces.getMatrixAt(0, matrix)
      const landed = new THREE.Vector3().setFromMatrixPosition(matrix)
      assert.ok(Math.abs(landed.x) > Math.abs(firstPose.get(bag).x))
      assert.ok(landed.z > firstPose.get(bag).z)
      assert.ok(Math.abs(landed.y - .12) < .001)
    }
  }
})

test('a gentle impact pushes the sandbag wall, while a harder impact scatters it in the direction of travel', async t => {
  const { Ammo } = await import('/core3d/physics/index.js')
  const { watchSandbagContacts } = await import('/scenes/kraljevo/kraljevo.js')
  for (const speed of [.27, -3.1]) {
    const scene = new THREE.Scene()
    const world = new PhysicsWorld({ scene })
    const makeBox = (width, height, depth, y, z, mass) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth))
      mesh.position.set(0, y, z)
      world.add(mesh, mass)
      mesh.userData.body.setFriction(0)
      return mesh
    }
    makeBox(30, 1, 30, -.5, 0, 0)
    const tank = makeBox(2, 1, 2, .5, -1.65 * Math.sign(speed), 800)
    const wall = makeBox(4, 1.1, 1.1, .55, 0, 160)
    wall.add(new THREE.Group())
    const cover = [wall]
    const bags = new Map([[world.contacts.pointerOf(wall.userData.body), wall]])
    const stop = watchSandbagContacts(world, tank.userData.body, bags, cover, () => {})
    t.after(() => {
      stop()
      world.dispose()
    })
    for (let i = 0; i < 12; i++) world.update(1 / 60)
    tank.userData.body.setLinearVelocity(world.own(new Ammo.btVector3(0, 0, speed)))
    for (let i = 0; i < 60; i++) world.update(1 / 60)
    const scattered = wall.getObjectByName('Scattered sandbags')
    if (speed > 0) {
      assert.ok(wall.position.z > .1, `wall moved ${wall.position.z} m`)
      assert.equal(scattered, undefined)
      assert.deepEqual(cover, [wall])
    } else {
      assert.deepEqual(cover, [])
      const matrix = new THREE.Matrix4()
      scattered.getMatrixAt(0, matrix)
      assert.ok(new THREE.Vector3().setFromMatrixPosition(matrix).z < -.25)
    }
  }
})
