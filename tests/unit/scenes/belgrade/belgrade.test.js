import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

let Otpisani, streets

before(async() => {
  createPageElements()
  ;({ default: Otpisani } = await import('/scenes/belgrade/Main.js'))
  ;({ default: streets } = await import('/scenes/belgrade/streets.js'))
})

/** A running scene whose chances all come out as `chance`: below .7 a German lies in wait, above it one crosses. */
function createScene(t, chance) {
  t.mock.method(Math, 'random', () => chance)
  const scene = new Otpisani()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  scene.session.start()
  return scene
}

const target = () => document.createElement('div')
/** Every bottle in flight lands now. */
const land = scene => [...scene.thrown].forEach(bottle => bottle.update(1))
/** A click at the screen point of the world point `x`, `y`. */
const shoot = (scene, x, y) => scene.handleClick({ target: target(), pageX: x - scene.cameraX, pageY: y })

test('a German crossing the street walks in from the edge of the view for a while, then fires until he is shot', t => {
  const scene = createScene(t, .9)
  const [{ body: occupier, view }] = scene.occupiers
  assert.equal(view.view.x, scene.cameraX + 60, 'he comes in at the left edge of the view')
  assert.equal(occupier.forward, 1, 'he walks into the view')
  const { walkTime } = scene.walks.get(occupier)
  scene.update(walkTime - .05, 0)
  assert.equal(occupier.state, 'move')
  scene.update(.1, 0)
  assert.equal(occupier.state, 'attack')
  scene.update(occupier.kind.weapon.interval, 0)
  assert.ok(scene.energija < 100, 'his round hits the player')
  for (const { body } of scene.occupiers) body.setState('dead')
  const health = scene.energija
  scene.update(1, 0)
  assert.equal(scene.energija, health)
})

test('a German behind cover rises, aims, fires, and is hit only above the cover, or hides again', t => {
  const scene = createScene(t, .1)
  const sandbags = streets[0].spots.find(spot => spot.opening && spot.opening.top === undefined)
  scene.cameraX = sandbags.from * scene.scale - 100
  scene.ambush(sandbags)
  const { body, view: shown } = scene.occupiers.at(-1)
  assert.equal(shown.sunk, 1, 'he starts hidden')
  scene.update(.3, 0)
  assert.equal(shown.sunk, 0, 'he has risen')
  const { aim, exposed } = scene.ambushes.get(body)
  scene.update(aim, 0)
  assert.equal(body.state, 'attack')
  const { view } = shown
  shoot(scene, view.x, shown.opening.bottom + 5)
  assert.equal(body.alive, true, 'the cover takes a shot below its top')
  scene.update(exposed, 0)
  assert.equal(scene.occupiers.some(occupier => occupier.body === body), false, 'unhurt, he hides again')
})

test('a German in a window rises from its sill, and is hit only inside the window', t => {
  const scene = createScene(t, .1)
  const window = streets[0].spots.find(spot => spot.opening?.top !== undefined)
  scene.cameraX = Math.max(0, window.from * scene.scale - 100)
  scene.ambush(window)
  const { body, view: shown } = scene.occupiers.at(-1)
  const { opening, view } = shown
  assert.equal(shown.sunk, 1, 'he starts below the sill')
  scene.update(.3, 0)
  assert.equal(shown.sunk, 0, 'he has risen')
  assert.ok(view.y - view.height / 2 < opening.bottom && view.y - view.height / 2 > opening.top, 'his head is in the window')
  shoot(scene, view.x, opening.bottom + 5)
  assert.equal(body.alive, true, 'the wall under the sill takes the shot')
  shoot(scene, opening.right + 2, opening.bottom - 10)
  assert.equal(body.alive, true, 'so does the wall beside the window')
  shoot(scene, view.x, (opening.bottom + view.y - view.height / 2) / 2)
  assert.equal(body.dead, true, 'a shot inside the window hits him')
})

test('each German in the lineup falls to a shot in the chest two times in three, crossing or in hiding', t => {
  for (const chance of [.9, .1]) {
    const scene = createScene(t, chance)
    scene.dodajNeprijatelja()
    scene.dodajNeprijatelja()
    scene.update(.3, 0)
    // the chest is two thirds of the way up the figure, whose feet are at the bottom of its picture
    const chests = scene.occupiers.map(({ body, view: shown }) => {
      const view = shown.view ?? shown
      const feet = view.y + view.height / 2
      return { body, name: view.constructor.name, shoot: () => shoot(scene, view.x, feet - (view.targetHeight ?? view.height) * .65) }
    })
    // Germans crossing from one edge overlap, so a shot at one may fell his neighbour too
    Math.random.mock.mockImplementation(() => .7)
    for (const { body, name, shoot: chest } of chests) {
      chest()
      assert.equal(body.dead, false, `${name} lives through a shot in three`)
    }
    Math.random.mock.mockImplementation(() => .6)
    for (const { body, name, shoot: chest } of chests) {
      chest()
      assert.equal(body.dead, true, `${name} falls when shot in the chest`)
    }
  }
})

