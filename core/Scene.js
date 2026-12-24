import Keyboard from './io/Keyboard.js'
import { keys } from './io/keys.js'
import GameLoop from './GameLoop.js'
import UI from '../ui/UI.js'
import GameSession from './runtime/GameSession.js'
import PausePolicy from './PausePolicy.js'
import World from './World.js'
import SceneAudio from './io/audio/SceneAudio.js'
import { admission } from './io/admission.js'
import runCleanups from './runtime/runCleanups.js'
import { HANDHELD_FPS, deathScreenDelay } from './constants.js'
import { gameplayInputAllowed } from './io/inputContext.js'
import { onDisplayResize } from './io/display.js'
import { isHandheld } from '/config.js'
import { uiTexts } from '/ui/texts.js'

// the scene that last showed each shared canvas; a scene ended late must not hide or wipe the next scene's drawing
const canvasOwners = new WeakMap()

export default class Scene {
  constructor({
    usePointerLock, controlKeys, goal, reportText, customStartScreen, startButtonText, showControls, uiStyle,
    controlModeChoice, canvas, disableEvents = false,
  } = {}) {
    this.canUsePointerLock = Boolean(usePointerLock)
    this.controlModeChoice = controlModeChoice
    this.controlMode = controlModeChoice?.default ?? null
    this.usePointerLock = this.canUsePointerLock && this.controlMode !== 'screen'
    this.disableEvents = disableEvents
    this.session = new GameSession()
    this.gameLoop = new GameLoop(this.loop, { maxFps: isHandheld ? HANDHELD_FPS : Infinity })
    this.ui = new UI(this, {
      reportText, goal, customStartScreen, startButtonText, showControls, controlKeys, uiStyle, controlModeChoice,
      ...disableEvents ? {} : { onStart: () => this.play(), onContinue: () => this.unpause() },
    })
    this.world = new World()
    /** The enemies `enlist` put in play, each with the lists its body joined. */
    this.enlisted = new Map()
    /** The keys held in this game, for the pause and for games whose players share the keyboard; it ends with the game. */
    this.keyboard = new Keyboard()
    this.session.scope.add(() => this.keyboard.end())
    this.sceneAudio = new SceneAudio()
    this.audioChildren = []

    this.canvas = canvas
    this.canvas.style.display = 'block'
    canvasOwners.set(canvas, this)
    this.stopDisplayResize = onDisplayResize(this.handleDisplayResize)

    if (disableEvents) return

    this.handleClick = this.handleClick.bind(this)
    this.unlockAudio = event => {
      if (event.isTrusted && !event.repeat) this.sceneAudio.unlock().catch(() => {})
    }
    document.addEventListener('click', this.unlockAudio, true)
    document.addEventListener('keydown', this.unlockAudio, true)
    document.addEventListener('click', this.handleClick)
    document.addEventListener('pointerdown', this.notePointer, true)
    // every game is played on a phone or a tablet lying sideways (owner, 2026-11-30); a touch screen with a mouse, as a
    // laptop's, cannot turn, and a narrow window on it is played as it stands
    if (isHandheld) this.ui.askForLandscape()
    this.pausePolicy = new PausePolicy({
      usePointerLock: this.usePointerLock, upright: isHandheld ? window.matchMedia('(orientation: portrait)') : null,
      pause: () => this.pause(),
      paused: () => this.gameLoop.isPaused && this.ui.screen === 'pause', resume: () => this.unpause(),
    })
  }

  init() {}

  add(...objects) {
    this.world.add(...objects)
    this.syncSounds()
  }

  /** Adds 2D objects drawn behind the others. */
  addBehind(...objects) {
    this.world.addBehind(...objects)
    this.syncSounds()
  }

  remove(...objects) {
    this.world.remove(...objects)
    this.syncSounds()
  }

  /**
   * Puts `piece`, `{ body, view, controllers }`, in play: in the world, its controllers running and its body in each of
   * `lists`, such as the targets. `discharge` takes it out of all of them, so none is left a target no one sees or a
   * controller that runs on.
   */
  enlist(piece, ...lists) {
    this.enlisted.set(piece, lists)
    this.controllers.push(...piece.controllers ?? [])
    for (const list of lists) list.push(piece.body)
    this.add(...[piece.body, piece.view].filter(Boolean))
  }

  /** Takes an enlisted `piece` out of play, out of everything `enlist` put it in. */
  discharge(piece) {
    const lists = this.enlisted.get(piece)
    if (!lists) return
    this.enlisted.delete(piece)
    for (const list of lists) if (list.includes(piece.body)) list.splice(list.indexOf(piece.body), 1)
    const kept = this.controllers.filter(controller => !piece.controllers?.includes(controller))
    this.controllers.splice(0, this.controllers.length, ...kept)
    this.remove(piece.body, piece.view)
  }

