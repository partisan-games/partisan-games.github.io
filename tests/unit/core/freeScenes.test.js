import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { installFakeFrames, painted } from '../helpers/frames.js'
import { admission } from '/core/io/admission.js'

let Scene, Scene3D
before(async() => {
  createPageElements()
  Scene = (await import('/core/Scene.js')).default
  Scene3D = (await import('/core/Scene3D.js')).default
})

test('a tour with an intro starts and replays without consulting an empty or unavailable wallet', async t => {
  const frames = installFakeFrames()
  const charge = t.mock.method(admission, 'charge', async() => {
    throw new Error('wallet unavailable')
  })
  const remaining = t.mock.method(admission, 'remaining', () => {
    throw new Error('wallet unavailable')
  })
  class FreeScene extends Scene {
    get free() {
      return true
    }
  }
  for (let i = 0; i < 2; i++) {
    const scene = new FreeScene({ canvas: document.createElement('canvas'), goal: 'Start', disableEvents: true })
    scene.session.ready()
    scene.ui.renderStartScreen()
    assert.equal(document.querySelector('#start').disabled, false)
    assert.equal(document.querySelectorAll('[data-paid]').length, 0)
    await painted(frames, scene.play('chosen'))
    assert.equal(scene.session.state, 'running')
    scene.defeat('Finished')
    assert.equal(document.querySelector('#play-again').disabled, false)
    assert.equal(document.querySelectorAll('[data-paid]').length, 0)
    scene.end()
  }
  assert.equal(charge.mock.callCount(), 0)
  assert.equal(remaining.mock.callCount(), 0)
})

test('2D and 3D games retain token pricing; an empty wallet cannot start them', async t => {
  const frames = installFakeFrames()
  let left = 1
  const charge = t.mock.method(admission, 'charge', async() => left ? { day: 'today' } : null)
  t.mock.method(admission, 'remaining', () => left)
  assert.equal(Scene.prototype.free, false)
  assert.equal(Scene3D.prototype.free, false)
  const paid = new Scene({ canvas: document.createElement('canvas'), goal: 'Start', disableEvents: true })
  paid.session.ready()
  paid.ui.renderStartScreen()
  assert.ok(document.querySelector('#start.paid'))
  await painted(frames, paid.play())
  assert.equal(charge.mock.callCount(), 1)
  paid.defeat('Finished')
  assert.equal(document.querySelector('#play-again').disabled, false)
  paid.end()
  left = 0
  const empty = new Scene({ canvas: document.createElement('canvas'), goal: 'Start', disableEvents: true })
  empty.session.ready()
  empty.ui.renderStartScreen()
  assert.equal(document.querySelector('#start').disabled, true)
  await painted(frames, empty.play())
  assert.equal(empty.session.state, 'ready')
  empty.end()
})

/** A paid game on its start screen, whose choice takes `prepare` to get ready. */
function paidGame(prepare = async() => {}) {
  class PaidScene extends Scene {
    prepare(choice) {
      return prepare(choice)
    }
  }
  const scene = new PaidScene({ canvas: document.createElement('canvas'), goal: 'Start', disableEvents: true })
  scene.session.ready()
  scene.ui.renderStartScreen()
  return scene
}

test('a choice that fails to load costs no token, and a second click while starting costs no second one', async t => {
  const frames = installFakeFrames()
  const charge = t.mock.method(admission, 'charge', async() => ({ day: 'today' }))
  t.mock.method(admission, 'remaining', () => 5)
  const broken = paidGame(async() => {
    throw new Error('model missing')
  })
  await assert.rejects(painted(frames, broken.play('choice')), /model missing/)
  assert.equal(charge.mock.callCount(), 0)
  assert.equal(broken.session.state, 'ready')
  broken.end()

  const game = paidGame()
  await painted(frames, Promise.all([game.play('choice'), game.play('choice')]))
  assert.equal(charge.mock.callCount(), 1)
  assert.equal(game.session.state, 'running')
  game.end()
})

test('a game left while its token is being taken gives the token back and does not start', async t => {
  const frames = installFakeFrames()
  const receipt = { day: 'today' }
  let game
  t.mock.method(admission, 'charge', async() => {
    game.end()
    return receipt
  })
  const refund = t.mock.method(admission, 'refund', async() => {})
  t.mock.method(admission, 'remaining', () => 5)
  game = paidGame()
  await painted(frames, game.play('choice'))
  assert.deepEqual(refund.mock.calls.map(call => call.arguments[0]), [receipt])
  assert.notEqual(game.session.state, 'running')
})

test('when the browser refuses to keep tokens, the start screen says so and the game waits', async t => {
  const frames = installFakeFrames()
  t.mock.method(admission, 'charge', async() => {
    throw new Error('storage denied')
  })
  t.mock.method(admission, 'remaining', () => 5)
  const game = paidGame()
  await painted(frames, game.play('choice'))
  assert.equal(game.session.state, 'ready')
  assert.match(document.querySelector('.start-notice').textContent, /save data/)
  game.end()
})