test('the new gunners fire from doorways and cover, then stop after a hit', async t => {
  const { submachineViews, coveredGunnerViews } = await import('/core/actor/soldiers/frontEnemyArt.js')
  const arts = { submachineGunner: submachineViews.front, machineGunner: coveredGunnerViews.front }
  const scene = createScene(t, .1)
  const door = streets[0].spots.find(spot => !spot.opening && spot.from > 60)
  const cover = streets[0].spots.find(spot => spot.opening && spot.opening.top === undefined)
  for (const [spot, kind] of [[door, 'submachineGunner'], [cover, 'machineGunner']]) {
    scene.cameraX = Math.max(0, spot.from * scene.scale - 100)
    scene.ambush(spot)
    // The first enemy in each rotation remains a rifleman.
    if (scene.occupiers.at(-1).view.view.art !== arts[kind]) scene.ambush(spot)
    const { body, view: shown } = scene.occupiers.at(-1)
    const { view } = shown
    assert.equal(view.art, arts[kind])
    assert.equal(view.animation.name, 'aim', 'he rises aiming')
    assert.equal(body.shotsFired, 0)
    const { aim } = scene.ambushes.get(body)
    const energy = scene.energija
    scene.update(aim + .01, 0)
    scene.update(.3, 0)
    assert.equal(view.animation.name, 'attack')
    assert.ok(body.shotsFired > 0)
    assert.ok(scene.energija < energy)
    const chest = view.y + view.height / 2 - view.targetHeight * .65
    shoot(scene, view.x, chest)
    assert.equal(body.dead, true)
    scene.lieInWait(0)
    assert.ok(scene.occupiers.some(occupier => occupier.body === body), 'a drawn fall remains in the street')
  }
})

test('the street slides to its end; once its Germans have fallen the next street begins, and after the last the win', t => {
  const scene = createScene(t, .9)
  scene.update(1, 0)
  assert.ok(scene.cameraX > 0, 'the street slides by')
  scene.update(10000, 0)
  assert.equal(scene.cameraX, scene.background.length, 'it stops at its end')
  for (let index = 1; index < streets.length; index++) {
    scene.fallen = streets[index - 1].quota
    scene.update(0, 0)
    assert.equal(scene.stageIndex, index)
    assert.equal(scene.cameraX, 0)
    assert.equal(scene.fallen, 0)
  }
  scene.fallen = streets.at(-1).quota
  scene.update(0, 0)
  assert.ok(scene.ui.outro, 'the last street won is the victory')
})

test('the Panzer crosses the street, blocks bullets, and a Molotov cocktail stops it and burns it out', async t => {
  const { burnTime } = await import('/core/actor/vehicles/CrossingVehicle.js')
  const scene = createScene(t, .9)
  scene.update(8, 0)
  assert.equal(scene.tank, null)
  scene.update(1, 0)
  const { tank } = scene
  const start = tank.x
  scene.update(1, 0)
  assert.ok(tank.x > start)
  const height = tank.sprite.height * tank.pixelsPerMeter
  const y = tank.feet - height / 3
  shoot(scene, tank.x, y)
  const whole = tank.health.maximum
  assert.equal(tank.health.current, whole)
  const molotovButton = document.createElement('button')
  molotovButton.setAttribute('data-molotov', '')
  scene.handleClick({ target: molotovButton })
  assert.equal(scene.molotovArmed, true)
  shoot(scene, tank.x, y)
  assert.equal(tank.burning, false, 'the bottle is still in the air')
  const { poeni } = scene
  land(scene)
  assert.equal(scene.molotovArmed, false)
  assert.equal(scene.molotovs, 2)
  assert.equal(tank.burning, true)
  assert.equal(tank.crewPose.crewName, 'hit', 'the commander looking out falls with it')
  assert.equal(scene.poeni, poeni + 3)
  const stopped = tank.x
  tank.update(burnTime / 2)
  assert.equal(tank.x, stopped, 'set alight, it stops')
  assert.ok(tank.health.current < whole && !tank.destroyed, 'it burns for a while')
  scene.handleAuxClick({ target: target(), button: 2, pageX: tank.x - scene.cameraX, pageY: y, preventDefault() {} })
  land(scene)
  assert.equal(scene.poeni, poeni + 3, 'a burning tank scores once')
  tank.update(burnTime / 2)
  assert.equal(tank.destroyed, true)
  assert.equal(tank.burning, false, 'its wreck is cold')
  assert.equal(scene.fallen, 0, 'tank is outside the infantry quota')
  tank.update(1)
  assert.equal(tank.x, stopped)
  scene.startStage(1)
  assert.ok(!scene.children.includes(tank))
  assert.equal(scene.molotovs, 3)
})

