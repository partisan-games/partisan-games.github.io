import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import Turns from '/scenes/uprising/Turns.js'
import { mortar } from '/core/gameplay/bodies/artillery/Mortar.js'
import { crater } from '/scenes/uprising/Terrain.js'
import { loadAtlas } from '../../helpers/atlas.js'
import { hits } from '/core/gameplay/durability.js'

let Scene, placeOrder

before(async() => {
  createPageElements()
  Scene = (await import('/scenes/uprising/Main.js')).default
  ;({ placeOrder } = await import('/scenes/uprising/Battlefield.js'))
})

/**
 * A running Ustanak scene, which the test plays step by step, with the choices of its start screen made: the `tempo`
 * and the players' `mode`.
 */
function createScene(t, { tempo = 'turns', mode = 'jedan-igrac' } = {}) {
  const scene = new Scene()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const screen = document.createElement('div')
  screen.id = 'start-screen'
  screen.innerHTML = `<input type="radio" name="tempo" value="${tempo}" checked>`
  document.body.append(screen)
  scene.prepare(mode)
  screen.remove()
  scene.session.start()
  return scene
}

/**
 * Waits for the flame the house imports on its own: importing the same module here does not finish after it, since
 * the order of two imports is not fixed.
 */
async function flameOf(house) {
  // the house loads its flame on its own; once that module is in, the house has it a few turns later, however busy
  await import('/core/actor/effects/Flame.js')
  for (let turn = 0; !house.flame && turn < 100; turn++) await new Promise(resolve => {
    setImmediate(resolve)
  })
  assert.ok(house.flame, 'the house has its flame')
}

test('only the active artillery side may fire and the turn changes once after settlement', () => {
  const turns = new Turns()
  assert.equal(turns.fire(1), false)
  assert.equal(turns.fire(0), true)
  assert.equal(turns.fire(0), false)
  assert.equal(turns.settle(true), false)
  assert.equal(turns.active, 0)
  assert.equal(turns.settle(false), true)
  assert.equal(turns.active, 1)
  assert.equal(turns.waitForRelease, true)
  assert.equal(turns.settle(false), false)
})

test('the round composes the still backdrop once and keeps drawing the live wind effects', t => {
  const scene = createScene(t)
  const { battlefield } = scene
  let preparations = 0
  const frames = []
  battlefield.picture.getContext = () => ({ createLinearGradient: () => ({ addColorStop() {} }), fillRect() {} })
  battlefield.ctx = { save() {}, restore() {}, drawImage() {} }
  battlefield.ground.render = () => {}
  placeOrder.forEach((id, index) => battlefield.placeAt(index))
  for (const place of battlefield.places) {
    for (const image of place.scenery.images.values())
      Object.defineProperties(image, { complete: { value: true }, naturalWidth: { value: 1 } })
    place.renderPicture = () => {
      preparations++
      return true
    }
    place.renderEffects = (time, wind) => frames.push({ place, time, wind })
  }

  battlefield.startRound()
  battlefield.render()
  battlefield.update(.5)
  battlefield.render()
  assert.equal(preparations, 1)
  assert.equal(frames[1].time - frames[0].time, .5)
  assert.ok(Number.isFinite(frames[1].wind))
  battlefield.startRound()
  battlefield.render()
  assert.equal(preparations, 2)
  assert.notEqual(frames[2].place, frames[1].place)
})

test('every match, also one played again after a started match, opens on Grahovo', t => {
  const order = ['Grahovo, 1941', 'Vilusi, 1941', 'Nikšić area, 1941']
  const title = new Scene()
  title.init()
  title.clear = () => {}
  t.after(() => title.end())
  const { place } = title.battlefield.place
  assert.equal(place.label, order[0])
  const reopened = new Scene()
  reopened.init()
  reopened.clear = () => {}
  t.after(() => reopened.end())
  assert.equal(reopened.battlefield.place.place, place)

  t.mock.method(reopened.gameLoop, 'start', () => {})
  reopened.start()
  assert.equal(reopened.battlefield.place.place, place)
  const next = new Scene()
  next.init()
  next.clear = () => {}
  t.after(() => next.end())
  assert.equal(next.battlefield.place.place.label, order[0])
})

