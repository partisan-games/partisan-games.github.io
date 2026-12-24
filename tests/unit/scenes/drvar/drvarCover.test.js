import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { ImageBitmapLoader, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Firearm, { firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import { createStoneWall } from '/core3d/geometry/stoneWall.js'
import { requestModels } from '/core3d/assets/models.js'
import { bodyBox } from '/core3d/helpers.js'
import { models as coverSoldierModels } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { rifle } from '/core3d/actor/weaponModels.js'
import { yardCrouch } from '/scenes/drvar/yardCover.js'
import WalkKeys from '/core/gameplay/controllers/WalkKeys.js'
import CoverFighter from '/core/gameplay/controllers/CoverFighter.js'
import { createPageElements } from '../../helpers/dom.js'
import { motionFilesFromDisk } from '../../helpers/motions.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { danica, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'

/** What Drvar loads for its yard's men before the start. */
const yardModels = defenders => [...modelsOf(defenders.map(({ figure }) => figure)), ...wornModels([danica])]

const arrayOf = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)

/** The models the yard loads, read from disk, their pictures blank. */
function modelsFromDisk(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(ImageBitmapLoader.prototype, 'load', (url, onLoad) => queueMicrotask(() => onLoad({ width: 1, height: 1 })))
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => new FBXLoader().parse(arrayOf(await readFile(decodeURI(url.slice(1)))), ''))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => new GLTFLoader().parseAsync(arrayOf(await readFile(decodeURI(url.slice(1)))), ''))
}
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
    // a held crouch keeps him down, a free one gets him up
    held = manual
    walk.update(.25)
    player.followPosture(.25)
    trigger.update(.25)
    assert.equal(rifle.reloading, true)
    assert.equal(player.crouched, manual)
    assert.equal(seen(), !manual)
  }
})

test('all ten comrades keep their boots grounded and their crouching poses inside the churchyard', async t => {
  createPageElements()
  modelsFromDisk(t)
  motionFilesFromDisk(t)
  const { default: DrvarScene, yardDefenders } = await import('/scenes/drvar/Main.js')
  await requestModels([...coverSoldierModels, ...yardModels(yardDefenders)])
  assert.equal(yardDefenders.length, 10)
  const positions = []
  for (const defender of yardDefenders) {
    const { figure, post } = defender
    const scene = Object.assign(Object.create(DrvarScene.prototype), {
      targets: [], enemies: [], outfits: new Map(), fallers: [], onFoot: null, world: { controllers: [] }, add(body, view) {
        this.view = view
      },
    })
    const body = scene.placeComrade(post, defender)
    assert.ok(positions.every(({ x, z }) => Math.hypot(body.x - x, body.z - z) > 2), 'each post leaves room for the others')
    positions.push(body)
    const { view } = scene
    // as the game draws him: after a frame, which fits the gun in his hands to his pose, and with his bones in place
    view.update(0)
    assert.equal(view.clip, 'crouch')
    const skin = bodyBox(view.mesh)
    // crouched under the 1.1 m wall, but the machine gunner, who aims over it as he fires (owner, 2026-12-02), and is
    // a little taller than the others (owner, 2026-12-03)
    assert.ok(Math.abs(skin.min.y) < .05 && skin.max.y < 1.2, `${figure.model.file}: ${skin.min.y} to ${skin.max.y}`)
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

test('the Germans on foot and the clips of the yard\'s men falling load after the start, and the paratroopers wait for them', async t => {
  createPageElements()
  modelsFromDisk(t)
  motionFilesFromDisk(t)
  const { default: DrvarScene, yardDefenders, clipsOnFoot } = await import('/scenes/drvar/Main.js')
  const startModels = yardModels(yardDefenders)
  const files = startModels.map(({ file }) => file)
  assert.ok(coverSoldierModels.every(({ file }) => file === rifle.file || !files.includes(file)), 'no German on foot before the start')
  assert.ok(yardDefenders.every(({ figure }) => clipsOnFoot.every(state => !(state in figure.model.animDict))), 'no clip of falling before it')
  await requestModels(startModels)

  const jumper = { grounded: true, dead: false }
  const scene = Object.assign(Object.create(DrvarScene.prototype), {
    session: { active: true }, targets: [], enemies: [jumper], outfits: new Map(), fallers: [], onFoot: null, world: { controllers: [] },
    add(body, view) {
      this.view = view
    },
  })
  const comrade = scene.placeComrade(yardDefenders[1].post, yardDefenders[1])
  assert.equal(scene.view.anim.actions.dead, undefined)
  scene.landJumpers()
  assert.deepEqual(scene.enemies, [jumper], 'a paratrooper on the ground waits for his figure on foot')
  await scene.onFootLoad
  assert.ok(comrade.actions.hit > 0)
  assert.ok(scene.view.anim.actions.hit && scene.view.anim.actions.dead)
})
