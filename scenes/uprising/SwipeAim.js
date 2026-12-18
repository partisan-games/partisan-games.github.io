import { gameplayInputAllowed } from '/core/io/inputContext.js'

/** How far in px a finger may wander and still hold fire, and past which a drag aims. */
const slop = 12
/** How long in seconds a still finger waits before it charges, so a drag that starts slowly never fires. */
const holdDelay = .12

/**
 * The phone's mortar control with no buttons on the screen: a finger dragged up or down from where it touched raises
 * or lowers the barrel while it stays there; a finger held still charges, and letting it go fires. It holds `up`,
 * `down` and `attack` as the touch controls do, for CannonKeys; `update(dt)` lets the held time count in game time.
 * `used` tells that the player has aimed or fired with it once.
 */
export default class SwipeAim {
  constructor() {
    this.finger = null
    this.used = false
    this.up = this.down = this.attack = false
    this.listeners = [['pointerdown', this.press], ['pointermove', this.move], ['pointerup', this.lift],
      ['pointercancel', this.lift], ['game-input-reset', this.release], ['visibilitychange', this.release]]
    for (const [type, handler] of this.listeners) document.addEventListener(type, handler)
    window.addEventListener('blur', this.release)
  }

  press = event => {
    if (event.pointerType !== 'touch' || this.finger || !gameplayInputAllowed(event.target)) return
    this.finger = { id: event.pointerId, x: event.clientX, y: event.clientY, still: true, held: 0 }
  }

  move = event => {
    const { finger } = this
    if (event.pointerId !== finger?.id || this.attack) return
    const dy = event.clientY - finger.y
    if (finger.still && Math.hypot(event.clientX - finger.x, dy) > slop) finger.still = false
    if (finger.still) return
    this.up = dy < -slop
    this.down = dy > slop
    this.used ||= this.up || this.down
  }

  lift = event => {
    if (event.pointerId === this.finger?.id) this.release()
  }

  release = () => {
    this.finger = null
    this.up = this.down = this.attack = false
  }

  update(dt) {
    const { finger } = this
    if (!finger?.still || this.attack) return
    finger.held += dt
    this.attack = finger.held >= holdDelay
    this.used ||= this.attack
  }

  end() {
    this.release()
    for (const [type, handler] of this.listeners) document.removeEventListener(type, handler)
    window.removeEventListener('blur', this.release)
  }
}