test('the house starts intact without smoke and shells pass through it without a collision', async t => {
  const scene = createScene(t)
  loadAtlas(scene.bunker, 428, 286)
  await flameOf(scene.bunker)
  assert.equal(scene.bunker.alive, true)
  assert.equal(scene.bunker.burning, false)
  assert.equal(scene.bunker.flame.sparks.length, 0)
  for (const gun of scene.guns) assert.equal(gun.targets.includes(scene.bunker), false)
  const point = scene.projection.toWorld({ x: scene.bunker.x - scene.bunker.width / 2 - 10, y: scene.bunker.y })
  const ball = scene.guns[0].shells.fire({ ...point, z: 0 }, 0, 0, 20)
  ball.update(.025)
  assert.equal(ball.firstHit(scene.guns[0].targets), null, 'entering the house does not end flight')
  assert.equal(ball.state, 'flight')
  assert.equal(scene.bunker.alive, true)
})

for (const side of [0, 1]) for (const terrainEnabled of [false, true])
  test(`a nearby shell burst ruins the house once and starts smoke, side ${side}, terrain ${terrainEnabled}`, async t => {
    const scene = createScene(t)
    scene.terrain.enabled = terrainEnabled
    loadAtlas(scene.bunker, 428, 286)
    await flameOf(scene.bunker)
    const die = t.mock.method(scene.bunker, 'die')
    const land = screenX => {
      const { x } = scene.projection.toWorld({ x: screenX, y: 0 })
      const ball = scene.guns[side].shells.fire({ x, y: scene.groundAt(x) + .2, z: 0 }, 0, -Math.PI / 2, 2.5)
      ball.update(.1)
      const impact = ball.firstHit([])
      assert.equal(impact.ground, true)
      ball.strike(impact)
    }
    land(scene.bunker.x + scene.bunker.width / 2 + crater.halfWidth + 20)
    assert.equal(scene.bunker.alive, true, 'a distant burst leaves the house intact')
    const near = scene.bunker.x - scene.bunker.width / 2 - crater.halfWidth + 1
    land(near)
    assert.equal(scene.bunker.dead, true)
    assert.equal(scene.bunker.burning, true)
    assert.equal(scene.bunker.smoky, true)
    scene.bunker.update(.1)
    assert.ok(scene.bunker.flame.sparks.length > 0, 'smoke starts only after destruction')
    land(near)
    assert.equal(die.mock.callCount(), 1)
    scene.finishRound(0)
    assert.deepEqual([...document.querySelectorAll('#modal button')].map(button => button.id), ['next-round'], 'the match goes on; the way out is the pause')
    scene.nextRound()
    assert.equal(scene.children.includes(scene.bunker), false)
    assert.equal(scene.bunker.flame.sparks.length, 0, 'removed first-round scenery leaves no smoke')
  })

test('the scene routes shared keys only to the active human gun', t => {
  const scene = createScene(t)
  scene.vsComputer = false
  scene.turns.waitForRelease = false
  const [own, enemy] = scene.guns
  scene.keyboard.pressed.Space = true
  scene.handleInput(.5)
  assert.equal(own.force, mortar.minForce + mortar.chargeRate * .5)
  assert.equal(enemy.force, mortar.minForce)
  scene.keyboard.pressed.Space = false
  scene.handleInput(.01)
  scene.update(0, 0)
  assert.equal(scene.turns.phase, 'flight')
  scene.keyboard.pressed.Space = true
  scene.handleInput(.5)
  assert.equal(enemy.force, mortar.minForce)
  own.shells.projectiles.forEach(shell => shell.setState('idle'))
  scene.update(.01, .01)
  assert.equal(scene.turns.active, 1)
  assert.equal(scene.ui.message, 'Player 2\'s turn')
  scene.session.update(1.2)
  scene.handleInput(.5)
  assert.equal(enemy.force, mortar.minForce, 'held fire does not transfer to the next player')
  scene.keyboard.pressed.Space = false
  scene.handleInput(.01)
  scene.keyboard.pressed.Space = true
  scene.handleInput(.5)
  assert.equal(enemy.force, mortar.minForce + mortar.chargeRate * .5)
  assert.equal(own.force, mortar.minForce)
})

