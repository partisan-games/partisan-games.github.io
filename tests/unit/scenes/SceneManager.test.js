import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import SceneManager from '/scenes/SceneManager.js'
import { createSceneClass, flush } from '../helpers/scenes.js'
import { shareCache } from '/core/sharedCaches.js'

let modules, imported, spinner, haze

const createManager = () => {
  SceneManager.instance = null
  const manager = new SceneManager(path => {
    imported.push(path)
    return modules[path]()
  })
  manager.spinner = spinner
  manager.haze = haze
  return manager
}

beforeEach(() => {
  modules = {}
  imported = []
  spinner = { visible: false, show() {
    this.visible = true
  }, hide() {
    this.visible = false
  } }
  haze = { state: 'off', show() {
    this.state = 'on'
  }, clear() {
    this.state = 'clearing'
  }, hide() {
    this.state = 'off'
  }, get visible() {
    return this.state === 'on'
  } }
})

test('starts a scene and hides the spinner', async() => {
  const log = []
  modules.game = async() => ({ default: createSceneClass({ log }) })

  await createManager().start('game')

  assert.equal(log[0].started, 1)
  assert.equal(spinner.visible, false)
})

test('an invalid scene name is rejected without importing anything', async() => {
  await assert.rejects(createManager().start('../secret'), /Invalid scene name/)
  assert.deepEqual(imported, [])
  assert.equal(spinner.visible, false)
})

test('a failed import rejects, leaves no scene and hides the spinner', async() => {
  modules.broken = () => Promise.reject(new Error('404'))
  const manager = createManager()

  await assert.rejects(manager.start('broken'), /404/)
  assert.equal(manager.scene, null)
  assert.equal(spinner.visible, false)
})

test('a failing init ends the half-built scene', async() => {
  const log = []
  modules.game = async() => ({ default: createSceneClass({ log, init: () => Promise.reject(new Error('model')) }) })
  const manager = createManager()

  await assert.rejects(manager.start('game'), /model/)
  assert.equal(log[0].ended, 1)
  assert.equal(manager.scene, null)
})

test('of two quick starts only the latest one runs and the older one stays silent', async() => {
  const log = []
  let finishSlowInit
  modules.slow = async() => ({ default: createSceneClass({ log, init: () => new Promise(r => {
    finishSlowInit = r
  }) }) })
  modules.fast = async() => ({ default: createSceneClass({ log }) })
  const manager = createManager()

  const slow = manager.start('slow')
  await flush()
  await manager.start('fast')
  finishSlowInit()
  await slow

  const [slowScene, fastScene] = log
  assert.equal(slowScene.ended, 2) // by the newer start, then again for what its init set up afterwards
  assert.equal(slowScene.started, 0)
  assert.equal(fastScene.started, 1)
  assert.equal(manager.scene, fastScene)
})

test('waits for the background image and reports a failed image without starting', async() => {
  for (const eventName of ['load', 'error']) {
    const log = []
    const image = Object.assign(new EventTarget(), { complete: false })
    modules.game = async() => ({ default: createSceneClass({ log, background: { image } }) })

    const starting = createManager().start('game')
    await flush()
    assert.equal(log[0].started, 0)

    image.dispatchEvent(new Event(eventName))
    if (eventName === 'load') {
      await starting
      assert.equal(log[0].started, 1)
    } else {
      await assert.rejects(starting, /Image could not be loaded/)
      assert.equal(log[0].started, 0)
      assert.equal(log[0].ended, 1)
    }
    assert.equal(spinner.visible, false)
  }
})

test('introduces a scene with a start screen once its pictures are ready, then hides the spinner', async() => {
  const calls = []
  let finishImages
  const ready = new Promise(resolve => {
    finishImages = resolve
  })
  const log = []
  modules.game = async() => ({ default: class extends createSceneClass({ log }) {
    constructor() {
      super()
      this.hasStartScreen = true
    }
    imagesLoaded() {
      return ready
    }
    introduce() {
      calls.push('introduce')
    }
  } })
  const starting = createManager().start('game')
  await flush()
  assert.deepEqual(calls, [])
  assert.equal(spinner.visible, true)
  assert.equal(log[0].session.state, 'loading')
  finishImages()
  await starting
  assert.deepEqual(calls, ['introduce'])
  assert.equal(log[0].session.state, 'ready')
  assert.equal(log[0].started, 0)
  assert.equal(spinner.visible, false)
})

test('a game that lets the player choose while it loads shows its start screen before its load ends', async() => {
  const calls = []
  let finishInit
  const log = []
  let showView
  modules.game = async() => ({ default: class extends createSceneClass({ log, init: () => new Promise(resolve => {
    finishInit = resolve
  }) }) {
    constructor() {
      super()
      this.hasStartScreen = true
    }
    get choiceWhileLoading() {
      return true
    }
    get hazeWhileLoading() {
      return true
    }
    init() {
      this.firstView = new Promise(resolve => {
        showView = resolve
      })
      return super.init()
    }
    introduce() {
      calls.push('introduce')
    }
    draw() {
      calls.push('draw')
    }
  } })
  const starting = createManager().start('game')
  await flush()
  const [scene] = log
  assert.deepEqual(calls, ['introduce'], 'the start screen shows at once, the player reads it while the game loads')
  assert.equal(scene.session.state, 'ready')
  assert.equal(spinner.visible, false)
  assert.equal(haze.state, 'on', 'smoke hides the empty world behind the start screen')
  showView()
  await flush()
  assert.deepEqual(calls, ['introduce', 'draw'], 'the first view is drawn behind it once ready')
  finishInit()
  await starting
  assert.equal(await scene.loaded, true)
  assert.deepEqual(calls, ['introduce', 'draw', 'draw'], 'and the loaded world after it')
  assert.equal(haze.state, 'clearing', 'the smoke clears once the level is in')
})

