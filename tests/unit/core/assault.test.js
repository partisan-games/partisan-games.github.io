import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import Assault, { Squad, assault } from '/core/gameplay/controllers/Assault.js'
import { firearmOf } from '/core/gameplay/Firearm.js'

/** Plays `seconds` at 30 frames a second, the controllers deciding before the bodies move, as in a scene; `each` sees every frame. */
const play = (seconds, controllers, bodies, each = () => {}) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) {
    controllers.forEach(controller => controller.update(1 / 30))
    bodies.forEach(body => body.update(1 / 30))
    each()
  }
}

const spotAt = (x, z) => ({ at: { x, z }, radius: .5 })
const behind = assault.behind + .5

test('an attacker closes on a line that holds in bounds, firing from each stop, and stays behind the nearest cover to it', () => {
  const enemy = new Character({ z: 50, health: 1e6 })
  const body = new Character({ gun: firearmOf('kar98k'), targets: [enemy] })
  const squad = new Squad({ lines: [[enemy]], spots: [spotAt(0, 5), spotAt(0, 30)] })
  const attacker = new Assault(body, { squad, enemies: [enemy], random: () => .5 })
  play(20, [attacker], [body, enemy])
  assert.ok(Math.abs(body.z - (30 - behind)) < assault.arrive, `behind the cover ${assault.close} m from the line: ${body.z}`)
  assert.ok(enemy.hitsTaken >= 2, `firing on his way: ${enemy.hitsTaken} hits`)
})

test('a cover spot added once the fight has begun, as when its model arrives, is taken like the rest', () => {
  const enemy = new Character({ z: 50, health: 1e6 })
  const body = new Character({ gun: firearmOf('kar98k'), targets: [enemy] })
  const squad = new Squad({ lines: [[enemy]], spots: [spotAt(0, 5)] })
  const attacker = new Assault(body, { squad, enemies: [enemy], random: () => .5 })
  play(1, [attacker], [body, enemy])
  squad.addSpot(spotAt(0, 30))
  play(20, [attacker], [body, enemy])
  assert.ok(Math.abs(body.z - (30 - behind)) < assault.arrive, `behind the late cover: ${body.z}`)
})

test('once the line falls, attackers go forward in bounds, cover to cover, one to a spot, and never fall back', () => {
  const near = new Character({ z: 40, health: 1 }), far = new Character({ z: 60, health: 1e6 })
  const first = new Character({ gun: firearmOf('kar98k'), targets: [] })
  const second = new Character({ x: 1, gun: firearmOf('kar98k'), targets: [] })
  const squad = new Squad({ lines: [[near], [far]], spots: [spotAt(0, 5), spotAt(0, 25), spotAt(0, 38), spotAt(0, -8)] })
  const attackers = [first, second].map(body => new Assault(body, { squad, enemies: [near, far], random: () => .5 }))
  const bodies = [first, second, near, far]
  play(3, attackers, bodies)
  near.takeHit(10)
  const least = [first.z, second.z]
  play(40, attackers, bodies, () => {
    least.forEach((z, i) => {
      const { z: now } = [first, second][i]
      assert.ok(now > z - .3, `no step back: ${now} after ${z}`)
      least[i] = Math.max(z, now)
    })
  })
  assert.ok(Math.abs(first.z - (38 - behind)) < assault.arrive, `the first takes the cover nearest the taken ground: ${first.z}`)
  assert.ok(Math.abs(second.z - (25 - behind)) < assault.arrive, `the second the next one back: ${second.z}`)
})

test('an attacker already dug in when the fight begins stands behind his cover at once', () => {
  const enemy = new Character({ z: 50 })
  const body = new Character({ gun: firearmOf('kar98k') })
  const squad = new Squad({ lines: [[enemy]], spots: [spotAt(0, 5)] })
  new Assault(body, { squad, enemies: [enemy] }).takePosition()
  assert.deepEqual([body.x, body.z], [0, 5 - behind])
})

test('a line with no more than a third of its men alive no longer holds the attackers back', () => {
  const line = [new Character({ z: 40 }), new Character({ x: 2, z: 40 }), new Character({ x: 4, z: 40 })]
  const squad = new Squad({ lines: [line, [new Character({ z: 90 })]], spots: [] })
  line[0].takeHit(1e6)
  assert.equal(squad.front, 0, 'two of three still hold it')
  line[1].takeHit(1e6)
  assert.equal(squad.front, 1, 'one of three does not')
})

test('half a squad runs only while the other half stands and fires', () => {
  const enemy = new Character({ z: 80, health: 1e6 })
  const men = [0, 2, 4, 6].map(x => new Character({ x, gun: firearmOf('kar98k'), targets: [enemy] }))
  const squad = new Squad({ lines: [[enemy]], spots: [] })
  const attackers = men.map(body => new Assault(body, { squad, enemies: [enemy] }))
  let bothRan = false, ran = false
  play(40, attackers, [...men, enemy], () => {
    const halves = new Set(attackers.filter(({ running }) => running).map(({ half }) => half))
    bothRan ||= halves.size > 1
    ran ||= halves.size > 0
  })
  assert.ok(ran, 'they go forward')
  assert.equal(bothRan, false, 'never both halves at once')
  assert.ok(men.every(({ z }) => z > 20), `all of them closer: ${men.map(({ z }) => z.toFixed(1))}`)
})

test('an attacker behind cover that is pushed along keeps behind it', () => {
  const enemy = new Character({ z: 50, health: 1e6 })
  const body = new Character({ gun: firearmOf('kar98k'), targets: [enemy] })
  const spot = spotAt(0, 10)
  const squad = new Squad({ lines: [[enemy]], spots: [spot] })
  const attacker = new Assault(body, { squad, enemies: [enemy], random: () => .5 })
  attacker.takePosition()
  spot.at.x = 3
  play(1, [attacker], [body, enemy])
  assert.ok(Math.abs(body.x - 3) < assault.arrive && Math.abs(body.z - (10 - behind)) < assault.arrive, `${body.x}, ${body.z}`)
})