test('a player can charge and fire while the opening instructions remain visible', t => {
  const scene = createScene(t)
  scene.announceTurn()
  scene.handleInput(0)
  scene.keyboard.pressed.Space = true
  scene.handleInput(.2)
  assert.ok(scene.guns[0].charged)
  assert.equal(scene.crewOf(0).state, 'load', 'the crew loads while fire is held')
  scene.keyboard.pressed.Space = false
  scene.handleInput(0)
  scene.update(0, 0)
  assert.equal(scene.turns.phase, 'flight')
  assert.equal(scene.guns[0].hasActiveShot, true)
  assert.equal(scene.crewOf(0).state, 'attack', 'and fires the shot')
  assert.equal(scene.announcingTurn, true)
  assert.match(scene.ui.messageElement.textContent, /Hold Space/)
})

test('turn announcements inform without blocking play and wait through a pause', t => {
  const scene = createScene(t)
  scene.announceTurn()
  assert.equal(scene.ui.messageElement.querySelector('h3').textContent, 'Your turn')
  assert.match(scene.ui.messageElement.textContent, /Hold Space/)
  assert.equal(scene.canShoot(0), true)
  scene.session.pause()
  scene.session.update(100)
  assert.equal(scene.ui.messageElement.querySelector('h3').textContent, 'Your turn')
  scene.session.resume()
  scene.session.update(5)
  assert.equal(scene.ui.messageElement.textContent, '')
  assert.equal(scene.canShoot(0), true)
  scene.turns.fire(0)
  scene.turns.settle(false)
  scene.announceTurn()
  assert.equal(scene.ui.messageElement.querySelector('h3').textContent, 'Computer\'s turn')
  assert.equal(scene.crewOf(1).state, 'load', 'the computer\'s crew loads')
  assert.equal(scene.canShoot(1), true)
  scene.vsComputer = false
  scene.turns.active = 0
  scene.announceTurn()
  assert.equal(scene.ui.messageElement.querySelector('h3').textContent, 'Player 1\'s turn')
})

test('the opening message is only the turn and how to play; each later round names its 1941 location, later turns omit it', t => {
  const scene = createScene(t)
  t.mock.method(scene.gameLoop, 'start', () => {})
  const labels = new Set(['Grahovo, 1941', 'Vilusi, 1941', 'Nikšić area, 1941'])
  const seen = new Set()
  scene.start()
  for (let round = 0; round < 3; round++) {
    const text = scene.ui.messageElement.textContent
    const location = round ? scene.ui.messageElement.querySelector('p').textContent : null
    if (round) {
      assert.ok(labels.has(location))
      seen.add(location)
      assert.equal(location, scene.battlefield.place.place.label, 'the label belongs to the shown scenery')
    } else {
      assert.ok([...labels].every(label => !text.includes(label)), 'the report, not the opening message, tells the history')
      assert.match(text, /Hold Space/)
    }
    assert.match(scene.ui.messageElement.querySelector('h3').textContent, /turn/)
    assert.equal(scene.canShoot(scene.turns.active), true, 'the announcement does not block the turn')
    scene.session.pause()
    scene.session.update(100)
    assert.equal(scene.ui.messageElement.textContent, text, 'the message waits through a pause')
    scene.session.resume()
    scene.session.update(5)
    assert.equal(scene.ui.messageElement.textContent, '')
    scene.announceTurn()
    assert.equal(scene.ui.messageElement.querySelector('p'), null, 'ordinary turns do not repeat the location')
    if (round < 2) {
      scene.finishRound(round)
      scene.nextRound()
    }
  }
  assert.equal(seen.size, 2, 'the two later rounds are fought at two other places')
})

