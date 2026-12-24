import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import { loadImages } from '../../helpers/images.js'
import { durability } from '/core/gameplay/durability.js'

let Vis, rules, fall, boss, paths, formationMembers, settings, levels, canvas2d

before(async() => {
  createPageElements()
  ;({ default: Vis, rules } = await import('/scenes/vis/Main.js'))
  ;({ fall, boss } = await import('/scenes/vis/Waves.js'))
  ;({ paths } = await import('/scenes/vis/paths.js'))
  ;({ formationMembers } = await import('/scenes/vis/formations.js'))
  ;({ settings } = await import('/scenes/vis/settings.js'))
  ;({ levels } = await import('/scenes/vis/levels.js'))
  // what the screen shows of the world, where the waves fly
  canvas2d = (await import('/core/io/canvas2d.js')).viewport
})

/** Plays `scene` until its plane has landed on the base, letting the pictures load between frames. */
async function land(scene, play) {
  for (let i = 0; i < 60 * 20 && scene.pilots[0].body.lift > 0; i++) {
    play(1 / 60)
    await null
  }
  assert.equal(scene.pilots[0].body.lift, 0, 'it lands')
}

/** The running Vis scene flying `schedule` as its first stage, and a way to play it. */
function createScene(t, schedule) {
  const scene = new Vis()
  scene.init()
  scene.clear = () => {} // happy-dom has no 2D canvas
  scene.session.start()
  if (schedule) scene.waves.schedule = schedule
  t.after(() => scene.end())
  const play = (seconds, fps = 60) => {
    for (let i = 0; i < seconds * fps; i++) {
      scene.session.update(1 / fps)
      scene.update(1 / fps, i / fps)
    }
  }
  return { scene, waves: scene.waves, play }
}

test('Vis rounds keep the dark player picture, distinguish the sides and disappear once out of flight', async t => {
  loadImages(t, { 'game-ready/projektili/granata.webp': [32, 8] })
  const { scene, waves } = createScene(t, [])
  const enemy = waves.plane('fighter', () => ({ x: 400, y: 100 }))
  const palettes = [], darkened = []
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ({ set filter(value) {
    darkened.push(value)
  }, drawImage() {} }))
  for (const [body, view] of [[scene.pilots[0].body, scene.pilots[0].view], [enemy.body, enemy.view]]) {
    body.bullets.fire({ x: body.x, y: body.y, z: body.z }, 0, 0, 1)
    view.update(0)
    const round = [...view.projectileViews.values()][0]
    await round.imageLoaded
    round.update()
    const marks = []
    const ctx = { save() {}, restore() {}, translate() {}, rotate() {},
      drawImage(image, x, y, width, height) {
        marks.push({ image, width, height })
      }, fillRect(x, y, width, height) {
        marks.push({ color: this.fillStyle, width, height })
      } }
    round.render(ctx, { x: 0, y: 0 })
    assert.ok(marks.some(mark => mark.width > 0 && mark.height > 0), 'a flying round is drawn')
    if (body === scene.pilots[0].body) {
      assert.equal(marks.length, 1)
      assert.deepEqual([marks[0].image.width, marks[0].image.height], [32, 8],
        'the player uses the drawn bullet, not a rectangular tracer')
      assert.match(darkened.join(), /brightness/, 'the picture is darkened')
    }
    palettes.push(marks.map(mark => mark.color))
    body.bullets.projectiles[0].setState('idle')
    round.update()
    marks.length = 0
    round.render(ctx, { x: 0, y: 0 })
    assert.equal(marks.length, 0, 'a retired pooled round leaves no phantom tracer')
  }
  assert.notDeepEqual(palettes[0], palettes[1], 'friendly and hostile fire can be told apart')
})

/** Where a plane is on the screen. */
const onScreen = (scene, body) => scene.projection.point(body)

