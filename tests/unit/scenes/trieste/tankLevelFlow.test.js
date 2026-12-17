import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import { loadImages } from '../../helpers/images.js'
import Health from '/core/gameplay/Health.js'
import { partisanArt } from '/core/actor/soldiers/reinforcementArt.js'
import { partisanWomanDrvar } from '/core/actor/soldiers/partisanWomenArt.js'

test('the complete level keeps scrolling through its stages, ground combat, aircraft passes, pause and the finish, the tank in front', async t => {
  createPageElements()
  const draws = []
  const ctx = { createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, clearRect() {},
    drawImage(...args) {
      draws.push(args)
    }, save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, fill() {}, stroke() {}, ellipse() {} }
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  // asset stand-ins let the real scene finish init without a browser or actual rasterization
  loadImages(t, { '/game-ready/projektili/granata.webp': [32, 8], '/plamen.gif': [75, 98], '-1945.webp': [1536, 1024] })
  const Scene = (await import('/scenes/trieste/Main.js')).default
  const scene = new Scene()
  t.after(() => scene.end())
  await scene.init()
  await scene.prepare()
  assert.match(scene.tankView.art.src, /t34-85-brigade-layers\.webp$/)
  t.mock.method(scene.ui, 'showMessage', () => {})
  // isolate the road's progress from survival skill; weapons and health have their own checks
  scene.player.health = new Health({ maximum: 1_000_000 })
  scene.session.ready()
  scene.session.start()
  const planes = new Set(), kindsByStage = {}, firing = new Set()
  let shots = 0, paused = false, road, roadDistance
  const stagesSeen = []
  const step = 1 / 60
  for (let frame = 0; frame < 12_000 && scene.session.state === 'running'; frame++) {
    if (!paused && scene.cameraX > scene.levelLength / 3) {
      const { cameraX } = scene, { now } = scene.session.clock
      scene.session.pause()
      scene.session.update(2)
      scene.update(2)
      assert.equal(scene.cameraX, cameraX)
      assert.equal(scene.session.clock.now, now)
      scene.session.resume()
      paused = true
    }
    if (scene.vehicleCollisions.blocked) {
      const blocker = [...scene.vehicleCollisions.touching.keys()].find(body => body.alive)
      scene.player.aimAt(blocker)
    }
    if (frame % 72 === 0 && scene.player.shoot()) shots++
    const before = scene.cameraX
    const { blocked } = scene.vehicleCollisions
    scene.player.health.heal(scene.player.health.maximum)
    scene.session.update(step)
    scene.update(step)
    if (blocked)
      assert.equal(scene.cameraX, before, 'a surviving vehicle blocks the road')
    else assert.ok(scene.cameraX > before, 'the road advances when no vehicle blocks the tank')
    if (frame % 120 === 0) {
      draws.length = 0
      scene.route.render()
      const current = draws.filter(draw => draw[0] === scene.route.road).map(draw => draw[1]).join()
      assert.ok(current, 'the restored road is drawn')
      if (road !== undefined && roadDistance !== scene.cameraX) assert.notEqual(current, road, 'the drawn road follows the camera')
      road = current
      roadDistance = scene.cameraX
    }
    for (const { body } of scene.escort.soldiers) if (body.shotsFired > 0) firing.add(body.role)
    const { id } = scene.route.stageAt(scene.cameraX)
    if (stagesSeen.at(-1) !== id) stagesSeen.push(id)
    // the renderer draws a lower layer later, in front
    assert.ok(scene.hostiles.every(({ view }) => view.position.z > scene.playerView.position.z), 'the tank passes in front of the enemies')
    // the planes come in the waves of the stage the column is in
    for (const hostile of scene.hostiles.filter(({ sort }) => sort === 'plane')) {
      if (!planes.has(hostile)) (kindsByStage[id] ??= new Set()).add(hostile.kind)
      planes.add(hostile)
    }
  }
  assert.ok(paused && shots > 100 && planes.size >= 4, `${paused} ${shots} ${planes.size}`)
  assert.deepEqual([...kindsByStage.lika], ['fighter'], 'Lika sends single fighters')
  assert.ok(kindsByStage.trst.has('bomber'), 'the last raid over Trieste is of level bombers')
  assert.ok(['lika', 'senj', 'rijeka'].every(stage => !kindsByStage[stage]?.has('bomber')), 'and they come only there')
  assert.equal(scene.cameraX, scene.levelLength)
  assert.deepEqual([...firing].sort(), ['lmg', 'runner'], 'the escort gives supporting fire during the crossing')
  const arts = scene.escort.soldiers.map(({ view }) => view.art)
  assert.ok(arts.every(art => [...Object.values(partisanArt), partisanWomanDrvar].includes(art)),
    'the level uses the shared prepared partisan art')
  assert.equal(arts.filter(art => art === partisanWomanDrvar).length, 1, 'one of the four is a woman')
  assert.ok(scene.escort.soldiers.every(({ body, view }) => (body.kind.weapon.firearm === 'sten') === (view.art === partisanWomanDrvar)),
    'she fires her Sten, the men their rifles and machine gun')
  for (const { body } of scene.escort.soldiers)
    if (body.role === 'runner' && body.alive) assert.ok(Math.abs(body.x - scene.player.x) < 10, 'the living runners keep up with the tank')
  assert.deepEqual(stagesSeen, ['lika', 'senj', 'rijeka', 'trst'], 'the road runs through its stages in order, to Trieste')
  assert.equal(scene.session.state, 'finished')
  assert.match(scene.ui.outro, /The breakthrough succeeded/)
  scene.end()
  const replay = new Scene()
  t.after(() => replay.end())
  await replay.init()
  await replay.prepare()
  assert.equal(replay.cameraX, 0)
  assert.equal(replay.session.clock.now, 0)
  assert.equal(replay.vehicleCollisions.blocked, false, 'a replay starts without old contacts')
  assert.ok(replay.hostiles.every(hostile => hostile.sort !== 'plane'))
})