test('round transitions preserve scores, alternate opening sides and cancel old impacts and input', t => {
  const scene = createScene(t)
  scene.vsComputer = false
  const [own, enemy] = scene.guns
  scene.turns.active = 1
  enemy.launch()
  const [shell] = enemy.shells.projectiles
  shell.update(0)
  shell.strike({ target: own, time: 0 })
  own.force = 70
  enemy.setState('dead')
  scene.update(0, 0)
  assert.deepEqual(scene.score, [1, 0])
  assert.equal(scene.session.state, 'running')
  assert.equal(scene.ui.outro, '')
  assert.equal(scene.ui.screen, 'round')
  assert.equal(scene.canShoot(0), false)
  scene.update(1, 1)
  assert.deepEqual(scene.score, [1, 0], 'the round is counted only once')
  scene.keyboard.pressed.Space = true
  scene.nextRound()
  assert.equal(scene.round, 2)
  assert.equal(scene.turns.active, 1)
  assert.equal(scene.turns.waitForRelease, true)
  assert.equal(scene.keyboard.isDown({ codes: ['Space'] }), false)
  assert.equal(scene.ai.nextForce, null)
  assert.equal(scene.children.includes(own), false, 'the guns of the last round are gone')
  assert.equal(scene.guns[0].charged, false)
  scene.update(2, 2)
  assert.equal(scene.guns[0].health.current, scene.guns[0].health.maximum, 'an old impact cannot damage the new round')
  assert.equal(scene.guns[1].health.current, scene.guns[1].health.maximum)
  scene.guns[0].setState('dead')
  scene.update(0, 0)
  assert.deepEqual(scene.score, [1, 1])
  scene.nextRound()
  assert.equal(scene.round, 3)
  assert.equal(scene.turns.active, 0)
  scene.guns[1].setState('dead')
  scene.update(0, 0)
  assert.equal(scene.session.state, 'finished')
  assert.match(scene.ui.outro, /Player 1 wins the match/)
  assert.deepEqual(scene.score, [2, 1])
  scene.nextRound()
  scene.update(0, 0)
  assert.equal(scene.round, 3)
  assert.deepEqual(scene.score, [2, 1])
})

test('two computer round wins end the match with a defeat', t => {
  const scene = createScene(t)
  for (let i = 0; i < 2; i++) {
    scene.guns[0].setState('dead')
    scene.update(0, 0)
    if (i === 0) scene.nextRound()
  }
  assert.deepEqual(scene.score, [0, 2])
  assert.match(scene.ui.outro, /Game over/)
  assert.match(scene.ui.outro, /Computer wins the match/)
  assert.equal(scene.canShoot(1), false)
})

test('both guns and their crews stand on one ground that the shots dig, and a new round levels it', t => {
  const scene = createScene(t)
  assert.equal(scene.terrain.view, scene.battlefield.ground)
  const crew = scene.crewOf(1)
  const feet = () => crew.y - crew.size.height / 2
  assert.equal(feet(), 0)
  scene.terrain.blast(scene.projection.point(crew).x)
  for (let i = 0; i < 30; i++) scene.update(1 / 30, 0)
  assert.ok(Math.abs(feet() - scene.groundAt(crew.x)) < 1e-9)
  assert.ok(feet() < 0, 'it fell into the crater')

  scene.finishRound(0)
  scene.nextRound()
  assert.equal(scene.groundAt(crew.x), 0)
  assert.deepEqual(scene.battlefield.ground.cuts, [])
  assert.equal(scene.crewOf(1).y - scene.crewOf(1).size.height / 2, 0)
})