test('a wave comes at its time, and a shot down plane leaves the scene and the targets after its fall', t => {
  const { scene, waves, play } = createScene(t, [{ at: 2, path: 'straight', x: .5 }])
  play(1.9)
  assert.equal(waves.enemies.length, 0, 'not before its time')
  play(.2)
  assert.equal(waves.enemies.length, 1)
  const [{ body }] = waves.enemies
  assert.deepEqual(scene.targets, [body])
  body.setState('dead')
  play(fall.seconds - .1)
  assert.ok(scene.children.includes(body), 'still falling')
  play(.2)
  assert.equal(scene.children.includes(body), false)
  assert.deepEqual(scene.targets, [])
})

test('a plane that flies across the screen and out is gone', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, path: 'straight', x: .5 }, { at: 1, path: 'fromBelow', x: .3 }])
  // This checks retirement, so incoming fire must not end the session before the planes leave.
  scene.pilots[0].body.shield = Infinity
  play(1.1)
  assert.equal(waves.enemies.length, 2)
  play(30)
  assert.equal(waves.enemies.length, 0)
})

for (const name of ['straight', 'wave', 'fromSide', 'fromBelow', 'uTurn'])
  test(`the ${name} path brings a plane onto the screen and flies the same at 30 and 60 frames per second`, t => {
    const positionAfter = (seconds, fps) => {
      const { scene, waves } = createScene(t, [])
      const [plane] = waves.formation({ path: name, x: .5, y: .1, side: 'left' })
      for (let i = 0; i < seconds * fps; i++) plane.flight.fly(1 / fps)
      return onScreen(scene, plane.body)
    }
    const at60 = positionAfter(2, 60), at30 = positionAfter(2, 30)
    assert.ok(Math.abs(at60.x - at30.x) < .01 && Math.abs(at60.y - at30.y) < .01, `${JSON.stringify(at60)} and ${JSON.stringify(at30)}`)
    assert.ok(at60.x >= 0 && at60.x <= canvas2d.width && at60.y >= 0 && at60.y <= canvas2d.height, `on the screen: ${JSON.stringify(at60)}`)
  })

test('a plane of a wave fires at the player only once it is on the screen', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, path: 'straight', x: .5 }])
  play(1 / 60)
  const [{ body }] = waves.enemies
  body.reload.start(0)
  play(1 / 60)
  assert.equal(body.shotsFired, 0, 'it starts above the screen')
  play(1)
  body.reload.start(0)
  play(1 / 60)
  assert.ok(body.shotsFired > 0)
  const round = body.bullets.projectiles.find(projectile => projectile.active)
  const player = scene.pilots[0].body
  const aim = Math.atan2(player.z - round.z, player.x - round.x)
  assert.ok(Math.abs(Math.atan2(round.vz, round.vx) - aim) < .1, 'at the player')
})

test('each path goes where its name says', () => {
  const route = { x: .5, y: .1, speed: 200, width: 1000, height: 800 }
  const at = (name, time, extra = {}) => paths[name].position(time, { ...route, ...extra })
  assert.ok(at('straight', 3).y > at('straight', 1).y, 'straight goes down')
  assert.ok(at('fromBelow', 3).y < at('fromBelow', 1).y, 'fromBelow goes up')
  assert.ok(at('fromSide', .5, { side: 'left' }).x < at('fromSide', 1.5, { side: 'left' }).x, 'from the left it flies right')
  assert.ok(at('fromSide', .5, { side: 'right' }).x > at('fromSide', 1.5, { side: 'right' }).x, 'from the right it flies left')
  assert.ok(at('uTurn', 10).y < at('uTurn', 4).y, 'uTurn comes back up')
})

test('a formation has its planes at the formation gap, across the path or one behind another', () => {
  const gap = 70, speed = 140
  const line = formationMembers({ formation: 'line', count: 5, gap, speed })
  assert.deepEqual(line.map(member => member.across), [-140, -70, 0, 70, 140])
  const column = formationMembers({ formation: 'column', count: 3, gap, speed })
  assert.deepEqual(column.map(member => member.delay), [0, .5, 1])
  const vee = formationMembers({ formation: 'vee', count: 5, gap, speed })
  assert.deepEqual(vee.map(member => member.delay), [1, .5, 0, .5, 1], 'the wings trail the leader')
})

