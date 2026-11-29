import { isTouchScreen, hasMouse } from '/config.js'
import Touch from './Touch.js'
import Keyboard from './Keyboard.js'
import { keys } from './keys.js'

/** The events after which the keyboard may hold other keys than before, on the document and on the window. */
const keyChanges = { document: ['keydown', 'keyup', 'visibilitychange', 'game-input-reset'], window: ['blur'] }

/**
 * Interface for all user inputs. A button on the screen looks pressed while its key is held on the keyboard too
 * (owner, 2026-11-29).
 */
class Input {
  constructor({ useKeyboard = hasMouse, useJoystick = isTouchScreen, buttonDict, attackKey, touchPressesPointer } = {}) {
    if (useKeyboard) this.keyboard = new Keyboard({ attackKey, touchPressesPointer })
    this.screen = new Touch({ useJoystick, buttonDict })
    if (this.keyboard) this.listenKeys('addEventListener')
  }

  listenKeys(method) {
    keyChanges.document.forEach(type => document[method](type, this.showKeys))
    keyChanges.window.forEach(type => window[method](type, this.showKeys))
  }

  showKeys = () => this.screen.showHeld(key => this.keyboard[key])

  get up() {
    return this.keyboard?.up || this.screen?.up
  }

  get down() {
    return this.keyboard?.down || this.screen?.down
  }

  get left() {
    return this.keyboard?.left || this.screen?.left
  }

  get right() {
    return this.keyboard?.right || this.screen?.right
  }

  get strafeLeft() {
    return this.keyboard?.strafeLeft
  }

  get strafeRight() {
    return this.keyboard?.strafeRight
  }

  get run() {
    return this.keyboard?.run || this.screen?.run
  }

  get jump() {
    return this.keyboard?.jump || this.screen?.jump
  }

  get attack() {
    return this.keyboard?.attack || this.screen?.attack
  }

  get attack2() {
    return this.keyboard?.attack2 || this.screen?.attack2
  }

  get special() {
    return this.keyboard?.special || this.screen?.special
  }

  /** The crouch key, or on a touch screen the special button, which a game that crouches shows for it. */
  get crouch() {
    return this.keyboard?.isDown(keys.crouch) || this.screen?.special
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
    if (this.keyboard) this.listenKeys('removeEventListener')
    this.screen?.end()
    this.keyboard?.end()
  }
}

export default Input