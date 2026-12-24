import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Group, Mesh, MeshBasicMaterial, Raycaster, Scene, Texture, TextureLoader, Vector3 } from 'three'
import World from '/core/World.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import Input from '/core/io/Input.js'
import GameSession from '/core/runtime/GameSession.js'
import { createPageElements } from '../../helpers/dom.js'
import seesAtEyeHeight from '/scenes/rajlovac/seesAtEyeHeight.js'
import Comrade from '/scenes/rajlovac/Comrade.js'
import Sortie from '/scenes/rajlovac/Sortie.js'
import Searchlights from '/scenes/rajlovac/Searchlights.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import { texts } from '/scenes/texts.js'

let exit

async function mission(t) {
  createPageElements()
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const rajlovac = await import('/scenes/rajlovac/Main.js')
  const RajlovacScene = rajlovac.default
  ;({ exit } = rajlovac)
  const { default: MolotovView } = await import('/core3d/actor/MolotovView.js')
  const { default: BuildingModel } = await import('/core3d/actor/buildings/BuildingModel.js')
  await import('/core3d/Particles.js')
  const messages = [], outcomes = [], audioEvents = [], preloads = []
  const siren = { plays: 0, play() {
    this.plays++
  } }
  const game = Object.assign(Object.create(RajlovacScene.prototype), {
    siren: { sounds: [siren] },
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
    molotovs: 34,
    aimedAircraftBody: null,
    exitOpen: false,
    exitMarker: { visible: false },
    escapeWays: rajlovac.escapeWays([]),
    heightAt: () => 0,
    fuelCan: () => new Group(),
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
  const reinforcements = []
  game.spawnGuard = (x, z) => {
    const body = new Character({ x, z, reach: 120, actions: { attack: .3 }, targets: [game.player] })
    const controller = new CharacterAI(body, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
    game.guardControllers.push(controller)
    reinforcements.push(controller)
    return controller
  }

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
    game, messages, outcomes, audioEvents, preloads, reinforcements, siren,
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
  // the fire comes from the particles, which the view loads on its own
  const view = game.aircraftViewByBody.get(target)
  while (!view.particles) await new Promise(setImmediate)
  tick(game, 1 / 30)
  assert.ok(others.every(aircraft => aircraft.alive), 'other aircraft remain intact')
  assert.ok(view.fire, `the aircraft view starts burning (particles=${Boolean(view.particles)}, inWorld=${game.world.objects.includes(view)})`)
  assert.equal(game.alarmed, true)
  assert.equal(audioEvents.length, 1)
  assert.equal(audioEvents[0].file, 'explosion.mp3')
  assert.equal(audioEvents[0].options.profile, 'explosion')
  assert.equal(game.exitOpen, false, 'the exit opens only after all targets are destroyed')
  assert.equal(game.molotovView.fireball.visible, true, 'the existing burst effect appears on impact')
})

test('a missed Molotov raises the alarm without destroying an aircraft; the exit waits without a time limit', async t => {
  const { game, outcomes, audioEvents, messages } = await mission(t)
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
  game.update(1 / 30)
  assert.deepEqual(messages, [texts.rajlovac.withdraw], 'the player is told once where to withdraw')
  const arrows = game.scene.children.filter(child => child.geometry?.type === 'ShapeGeometry')
  assert.ok(arrows.length > 5, 'arrows mark the way to the exit')
  for (const arrow of arrows) {
    arrow.updateMatrixWorld()
    const tip = arrow.localToWorld(new Vector3(1, 0, 0)).sub(arrow.position)
    const way = new Vector3(exit.x - arrow.position.x, 0, exit.z - arrow.position.z).normalize()
    assert.ok(tip.dot(way) > .99, 'each arrow points at the exit')
  }
  game.session.update(600)
  game.update(600)
  assert.equal(outcomes.length, 0, 'there is no time limit for the retreat')

  Object.assign(game.player, exit)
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

test('the first gunshot sounds the siren, turns the searchlights to it and sends alerted guards running', async t => {
  const { game, siren } = await mission(t)
  const guard = new Character({ x: 90, reach: 120, actions: { attack: .3 }, targets: [game.player] })
  const controller = new CharacterAI(guard, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
  game.guardControllers.push(controller)
  game.searchlights = new Searchlights(game.scene)
  game.searchlights.add({ x: 30, z: 0 }, 8, 0)
  const [{ light }] = game.searchlights.all
  game.updateSearchlights(1, 1 / 30)
  assert.equal(light.intensity, 0, 'searchlights remain off before the alarm')

  Object.assign(game.player, { x: 60, z: 10 })
  game.player.shotsFired++
  for (let i = 0; i < 300; i++) game.update(1 / 30)

  assert.equal(game.alarmed, true)
  assert.equal(siren.plays, 1)
  assert.equal(light.intensity, 2400)
  assert.ok(Math.hypot(light.target.position.x - 60, light.target.position.z - 10) < 16, 'the beam searches where the shot came from')
  assert.equal(guard.reach, 40)
  assert.equal(controller.doing, 'pursue')
})

test('the twelve Do 17 carry the NDH chequerboard instead of their own German crosses, the other planes their own', async t => {
  const { game } = await mission(t)
  const { parkedAircraft } = await import('/scenes/rajlovac/aircraftLayout.js')
  const { default: places } = await import('/data/markings.json', { with: { type: 'json' } })
  t.mock.method(TextureLoader.prototype, 'load', url => Object.assign(new Texture(), { url }))
  const do17 = 'aircraft/dornier-do-17-lowpoly/model.glb'
  // a plate under each of its markings' places, the same for every army
  const plated = () => {
    const mesh = new Group()
    for (const { at, normal, width } of places[do17].luftwaffe) {
      const plate = new Mesh(new BoxGeometry(width * 3, width * 3, width / 10), new MeshBasicMaterial())
      plate.position.fromArray(at)
      plate.lookAt(new Vector3(...at).add(new Vector3(...normal)))
      mesh.add(plate)
    }
    return mesh
  }
  game.aircraft = parkedAircraft.map(() => ({}))
  game.aircraftViewByBody = new Map(game.aircraft.map(body => [body, { mesh: plated() }]))
  await game.markPlanes()
  const marksOf = i => {
    const urls = []
    game.aircraftViewByBody.get(game.aircraft[i]).mesh.traverse(object => object.name === 'Markings' && urls.push(object.material.map.url))
    return urls
  }
  const do17s = parkedAircraft.map(({ kind }, i) => [kind, i]).filter(([kind]) => kind === 'do17')
  assert.equal(do17s.length, 12)
  for (const [, i] of do17s) assert.ok(marksOf(i).length && marksOf(i).every(url => url.endsWith('markings/ndh.webp')))
  parkedAircraft.forEach(({ kind }, i) => kind !== 'do17' && assert.equal(marksOf(i).length, 0))
  // one shape for each marking on all twelve, so the batches draw each kind once, not once for every plane
  const shapesOf = i => {
    const shapes = []
    game.aircraftViewByBody.get(game.aircraft[i]).mesh.traverse(object => object.name === 'Markings' && shapes.push(object.geometry))
    return shapes
  }
  const [[, first], ...others] = do17s
  for (const [, i] of others) assert.deepEqual(shapesOf(i), shapesOf(first))
})

test('a sentry fires only at a man close by until the alarm', async t => {
  const { game } = await mission(t)
  const sentry = new Character({ x: -110, reach: 120, actions: { attack: .3 }, targets: [game.player] })
  const controller = new CharacterAI(sentry, { target: game.player, way: 'defend', sight: 12, random: () => .5 })
  sentry.face({ x: -200, z: 0 })
  game.postSentry(controller)
  Object.assign(game.player, { x: -140, z: 0 })
  for (let i = 0; i < 60; i++) controller.update(1 / 30)
  assert.equal(sentry.shotsFired ?? 0, 0, 'a man 30 m off in the dark is not seen')

  game.alert(controller)
  assert.equal(sentry.reach, 40)
  for (let i = 0; i < 60; i++) controller.update(1 / 30)
  assert.equal(controller.doing, 'attack')
})

test('a searchlight lights a partisan for the guards until a shot breaks its lamp', async t => {
  const { game } = await mission(t)
  const guard = new Character({ x: 90, reach: 120, actions: { attack: .3 }, targets: [game.player] })
  const controller = new CharacterAI(guard, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
  game.guardControllers.push(controller)
  game.searchlights = new Searchlights(game.scene)
  game.searchlights.add({ x: 30, z: 0 }, 8, 0)
  const [{ light }] = game.searchlights.all
  light.intensity = 2400
  light.target.position.set(60, 0, 0)
  game.alarmed = true
  Object.assign(game.player, { x: 60, z: 0 })
  game.updateGuards()
  assert.equal(controller.sight, 100, 'in the beam the guards see the player from afar')

  game.player.strike = { from: { x: 60, y: 1.6, z: 0 }, to: { x: 25, y: 8.3, z: 0 }, target: null }
  game.player.shotsFired++
  game.breakLamps()
  game.updateGuards()
  assert.equal(light.intensity, 0)
  assert.equal(controller.sight, 40, 'in the dark again')
})

test('a man of the crew runs to a haystack and lights it, and it catches slowly; killed on the way, it stays dark', async t => {
  const { game } = await mission(t)
  const stacks = [5, -5].map(z => new Building({ size: { length: 3, height: 3, width: 3 }, x: 20, z, y: 1.5 }))
  game.haystackFires = stacks.map(body => ({ body, light: { intensity: 0 }, view: {}, startedAt: null }))
  game.spawnGuard = x => {
    const body = new Character({ x, z: 0, reach: 120, actions: { attack: .3 }, targets: [game.player] })
    game.world.add(body)
    const controller = new CharacterAI(body, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
    game.guardControllers.push(controller)
    return controller
  }
  game.raiseAlarm()
  const [first, second] = game.controllers.filter(controller => 'stack' in controller)
  assert.equal(stacks[0].alive, true, 'nobody has lit the hay yet')
  second.body.setState('dead')
  const step = () => {
    game.session.update(1 / 30)
    game.world.update(1 / 30)
    game.update(1 / 30)
  }
  for (let i = 0; i < 30 * 30 && !stacks[0].dead; i++) step()
  assert.equal(stacks[0].dead, true, 'the first haystack burns')
  assert.ok(game.haystackFires[0].light.intensity < 100, 'the fire starts small')
  for (let i = 0; i < 30 * 25; i++) step()
  assert.equal(game.haystackFires[0].light.intensity, 800, 'and grows to its full light')
  assert.equal(stacks[1].alive, true, 'the haystack of the killed man stays dark')
  assert.equal(first.done, true, 'his work done, he takes up his guard\'s ways')
})

test('death ends the mission, and teardown ends its input', async t => {
  const dead = await mission(t)
  dead.game.player.setState('dead')
  dead.game.update(1 / 30)
  assert.equal(dead.outcomes[0]?.type, 'lose')
  dead.game.close()
  assert.equal(dead.inputEnded, true)
})

test('long after the alarm, men from Sarajevo come on foot, alerted, instead of a time-limit defeat', async t => {
  const { game, reinforcements, messages, outcomes } = await mission(t)
  game.player.shotsFired++
  game.update(1 / 30)
  game.session.update(250)
  assert.equal(reinforcements.length, 0, 'reinforcements take a long time')

  game.session.update(40)
  assert.equal(reinforcements.length, 6)
  assert.ok(reinforcements.every(controller => controller.doing === 'pursue' && controller.body.reach === 40))
  assert.equal(messages.length, 1, 'the player is warned once')
  assert.equal(outcomes.length, 0)
})

function raidOf({ alarmed = false, enemies = [], aircraft = [], claims = new Map(), sees = () => true } = {}) {
  const leader = { x: 0, z: 0, alive: true, crouched: true }
  const body = {
    x: 0, z: -20, reach: 50, crouched: false, dead: false, swing: null, steering: null, faced: null, attacks: [],
    steer(steering) {
      this.steering = steering
    },
    face(point) {
      this.faced = point
    },
    attack(kind = 'attack') {
      this.attacks.push(kind)
    },
  }
  const hand = { grenade: { active: false }, aimedAt: null, throwAt(point) {
    this.aimedAt = point
  } }
  const state = { alarmed }
  const raider = new Comrade(body, { leader, hand, alarmed: () => state.alarmed, enemies, aircraft, claims, sees })
  return { raider, body, leader, hand, state }
}

test('a comrade follows the player unseen and crouched like him until the alarm', () => {
  const { raider, body } = raidOf({ enemies: [{ x: 0, z: -25, alive: true }] })
  raider.update()
  assert.equal(body.crouched, true)
  assert.equal(body.steering.ahead, 1, 'he closes up behind the player')
  assert.deepEqual(body.attacks, [], 'he holds fire before the alarm')
})

test('after the alarm comrades fire at a guard they see, else each burns an aircraft of his own', () => {
  const planes = [{ x: 0, z: -25, alive: true }, { x: 0, z: -60, alive: true }]
  const claims = new Map()
  const near = raidOf({ alarmed: true, aircraft: planes, claims })
  const far = raidOf({ alarmed: true, aircraft: planes, claims })
  near.raider.update()
  far.raider.update()
  assert.equal(near.hand.aimedAt, planes[0])
  assert.deepEqual(near.body.attacks, ['throw'])
  assert.equal(far.body.faced, planes[1], 'the second takes the plane nobody has taken')
  assert.equal(far.body.steering.running, true)
  assert.equal(far.body.crouched, false, 'he runs upright to his plane')

  const guard = { x: 5, z: -20, alive: true }
  const fighter = raidOf({ alarmed: true, aircraft: planes, enemies: [guard] })
  fighter.raider.update()
  assert.deepEqual(fighter.body.attacks, ['attack'], 'he kills the guard in view before going for a plane')
  assert.equal(fighter.body.faced, guard)
  assert.equal(fighter.body.crouched, true, 'he fires crouched, hidden as much as he can')
  guard.alive = false
  fighter.raider.update()
  assert.equal(fighter.body.crouched, false, 'with none left in view he gets up')
  assert.equal(fighter.body.faced, planes[0], 'and goes for a plane')
})

test('alerted guards go after the nearest living partisan, and a comrade\'s Molotov burns the aircraft', async t => {
  const { game } = await mission(t)
  const guard = new Character({ x: 90, reach: 120, actions: { attack: .3 }, targets: [game.player] })
  const controller = new CharacterAI(guard, { target: game.player, way: 'wander', sight: 12, random: () => .5 })
  const comrade = new Character({ x: 80, actions: { attack: .3 } })
  game.guardControllers.push(controller)
  game.guardTargets = [game.player, comrade]
  game.raiseAlarm()
  assert.equal(controller.target, comrade)
  comrade.setState('dead')
  game.updateGuards()
  assert.equal(controller.target, game.player)

  const [plane] = game.aircraft
  game.burn(plane, { x: plane.x, y: 0, z: plane.z }, comrade)
  assert.equal(plane.dead, true)
})

test('the sandbags of each post lie end to end along the arc, so no stretch stands askew into the sentry behind it', async() => {
  const { barricadePositions } = await import('/scenes/rajlovac/Main.js')
  const { default: Barricade } = await import('/core3d/actor/buildings/Barricade.js')
  const ends = ({ x, z, rotation }) => {
    const stretch = new Group()
    stretch.position.set(x, 0, z)
    stretch.rotation.y = rotation
    stretch.updateMatrixWorld()
    return [-1, 1].map(side => stretch.localToWorld(new Vector3(side * Barricade.width / 2, 0, 0)))
  }
  for (let i = 0; i < barricadePositions.length; i += 2) {
    const [a, b] = [ends(barricadePositions[i]), ends(barricadePositions[i + 1])]
    const joint = Math.min(...a.flatMap(end => b.map(other => end.distanceTo(other))))
    assert.ok(joint < .01, `stretches ${i} and ${i + 1} meet ${joint.toFixed(2)} m apart`)
  }
})

test('the company starts together: the field keeps each comrade where he starts, beside the player, and lets him out', async() => {
  const { comradeStarts, fieldBounds, exit: way } = await import('/scenes/rajlovac/Main.js')
  for (const { x, z } of [...comradeStarts, way]) {
    const comrade = new Character({ x, z, bounds: fieldBounds })
    comrade.keepInBounds()
    assert.deepEqual({ x: comrade.x, z: comrade.z }, { x, z })
  }
})

test('the way from the maize to the nearest plane passes every sentry beyond the distance he sees in the dark', async() => {
  const { playerStart, sentryPosts, difficulty } = await import('/scenes/rajlovac/Main.js')
  const { parkedAircraft } = await import('/scenes/rajlovac/aircraftLayout.js')
  const away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  const plane = parkedAircraft.reduce((nearest, one) => away(one, playerStart) < away(nearest, playerStart) ? one : nearest)
  for (let step = 0; step <= 100; step++) {
    const at = { x: playerStart.x + (plane.x - playerStart.x) * step / 100, z: playerStart.z + (plane.z - playerStart.z) * step / 100 }
    for (const post of sentryPosts) assert.ok(away(at, post) > difficulty.guardSight * 1.5, `a sentry ${away(at, post).toFixed(1)} m off the way`)
  }
})

test('a sandbag stretch stands on the ground of its spot, its whole height above it', async t => {
  const { readFile } = await import('node:fs/promises')
  const { ImageBitmapLoader } = await import('three')
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const { requestModels } = await import('/core3d/assets/models.js')
  const { models } = await import('/core3d/actor/buildings/Barricade.js')
  const { placedBarricade, barricadePositions } = await import('/scenes/rajlovac/Main.js')
  t.mock.method(ImageBitmapLoader.prototype, 'load', (url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(url.slice(1))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  await requestModels(models)
  const ground = 3
  const mesh = placedBarricade(barricadePositions[0], () => ground)
  mesh.updateMatrixWorld(true)
  const { height } = mesh.geometry.parameters
  assert.equal(mesh.position.y - height / 2, ground, 'the box stands on the ground, not half sunk into it')
  const bags = new Box3().setFromObject(mesh.children[0])
  assert.ok(bags.max.y - ground > 1.2, `the sandbags rise ${(bags.max.y - ground).toFixed(2)} m above the ground`)
})

test('a bunker man roused runs his way out, then fights as a guard', () => {
  const body = new Character({ x: 0, z: 0 })
  Object.assign(body, { groundAt: () => 0, isBlocked: () => false, obstacleAt: () => Infinity })
  const controller = new CharacterAI(body, { target: null })
  let out = 0
  const sortie = new Sortie(controller, { way: [{ x: 3, z: 0 }, { x: 3, z: 4 }], onDone: () => out++ })
  for (let i = 0; i < 30 * 10 && !sortie.done; i++) {
    sortie.update(1 / 30)
    body.update(1 / 30)
  }
  assert.equal(out, 1, 'he is out')
  assert.ok(Math.hypot(body.x - 3, body.z - 4) < 1, `at the end of his way, ${body.x.toFixed(1)}, ${body.z.toFixed(1)}`)
})

test('the bunker garrison waits under the roof and runs out by a way no wall stands in', async t => {
  const { readFile } = await import('node:fs/promises')
  const realFetch = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async(request, ...rest) => {
    const url = new URL(request.url ?? String(request), location.href)
    if (url.hostname !== location.hostname) return realFetch(request, ...rest)
    return new Response(await readFile(decodeURIComponent(url.pathname.slice(1))))
  })
  t.mock.method(TextureLoader.prototype, 'loadAsync', async() => new Texture())
  const { loadModel } = await import('/core3d/loaders.js')
  const { bunkerGarrison } = await import('/scenes/rajlovac/Main.js')
  const bunker = await loadModel({ file: 'building/bunker.fbx', size: 3, texture: 'terrain/concrete.jpg' })
  bunker.rotation.y = -Math.PI / 2
  bunker.updateMatrixWorld(true)
  const raycaster = new Raycaster()
  const hit = (from, way) => {
    raycaster.set(new Vector3(from.x, 1.2, from.z), new Vector3(way.x, way.y ?? 0, way.z).normalize())
    raycaster.far = way.far ?? Infinity
    return raycaster.intersectObject(bunker, true).length > 0
  }
  const { men, way } = bunkerGarrison
  for (const man of men) {
    assert.ok(hit(man, { x: 0, y: 1, z: 0 }), `the man at ${man.x}, ${man.z} is under the roof`)
    for (const [from, to] of [man, ...way].slice(1).map((point, i) => [[man, ...way][i], point]))
      assert.ok(!hit(from, { x: to.x - from.x, z: to.z - from.z, far: Math.hypot(to.x - from.x, to.z - from.z) }),
        `nothing stands between ${from.x}, ${from.z} and ${to.x}, ${to.z}`)
  }
  assert.ok(!hit(way.at(-1), { x: 0, y: 1, z: 0 }), 'the way ends out in the open')
})

test('the arrows to the exit lead round the bunkers, not through their walls', async t => {
  const { readFile } = await import('node:fs/promises')
  const realFetch = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async(request, ...rest) => {
    const url = new URL(request.url ?? String(request), location.href)
    if (url.hostname !== location.hostname) return realFetch(request, ...rest)
    return new Response(await readFile(decodeURIComponent(url.pathname.slice(1))))
  })
  t.mock.method(TextureLoader.prototype, 'loadAsync', async() => new Texture())
  const { loadModel } = await import('/core3d/loaders.js')
  const { default: RajlovacScene, bunkerPosts, escapeWays, exit: way } = await import('/scenes/rajlovac/Main.js')
  const model = await loadModel({ file: 'building/bunker.fbx', size: 3, texture: 'terrain/concrete.jpg' })
  const bunkers = bunkerPosts.map(({ x, z }, i) => {
    const bunker = i ? model.clone(true) : model
    bunker.position.set(x, 0, z)
    bunker.rotation.y = -Math.PI / 2
    bunker.updateMatrixWorld(true)
    return bunker
  })
  const game = Object.assign(Object.create(RajlovacScene.prototype), {
    escapeWays: escapeWays(bunkers), heightAt: () => 0, markerMaterial: new MeshBasicMaterial(),
  })
  const raycaster = new Raycaster()
  const blocked = (from, to) => [.5, 1.2].some(y => {
    raycaster.set(new Vector3(from.x, y, from.z), new Vector3(to.x - from.x, 0, to.z - from.z).normalize())
    raycaster.far = Math.hypot(to.x - from.x, to.z - from.z)
    return raycaster.intersectObjects(bunkers, true).length > 0
  })
  // on every side of both bunkers, the first the one where the straight way hit the southern bunker's wall
  const starts = bunkerPosts.flatMap(({ x, z }) => [[4, -8], [8, 0], [0, -8], [0, 8], [-8, 0]].map(([dx, dz]) => ({ x: x + dx, z: z + dz })))
  assert.ok(blocked(starts[0], way), 'the straight way from the first start runs into the bunker')
  for (const from of starts) {
    const route = game.escapeRoute(from)
    for (let i = 1; i < route.length; i++)
      assert.ok(!blocked(route[i - 1], route[i]), `from ${from.x}, ${from.z} the leg to ${route[i].x.toFixed(1)}, ${route[i].z.toFixed(1)} is clear`)
    const arrows = game.escapeArrows(from)
    assert.ok(arrows.length > 0)
    for (const arrow of arrows) {
      const leg = route.slice(1).findIndex((to, i) => {
        const start = route[i], dx = to.x - start.x, dz = to.z - start.z, length = Math.hypot(dx, dz)
        const share = ((arrow.position.x - start.x) * dx + (arrow.position.z - start.z) * dz) / length ** 2
        const off = Math.hypot(start.x + dx * share - arrow.position.x, start.z + dz * share - arrow.position.z)
        return share >= 0 && share <= 1 && off < 1e-6 && Math.abs(arrow.rotation.y - Math.atan2(-dz, dx)) < 1e-6
      })
      assert.ok(leg >= 0, 'each arrow lies on the route and points along its leg')
    }
  }
  assert.deepEqual(game.escapeRoute({ x: -150, z: 85 }), [{ x: -150, z: 85 }, way], 'in the open the way runs straight')
})

test('the gun chosen on the start screen is the one the player fires, with its own shot', async() => {
  const { default: RajlovacScene } = await import('/scenes/rajlovac/Main.js')
  const shots = { mp40: {}, rifle: {} }
  const game = Object.assign(Object.create(RajlovacScene.prototype), {
    ui: { screen: 'start' }, weapon: 'mp40', player: new Character({}), playerModel: {}, playerShots: shots,
  })
  await game.prepare('rifle')
  assert.equal(game.player.gun.automatic, false, 'a rifle fires once a pull')
  assert.equal(game.playerModel.attackSound, shots.rifle)
  await game.prepare('mp40')
  assert.equal(game.player.gun.automatic, true)
  assert.equal(game.playerModel.attackSound, shots.mp40)
})
