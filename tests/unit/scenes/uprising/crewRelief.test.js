import { test } from 'node:test'
import assert from 'node:assert/strict'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import CannonCrew from '/core/gameplay/bodies/soldiers/CannonCrew.js'
import FlagBearer from '/core/gameplay/bodies/soldiers/FlagBearer.js'
import CrewRelief, { reliefSpeed } from '/scenes/uprising/CrewRelief.js'

/** The partisan side of a round: the crewman at 3 m, the skirmisher ahead of him, the flag bearer behind. */
const side = () => {
  const crew = new CannonCrew({ x: 3 })
  const skirmisher = new SideSoldier({ kind: sideSoldiers.skirmisher, x: 5.5 })
  skirmisher.setState('attack')
  const bearer = new FlagBearer({ x: 1 })
  const arrived = []
  const relief = new CrewRelief({ crew, reserves: [skirmisher, bearer], onArrive: man => {
    arrived.push(man)
    return new CannonCrew({ x: relief.post })
  } })
  return { relief, crew, skirmisher, bearer, arrived }
}

const live = (relief, men, seconds) => {
  for (let i = 0; i < seconds * 30; i++) {
    for (const man of men) man.update(1 / 30)
    relief.update()
  }
}

test('when the crewman falls the skirmisher walks back to his place and serves the mortar', () => {
  const { relief, crew, skirmisher, bearer, arrived } = side()
  live(relief, [skirmisher, bearer], 1)
  assert.equal(skirmisher.state, 'attack', 'nobody leaves while the crewman stands')
  crew.takeHit(400)
  live(relief, [skirmisher, bearer], 6)
  assert.deepEqual(arrived, [skirmisher])
  assert.ok(relief.crew.alive && relief.crew !== crew)
  assert.equal(bearer.state, 'idle', 'the flag bearer keeps his post')
  assert.equal(relief.beaten, false)
})

test('the reserve hurries to the fallen crewman faster than he walks', () => {
  const { relief, crew, skirmisher, bearer } = side()
  crew.takeHit(400)
  live(relief, [skirmisher, bearer], 1)
  assert.equal(Math.abs(skirmisher.vx), reliefSpeed)
  skirmisher.takeHit(400)
  live(relief, [skirmisher, bearer], .1)
  assert.equal(Math.abs(bearer.vx), reliefSpeed)
})

test('the flag bearer goes when the one on his way falls, and the side is beaten when he falls too', () => {
  const { relief, crew, skirmisher, bearer, arrived } = side()
  crew.takeHit(400)
  live(relief, [skirmisher, bearer], .5)
  skirmisher.takeHit(400)
  live(relief, [skirmisher, bearer], .1)
  assert.equal(bearer.state, 'move')
  assert.equal(relief.beaten, false)
  bearer.takeHit(400)
  live(relief, [skirmisher, bearer], .1)
  assert.deepEqual(arrived, [])
  assert.equal(relief.beaten, true)
})
