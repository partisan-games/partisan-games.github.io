import { keys, defaultAttackKey, keyCode } from './keys.js'
import { gameplayInputAllowed, isUiTarget } from './inputContext.js'

// prevent shake, click on enter, scroll, etc.
const preventSome = e => {
  if (['Space', 'Enter', 'PageUp', 'PageDown'].includes(keyCode(e)) || e.code.startsWith('Arrow'))
    e.preventDefault()
}

class Keyboard {
  #capsLock = false

  /**
   * `attackKey`: the code of the key that attacks, 'pointer' for the mouse button, or a list of them.
   * `touchPressesPointer`: whether a finger on the game holds the pointer as the mouse button does.
   */
  constructor({ listen = true, attackKey = defaultAttackKey, touchPressesPointer = true } = {}) {
    this.pressed = {}
    this.attackKey = attackKey
    this.touchPressesPointer = touchPressesPointer
    this.handlePointerDown = this.handlePointerDown.bind(this)
    this.handlePointerUp = this.handlePointerUp.bind(this)
    this.handleKeyDown = this.handleKeyDown.bind(this)
    this.handleKeyUp = this.handleKeyUp.bind(this)
    this.reset = this.reset.bind(this)
    this.handleFocus = this.handleFocus.bind(this)
    this.listen = false

    if (listen) this.setEnabled(true)
  }

  setEnabled(enabled) {
    if (this.listen === enabled) return
    this.listen = enabled
    const method = enabled ? 'addEventListener' : 'removeEventListener'
    document[method]('contextmenu', this.preventContextMenu)
    document[method]('keydown', this.handleKeyDown)
    document[method]('keyup', this.handleKeyUp)
    document[method]('pointerdown', this.handlePointerDown)
    document[method]('pointerup', this.handlePointerUp)
    document[method]('pointercancel', this.handlePointerCancel)
    document[method]('visibilitychange', this.reset)
    window[method]('blur', this.reset)
    document[method]('game-input-reset', this.reset)
    document[method]('focusin', this.handleFocus)
    if (!enabled) this.reset()
  }

  preventContextMenu = e => {
    if (gameplayInputAllowed(e.target)) e.preventDefault()
  }

  handleFocus = e => {
    if (isUiTarget(e.target)) this.reset()
  }

  handlePointerDown(e) {
    if (!gameplayInputAllowed(e.target) || (!this.touchPressesPointer && e.pointerType === 'touch')) return
    if (e.button === 0) this.pressed.pointer = true
  }

  handlePointerUp(e) {
    if (e.button === 0) this.pressed.pointer = false
  }

  handlePointerCancel = () => {
    this.pressed.pointer = false
  }

  handleKeyDown(e) {
    this.run = e.getModifierState?.(keys.run.lock) ?? false
    if (!gameplayInputAllowed(e.target)) return
    preventSome(e)
    this.pressed[keyCode(e)] = true
  }

  handleKeyUp(e) {
    this.pressed[keyCode(e)] = false
    this.run = e.getModifierState?.(keys.run.lock) ?? false
  }

  reset() {
    for (const key in this.pressed) delete this.pressed[key]
    this.#capsLock = false
  }

  /** Whether any key of a binding from core/io/keys.js is held. */
  isDown({ codes }) {
    if (this.listen && !gameplayInputAllowed()) return false
    return codes.some(code => this.pressed[code])
  }

  /* GETTERS & SETTERS */

  get up() {
    return this.isDown(keys.up)
  }

  // AI characters steer with a keyboard that does not listen
  set up(bool) {
    this.pressed[keys.up.codes[0]] = bool
  }

  get down() {
    return this.isDown(keys.down)
  }

  get left() {
    return this.isDown(keys.left)
  }

  get right() {
    return this.isDown(keys.right)
  }

  get forward() {
    return this.isDown(keys.forward)
  }

  get back() {
    return this.isDown(keys.back)
  }

  get strafeLeft() {
    return this.isDown(keys.strafeLeft)
  }

  get strafeRight() {
    return this.isDown(keys.strafeRight)
  }

  get turnLeft() {
    return this.isDown(keys.turnLeft)
  }

  get turnRight() {
    return this.isDown(keys.turnRight)
  }

  get lookUp() {
    return this.isDown(keys.lookUp)
  }

  get lookDown() {
    return this.isDown(keys.lookDown)
  }

  get run() {
    if (this.listen && !gameplayInputAllowed()) return false
    return this.#capsLock || this.isDown(keys.run)
  }

  set run(bool) {
    this.#capsLock = bool
  }

  get jump() {
    return this.isDown(keys.jump)
  }

  get brake() {
    return this.isDown(keys.brake)
  }

  get attack() {
    if (this.listen && !gameplayInputAllowed()) return false
    return [this.attackKey].flat().some(key => this.pressed[key])
  }

  get attack2() {
    return this.isDown(keys.attack2)
  }

  get special() {
    return this.isDown(keys.special)
  }

  get controlsPressed() {
    return this.up || this.down || this.left || this.right
  }

  get totalPressed() {
    return Object.values(this.pressed).filter(x => x).length
  }

  get keyPressed() {
    return this.totalPressed > 0
  }

  get touched() {
    return Object.keys(this.pressed).length > 0
  }

  end() {
    this.setEnabled(false)
    this.reset()
  }
}

export default Keyboard

