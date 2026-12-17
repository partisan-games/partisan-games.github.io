import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hits } from '/core/gameplay/durability.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import Body from '/core/gameplay/bodies/Body.js'
import GameClock from '/core/runtime/GameClock.js'

const rifle = sideSoldiers.rifleman.weapon

/** A soldier facing left at x 50, with a plane-sized target, on his own clock, with no page. */
function soldierAlone({ canFire = () => true, kind = sideSoldiers.rifleman } = {}) {
  const clock = new GameClock()
  const target = new Body({ x: 40, y: 12, size: { length: 10, height: 4, width: 12 }, health: 1e4, states: { idle: {}, dead: {} } })
  const soldier = new SideSoldier({ kind, x: 50, y: 1.28, yaw: Math.PI, clock, targets: [target], canFire, random: () => 0 })
  const live = seconds => {
    for (let i = 0; i < seconds * 30; i++) {
      clock.advance(1 / 30)
      soldier.update(1 / 30)
    }
  }
  return { soldier, target, live }
}

test('a rifleman has the states idle, move, attack and dead, and starts at ease', () => {
  const { soldier } = soldierAlone()
  assert.deepEqual(soldier.states, ['idle', 'move', 'attack', 'dead'])
  assert.equal(soldier.state, 'idle')
})

test('a soldier keeps his state: at ease he stands, set to move he walks the way he faces at his pace', () => {
  const { soldier, live } = soldierAlone()
  live(2)
  assert.equal(soldier.x, 50)
  soldier.setState('move')
  live(1)
  assert.ok(Math.abs(soldier.x - (50 - sideSoldiers.rifleman.speed)) < 1e-6)
})

test('one shot stops him to aim, fires once and lets him walk on; set to attack he keeps firing', async() => {
  const { shot } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js')
  const kind = sideSoldiers.germanInfantry
  const { soldier, live } = soldierAlone({ kind })
  soldier.setState('move')
  live(.5)
  assert.equal(soldier.fireOnce(), true)
  assert.equal(soldier.fireOnce(), false, 'one shot at a time')
  const { x } = soldier
  live(shot.aim - .1)
  assert.equal(soldier.shotsFired, 0, 'he aims first')
  live(.2)
  assert.equal(soldier.state, 'attack')
  assert.equal(soldier.x, x, 'he stands to fire')
  assert.equal(soldier.shotsFired, 1)
  live(.2)
  assert.equal(soldier.state, 'move')
  soldier.setState('attack')
  const fired = soldier.shotsFired
  live(kind.weapon.interval * 2 + .1)
  assert.equal(soldier.state, 'attack', 'set to attack, he does not go back')
  assert.ok(soldier.shotsFired - fired >= 2)
})

test('a soldier aims only at a point above him, raising his rifle for a steep one, and faces it', () => {
  const { soldier } = soldierAlone()
  assert.equal(soldier.aimAt({ x: 40, y: 0 }), false, 'below him')
  assert.equal(soldier.aimAt({ x: 70, y: 3 }), true)
  assert.equal(soldier.forward, 1)
  assert.equal(soldier.raised, false)
  assert.equal(soldier.aimAt({ x: 45, y: 30 }), true)
  assert.equal(soldier.forward, -1)
  assert.equal(soldier.raised, true)
  assert.ok(soldier.muzzle.y > soldier.y, 'the raised rifle fires from above his centre')
})

test('a soldier set to fire hits where he aims as often as he reloads; at ease, dead or after the result he does not', () => {
  let running = true
  const { soldier, target, live } = soldierAlone({ canFire: () => running })
  soldier.aimAt(target)
  live(1)
  assert.equal(soldier.shotsFired, 0, 'at ease')
  soldier.setState('attack')
  live(1)
  const fired = soldier.shotsFired
  assert.ok(fired >= 3, `a burst: ${fired} shots`)
  running = false
  // the last bullets of the burst reach the plane
  live(1)
  assert.equal(soldier.shotsFired, fired, 'not after the result')
  assert.equal(target.health.current, 1e4 - fired * rifle.damage, 'each bullet takes the damage of his gun')
  running = true
  soldier.setState('dead')
  live(1)
  assert.equal(soldier.shotsFired, fired, 'not once dead')
  assert.equal(soldier.alive, false)
})

test('two rifle bullets fell a soldier, and each kind lists the shots he fires', () => {
  for (const kind of [sideSoldiers.rifleman, sideSoldiers.courier]) {
    const { soldier } = soldierAlone({ kind })
    soldier.takeHit(hits.rifle.damage)
    assert.equal(soldier.alive, true)
    soldier.takeHit(hits.rifle.damage)
    assert.equal(soldier.state, 'dead')
    for (const shot of Object.values(soldier.shots))
      assert.equal(soldierAlone({ kind }).soldier.aimAt({ x: 50 - shot.x, y: 1.28 + shot.y }), true)
  }
})
