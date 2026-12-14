import { test } from 'node:test'
import assert from 'node:assert/strict'
import Fighter, { fighter } from '/core/gameplay/bodies/aircraft/Fighter.js'
import Interceptor, { interceptor } from '/core/gameplay/controllers/Interceptor.js'
import Body from '/core/gameplay/bodies/Body.js'
import GameClock from '/core/runtime/GameClock.js'

/** A fighter at x 100, 20 m up, facing `way`, with a plane-sized target, on its own clock, with no page. */
function fighterAlone({ way = -1, canFire = () => true, onCrash } = {}) {
  const clock = new GameClock()
  const plane = new Body({ x: 70, y: 20, size: { length: 10, height: 4, width: 12 }, states: { idle: {}, dead: {} } })
  plane.vx = 15
  plane.vy = 0
  const body = new Fighter({ x: 100, y: 20, clock, targets: [plane], canFire, onCrash })
  body.face(way)
  const live = (seconds, controller) => {
    for (let i = 0; i < seconds * 30; i++) {
      clock.advance(1 / 30)
      controller?.update()
      body.update(1 / 30)
    }
  }
  return { body, plane, live }
}

test('every plane flies in move and in idle and stands still, its engine off', async() => {
  const { engineRunning } = await import('/core/gameplay/bodies/aircraft/planeStates.js')
  const { default: AttackPlane } = await import('/core/gameplay/bodies/aircraft/AttackPlane.js')
  const { default: DiveBomber } = await import('/core/gameplay/bodies/aircraft/DiveBomber.js')
  const { default: LevelBomber } = await import('/core/gameplay/bodies/aircraft/LevelBomber.js')
  const { default: Scout } = await import('/core/gameplay/bodies/aircraft/Scout.js')
  for (const Plane of [Fighter, AttackPlane, DiveBomber, LevelBomber, Scout]) {
    const body = new Plane({ x: 100, y: 20, clock: new GameClock() })
    assert.equal(body.state, 'move', Plane.name)
    assert.equal(engineRunning(body), true, Plane.name)
    body.vx = body.vy = 10
    body.setState('still')
    const { x, y } = body
    body.update(1)
    assert.deepEqual({ x: body.x, y: body.y }, { x, y }, `${Plane.name} still stands still`)
    assert.equal(engineRunning(body), false, Plane.name)
    // its rest is flight, its propeller turning
    body.setState('idle')
    assert.equal(engineRunning(body), true, Plane.name)
  }
})

test('the 3D bomber and fighter park too, standing still, and fly on at rest', async() => {
  const { engineRunning } = await import('/core/gameplay/bodies/aircraft/planeStates.js')
  const { default: Warplane } = await import('/core/gameplay/bodies/aircraft/Warplane.js')
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const bomber = new Warplane({ clock: new GameClock() })
  const fighter3d = new Interceptor({ target: { x: 0, y: 50, z: -100 }, clock: new GameClock() })
  assert.equal(bomber.state, 'move')
  for (const body of [bomber, fighter3d]) {
    body.steer?.({ across: 1, climb: 1 })
    const flight = body.y
    body.setState('still')
    // it stands on its wheels on the ground, its middle as high as it stands
    assert.equal(body.y, body.restHeight, body.constructor.name)
    const { x, y, z } = body
    body.update(1)
    assert.deepEqual({ x: body.x, y: body.y, z: body.z }, { x, y, z }, body.constructor.name)
    body.setState('idle')
    assert.equal(body.y, flight, `${body.constructor.name} takes back its height`)
    assert.equal(engineRunning(body), true, body.constructor.name)
  }
  bomber.setState('attack')
  bomber.update(.1)
  assert.equal(bomber.bombsDropped, 1, 'attacking, the bomber drops its bombs')
})

