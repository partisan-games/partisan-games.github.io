import { isTouchScreen, hasMouse } from '/config.js'
import Touch from './Touch.js'
import Keyboard from './Keyboard.js'
import { keys } from './keys.js'

/** The events after which the keyboard may hold other keys than before, on the document and on the window. */
const keyChanges = { document: ['keydown', 'keyup', 'visibilitychange', 'game-input-reset'], window: ['blur'] }

/** The actions a touch screen does only by a button of their own, which a game that reads one must show. */
const buttonActions = ['attack', 'attack2', 'special', 'crouch']

/**
 * Interface for all user inputs. A touch screen shows the ring and the buttons, and where the device has a keyboard too
 * both work at any time; without a touch screen there are none on the screen (owner). A game that locks the mouse shows
 * them only in its `screen` mode, as a browser reports every finger where the locked mouse stands. A button on the
 * screen looks pressed while its key is held on the keyboard too (owner, 2026-11-29).
 */
class Input {
  constructor({
    useKeyboard = hasMouse, screenControls = isTouchScreen, useJoystick = true, arrows, buttonDict, attackKey, touchPressesPointer, mode,
    screenArrowsStrafe = false, sidesTurn = false, tapToAttack = false, toggleRun = false, arrowPad = false, leftFire = false,
  } = {}) {
    if (mode !== undefined && !['mouse', 'screen'].includes(mode)) throw new Error(`Unknown input mode: ${mode}`)
    if (mode === 'mouse' && !useKeyboard) throw new Error('Mouse controls require a keyboard input.')
    if (useKeyboard) this.keyboard = new Keyboard({ attackKey, touchPressesPointer })
    this.screen = new Touch({
      useJoystick, arrows,
      buttonDict, enabled: screenControls && mode !== 'mouse', toggleRun, arrowPad, leftFire,
    })
    if (this.keyboard) this.listenKeys('addEventListener')
    this.mode = mode ?? null
    this.screenArrowsStrafe = screenArrowsStrafe
    this.sidesTurn = sidesTurn
    this.tapToAttack = tapToAttack
    this.tapAttackPending = false
    /** Whether the game is played on a touch screen, where each action it reads needs a control there. */
    this.onTouchScreen = isTouchScreen
    this.lacking = new Set()
    if (tapToAttack) {
      document.addEventListener('visibilitychange', this.resetTapAttack)
      document.addEventListener('game-input-reset', this.resetTapAttack)
      window.addEventListener('blur', this.resetTapAttack)
    }
  }

  setMode(mode) {
    if (!['mouse', 'screen'].includes(mode)) throw new Error(`Unknown input mode: ${mode}`)
    if (mode === this.mode) return
    if (mode === 'mouse' && !this.keyboard) throw new Error('Mouse controls require a keyboard input.')
    this.mode = mode
    this.tapAttackPending = false
    this.screen.setMode(mode)
  }

  queueTapAttack() {
    if (this.tapToAttack && this.mode !== 'mouse') this.tapAttackPending = true
  }

  consumeTapAttack() {
    const pending = this.tapAttackPending
    this.tapAttackPending = false
    return pending
  }

  resetTapAttack = () => {
    this.tapAttackPending = false
  }

  listenKeys(method) {
    keyChanges.document.forEach(type => document[method](type, this.showKeys))
    keyChanges.window.forEach(type => window[method](type, this.showKeys))
  }

  showKeys = () => this.screen.showHeld(key => key === 'crouch'
    ? this.keyboard?.isDown(keys.crouch) : this.keyboard?.[key])

  get up() {
    return this.keyboard?.up || this.screen?.up
  }

  get down() {
    return this.keyboard?.down || this.screen?.down
  }

  get left() {
    return this.keyboard?.left || (!this.screenArrowsStrafe && this.screen?.left)
  }

  get right() {
    return this.keyboard?.right || (!this.screenArrowsStrafe && this.screen?.right)
  }

