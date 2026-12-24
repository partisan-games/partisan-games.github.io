import { gameplayInputAllowed } from '/core/io/inputContext.js'
import { displayArea, pointOnDisplay } from '/core/io/display.js'

/** Radians a character turns for each pixel a finger drags. */
const sensitivity = .005
const tapDistance = 12
const tapDuration = .125

/**
 * Turns and raises the aim while a finger drags; a short touch can trigger an action instead. The drag is spent on the
 * next update, so the body turns only as the game runs.
 */
export default class TouchLook {
  constructor(body, { onTap } = {}) {
    this.body = body
    this.onTap = onTap
    this.moved = { x: 0, y: 0 }
    this.finger = null
    this.touchAction = document.body.style.touchAction
    this.enabled = false
    this.setEnabled(true)
    document.addEventListener('pointerdown', this.down)
    document.addEventListener('pointermove', this.move)
    document.addEventListener('pointerup', this.up)
    document.addEventListener('pointercancel', this.cancel)
    document.addEventListener('visibilitychange', this.reset)
    document.addEventListener('game-input-reset', this.reset)
    window.addEventListener('blur', this.reset)
  }

  setEnabled(enabled) {
    if (this.enabled === enabled) return
    this.enabled = enabled
    this.reset()
    if (enabled) {
      this.touchAction = document.body.style.touchAction
      // a drag across the game turns the view instead of scrolling or zooming the page
      document.body.style.touchAction = 'none'
    } else document.body.style.touchAction = this.touchAction
  }

  down = event => {
    if (!this.enabled || event.pointerType !== 'touch' || this.finger || !gameplayInputAllowed(event.target)) return
    // the left half belongs to the thumb that drives, where the game has a ring for it
    if (document.querySelector('.joystick') && pointOnDisplay(event).x < displayArea().width / 2) return
    this.finger = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0, elapsed: 0 }
  }

  move = event => {
    if (!this.enabled) return
    const { finger } = this
    if (event.pointerId !== finger?.id) return
    const x = event.clientX - finger.x, y = event.clientY - finger.y
    finger.distance += Math.hypot(x, y)
    this.moved.x += x
    this.moved.y += y
    finger.x = event.clientX
    finger.y = event.clientY
  }

  up = event => {
    const { finger } = this
    if (event.pointerId !== finger?.id) return
    this.finger = null
    if (finger.distance <= tapDistance && finger.elapsed <= tapDuration && gameplayInputAllowed(event.target))
      this.onTap?.()
  }

  cancel = event => {
    if (event.pointerId === this.finger?.id) this.finger = null
  }

  reset = () => {
    this.finger = null
    this.moved.x = this.moved.y = 0
  }

  update(dt = 0) {
    if (!this.enabled) return
    if (this.finger) this.finger.elapsed += dt
    const { moved } = this
    this.body.look(-moved.x * sensitivity, -moved.y * sensitivity)
    moved.x = moved.y = 0
  }

  end() {
    this.setEnabled(false)
    document.removeEventListener('pointerdown', this.down)
    document.removeEventListener('pointermove', this.move)
    document.removeEventListener('pointerup', this.up)
    document.removeEventListener('pointercancel', this.cancel)
    document.removeEventListener('visibilitychange', this.reset)
    document.removeEventListener('game-input-reset', this.reset)
    window.removeEventListener('blur', this.reset)
  }
}