test('every plane lands: it comes down to the ground, rolls to a stop and does not take off again', async() => {
  const { default: AttackPlane } = await import('/core/gameplay/bodies/aircraft/AttackPlane.js')
  const { default: FighterBomber } = await import('/core/gameplay/bodies/aircraft/FighterBomber.js')
  const { default: DiveBomber } = await import('/core/gameplay/bodies/aircraft/DiveBomber.js')
  const { default: LevelBomber } = await import('/core/gameplay/bodies/aircraft/LevelBomber.js')
  const { default: Scout } = await import('/core/gameplay/bodies/aircraft/Scout.js')
  const { default: Transport } = await import('/core/gameplay/bodies/aircraft/Transport.js')
  const { default: Potez } = await import('/core/gameplay/bodies/aircraft/Potez.js')
  const fly = (body, seconds) => {
    for (let i = 0; i < seconds * 30; i++) body.update(1 / 30)
  }
  for (const Plane of [Fighter, DiveBomber, LevelBomber, Scout, Transport, Potez, AttackPlane, FighterBomber]) {
    const body = new Plane({ x: 100, y: 20, clock: new GameClock() })
    body.setState('idle')
    body.setState('land')
    fly(body, 1)
    const fromAbove = 'lift' in body
    if (!fromAbove) assert.ok(body.y < 20, `${Plane.name} comes down`)
    // it stops soon enough to be seen stopping
    fly(body, 11)
    if (fromAbove) assert.equal(body.lift, 0, Plane.name)
    else assert.ok(Math.abs(body.y - body.size.height / 2) < .2, `${Plane.name} on the ground at ${body.y}`)
    const { x, y } = body
    body.setState('move')
    fly(body, 1)
    assert.equal(body.state, 'land', Plane.name)
    assert.deepEqual({ x: body.x, y: body.y }, { x, y }, `${Plane.name} stands still`)
    body.setState('dead')
    assert.equal(body.dead, true, `${Plane.name} can still be shot down`)
  }
  const { default: Warplane } = await import('/core/gameplay/bodies/aircraft/Warplane.js')
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  for (const body of [new Warplane({ clock: new GameClock() }), new Interceptor({ target: { x: 0, y: 50, z: -100 }, y: 20, clock: new GameClock() })]) {
    body.setState('land')
    fly(body, 11)
    assert.equal(body.speed, 0, `${body.constructor.name} stops`)
  }
})

test('a fighter aims only at a point within its cone ahead of its nose', () => {
  const { body } = fighterAlone()
  assert.equal(body.aimAt({ x: 80, y: 20 + 20 * Math.tan(fighter.cone * .9) }), true, 'inside the cone')
  assert.equal(body.aimAt({ x: 80, y: 20 + 20 * Math.tan(fighter.cone * 1.5) }), false, 'outside the cone')
  assert.equal(body.aimAt({ x: 120, y: 20 }), false, 'behind it')
  body.pitch = -.3
  assert.equal(body.aimAt({ x: 80, y: 20 - 20 * Math.tan(.3) }), true, 'below its diving nose')
  assert.equal(body.aimAt({ x: 80, y: 20 }), false, 'level, above its diving nose')
})

test('set to fire, a fighter fires straight ahead with its own velocity as its guns reload, never after the result', () => {
  let running = true
  const { body, live } = fighterAlone({ canFire: () => running })
  body.steer(-fighter.speed, 0)
  live(1)
  assert.equal(body.shotsFired, 0, 'not while it only flies')
  body.setState('attack')
  live(1 / 30)
  const [round] = body.bullets.projectiles
  assert.ok(Math.abs(round.vx - (-fighter.gun.speed - fighter.speed)) < 1e-9 && round.vy === 0)
  live(fighter.gun.reload * 3 + .05)
  assert.equal(body.shotsFired, 4)
  running = false
  live(1)
  assert.equal(body.shotsFired, 4)
})

test('its bullets take only a little of the plane, and shot down it fires no more', () => {
  const { body, plane, live } = fighterAlone()
  body.setState('attack')
  live(1)
  assert.ok(plane.health.current < 100 && plane.health.current >= 100 - fighter.gun.damage * 7)
  body.takeHit(fighter.health)
  const { shotsFired } = body
  live(1)
  assert.equal(body.shotsFired, shotsFired)
})

test('a shot down fighter keeps its speed, dives ever steeper nose first, and crashes where it reaches the ground', () => {
  const crashes = []
  const { body, live } = fighterAlone({ onCrash: point => crashes.push(point) })
  body.steer(-fighter.speed, 0)
  body.setState('dead')
  live(1 / 30)
  assert.ok(body.vx < 0 && body.pitch < 0)
  const { pitch } = body
  live(.5)
  assert.ok(body.pitch < pitch, 'steeper')
  live(5)
  assert.equal(body.crashed, true)
  assert.equal(body.y, -.1)
  assert.equal(crashes.length, 1)
  assert.ok(body.x < crashes[0].x, 'the left-facing wreck skids beyond its first contact')
  assert.equal(body.settled, true)
})

test('an interceptor flies head on at the fighter speed, or from behind overtakes the plane, and passes beside it', () => {
  for (const [way, side] of [[-1, 0], [1, .9]]) {
    const { body, plane, live } = fighterAlone({ way })
    const controller = new Interceptor(body, { plane, random: () => side })
    live(3, controller)
    assert.equal(body.vx, way < 0 ? -fighter.speed : plane.vx + interceptor.overtake)
    assert.ok(Math.abs(Math.abs(body.y - plane.y) - interceptor.passOffset) < .1, 'it passes beside the plane, not into it')
  }
})