for (const windEnabled of [false, true])
  for (const terrainEnabled of [false, true])
    test(`wind=${windEnabled} and terrain=${terrainEnabled} affect a landing independently and survive a new round`, t => {
      const scene = createScene(t)
      scene.vsComputer = false
      scene.wind.enabled = windEnabled
      scene.terrain.enabled = terrainEnabled
      scene.wind.strength = .3

      // left of the hill, on level ground
      const ball = scene.guns[0].shells.fire({ x: 5, y: .25, z: 0 }, 0, -Math.PI / 2, 2.5)
      ball.update(.1)
      ball.strike(ball.firstHit([]))
      assert.equal(ball.state, 'burst', 'the shot really reached the ground')
      assert.equal(scene.terrain.heightAt(200) > scene.terrain.floorY, terrainEnabled)
      // landing stops the ball; its swept path keeps the drift before it
      const drift = ball.path.end.x - ball.path.start.x
      if (windEnabled) assert.ok(drift > 0)
      else assert.ok(Math.abs(drift) < 1e-9)

      scene.finishRound(0)
      scene.nextRound()
      assert.equal(scene.wind.enabled, windEnabled)
      assert.equal(scene.terrain.enabled, terrainEnabled)
      assert.equal(scene.terrain.heightAt(200), scene.terrain.floorY)
      assert.deepEqual(scene.score, [1, 0])
      assert.equal(scene.round, 2)
    })

test('the uprising duels with mortars, each with its own crew drawn', async t => {
  const { default: Mortar } = await import('/core/gameplay/bodies/artillery/Mortar.js')
  const { default: MortarCrewSprite } = await import('/core/actor/soldiers/MortarCrewSprite.js')
  const scene = createScene(t)
  assert.ok(scene.guns.every(gun => gun instanceof Mortar))
  assert.ok(scene.roundObjects.some(view => view instanceof MortarCrewSprite))
  assert.ok(scene.guns[0].targets.includes(scene.guns[1]) && scene.guns[1].targets.includes(scene.guns[0]))
})

test('each side has its skirmisher kneeling and firing toward the other, the Italian in his own uniform', async t => {
  const { default: SideSoldierSprite } = await import('/core/actor/soldiers/SideSoldierSprite.js')
  const { italianRiflemanViews } = await import('/core/actor/soldiers/uprisingArt.js')
  const scene = createScene(t)
  const [partisan, italian] = scene.skirmishers
  assert.ok(partisan.x < scene.guns[1].x && italian.x > scene.guns[0].x)
  assert.ok(Math.cos(partisan.yaw) > 0 && Math.cos(italian.yaw) < 0, 'they face each other')
  assert.ok(scene.skirmishers.every(soldier => soldier.state === 'attack'))
  const views = scene.roundObjects.filter(view => view instanceof SideSoldierSprite)
  assert.deepEqual(views.map(view => view.art === italianRiflemanViews.side), [false, true], 'the Italian is drawn as the Italian rifleman')
})

test('the duel tells the player to destroy the enemy mortar', t => {
  const scene = createScene(t)
  scene.start()
  assert.match(scene.ui.messageElement.textContent, /Destroy the enemy mortar\. Hold Space to charge, release to fire\./)
})

test('a hill rises between the mortars, which stand on level ground', async t => {
  const scene = createScene(t)
  const { viewport } = await import('/core/io/canvas2d.js')
  // the field is drawn at 40 px a metre, in the middle of what the screen shows
  const middle = viewport.width / 2 / 40
  const heights = Array.from({ length: 41 }, (_, i) => scene.groundAt(middle + (i - 20) * .25))
  assert.ok(Math.abs(Math.max(...heights) - 1.8) < .1, 'a hill about 1.8 m high')
  assert.notEqual(heights[10], heights[30], 'its two sides unlike each other, as a natural mound')
  assert.equal(scene.groundAt(scene.guns[0].x), 0, 'the mortars stand on level ground')
})

test('the mortars stand as far apart on a narrow, a wide and a tall screen, closer on a phone, the field shown whole', async t => {
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  for (const [width, height, field] of [[1024, 768, 48], [3440, 1440, 48], [844, 390, 24]]) {
    Object.assign(canvas2d, { width, height })
    const scene = createScene(t)
    const [left, right] = scene.guns
    assert.ok(Math.abs(right.x - left.x - (field - 2 * 3.75)) < 1e-9, `${width}×${height}`)
    assert.ok(left.x * 40 >= 0 && right.x * 40 <= viewport.width, 'both on the screen')
  }
})