test('a bullet in the commander looking out of the Panzer fells him as one German, and the tank drives on', async t => {
  const { default: art } = await import('/core/actor/advanceArt.js')
  const { advanceHeight } = await import('/core/actor/AdvanceSprite.js')
  const scene = createScene(t, .9)
  scene.update(9, 0)
  const { tank } = scene
  const { crewAnchor, anchor, standingPixels } = art.tank
  const hull = tank.pixelsPerMeter * advanceHeight.tank / standingPixels
  const head = tank.pixelsPerMeter * advanceHeight.commander / art.commander.standingPixels * 40
  const x = tank.x + tank.direction * (crewAnchor.x - anchor.x) * hull
  const y = tank.feet + (crewAnchor.y - anchor.y) * hull - head
  const { poeni, fallen } = scene
  shoot(scene, x, y)
  assert.equal(scene.fallen, fallen + 1)
  assert.equal(scene.poeni, poeni + 1)
  assert.equal(tank.health.current, tank.health.maximum)
  assert.equal(tank.crewPose.crewName, 'hit')
  shoot(scene, x, y)
  assert.equal(scene.fallen, fallen + 1, 'he falls once')
  const start = tank.x
  tank.update(1)
  assert.ok(tank.x > start, 'the tank drives on')
  assert.equal(tank.crewPose.crewName, 'dead')
})

test('shooting a supply crate opens it once and replenishes ammunition and Molotov cocktails', t => {
  const scene = createScene(t, .9)
  const [crate] = scene.crates
  scene.cameraX = 20
  scene.ammunition = 5
  scene.molotovs = 0
  shoot(scene, crate.x, crate.feet + 2)
  assert.equal(crate.state, 'closed')
  assert.equal(scene.ammunition, 4)
  const y = crate.feet - 15 * scene.scale
  shoot(scene, crate.x, y)
  assert.equal(crate.state, 'open')
  assert.equal(scene.ammunition, 15)
  assert.equal(scene.molotovs, 1)
  shoot(scene, crate.x, y)
  assert.equal(scene.ammunition, 14)
  assert.equal(scene.molotovs, 1)
  scene.startStage(1)
  assert.ok(!scene.children.includes(crate))
  assert.ok(scene.crates.every(({ state }) => state === 'closed'))
})

test('an empty weapon reloads after a delay so the last crate cannot end the stage early', t => {
  const scene = createScene(t, .9)
  scene.ammunition = 1
  shoot(scene, 10, 10)
  assert.equal(scene.ammunition, 0)
  const [crate] = scene.crates
  shoot(scene, crate.x, crate.feet - 10)
  assert.equal(crate.state, 'closed')
  scene.update(.5, 0)
  assert.equal(scene.ammunition, 0)
  scene.update(2, 0)
  assert.equal(scene.ammunition, 24)
})

test('a Molotov cocktail flies in an arc from the bottom of the screen, then fells the Germans round where it lands, behind cover too, but not those farther off', async t => {
  const scene = createScene(t, .1)
  const sandbags = streets[0].spots.find(spot => spot.opening && spot.opening.top === undefined && spot.to - spot.from > 150)
  scene.cameraX = sandbags.from * scene.scale - 100
  scene.ambush(sandbags)
  scene.update(.3, 0)
  const near = scene.occupiers.at(-1)
  const { view } = near.view
  const metre = view.height / near.body.size.height
  const far = scene.occupiers.find(({ body, view: shown }) => body !== near.body
    && Math.abs((shown.view ?? shown).x - view.x) > 3 * metre)
  scene.handleAuxClick({ button: 2, target: target(), preventDefault() {},
    pageX: view.x + metre - scene.cameraX, pageY: near.view.opening.bottom + 5 })
  assert.equal(near.body.alive, true, 'the bottle flies before it shatters')
  const [bottle] = scene.thrown
  const { flight } = await import('/core/actor/effects/ThrownMolotov.js')
  bottle.update(flight.duration / 2)
  const middle = bottle.at(.5), straight = (bottle.from.y + bottle.to.y) / 2
  assert.ok(middle.y < straight, 'it flies in an arc above the straight way')
  assert.equal(near.body.alive, true)
  bottle.update(flight.duration / 2)
  assert.equal(scene.thrown.size, 0)
  assert.equal(near.body.dead, true, 'a metre off, below the top of his cover')
  if (far) assert.equal(far.body.alive, true)
  assert.equal(scene.molotovs, 2)
  assert.equal(scene.fallen, 1)
})

