import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Mesh, MeshBasicMaterial, Raycaster, Scene, Texture, TextureLoader, Vector3 } from 'three'
import World from '/core/World.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import Input from '/core/io/Input.js'
import GameSession from '/core/runtime/GameSession.js'
import { createPageElements } from './helpers/dom.js'
import seesAtEyeHeight from '/scenes/rajlovac/seesAtEyeHeight.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'

async function mission(t) {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { default: RajlovacScene } = await import('/scenes/rajlovac/Main.js')
  const { default: MolotovView } = await import('/scenes/rajlovac/MolotovView.js')
  const { default: BuildingModel } = await import('/core3d/actor/buildings/BuildingModel.js')
  await import('/core3d/Particles.js')
  const messages = [], outcomes = [], audioEvents = [], preloads = []
  const game = Object.assign(Object.create(RajlovacScene.prototype), {
    scene: new Scene(),
    world: new World(),
    session: new GameSession(),
    sceneAudio: {
      output: { preload: file => preloads.push(file) },
      emit: (file, options) => audioEvents.push({ file, options }),
    },
    ui: { screen: null, outro: null, showMessage: message => messages.push(message) },
    player: new Character({ actions: { attack: .3, throw: 1.6 } }),
    aircraft: [],
    guards: [],
    guardControllers: [],
    aircraftMeshes: [],
    aircraftInstanceMeshes: [],
    aircraftByMesh: new WeakMap(),
    aircraftViewByBody: new Map(),
    aircraftBodiesByInstance: new Map(),
    aircraftBoundsByBody: new Map(),
    raycaster: new Raycaster(),
    searchlights: [],
    molotovs: 34,
    aimedAircraftBody: null,
    exitDeadline: null,
    exitMarker: { visible: false },
    exitBeacon: { visible: false },
    alarmed: false,
    playerInput: null,
    add(...objects) {
      this.world.add(...objects)
      this.scene.add(...objects.filter(object => object.mesh).map(object => object.mesh))
    },
  })
  game.session.start()
  game.player.groundAt = () => 0
  game.player.isBlocked = () => false
  game.player.obstacleAt = () => Infinity
  const input = new Input({ useKeyboard: true, useJoystick: false, buttonDict: { special: 'throw' } })
  const endInput = input.end.bind(input)
  let inputEnded = false
  t.mock.method(input, 'end', () => {
    inputEnded = true
    endInput()
  })
  game.playerInput = input
  game.world.controllers.push(new CharacterKeys(game.player, input))
  game.add(game.player)

  for (let i = 0; i < 17; i++) {
    const body = new Building({ kind: 'aircraft', size: { length: 2, height: 2, width: 2 }, x: i === 0 ? 8 : 40 + i * 10, y: 1 })
    game.aircraft.push(body)
    if (i !== 0) continue
    const view = new BuildingModel(body, { mesh: new Mesh(new BoxGeometry(2, 2, 2), new MeshBasicMaterial()), origin: .5, random: () => 1 })
    view.mesh.traverse(part => game.aircraftByMesh.set(part, body))
    game.aircraftMeshes.push(view.mesh)
    game.aircraftViewByBody.set(body, view)
    game.add(body, view)
    game.aircraftBoundsByBody.set(body, new Box3().setFromObject(view.mesh))
  }
  await new Promise(resolve => {
    setImmediate(resolve)
  })

  game.molotovHand = new GrenadeHand(game.player, {
    kind: grenades.molotov,
    isBlocked: (from, direction, distance) => game.player.isBlocked(from, direction, distance),
    onBurst: point => game.resolveMolotov(point),
  })
  game.molotovView = new MolotovView(game.molotovHand.grenade)
  game.add(game.molotovHand, game.molotovHand.grenade, game.molotovView)
  game.victory = message => outcomes.push({ type: 'victory', message })
  game.defeat = message => outcomes.push({ type: 'defeat', message })
  game.lose = message => outcomes.push({ type: 'lose', message })

  let closed = false
  game.close = () => {
    if (closed) return
    closed = true
    game.world.end(game.player)
    game.session.dispose()
    game.scene.traverse(object => {
      object.geometry?.dispose()
      for (const material of [object.material].flat().filter(Boolean)) {
        for (const value of Object.values(material)) if (value?.isTexture) value.dispose()
        material.dispose()
      }
    })
  }
  t.after(game.close)
  return {
    game, messages, outcomes, audioEvents, preloads,
    get inputEnded() {
      return inputEnded
    },
  }
}

test('crouching hides the player behind Rajlovac sandbag cover', t => {
  const wall = new Mesh(new BoxGeometry(2.92, 1.27, .94), new MeshBasicMaterial({ visible: false }))
  wall.position.y = 1.27 / 2
  const sight = worldQueries([wall])
  const guard = new Character({ z: -8 })
  const player = new Character({ z: 4, size: { length: .4, height: 1.78, width: .4 }, strikeHeight: .82, crouch: true })
  t.after(() => {
    wall.geometry.dispose()
    wall.material.dispose()
  })

  assert.equal(seesAtEyeHeight(sight, guard, player), true, 'the standing player is visible over the barricade')
  player.crouched = true
  player.update(1)
  assert.equal(seesAtEyeHeight(sight, guard, player), false, 'the crouched player is hidden behind the barricade')
})