test('an interceptor that comes head on at a level plane passes it without ramming it', () => {
  for (const side of [0, .9]) {
    const { body, plane, live } = fighterAlone()
    // it comes in 20 m ahead, as a raider entering just outside a narrow view meets the plane flying on toward it
    body.x = plane.x + 20
    const controller = new Interceptor(body, { plane, random: () => side })
    let nearest = Infinity
    for (let i = 0; i < 30; i++) {
      plane.x += plane.vx / 30
      live(1 / 30, controller)
      if (Math.abs(body.x - plane.x) < (body.size.length + plane.size.length) / 2)
        nearest = Math.min(nearest, Math.abs(body.y - plane.y))
    }
    assert.ok(nearest > (body.size.height + plane.size.height) / 2, `it passes ${nearest} m off`)
  }
})

test('an interceptor passes above the plane when there is no room below it', () => {
  const { body, plane } = fighterAlone()
  plane.y = interceptor.passOffset
  assert.equal(new Interceptor(body, { plane, random: () => 0 }).passSide, 1)
})

test('a 3D fighter fires each of its guns from where its model has it, at its own real rate, until its rounds are spent', async() => {
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const { firearmOf } = await import('/core/gameplay/Firearm.js')
  const { description } = await import('/core3d/aircraft/derived/Messerschmitt.js')
  const clock = new GameClock()
  const plane = new Interceptor({ target: { x: 100, y: 0, z: 0, alive: true }, clock, guns: description.guns })
  Object.assign(plane, { yaw: 0, pitch: 0 })
  const fired = () => plane.rounds.projectiles.filter(round => round.active)
  plane.fire()
  // the cowling pair, the hub cannon and the two in gondolas out on the wings fire their first rounds together
  assert.equal(fired().length, 5)
  assert.ok(fired().filter(round => Math.abs(round.launched.z) > 1.5).length === 2, 'two out on the wings')
  const hub = fired().find(round => round.explosive && round.damage === firearmOf('mk108').damage)
  assert.ok(hub, 'the 30 mm shell of the hub cannon explodes')
  // over a second each gun fires as often as its real rate lets it, the 900 a minute of the MG 131 most often
  for (let i = 0; i < 30; i++) {
    clock.advance(1 / 30)
    plane.fire()
  }
  const [cowling, hubGun] = plane.guns
  assert.ok(Math.abs(300 - cowling.rounds - 900 / 60) <= 2, 'the MG 131 at 900 a minute')
  assert.ok(65 - hubGun.rounds < 300 - cowling.rounds, 'the slower MK 108')
  for (let i = 0; i < 30 * 30; i++) {
    clock.advance(1 / 30)
    plane.fire()
  }
  assert.equal(hubGun.rounds, 0, 'its 65 shells spent')
})

test('a 3D fighter with no forward guns holds its fire, and one that carried bombs drops them one by one', async() => {
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const clock = new GameClock()
  const plane = new Interceptor({ target: { x: 100, y: 0, z: 0, alive: true }, clock, guns: [], bombs: 2, y: 50 })
  plane.fire()
  assert.equal(plane.rounds.projectiles.length, 0)
  for (let i = 0; i < 3; i++) {
    plane.dropBomb()
    clock.advance(1)
  }
  assert.equal(plane.bombs.projectiles.filter(bomb => bomb.active).length, 2)
  assert.equal(plane.bombsLeft, 0)
})

test('a 3D fighter that lands rests on its wheels, nose up as its model stands, and does not lift off again', async() => {
  const { default: Interceptor } = await import('/core/gameplay/bodies/aircraft/Interceptor.js')
  const plane = new Interceptor({ target: { x: 30, y: 25, z: -110 }, clock: new GameClock(), y: 20, restHeight: 1, restPitch: .15 })
  plane.setState('land')
  let jump = 0, sink = 0
  for (let i = 0; i < 60 * 20; i++) {
    const { pitch, y, airborne } = plane
    plane.update(1 / 60)
    jump = Math.max(jump, Math.abs(plane.pitch - pitch))
    if (airborne && !plane.airborne) sink = (y - plane.y) * 60
  }
  assert.deepEqual({ y: plane.y, pitch: plane.pitch, airborne: plane.airborne }, { y: 1, pitch: .15, airborne: false })
  // it eases onto the ground: its nose never jumps, and it touches down slowly
  assert.ok(jump < .03, `pitch jumps ${jump}`)
  assert.ok(sink < 2, `touches down at ${sink} m/s`)
})
