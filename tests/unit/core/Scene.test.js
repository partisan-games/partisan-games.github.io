import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { installFakeFrames, painted } from '../helpers/frames.js'
import { uiTexts } from '/ui/texts.js'

let Scene, Scene2D

before(async() => {
  createPageElements()
  Scene = (await import('/core/Scene.js')).default
  Scene2D = (await import('/core/Scene2D.js')).default
})

const createScene = () => new Scene({ canvas: document.createElement('canvas') })
/** A 2D scene: the one that waits for its pictures. */
const create2DScene = () => {
  // happy-dom draws nothing: a context that takes every call
  const canvas = document.createElement('canvas')
  canvas.getContext = () => new Proxy({}, { get: (context, key) => context[key] ?? (() => {}) })
  return new Scene2D({ canvas })
}

test('automatic starts and synthetic clicks leave audio locked; trusted input unlocks it', t => {
  installFakeFrames()
  const scene = createScene()
  t.after(() => scene.end())
  let unlocks = 0
  scene.sceneAudio.unlock = async() => {
    unlocks++
  }
  scene.start()
  scene.pause()
  scene.unpause()
  assert.equal(unlocks, 0)
  document.dispatchEvent(new Event('click'))
  assert.equal(unlocks, 0, 'synthetic clicks are not user activation')
  scene.unlockAudio({ isTrusted: true })
  assert.equal(unlocks, 1)
})

test('starting and continuing focus the game, while a decorative scene leaves focus alone', t => {
  installFakeFrames()
  const scene = createScene()
  const decoration = new Scene({ canvas: document.createElement('canvas'), disableEvents: true })
  document.body.append(scene.canvas, decoration.canvas)
  t.after(() => {
    scene.end()
    decoration.end()
    scene.canvas.remove()
    decoration.canvas.remove()
  })
  scene.ui.renderStartScreen()
  document.getElementById('start').focus()
  scene.start()
  assert.equal(document.activeElement, scene.canvas)
  scene.pause()
  document.getElementById('continue').focus()
  scene.unpause()
  assert.equal(document.activeElement, scene.canvas)
  decoration.start()
  assert.equal(document.activeElement, scene.canvas)
  assert.equal(decoration.canvas.hasAttribute('tabindex'), false)
})

test('Esc on a decorative scene does not open a pause menu that the decorative scene could never leave', t => {
  const frames = installFakeFrames()
  const decoration = new Scene({ canvas: document.createElement('canvas'), disableEvents: true })
  t.after(() => {
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'Escape' }))
    decoration.end()
  })
  decoration.start()
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))
  frames.step()
  assert.equal(decoration.ui.screen, null)
  assert.equal(decoration.gameLoop.isRunning, true)
  assert.equal(document.getElementById('modal').textContent.includes('Game paused'), false)
})

test('cached images still wait for object dimensions and load callbacks', async() => {
  const scene = create2DScene()
  let finishLoading
  const imageLoaded = new Promise(resolve => {
    finishLoading = resolve
  })
  scene.add({ image: { complete: true }, imageLoaded })
  let ready = false
  const loaded = scene.imagesLoaded().then(() => {
    ready = true
  })
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(ready, false)
  finishLoading()
  await loaded
  assert.equal(ready, true)
  scene.end()
})

test('initial drawing waits for nested images as well as the tank body', async() => {
  const scene = create2DScene()
  const body = new EventTarget()
  const barrel = new EventTarget()
  body.complete = false
  barrel.complete = false
  scene.add({ image: body, children: [{ children: [{ image: barrel }] }] })
  let ready = false
  const loaded = scene.imagesLoaded().then(() => {
    ready = true
  })

  body.dispatchEvent(new Event('load'))
  await Promise.resolve()
  assert.equal(ready, false)
  barrel.dispatchEvent(new Event('load'))
  await loaded
  assert.equal(ready, true)
  scene.end()
})
const createObject = () => ({ ended: 0, end() {
  this.ended++
} })