test('a game left or failing while the player chooses ends and does not draw again', async() => {
  const log = []
  let failInit
  modules.game = async() => ({ default: class extends createSceneClass({ log, init: () => new Promise((_, reject) => {
    failInit = reject
  }) }) {
    constructor() {
      super()
      this.hasStartScreen = true
    }
    get choiceWhileLoading() {
      return true
    }
    get hazeWhileLoading() {
      return true
    }
    introduce() {}
    draw() {
      assert.fail('drawn after a failed load')
    }
  } })
  const manager = createManager()
  const starting = manager.start('game')
  await flush()
  assert.equal(haze.state, 'on')
  failInit(new Error('model'))
  await assert.rejects(starting, /model/)
  assert.equal(haze.state, 'off', 'a failed load takes the smoke away at once')
  assert.equal(await log[0].loaded.then(Boolean, () => false), false)
  assert.equal(log[0].ended, 1)
  assert.equal(manager.scene, null)

  const left = manager.start('game')
  await flush()
  manager.leave()
  assert.equal(haze.state, 'off', 'leaving takes the smoke away with the game')
  failInit(new Error('model'))
  await left
  assert.equal(log[1].ended, 1)
})

test('finishing old image loading cannot draw or start a scene after navigation', async() => {
  let finishImages
  const ready = new Promise(resolve => {
    finishImages = resolve
  })
  const log = []
  modules.old = async() => ({ default: class extends createSceneClass({ log }) {
    imagesLoaded() {
      return ready
    }
  } })
  modules.next = async() => ({ default: createSceneClass({ log }) })
  const manager = createManager()
  const old = manager.start('old')
  await flush()
  await manager.start('next')
  finishImages()
  await old
  assert.equal(log[0].started, 0)
  assert.equal(log[0].session.state, 'disposed')
  assert.equal(log[1].started, 1)
  assert.equal(manager.scene, log[1])
})

test('leaving a replay releases detached assets before its old import finishes', async() => {
  const log = []
  const SceneClass = createSceneClass({ log })
  let resolveImport, released = 0
  modules.game = async() => ({ default: SceneClass })
  modules.next = async() => ({ default: SceneClass })
  const manager = createManager()
  await manager.start('game')
  manager.scene.takeReplayAssets = () => ({ assets: {}, release: () => {
    released++
  } })
  manager.scene.session.finish()
  modules.game = () => new Promise(resolve => {
    resolveImport = resolve
  })

  const replay = manager.start('game', true, { replay: true })
  await manager.start('next')
  assert.equal(released, 1)
  resolveImport({ default: SceneClass })
  await replay

  assert.equal(released, 1)
  assert.equal(log.length, 2)
  assert.equal(manager.scene, log[1])
})

test('a replay that rejects retained assets releases them once and opens a clean scene', async() => {
  const log = []
  const assets = {}
  let released = 0
  modules.game = async() => ({ default: class extends createSceneClass({ log }) {
    takeReplayAssets() {
      return { assets, release: () => {
        released++
      } }
    }

    init(retained) {
      if (retained === assets) throw new Error('unusable assets')
    }
  } })
  const manager = createManager()
  await manager.start('game')
  manager.scene.session.finish()
  await manager.start('game', true, { replay: true })

  assert.equal(released, 1)
  assert.deepEqual(log.map(scene => scene.session.state), ['disposed', 'disposed', 'running'])
  assert.equal(spinner.visible, false)
})

test('changing the viewport before replay opens the game without retaining old assets', async t => {
  let width = 640
  t.mock.getter(window, 'innerWidth', () => width)
  let transfers = 0
  modules.game = async() => ({ default: class extends createSceneClass() {
    takeReplayAssets() {
      transfers++
    }
  } })
  const manager = createManager()
  await manager.start('game')
  manager.scene.session.finish()
  width = 720
  await manager.start('game', true, { replay: true })

  assert.equal(transfers, 0)
  assert.equal(manager.scene.session.state, 'running')
})

test('a scene gets its options by name, the manager among them, and none of the manager\'s own fields', async() => {
  let received
  modules.game = async() => ({ default: class extends createSceneClass() {
    constructor(options) {
      super()
      received = options
    }
  } })
  const manager = createManager()
  await manager.start('game')
  assert.deepEqual(Object.keys(received), ['manager'])
  assert.equal(received.manager, manager)
})

test('the shared caches hear of a game opening before its init and of it opened after, not of one abandoned', async() => {
  const heard = []
  shareCache({ opening: () => heard.push('opening'), opened: () => heard.push('opened') })
  let finishOld
  modules.old = async() => ({ default: createSceneClass({ init: () => new Promise(done => {
    finishOld = done
  }) }) })
  modules.game = async() => ({ default: createSceneClass({ init: () => heard.push('init') }) })
  const manager = createManager()
  const old = manager.start('old')
  await flush()
  await manager.start('game')
  finishOld()
  await old
  assert.deepEqual(heard, ['opening', 'opening', 'init', 'opened'])
})