test('a formation flies with its members at their places, and a shot down plane goes on straight ahead', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, formation: 'line', count: 3, path: 'straight', x: .5 }])
  play(2)
  const xs = waves.enemies.map(({ body }) => Math.round(onScreen(scene, body).x))
  const middle = Math.round(canvas2d.width / 2)
  assert.deepEqual(xs, [middle - settings.formationGap, middle, middle + settings.formationGap])
  const [shot, flying] = waves.enemies
  shot.body.setState('dead')
  const from = { x: shot.body.x, z: shot.body.z }
  play(1)
  assert.ok(Math.abs(shot.body.z - from.z - settings.enemies.fighter.speed / scene.projection.pxPerMeter) < .1, 'on ahead at its speed')
  assert.equal(shot.body.x, from.x, 'without turning')
  const { flight } = flying
  assert.equal(flying.body.x, flight.position(flight.age).x, 'the others keep to their path')
})

test('a formation shot down to the last plane drops one power-up where that plane fell; one that got away drops none', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, formation: 'pair', path: 'straight', x: .5 }])
  const drops = []
  waves.onFormationDown = position => drops.push(position)
  play(1.5)
  const [first, last] = waves.enemies
  first.body.setState('dead')
  play(.5)
  assert.equal(drops.length, 0, 'not while a plane of it flies')
  last.body.setState('dead')
  play(1 / 60)
  assert.equal(drops.length, 1)
  const fell = onScreen(scene, last.body)
  assert.ok(Math.hypot(drops[0].x - fell.x, drops[0].y - fell.y) < 10)
  play(1)
  assert.equal(drops.length, 1, 'only once')

  const away = createScene(t, [{ at: 0, formation: 'pair', path: 'straight', x: .5 }])
  const none = []
  away.waves.onFormationDown = position => none.push(position)
  // the plane keeps out of its way, so it does not fly into the one that gets away
  away.scene.pilots[0].body.shield = Infinity
  away.play(1.5)
  away.waves.enemies[0].body.setState('dead')
  away.play(20)
  assert.deepEqual(none, [])
})

test('each plane shot down scores its points once, and none after the result', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, formation: 'pair', path: 'straight', x: .5 }])
  play(1)
  waves.enemies[0].body.takeHit(waves.enemies[0].body.health.current)
  play(.1)
  assert.equal(scene.score, settings.enemies.fighter.points)
  scene.defeat()
  waves.enemies[1].body.takeHit(waves.enemies[1].body.health.current)
  play(.1)
  assert.equal(scene.score, settings.enemies.fighter.points)
})

test('hits take the energy of the plane, a power-up gives some back, and the game is lost when none is left', t => {
  const { scene, play } = createScene(t, [])
  const player = scene.pilots[0].body
  const full = player.health.maximum
  player.takeHit(full * .8)
  scene.powerUp('life', player)
  assert.ok(Math.abs(player.health.current - full * (.2 + rules.repair)) < 1e-9)
  play(1 / 60)
  assert.equal(scene.ui.outro, '')
  player.takeHit(full)
  play(2)
  assert.notEqual(scene.ui.outro, '', 'lost, once the falling plane is seen')
})

test('a bomb shoots down the planes around the player, takes out their rounds, and only so many bombs', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, formation: 'line', count: 3, path: 'straight', x: .5 }])
  play(1.5)
  const player = scene.pilots[0].body
  // they hold just ahead of the player, whatever their path
  for (const { body, flight } of waves.enemies) {
    const { x } = body
    flight.position = () => ({ x, z: player.z - 5 })
    body.z = player.z - 5
  }
  const [near] = waves.enemies
  // rounds it may have fired while flying in are far off, out of the blast; only the one fired here counts
  for (const round of near.body.bullets.projectiles) round.setState('idle')
  near.body.reload.start(0)
  near.body.aimAt(player)
  near.body.shoot()
  player.dropBomb()
  play(1 / 60)
  assert.ok(waves.enemies.every(({ body }) => body.dead))
  assert.ok(near.body.bullets.projectiles.every(round => !round.active))
  player.bombs = 0
  assert.equal(player.dropBomb(), false)
})