test('first drawing waits for the wreck of an object destroyed from the start', async t => {
  const { wreckFor } = await import('/core/actor/sprites/wreckView.js')
  // a picture that loads only when the test says so
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'Image')
  Object.defineProperty(globalThis, 'Image', { value: class extends EventTarget {
    complete = false
  }, configurable: true, writable: true })
  t.after(() => Object.defineProperty(globalThis, 'Image', descriptor))
  const scene = create2DScene()
  const src = '/assets/images/game-ready/artiljerija/house-bunker-pixel.webp'
  scene.add({ image: { complete: true, naturalWidth: 1, src }, dead: true })
  const wreck = wreckFor(src)
  let ready = false
  const loading = scene.imagesLoaded().then(() => {
    ready = true
  })
  await new Promise(resolve => {
    setTimeout(resolve, 0)
  })
  assert.equal(ready, false, 'not before the wreck')
  wreck.dispatchEvent(new Event('load'))
  await loading
  assert.equal(ready, true)
  scene.end()
})

test('first drawing waits for a background, a separate player and image decoding', async() => {
  const scene = create2DScene()
  const background = Object.assign(new EventTarget(), { complete: false })
  let finishDecode
  const decoded = new Promise(resolve => {
    finishDecode = resolve
  })
  scene.background = { image: background, render() {} }
  scene.player = { image: { complete: true, decode: () => decoded } }
  let ready = false
  const loading = scene.imagesLoaded().then(() => {
    ready = true
  })
  background.dispatchEvent(new Event('load'))
  await Promise.resolve()
  assert.equal(ready, false)
  finishDecode()
  await loading
  assert.equal(ready, true)
  scene.end()
})

test('an image failure rejects readiness instead of leaving the loading screen stuck', async() => {
  const scene = create2DScene()
  const image = Object.assign(new EventTarget(), { complete: false })
  scene.add({ image, imageLoaded: new Promise(() => {}) })
  const loading = scene.imagesLoaded()
  image.dispatchEvent(new Event('error'))
  await assert.rejects(loading, /Image could not be loaded/)
  scene.end()
})

test('end ends every scene object, including a player kept outside the scene list', () => {
  const scene = createScene()
  const inList = createObject()
  const player = createObject()
  scene.add(inList, {})
  scene.player = player

  scene.end()

  assert.equal(inList.ended, 1)
  assert.equal(player.ended, 1)
})

test('end ends a player that is also in the scene list only once', () => {
  const scene = createScene()
  scene.player = createObject()
  scene.add(scene.player)

  scene.end()

  assert.equal(scene.player.ended, 1)
})

const modal = () => document.getElementById('modal').textContent

test('defeat shows the end screen on the next frame', () => {
  const frames = installFakeFrames()
  const scene = createScene()
  scene.start()

  scene.defeat('caught')
  frames.step()

  assert.match(modal(), /Game over/)
  assert.match(modal(), /caught/)
  scene.end()
})

test('a lost player is seen a while, the game running, before the defeat; the first loss stands', () => {
  const scene = createScene()
  scene.start()
  scene.session.start?.()
  const shown = []
  scene.defeat = text => shown.push(text)
  scene.lose('sunk')
  scene.lose('again')
  scene.session.update(1)
  assert.deepEqual(shown, [], 'the game runs on')
  scene.session.update(1)
  assert.deepEqual(shown, ['sunk'])
  scene.end()
})

test('pause is ignored once the game is over', () => {
  installFakeFrames()
  const scene = createScene()
  scene.start()
  scene.defeat()

  scene.pause()

  assert.equal(scene.gameLoop.isPaused, false)
  scene.end()
})

test('a scene introduces itself with its start screen over its first frame', t => {
  const scene = createScene()
  t.after(() => scene.end())
  const draw = t.mock.method(scene, 'draw', () => assert.equal(scene.ui.screen, null))
  scene.introduce()
  assert.equal(draw.mock.callCount(), 1)
  assert.equal(scene.ui.screen, 'start')
})

test('a picture played before the start pauses, but its start screen is not replaced by the pause', t => {
  installFakeFrames()
  const scene = createScene()
  t.after(() => scene.end())
  scene.gameLoop.start()
  scene.pause()
  assert.equal(scene.ui.screen, 'pause')
  scene.unpause()
  scene.ui.renderStartScreen()
  scene.pause()
  assert.equal(scene.ui.screen, 'start')
})

test('the first result stands: a later victory does not replace a defeat', () => {
  const frames = installFakeFrames()
  const scene = createScene()
  scene.start()

  scene.defeat('time is up')
  scene.victory('all gathered')
  frames.step()

  assert.match(modal(), /time is up/)
  assert.doesNotMatch(modal(), /all gathered/)
  scene.end()
})