test('the road to Trieste spaces its enemies and flies its planes in metres, alike on a narrow and a wide screen', async t => {
  createPageElements()
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  loadImages(t, { '/game-ready/projektili/granata.webp': [32, 8], '/plamen.gif': [75, 98], '-1945.webp': [1536, 1024] })
  const { default: Scene, spacing } = await import('/scenes/trieste/Main.js')
  const { canvas2d } = await import('/core/io/canvas2d.js')
  const gaps = []
  for (const width of [800, 2560]) {
    canvas2d.width = width
    const scene = new Scene()
    t.after(() => scene.end())
    await scene.init()
    await scene.prepare()
    const ground = scene.hostiles.filter(({ sort }) => sort === 'ground').map(({ body }) => body.x)
    gaps.push(ground[1] - ground[0])
    assert.equal(scene.plane('fighter').body.y, spacing.planeHeight)
    const { view: bunker } = scene.hostiles.find(({ sort }) => sort === 'bunker')
    const { view: car } = scene.hostiles.find(({ sort }) => sort === 'ground')
    assert.ok(bunker.position.z > car.position.z, 'the units on the road pass in front of the bunkers')
    assert.ok(scene.farthest('bunker') < ground[0], 'the first vehicle comes behind both bunkers')
    const { body: house } = scene.hostiles.find(({ sort }) => sort === 'bunker')
    assert.equal(house.y - house.size.height / 2, spacing.roadside, 'a bunker stands beside the road, not on it')
  }
  assert.deepEqual(gaps, [spacing.vehicle, spacing.vehicle])
})