test('the boss sways across the upper half with its nose down, and flies away if not shot down in time', t => {
  const { scene, waves, play } = createScene(t, [{ at: 0, enemy: 'boss' }])
  scene.pilots[0].body.shield = Infinity // the boss's fire must not end the game first
  const xs = []
  for (let i = 0; i < 15; i++) {
    play(1)
    xs.push(onScreen(scene, waves.boss.body).x)
  }
  const { y } = onScreen(scene, waves.boss.body)
  assert.ok(y > 0 && y < canvas2d.height / 2, 'in the upper half')
  assert.ok(Math.max(...xs) - Math.min(...xs) > canvas2d.width * .3, 'left and right')
  assert.equal(waves.boss.body.yaw, -Math.PI / 2, 'nose down')
  play(boss.timeLimit - 15)
  assert.ok(waves.boss, 'not before its time')
  play(10)
  assert.equal(waves.boss, undefined, 'up and away')
})

test('the boss is the end of the last stage: the victory comes only after it is down and the plane has landed', async t => {
  loadImages(t)
  const { scene, waves, play } = createScene(t, [{ at: 0, enemy: 'boss' }])
  scene.pilots[0].body.shield = Infinity
  scene.stage = 2
  play(10)
  assert.equal(scene.ui.outro, '', 'no victory while the boss flies')
  waves.boss.body.takeHit(waves.boss.body.health.maximum)
  play(fall.seconds + 1)
  assert.equal(scene.ui.outro, '', 'not before the plane has landed')
  await land(scene, play)
  assert.match(scene.ui.outro, /reached the island of Vis/)
})

test('on an ultrawide screen the plane lands, shows the airfield stop, and takes off when the sirens sound', async t => {
  loadImages(t, { '/scenery/vis/baza.webp': [1536, 1024] })
  const screen = (await import('/core/io/canvas2d.js')).default
  const { width, height } = screen
  t.after(() => Object.assign(screen, { width, height }))
  Object.assign(screen, { width: 3840, height: 1080 })
  const { scene, play } = createScene(t, [])
  scene.pilots[0].body.bombs = 0
  scene.pilots[0].body.takeHit(scene.pilots[0].body.health.maximum / 2)
  await land(scene, play)
  assert.match(scene.ui.message, /take off automatically/)
  assert.ok(scene.pilots[0].body.bombs > 0, 'its bombs are filled')
  assert.equal(scene.pilots[0].body.health.current, scene.pilots[0].body.health.maximum, 'and it is repaired')
  const { x, z } = scene.pilots[0].body
  play(settings.restTime - .2)
  assert.match(scene.ui.message, /take off automatically/, 'the notice remains through the stop')
  assert.deepEqual([scene.pilots[0].body.x, scene.pilots[0].body.z, scene.stage], [x, z, 0], 'it stands on the runway while the player rests')
  play(.4)
  assert.equal(scene.ui.message, 'Sirens! The enemy is attacking the base!')
  for (let i = 0; i < 60 * 5 && scene.pilots[0].body.lift < 1; i++) play(1 / 60)
  assert.equal(scene.pilots[0].body.lift, 1, 'it takes off on its own')
  assert.ok(scene.controllers.includes(scene.pilots[0].keys), 'and is in the player hands again')
  assert.ok(scene.pilots[0].body.shield > 0, 'safe for a while')
  assert.equal(scene.stage, 1, 'the second stage begins')
  assert.equal(scene.waves.schedule, levels[1])
  assert.equal(scene.ui.outro, '')
})

test('in a tall window the plane reaches the end of its landing roll and takes off', async t => {
  loadImages(t, { '/scenery/vis/baza.webp': [1536, 1024] })
  const screen = (await import('/core/io/canvas2d.js')).default
  const { width, height } = screen
  t.after(() => Object.assign(screen, { width, height }))
  Object.assign(screen, { width: 950, height: 1000 })
  const { scene, play } = createScene(t, [])
  await land(scene, play)
  assert.equal(scene.runwayLandings[0].phase, 'rest')
  play(settings.restTime + 2)
  assert.equal(scene.stage, 1)
})