test('the scene moves its session clock only while the game runs, and ends the session with the game', () => {
  const frames = installFakeFrames()
  const scene = createScene()
  const fired = []
  let cleanups = 0
  scene.session.scope.add(() => cleanups++)
  scene.start()
  scene.session.gameplay.after(.05, () => fired.push('due'))

  frames.step() // the first frame only sets the start time
  frames.step(40)
  scene.pause()
  frames.step(1000)
  frames.step(1000)
  assert.deepEqual(fired, [])
  scene.unpause()
  frames.step(1000) // the first frame after a pause starts the time again
  frames.step(20)
  assert.deepEqual(fired, ['due'])

  scene.session.gameplay.after(.01, () => fired.push('after the end'))
  scene.defeat()
  frames.step(1000)
  assert.deepEqual(fired, ['due'])

  scene.end()
  assert.equal(scene.session.state, 'disposed')
  assert.equal(cleanups, 1)
})

test('a game ended late, after the next one began, leaves the next game its screen, canvas, results and timers', () => {
  installFakeFrames()
  const canvas = document.createElement('canvas')
  const old = new Scene({ canvas, goal: 'old' })
  const next = new Scene({ canvas, goal: 'next' })
  next.sceneUI = () => '<b>next score</b>'
  next.ui.renderStartScreen()
  next.ui.render(0)
  const fired = []
  next.start()
  next.session.gameplay.after(0, () => fired.push('next timer'))
  next.ui.showPauseScreen()

  old.end() // a slow init finished after the next game had started
  old.end()

  assert.match(modal(), /Paused|Continue/i)
  assert.equal(document.getElementById('ui').innerHTML, '<b>next score</b>')
  assert.equal(canvas.style.display, 'block')
  next.session.update(0)
  assert.deepEqual(fired, ['next timer'])
  next.end()
  assert.equal(canvas.style.display, 'none')
  assert.equal(modal(), '')
})

test('the start and continue buttons act on the live scene only, not on one that has ended', async t => {
  const frames = installFakeFrames()
  const ended = createScene()
  const endedStart = t.mock.method(ended, 'start')
  ended.end()
  const scene = createScene()
  t.after(() => scene.end())
  const start = t.mock.method(scene, 'start')

  scene.session.ready()
  scene.ui.renderStartScreen()
  document.getElementById('start').click()
  // the start screen shows the game getting ready, then the start is paid for before it starts
  frames.step()
  frames.step()
  await new Promise(resolve => {
    setTimeout(resolve)
  })
  assert.equal(start.mock.callCount(), 1)
  assert.equal(endedStart.mock.callCount(), 0)

  start.mock.restore()
  scene.start()
  scene.pause()
  document.getElementById('continue').click()
  assert.equal(scene.gameLoop.isPaused, false)
})

test('a game standing behind its start screen or pause draws its frame again on a screen of a new size', t => {
  installFakeFrames()
  let width = window.innerWidth
  t.mock.getter(window, 'innerWidth', () => width)
  t.after(() => {
    t.mock.restoreAll()
    window.dispatchEvent(new Event('resize'))
  })
  const resize = () => {
    width += 10
    window.dispatchEvent(new Event('resize'))
  }
  const scene = createScene()
  t.after(() => scene.end())
  const draw = t.mock.method(scene, 'draw', () => {})

  resize()
  assert.equal(draw.mock.callCount(), 0, 'a game still loading has no frame yet')
  scene.session.ready()
  resize()
  assert.equal(draw.mock.callCount(), 1, 'behind the start screen')
  scene.start()
  resize()
  assert.equal(draw.mock.callCount(), 1, 'a running game draws its next frame anyway')
  scene.pause()
  resize()
  assert.equal(draw.mock.callCount(), 2, 'behind the pause')
  scene.end()
  resize()
  assert.equal(draw.mock.callCount(), 2, 'an ended game no longer hears the screen')
})

