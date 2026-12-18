import Spinner from '/ui/Spinner.js'
import { gameClosing, gameOpening, gameOpened } from '/core/sharedCaches.js'
import { gameAssetContext } from '/core/io/phoneAssets.js'

const validPath = /^[\w-]+$/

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

  endScene() {
    this.scene?.end()
    this.scene = null
    gameClosing()
  }

  /** Ends the game and abandons one still loading, as on the way back to the menu. */
  leave() {
    this.startId++
    this.spinner?.hide()
    this.endScene()
  }

  /**
   * Only the latest call wins; older pending starts are abandoned. `prepaid` starts a scene that continues a game already paid
   * for, such as its next mission. `presentAfter` lets loading run before the scene can be shown.
   */
  async start(path, showSpinner = true, { prepaid = false, presentAfter, onPrepared } = {}) {
    const startId = ++this.startId
    const isCurrent = () => startId === this.startId
    let loading = true
    const showLoading = () => {
      if (!loading || !isCurrent()) return
      this.initSpinner()
      this.spinner.show()
    }

    try {
      if (showSpinner && presentAfter) presentAfter.then(showLoading)
      else if (showSpinner) showLoading()
      this.endScene()

      if (!validPath.test(path)) throw new Error(`Invalid scene name: ${path}`)

      const [module, gameAssets] = await Promise.all([this.importScene(path), gameAssetContext()])
      if (!isCurrent()) return

      // a scene gets its options by name; only one that starts the next scene itself uses the manager
      gameOpening(gameAssets)
      const SceneClass = module.default
      const scene = this.scene = new SceneClass({ manager: this })
      scene.gameAssets = gameAssets
      scene.prepaid = prepaid
      await scene.init()
      // a newer start ended this scene while init was still running; end what init set up after that
      if (!isCurrent()) return scene.end()
      gameOpened()
      await scene.imagesLoaded()
      loading = false
      if (!isCurrent() || this.scene !== scene) return
      onPrepared?.()
      if (presentAfter) await presentAfter
      if (!isCurrent() || this.scene !== scene) return
      scene.session.ready()
      scene.ui.loaded()
      scene.syncSounds?.()

      await this.handleIntro()
    } catch (error) {
      if (!isCurrent()) return
      this.endScene()
      throw error
    } finally {
      loading = false
      if (isCurrent()) this.spinner?.hide()
    }
  }
}

export default SceneManager