test('the plane is drawn above islands and pickups', t => {
  const { scene } = createScene(t, [])
  const { z } = scene.pilots[0].view.position
  assert.ok(z < scene.ostrvo.position.z && z < scene.zdravlje.position.z)
})

test('enemy rounds spark at the swept impact point, follow that part of the plane and leave no effect after a shielded hit', t => {
  const { scene, waves } = createScene(t, [])
  const enemy = waves.plane('fighter', () => ({ x: 400, y: 100 }))
  const player = scene.pilots[0].body
  const { impacts } = scene.pilots[0].view
  const start = { x: player.x - 20, y: player.y, z: player.z }
  const round = enemy.body.bullets.fire(start, 0, 0, 1000)
  enemy.body.bullets.update(.05, [player])
  assert.equal(player.hitsTaken, 1)
  assert.equal(impacts.bursts.length, 1)
  const offset = { ...impacts.bursts[0] }
  assert.ok(offset.x < 0, 'the hit is on the incoming side, not at the aircraft center')
  assert.equal(offset.z, 0)
  const reused = enemy.body.bullets.fire({ x: player.x + 20, y: player.y, z: player.z }, 0, 0, 1)
  assert.equal(reused, round)
  assert.deepEqual(impacts.bursts[0], offset, 'reusing a bullet does not move its previous impact')
  reused.setState('idle')
  player.shield = 1
  enemy.body.bullets.fire(start, 0, 0, 1000)
  enemy.body.bullets.update(.05, [player])
  assert.equal(impacts.bursts.length, 1)
  player.x += 1
  const marks = []
  const ctx = { globalAlpha: 1, save() {}, restore() {}, fillRect(x, y) {
    marks.push({ x, y })
  } }
  impacts.render(ctx)
  const point = scene.projection.point({ x: player.x + offset.x, y: player.y, z: player.z })
  const averageX = marks.reduce((sum, mark) => sum + mark.x, 0) / marks.length
  assert.ok(Math.abs(averageX - point.x) < 1, 'sparks stay on the struck part while the plane moves')
  impacts.update(1)
  marks.length = 0
  impacts.render(ctx)
  assert.equal(marks.length, 0, 'the local burst ends')
})

test('an airfield never takes away bombs above a full load', t => {
  const { scene } = createScene(t, [])
  scene.pilots[0].body.bombs = 6
  scene.service()
  assert.equal(scene.pilots[0].body.bombs, 6)
})

test('the chosen plane takes its own energy and bombs', t => {
  const { scene } = createScene(t, [])
  // its picture loads later; the plane is equipped at once
  scene.prepare(['breguet'])
  assert.equal(scene.pilots[0].body.health.maximum, durability.lightPlane.health)
  assert.equal(scene.pilots[0].body.bombs, 5)
})

test('the fight flies alike on a wide and a narrow screen: the same sky to fly in and the same blast of a bomb', async t => {
  const screen = (await import('/core/io/canvas2d.js')).default
  const flights = []
  for (const [width, height] of [[3440, 1440], [844, 390]]) {
    Object.assign(screen, { width, height })
    const { scene } = createScene(t)
    const { bounds } = scene.pilots[0].body
    flights.push([bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, scene.pilots[0].body.z - bounds.minZ])
  }
  assert.deepEqual(flights[0], flights[1])
})

/** The Vis scene with two players at one keyboard whose held keys are `held`, flying `schedule`. */
function createTwoPlayerScene(t, schedule = []) {
  const game = createScene(t, schedule)
  const held = new Set()
  game.scene.input.keyboard = { isDown: key => held.has(key), end() {} }
  game.scene.prepare(['spitfire', 'yak'])
  /** Flies `seconds` with the players' keys read each frame, as the game loop reads them. */
  const fly = seconds => {
    for (let i = 0; i < seconds * 60; i++) {
      game.scene.world.handleInput(1 / 60)
      game.play(1 / 60)
    }
  }
  return { ...game, held, fly }
}