test('a hidden page pauses the running game, and an ended game no longer listens for it', t => {
  installFakeFrames()
  const setVisibility = value => Object.defineProperty(document, 'visibilityState', { value, configurable: true })
  t.after(() => setVisibility('visible'))
  const scene = createScene()
  scene.start()
  setVisibility('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(scene.ui.screen, 'pause')

  const pause = t.mock.method(scene, 'pause')
  scene.end()
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(pause.mock.callCount(), 0)
})

test('world input is ignored while loading, paused, covered by a modal or finished', t => {
  const scene = createScene()
  t.after(() => scene.end())
  const input = t.mock.method(scene.world, 'handleInput')
  scene.handleInput(1 / 60)
  scene.session.ready()
  scene.handleInput(1 / 60)
  scene.session.start()
  scene.ui.showPauseScreen()
  scene.handleInput(1 / 60)
  scene.ui.hideScreen()
  scene.session.pause()
  scene.handleInput(1 / 60)
  scene.session.resume()
  scene.session.finish()
  scene.handleInput(1 / 60)
  assert.equal(input.mock.callCount(), 0)
})

test('a ready scene still receives its custom start choice', t => {
  installFakeFrames()
  class ChoiceScene extends Scene {
    handleClick(event) {
      if (event.target.id === 'choice') this.start()
    }
  }
  const scene = new ChoiceScene({ canvas: document.createElement('canvas'), customStartScreen: () => '<button id="choice">Choose</button>' })
  t.after(() => scene.end())
  scene.session.ready()
  scene.ui.renderStartScreen()
  document.getElementById('choice').click()
  assert.equal(scene.session.state, 'running')
  assert.equal(scene.ui.screen, null)
})

test('a game that locks the mouse does not lock it when started by touch, locks it on a mouse click, and pauses on a hidden page', t => {
  installFakeFrames()
  const setVisibility = value => Object.defineProperty(document, 'visibilityState', { value, configurable: true })
  t.after(() => setVisibility('visible'))
  const lock = t.mock.fn()
  document.body.requestPointerLock = lock
  t.after(() => delete document.body.requestPointerLock)
  const scene = new Scene({ canvas: document.createElement('canvas'), usePointerLock: true })
  t.after(() => scene.end())
  const press = pointerType => scene.canvas.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType }))
  document.body.append(scene.canvas)
  press('touch')
  scene.start()
  assert.equal(lock.mock.callCount(), 0)
  press('mouse')
  assert.equal(lock.mock.callCount(), 1)
  setVisibility('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(scene.ui.screen, 'pause')
})

test('a screen-control choice disables pointer lock and a mouse-control choice enables it', t => {
  installFakeFrames()
  const lock = t.mock.fn()
  document.body.requestPointerLock = lock
  t.after(() => delete document.body.requestPointerLock)
  const scene = new Scene({
    canvas: document.createElement('canvas'),
    usePointerLock: true,
    controlModeChoice: { legend: 'Controls', mouse: 'Mouse controls', screen: 'Screen controls', default: 'mouse' },
  })
  t.after(() => scene.end())
  scene.controlInput = { setMode(mode) {
    this.mode = mode
  } }
  scene.touchLook = { setEnabled(enabled) {
    this.enabled = enabled
  } }
  scene.ui.renderStartScreen()

  const screen = document.querySelector('#start-screen input[value="screen"]')
  screen.checked = true
  screen.dispatchEvent(new Event('change', { bubbles: true }))
  assert.equal(scene.controlMode, 'screen')
  assert.equal(scene.controlInput.mode, 'screen')
  assert.equal(scene.touchLook.enabled, true)
  assert.equal(scene.usePointerLock, false)
  assert.equal(scene.pausePolicy.pointerLockEnabled, false)
  scene.start()
  assert.equal(scene.ui.message, uiTexts.shootHint)
  assert.ok(scene.ui.messageElement.querySelector('.shoot-hint'))
  const pause = t.mock.method(scene, 'pause')
  document.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(pause.mock.callCount(), 0, 'screen controls do not pause on a pointer-lock change')
  scene.notePointer({ pointerType: 'mouse', target: scene.canvas })
  assert.equal(lock.mock.callCount(), 0)

  scene.setControlMode('mouse')
  scene.notePointer({ pointerType: 'mouse', target: scene.canvas })
  assert.equal(lock.mock.callCount(), 1)
  document.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(pause.mock.callCount(), 1, 'mouse controls still pause when the lock is lost')
})

test('a first-person game with mouse controls does not show the touch shooting hint', t => {
  installFakeFrames()
  const scene = new Scene({
    canvas: document.createElement('canvas'),
    usePointerLock: true,
    controlModeChoice: { legend: 'Controls', mouse: 'Mouse controls', screen: 'Screen controls', default: 'mouse' },
  })
  t.after(() => scene.end())

  scene.start()
  assert.equal(scene.ui.message, undefined)
})