test('the plane escorts the column led by the computer tank: it flies within the view and drops its bombs on the road', async t => {
  createPageElements()
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  loadImages(t, { '/game-ready/projektili/granata.webp': [32, 8], '/plamen.gif': [75, 98], '-1945.webp': [1536, 1024] })
  const { default: Scene } = await import('/scenes/trieste/Main.js')
  const scene = new Scene()
  t.after(() => scene.end())
  await scene.init()
  await scene.prepare('plane')
  t.mock.method(scene.ui, 'showMessage', () => {})
  scene.player.health = new Health({ maximum: 1_000_000 })
  scene.tank.health = new Health({ maximum: 1_000_000 })
  const tankX = scene.tank.x
  scene.session.ready()
  scene.session.start()
  const step = 1 / 30
  const live = (seconds, steer = dt => scene.player.climb(dt)) => {
    for (let frame = 0; frame < seconds / step; frame++) {
      steer(step)
      scene.session.update(step)
      scene.update(step)
    }
  }
  live(5)
  const { player, bounds } = scene
  assert.ok(player.alive && !player.isGrounded)
  assert.equal(player.ammo, Infinity, 'its gun never runs out')
  assert.ok(player.y + player.size.height / 2 <= scene.groundLine / scene.projection.pxPerMeter + 1e-9,
    'no higher than the top of the view')
  assert.ok(player.x >= bounds.min && player.x <= bounds.max, 'within the view')
  assert.ok(scene.cameraX > 0, 'the column moves on')
  assert.notEqual(scene.tank, player)
  assert.notEqual(scene.tank.x, tankX, 'the computer drives the tank')
  assert.equal(scene.tank.aimAt({ x: scene.tank.x - 5, y: 1 }), false)
  assert.equal(scene.tank.turretBack, false, 'its turret never turns back')
  const enemy = scene.hostiles.find(({ sort }) => sort === 'ground').body
  const health = enemy.health.current
  scene.bombEnemies({ x: enemy.x, y: 0 })
  assert.ok(enemy.health.current < health, 'a bomb on the road hurts the enemy it reaches')
  assert.ok(enemy.targets.includes(player), 'the enemy rounds hit the plane as they do the tank')
  const rifleman = scene.escort.soldiers[0].body
  assert.ok(enemy.targets.includes(rifleman), 'and the riflemen by the road')
  scene.bombBlast(rifleman)
  assert.ok(rifleman.dead, 'a bomb kills the rifleman it reaches')
  assert.equal(scene.session.state, 'running')
  for (let frame = 0; frame < 300 && !player.wrecked; frame++) live(step, dt => player.dive(dt))
  assert.ok(player.wrecked, 'a plane that touches the road crashes')
  const { cameraX } = scene
  live(1)
  assert.equal(scene.session.state, 'running', 'its wreck is seen before the defeat screen')
  assert.equal(scene.cameraX, cameraX, 'the column halts')
  live(1)
  assert.equal(scene.session.state, 'finished')
})

test('while the tank lives, a reinforcement comes up from behind for each rifleman who falls, and the enemy fires at him', async t => {
  createPageElements()
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  loadImages(t, { '/game-ready/projektili/granata.webp': [32, 8], '/plamen.gif': [75, 98], '-1945.webp': [1536, 1024] })
  const { default: Scene } = await import('/scenes/trieste/Main.js')
  const { escort } = await import('/scenes/trieste/Escort.js')
  const scene = new Scene()
  t.after(() => scene.end())
  await scene.init()
  await scene.prepare()
  scene.tank.health = new Health({ maximum: 1_000_000 })
  const step = 1 / 30
  const live = seconds => {
    for (let frame = 0; frame < seconds / step; frame++) scene.escort.update(step)
  }
  const fallen = scene.escort.soldiers[0].body
  fallen.setState('dead')
  live(escort.reinforce - 1)
  assert.equal(scene.escort.soldiers[0].body, fallen, 'not at once')
  live(2)
  const { body: fresh } = scene.escort.soldiers[0]
  assert.ok(fresh.alive && fresh.role === fallen.role, 'one of the same role takes his place')
  assert.ok(fresh.x < scene.cameraX / scene.projection.pxPerMeter, 'coming up from behind the view')
  assert.ok(scene.partisans.includes(fresh) && !scene.partisans.includes(fallen), 'the enemy fires at him instead')
  scene.tank.setState('dead')
  scene.escort.soldiers[1].body.setState('dead')
  live(escort.reinforce * 2)
  assert.ok(scene.escort.soldiers[1].body.dead, 'none come once the tank is lost')
})