test('on Terazije an armoured car and by Kalemegdan a half-track cross instead, shrug off bullets and burn out after one Molotov cocktail', async t => {
  const { default: CrossingArmoredCar } = await import('/core/actor/vehicles/CrossingArmoredCar.js')
  const { burnTime } = await import('/core/actor/vehicles/CrossingVehicle.js')
  for (const stage of [1, 2]) {
    const scene = createScene(t, .9)
    scene.startStage(stage)
    scene.update(9.5, 0)
    const { tank: car } = scene
    assert.ok(car instanceof CrossingArmoredCar, `stage ${stage}`)
    const start = car.x
    scene.update(.5, 0)
    assert.notEqual(car.x, start, 'it drives across')
    const y = car.feet - car.height / 3
    shoot(scene, car.x, y)
    assert.equal(car.destroyed, false, 'a bullet glances off')
    scene.handleAuxClick({ target: target(), button: 2, pageX: car.x - scene.cameraX, pageY: y, preventDefault() {} })
    land(scene)
    assert.equal(car.burning, true, 'one bottle sets it alight')
    const stopped = car.x
    car.update(burnTime)
    assert.equal(car.destroyed, true)
    assert.equal(car.x, stopped)
  }
})

test('a crossing vehicle fires at the player only while in sight, costs him less than half on its way, and stops once wrecked', t => {
  for (const stage of [0, 1, 2]) {
    const scene = createScene(t, .9)
    scene.startStage(stage)
    for (const { body } of scene.occupiers) body.setState('dead')
    const health = () => scene.energija
    scene.update(9, 0)
    const vehicle = scene.tank
    assert.ok(vehicle, `stage ${stage}`)
    const start = health()
    let crossing = 0
    while (scene.tank === vehicle && crossing < 60) {
      for (const { body } of scene.occupiers) body.setState('dead')
      scene.update(.1, 0)
      crossing += .1
    }
    const lost = start - health()
    assert.ok(lost > 0, `it fires: stage ${stage}`)
    assert.ok(lost < 50, `it costs less than half: ${lost}`)
  }
  const scene = createScene(t, .9)
  scene.update(9.5, 0)
  const { tank } = scene
  tank.health.damage(tank.health.current)
  const left = scene.energija
  for (let i = 0; i < 50; i++) tank.update(.1)
  assert.equal(scene.energija, left, 'a wreck fires no more')
})

test('every kind of German is drawn as tall as a man 1.8 m standing where he is, in a doorway or a window alike', t => {
  const scene = createScene(t, .9)
  const standingHeight = 180
  for (const spot of scene.stage.spots) {
    const man = spot.man * scene.scale
    for (const kind of ['rifleman', 'sentry', 'submachineGunner', 'nemac']) {
      const { view } = scene.occupierAt(spot, spot.from, kind)
      const drawn = kind === 'nemac' ? standingHeight * view.scale : view.height
      assert.ok(Math.abs(drawn - man) < .5, `${kind} is ${drawn} px where a man is ${man} px`)
    }
  }
})

test('the music starts with the first thing the player does, a right-click throw or the Molotov button too', t => {
  for (const act of [
    scene => scene.handleAuxClick({ target: target(), button: 2, pageX: 100, pageY: 100, preventDefault() {} }),
    scene => {
      const button = document.createElement('button')
      button.setAttribute('data-molotov', '')
      scene.handleClick({ target: button })
    },
  ]) {
    const scene = createScene(t, .9)
    assert.equal(scene.audio.desired, false)
    act(scene)
    assert.equal(scene.audio.desired, true)
  }
})

test('once a street a Red Army T-34 crosses the other way, fells up to three Germans in sight for the player, and goes', async t => {
  const { default: ReliefTank } = await import('/core/actor/vehicles/ReliefTank.js')
  const scene = createScene(t, .9)
  scene.update(23.9, 0)
  assert.equal(scene.relief, null, 'not before its time')
  // it waits for the German vehicle to leave the street
  scene.tank && scene.remove(scene.tank)
  scene.tank = null
  scene.update(.2, 0)
  const { relief: tank } = scene
  assert.ok(tank instanceof ReliefTank)
  assert.equal(tank.direction, -scene.germanDirection, 'the other way from the Germans')
  const { poeni: points, fallen } = scene
  for (let step = 0; step < 300 && scene.relief; step++) {
    if (scene.occupiers.filter(({ body }) => body.alive).length < 4) scene.dodajNeprijatelja()
    scene.update(.1, 0)
  }
  assert.equal(scene.fallen - fallen, 3, 'three Germans fell to its shells')
  assert.equal(tank.gun.shells, 0)
  assert.equal(scene.poeni, points, 'its kills are not the player\'s score')
  assert.equal(scene.relief, null, 'it has passed')
  scene.update(100, 0)
  assert.equal(scene.relief, null, 'only once a street')
})