test('a scene starts when the browser does not support pointer lock', t => {
  installFakeFrames()
  const requestPointerLock = Object.getOwnPropertyDescriptor(document.body, 'requestPointerLock')
  Object.defineProperty(document.body, 'requestPointerLock', { configurable: true, value: undefined })
  t.after(() => {
    if (requestPointerLock) Object.defineProperty(document.body, 'requestPointerLock', requestPointerLock)
    else delete document.body.requestPointerLock
  })
  const scene = new Scene({ canvas: document.createElement('canvas'), usePointerLock: true })
  t.after(() => scene.end())

  assert.doesNotThrow(() => scene.start())
  assert.equal(scene.session.state, 'running')
})

test('play requests pointer lock before asynchronous preparation and does not request it twice', async t => {
  const frames = installFakeFrames()
  const lock = t.mock.fn()
  document.body.requestPointerLock = lock
  t.after(() => delete document.body.requestPointerLock)
  class FreeScene extends Scene {
    get free() {
      return true
    }
  }
  const scene = new FreeScene({ canvas: document.createElement('canvas'), usePointerLock: true, goal: 'Start' })
  t.after(() => scene.end())
  let finishPreparation
  scene.prepare = () => new Promise(resolve => {
    finishPreparation = resolve
  })

  const playing = scene.play()
  assert.equal(lock.mock.callCount(), 1)
  frames.step()
  frames.step()
  await new Promise(resolve => {
    setTimeout(resolve)
  })
  finishPreparation()
  await playing
  assert.equal(scene.session.state, 'running')
  assert.equal(lock.mock.callCount(), 1)
})

test('a chosen picture shows the loading sign on the screen before preparing its game holds the page up', async t => {
  const frames = installFakeFrames()
  class FreeScene extends Scene {
    get free() {
      return true
    }
  }
  const scene = new FreeScene({ canvas: document.createElement('canvas'), goal: 'Start',
    customStartScreen: () => '<div id="start-screen"><label><input type="image" id="tank"></label><label><input type="image" id="car"></label></div>' })
  t.after(() => scene.end())
  scene.introduce()
  let preparingWhenPrepared
  scene.prepare = () => {
    preparingWhenPrepared = [...document.querySelectorAll('[data-preparing] input')].map(input => input.id)
  }

  const playing = scene.play('tank')
  await Promise.resolve()
  assert.equal(preparingWhenPrepared, undefined, 'not before the screen shows the sign')
  frames.step()
  frames.step()
  await playing
  assert.deepEqual(preparingWhenPrepared, ['tank'])
  assert.equal(scene.session.state, 'running')
})

test('a choice made while the game still loads is prepared, paid for and started once, after the load', async t => {
  const frames = installFakeFrames()
  const { admission } = await import('/core/io/admission.js')
  const charge = t.mock.method(admission, 'charge', async() => ({ day: 'today' }))
  const scene = new Scene({ canvas: document.createElement('canvas'), goal: 'Start' })
  t.after(() => scene.end())
  let finishLoad
  scene.loaded = new Promise(resolve => {
    finishLoad = resolve
  })
  scene.session.ready()
  scene.introduce()
  const steps = []
  scene.prepare = async choice => steps.push(choice)

  const playing = scene.play('tank')
  scene.play('car')
  frames.step()
  frames.step()
  await new Promise(resolve => {
    setTimeout(resolve)
  })
  assert.deepEqual(steps, [], 'the choice waits for the load')
  assert.equal(charge.mock.callCount(), 0)
  finishLoad(true)
  await playing
  assert.deepEqual(steps, ['tank'])
  assert.equal(charge.mock.callCount(), 1)
  assert.equal(scene.session.state, 'running')
})

test('a choice made while the game loads costs nothing when the game is left or fails to load', async t => {
  const frames = installFakeFrames()
  const { admission } = await import('/core/io/admission.js')
  const charge = t.mock.method(admission, 'charge', async() => ({ day: 'today' }))
  for (const load of [Promise.resolve(false), Promise.reject(new Error('model'))]) {
    const scene = new Scene({ canvas: document.createElement('canvas'), goal: 'Start' })
    scene.loaded = load
    scene.session.ready()
    scene.introduce()
    const prepare = t.mock.fn()
    scene.prepare = prepare
    await painted(frames, scene.play('tank'))
    assert.equal(prepare.mock.callCount(), 0)
    assert.notEqual(scene.session.state, 'running')
    scene.end()
  }
  assert.equal(charge.mock.callCount(), 0)
})