test('on a phone lying sideways the crews stand above the touch controls and the lowest shot still rises over its own men', async t => {
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  const { width, height } = canvas2d
  t.after(() => Object.assign(canvas2d, { width, height }))
  // the arrows' two rows of buttons, at most 60 px each with 4 px between, 16 px from the bottom edge of the screen
  const controlsHeight = 16 + 2 * 60 + 4
  for (const [screenWidth, screenHeight] of [[844, 390], [740, 360], [915, 412]]) {
    Object.assign(canvas2d, { width: screenWidth, height: screenHeight })
    for (const side of [0, 1]) for (const strength of ['minForce', 'maxForce']) {
      const scene = createScene(t)
      const controlsTop = viewport.height - controlsHeight / viewport.scale
      const feet = scene.projection.point(scene.crewOf(side)).y
      assert.ok(feet < controlsTop, `${screenWidth}×${screenHeight}: feet at ${feet.toFixed(0)}, controls from ${controlsTop.toFixed(0)}`)
      scene.turns.active = side
      const gun = scene.guns[side]
      gun.elevation = mortar.lowest
      gun.force = gun.settings[strength]
      assert.ok(gun.launch())
      for (let i = 0; i < 30 && gun.hasActiveShot; i++) scene.update(1 / 30, 0)
      assert.ok(scene.crewOf(side).alive && scene.skirmishers[side].alive, `side ${side}, ${strength}`)
    }
  }
})

test('on a phone a shot that hits the enemy flies above the screen, shown by an arrow at the top edge under it', async t => {
  const { canvas2d } = await import('/core/io/canvas2d.js')
  const { default: ShellMarkers } = await import('/scenes/uprising/ShellMarkers.js')
  const { width, height } = canvas2d
  t.after(() => Object.assign(canvas2d, { width, height }))
  Object.assign(canvas2d, { width: 844, height: 390 })
  const scene = createScene(t)
  scene.wind.enabled = false
  const [gun, enemy] = scene.guns
  const markers = scene.children.find(child => child instanceof ShellMarkers)
  gun.force = gun.forceFor(enemy)
  assert.ok(gun.force >= gun.settings.minForce && gun.force <= gun.settings.maxForce, 'the hit is within the force')
  const health = enemy.health.current
  assert.ok(gun.launch())
  let marked = false
  for (let i = 0; i < 150 && gun.hasActiveShot; i++) {
    scene.update(1 / 30, 0)
    const [shell] = gun.shells.projectiles
    if (shell.active && scene.projection.point(shell).y < 0)
      marked ||= markers.places.some(x => Math.abs(x - scene.projection.point(shell).x) < 1e-9)
  }
  assert.ok(marked, 'an arrow stood under the shell above the screen')
  assert.ok(enemy.health.current < health, 'the shot hit')
  assert.equal(markers.places.length, 0, 'no arrow once the shell is down')
})

test('a bomb that meets an airplane bursts on it in the air and fells it, digging no crater', t => {
  const scene = createScene(t)
  const [flyby] = scene.flybys
  flyby.pass()
  const { plane } = flyby
  Object.assign(plane, { x: 10, y: 8 })
  const ground = scene.groundAt(plane.x)
  const [gun] = scene.guns
  gun.shells.fire({ x: plane.x, y: plane.y - 2, z: gun.z }, 0, Math.PI / 2, 20)
  const [shell] = gun.shells.projectiles
  for (let step = 0; step < 20 && shell.active; step++) gun.shells.update(.02, gun.targets)
  assert.equal(plane.alive, false, 'the airplane is felled')
  assert.ok(shell.y > ground + 3, 'the bomb burst in the air')
  assert.equal(scene.groundAt(plane.x), ground, 'no crater under it')
})

