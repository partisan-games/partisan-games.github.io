import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { Box3, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import Body from '/core/gameplay/bodies/Body.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Firearm, { firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import { createStoneWall } from '/core3d/geometry/stoneWall.js'
import { requestModels } from '/core3d/assets/models.js'
import { models as coverSoldierModels } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import * as rifleman from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import * as partisan from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import * as gunner from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { yardCrouch, YardDefender } from '/scenes/drvar/yardCover.js'
import WalkKeys from '/core/gameplay/controllers/WalkKeys.js'
import CoverFighter from '/core/gameplay/controllers/CoverFighter.js'
import { createPageElements } from './helpers/dom.js'

test('crouching keeps feet on the ground, slows movement, and uses a real stone wall as cover', () => {
  const player = new Character({ x: -.55, strikeHeight: .82, crouch: yardCrouch })
  let held = false
  const input = { get crouch() {
    return held
  }, run: true, up: true }
  const walk = new WalkKeys(player, input)
  const wall = createStoneWall({ length: 6, height: 1.1, thickness: .6 })
  wall.rotation.y = Math.PI / 2
  wall.updateMatrixWorld(true)
  const attacker = new FrontSoldier({ x: 5, y: .9 })
  const origin = new Vector3(attacker.x, 1.5, 0)
  const seen = () => {
    const direction = new Vector3().copy(player.eye).sub(origin)
    const ray = new Raycaster(origin, direction.clone().normalize(), 0, direction.length())
    return ray.intersectObject(wall).length === 0
  }
  assert.equal(seen(), true)
  held = true
  walk.update(.25)
  held = false
  walk.update(.25)
  player.followPosture(.25)
  assert.equal(player.crouched, true)
  assert.ok(Math.abs(player.feet) < 1e-6)
  assert.ok(player.steered.x < 1.5)
  assert.equal(seen(), false)

  // The wall interrupts a burst already aimed at the player.
  const shooter = new CoverFighter(attacker, { targets: [player], clearShot: seen, sees: seen })
  attacker.fireAt(player)
  attacker.setState('attack')
  const health = player.health.current
  shooter.update(.1)
  attacker.update(.1)
  assert.equal(attacker.state, 'idle')
  assert.equal(player.health.current, health)

  const rifle = new Firearm(firearmOf('mauserM24'))
  rifle.rounds = 0
  rifle.wait = rifle.reload
  const trigger = new TriggerKeys(player, input, rifle)
  for (const manual of [false, true, false]) {
    // a press of crouch gets him up or down
    held = player.crouched !== manual
    walk.update(.25)
    held = false
    walk.update(.25)
    player.followPosture(.25)
    trigger.update(.25)
    assert.equal(rifle.reloading, true)
    assert.equal(player.crouched, manual)
    assert.equal(seen(), !manual)
  }
})

test('a comrade pops up for the last shot, then reloads below the wall before standing again', () => {
  const enemy = new Body({ x: 20, y: 1.4, size: { length: 1, height: 1.6, width: 1 }, health: 1000 })
  const body = new Character({ strikeHeight: .82, targets: [enemy], reach: 60, actions: { attack: .1 }, crouch: yardCrouch })
  const gun = { ...firearmOf('mauserM24'), magazine: 1 }
  const defender = new YardDefender(body, { enemies: [enemy], gun, sees: () => true, random: () => .5 })
  const step = () => {
    defender.update(.025)
    body.update(.025)
  }
  assert.equal(body.crouched, true)
  for (let i = 0; i < 80; i++) step()
  assert.equal(body.shotsFired, 1)
  assert.ok(defender.reload > 0 && body.size.height < 1.05)
  for (let i = 0; i < 45; i++) step()
  assert.equal(body.shotsFired, 1)
  assert.equal(body.crouched, true)
  for (let i = 0; i < 100; i++) step()
  assert.equal(body.shotsFired, 2)
})

test('all seven comrades keep their boots grounded and their crouching poses inside the churchyard', async t => {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { default: DrvarScene, yardDefenders } = await import('/scenes/drvar/Main.js')
  const { danica, milka } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  await requestModels([...coverSoldierModels, ...rifleman.models, ...partisan.models, ...gunner.models, ...milka.models, ...danica.models])
  assert.equal(yardDefenders.length, 7)
  const positions = []
  for (const defender of yardDefenders) {
    const { figure, post } = defender
    const scene = Object.assign(Object.create(DrvarScene.prototype), {
      targets: [], enemies: [], outfits: new Map(), world: { controllers: [] }, add(body, view) {
        this.view = view
      },
    })
    const body = scene.placeComrade(post, defender)
    assert.ok(positions.every(({ x, z }) => Math.hypot(body.x - x, body.z - z) > 2), 'each post leaves room for the others')
    positions.push(body)
    const { view } = scene
    // as the game draws him: after a frame, which fits the gun in his hands to his pose, and with his bones in place
    view.update(0)
    view.mesh.updateMatrixWorld(true)
    assert.equal(view.clip, 'crouch')
    const skin = new Box3()
    view.mesh.traverse(part => {
      if (part.isSkinnedMesh) skin.expandByObject(part, true)
    })
    // crouched under the 1.1 m wall, but the machine gunner, who aims over it as he fires (owner, 2026-12-02), and is
    // a little taller than the others (owner, 2026-12-03)
    // a woman's toes sink a little into the ground as she crouches, as her bones bend a little otherwise than a man's
    const sinks = figure.model.motionHips ? .12 : .05
    assert.ok(Math.abs(skin.min.y) < sinks && skin.max.y < 1.2, `${figure.model.file}: ${skin.min.y} to ${skin.max.y}`)
    const checkWall = () => {
      view.mesh.updateMatrixWorld(true)
      const point = new Vector3()
      view.mesh.traverse(part => {
        if (!part.isMesh) return
        const { count } = part.geometry.getAttribute('position')
        for (let vertex = 0; vertex < count; vertex++) {
          part.getVertexPosition(vertex, point).applyMatrix4(part.matrixWorld)
          if (point.y < 0 || point.y > 1.12) continue
          assert.ok(Math.abs(point.x) < 11.7 && Math.abs(point.z) < 9.7,
            `${figure.model.file} clips a wall at ${point.x}, ${point.z}`)
        }
      })
    }
    for (let frame = 0; frame < 5; frame++) {
      view.update(.16, 0)
      checkWall()
    }
    body.crouched = false
    body.followPosture(Infinity)
    view.update(.3, 0)
    checkWall()
    body.attack()
    for (let frame = 0; frame < 5; frame++) {
      view.update(.16, 0)
      checkWall()
    }
  }
})