test('two players fly side by side, each with his own keys, against tougher enemies', async t => {
  const { leftPlayerKeys, rightPlayerKeys } = await import('/core/io/keys.js')
  const { scene, waves, fly, held } = createTwoPlayerScene(t)
  const [first, second] = scene.pilots.map(pilot => pilot.body)
  assert.equal(first.z, second.z)
  assert.ok(first.x < second.x, 'the first player flies on the left')
  const start = [first.x, second.x]
  held.add(rightPlayerKeys.right)
  fly(.5)
  assert.equal(first.x, start[0], 'the first plane holds')
  assert.ok(second.x > start[1], 'the second flies right on his keys')
  held.clear()
  held.add(leftPlayerKeys.bomb)
  fly(1 / 60)
  assert.equal(first.bombsDropped, 1, 'the left player bombs on his key')
  assert.equal(second.bombsDropped, 0)
  const enemy = waves.plane('fighter', () => ({ x: 400, y: 100 }))
  assert.equal(enemy.body.health.maximum, durability.fighter.health * settings.twoPlayers.enemyHealth)
})

test('enemies aim at the nearest living pilot, and a downed one is out until the airfield, where he comes back', async t => {
  loadImages(t)
  const { scene, waves, play } = createTwoPlayerScene(t, [{ at: 0, path: 'straight', x: .5 }])
  const [first, second] = scene.pilots.map(pilot => pilot.body)
  play(1 / 60)
  const [enemy] = waves.enemies
  // it holds just ahead of the second plane, whatever its path
  enemy.flight.position = () => ({ x: second.x, z: second.z - 10 })
  play(1 / 60)
  assert.ok(enemy.gunner.target === second, 'the nearer one')
  second.takeHit(second.health.maximum)
  play(1 / 60)
  assert.ok(enemy.gunner.target === first, 'once he is down, the other')
  assert.equal(scene.ui.outro, '', 'one plane down does not lose the game')
  play(fall.seconds + .1)
  assert.equal(scene.pilots[1].view.visible, false, 'the wreck is gone')
  enemy.body.takeHit(enemy.body.health.maximum)
  first.shield = Infinity
  await land(scene, play)
  for (let i = 0; i < 60 * (settings.restTime + 5) && scene.stage === 0; i++) play(1 / 60)
  assert.equal(scene.stage, 1, 'the next stage begins')
  assert.ok(second.alive && second.health.current === second.health.maximum, 'the downed pilot flies again, repaired')
  assert.ok(scene.pilots[1].view.visible)
  assert.ok(scene.controllers.includes(scene.pilots[1].keys), 'in his hands')
})

test('the game is lost only when both planes are down', t => {
  const { scene, play } = createTwoPlayerScene(t)
  const [first, second] = scene.pilots.map(pilot => pilot.body)
  first.takeHit(first.health.maximum)
  play(1 / 60)
  assert.equal(scene.session.state, 'running')
  second.takeHit(second.health.maximum)
  play(1)
  assert.equal(scene.session.state, 'running', 'the falling planes are seen first')
  play(1)
  assert.notEqual(scene.session.state, 'running')
})

test('checking two players, each pilot chooses his aircraft in turn, and the second choice starts the flight', t => {
  const { scene } = createScene(t, [])
  scene.ui.screen = 'start'
  const title = document.createElement('h2')
  title.id = 'aircraft-title'
  document.body.append(title)
  t.after(() => title.remove())
  const started = t.mock.method(scene, 'play', () => {})
  scene.handleClick({ target: { name: 'players', value: '2', dataset: {} } })
  assert.equal(title.textContent, 'Pilot 1, choose your aircraft')
  const choose = aircraft => scene.handleClick({ target: { dataset: { aircraft } } })
  choose('yak')
  assert.equal(started.mock.callCount(), 0, 'one choice is not yet a flight')
  assert.equal(title.textContent, 'Pilot 2, choose your aircraft')
  choose('breguet')
  assert.deepEqual(started.mock.calls[0].arguments[0], ['yak', 'breguet'])
})