test('a felled plane crashes and its wreck stays on the field, that plane not coming again until the next round', t => {
  const scene = createScene(t)
  const [flyby] = scene.flybys
  flyby.pass()
  const { plane } = flyby
  plane.x = 30
  flyby.target.takeHit()
  for (let step = 0; step < 900 && !plane.settled; step++) {
    flyby.update(1 / 30)
    plane.update(1 / 30)
  }
  assert.ok(plane.crashed && plane.settled, 'the wreck lies on the ground')
  assert.ok(plane.x > 0, 'on the field')
  flyby.chance = 1
  for (let second = 0; second < 5; second++) flyby.update(1)
  assert.equal(flyby.plane, plane, 'no new pass while its wreck lies there')
  scene.roundWinner = 0
  scene.nextRound()
  assert.equal(flyby.plane, null, 'the next round clears the wreck')
  assert.ok(!scene.children.includes(plane))
})

test('in real time two players fire at once, the second with the arrows and Enter, each again once its shot is over', t => {
  const scene = createScene(t, { tempo: 'real-time', mode: 'dva-igraca' })
  assert.equal(scene.realTime, true)
  const [own, enemy] = scene.guns
  scene.keyboard.pressed.Space = scene.keyboard.pressed.Enter = true
  scene.handleInput(.5)
  scene.keyboard.pressed.Space = scene.keyboard.pressed.Enter = false
  scene.handleInput(.01)
  assert.equal(own.hasActiveShot && enemy.hasActiveShot, true, 'both shots fly at once')
  scene.keyboard.pressed.Space = true
  scene.handleInput(.5)
  scene.keyboard.pressed.Space = false
  scene.handleInput(.01)
  assert.equal(own.shotsFired, 1, 'no second shot while the first flies')
  own.shells.projectiles.forEach(shell => shell.setState('idle'))
  scene.keyboard.pressed.Space = true
  scene.handleInput(.5)
  scene.keyboard.pressed.Space = false
  scene.handleInput(.01)
  assert.equal(own.shotsFired, 2)
})

test('in real time the computer fires without waiting for the player, and again after its shot has fallen', t => {
  const scene = createScene(t)
  scene.realTime = true
  const enemy = scene.guns[1]
  scene.session.update(1.3)
  scene.update(0, 0)
  assert.equal(enemy.shotsFired, 1)
  enemy.shells.projectiles.forEach(shell => shell.setState('idle'))
  scene.update(0, 0)
  scene.session.update(1.3)
  scene.update(0, 0)
  assert.equal(enemy.shotsFired, 2)
})

test('even the lowest shot of a mortar rises over its own men, at the least and the most force', t => {
  for (const side of [0, 1]) for (const force of [mortar.minForce, mortar.maxForce]) {
    const scene = createScene(t)
    scene.turns.active = side
    const gun = scene.guns[side]
    gun.elevation = mortar.lowest
    gun.force = force
    assert.ok(gun.launch())
    for (let i = 0; i < 30 && gun.hasActiveShot; i++) scene.update(1 / 30, 0)
    assert.ok(scene.crewOf(side).alive && scene.skirmishers[side].alive, `side ${side}, force ${force}`)
  }
})

test('a shell kills the men of either side; a fallen crewman is relieved, and a side with nobody left loses the round', t => {
  const scene = createScene(t)
  const [own, enemy] = scene.guns
  const skirmisher = scene.skirmishers[1]
  for (const man of [scene.crewOf(1), skirmisher]) assert.ok(own.targets.includes(man) && enemy.targets.includes(man))
  scene.crewOf(1).takeHit(hits.shell75.damage)
  scene.update(0, 0)
  assert.equal(scene.canShoot(1), false, 'the mortar is silent without its crewman')
  assert.equal(skirmisher.state, 'standUp', 'the skirmisher leaves his post for the mortar')
  assert.equal(scene.roundWinner, null)
  assert.equal(enemy.health.current, enemy.health.maximum, 'a fallen man costs the mortar nothing')
  for (const man of scene.reliefs[1].reserves) man.takeHit(hits.shell75.damage)
  skirmisher.takeHit(hits.shell75.damage)
  scene.update(0, 0)
  assert.equal(scene.roundWinner, 0)
})