function tick(game, seconds) {
  const frames = Math.ceil(seconds * 30)
  for (let i = 0; i < frames; i++) {
    game.session.update(1 / 30)
    game.update(1 / 30, i / 30)
  }
}

test('a Molotov only destroys the aircraft it hits, spends one bottle, and plays its explosion', async t => {
  const { game, audioEvents } = await mission(t)
  const [target, ...others] = game.aircraft

  assert.equal(game.throwMolotov(), true)
  assert.equal(game.molotovs, 33)
  assert.equal(game.player.shotsFired, 0)
  for (let i = 0; i < 180 && !target.dead; i++) tick(game, 1 / 30)

  assert.equal(target.dead, true)
  tick(game, 1 / 30)
  assert.ok(others.every(aircraft => aircraft.alive), 'other aircraft remain intact')
  const view = game.aircraftViewByBody.get(target)
  assert.ok(view.fire, `the aircraft view starts burning (particles=${Boolean(view.particles)}, inWorld=${game.world.objects.includes(view)})`)
  assert.equal(game.alarmed, true)
  assert.equal(audioEvents.length, 1)
  assert.equal(audioEvents[0].file, 'explosion.mp3')
  assert.equal(audioEvents[0].options.profile, 'explosion')
  assert.equal(game.exitDeadline, null, 'the exit opens only after all targets are destroyed')
  assert.equal(game.molotovView.fireball.visible, true, 'the existing burst effect appears on impact')
})

test('a missed Molotov raises the alarm without destroying an aircraft; the exit timer pauses', async t => {
  const { game, outcomes, audioEvents } = await mission(t)
  const [target, ...others] = game.aircraft
  game.player.yaw = Math.PI / 2
  assert.equal(game.throwMolotov(), true)
  tick(game, 2)
  assert.equal(target.alive, true)
  assert.equal(game.alarmed, true)
  assert.equal(audioEvents.length, 0)

  others.forEach(aircraft => aircraft.takeHit(aircraft.health.current))
  target.takeHit(target.health.current)
  game.session.update(1 / 30)
  game.update(1 / 30)
  assert.equal(game.exitMarker.visible, true)
  assert.equal(game.exitBeacon.visible, true)
  const deadline = game.exitDeadline
  const { now } = game.session.gameplay.clock

  game.session.pause()
  game.session.update(70)
  game.update(70)
  assert.equal(game.session.gameplay.clock.now, now, 'game time stops while paused')
  assert.equal(game.exitDeadline, deadline)
  assert.equal(outcomes.length, 0)

  game.session.resume()
  Object.assign(game.player, { x: 0, z: 85 })
  game.session.update(1 / 30)
  game.update(1 / 30)
  assert.equal(outcomes[0]?.type, 'victory')
})

test('holding the Molotov control repeats throws until released', async t => {
  const { game } = await mission(t)
  game.playerInput.screen.special = true

  tick(game, 2)
  assert.equal(game.molotovs, 32)

  game.playerInput.screen.special = false
  tick(game, 2)
  assert.equal(game.molotovs, 32)
})

test('the first gunshot turns on searchlights and sends alerted guards running', async t => {
  const { game } = await mission(t)
  const guard = new Character({ x: 90, reach: 120, actions: { attack: .3 }, targets: [game.player] })
  const controller = new CharacterAI(guard, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
  const light = { position: new Vector3(), target: { position: new Vector3() }, intensity: 0 }
  game.guardControllers.push(controller)
  game.searchlights = [{ light, phase: 0 }]
  game.updateSearchlights(1)
  assert.equal(light.intensity, 0, 'searchlights remain off before the alarm')

  game.player.shotsFired++
  game.update(1 / 30)
  controller.update(1 / 30)

  assert.equal(game.alarmed, true)
  assert.equal(light.intensity, 2400)
  assert.equal(controller.sight, 100)
  assert.equal(guard.reach, 80)
  assert.equal(controller.doing, 'pursue')
  assert.equal(guard.steering.running, true)
})

test('death or reinforcements end the mission, and teardown ends its input', async t => {
  const dead = await mission(t)
  dead.game.player.setState('dead')
  dead.game.update(1 / 30)
  assert.equal(dead.outcomes[0]?.type, 'lose')
  dead.game.close()
  assert.equal(dead.inputEnded, true)

  const timed = await mission(t)
  timed.game.aircraft.forEach(aircraft => aircraft.takeHit(aircraft.health.current))
  timed.game.session.update(1 / 30)
  timed.game.update(1 / 30)
  const remaining = timed.game.exitDeadline - timed.game.session.gameplay.clock.now
  timed.game.session.update(remaining)
  timed.game.update(0)
  assert.equal(timed.outcomes[0]?.type, 'defeat')
})
