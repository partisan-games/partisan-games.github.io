import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let Input

before(async() => {
  createPageElements()
  Input = (await import('/core/io/Input.js')).default
})

const key = (type, code) => document.dispatchEvent(new KeyboardEvent(type, { code }))

/** Asserts that a value measured after the same play time is about the same at 30 and at 60 frames per second. */
function assertSameAt30And60(measure, what) {
  const at60 = measure(60), at30 = measure(30)
  assert.ok(Math.abs(at60 - at30) <= Math.abs(at60) * .15 + .5, `${what}: ${at60} at 60 fps, ${at30} at 30 fps`)
}

/** The franjo-kluz scene, with the player steered by real keyboard events. */
async function createFranjoKluz(t) {
  const { default: FranjoKluz } = await import('/scenes/franjo-kluz/Main.js')
  const scene = new FranjoKluz()
  scene.init()
  scene.deploy() // as start() does
  scene.input.end()
  const keys = scene.controllers.find(controller => controller.input === scene.input)
  scene.input = keys.input = new Input({ useKeyboard: true, useJoystick: false })
  scene.session.start() // a scene takes the player's keys only while its game runs
  t.after(() => {
    scene.clear = () => {} // happy-dom has no 2D canvas to draw the sky on
    scene.end()
  })
  return scene
}

function play(scene, seconds, fps) {
  for (let i = 0; i < seconds * fps; i++) {
    scene.handleInput(1 / fps)
    scene.update(1 / fps, i / fps)
  }
}

/** Plays with the keys held and returns what measure reads at the end. */
const holding = (t, codes, seconds, measure) => async fps => {
  const scene = await createFranjoKluz(t)
  codes.forEach(code => key('keydown', code))
  play(scene, seconds, fps)
  codes.forEach(code => key('keyup', code))
  return measure(scene)
}

test('in franjo-kluz the plane speeds up and climbs as fast at 30 as at 60 frames per second', async t => {
  const measureAt = async(codes, seconds, measure) => {
    const run = holding(t, codes, seconds, measure)
    return { 60: await run(60), 30: await run(30) }
  }

  const speed = await measureAt(['ArrowUp', 'ArrowRight'], 1.5, scene => scene.player.airspeed)
  assertSameAt30And60(fps => speed[fps], 'airspeed')

  const height = await measureAt(['ArrowUp'], 4, scene => -scene.cameraY)
  assert.ok(height[60] > 0, 'the view rose with the plane')
  assertSameAt30And60(fps => height[fps], 'view height')
})

test('in franjo-kluz the plane rolls out on the ground as fast at 30 as at 60 frames per second', async t => {
  const results = {}
  for (const fps of [60, 30]) {
    const scene = await createFranjoKluz(t)
    // on the runway, where the plane may roll: images do not load in unit tests, so the airfield has no width of its own
    scene.aerodrom.width = 400
    const { player } = scene
    player.x = (scene.aerodrom.runway.left + 100) / scene.projection.pxPerMeter
    player.y = scene.groundAt(player.x) + player.size.height / 2
    scene.cameraX = player.x * scene.projection.pxPerMeter - 200
    play(scene, .25, fps)
    results[fps] = scene.player.airspeed
  }
  assert.ok(results[60] > 0 && results[60] < 14.2, `the plane slows down but still rolls: ${results[60]}`)
  assertSameAt30And60(fps => results[fps], 'airspeed on the ground')
})

test('a tank rolls as far at 30 as at 60 frames per second after a push', async() => {
  const { default: Tank } = await import('/core/gameplay/bodies/vehicles/Tank.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  assertSameAt30And60(fps => {
    const tank = new Tank({ x: 10, clock: new GameClock() })
    tank.vx = 5
    for (let i = 0; i < fps; i++) tank.update(1 / fps)
    return tank.x - 10
  }, 'distance')
})