  /** Ahead and back of a body that aims: WASD and the screen's up and down, never the keyboard's arrows. */
  get forward() {
    return this.keyboard?.forward || this.screen?.up
  }

  get back() {
    return this.keyboard?.back || this.screen?.down
  }

  /**
   * The arrows turn and raise the aim of a body that aims; the screen's arrows turn it unless they strafe. A body seen
   * from behind (`sidesTurn`) turns on A and D too, as it has no aim to keep while it steps aside.
   */
  get turnLeft() {
    return this.keyboard?.turnLeft || (this.sidesTurn && this.keyboard?.strafeLeft) || (!this.screenArrowsStrafe && this.screen?.left)
  }

  get turnRight() {
    return this.keyboard?.turnRight || (this.sidesTurn && this.keyboard?.strafeRight) || (!this.screenArrowsStrafe && this.screen?.right)
  }

  get lookUp() {
    return this.keyboard?.lookUp
  }

  get lookDown() {
    return this.keyboard?.lookDown
  }

  get strafeLeft() {
    return (!this.sidesTurn && this.keyboard?.strafeLeft) || this.screen?.strafeLeft
      || (this.screenArrowsStrafe && this.screen?.left)
  }

  get strafeRight() {
    return (!this.sidesTurn && this.keyboard?.strafeRight) || this.screen?.strafeRight
      || (this.screenArrowsStrafe && this.screen?.right)
  }

  /** A thumb that pushes the ring to its edge runs too. */
  get run() {
    return this.keyboard?.run || this.screen?.run || this.screen?.stickAtEdge
  }

  /** Where the thumb pushes the ring, `x` and `y` from -1 to 1, down and right positive; null while it is free. */
  get stick() {
    return this.screen?.stick ?? null
  }

  get jump() {
    return this.keyboard?.jump || this.screen?.jump
  }

  get brake() {
    return this.keyboard?.brake || this.screen?.brake
  }

  get attack() {
    this.needsTouch('attack')
    return this.keyboard?.attack || this.screen?.attack
  }

  get attack2() {
    this.needsTouch('attack2')
    return this.keyboard?.attack2 || this.screen?.attack2
  }

  get special() {
    this.needsTouch('special')
    return this.keyboard?.special || this.screen?.special
  }

  /** Keep crouch separate from the special action, which can throw or take an item. */
  get crouch() {
    this.needsTouch('crouch')
    return this.keyboard?.isDown(keys.crouch) || this.screen?.crouch
  }

  /**
   * A game that reads `action` on a touch screen, whose controls there have no button for it, cannot be played there
   * whole: it is reported once, as an error a check catches. A tap or the left fire button attacks too.
   */
  needsTouch(action) {
    if (!this.onTouchScreen || !this.screen.enabled || this.lacking.has(action) || !buttonActions.includes(action)) return
    if (this.screen.buttonDict && action in this.screen.buttonDict) return
    if (action === 'attack' && (this.tapToAttack || this.screen.leftFire)) return
    this.lacking.add(action)
    console.error(`No touch control for "${action}", which the game reads`)
  }

  get pressed() {
    return this.keyboard?.pressed ?? {}
  }

  get controlsPressed() {
    return Boolean(this.keyboard?.controlsPressed || this.screen?.controlsPressed)
  }

  get keyPressed() {
    return Boolean(this.keyboard?.keyPressed || this.screen?.keyPressed)
  }

  get touched() {
    return this.keyboard?.touched
  }

  end() {
    this.resetTapAttack()
    if (this.tapToAttack) {
      document.removeEventListener('visibilitychange', this.resetTapAttack)
      document.removeEventListener('game-input-reset', this.resetTapAttack)
      window.removeEventListener('blur', this.resetTapAttack)
    }
    if (this.keyboard) this.listenKeys('removeEventListener')
    this.screen?.end()
    this.keyboard?.end()
  }
}

export default Input