  syncSounds() {
    this.sceneAudio.sync([this.children, this.player, this.background, this.ui, this.audioChildren], this.session.state)
  }

  /** What drives the bodies, keys or AI; the scene assigns them and swaps them when its rules change control. */
  get controllers() {
    return this.world.controllers
  }

  get children() {
    return this.world.objects
  }

  get width() {
    return this.canvas.width
  }

  get height() {
    return this.canvas.height
  }

  get hasStartScreen() {
    return Boolean(this.ui.goal || this.ui.customStartScreen)
  }

  setControlMode(mode) {
    if (!this.controlModeChoice) return
    if (!['mouse', 'screen'].includes(mode)) throw new Error(`Unknown control mode: ${mode}`)
    this.controlMode = mode
    this.ui.setControlMode(mode)
    this.usePointerLock = this.canUsePointerLock && mode === 'mouse'
    this.pausePolicy?.setPointerLockEnabled(this.usePointerLock)
    this.controlInput?.setMode(mode)
    this.touchLook?.setEnabled(mode === 'screen')
    if (!this.usePointerLock && document.pointerLockElement === document.body
      && typeof document.exitPointerLock === 'function') document.exitPointerLock()
  }

  get free() {
    return false
  }

  /**
   * Whether the start screen shows while init() still loads, in place of the loading sign, so the player reads it
   * meanwhile (owner); what starts the game is held until `loaded`, the load SceneManager gives the scene, and the world
   * is drawn behind the screen once it is in. `firstView`, a promise init() may set at its start, is drawn before it.
   * A game whose introduction needs its loaded world, such as a film, says no.
   */
  get choiceWhileLoading() {
    return true
  }

  /** Whether smoke hides the world behind the start screen while it loads: a 3D world, which stands empty till then (owner). */
  get hazeWhileLoading() {
    return false
  }

  /** A click anywhere on the page, for games that react to it; the start and pause screens handle their own buttons. */
  handleClick() {}

  /** Waits for the pictures the first frame draws; a 3D scene loads its models in init(). */
  imagesLoaded() {
    return Promise.resolve()
  }

  /**
   * Shows what the game begins with, before the player starts it: its start screen over its first frame, drawn as
   * every frame is, at the scale of the screen. A game that plays a picture first shows the start screen at its end.
   */
  introduce() {
    // a game still loading behind its start screen is drawn once it has loaded (SceneManager)
    if (!this.loading) this.draw()
    this.ui.renderStartScreen()
  }

  /** Fits what the scene draws to the screen's new `{ width, height }`, as a 3D scene its renderer and camera. */
  handleResize() {}

  /**
   * A screen of a new size: the scene fits itself to it, and one standing still behind its start screen or pause draws
   * its frame again, as a canvas given a new size loses its picture; a running game draws its next frame anyway.
   */
  handleDisplayResize = area => {
    this.handleResize(area)
    const standing = this.session.state === 'ready' && !this.loading && !this.starting || this.gameLoop.isPaused
    if (standing && !this.ui.ended) this.draw()
  }

  /** Gets ready what the player chose on the start screen, such as a plane to load; a game with choices overrides it. */
  async prepare() {}

  /** Readies the drawing of what `prepare` added, so the first frames of play do not stall on it. */
  async readyFirstFrame() {}

  /**
   * Starts what the player chose: a paid game with a start screen costs one token after its choice is ready, so a
   * failed load costs nothing; a scene `prepaid` by the game it continues costs none. A second click while starting
   * does nothing; a scene ended meanwhile gives the token back.
   */
  async play(choice = null) {
    // a game that has begun, or is beginning, is not started again
    if (this.starting || !['loading', 'ready'].includes(this.session.state) || this.ui.ended) return
    this.starting = true
    // Pointer lock needs the start gesture, before preparation or payment awaits.
    this.lockPointer()
    // the next mission of a game already paid for starts without a token
    const paid = this.hasStartScreen && !this.free && !this.prepaid
    try {
      await this.ui.showPreparing(choice)
      if (this.ui.ended) return
      // a game that lets the player choose while it loads goes on once it has loaded (SceneManager)
      if (this.loaded && !await this.loaded.then(Boolean, () => false) || this.ui.ended) return
      await this.prepare(choice)
      if (this.ui.ended) return
      await this.readyFirstFrame()
      if (this.ui.ended) return
      let receipt = null
      if (paid) {
        try {
          receipt = await admission.charge()
        } catch {
          return this.ui.showStartNotice('Allow this site to save data to use arcade tokens.')
        }
        if (!receipt) return
        if (this.ui.ended) return await this.giveBack(receipt)
      }
      this.start()
    } finally {
      if (this.session.state !== 'running') this.ui.hidePreparing()
      if (!this.ui.ended && this.session.state !== 'running' && document.pointerLockElement === document.body
        && typeof document.exitPointerLock === 'function') document.exitPointerLock()
      this.starting = false
    }
  }