test('two players at one keyboard: the first drives the tank on the left keys, the second flies on the right keys, and the tank goes on without the plane', async t => {
  createPageElements()
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  loadImages(t, { '/game-ready/projektili/granata.webp': [32, 8], '/plamen.gif': [75, 98], '-1945.webp': [1536, 1024] })
  const { default: Scene } = await import('/scenes/trieste/Main.js')
  const scene = new Scene()
  t.after(() => scene.end())
  await scene.init()
  scene.players = 2
  await scene.prepare('tank')
  t.mock.method(scene.ui, 'showMessage', () => {})
  const { tank, partisanPlane: plane, keyboard } = scene
  tank.health = new Health({ maximum: 1_000_000 })
  scene.session.ready()
  scene.session.start()
  const live = seconds => {
    for (let frame = 0; frame < seconds * 30; frame++) {
      scene.session.update(1 / 30)
      scene.handleInput(1 / 30)
      scene.update(1 / 30)
    }
  }
  const { y } = plane
  keyboard.pressed.ArrowUp = true
  keyboard.pressed.KeyA = true
  const tankX = tank.x - scene.cameraX / scene.projection.pxPerMeter
  live(1)
  assert.ok(plane.y > y, 'the second player climbs on the right keys')
  assert.ok(tank.x - scene.cameraX / scene.projection.pxPerMeter < tankX, 'the first drives back on the left keys')
  assert.ok(scene.controls2UI, 'each sees his keys')
  keyboard.reset()
  plane.setState('dead')
  live(8)
  assert.ok(plane.wrecked)
  assert.equal(scene.session.state, 'running', 'the tank goes on without the plane')
  tank.setState('dead')
  live(3)
  assert.equal(scene.session.state, 'finished', 'and the game is lost with the tank')
})

test('two players pick their vehicles in turn, as in Vis: the game starts only once the second has picked the other', async t => {
  createPageElements()
  const ctx = new Proxy({ createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  loadImages(t, { '-1945.webp': [1536, 1024] })
  const { default: Scene } = await import('/scenes/trieste/Main.js')
  const scene = new Scene()
  t.after(() => scene.end())
  await scene.init()
  scene.ui.screen = 'start'
  const play = t.mock.method(scene, 'play', () => {})
  const input = attributes => Object.assign(document.createElement('input'), attributes)
  const tank = input({ id: 'tank', type: 'image' }), plane = input({ id: 'plane', type: 'image' })
  const title = Object.assign(document.createElement('h2'), { id: 'vehicle-title' })
  document.body.append(title)
  t.after(() => title.remove())
  scene.handleClick({ target: input({ type: 'radio', name: 'players', value: '2' }) })
  assert.equal(title.textContent, 'Player 1, choose your vehicle')
  scene.handleClick({ target: plane })
  assert.equal(title.textContent, 'Player 2, choose your vehicle')
  assert.equal(play.mock.callCount(), 0, 'not on the first player\'s pick')
  assert.ok('chosen' in plane.dataset, 'whose picture keeps its frame')
  scene.handleClick({ target: plane })
  assert.equal(play.mock.callCount(), 0, 'the second cannot take the same')
  scene.handleClick({ target: tank })
  assert.deepEqual(play.mock.calls.map(({ arguments: [vehicle] }) => vehicle), ['plane'], 'the first player\'s vehicle leads')
})
