import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Texture, TextureLoader } from 'three'
import Character from '/core/gameplay/bodies/characters/Character.js'
import World from '/core/World.js'
import { texts } from '/scenes/texts.js'
import Errands, { errandOrder } from '/scenes/bihac/errands.js'

const text = texts.bihac

/** A 2D context that draws nothing; happy-dom has none. */
const context = new Proxy({}, { get: () => () => ({ width: 0 }), set: () => true })

/**
 * Bihać as the level builds it, without its models: the hall past the maze at `door`, each of the people a body
 * standing ten metres apart, and the fighter, whose messages and victory are kept.
 */
async function bihac(t) {
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  t.mock.method(TextureLoader.prototype, 'loadAsync', async() => new Texture({ width: 300, height: 500 }))
  const { default: createHall } = await import('/scenes/bihac/hall.js')
  const { default: BihacScene } = await import('/scenes/bihac/Main.js')
  const door = { x: 50, z: 65 }
  const hall = createHall(door)
  await hall.ready
  const said = []
  const scene = Object.assign(Object.create(BihacScene.prototype), {
    hall, hallActors: Array.from({ length: 15 }, () => ({ visible: false })),
    solids: ['city', ...hall.solids], errands: new Errands(), world: new World(),
    people: errandOrder.map((who, i) => ({ who, body: new Character({ x: i * 10, z: 0 }) })),
    door: { who: 'door', body: door }, fighter: new Character({ x: -20, z: -20 }),
    ui: {}, dialogue: { open: false, show: message => said.push(message) },
  })
  scene.victory = message => {
    scene.won = message
  }
  return { scene, said, door }
}

/** The fighter steps to `x`, `z`, and the frame runs. */
function stepTo(scene, { x, z }) {
  scene.fighter.x = x
  scene.fighter.z = z
  scene.update(1 / 60, 0)
}

test('in Bihać each of the people sends the fighter on in turn, and Tito opens the hall', async t => {
  const { scene, said, door } = await bihac(t)
  const [guard, committee] = scene.people

  stepTo(scene, committee.body)
  assert.equal(said.at(-1), text.lines.busy, 'the committee is busy before the sentry sends him')
  stepTo(scene, door)
  assert.equal(said.at(-1), text.closed)
  stepTo(scene, { x: door.x, z: door.z + 4 })
  assert.equal(scene.won, undefined, 'the closed hall is no victory')
  assert.ok(scene.hallActors.every(mesh => !mesh.visible), 'the closed hall hides its delegates')

  for (const { who, body } of scene.people) {
    stepTo(scene, { x: -20, z: -20 })
    stepTo(scene, body)
    assert.equal(said.at(-1), text.lines[who])
  }
  assert.ok(!scene.solids.includes(scene.hall.door), 'the door no longer stops him')
  assert.equal(scene.hall.door.visible, false)
  assert.ok(scene.hallActors.every(mesh => mesh.visible), 'opening the hall also shows every delegate')

  stepTo(scene, { x: -20, z: -20 })
  stepTo(scene, guard.body)
  assert.equal(said.at(-1), text.lines.guard, 'he hears the sentry again when he comes back')

  stepTo(scene, door)
  stepTo(scene, { x: door.x, z: door.z + 4 })
  assert.equal(scene.won, text.victory)
})

test('the fighter standing by one of the people hears him once, until he walks away', async t => {
  const { scene, said } = await bihac(t)
  const [guard] = scene.people
  stepTo(scene, guard.body)
  stepTo(scene, { x: guard.body.x + 2, z: guard.body.z })
  assert.equal(said.length, 1)
})

test('an unconfirmed conversation cannot be replaced or advance another errand', async t => {
  const { scene, said } = await bihac(t)
  stepTo(scene, scene.people[0].body)
  scene.dialogue.open = true
  const { done } = scene.errands
  stepTo(scene, scene.people[1].body)
  scene.talk()
  assert.equal(said.length, 1)
  assert.equal(scene.errands.done, done)
  scene.dialogue.open = false
  stepTo(scene, scene.people[1].body)
  assert.equal(said.at(-1), text.lines.committee)
})

test('the delegates in the hall sit facing the stage and the presidium faces them', async t => {
  const { scene, door } = await bihac(t)
  const { delegates, presidium, inside } = scene.hall
  assert.ok(delegates.every(seat => inside(seat) && seat.faces.z > seat.z))
  assert.ok(presidium.every(seat => inside(seat) && seat.faces.z < seat.z && seat.z > Math.max(...delegates.map(d => d.z))))
  assert.ok(!inside({ x: door.x, z: door.z - 1 }), 'the street before the door is not inside')
})