test('the first frame of what was chosen is readied after it is prepared and before the game starts', async t => {
  const frames = installFakeFrames()
  class FreeScene extends Scene {
    get free() {
      return true
    }
  }
  const scene = new FreeScene({ canvas: document.createElement('canvas'), goal: 'Start' })
  t.after(() => scene.end())
  scene.introduce()
  const steps = []
  scene.prepare = async() => steps.push('prepare')
  scene.readyFirstFrame = async() => steps.push(scene.session.state === 'running' ? 'ready after the start' : 'ready')
  await painted(frames, scene.play())
  assert.deepEqual(steps, ['prepare', 'ready'])
  assert.equal(scene.session.state, 'running')
})

test('a 2D scene shows the part of the world it needs whole on any screen, and more of the world around it', async t => {
  createPageElements()
  const { canvas2d, viewport: view } = await import('/core/io/canvas2d.js')

  const transforms = []
  t.mock.method(canvas2d, 'getContext', () => new Proxy({ setTransform: (...m) => transforms.push(m) },
    { get: (o, k) => o[k] ?? (() => {}) }))
  const screens = [[1920, 1080, 1, 1920, 1080], [3840, 2160, 2, 1920, 1080], [3440, 1440, 4 / 3, 2580, 1080],
    [390, 844, .203125, 1920, 4155]]
  for (const [width, height, scale, worldWidth, worldHeight] of screens) {
    Object.assign(canvas2d, { width, height })
    const scene = new Scene2D({ view: { width: 1920, height: 1080 } })
    t.after(() => scene.end())
    let drawnSize
    scene.add({ render: (ctx, camera) => {
      drawnSize = [camera.width, camera.height]
    } })
    assert.ok(Math.abs(view.scale - scale) < 1e-9, `${width}×${height} draws ${view.scale} screen pixels a world pixel`)
    assert.ok(Math.abs(scene.width - worldWidth) < 1 && Math.abs(scene.height - worldHeight) < 1,
      `and shows ${scene.width}×${scene.height} of the world`)
    scene.draw()
    assert.deepEqual(transforms.at(-2), [scale, 0, 0, scale, 0, 0])
    assert.deepEqual(drawnSize, [scene.width, scene.height], 'views cover the same world area as the scaled context')
  }
  const plain = new Scene2D({})
  t.after(() => plain.end())
  assert.equal(view.scale, 1, 'a game that asks for no part draws one to one, as before')
})

test('on a phone a 2D scene shows its smaller phone view, drawn bigger', async t => {
  createPageElements()
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  t.mock.method(canvas2d, 'getContext', () => new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) }))
  const start = (width, height) => {
    Object.assign(canvas2d, { width, height })
    const scene = new Scene2D({ view: { width: 1920, height: 400 }, phoneView: { width: 1280, height: 267 } })
    t.after(() => scene.end())
  }
  start(844, 390)
  assert.equal(viewport.onPhone, true)
  assert.ok(Math.abs(viewport.scale - 844 / 1280) < 1e-9)
  start(1920, 1080)
  assert.equal(viewport.onPhone, false)
  assert.equal(viewport.scale, 1)
})

test('a 2D game keeps the world it laid out when the screen changes, scaled to fit it whole and centred', async t => {
  createPageElements()
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  const transforms = []
  t.mock.method(canvas2d, 'getContext', () => new Proxy({ setTransform: (...m) => transforms.push(m) },
    { get: (o, k) => o[k] ?? (() => {}) }))
  Object.assign(canvas2d, { width: 640, height: 300 })
  const scene = new Scene2D({ view: { width: 1920, height: 400 }, phoneView: { width: 960, height: 400 } })
  t.after(() => scene.end())
  const laidOut = [scene.width, scene.height]
  assert.ok(Math.abs(laidOut[1] - 450) < 1e-9)
  // a browser's bar takes 40 px of the screen
  Object.assign(canvas2d, { width: 640, height: 260 })
  assert.deepEqual([scene.width, scene.height], laidOut, 'the world stays as laid out')
  const scale = 260 / 450
  assert.ok(Math.abs(viewport.scale - scale) < 1e-9, 'and its whole height fits the lower screen')
  scene.draw()
  const [a, , , d, x, y] = transforms.at(-2)
  assert.ok(Math.abs(a - scale) < 1e-9 && a === d)
  assert.ok(Math.abs(x - (640 - 960 * scale) / 2) < 1e-9 && y === 0, 'centred across the screen')
})

