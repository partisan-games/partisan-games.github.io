import Spinner from '/ui/Spinner.js'
import Haze from '/ui/Haze.js'
import { gameClosing, gameOpening, gameOpened } from '/core/sharedCaches.js'
import { gameAssetContext } from '/core/io/phoneAssets.js'

const validPath = /^[\w-]+$/
const displayKey = () => `${window.innerWidth}x${window.innerHeight}@${window.devicePixelRatio}`

class SceneManager {
  static instance = null

  constructor(importScene = path => import(`/scenes/${path}/Main.js`)) {
    if (SceneManager.instance)
      return SceneManager.instance

    this.importScene = importScene
    this.scene = null
    this.startId = 0
    SceneManager.instance = this
  }

  /** Shows the start screen, or starts a game that has none. */
  async handleIntro() {
    const { scene } = this
    if (!scene.hasStartScreen) return scene.start()
    // the next mission of a paid game goes on without the start screen
    if (scene.prepaid) {
      await scene.play()
      if (scene.session.state !== 'ready' || this.scene !== scene) return
    }
    scene.introduce()
  }

  initSpinner() {
    this.spinner ??= new Spinner()
  }

  initHaze() {
    this.haze ??= new Haze()
  }

  endScene() {
    const release = this.pendingReplay
    this.pendingReplay = null
    release?.()
    this.scene?.end()
    this.scene = null
    this.scenePath = null
    gameClosing()
  }

  /** Ends the game and abandons one still loading, as on the way back to the menu. */
  leave() {
    this.startId++
    this.spinner?.hide()
    this.haze?.hide()
    this.endScene()
  }

  /**
   * Only the latest call wins; older pending starts are abandoned. `prepaid` starts a scene that continues a game already paid
   * for, such as its next mission. `presentAfter` lets loading run before the scene can be shown.
   */
  async start(path, showSpinner = true, { prepaid = false, presentAfter, onPrepared, replay = false } = {}) {
    const startId = ++this.startId
    const isCurrent = () => startId === this.startId
    const display = displayKey()
    let retained
    let cleanup
    const release = () => {
      const dispose = cleanup
      cleanup = null
      dispose?.()
    }
    let loading = true
    const showLoading = () => {
      if (!loading || !isCurrent()) return
      this.initSpinner()
      this.spinner.show()
    }

    try {
      if (replay && path === this.scenePath && display === this.sceneDisplay && this.scene?.session.state === 'finished') {
        retained = this.scene.takeReplayAssets?.()
        cleanup = retained?.release
      }
      if (showSpinner && presentAfter) presentAfter.then(showLoading)
      else if (showSpinner) showLoading()
      this.haze?.hide()
      this.endScene()
      if (retained) this.pendingReplay = release

      if (!validPath.test(path)) throw new Error(`Invalid scene name: ${path}`)

      const [module, gameAssets] = await Promise.all([this.importScene(path), gameAssetContext()])
      if (!isCurrent()) return
      if (retained && display !== displayKey()) {
        release()
        return this.start(path, showSpinner, { prepaid, presentAfter, onPrepared, replay })
      }

      // a scene gets its options by name; only one that starts the next scene itself uses the manager
      gameOpening(gameAssets)
      const SceneClass = module.default
      const scene = this.scene = new SceneClass({ manager: this })
      this.scenePath = path
      this.sceneDisplay = display
      if (scene.configureGameAssets) scene.configureGameAssets(gameAssets, retained?.assets)
      else scene.gameAssets = gameAssets
      scene.prepaid = prepaid
      scene.replay = replay
      if (retained) {
        scene.session.scope.add(release)
        this.pendingReplay = null
      }
      const load = async() => {
        await (retained ? scene.init(retained.assets) : scene.init())
        release()
        // a newer start ended this scene while init was still running; end what init set up after that
        if (!isCurrent()) {
          scene.end()
          return false
        }
        gameOpened()
        await scene.imagesLoaded()
        return isCurrent() && this.scene === scene
      }
      const loaded = load()
      // a game that lets the player choose while it loads shows its start screen at once; what starts it is held till then.
      // The next mission of a paid game has no start screen, so the loading sign stays for it.
      const early = scene.choiceWhileLoading && scene.hasStartScreen && !prepaid
      if (early) {
        scene.loaded = loaded
        scene.loading = true
        scene.ui.holdStart(loaded)
        loaded.catch(() => {})
      } else if (!await loaded) return
      loading = false
      if (!isCurrent() || this.scene !== scene) return
      onPrepared?.()
      if (presentAfter) await presentAfter
      if (!isCurrent() || this.scene !== scene) return
      scene.session.ready()
      scene.ui.loaded()
      scene.syncSounds?.()
      let settled = false
      if (early) {
        this.spinner?.hide()
        loaded.finally(() => {
          settled = true
        }).catch(() => {})
      }

      await this.handleIntro()
      if (early && scene.hazeWhileLoading && !settled && isCurrent() && this.scene === scene) {
        this.initHaze()
        this.haze.show()
      }
      if (early) {
        // the start screen, shown at once, gets behind it the view init() begins with, then the world once that is in
        const drawBehind = () => isCurrent() && this.scene === scene && scene.session.state === 'ready' && !scene.starting
          && scene.draw()
        if (scene.firstView) {
          await scene.firstView
          drawBehind()
        }
        if (!await loaded) return
        scene.loading = false
        drawBehind()
        if (isCurrent()) this.haze?.clear()
      }
    } catch (error) {
      if (!isCurrent()) return
      this.endScene()
      if (retained) return this.start(path, showSpinner, { prepaid, presentAfter, onPrepared, replay })
      throw error
    } finally {
      loading = false
      release()
      if (isCurrent()) this.spinner?.hide()
      if (isCurrent() && this.haze?.visible) this.haze.hide()
    }
  }
}

export default SceneManager