  async giveBack(receipt) {
    try {
      await admission.refund(receipt)
    } catch {
      this.ui.showStartNotice('The machine swallowed your token. Try giving it a kick.')
    }
  }

  /** A game played by touch does not lock the pointer; a mouse click in it, once it runs, locks it again. */
  notePointer = event => {
    this.pointerType = event.pointerType
    if (this.usePointerLock && event.pointerType === 'mouse' && !document.pointerLockElement
      && this.session.state === 'running' && !this.ui.screen && gameplayInputAllowed(event.target)) this.lockPointer()
  }

  lockPointer() {
    if (this.usePointerLock && this.pointerType !== 'touch' && typeof document.body.requestPointerLock === 'function')
      document.body.requestPointerLock()
  }

  start() {
    this.gameLoop.start()
    this.session.start()
    this.syncSounds()
    this.ui.clearGoal()
    if (this.canUsePointerLock && this.controlMode === 'screen') this.ui.showTouchShootHint(uiTexts.shootHint)
    this.focusCanvas()
    if (!this.starting) this.lockPointer()
  }

  focusCanvas() {
    if (this.disableEvents) return
    this.canvas.tabIndex = -1
    this.canvas.focus({ preventScroll: true })
  }

  end() {
    runCleanups([
      () => this.stopDisplayResize(),
      () => this.gameLoop.stop(),
      () => this.syncSounds(),
      () => this.sceneAudio.end(),
      () => this.world.end(this.player),
      () => this.session.dispose(),
      () => this.ui.end(),
      () => {
        if (canvasOwners.get(this.canvas) === this) this.clear()
      },
      () => {
        if (canvasOwners.get(this.canvas) !== this) return
        this.canvas.style.display = 'none'
        canvasOwners.delete(this.canvas)
      },
      () => document.removeEventListener('click', this.handleClick),
      () => document.removeEventListener('pointerdown', this.notePointer, true),
      () => document.removeEventListener('click', this.unlockAudio, true),
      () => document.removeEventListener('keydown', this.unlockAudio, true),
      () => this.pausePolicy?.end(),
    ])
  }

  pause() {
    // a picture played before the start may pause, but not its start screen, which waits for Start
    if (this.ui.outro || this.ui.screen === 'start' || !this.gameLoop.isRunning) return

    this.gameLoop.pause()
    this.session.pause()
    this.syncSounds()
    this.ui.showPauseScreen()
  }

  unpause() {
    this.gameLoop.unpause()
    this.session.resume()
    this.syncSounds()
    this.ui.hideScreen()
    this.focusCanvas()
    this.lockPointer()
  }

  handleInput(dt) {
    if (this.ui.outro) return

    // A decorative scene has no pause screen the player could leave with Continue.
    if (!this.disableEvents && this.keyboard.isDown(keys.pause)) this.pause()

    if (this.session.state !== 'running' || this.ui.screen) return
    this.world.handleInput(dt)
  }

  update(dt, t) {
    this.world.update(dt, t)
  }

  /** Told how long each frame of play took, `dt` seconds, for a scene that draws less where the device is slow. */
  keepPace() {}

  clear() {}

  render() {}

  /** Draws the frame: the scene cleared, then what it shows. */
  draw() {
    this.clear()
    this.render()
  }

  loop = (dt, t) => {
    const audioTime = this.session.presentationClock.now
    if (this.session.state === 'running' && !this.ui.screen) this.keepPace(dt)
    this.syncSounds()
    this.session.update(dt)
    this.handleInput(dt)
    this.update(dt, t)
    this.syncSounds()
    this.sceneAudio.update(this.session.presentationClock.now - audioTime)
    this.draw()
    this.ui.render(t)
  }

  finish() {
    this.gameLoop.stopTime()
    this.session.finish()
    this.syncSounds()
    if (this.usePointerLock && document.pointerLockElement === document.body
      && typeof document.exitPointerLock === 'function') document.exitPointerLock()
  }

  // scenes keep checking their end conditions every frame; the first result stands
  defeat(text) {
    if (this.ui.outro) return
    this.ui.showDefeatScreen(text)
    this.finish()
  }

  /**
   * The player is lost: the game runs on for `deathScreenDelay`, so the wreck is seen burning, sinking or falling, and
   * then the defeat is shown with `text`. Scenes call it every frame the player is lost; the first call stands.
   */
  lose(text) {
    if (this.losing) return
    this.losing = true
    this.session.gameplay.after(deathScreenDelay, () => this.defeat(text))
  }

  victory(text, title) {
    if (this.ui.outro) return
    this.ui.showVictoryScreen(text, title)
    this.finish()
  }

  sceneUI() {
    return ''
  }
}