test('a 2D game begun before a phone browser\'s bar comes back lays its world out for the lower screen, which it then fills', async t => {
  createPageElements()
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  t.mock.method(canvas2d, 'getContext', () => new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) }))
  // the browser measures the screen with its bar shown 340 px high, in a hidden box (happy-dom knows no svh)
  const append = document.body.append.bind(document.body)
  t.mock.method(document.body, 'append', (...nodes) => {
    for (const node of nodes) if (node.style?.visibility === 'hidden') node.getBoundingClientRect = () => ({ height: 340 })
    append(...nodes)
  })
  Object.assign(canvas2d, { width: 844, height: 390 })
  const scene = new Scene2D({ view: { width: 1920, height: 400 }, phoneView: { width: 1280, height: 267 } })
  t.after(() => scene.end())
  Object.assign(canvas2d, { width: 844, height: 340 })
  const { x, y } = viewport.offset
  assert.ok(Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9, `nothing of the screen left empty: ${x}, ${y}`)
  assert.ok(Math.abs(viewport.scale - 844 / 1280) < 1e-9)
})

test('a 2D game begun on a phone held upright fills the screen once it is turned and the browser\'s bar takes its height', async t => {
  createPageElements()
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  t.mock.method(canvas2d, 'getContext', () => new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) }))
  const { sideways } = viewport
  t.after(() => {
    viewport.sideways = sideways
  })
  viewport.sideways = true
  // upright, the screen is 794 px high with the bar shown (svh) and 844 px with it hidden (lvh), measured in that order
  const heights = [794, 844]
  const append = document.body.append.bind(document.body)
  t.mock.method(document.body, 'append', (...nodes) => {
    for (const node of nodes) if (node.style?.visibility === 'hidden') {
      const height = heights.shift()
      node.getBoundingClientRect = () => ({ height })
    }
    append(...nodes)
  })
  Object.assign(canvas2d, { width: 390, height: 844 })
  const scene = new Scene2D({ view: { width: 1920, height: 400 }, phoneView: { width: 1280, height: 267 } })
  t.after(() => scene.end())
  Object.assign(canvas2d, { width: 844, height: 340 })
  const { x, y } = viewport.offset
  assert.ok(Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9, `nothing of the screen left empty: ${x}, ${y}`)
})

test('a phone held upright is measured as lying sideways, as it is played, so a game laid out then fits it once turned', async t => {
  const { default: Scene2D } = await import('/core/Scene2D.js')
  createPageElements()
  const { canvas2d, viewport } = await import('/core/io/canvas2d.js')
  t.mock.method(canvas2d, 'getContext', () => new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) }))
  const { sideways } = viewport
  t.after(() => {
    viewport.sideways = sideways
  })
  const measured = (width, height) => {
    Object.assign(canvas2d, { width, height })
    const scene = new Scene2D({ view: { width: 1920, height: 400 }, phoneView: { width: 1280, height: 267 } })
    t.after(() => scene.end())
    return [viewport.onPhone, viewport.scale, viewport.width, viewport.height]
  }
  const turned = measured(844, 390)
  viewport.sideways = true
  assert.deepEqual(measured(390, 844), turned)
  viewport.sideways = false
  measured(390, 844)
  assert.equal(viewport.width, 1920, 'a screen not played sideways, as a tall window, is measured as it stands')
  assert.ok(viewport.height > 4000)
})

test('a discharged enemy leaves the world, its controllers and every list it was enlisted in, and only those', t => {
  const scene = createScene()
  t.after(() => scene.end())
  const targets = [], fighters = []
  const keep = {}
  scene.controllers.push(keep)
  const plane = { body: {}, view: {}, controllers: [{}, {}] }
  const other = { body: {}, view: {}, controllers: [{}] }
  scene.enlist(plane, targets, fighters)
  scene.enlist(other, targets)
  assert.equal(scene.controllers.length, 4)

  scene.discharge(plane)

  assert.deepEqual(targets, [other.body])
  assert.deepEqual(fighters, [])
  assert.deepEqual(scene.controllers, [keep, ...other.controllers])
  assert.ok(!scene.children.includes(plane.body) && !scene.children.includes(plane.view))
  assert.ok(scene.children.includes(other.body))
  assert.equal(scene.enlisted.has(plane), false)
  scene.discharge(plane)
  assert.deepEqual(targets, [other.body], 'a second discharge changes nothing')
})
